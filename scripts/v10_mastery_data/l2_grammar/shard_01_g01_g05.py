# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II L2 Grammar Shard 01 (`G01` ~ `G05`)
================================================================

Units covered:
  - G01: 五大基本句型与单句单谓语铁律
  - G02: 名词可数/不可数、冠词特指泛指与代词一致
  - G03: 介词短语后置“括号剥离法”与远距主谓一致
  - G04: 动词及物/不及物配价铁律与 to do vs doing 宾语分工
  - G05: 核心时态体系与时间轴边界（附 50 高频不规则动词三态速查表 `referenceTable`）
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_SCRIPTS_DIR = Path(__file__).resolve().parents[2]
if str(_SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPTS_DIR))

from v10_mastery_data._shard_helpers import (
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_variant,
)

SHARD_ID = "shard_01_g01_g05"
TARGET_PACK_KEY = "l2_grammar_course"


def _make_svo_spotter(
    prompt: str,
    tokens: List[str],
    target_tokens: List[str],
    explanation: str,
) -> Dict[str, Any]:
    """Deterministic `svo_spotter` builder that resolves exact 0-based token indices."""
    indices: List[int] = []
    search_from = 0
    for tgt in target_tokens:
        clean_tgt = tgt.rstrip(".,;:?!")
        found = -1
        for idx in range(search_from, len(tokens)):
            if tokens[idx] == tgt or tokens[idx].rstrip(".,;:?!") == clean_tgt:
                found = idx
                search_from = idx + 1
                break
        if found == -1:
            raise ValueError(f"_make_svo_spotter: token {tgt!r} not found in {tokens!r}")
        indices.append(found)
    return {
        "kind": "svo_spotter",
        "prompt": prompt,
        "tokens": tokens,
        "targetIndices": indices,
        "explanation": explanation,
    }


# =============================================================================
# G01 — 五大基本句型与单句单谓语铁律
# =============================================================================

G01: Dict[str, Any] = {
    "unitId": "G01",
    "atomId": "atom:clinic:grammar_g01",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 1,
    "code": "G01",
    "titleZh": "五大基本句型与单句单谓语铁律",
    "subtitleZh": "吃透五大核心句法底盘，彻底根治缺系动词 be 与 There be 双谓语嫁接两大中式顽疾",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 3,
    "legacyAliases": ["L1.4", "atom:clinic:spine_l1_4", "atom:clinic:out_double_verb"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么“有很多大学生参加社区志愿活动”绝不能写成 There are many students attend...？",
        "scenarioContextZh": "中文习惯把多个动作按流水线顺铺下去，但英文一个独立简单句只能跳动唯一一颗“带时态谓语心脏”。",
        "contrastivePair": {
            "wrongSentence": "There are many students attend community workshops every weekend.",
            "wrongNoteZh": "句首系动词 are 与后方实义动词 attend 都是限定谓语，硬挤在同一简单句内触发双谓语红线。",
            "rightSentence": "Many students attend community workshops every weekend.",
            "rightNoteZh": "砍掉冗余的 There are，让核心名词短语直接作主语，配唯一谓语 attend，句干干净利落。",
            "highlights": [
                {"text": "Many students", "role": "subject", "label": "主语 S"},
                {"text": "attend", "role": "verb", "label": "唯一谓语 V"},
                {"text": "community workshops", "role": "object", "label": "宾语 O"},
            ],
            "speakRightText": "Many students attend community workshops every weekend.",
        },
        "cognitiveInsightZh": "动笔写任何英文简单句前先做一次“心脏体检”：全句必须有且仅有一个带时态谓语动词（没动词要补 be，多出的动作必须降级为非谓语）。",
        "entryQuickCheck": make_quick_check(
            "g01_s1_qc1",
            "下列哪一句严格遵守了英文“单句单谓语铁律”且句法完全地道？",
            "Three researchers analyse river water samples in the central laboratory.",
            [
                (
                    "There are three researchers analyse river water samples in the central laboratory.",
                    "句首 are 与实义动词 analyse 同时充当限定谓语，构成典型中式双谓语碰撞。",
                    "core:double_verb",
                ),
                (
                    "The new winter timetable very convenient for daily commuters across the harbour.",
                    "convenient 是纯形容词而非动词，主系表结构漏掉了核心系动词 is。",
                    "core:grammar_g01",
                ),
                (
                    "Have several commuters prefer the early morning express train during weekdays.",
                    "陈述句首裸用中式直译 Have 抢占谓语位，又与后方动词 prefer 形成双谓语冲突。",
                    "core:double_verb",
                ),
            ],
            "Three researchers 作主语，analyse 为全句唯一带时态谓语动词，river water samples 作宾语，骨架严密。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g01_sl1_backbone",
                "branchTag": "svo_backbone",
                "badge": "机制切片 1",
                "headlineZh": "五大基本句型：一切英文长句剥去修饰后的唯一底盘",
                "explanationZh": "无论修饰语多繁复，任何英文简单句的主干只属于 SV（主谓）、SVP（主系表）、SVO（主谓宾）、SVOO（主谓双宾）或 SVOC（主谓宾宾补）五种骨架之一。",
                "formulaText": "SV | SVP | SVO | SVOO (S+V+IO+DO) | SVOC (S+V+O+OC)",
                "contrastivePair": {
                    "wrongSentence": "Green roofs keep urban office buildings coolly during heatwaves.",
                    "wrongNoteZh": "SVOC 结构中宾语补足语用来说明宾语 buildings 的状态，误用副词 coolly 导致句型坍塌。",
                    "rightSentence": "Green roofs keep urban office buildings cooler during heatwaves.",
                    "rightNoteZh": "keep 为唯一及物谓语，buildings 作宾语，形容词比较级 cooler 作宾补说明建筑状态。",
                    "highlights": [
                        {"text": "Green roofs", "role": "subject", "label": "主语 S"},
                        {"text": "keep", "role": "verb", "label": "谓语 V"},
                        {"text": "urban office buildings", "role": "object", "label": "宾语 O"},
                        {"text": "cooler", "role": "modifier", "label": "宾补 OC"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g01_s2_qc1",
                    "句子 'Public libraries offer local residents free digital courses.' 属于五种基本句型中的哪一种？",
                    "主语 + 双宾及物谓语 + 间接宾语 + 直接宾语",
                    [
                        (
                            "主语 + 及物谓语 + 宾语 + 说明宾语性质的宾语补足语",
                            "local residents 与 free digital courses 指代两类独立对象（人与课程），并非同一事物的宾补关系。",
                            "core:grammar_g01",
                        ),
                        (
                            "主语 + 连系动词 + 说明主语身份与状态的复合名词表语",
                            "offer 是实义授予类及物动词而非连系动词，后面接的是双宾语而非表语。",
                            "core:grammar_g01",
                        ),
                        (
                            "主语 + 不及物谓语动词 + 表示目的与对象的状语修饰成分",
                            "offer 后紧跟两个无介词的名词短语作核心论元，不属于不及物主谓结构。",
                            "core:grammar_g01",
                        ),
                    ],
                    "offer 支配间接宾语 local residents（指人）与直接宾语 free digital courses（指物），属于标准 SVOO 双宾句型。",
                ),
            },
            {
                "sliceId": "g01_sl2_copula",
                "branchTag": "missing_copula",
                "badge": "机制切片 2",
                "headlineZh": "形容词绝非动词：主系表（SVP）严禁漏掉系动词 be",
                "explanationZh": "中文说“路况很拥堵”“地铁很可靠”无需出现“是”，但英文 heavy、reliable、aware、beneficial 都是形容词，没有系动词 be/become/remain 就成了无谓语残句。",
                "formulaText": "S + am/is/are/was/were/become/remain + Adj (表语 P)",
                "contrastivePair": {
                    "wrongSentence": "The traffic very heavy near the harbour tunnel every evening.",
                    "wrongNoteZh": "受中文“交通很拥堵”直译干扰，主语 The traffic 与形容词 heavy 之间缺失系动词 is。",
                    "rightSentence": "The traffic is very heavy near the harbour tunnel every evening.",
                    "rightNoteZh": "补齐第三人称单数系动词 is，准确连接不可数主语 The traffic 与形容词表语 heavy。",
                    "highlights": [
                        {"text": "The traffic", "role": "subject", "label": "主语 S"},
                        {"text": "is", "role": "verb", "label": "系动词 V"},
                        {"text": "very heavy", "role": "modifier", "label": "表语 P"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g01_s2_qc2",
                    "要地道表达“充足的睡眠对青少年身心健康至关重要”，哪一句主系表结构完全正确？",
                    "Adequate sleep is vital for adolescent physical and mental health.",
                    [
                        (
                            "Adequate sleep very vital for adolescent physical and mental health.",
                            "vital 是形容词而非动词，副词 very 不能充当谓语，主语与表语之间漏了系动词 is。",
                            "core:grammar_g01",
                        ),
                        (
                            "Adequate sleep is vitally for adolescent physical and mental health.",
                            "系动词 is 后需要形容词 vital 作表语说明主语性质，不能误填副词 vitally。",
                            "core:grammar_g01",
                        ),
                        (
                            "There is adequate sleep vital for adolescent physical and mental health.",
                            "抽象泛指概念宜直接用 Adequate sleep is vital 主系表结构，硬套 There is 语序生硬失真。",
                            "core:grammar_g01",
                        ),
                    ],
                    "不可数主语 Adequate sleep 搭配单数系动词 is 与形容词表语 vital，构成完整地道的主系表结构。",
                ),
            },
            {
                "sliceId": "g01_sl3_there_be",
                "branchTag": "there_be_trap",
                "badge": "机制切片 3",
                "headlineZh": "There be 双谓语嫁接排雷：砍掉 There be，或把后置动作降级为分词",
                "explanationZh": "There be 结构里的 be 已经耗尽了全句唯一的谓语指标！后面若还有动作，要么果断删去 There be 改写为 S+V+O，要么把后置主动动作改为 doing（被动改为 done）。",
                "formulaText": "砍虚留实：N + V + O  |  留虚降实：There be + N + doing / done",
                "contrastivePair": {
                    "wrongSentence": "There are many students attend evening coding classes on campus.",
                    "wrongNoteZh": "are 与原形谓语 attend 形成典型中式“有……做某事”双谓语嫁接错误。",
                    "rightSentence": "There are many students attending evening coding classes on campus.",
                    "rightNoteZh": "保留唯一谓语 are，将后续主动动作降级为现在分词 attending 作后置修饰语。",
                    "highlights": [
                        {"text": "are", "role": "verb", "label": "唯一谓语 V"},
                        {"text": "many students", "role": "subject", "label": "真实主语 S"},
                        {"text": "attending evening coding classes", "role": "modifier", "label": "分词后置修饰"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g01_s2_qc3",
                    "若保留句首 There were 存在句框架，哪一项能合法表达“昨天有数十架航班因浓雾延误”？",
                    "There were dozens of regional flights delayed by dense coastal fog.",
                    [
                        (
                            "There were dozens of regional flights suffered delays in dense coastal fog.",
                            "过去式谓语 suffered 与句首 were 正面冲撞，违背单句单谓语铁律。",
                            "core:double_verb",
                        ),
                        (
                            "There had dozens of regional flights delayed by dense coastal fog yesterday.",
                            "英文存在句固定使用 There be 体系，绝不存在 There had / There have 的中式杂糅写法。",
                            "core:double_verb",
                        ),
                        (
                            "There were dozens of regional flights delay because of dense coastal fog.",
                            "动词原形 delay 直接跟在名词 flights 后抢占第二谓语槽位，句法结构非法。",
                            "core:double_verb",
                        ),
                    ],
                    "There were 充当全句唯一谓语，航班“被延误”降级为过去分词短语 delayed by... 作后置修饰，零双谓语冲突。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g01_s3_d1",
                "tierLabel": "locate",
                "branchTag": "svo_backbone",
                "errorTags": ["core:grammar_g01"],
                "drill": _make_svo_spotter(
                    "请点选出该简单句中唯一的【带时态谓语动词】：",
                    ["Experienced", "engineers", "regularly", "inspect", "ageing", "railway", "bridges."],
                    ["inspect"],
                    "engineers 为复数主语，副词 regularly 作状语，inspect 是全句唯一带时态谓语动词，bridges 为核心宾语。",
                ),
            },
            {
                "drillId": "g01_s3_d2",
                "tierLabel": "locate",
                "branchTag": "svo_backbone",
                "errorTags": ["core:grammar_g01"],
                "drill": _make_svo_spotter(
                    "剥离句首时间修饰语后，请依次点选出核心【主语中心词】与【唯一谓语动词】：",
                    ["After", "the", "festival,", "local", "artisans", "displayed", "handmade", "ceramics."],
                    ["artisans", "displayed"],
                    "After the festival 是时间介词短语，主干为 artisans（主语）+ displayed（唯一过去式谓语）+ ceramics（宾语）。",
                ),
            },
            {
                "drillId": "g01_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "there_be_trap",
                "errorTags": ["core:double_verb"],
                "drill": make_spot_and_fix_choice(
                    "病灶定位与改写 1",
                    "每年夏天都有数千名游客参观这座海滨博物馆。",
                    ["There are", "thousands of tourists", "visit", "this coastal museum", "every summer."],
                    2,
                    "visiting",
                    [
                        ("visited by", "游客是主动参观博物馆而非被参观，误用被动分词颠倒了施受逻辑。", "core:passive_voice"),
                        ("to visited", "不定式符号 to 后只能接动词原形，to visited 属于根本不存在的错拼形式。", "core:non_finite"),
                        ("visits", "第三人称单数限定动词 visits 既主谓不一致，又无法消除与句首 are 的双谓语冲突。", "core:double_verb"),
                    ],
                    "There are thousands of tourists visiting this coastal museum every summer.",
                    "句首 There are 已用掉唯一谓语名额，后方主动动作须降级为现在分词 visiting 作后置修饰。",
                    grammar_hint="句首已经出现了限定系动词，检查后面的实义动词是否造成了双谓语碰撞。",
                    error_tag="core:double_verb",
                ),
            },
            {
                "drillId": "g01_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "missing_copula",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "病灶定位与改写 2",
                    "zhIntent": "在晚高峰时段，海港隧道周边的交通极其拥堵。",
                    "segments": [
                        "During evening peak hours,",
                        "city traffic",
                        "extremely heavy",
                        "near the harbour tunnel.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "不可数主语后面直接跟了副词与形容词表语，请补齐第三人称单数现在时系动词使主系表闭合。",
                    "fixMode": "input",
                    "acceptedFixes": [
                        "is extremely heavy",
                        "becomes extremely heavy",
                        "remains extremely heavy",
                    ],
                    "correctedFullSentence": "During evening peak hours, city traffic is extremely heavy near the harbour tunnel.",
                    "explanationZh": "形容词 heavy 不能直接充当谓语，单数不可数主语 city traffic 后必须补上系动词 is / becomes / remains。",
                    "errorTag": "core:grammar_g01",
                },
            },
            {
                "drillId": "g01_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "there_be_trap",
                "errorTags": ["core:double_verb"],
                "drill": make_spot_and_fix_choice(
                    "病灶定位与改写 3",
                    "越来越多年轻父母倾向于灵活的居家办公日程。",
                    [
                        "There have",
                        "growing numbers of young parents",
                        "preferring",
                        "flexible remote work",
                        "schedules.",
                    ],
                    0,
                    "There are",
                    [
                        ("There has", "英文既无 There has 存在句式，且后方真实主语 numbers 为复数形态。", "core:sv_agreement"),
                        ("Have many", "陈述句首裸放 Have 属于中式直译，且后接分词 preferring 导致全句缺乏主语。", "core:double_verb"),
                        ("They have", "人称代词 They have growing numbers 语义变成“他们拥有数量”，彻底扭曲存在句原意。", "core:grammar_g01"),
                    ],
                    "There are growing numbers of young parents preferring flexible remote work schedules.",
                    "英文客观存在句只能用 There be 体系，主语核心词 numbers 为复数，故用 There are。",
                    grammar_hint="英文表示某处客观“存在/有”时，引导虚词后面只能搭配系动词而非实义拥有动词。",
                    error_tag="core:double_verb",
                ),
            },
            {
                "drillId": "g01_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "svo_backbone",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "复合宾语与基本句型辨析",
                    "questions": [
                        make_mcq_question(
                            "g01_s3_mcq1",
                            "哪一句准确运用了 SVOC（主语+谓语+宾语+宾补）句型表达“数字档案馆使珍贵手稿易于查阅”？",
                            "Digital archives make fragile historical manuscripts accessible.",
                            [
                                (
                                    "Digital archives make fragile historical manuscripts accessibly.",
                                    "宾语补足语用于描述名词 manuscripts 的状态，必须使用形容词 accessible 而非副词 accessibly。",
                                    "core:grammar_g01",
                                ),
                                (
                                    "There are digital archives make fragile historical manuscripts accessible.",
                                    "There are 与实义动词 make 并存同一简单句内，触发典型双谓语语法错误。",
                                    "core:double_verb",
                                ),
                                (
                                    "Digital archives are make fragile historical manuscripts accessible today.",
                                    "系动词 are 与动词原形 make 直接叠用，既无被动分词依据又造成双动词冲突。",
                                    "core:double_verb",
                                ),
                            ],
                            "make 作唯一谓语，fragile historical manuscripts 为宾语，形容词 accessible 作宾补说明宾语状态。",
                        )
                    ],
                },
            },
            {
                "drillId": "g01_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "missing_copula",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "主系表结构完整性辨析",
                    "questions": [
                        make_mcq_question(
                            "g01_s3_mcq2",
                            "下列哪一句正确运用形容词 aware 表达了“年轻市民越来越重视线上隐私风险”？",
                            "Young citizens are becoming increasingly aware of online privacy risks.",
                            [
                                (
                                    "Young citizens increasingly aware of online privacy risks on social media.",
                                    "副词 increasingly 与形容词 aware 都不是动词，全句缺失核心系动词谓语。",
                                    "core:grammar_g01",
                                ),
                                (
                                    "Young citizens are aware online privacy risks across mobile platforms today.",
                                    "形容词 aware 不能像及物动词那样直接带名词宾语，必须通过介词 of 连接对象。",
                                    "core:verb_valency",
                                ),
                                (
                                    "Young citizens are aware about online privacy risks in everyday digital life.",
                                    "aware 表“意识到”时固定搭配介词 of 而非 about，介词选型失误。",
                                    "core:verb_valency",
                                ),
                            ],
                            "are becoming 充当完整系动词谓语，aware of online privacy risks 作形容词表语短语，闭合 SVP 骨架。",
                        )
                    ],
                },
            },
            {
                "drillId": "g01_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "there_be_trap",
                "errorTags": ["core:double_verb"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单句单谓语排雷实战",
                    "questions": [
                        make_mcq_question(
                            "g01_s3_mcq3",
                            "请选择完全避开中式 There be / Have 双谓语陷阱、句法最严谨的一项：",
                            "Numerous coastal towns face severe seasonal flooding every autumn.",
                            [
                                (
                                    "There are numerous coastal towns face severe seasonal flooding every autumn.",
                                    "系动词 are 与实义动词 face 同时争抢简单句唯一谓语位，构成双谓语病句。",
                                    "core:double_verb",
                                ),
                                (
                                    "Have numerous coastal towns face severe seasonal flooding during autumn storms.",
                                    "无主语裸放 Have 与后方谓语 face 构成双限定动词碰撞，属于典型母语负迁移。",
                                    "core:double_verb",
                                ),
                                (
                                    "Numerous coastal towns are face severe seasonal flooding during late autumn.",
                                    "助动词/系动词 are 后不能直接跟动词原形 face，属于无效谓语叠加。",
                                    "core:double_verb",
                                ),
                            ],
                            "直接用名词短语 Numerous coastal towns 作主语，搭配唯一实义谓语 face 与宾语 seasonal flooding，地道简洁。",
                        )
                    ],
                },
            },
            {
                "drillId": "g01_s3_d9",
                "tierLabel": "transform",
                "branchTag": "missing_copula",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "主系表核心系动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Fresh drinking water ____ scarce in several arid inland provinces during summer droughts.",
                    "answers": [["is", "becomes", "remains"]],
                    "explanation": "scarce 为形容词，不可数单数主语 Fresh drinking water 必须搭配单数系动词 is / becomes / remains 构成主系表。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g01_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "svo_backbone",
                "errorTags": ["core:grammar_g01"],
                "drill": _make_svo_spotter(
                    "在包含句首介词短语的学术长句中，请精准点选出全句唯一的【带时态谓语动词】：",
                    [
                        "Across",
                        "most",
                        "metropolitan",
                        "regions,",
                        "affordable",
                        "childcare",
                        "services",
                        "encourage",
                        "higher",
                        "female",
                        "workforce",
                        "participation.",
                    ],
                    ["encourage"],
                    "剥离句首状语 Across most metropolitan regions 后，主语为 affordable childcare services，唯一谓语为 encourage。",
                ),
            },
            {
                "drillId": "g01_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "missing_copula",
                "errorTags": ["core:grammar_g01"],
                "drill": _make_svo_spotter(
                    "请在该长句中依次点选出主系表骨架的【复数主语中心词】与【连系动词谓语】：",
                    [
                        "Without",
                        "regular",
                        "structural",
                        "checks,",
                        "ageing",
                        "chemical",
                        "factories",
                        "become",
                        "hazardous",
                        "for",
                        "nearby",
                        "residential",
                        "neighbourhoods.",
                    ],
                    ["factories", "become"],
                    "剥离句首介词短语 Without...checks 后，核心 SVP 骨架为 factories（主语中心词）+ become（连系动词）+ hazardous（形容词表语）。",
                ),
            },
            {
                "drillId": "g01_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "there_be_trap",
                "errorTags": ["core:double_verb"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "许多年轻工程师在大城市面临高昂的住房成本。（请直接用名词短语作主语，严禁用 There be 双谓语）",
                    "scene": "城市发展与就业",
                    "keySkeleton": "Many young engineers + face + high housing costs...",
                    "hintKeywords": ["engineers", "face", "housing costs"],
                    "requiredPatterns": ["engineers", "face"],
                    "acceptableAnswers": [
                        "Many young engineers face high housing costs in major cities.",
                        "Many young engineers face high housing costs in large cities.",
                    ],
                    "naturalRef": "Many young engineers face high housing costs in major cities.",
                    "formalRef": "Numerous young engineers confront substantial housing expenses in metropolitan centres.",
                    "pitfallTip": "切勿受中文“有许多……面临”诱导写成 There are many young engineers face...；直接让 engineers 作主语接唯一谓语 face。",
                    "errorTag": "core:double_verb",
                },
            },
            {
                "drillId": "g01_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "missing_copula",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "可靠的公共交通对日常通勤者至关重要。（主系表结构，注意补齐系动词与介词）",
                    "scene": "城市交通出行",
                    "keySkeleton": "Reliable public transport + is vital + for daily commuters.",
                    "hintKeywords": ["public transport", "is", "vital", "commuters"],
                    "requiredPatterns": ["transport", "is"],
                    "acceptableAnswers": [
                        "Reliable public transport is vital for daily commuters.",
                        "Reliable public transport is essential for daily commuters.",
                    ],
                    "naturalRef": "Reliable public transport is vital for daily commuters.",
                    "formalRef": "Dependable public transport remains indispensable to daily urban commuters.",
                    "pitfallTip": "vital / essential 是纯形容词而非动词，主语 public transport 后必须显式写出系动词 is。",
                    "errorTag": "core:grammar_g01",
                },
            },
            {
                "drillId": "g01_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "svo_backbone",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "社区图书馆为当地居民提供免费的编程课程。（运用 SVOO 主+谓+间宾+直宾双宾骨架）",
                    "scene": "公共教育服务",
                    "keySkeleton": "Community libraries + offer + local residents + free coding courses.",
                    "hintKeywords": ["libraries", "offer", "residents", "courses"],
                    "requiredPatterns": ["libraries", "offer", "residents"],
                    "acceptableAnswers": [
                        "Community libraries offer local residents free coding courses.",
                        "Community libraries offer local residents free programming courses.",
                    ],
                    "naturalRef": "Community libraries offer local residents free coding courses.",
                    "formalRef": "Municipal libraries provide local residents with complimentary programming courses.",
                    "pitfallTip": "SVOO 双宾结构中 offer 后直接跟“人（local residents）+ 物（free coding courses）”，无需在人前误加冗余介词。",
                    "errorTag": "core:grammar_g01",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g01_1",
                "cardType": "rule",
                "ruleTitleZh": "单句单谓语铁律与 There be 双谓语排雷",
                "coreFormula": "砍虚留实：N + V + O；或留虚降实：There be + N + doing / done",
                "pitfallSummaryZh": "严禁在同一简单句内并排写 There are/were/have + 实义带时态谓语动词。",
                "remediationRoute": {
                    "unitId": "G01",
                    "atomId": "atom:clinic:grammar_g01",
                    "stageIndex": 2,
                    "sliceId": "g01_sl3_there_be",
                    "targetHash": "#/foundation/grammar?unit=G01&stage=2",
                    "labelZh": "回看 G01 单谓语与 There be 排雷切片",
                },
                "variants": [
                    make_variant(
                        "g01_d1_v1",
                        "下列哪一句彻底避开了中式 There be 双谓语嫁接陷阱？",
                        "Two campus libraries offer quiet late-evening study rooms for postgraduates.",
                        [
                            (
                                "There are two campus libraries offer quiet late-evening study rooms for postgraduates.",
                                "系动词 are 与原形谓语 offer 同句冲撞，违反单句单谓语铁律。",
                                "core:double_verb",
                            ),
                            (
                                "Have two campus libraries offer quiet late-evening study rooms for postgraduates.",
                                "句首中式直译 Have 与后方实义动词 offer 形成双限定动词冲突。",
                                "core:double_verb",
                            ),
                            (
                                "There have two campus libraries offering quiet late-evening study rooms for students.",
                                "英文客观存在句只能用 There be 结构，绝不能杂糅写成 There have。",
                                "core:double_verb",
                            ),
                        ],
                        "直接以 Two campus libraries 作主语，offer 作唯一谓语动词，骨架清晰无冗余动词。",
                        example_sentence="Two campus libraries offer quiet late-evening study rooms for postgraduates.",
                        example_zh="校内有两座图书馆为研究生提供安静的晚间自习室。",
                    ),
                    make_variant(
                        "g01_d1_v2",
                        "若句首已写 'There were dozens of passengers ____ outside the terminal.'，横线处应填哪一项？",
                        "waiting patiently",
                        [
                            (
                                "waited patiently",
                                "wait 为不及物动词不能表被动，若视作过去式则与句首 were 构成双谓语冲突。",
                                "core:double_verb",
                            ),
                            (
                                "wait patiently",
                                "动词原形 wait 不能直接跟在 There were 名词后充当第二谓语。",
                                "core:double_verb",
                            ),
                            (
                                "were waiting patiently",
                                "were waiting 是完整的过去进行时限定谓语，与句首 were 正面重复。",
                                "core:double_verb",
                            ),
                        ],
                        "There were 已占据全句唯一谓语位，乘客主动等候须降级为现在分词短语 waiting patiently。",
                        example_sentence="There were dozens of passengers waiting patiently outside the terminal.",
                        example_zh="航站楼外有几十名乘客在耐心等候。",
                    ),
                    make_variant(
                        "g01_d1_v3",
                        "要表达“每年有超过五百名志愿者清理这片海岸”，哪一句语法完全合格？",
                        "Over five hundred volunteers clean this rocky coastline every spring.",
                        [
                            (
                                "There are over five hundred volunteers clean this rocky coastline every spring.",
                                "are 与一般现在时谓语 clean 直接并列在同一简单句，触发双谓语红线。",
                                "core:double_verb",
                            ),
                            (
                                "There are over five hundred volunteers cleaned this rocky coastline every spring.",
                                "志愿者是主动清理海岸而非被清理，误用过去分词 cleaned 颠倒了主被动关系。",
                                "core:passive_voice",
                            ),
                            (
                                "Over five hundred volunteers are clean this rocky coastline during early spring.",
                                "系动词 are 后直接跟实义动词原形 clean，构成助动词错配与双动词病句。",
                                "core:double_verb",
                            ),
                        ],
                        "砍掉冗余的 There are，以 Over five hundred volunteers 作主语配唯一谓语 clean，简明地道。",
                        example_sentence="Over five hundred volunteers clean this rocky coastline every spring.",
                        example_zh="每年春天都有超过五百名志愿者清理这片岩石海岸。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g01_2",
                "cardType": "rule",
                "ruleTitleZh": "五大基本句型与主系表补系动词 be 铁律",
                "coreFormula": "S + be/become/remain + Adj（表语 P） | S + keep/make + O + Adj（宾补 OC）",
                "pitfallSummaryZh": "英文形容词绝不能直接充当谓语（禁漏系动词 be），SVOC 宾补位须用形容词说明宾语状态而非副词。",
                "remediationRoute": {
                    "unitId": "G01",
                    "atomId": "atom:clinic:grammar_g01",
                    "stageIndex": 2,
                    "sliceId": "g01_sl2_copula",
                    "targetHash": "#/foundation/grammar?unit=G01&stage=2",
                    "labelZh": "回看 G01 主系表补系动词与基本句型切片",
                },
                "variants": [
                    make_variant(
                        "g01_d2_v1",
                        "表达“这项税制改革对乡村小微企业非常有益”，哪一句主系表结构完全正确？",
                        "This tax reform is highly beneficial to small rural businesses.",
                        [
                            (
                                "This tax reform very beneficial to small rural businesses across the province.",
                                "形容词 beneficial 不能当谓语动词用，主语与表语之间漏掉了系动词 is。",
                                "core:grammar_g01",
                            ),
                            (
                                "This tax reform is beneficially to small rural businesses in mountain towns.",
                                "系动词 is 后需要形容词表语说明主语性质，误用副词 beneficially 违背主系表句法。",
                                "core:grammar_g01",
                            ),
                            (
                                "There is this tax reform beneficial to small rural businesses every year.",
                                "特指名词短语 This tax reform 不宜强塞入 There is 存在句，语序生硬别扭。",
                                "core:grammar_g01",
                            ),
                        ],
                        "系动词 is 准确连接特指主语 This tax reform 与形容词表语 beneficial，闭合 SVP 骨架。",
                        example_sentence="This tax reform is highly beneficial to small rural businesses.",
                        example_zh="这项税制改革对乡村小微企业非常有益。",
                    ),
                    make_variant(
                        "g01_d2_v2",
                        "在 SVOC 复合宾语结构 'Thick brick walls keep the cottage ____ in winter.' 中，横线处应填？",
                        "warm and comfortable",
                        [
                            (
                                "warmly and comfortably",
                                "keep + 宾语 + 宾补结构中须用形容词说明宾语 the cottage 的状态，不能误用副词。",
                                "core:grammar_g01",
                            ),
                            (
                                "is warm and comfortable",
                                "keep 已是全句唯一限定谓语，宾补位再加系动词 is 会造成双谓语冲突。",
                                "core:double_verb",
                            ),
                            (
                                "warmth and comfort",
                                "抽象名词并列无法在 keep the cottage 后充当描述房屋温度状态的宾语补足语。",
                                "core:grammar_g01",
                            ),
                        ],
                        "SVOC 句型中 keep 支配宾语 the cottage，并由形容词短语 warm and comfortable 作宾语补足语。",
                        example_sentence="Thick brick walls keep the cottage warm and comfortable in winter.",
                        example_zh="厚实的砖墙让这座农舍在冬天保持温暖舒适。",
                    ),
                    make_variant(
                        "g01_d2_v3",
                        "哪一句正确修复了中式无动词残句 '*High-speed rail travel very punctual in winter'？",
                        "High-speed rail travel remains remarkably punctual during winter storms.",
                        [
                            (
                                "High-speed rail travel remarkably punctual during severe winter snowstorms.",
                                "仅把 very 换成副词 remarkably 仍未补齐谓语，形容词 punctual 无法独立成句。",
                                "core:grammar_g01",
                            ),
                            (
                                "High-speed rail travel is punctually during severe winter snowstorms.",
                                "系动词 is 后误接副词 punctually，破坏了主系表结构对形容词表语的要求。",
                                "core:grammar_g01",
                            ),
                            (
                                "High-speed rail travel are remarkably punctual during winter snowstorms.",
                                "主语核心词 travel 为不可数单数名词，误配复数系动词 are 造成主谓不一致。",
                                "core:sv_agreement",
                            ),
                        ],
                        "单数不可数主语 travel 搭配第三人称单数连系动词 remains 与形容词表语 punctual，语法严丝合缝。",
                        example_sentence="High-speed rail travel remains remarkably punctual during winter storms.",
                        example_zh="高铁出行在冬季暴风雪期间依然保持高度准点。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊巩固单句单谓语微造句",
            "descriptionZh": "在场景汉译英实战中继续打磨五大基本句型、主系表与 There be 排雷肌肉记忆。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Shard 01"),
}


# =============================================================================
# G02 — 名词可数/不可数、冠词特指泛指与代词一致
# =============================================================================

G02: Dict[str, Any] = {
    "unitId": "G02",
    "atomId": "atom:clinic:grammar_g02",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 2,
    "code": "G02",
    "titleZh": "名词可数/不可数、冠词特指泛指与代词一致",
    "subtitleZh": "消灭单数可数名词裸奔与学术不可数误复数，打通泛指零冠词及 it/they/that/those 指代链条",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["atom:clinic:out_articles_uncountable"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么“买新电脑”不能写 buy new computer，而“宝贵建议”又绝不能写 a valuable advice？",
        "scenarioContextZh": "中文名词不标单复数也不用冠词打头，直接按字面落笔就会同时踩中“可数名词裸奔”和“不可数名词乱加冠词/复数”两颗大雷。",
        "contrastivePair": {
            "wrongSentence": "The tutor gave me an advice before I bought new computer.",
            "wrongNoteZh": "advice 是绝对不可数名词误加了 an；computer 是单数可数名词却无限定词裸奔。",
            "rightSentence": "The tutor gave me valuable advice before I bought a new computer.",
            "rightNoteZh": "不可数名词 advice 零冠词且不加 -s；单数可数名词 computer 前补齐不定冠词 a。",
            "highlights": [
                {"text": "valuable advice", "role": "object", "label": "不可数零冠词"},
                {"text": "a new computer", "role": "object", "label": "单数可数必带限定词"},
            ],
            "speakRightText": "The tutor gave me valuable advice before I bought a new computer.",
        },
        "cognitiveInsightZh": "写下任何英文名词前先过三道闸门：① 可数还是不可数？（单数可数绝不裸奔，学术不可数绝不加 s）② 泛指整类还是特指具体某批？③ 后文代词单复数和先行词对齐了吗？",
        "entryQuickCheck": make_quick_check(
            "g02_s1_qc1",
            "下列哪一句在“名词可数性、冠词泛指/特指与代词单复数一致”三方面均完全正确？",
            "Reliable laboratory equipment is costly, so universities maintain it carefully.",
            [
                (
                    "Reliable laboratory equipments are costly, so universities maintain them carefully.",
                    "equipment 属于不可数集合名词，严禁加词尾 -s 变成 equipments，谓语和代词也须用单数。",
                    "core:article_noun",
                ),
                (
                    "Student should consult career adviser before choosing an internship programme.",
                    "Student 与 adviser 均为单数可数名词，句中既无冠词 a/the 也未变复数，犯了双处裸奔错误。",
                    "core:article_noun",
                ),
                (
                    "When local hospitals upgrade diagnostic equipment, technicians calibrate them every month.",
                    "equipment 是不可数名词，后文指代“这批诊断设备”时宾格代词必须用单数 it 而不能误用复数 them。",
                    "core:pronoun_ref",
                ),
            ],
            "不可数名词 equipment 零冠词泛指配单数系动词 is，后半句单数代词 it 精准回指 equipment，逻辑与数完全一致。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g02_sl1_countability",
                "branchTag": "countable_uncountable",
                "badge": "机制切片 1",
                "headlineZh": "单数可数禁裸奔 + 五大学术不可数铁名单（evidence/advice/equipment/research/information）",
                "explanationZh": "单数可数名词（computer, policy, student）出现时前面必须带限定词（a/an/the/my/this）或直接改复数；而学术高频不可数五虎将（evidence, advice, equipment, research, information）永远没有复数 -s，也绝不能跟 a/an 连用。",
                "formulaText": "可数：a/the/my + N单 或 N复  |  不可数五虎：Ø / much / a piece of + N不可数（禁 a/an 与 -s）",
                "contrastivePair": {
                    "wrongSentence": "Recent researches provide strong evidences for early coastal trade.",
                    "wrongNoteZh": "research 与 evidence 均为学术不可数名词，误加复数词尾 -es/-s 属于考场高频硬伤。",
                    "rightSentence": "Recent research provides strong evidence for early coastal trade.",
                    "rightNoteZh": "research 与 evidence 保持不可数原形，主语 Recent research 触发单数谓语 provides。",
                    "highlights": [
                        {"text": "Recent research", "role": "subject", "label": "不可数主语 S"},
                        {"text": "provides", "role": "verb", "label": "单数谓语 V"},
                        {"text": "strong evidence", "role": "object", "label": "不可数宾语 O"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g02_s2_qc1",
                    "下列哪一句准确遵守了“单数可数不裸奔、学术不可数不加 s/an”的铁律？",
                    "Every applicant must submit a detailed portfolio and accurate personal information.",
                    [
                        (
                            "Every applicant must submit detailed portfolio and accurate personal information.",
                            "portfolio 是单数可数名词，前面漏掉了不定冠词 a，犯了单数可数名词裸奔错误。",
                            "core:article_noun",
                        ),
                        (
                            "Every applicant must submit a detailed portfolio and accurate personal informations.",
                            "information 是绝对不可数名词，严禁在词尾添加 -s 构成复数 informations。",
                            "core:article_noun",
                        ),
                        (
                            "Every applicants must submit an equipment checklist before entering the studio.",
                            "Every 后只能接单数可数名词 applicant，且不可数名词 equipment 即使作定语前由 checklist 决定冠词，Every applicants 已先违规。",
                            "core:article_noun",
                        ),
                    ],
                    "Every + 单数可数 applicant，单数可数宾语带冠词 a detailed portfolio，不可数名词 information 保持原形，零瑕疵。",
                ),
            },
            {
                "sliceId": "g02_sl2_articles",
                "branchTag": "generic_specific_article",
                "badge": "机制切片 2",
                "headlineZh": "泛指零冠词 vs 特指 the：谈“整类概念”不加 the，锁“特定那批”必加 the",
                "explanationZh": "当复数可数名词或不可数名词代表“整个类别/普遍规律”时用零冠词（Renewable energy cuts emissions）；一旦带了后置限定范围（of/in...）或回指前文特定对象，必须锁定定冠词 the。",
                "formulaText": "泛指整类：Ø + N复 / N不可数  |  特指范围：the + N + 后置限定（of / in ...）",
                "contrastivePair": {
                    "wrongSentence": "The public education promotes social mobility across modern societies.",
                    "wrongNoteZh": "此处讨论广义“公共教育”普遍规律而非某地特定教育，误加 The 缩小了外延。",
                    "rightSentence": "Public education promotes social mobility, and the education in rural towns deserves extra funding.",
                    "rightNoteZh": "前半句泛指公共教育用零冠词；后半句被 in rural towns 限定范围，精准加上 the 特指。",
                    "highlights": [
                        {"text": "Public education", "role": "subject", "label": "泛指零冠词"},
                        {"text": "the education in rural towns", "role": "subject", "label": "后置限定特指 the"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g02_s2_qc2",
                    "对比“信息传播很快”与“这份档案里的信息高度机密”，哪一句冠词选型完全准确？",
                    "Information travels fast online, whereas the information in this archive remains confidential.",
                    [
                        (
                            "The information travels fast online, whereas information in this archive remains confidential.",
                            "前半句泛指一般信息误加了 The，后半句特指该档案内的信息反而漏掉了定冠词 the。",
                            "core:article_noun",
                        ),
                        (
                            "An information travels fast online, whereas the information in this archive remains confidential.",
                            "information 为不可数名词，任何语境下都绝不能搭配不定冠词 An。",
                            "core:article_noun",
                        ),
                        (
                            "The informations travel fast online, whereas the information in this archive remains confidential.",
                            "不可数名词 information 既不能变复数 informations，泛指整类时也不应加定冠词 The。",
                            "core:article_noun",
                        ),
                    ],
                    "前半句泛指普遍概念 Information 用零冠词，后半句受 in this archive 限定范围，用 the information 精准特指。",
                ),
            },
            {
                "sliceId": "g02_sl3_pronouns",
                "branchTag": "pronoun_consistency",
                "badge": "机制切片 3",
                "headlineZh": "代词指代一致：it vs they 紧盯先行词，同类比较级单数用 that、复数用 those",
                "explanationZh": "人称代词（it/its vs they/their/them）必须与所指代的核心名词单复数严格对齐；在比较结构中替代前文同名对象避免重复时，单数或不可数名词用 that of，复数名词必须用 those of。",
                "formulaText": "单数/不可数先行词 -> it / its / that (of)  |  复数先行词 -> they / their / those (of)",
                "contrastivePair": {
                    "wrongSentence": "The housing cost in coastal cities exceeds those in inland towns.",
                    "wrongNoteZh": "比较对象核心词是单数名词 The housing cost，误用复数替代词 those 造成指代数不一致。",
                    "rightSentence": "The housing cost in coastal cities exceeds that in inland towns.",
                    "rightNoteZh": "单数指示代词 that 精准替代前文单数核心词 the housing cost，比较结构严整对称。",
                    "highlights": [
                        {"text": "The housing cost", "role": "subject", "label": "单数先行词"},
                        {"text": "that", "role": "object", "label": "单数替代代词"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g02_s2_qc3",
                    "表达“大都市研究生的生活开销往往高于小城镇学生”，哪一句的比较替代代词完全正确？",
                    "The living expenses of postgraduates in capital cities exceed those of students in small towns.",
                    [
                        (
                            "The living expenses of postgraduates in capital cities exceed that of students in small towns.",
                            "先行词核心词是复数名词 expenses 而非单数，误用单数替代词 that 破坏了代词数的一致性。",
                            "core:pronoun_ref",
                        ),
                        (
                            "The living expenses of postgraduates in capital cities exceed students in small regional towns.",
                            "漏掉替代代词 those of 导致拿“生活开销（expenses）”直接与“学生（students）”做错位比较。",
                            "core:pronoun_ref",
                        ),
                        (
                            "The living expenses of postgraduates in capital cities exceed it of students in small towns.",
                            "人称代词 it 后不能接 of 短语作后置定语替代同类名词，英文固定用 that of 或 those of。",
                            "core:pronoun_ref",
                        ),
                    ],
                    "被比较的核心名词是复数 expenses，故用复数指示代词 those（+ of students）对称指代小城镇学生的生活开销。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g02_s3_d1",
                "tierLabel": "locate",
                "branchTag": "countable_uncountable",
                "errorTags": ["core:article_noun"],
                "drill": _make_svo_spotter(
                    "请依次点选出句中两个永远不可加复数词尾 -s 的【学术不可数名词】：",
                    [
                        "Rigorous",
                        "medical",
                        "research",
                        "requires",
                        "accurate",
                        "laboratory",
                        "equipment",
                        "every",
                        "single",
                        "day.",
                    ],
                    ["research", "equipment"],
                    "research（研究）与 equipment（设备）均为典型学术不可数名词，零冠词泛指且不可加 -s（day 为单数可数带限定词 every）。",
                ),
            },
            {
                "drillId": "g02_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "countable_uncountable",
                "errorTags": ["core:article_noun"],
                "drill": make_spot_and_fix_choice(
                    "名词裸奔排雷 1",
                    "每位大一新生在秋季编程课开课前都需要购置一台新笔记本电脑。",
                    [
                        "Every first-year student",
                        "needs to purchase",
                        "new laptop",
                        "before the autumn coding course",
                        "begins.",
                    ],
                    2,
                    "a new laptop",
                    [
                        ("an new laptop", "形容词 new 以辅音音素 /n/ 开头，不定冠词只能用 a 而不能误用 an。", "core:article_noun"),
                        ("a new laptops", "不定冠词 a 只能修饰单数可数名词，后面搭配复数 laptops 造成限定词与名词数正面冲突。", "core:article_noun"),
                        ("the new equipments", "equipment 为不可数名词绝无复数 equipments，且偷换了“笔记本电脑”原意。", "core:article_noun"),
                    ],
                    "Every first-year student needs to purchase a new laptop before the autumn coding course begins.",
                    "laptop 是单数可数名词，在句中首次泛指“一台新电脑”时绝不能裸奔，必须补齐不定冠词 a。",
                    grammar_hint="检查宾语位置的单数可数名词前面是否漏掉了必要的冠词或限定词。",
                    error_tag="core:article_noun",
                ),
            },
            {
                "drillId": "g02_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "generic_specific_article",
                "errorTags": ["core:article_noun"],
                "drill": make_spot_and_fix_choice(
                    "泛指特指排雷 2",
                    "可再生能源在降低现代工业碳排放方面发挥着关键作用。",
                    [
                        "The renewable energy",
                        "plays a crucial role",
                        "in reducing carbon emissions",
                        "across modern manufacturing industries.",
                    ],
                    0,
                    "Renewable energy",
                    [
                        ("A renewable energy", "energy 作“能源”讲时为不可数名词，不能直接受不定冠词 A 修饰。", "core:article_noun"),
                        ("The renewable energies", "泛指可再生能源整体概念时为不可数抽象名词，既不加 The 也不加复数词尾。", "core:article_noun"),
                        ("An renewable energy", "不可数名词 energy 不可配不定冠词，且辅音音素 /r/ 前用 An 更是双重错误。", "core:article_noun"),
                    ],
                    "Renewable energy plays a crucial role in reducing carbon emissions across modern manufacturing industries.",
                    "句首泛指“可再生能源”这一普遍类别而非某座电站产出的特定能源，不可数名词泛指须用零冠词。",
                    grammar_hint="判断句首不可数主语是在泛指整个能源类别，还是特指某处已被限定的具体能源。",
                    error_tag="core:article_noun",
                ),
            },
            {
                "drillId": "g02_s3_d4",
                "tierLabel": "locate",
                "branchTag": "pronoun_consistency",
                "errorTags": ["core:pronoun_ref"],
                "drill": _make_svo_spotter(
                    "请依次点选出从句中的复数【先行词中心词】及其在主句中对应的【复数人称代词】：",
                    [
                        "When",
                        "municipal",
                        "councils",
                        "expand",
                        "cycling",
                        "lanes,",
                        "they",
                        "reduce",
                        "morning",
                        "traffic",
                        "congestion.",
                    ],
                    ["councils", "they"],
                    "主句代词 they 必须与从句复数主语中心词 councils 保持数的一致，切勿误写为单数代词 it。",
                ),
            },
            {
                "drillId": "g02_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "pronoun_consistency",
                "errorTags": ["core:pronoun_ref"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "代词指代排雷 3",
                    "zhIntent": "当小型家族企业采用云端财务软件时，它们能显著降低日常核算成本。",
                    "segments": [
                        "When small family businesses",
                        "adopt cloud accounting software,",
                        "it can reduce",
                        "daily administrative costs",
                        "significantly.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "核对前文时间状语从句中复数主语中心词的单复数形态，将主句单数主格代词修正为匹配的复数代词连同情态动词短语。",
                    "fixMode": "input",
                    "acceptedFixes": ["they can reduce"],
                    "correctedFullSentence": "When small family businesses adopt cloud accounting software, they can reduce daily administrative costs significantly.",
                    "explanationZh": "先行词 small family businesses 为复数名词短语，主句回指“这些企业”必须用复数主格代词 they 而非单数 it。",
                    "errorTag": "core:pronoun_ref",
                },
            },
            {
                "drillId": "g02_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "countable_uncountable",
                "errorTags": ["core:article_noun"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "学术不可数名词精准辨析",
                    "questions": [
                        make_mcq_question(
                            "g02_s3_mcq1",
                            "下列哪一句对学术不可数名词（evidence / advice / equipment / information）的运用完全零失误？",
                            "Archaeological evidence reveals active maritime trade along this ancient coast.",
                            [
                                (
                                    "Several new archaeological evidences reveal active maritime trade along this coast.",
                                    "evidence 属于不可数名词，既不能直接受 several 修饰，更不能加词尾 -s 变成 evidences。",
                                    "core:article_noun",
                                ),
                                (
                                    "Senior mentors offered an useful advice to postgraduates preparing laboratory trials.",
                                    "advice 是不可数名词不能加不定冠词（若表一条建议须用 a piece of useful advice，且 useful 前也不是 an）。",
                                    "core:article_noun",
                                ),
                                (
                                    "Hospitals purchased three advanced diagnostic equipments for rural health clinics.",
                                    "equipment 为不可数集合名词，不能直接被数词 three 修饰或加复数 -s（应写 three pieces of equipment）。",
                                    "core:article_noun",
                                ),
                            ],
                            "不可数名词 Archaeological evidence 零冠词作单数主语，配第三人称单数谓语 reveals，语法严谨地道。",
                        )
                    ],
                },
            },
            {
                "drillId": "g02_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "generic_specific_article",
                "errorTags": ["core:article_noun"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "零冠词泛指与定冠词特指辨析",
                    "questions": [
                        make_mcq_question(
                            "g02_s3_mcq2",
                            "表达“清洁饮用水是基本需求，但那座岛屿上的饮用水仍需淡化处理”，哪一句冠词完全正确？",
                            "Clean water is essential, yet the water on that remote island requires desalination.",
                            [
                                (
                                    "The clean water is essential, yet water on that remote island requires desalination.",
                                    "前半句谈普遍规律误加了定冠词 The，后半句特指岛上水源反而漏掉了定冠词 the。",
                                    "core:article_noun",
                                ),
                                (
                                    "A clean water is essential, yet the water on that remote island requires desalination.",
                                    "water 作物质名词不可数，讨论基本需求时不能加不定冠词 A。",
                                    "core:article_noun",
                                ),
                                (
                                    "Clean waters are essential, yet the waters on that remote island require desalination.",
                                    "日常“饮用水”概念为不可数单数 water（waters 仅指大片海域/领海），此处误用复数导致语义跑偏。",
                                    "core:article_noun",
                                ),
                            ],
                            "前半句 Clean water 泛指普遍物质用零冠词，后半句被 on that remote island 限定范围，用 the water 特指。",
                        )
                    ],
                },
            },
            {
                "drillId": "g02_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "pronoun_consistency",
                "errorTags": ["core:pronoun_ref"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "同类比较代词 that vs those 辨析",
                    "questions": [
                        make_mcq_question(
                            "g02_s3_mcq3",
                            "在学术比较句中，哪一项的替代代词（that / those）与被比较主语的单复数完全吻合？",
                            "Annual rainfall in western coastal valleys far exceeds that in northern inland plateaus.",
                            [
                                (
                                    "Annual rainfall in western coastal valleys far exceeds those in northern inland plateaus.",
                                    "被比较主语 Annual rainfall 是不可数单数名词，误用复数替代代词 those 造成单复数失配。",
                                    "core:pronoun_ref",
                                ),
                                (
                                    "Safety standards in civil aviation are stricter than that in road freight transport.",
                                    "主语核心词 Safety standards 为复数名词，后方比较替代词却误用了单数 that（应改为 those）。",
                                    "core:pronoun_ref",
                                ),
                                (
                                    "Winter temperatures in southern harbour cities remain milder than northern inland towns.",
                                    "漏掉复数替代代词 those in，变成拿“气温（temperatures）”与“城镇（towns）”跨类错位比较。",
                                    "core:pronoun_ref",
                                ),
                            ],
                            "不可数单数主语 Annual rainfall 在后半句由单数指示代词 that 对称指代，比较对象与单复数均严丝合缝。",
                        )
                    ],
                },
            },
            {
                "drillId": "g02_s3_d9",
                "tierLabel": "transform",
                "branchTag": "generic_specific_article",
                "errorTags": ["core:article_noun"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "后置限定特指冠词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "____ advice provided by senior career counsellors helped dozens of graduates secure engineering roles.",
                    "answers": [["The", "the"]],
                    "explanation": "虽然 advice 是不可数名词，但后接分词短语 provided by senior career counsellors 明确限定了“那批具体建议”，句首必须用定冠词 The 特指。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g02_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "pronoun_consistency",
                "errorTags": ["core:pronoun_ref"],
                "drill": _make_svo_spotter(
                    "请在该学术比较长句中依次点选出被比较的【复数主语中心词】及其对应的【复数比较替代代词】：",
                    [
                        "Average",
                        "tuition",
                        "fees",
                        "for",
                        "international",
                        "postgraduates",
                        "in",
                        "metropolitan",
                        "universities",
                        "often",
                        "exceed",
                        "those",
                        "for",
                        "domestic",
                        "undergraduates.",
                    ],
                    ["fees", "those"],
                    "被比较主语中心词为复数名词 fees，故比较连词/动词 exceed 后必须用复数指示代词 those 对称替代 fees。",
                ),
            },
            {
                "drillId": "g02_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "generic_specific_article",
                "errorTags": ["core:article_noun"],
                "drill": _make_svo_spotter(
                    "请在该句中依次点选出受定冠词 The 特指限定的【不可数主语中心词】与句末零冠词泛指的【不可数名词】：",
                    [
                        "The",
                        "laboratory",
                        "equipment",
                        "purchased",
                        "last",
                        "autumn",
                        "delivers",
                        "reliable",
                        "measurements",
                        "for",
                        "climate",
                        "research.",
                    ],
                    ["equipment", "research"],
                    "equipment 受 purchased last autumn 限定故加 The 特指；句末 climate research 泛指气候研究领域故用零冠词，两者均不可加 -s。",
                ),
            },
            {
                "drillId": "g02_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "countable_uncountable",
                "errorTags": ["core:article_noun"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "资深导师向年轻研究员提供了实用的建议。（advice 为不可数名词，严禁加 a/an 或复数 -s）",
                    "scene": "学术科研指导",
                    "keySkeleton": "Senior mentors + offered / gave + young researchers + practical advice.",
                    "hintKeywords": ["mentors", "practical advice", "researchers"],
                    "requiredPatterns": ["advice", "researchers"],
                    "acceptableAnswers": [
                        "Senior mentors offered young researchers practical advice.",
                        "Senior mentors gave practical advice to young researchers.",
                    ],
                    "naturalRef": "Senior mentors offered young researchers practical advice.",
                    "formalRef": "Experienced academic supervisors provided early-career researchers with practical advice.",
                    "pitfallTip": "advice 是绝对不可数名词，切勿写成 a practical advice 或 practical advices；researchers 泛指群体须用复数。",
                    "errorTag": "core:article_noun",
                },
            },
            {
                "drillId": "g02_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "generic_specific_article",
                "errorTags": ["core:article_noun"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "公立教育促进社会公平，而这所农村学校的教育需要更多设备。（前半句泛指零冠词，后半句特指加 the，equipment 不可数）",
                    "scene": "教育资源均衡",
                    "keySkeleton": "Public education promotes..., while the education in this rural school requires more equipment.",
                    "hintKeywords": ["Public education", "the education", "equipment"],
                    "requiredPatterns": ["education", "the education", "equipment"],
                    "acceptableAnswers": [
                        "Public education promotes social fairness, while the education in this rural school needs more equipment.",
                        "Public education promotes social equity, whereas the education in this rural school requires more equipment.",
                    ],
                    "naturalRef": "Public education promotes social fairness, while the education in this rural school needs more equipment.",
                    "formalRef": "Public education fosters social equity, whereas the education at this rural school requires additional equipment.",
                    "pitfallTip": "前半句泛指广义公立教育不加 The；后半句限定到 in this rural school 必须加 the；句末 equipment 严禁加 -s。",
                    "errorTag": "core:article_noun",
                },
            },
            {
                "drillId": "g02_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "pronoun_consistency",
                "errorTags": ["core:pronoun_ref"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "沿海城市的交通流量远超内陆城镇。（使用 The traffic volume... 搭配单数比较替代代词 that）",
                    "scene": "区域交通对比",
                    "keySkeleton": "The traffic volume in coastal cities + far exceeds + that in inland towns.",
                    "hintKeywords": ["traffic volume", "exceeds", "that in"],
                    "requiredPatterns": ["volume", "that"],
                    "acceptableAnswers": [
                        "The traffic volume in coastal cities far exceeds that in inland towns.",
                        "The traffic volume of coastal cities far exceeds that of inland towns.",
                    ],
                    "naturalRef": "The traffic volume in coastal cities far exceeds that in inland towns.",
                    "formalRef": "The traffic volume in coastal metropolitan areas substantially exceeds that in inland towns.",
                    "pitfallTip": "被比较核心词是单数名词 volume，后半句必须用 that in inland towns 对称指代，切勿误用 those 或漏掉 that。",
                    "errorTag": "core:pronoun_ref",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g02_1",
                "cardType": "rule",
                "ruleTitleZh": "单数可数名词禁裸奔与学术不可数五虎铁律",
                "coreFormula": "单数可数必带 a/an/the/my 或改复数；evidence/advice/equipment/research/information 禁 a/an 与 -s",
                "pitfallSummaryZh": "切勿漏写单数可数名词前的限定词（*buy new laptop），也绝不给不可数学术名词加复数 -s（*informations / *equipments）。",
                "remediationRoute": {
                    "unitId": "G02",
                    "atomId": "atom:clinic:grammar_g02",
                    "stageIndex": 2,
                    "sliceId": "g02_sl1_countability",
                    "targetHash": "#/foundation/grammar?unit=G02&stage=2",
                    "labelZh": "回看 G02 可数/不可数名词切片",
                },
                "variants": [
                    make_variant(
                        "g02_d1_v1",
                        "下列哪一句在名词可数性与限定词搭配上完全正确？",
                        "Each researcher recorded detailed information using a portable sensor.",
                        [
                            (
                                "Each researcher recorded detailed informations using portable sensor.",
                                "不可数名词 information 误加了复数 -s，而单数可数名词 sensor 前反而漏了冠词 a。",
                                "core:article_noun",
                            ),
                            (
                                "Each researcher recorded a detailed information using a portable sensor.",
                                "information 为不可数名词，不能直接与不定冠词 a 连用。",
                                "core:article_noun",
                            ),
                            (
                                "Each researchers recorded detailed information using portable sensors.",
                                "限定词 Each 后必须接单数可数名词 researcher，不能跟复数 researchers。",
                                "core:article_noun",
                            ),
                        ],
                        "Each 接单数可数 researcher，不可数名词 information 零冠词原形，单数可数 sensor 前带不定冠词 a。",
                        example_sentence="Each researcher recorded detailed information using a portable sensor.",
                        example_zh="每位研究人员都用便携式传感器记录了详细信息。",
                    ),
                    make_variant(
                        "g02_d1_v2",
                        "要表达“新证据表明这项医院设备需要定期校准”，哪一句语法零瑕疵？",
                        "New evidence indicates this hospital equipment requires regular calibration.",
                        [
                            (
                                "New evidences indicate these hospital equipments require regular calibration.",
                                "evidence 与 equipment 双双属于不可数名词，均严禁添加复数词尾 -s 或搭配 these。",
                                "core:article_noun",
                            ),
                            (
                                "A new evidence indicates this hospital equipment requires regular calibration.",
                                "evidence 是不可数抽象名词，前面绝不能加不定冠词 A（表一项证据须用 a piece of evidence）。",
                                "core:article_noun",
                            ),
                            (
                                "New evidence indicate this hospital equipments require regular calibration.",
                                "单数不可数主语 evidence 漏了谓语第三人称单数 -s，且 equipment 误加了复数词尾。",
                                "core:sv_agreement",
                            ),
                        ],
                        "evidence 与 equipment 均保持不可数单数形态，分别触发单数谓语 indicates 与 requires。",
                        example_sentence="New evidence indicates this hospital equipment requires regular calibration.",
                        example_zh="新证据表明这套医院设备需要定期校准。",
                    ),
                    make_variant(
                        "g02_d1_v3",
                        "修复中式裸奔病句 '*Graduate needs clear career plan before autumn'，哪一项最地道？",
                        "A graduate needs a clear career plan before autumn recruitment starts.",
                        [
                            (
                                "Graduate needs a clear career plan before the autumn recruitment starts.",
                                "句首主语 Graduate 为单数可数名词，无任何冠词裸奔依然构成语法错误。",
                                "core:article_noun",
                            ),
                            (
                                "Graduates need clear career plan before autumn recruitment starts.",
                                "主语虽改为复数 Graduates，但宾语单数可数名词 plan 依然无限定词裸奔。",
                                "core:article_noun",
                            ),
                            (
                                "A graduate needs clear career advices before autumn recruitment starts.",
                                "替换成的不可数名词 advice 被错误加上了复数词尾 -s（advices）。",
                                "core:article_noun",
                            ),
                        ],
                        "单数可数主语 A graduate 与单数可数宾语 a clear career plan 均补齐不定冠词 a，彻底消除裸奔。",
                        example_sentence="A graduate needs a clear career plan before autumn recruitment starts.",
                        example_zh="毕业生在秋招开始前需要一份清晰的职业规划。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g02_2",
                "cardType": "rule",
                "ruleTitleZh": "泛指/特指冠词边界与 it/they/that/those 代词一致",
                "coreFormula": "泛指整类 Ø + N复/不可数；后置限定 the + N；比较替代：单数/不可数用 that，复数用 those",
                "pitfallSummaryZh": "泛指抽象概念切勿乱加 The；代词回指与比较级替代必须严格对齐先行词中心词的单复数。",
                "remediationRoute": {
                    "unitId": "G02",
                    "atomId": "atom:clinic:grammar_g02",
                    "stageIndex": 2,
                    "sliceId": "g02_sl3_pronouns",
                    "targetHash": "#/foundation/grammar?unit=G02&stage=2",
                    "labelZh": "回看 G02 冠词边界与代词指代一致切片",
                },
                "variants": [
                    make_variant(
                        "g02_d2_v1",
                        "句子 'The employment rate of STEM graduates exceeds ____ of arts graduates.' 横线处应填？",
                        "that",
                        [
                            (
                                "those",
                                "被比较的主语中心词是单数名词 rate（而非介词宾语 graduates），不能误选复数代词 those。",
                                "core:pronoun_ref",
                            ),
                            (
                                "it",
                                "人称代词 it 不能后接 of 短语作比较结构中的同类名词替代词，须用指示代词 that。",
                                "core:pronoun_ref",
                            ),
                            (
                                "them",
                                "宾格人称代词 them 既单复数错误，也无法接后置定语 of arts graduates。",
                                "core:pronoun_ref",
                            ),
                        ],
                        "被比较的核心词是单数名词 The employment rate，必须使用单数指示代词 that（of...）对称替代。",
                        example_sentence="The employment rate of STEM graduates exceeds that of arts graduates.",
                        example_zh="理工科毕业生的就业率高于文科毕业生的就业率。",
                    ),
                    make_variant(
                        "g02_d2_v2",
                        "哪一句同时做到了“泛指/特指冠词准确”且“后文人称代词单复数一致”？",
                        "Public museums preserve cultural heritage, and they inspire curiosity among schoolchildren.",
                        [
                            (
                                "The public museums preserve cultural heritage, and it inspires curiosity among children.",
                                "泛指所有公共博物馆不应加 The，且复数先行词 museums 后误用了单数代词 it。",
                                "core:pronoun_ref",
                            ),
                            (
                                "Public museums preserve the cultural heritage, and it inspires curiosity among children.",
                                "广义泛指文化遗产无需加 the，且若回指复数 museums 必须用复数代词 they 而非模糊的 it。",
                                "core:article_noun",
                            ),
                            (
                                "Public museum preserves cultural heritage, and they inspire curiosity among children.",
                                "句首单数可数名词 Public museum 裸奔，且与后半句复数代词 they 单复数冲突。",
                                "core:article_noun",
                            ),
                        ],
                        "复数名词 Public museums 与不可数名词 cultural heritage 均用零冠词泛指，复数代词 they 精准回指 museums。",
                        example_sentence="Public museums preserve cultural heritage, and they inspire curiosity among schoolchildren.",
                        example_zh="公共博物馆保护文化遗产，并激发学龄儿童的好奇心。",
                    ),
                    make_variant(
                        "g02_d2_v3",
                        "在 'Carbon emissions from older diesel lorries far exceed ____ from electric vans.' 中应填？",
                        "those",
                        [
                            (
                                "that",
                                "被比较主语中心词 Carbon emissions 为复数名词，误用单数替代代词 that 违反数的一致。",
                                "core:pronoun_ref",
                            ),
                            (
                                "this",
                                "近指单数代词 this 既无法在比较句中回指复数 emissions，也单复数失配。",
                                "core:pronoun_ref",
                            ),
                            (
                                "its",
                                "单数形容词性物主代词 its 后不能直接跟介词短语 from electric vans。",
                                "core:pronoun_ref",
                            ),
                        ],
                        "被比较的核心词是复数名词 Carbon emissions，必须用复数指示代词 those（from...）对称替代。",
                        example_sentence="Carbon emissions from older diesel lorries far exceed those from electric vans.",
                        example_zh="老旧柴油货车的碳排放量远高于电动厢式货车的碳排放量。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊强化冠词与代词链条",
            "descriptionZh": "在主题微造句中持续巩固可数/不可数名词边界及 it/they/that/those 一致性。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Shard 01"),
}


# =============================================================================
# G03 — 介词短语后置“括号剥离法”与远距主谓一致
# =============================================================================

G03: Dict[str, Any] = {
    "unitId": "G03",
    "atomId": "atom:clinic:grammar_g03",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 3,
    "code": "G03",
    "titleZh": "介词短语后置“括号剥离法”与远距主谓一致",
    "subtitleZh": "扭转中式前置定语语序，用括号剥离 20 词学术长句介词挂件，攻克远距主谓一致陷阱",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 3,
    "legacyAliases": ["L1.5", "atom:clinic:spine_l1_5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 'The quality of these urban housing projects' 紧挨着复数 projects，谓语却只能用单数 has？",
        "scenarioContextZh": "中文定语全堆在“的”字前面，英文却把介词短语一串串挂在核心名词后面；一旦视线被紧挨动词的复数介词宾语带偏，主谓一致立刻崩盘。",
        "contrastivePair": {
            "wrongSentence": "The quality of these urban housing projects have improved markedly.",
            "wrongNoteZh": "误把紧挨动词的介词宾语 projects 当成主语，选了复数助动词 have。",
            "rightSentence": "The quality of these urban housing projects has improved markedly.",
            "rightNoteZh": "用括号剥离后置介词短语 (of these urban housing projects)，真正主语是单数 The quality，配单数 has。",
            "highlights": [
                {"text": "The quality", "role": "subject", "label": "真正单数主语 S"},
                {"text": "of these urban housing projects", "role": "modifier", "label": "括号剥离介词挂件"},
                {"text": "has improved", "role": "verb", "label": "远距单数谓语 V"},
            ],
            "speakRightText": "The quality of these urban housing projects has improved markedly.",
        },
        "cognitiveInsightZh": "任何介词（of/in/on/from/across/with/as well as）后面的名词都是“括号里的挂件”，永远没有资格决定主句谓语的单复数！",
        "entryQuickCheck": make_quick_check(
            "g03_s1_qc1",
            "运用“括号剥离法”剔除所有介词短语后，下列哪一句的语序与远距主谓一致完全正确？",
            "The expansion of underground railway lines across major cities reduces road congestion.",
            [
                (
                    "The expansion of underground railway lines across major cities reduce road congestion.",
                    "被复数介词宾语 lines 和 cities 迷惑而误用原形谓语 reduce，忽略了真正主语是单数 The expansion。",
                    "core:sv_agreement",
                ),
                (
                    "Across major cities of underground railway lines the expansion reduces road congestion.",
                    "照搬中文“各大城市地铁线路的扩张”前置语序，把 of 介词定语错误堆到核心名词 the expansion 前面。",
                    "core:word_order",
                ),
                (
                    "The lead engineer, along with three technicians, inspect the tunnel ventilation weekly.",
                    "along with three technicians 属于附加介词挂件，真正单数主语 engineer 要求单数谓语 inspects。",
                    "core:sv_agreement",
                ),
            ],
            "剥离 (of underground railway lines) 与 (across major cities) 后，单数主语 The expansion 精准匹配单数谓语 reduces。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g03_sl1_post_nominal",
                "branchTag": "post_nominal_order",
                "badge": "机制切片 1",
                "headlineZh": "名词后置挂件铁律：中文“关于 X 的报告” = 英文“报告 + 关于 X”",
                "explanationZh": "单个形容词放在名词前，但凡是“介词 + 名词”构成的定语（on air quality / from rural towns / among young adults），英文一律后置挂在核心名词右侧，绝不按中文语序塞在名词前。",
                "formulaText": "核心名词短语 Head NP + (Prep + Object NP) 后置修饰",
                "contrastivePair": {
                    "wrongSentence": "The institute published about marine plastics a detailed survey.",
                    "wrongNoteZh": "按中文“发表了一份关于海洋塑料的详尽调查”把介词短语塞到了核心名词 a detailed survey 前。",
                    "rightSentence": "The institute published a detailed survey on marine plastics.",
                    "rightNoteZh": "先摆出核心宾语名词短语 a detailed survey，再在右侧挂载介词短语 on marine plastics。",
                    "highlights": [
                        {"text": "a detailed survey", "role": "object", "label": "核心名词短语"},
                        {"text": "on marine plastics", "role": "modifier", "label": "后置介词定语"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g03_s2_qc1",
                    "要地道表达“【来自不同文化背景的大学生之间的】合作能增进互信”（注意定语修饰对象与后置顺序），哪一句语序完全正确？",
                    "Cooperation among university students from diverse cultural backgrounds fosters mutual trust.",
                    [
                        (
                            "From diverse cultural backgrounds among university students cooperation fosters mutual trust.",
                            "将两串中文前置介词定语硬堆在主语核心词 cooperation 左侧，完全违背英文后置修饰语序。",
                            "core:word_order",
                        ),
                        (
                            "Cooperation fosters mutual trust among university students from diverse cultural backgrounds.",
                            "把修饰主语“合作”的定语拆到句尾宾语 trust 后，意思被扭曲为“在大学生之间增进互信”。",
                            "core:word_order",
                        ),
                        (
                            "Among university students cooperation from diverse cultural backgrounds foster mutual trust.",
                            "不仅主语定语位置错乱，不可数单数主语 cooperation 还误配了复数谓语 foster。",
                            "core:sv_agreement",
                        ),
                    ],
                    "核心主语 Cooperation 居首，右侧依次级联挂接 (among university students) 与 (from diverse cultural backgrounds)，单数谓语 fosters 闭合。",
                ),
            },
            {
                "sliceId": "g03_sl2_stripping",
                "branchTag": "bracket_stripping",
                "badge": "机制切片 2",
                "headlineZh": "20 词长句“括号剥离法”：见介词打左括号，到名词尾打右括号，一秒现主干",
                "explanationZh": "遇到 20 词以上的学术长句无需逐词硬啃：见到 of/in/on/for/across/during/from 立刻打上虚拟括号 (...) 直至该名词短语结束，把所有括号整体折叠后，剩下的裸词就是 S + V (+ O) 核心主干！",
                "formulaText": "S (of A) (in B) (during C) + V + O (for D)  ==>  S + V + O",
                "contrastivePair": {
                    "wrongSentence": "Public investment in rural broadband networks across mountain provinces transform local clinics.",
                    "wrongNoteZh": "未剥离两串介词短语，被紧靠动词的复数名词 provinces 误导而写了原形动词 transform。",
                    "rightSentence": "Public investment in rural broadband networks across mountain provinces transforms local clinics.",
                    "rightNoteZh": "剥离 (in rural broadband networks) (across mountain provinces) 后，主干即 Public investment transforms local clinics。",
                    "highlights": [
                        {"text": "Public investment", "role": "subject", "label": "剥离后主语 S"},
                        {"text": "in rural broadband networks across mountain provinces", "role": "modifier", "label": "双层括号挂件 (...)"},
                        {"text": "transforms", "role": "verb", "label": "主干谓语 V"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g03_s2_qc2",
                    "对 20 词长句 'The steady decline in wild bee populations across intensive farming regions threatens global fruit harvests every spring.' 使用括号剥离法后，其极简主干是？",
                    "The steady decline threatens global fruit harvests.",
                    [
                        (
                            "Wild bee populations threaten global fruit harvests.",
                            "wild bee populations 位于介词 in 之后，属于括号内的介词宾语而非全句语法主语。",
                            "core:grammar_g01",
                        ),
                        (
                            "Intensive farming regions threaten global fruit harvests.",
                            "intensive farming regions 位于介词 across 之后，同样是修饰性介词宾语而非主语。",
                            "core:grammar_g01",
                        ),
                        (
                            "Wild bee populations across farming regions decline every spring.",
                            "原句 decline 前带定冠词 The 且后接介词 in，此处 decline 是单数主语名词而非谓语动词。",
                            "core:grammar_g01",
                        ),
                    ],
                    "剥离 (in wild bee populations) 与 (across intensive farming regions) 及时间状语后，核心主干正是 The steady decline threatens global fruit harvests。",
                ),
            },
            {
                "sliceId": "g03_sl3_sva",
                "branchTag": "long_distance_sva",
                "badge": "机制切片 3",
                "headlineZh": "远距主谓一致双杀陷阱：of 复数假邻词 + along with / as well as 随从结构",
                "explanationZh": "除了 A of B 结构只看 A 的单复数外，当主语后跟着 along with、as well as、together with、rather than 引出的附加成分时，它们在语法上等同于括号介词挂件——谓语单复数 100% 只听最前面主语的号令！",
                "formulaText": "A (of B复数) + V单/复(随A)  |  A单数, (along with / as well as B复数), + V单数",
                "contrastivePair": {
                    "wrongSentence": "The museum director, as well as four senior curators, attend the archive review.",
                    "wrongNoteZh": "误把 as well as 当成并列连词 and，跟着复数 curators 选了复数动词 attend。",
                    "rightSentence": "The museum director, as well as four senior curators, attends the archive review.",
                    "rightNoteZh": "括号剥离 (, as well as four senior curators,) 后，唯一语法主语是单数 The museum director，配 attends。",
                    "highlights": [
                        {"text": "The museum director", "role": "subject", "label": "唯一语法主语 S"},
                        {"text": "as well as four senior curators", "role": "modifier", "label": "括号随从挂件"},
                        {"text": "attends", "role": "verb", "label": "单数谓语 V"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g03_s2_qc3",
                    "下列哪一句在包含远距修饰或随从短语时，主谓单复数配合完全正确？",
                    "A strict set of laboratory safety rules protects junior chemists from toxic fumes.",
                    [
                        (
                            "A strict set of laboratory safety rules protect junior chemists from toxic fumes.",
                            "主语核心词是单数名词 set 而非介词宾语 rules，谓语动词漏了第三人称单数词尾 -s。",
                            "core:sv_agreement",
                        ),
                        (
                            "The lead architect, together with two civil engineers, are inspecting the bridge foundation.",
                            "together with two civil engineers 是附加随从短语，单数主语 architect 必须配系动词 is 而非 are。",
                            "core:sv_agreement",
                        ),
                        (
                            "New regulations on industrial wastewater discharge across this province has reduced river pollution.",
                            "剥离介词短语后真正主语是复数名词 regulations（并非单数 province），助动词须用复数 have 而非 has。",
                            "core:sv_agreement",
                        ),
                    ],
                    "剥离 (of laboratory safety rules) 后，核心单数主语 A strict set 严格对应单数谓语动词 protects。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g03_s3_d1",
                "tierLabel": "locate",
                "branchTag": "bracket_stripping",
                "errorTags": ["core:sv_agreement"],
                "drill": _make_svo_spotter(
                    "在这句 20 词学术长句中，请用“括号剥离法”剔除所有介词短语，依次点选出真正的【单数主语中心词】与【唯一谓语动词】：",
                    [
                        "The",
                        "rapid",
                        "growth",
                        "of",
                        "battery",
                        "recycling",
                        "plants",
                        "across",
                        "coastal",
                        "industrial",
                        "zones",
                        "lowers",
                        "raw",
                        "material",
                        "costs",
                        "for",
                        "local",
                        "electric",
                        "vehicle",
                        "makers.",
                    ],
                    ["growth", "lowers"],
                    "剥离 (of battery recycling plants) 与 (across coastal industrial zones) 后，核心主语为单数名词 growth，唯一谓语为单数动词 lowers。",
                ),
            },
            {
                "drillId": "g03_s3_d2",
                "tierLabel": "locate",
                "branchTag": "bracket_stripping",
                "errorTags": ["core:sv_agreement"],
                "drill": _make_svo_spotter(
                    "请剥离这句 20 词长句中的介词挂件，依次点选出真正的【复数主语中心词】与【复数谓语动词】：",
                    [
                        "Strict",
                        "inspections",
                        "of",
                        "imported",
                        "seafood",
                        "shipments",
                        "at",
                        "major",
                        "southern",
                        "container",
                        "ports",
                        "prevent",
                        "food",
                        "contamination",
                        "across",
                        "regional",
                        "supermarket",
                        "supply",
                        "chains",
                        "today.",
                    ],
                    ["inspections", "prevent"],
                    "剥离 (of imported seafood shipments) 与 (at major southern container ports) 后，复数主语 inspections 支配复数谓语 prevent。",
                ),
            },
            {
                "drillId": "g03_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "post_nominal_order",
                "errorTags": ["core:word_order"],
                "drill": make_spot_and_fix_choice(
                    "后置定语排雷 1",
                    "经过三个月监测，市政委员会发布了一份关于空气污染的详尽报告。",
                    [
                        "After three months of monitoring,",
                        "the municipal council",
                        "published",
                        "about air pollution a detailed report.",
                    ],
                    3,
                    "a detailed report on air pollution.",
                    [
                        (
                            "on air pollution a detailed report.",
                            "仅更换介词仍未纠正中式前置定语语序，介词短语必须置于核心名词 report 右侧。",
                            "core:word_order",
                        ),
                        (
                            "detailed report on air pollution.",
                            "report 在此表“一份具体报告”为单数可数名词，删掉不定冠词 a 会引发单数可数裸奔错误。",
                            "core:article_noun",
                        ),
                        (
                            "a detailed air pollution's report.",
                            "无生命抽象概念 air pollution 一般不用所有格 's 表专题内容，地道学术表达为 a report on air pollution。",
                            "core:word_order",
                        ),
                    ],
                    "After three months of monitoring, the municipal council published a detailed report on air pollution.",
                    "英文介词短语修饰名词时必须后置：先写核心名词短语 a detailed report，再挂接专题介词短语 on air pollution。",
                    grammar_hint="检查宾语名词短语与介词修饰语的前后顺序，扭转中文“关于……的报告”前置定语习惯。",
                    error_tag="core:word_order",
                ),
            },
            {
                "drillId": "g03_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "远距主谓一致排雷 2",
                    "zhIntent": "近年来，这些新建城市保障房项目的整体质量已显著提升。",
                    "segments": [
                        "The overall quality",
                        "of these newly constructed urban housing projects",
                        "have improved",
                        "markedly in recent years.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "用括号剥离介词引导的长定语，找准句首真正的单数不可数主语中心词，将现在完成时助动词连同过去分词改为第三人称单数形态。",
                    "fixMode": "input",
                    "acceptedFixes": ["has improved"],
                    "correctedFullSentence": "The overall quality of these newly constructed urban housing projects has improved markedly in recent years.",
                    "explanationZh": "介词宾语 projects 虽紧靠动词但无权决定谓语；真正主语是单数 The overall quality，助动词必须用 has。",
                    "errorTag": "core:sv_agreement",
                },
            },
            {
                "drillId": "g03_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "post_nominal_order",
                "errorTags": ["core:word_order"],
                "drill": make_spot_and_fix_choice(
                    "后置定语排雷 3",
                    "许多雇主在校园招聘中非常看重团队项目中的实践经验。",
                    [
                        "Many technology employers",
                        "highly value",
                        "in team projects practical experience",
                        "during campus recruitment.",
                    ],
                    2,
                    "practical experience in team projects",
                    [
                        (
                            "in team projects practical experiences",
                            "不仅介词短语前置语序未改，experience 表“经验”时还是不可数名词，误加了复数 -s。",
                            "core:article_noun",
                        ),
                        (
                            "a practical experience in team projects",
                            "experience 表抽象“经验”时不可数（表一次经历才可数），此处指实践经验不应加不定冠词 a。",
                            "core:article_noun",
                        ),
                        (
                            "team projects' practical experience",
                            "无生命名词 team projects 不宜用 's 所有格表场景范围，应使用后置介词短语 in team projects。",
                            "core:word_order",
                        ),
                    ],
                    "Many technology employers highly value practical experience in team projects during campus recruitment.",
                    "核心宾语不可数名词短语 practical experience 置前，范围介词短语 in team projects 紧随其后修饰。",
                    grammar_hint="把修饰“实践经验”的介词短语移到核心名词右侧，同时留意“经验”不可数。",
                    error_tag="core:word_order",
                ),
            },
            {
                "drillId": "g03_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "bracket_stripping",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "20 词学术句括号剥离锁主干",
                    "questions": [
                        make_mcq_question(
                            "g03_s3_mcq1",
                            "剥离介词短语后，哪一句 20 词学术长句的主语中心词与谓语单复数完全匹配？",
                            "The availability of affordable rental flats near central underground stations attracts young talent.",
                            [
                                (
                                    "The availability of affordable rental flats near central underground stations attract young talent.",
                                    "被复数介词宾语 flats 和 stations 干扰而误用复数谓语 attract，真正主语是单数 availability。",
                                    "core:sv_agreement",
                                ),
                                (
                                    "Affordable rental flats near the central underground station in this district attracts young talent.",
                                    "剥离 near... 与 in... 后真正主语是复数名词 flats，误配了第三人称单数谓语 attracts。",
                                    "core:sv_agreement",
                                ),
                                (
                                    "Near central underground stations of affordable rental flats the availability attracts young talent.",
                                    "将修饰主语 availability 的 of 短语倒置到核心名词左侧，造成严重语序断裂。",
                                    "core:word_order",
                                ),
                            ],
                            "剥离 (of affordable rental flats) 与 (near central underground stations) 后，单数主语 availability 精准匹配单数谓语 attracts。",
                        )
                    ],
                },
            },
            {
                "drillId": "g03_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "随从短语（along with / as well as）主谓一致",
                    "questions": [
                        make_mcq_question(
                            "g03_s3_mcq2",
                            "当主语带有 along with 或 as well as 附加成分时，哪一句的谓语形态完全正确？",
                            "The chief clinical researcher, along with four laboratory assistants, checks the data daily.",
                            [
                                (
                                    "The chief clinical researcher, along with four laboratory assistants, check the data daily.",
                                    "along with four laboratory assistants 只是括号附加挂件，单数主语 researcher 要求谓语用单数 checks。",
                                    "core:sv_agreement",
                                ),
                                (
                                    "Experienced nurses, as well as the ward supervisor, is attending the emergency briefing.",
                                    "真正主语是句首复数名词 Experienced nurses，不能受单数随从宾语 supervisor 干扰而误用单数 is。",
                                    "core:sv_agreement",
                                ),
                                (
                                    "The local library, together with three community centres, offer free evening literacy classes.",
                                    "单数主语 The local library 不受 together with 复数随从词影响，谓语必须用单数 offers。",
                                    "core:sv_agreement",
                                ),
                            ],
                            "剥离 (, along with four laboratory assistants,) 后，单数主语 researcher 严格支配单数谓语 checks。",
                        )
                    ],
                },
            },
            {
                "drillId": "g03_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "post_nominal_order",
                "errorTags": ["core:word_order"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "多层介词后置定语语序辨析",
                    "questions": [
                        make_mcq_question(
                            "g03_s3_mcq3",
                            "表达“公众对长途货运造成的噪音污染的担忧正在上升”，哪一句后置挂件与谓语均正确？",
                            "Public concern over noise pollution from heavy freight lorries is growing steadily.",
                            [
                                (
                                    "Over noise pollution from heavy freight lorries public concern is growing steadily.",
                                    "over noise pollution 是修饰名词 concern 的介词定语而非全句状语，前置到句首导致修饰断裂。",
                                    "core:word_order",
                                ),
                                (
                                    "Public concern over noise pollution from heavy freight lorries are growing steadily.",
                                    "受紧挨动词的复数介词宾语 lorries 迷惑误用复数 are，真正主语是单数不可数名词 concern。",
                                    "core:sv_agreement",
                                ),
                                (
                                    "Public concern from heavy freight lorries over noise pollution are growing steadily.",
                                    "两层后置定语挂接错位（变成“来自货车的担忧”），且主谓单复数 are 亦错误。",
                                    "core:word_order",
                                ),
                            ],
                            "核心主语 Public concern 后依次挂载 (over noise pollution) 与 (from heavy freight lorries)，单数谓语 is growing 准确呼应 concern。",
                        )
                    ],
                },
            },
            {
                "drillId": "g03_s3_d9",
                "tierLabel": "transform",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "远距主系表主谓一致填空",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "The primary cause of frequent flight delays at busy coastal airports ____ severe seasonal fog.",
                    "answers": [["is", "remains"]],
                    "explanation": "剥离 (of frequent flight delays) 与 (at busy coastal airports) 两层复数介词挂件后，真正主语是单数 The primary cause，故系动词填单数 is 或 remains。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g03_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "bracket_stripping",
                "errorTags": ["core:sv_agreement"],
                "drill": _make_svo_spotter(
                    "在这句 21 词学术长句中，请剥离三处介词短语挂件，依次点选出核心【单数主语中心词】与【单数谓语动词】：",
                    [
                        "The",
                        "gradual",
                        "replacement",
                        "of",
                        "ageing",
                        "coal",
                        "boilers",
                        "in",
                        "northern",
                        "industrial",
                        "towns",
                        "during",
                        "winter",
                        "months",
                        "improves",
                        "regional",
                        "air",
                        "quality",
                        "for",
                        "local",
                        "residents.",
                    ],
                    ["replacement", "improves"],
                    "剥离 (of ageing coal boilers)、(in northern industrial towns) 与 (during winter months) 后，单数主语 replacement 精准对应单数谓语 improves。",
                ),
            },
            {
                "drillId": "g03_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": _make_svo_spotter(
                    "在这句含 as well as 随从结构的 20 词句中，请依次点选出决定谓语单复数的【真正主语中心词】与【单数谓语动词】：",
                    [
                        "The",
                        "chairperson",
                        "of",
                        "the",
                        "regional",
                        "transport",
                        "committee,",
                        "as",
                        "well",
                        "as",
                        "three",
                        "urban",
                        "planners,",
                        "supports",
                        "the",
                        "new",
                        "harbour",
                        "tramway",
                        "proposal",
                        "strongly.",
                    ],
                    ["chairperson", "supports"],
                    "剥离 (of the regional transport committee) 与 (, as well as three urban planners,) 后，唯一单数主语中心词 chairperson 支配单数谓语 supports。",
                ),
            },
            {
                "drillId": "g03_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "post_nominal_order",
                "errorTags": ["core:word_order"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "这份关于可再生能源的报告吸引了广泛关注。（介词短语 on/about... 必须后置修饰核心名词 report）",
                    "scene": "环境与能源报告",
                    "keySkeleton": "This report on renewable energy + attracted / drew + widespread attention.",
                    "hintKeywords": ["report on", "renewable energy", "widespread attention"],
                    "requiredPatterns": ["report", "energy", "attention"],
                    "acceptableAnswers": [
                        "This report on renewable energy attracted widespread attention.",
                        "The report about renewable energy drew wide public attention.",
                    ],
                    "naturalRef": "This report on renewable energy attracted widespread attention.",
                    "formalRef": "The comprehensive report on renewable energy attracted widespread public attention.",
                    "pitfallTip": "切勿按中文语序写成 *This about renewable energy report；必须先写核心名词 This report，再后置挂接 on renewable energy。",
                    "errorTag": "core:word_order",
                },
            },
            {
                "drillId": "g03_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "这些社区诊所的服务质量影响了数千个家庭。（以 The service quality of... 作主语，注意一般现在时远距单数主谓一致）",
                    "scene": "基层医疗服务",
                    "keySkeleton": "The service quality of these community clinics + affects + thousands of families.",
                    "hintKeywords": ["quality of", "clinics", "affects", "families"],
                    "requiredPatterns": ["quality", "of", "affects"],
                    "acceptableAnswers": [
                        "The service quality of these community clinics affects thousands of families.",
                        "The quality of these community clinics affects thousands of households.",
                    ],
                    "naturalRef": "The service quality of these community clinics affects thousands of families.",
                    "formalRef": "The overall service quality of these neighbourhood clinics directly affects thousands of local households.",
                    "pitfallTip": "紧挨动词的 clinics 只是 of 括号里的介词宾语，真正单数主语 quality 决定一般现在时谓语必须加 -s（affects）。",
                    "errorTag": "core:sv_agreement",
                },
            },
            {
                "drillId": "g03_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "long_distance_sva",
                "errorTags": ["core:sv_agreement"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "首席建筑师以及两名工程师每周检查这座桥梁。（使用 along with 或 as well as，谓语严格跟单数主语一致）",
                    "scene": "工程安全巡检",
                    "keySkeleton": "The chief architect, along with two engineers, + inspects + this bridge every week.",
                    "hintKeywords": ["chief architect", "along with", "inspects", "bridge"],
                    "requiredPatterns": ["architect", "inspects"],
                    "acceptableAnswers": [
                        "The chief architect, along with two engineers, inspects this bridge every week.",
                        "The chief architect, as well as two engineers, inspects the bridge weekly.",
                    ],
                    "naturalRef": "The chief architect, along with two engineers, inspects this bridge every week.",
                    "formalRef": "The lead structural architect, as well as two site engineers, inspects the harbour bridge weekly.",
                    "pitfallTip": "along with / as well as 不是并列连词 and！谓语动词只能对齐最前面的单数主语 architect，必须写单数 inspects。",
                    "errorTag": "core:sv_agreement",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g03_1",
                "cardType": "rule",
                "ruleTitleZh": "介词短语后置修饰与 20 词长句“括号剥离法”",
                "coreFormula": "核心名词 Head NP + (Prep + NP) 后置；剥离全部 (...) 即得 S + V + O 主干",
                "pitfallSummaryZh": "严禁按中文“关于 X 的 Y”把介词定语塞到名词左侧；读长句先给介词短语打括号，绝不把介词宾语误认作主语。",
                "remediationRoute": {
                    "unitId": "G03",
                    "atomId": "atom:clinic:grammar_g03",
                    "stageIndex": 2,
                    "sliceId": "g03_sl2_stripping",
                    "targetHash": "#/foundation/grammar?unit=G03&stage=2",
                    "labelZh": "回看 G03 后置定语与括号剥离法切片",
                },
                "variants": [
                    make_variant(
                        "g03_d1_v1",
                        "表达“一项针对青少年睡眠习惯的全国调查揭示了显著差异”，哪一句后置定语语序完全地道？",
                        "A national survey on teenage sleeping habits reveals striking regional differences.",
                        [
                            (
                                "On teenage sleeping habits a national survey reveals striking regional differences.",
                                "将修饰名词 survey 的专题介词定语 on... 错误前置到句首，割裂了名词与其后置定语。",
                                "core:word_order",
                            ),
                            (
                                "A national on teenage sleeping habits survey reveals striking regional differences.",
                                "照搬中文语序把介词短语塞进冠词与核心名词 survey 之间，属于典型中式语序硬伤。",
                                "core:word_order",
                            ),
                            (
                                "A national survey on teenage sleeping habits reveal striking regional differences.",
                                "语序虽正确，但误把复数介词宾语 habits 当主语而选了复数谓语 reveal（主语为单数 survey）。",
                                "core:sv_agreement",
                            ),
                        ],
                        "核心单数主语 A national survey 置前，右侧挂接后置介词定语 on teenage sleeping habits，配单数谓语 reveals。",
                        example_sentence="A national survey on teenage sleeping habits reveals striking regional differences.",
                        example_zh="一项关于青少年睡眠习惯的全国调查揭示了显著的地区差异。",
                    ),
                    make_variant(
                        "g03_d1_v2",
                        "剥离介词挂件后，长句 'The network of bicycle lanes across southern suburbs connects five rail stations.' 的真正主谓骨架是？",
                        "The network connects",
                        [
                            (
                                "bicycle lanes connect",
                                "bicycle lanes 位于介词 of 之后，属于括号内的修饰挂件而非全句主语。",
                                "core:grammar_g01",
                            ),
                            (
                                "southern suburbs connect",
                                "southern suburbs 位于介词 across 之后，是地点介词宾语而非动作发出者。",
                                "core:grammar_g01",
                            ),
                            (
                                "five rail stations connect",
                                "five rail stations 位于及物谓语 connects 之后，充当全句宾语而非主语。",
                                "core:grammar_g01",
                            ),
                        ],
                        "剥离 (of bicycle lanes) 与 (across southern suburbs) 两层括号后，单数主语 The network 直接连接单数谓语 connects。",
                        example_sentence="The network of bicycle lanes across southern suburbs connects five rail stations.",
                        example_zh="遍布南郊的自行车道网络连通了五座火车站。",
                    ),
                    make_variant(
                        "g03_d1_v3",
                        "下列哪一句准确运用后置介词短语表达了“农村诊所合格医生的短缺”这一完整主语结构？",
                        "The shortage of qualified doctors in rural clinics delays routine treatments.",
                        [
                            (
                                "In rural clinics of qualified doctors the shortage delays routine treatments.",
                                "将两串中文前置“的”字定语倒置在核心名词 the shortage 左侧，语序完全失控。",
                                "core:word_order",
                            ),
                            (
                                "The shortage of qualified doctors in rural clinics delay routine treatments.",
                                "被紧挨动词的复数介词宾语 doctors 与 clinics 误导，单数主语 shortage 错配了复数谓语 delay。",
                                "core:sv_agreement",
                            ),
                            (
                                "Shortage of qualified doctors in rural clinics are delaying routine treatments.",
                                "特指单数可数名词 shortage 句首漏了定冠词 The，且单数主语错配了复数助动词 are。",
                                "core:sv_agreement",
                            ),
                        ],
                        "The shortage 居首，后置级联 (of qualified doctors) 与 (in rural clinics)，并由单数谓语 delays 准确呼应 shortage。",
                        example_sentence="The shortage of qualified doctors in rural clinics delays routine treatments.",
                        example_zh="农村诊所合格医生的短缺延误了常规治疗。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g03_2",
                "cardType": "rule",
                "ruleTitleZh": "远距主谓一致铁律（of 链条与 along with / as well as 随从）",
                "coreFormula": "A (of B) + V(随A)  |  A, (along with / as well as / together with B), + V(100% 随A)",
                "pitfallSummaryZh": "紧挨谓语动词的介词宾语永远是“假主语”；along with / as well as 绝不等于 and，绝不把单数主语叠加成复数。",
                "remediationRoute": {
                    "unitId": "G03",
                    "atomId": "atom:clinic:grammar_g03",
                    "stageIndex": 2,
                    "sliceId": "g03_sl3_sva",
                    "targetHash": "#/foundation/grammar?unit=G03&stage=2",
                    "labelZh": "回看 G03 远距主谓一致切片",
                },
                "variants": [
                    make_variant(
                        "g03_d2_v1",
                        "句子 'The price of fresh organic vegetables in downtown supermarkets ____ every winter.' 横线处应填？",
                        "rises sharply",
                        [
                            (
                                "rise sharply",
                                "vegetables 与 supermarkets 均在介词括号内，单数主语 The price 不能配复数动词原形 rise。",
                                "core:sv_agreement",
                            ),
                            (
                                "are rising sharply",
                                "单数主语 The price 与复数助动词 are 发生远距主谓不一致冲突。",
                                "core:sv_agreement",
                            ),
                            (
                                "raises sharply",
                                "raise 是及物动词后面必须带宾语（提高某物），此处无宾语表“价格自身上涨”须用不及物动词 rises。",
                                "core:verb_valency",
                            ),
                        ],
                        "剥离 (of fresh organic vegetables) 与 (in downtown supermarkets) 后，单数主语 The price 配不及物单数谓语 rises。",
                        example_sentence="The price of fresh organic vegetables in downtown supermarkets rises sharply every winter.",
                        example_zh="市中心超市里新鲜有机蔬菜的价格每年冬天都会大幅上涨。",
                    ),
                    make_variant(
                        "g03_d2_v2",
                        "句子 'The orchestra conductor, together with twenty violinists, ____ on stage now.' 横线处应填？",
                        "is rehearsing",
                        [
                            (
                                "are rehearsing",
                                "together with twenty violinists 属于括号随从挂件，不能把单数主语 conductor 变成复数谓语 are。",
                                "core:sv_agreement",
                            ),
                            (
                                "have rehearsed",
                                "复数现在完成时既违背单数主语 conductor 的主谓一致，又与时间标志 now 的此刻进行态不符。",
                                "core:sv_agreement",
                            ),
                            (
                                "were rehearsing",
                                "复数过去进行时既与单数主语 conductor 主谓失配，又与当前时间标志 now 发生时态冲突。",
                                "core:tense_aspect",
                            ),
                        ],
                        "括号剥离 (, together with twenty violinists,) 后，单数主语 conductor 搭配现在进行时单数谓语 is rehearsing。",
                        example_sentence="The orchestra conductor, together with twenty violinists, is rehearsing on stage now.",
                        example_zh="管弦乐团指挥正与二十名小提琴手在舞台上排练。",
                    ),
                    make_variant(
                        "g03_d2_v3",
                        "下列哪一句在复杂修饰干扰下依然保持了 100% 精准的主谓单复数一致？",
                        "Frequent delays on the suburban rail network frustrate thousands of daily commuters.",
                        [
                            (
                                "Frequent delays on the suburban rail network frustrates thousands of daily commuters.",
                                "被紧靠动词的单数介词宾语 network 误导而用了单数谓语 frustrates，真正主语是复数 delays。",
                                "core:sv_agreement",
                            ),
                            (
                                "A series of public lectures on marine biology attract hundreds of local teenagers.",
                                "a series of... 核心单数名词 series 作主语表“一整套系列讲座”时，学术规范谓语应配单数 attracts。",
                                "core:sv_agreement",
                            ),
                            (
                                "The main benefit of flexible working hours for working parents are reduced commuting stress.",
                                "剥离两串介词短语后真正主语是单数 The main benefit，系动词必须用单数 is 而非复数 are。",
                                "core:sv_agreement",
                            ),
                        ],
                        "剥离 (on the suburban rail network) 后，真正主语是复数名词 delays（而非单数 network），准确匹配复数谓语 frustrate。",
                        example_sentence="Frequent delays on the suburban rail network frustrate thousands of daily commuters.",
                        example_zh="城郊铁路网的频繁延误让数以千计的日常通勤者感到沮丧。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊操练长句剥离与远距一致",
            "descriptionZh": "通过带多层介词修饰语的汉译英微造句，彻底固化后置语序与主谓单复数直觉。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Shard 01"),
}


# =============================================================================
# G04 — 动词及物/不及物配价铁律与 to do vs doing 宾语分工
# =============================================================================

G04: Dict[str, Any] = {
    "unitId": "G04",
    "atomId": "atom:clinic:grammar_g04",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 4,
    "code": "G04",
    "titleZh": "动词及物/不及物配价铁律与 to do vs doing 宾语分工",
    "subtitleZh": "根治及物动词画蛇添足加介词、不及物动词漏介词，精准拆解不定式与动名词宾语语义边界",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 4,
    "legacyAliases": ["G11", "atom:clinic:spine_g11"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么“讨论方案”写 discuss about 就扣分，而“毕业某大学”写 graduate university 也立刻错？",
        "scenarioContextZh": "背单词只背中文释义不记动词“配价接口（vt. 直连宾语 vs vi. 必接介词）”，再碰上后面接另一动作该用 to do 还是 doing，写出的简单句步步是坑。",
        "contrastivePair": {
            "wrongSentence": "The panel discussed about the budget and suggested to delay the project.",
            "wrongNoteZh": "及物动词 discuss 误加冗余介词 about；suggest 后只能接 doing 作宾语却误接了不定式 to delay。",
            "rightSentence": "The panel discussed the budget and suggested delaying the project.",
            "rightNoteZh": "及物动词 discussed 直接咬合名词宾语 the budget；suggested 搭配动名词宾语 delaying。",
            "highlights": [
                {"text": "discussed the budget", "role": "verb", "label": "及物直连宾语"},
                {"text": "suggested delaying", "role": "object", "label": "suggest + doing"},
            ],
            "speakRightText": "The panel discussed the budget and suggested delaying the project.",
        },
        "cognitiveInsightZh": "每个英文实义动词出厂就焊死了接口规格：及物动词（vt.）直吞名词绝不夹介词，不及物动词（vi.）必须架介词桥梁才能碰宾语；接动作宾语时，to do 指向“尚未发生的未来目标”，doing 承载“正在/已有活动或体验”。",
        "entryQuickCheck": make_quick_check(
            "g04_s1_qc1",
            "下列哪一句在“及物/不及物介词配价”与“to do / doing 宾语分工”上完全正确？",
            "Graduates from this institute tend to avoid working excessive overtime.",
            [
                (
                    "Students should contact with the admissions office before they enter into the hall.",
                    "contact（联系）与 enter（进入具体场所）均为及物动词，误加 with 和 into 属于典型画蛇添足。",
                    "core:verb_valency",
                ),
                (
                    "Local residents participated the public hearing and objected to build a noisy car park.",
                    "不及物动词 participate 漏了必带介词 in；object to 中的 to 是介词，后须接动名词 building 而非原形。",
                    "core:verb_valency",
                ),
                (
                    "Many young families cannot afford buying large flats, so they consider to rent suburban homes.",
                    "afford 后固定接不定式 to buy（未发生的能力目标），而 consider 后固定接动名词 renting，两处完全颠倒。",
                    "core:non_finite",
                ),
            ],
            "tend 后接不定式 to avoid 指向倾向目标，avoid 后接动名词 working 表示规避某种常态活动，双层接口严丝合缝。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g04_sl1_transitive",
                "branchTag": "transitive_no_prep",
                "badge": "机制切片 1",
                "headlineZh": "六大纯及物陷阱词（discuss/marry/enter/contact/approach/emphasise）：直吞宾语，严禁加介词！",
                "explanationZh": "受中文“讨论关于、联系与、进入进、接近到、强调在、和某人结婚”诱导，考生极易给这六个纯及物动词强塞介词；记住它们本身已含介词语义，后面直接跟名词宾语！",
                "formulaText": "discuss / marry / enter / contact / approach / emphasise + NP（零介词直连！）",
                "contrastivePair": {
                    "wrongSentence": "Modern engineering courses strongly emphasise on practical safety skills.",
                    "wrongNoteZh": "把及物动词 emphasise 跟名词短语 put emphasis on 混为一谈，误加冗余介词 on。",
                    "rightSentence": "Modern engineering courses strongly emphasise practical safety skills.",
                    "rightNoteZh": "及物动词 emphasise 直接支配名词宾语 practical safety skills，干净紧凑。",
                    "highlights": [
                        {"text": "emphasise", "role": "verb", "label": "纯及物动词 vt."},
                        {"text": "practical safety skills", "role": "object", "label": "零介词直连宾语 O"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g04_s2_qc1",
                    "下列哪一句对六大高频及物动词的运用完全零冗余介词？",
                    "As the express train approached the central station, passengers contacted their families.",
                    [
                        (
                            "As the express train approached to the central station, passengers contacted their families.",
                            "approach 作“接近某地”讲是纯及物动词，直接接 the central station，严禁加冗余介词 to。",
                            "core:verb_valency",
                        ),
                        (
                            "Visitors must register at reception before they enter into the rare manuscript reading room.",
                            "enter 表“步入具体房间/建筑”时为纯及物动词，直接接 reading room，不可误加介词 into。",
                            "core:verb_valency",
                        ),
                        (
                            "Two childhood friends married with each other after working in the same coastal town.",
                            "marry 表“与某人结婚”是及物动词（marry somebody），严禁按中文直译添加介词 with。",
                            "core:verb_valency",
                        ),
                    ],
                    "approached 直接带宾语 the central station，contacted 直接带宾语 their families，两处及物配价均精准地道。",
                ),
            },
            {
                "sliceId": "g04_sl2_intransitive",
                "branchTag": "intransitive_with_prep",
                "badge": "机制切片 2",
                "headlineZh": "五大必带介词不及物搭配（listen to / graduate from / participate in / account for / object to）",
                "explanationZh": "与纯及物词相反，不及物动词本身没有“抓手”，后面若要接宾语必须焊牢专属介词：listen to（听）、graduate from（毕业于）、participate in（参与）、account for（占……比例/解释）、object to（反对，注意此处 to 是介词！）。",
                "formulaText": "listen to | graduate from | participate in | account for | object to (+ NP / doing)",
                "contrastivePair": {
                    "wrongSentence": "Solar farms now account thirty percent of regional power generation.",
                    "wrongNoteZh": "account 表“占比”时是不及物动词，漏掉介词 for 导致名词短语 thirty percent 悬空。",
                    "rightSentence": "Solar farms now account for thirty percent of regional power generation.",
                    "rightNoteZh": "补齐必带介词 for，构成固定学术配价 account for + 比例宾语。",
                    "highlights": [
                        {"text": "account for", "role": "verb", "label": "vi. + 专属介词"},
                        {"text": "thirty percent of regional power generation", "role": "object", "label": "介词宾语"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g04_s2_qc2",
                    "下列哪一句的不及物动词介词配价及后续宾语形态完全正确？",
                    "Local shopkeepers strongly object to paying higher street parking charges.",
                    [
                        (
                            "Local shopkeepers strongly object to pay higher street parking charges this year.",
                            "object to 中的 to 是介词而非不定式符号，后面接动作时必须用动名词 paying 而非动词原形 pay。",
                            "core:non_finite",
                        ),
                        (
                            "Over three hundred undergraduates participated the regional robotics competition.",
                            "participate 是不及物动词，后面接赛事宾语前漏掉了必不可少的介词 in。",
                            "core:verb_valency",
                        ),
                        (
                            "My elder sister graduated Manchester University with first-class honours in chemistry.",
                            "graduate 表“从某校毕业”时为不及物用法，连接学校名称前必须加上介词 from。",
                            "core:verb_valency",
                        ),
                    ],
                    "object 搭配专属介词 to，且介词 to 后准确接动名词短语 paying higher street parking charges 作介词宾语。",
                ),
            },
            {
                "sliceId": "g04_sl3_nonfinite_obj",
                "branchTag": "infinitive_vs_gerund",
                "badge": "机制切片 3",
                "headlineZh": "宾语分工铁律：未发生目标用 to do，活动体验用 doing（兼破 stop/remember/regret 双义词）",
                "explanationZh": "接动作当宾语时：① 指向“未来决定/企图/负担能力”接 to do（decide/tend/afford/refuse to do）；② 指向“既有实践/建议考虑/逃避承认”接 doing（avoid/suggest/consider/admit doing）；③ remember/stop/regret 接 to do 表“接下来去做（未做）”，接 doing 表“做过/正在做的事（已发生）”。",
                "formulaText": "decide/tend/afford/refuse + to do（未发生）  |  avoid/suggest/consider/admit + doing（活动/已发生）",
                "contrastivePair": {
                    "wrongSentence": "Busy commuters tend avoiding peak trains and consider to cycle instead.",
                    "wrongNoteZh": "tend 后误接了动名词 avoiding，而 consider 后又误接了不定式 to cycle，两处宾语形态全反。",
                    "rightSentence": "Busy commuters tend to avoid peak trains and consider cycling instead.",
                    "rightNoteZh": "tend to avoid（倾向于某行为）与 consider cycling（考虑骑行方案）各归其位。",
                    "highlights": [
                        {"text": "tend to avoid", "role": "verb", "label": "tend + to do"},
                        {"text": "consider cycling", "role": "object", "label": "consider + doing"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g04_s2_qc3",
                    "对比 remember / forget 接 to do 与 doing 的语义边界，哪一句表达了“请记得离开实验室前关灯（灯还没关）”？",
                    "Please remember to switch off the laboratory lights before leaving.",
                    [
                        (
                            "Please remember switching off the laboratory lights before leaving tonight.",
                            "remember switching off 表示“记得以前关过灯这件事（动作已发生）”，与提醒即将关灯的祈使语境矛盾。",
                            "core:non_finite",
                        ),
                        (
                            "Please do not forget switching off the laboratory lights before leaving.",
                            "forget switching off 表示“忘记自己曾经关过灯”，提醒别忘去做尚未执行的关灯动作须用 forget to switch off。",
                            "core:non_finite",
                        ),
                        (
                            "Please remember switch off the laboratory lights before leaving tonight.",
                            "祈使句谓语 remember 后直接碰撞动词原形 switch off 构成双动词错误，未发生目标须用不定式 to switch off。",
                            "core:non_finite",
                        ),
                    ],
                    "关灯是离开前“尚未执行的目标动作”，因此 remember 后必须接不定式 to switch off。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g04_s3_d1",
                "tierLabel": "locate",
                "branchTag": "transitive_no_prep",
                "errorTags": ["core:verb_valency"],
                "drill": _make_svo_spotter(
                    "请依次点选出句中零介词直连的【纯及物谓语动词】及其【直接宾语中心词】：",
                    [
                        "Experienced",
                        "career",
                        "counsellors",
                        "regularly",
                        "contact",
                        "regional",
                        "employers",
                        "before",
                        "summer.",
                    ],
                    ["contact", "employers"],
                    "contact 是纯及物动词，直接支配名词宾语中心词 employers，中间绝不加冗余介词 with。",
                ),
            },
            {
                "drillId": "g04_s3_d2",
                "tierLabel": "locate",
                "branchTag": "intransitive_with_prep",
                "errorTags": ["core:verb_valency"],
                "drill": _make_svo_spotter(
                    "请依次点选出该句中构成“占比”固定配价的【不及物动词】与【必带介词】：",
                    [
                        "Offshore",
                        "wind",
                        "turbines",
                        "now",
                        "account",
                        "for",
                        "forty",
                        "percent",
                        "of",
                        "coastal",
                        "electricity.",
                    ],
                    ["account", "for"],
                    "不及物动词 account 必须与专属介词 for 焊合，才能引出后面的比例宾语 forty percent。",
                ),
            },
            {
                "drillId": "g04_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "transitive_no_prep",
                "errorTags": ["core:verb_valency"],
                "drill": make_spot_and_fix_choice(
                    "及物配价排雷 1",
                    "资深城市规划师将在周五的议会会议上讨论海港电车延伸方案。",
                    [
                        "Senior urban planners",
                        "will discuss about",
                        "the harbour tram extension",
                        "at Friday's council meeting.",
                    ],
                    1,
                    "will discuss",
                    [
                        (
                            "will discuss on",
                            "discuss 是纯及物动词，把冗余介词 about 换成 on 依然违背及物动词直连宾语铁律。",
                            "core:verb_valency",
                        ),
                        (
                            "will discussing",
                            "情态助动词 will 后必须接动词原形，will discussing 属于助动词形态硬伤。",
                            "core:grammar_g01",
                        ),
                        (
                            "are discuss about",
                            "既犯了系动词 are 加动词原形的双动词错误，又未删去 discuss 后的冗余介词 about。",
                            "core:double_verb",
                        ),
                    ],
                    "Senior urban planners will discuss the harbour tram extension at Friday's council meeting.",
                    "discuss 本身即意为 talk about，属于纯及物动词，后面必须零介词直连宾语 the harbour tram extension。",
                    grammar_hint="检查谓语动词本身是否已经属于可直接接宾语的及物动词，剔除母语直译多加的介词。",
                    error_tag="core:verb_valency",
                ),
            },
            {
                "drillId": "g04_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "intransitive_with_prep",
                "errorTags": ["core:verb_valency"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "不及物配价排雷 2",
                    "zhIntent": "去年七月，超过五百名医学生从这所省立大学毕业。",
                    "segments": [
                        "Over five hundred medical students",
                        "graduated",
                        "this provincial university",
                        "last July.",
                    ],
                    "flawedSegmentIndex": 1,
                    "grammarHint": "该谓语动词属于不及物动词，后面连接母校名称时必须在过去式动词后补齐表示来源出处的专属介词。",
                    "fixMode": "input",
                    "acceptedFixes": ["graduated from"],
                    "correctedFullSentence": "Over five hundred medical students graduated from this provincial university last July.",
                    "explanationZh": "graduate 表“从某校毕业”时为不及物用法，必须通过介词 from 连接宾语 this provincial university。",
                    "errorTag": "core:verb_valency",
                },
            },
            {
                "drillId": "g04_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "infinitive_vs_gerund",
                "errorTags": ["core:non_finite"],
                "drill": make_spot_and_fix_choice(
                    "宾语分工排雷 3",
                    "公共卫生专家建议在小学生群体中减少每日糖分摄入。",
                    [
                        "Public health specialists",
                        "suggest to reduce",
                        "daily sugar intake",
                        "among primary school pupils.",
                    ],
                    1,
                    "suggest reducing",
                    [
                        (
                            "suggest reduce",
                            "单句单谓语铁律下，suggest 后不能直接裸接另一动词原形 reduce 充当宾语。",
                            "core:double_verb",
                        ),
                        (
                            "suggest for reducing",
                            "suggest 是及物动词直接接动名词作宾语，中间插入介词 for 纯属画蛇添足。",
                            "core:verb_valency",
                        ),
                        (
                            "suggest to reducing",
                            "suggest 后不接介词 to，写成 suggest to reducing 混淆了 suggest doing 与 object to doing。",
                            "core:non_finite",
                        ),
                    ],
                    "Public health specialists suggest reducing daily sugar intake among primary school pupils.",
                    "suggest 属于只接动名词（doing）作直接宾语的核心动词，绝不存在 *suggest to do 的合法结构。",
                    grammar_hint="回忆该及物动词后面接动作作直接宾语时，该用不定式还是动名词。",
                    error_tag="core:non_finite",
                ),
            },
            {
                "drillId": "g04_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "transitive_no_prep",
                "errorTags": ["core:verb_valency"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "及物动词零介词辨析",
                    "questions": [
                        make_mcq_question(
                            "g04_s3_mcq1",
                            "下列哪一句中的及物动词没有混入任何中式冗余介词？",
                            "Quiet electric buses entered the historic town centre without disturbing residents.",
                            [
                                (
                                    "Quiet electric buses entered into the historic town centre early this morning.",
                                    "enter 表“进入具体物理空间”时是纯及物动词，误加 into 属于中式冗余介词错误。",
                                    "core:verb_valency",
                                ),
                                (
                                    "University lecturers constantly emphasise on academic integrity during orientation week.",
                                    "及物动词 emphasise 后面应直接接宾语 academic integrity，严禁添加冗余介词 on。",
                                    "core:verb_valency",
                                ),
                                (
                                    "International applicants should contact with our visa office before booking flights.",
                                    "contact 作动词时为纯及物用法（contact somebody），误加介词 with 混淆了名词词组 in contact with。",
                                    "core:verb_valency",
                                ),
                            ],
                            "entered 直接接具体场所宾语 the historic town centre，介词 without 后接动名词 disturbing，配价完全准确。",
                        )
                    ],
                },
            },
            {
                "drillId": "g04_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "infinitive_vs_gerund",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "to do 与 doing 宾语选型辨析",
                    "questions": [
                        make_mcq_question(
                            "g04_s3_mcq2",
                            "哪一句准确匹配了动词与后续非谓语宾语（to do vs doing）的固定分工？",
                            "Many independent bookshops cannot afford to pay rising high-street rents.",
                            [
                                (
                                    "Many independent bookshops cannot afford paying rising high-street rents today.",
                                    "afford（负担得起未发生的开销）后面固定接不定式 to do，不能接动名词 paying。",
                                    "core:non_finite",
                                ),
                                (
                                    "Experienced drivers always avoid to use mobile phones while operating vehicles.",
                                    "avoid（规避某种行为活动）后面固定接动名词 using，严禁接不定式 to use。",
                                    "core:non_finite",
                                ),
                                (
                                    "The airline refused offering meal vouchers to passengers during the brief delay.",
                                    "refuse（拒绝去做某项未执行的动作）后面必须接不定式 to offer 而非动名词 offering。",
                                    "core:non_finite",
                                ),
                            ],
                            "afford 指向是否有财力承担某项动作，固定搭配不定式 to pay 作宾语。",
                        )
                    ],
                },
            },
            {
                "drillId": "g04_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "infinitive_vs_gerund",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "双义动词（stop / remember / regret）语义判别",
                    "questions": [
                        make_mcq_question(
                            "g04_s3_mcq3",
                            "要准确表达“为了保护咽喉，这位歌手三年前彻底戒掉了吸烟”，应选哪一句？",
                            "To protect his voice, the singer stopped smoking cigarettes three years ago.",
                            [
                                (
                                    "To protect his voice, the singer stopped to smoke cigarettes three years ago.",
                                    "stopped to smoke 意为“停下手头的事去抽烟”，与“保护嗓子戒烟”的句意彻底相反！",
                                    "core:non_finite",
                                ),
                                (
                                    "To protect his voice, the singer decided quitting cigarettes three years ago.",
                                    "decide 指向未来决心目标，后面必须接不定式 to quit，不能接动名词 quitting。",
                                    "core:non_finite",
                                ),
                                (
                                    "To protect his voice, the singer avoided to smoke cigarettes three years ago.",
                                    "avoid 后面只能接动名词 smoking 作宾语，误接不定式 to smoke 违背宾语分工。",
                                    "core:non_finite",
                                ),
                            ],
                            "stop doing 表示“终止正在进行或长期持续的习惯动作（戒烟）”，与护嗓目的严密契合。",
                        )
                    ],
                },
            },
            {
                "drillId": "g04_s3_d9",
                "tierLabel": "transform",
                "branchTag": "intransitive_with_prep",
                "errorTags": ["core:verb_valency"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "不及物动词专属介词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Battery electric vehicles now account ____ over half of new car registrations in northern cities.",
                    "answers": [["for"]],
                    "explanation": "account 表“占（一定比例或份额）”时为不及物动词，后面必须搭配专属介词 for 引出比例宾语。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g04_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "infinitive_vs_gerund",
                "errorTags": ["core:non_finite"],
                "drill": _make_svo_spotter(
                    "在这句含双层非谓语宾语的句子中，请依次点选出 tend to 后的【不定式原形】与 delay 后的【动名词宾语】：",
                    [
                        "During",
                        "uncertain",
                        "economic",
                        "periods,",
                        "prudent",
                        "households",
                        "tend",
                        "to",
                        "delay",
                        "purchasing",
                        "expensive",
                        "imported",
                        "appliances.",
                    ],
                    ["delay", "purchasing"],
                    "tend 后固定接不定式 to delay（倾向做某事），而 delay 作为及物动词后固定接动名词 purchasing（推迟某项购买活动）。",
                ),
            },
            {
                "drillId": "g04_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "intransitive_with_prep",
                "errorTags": ["core:verb_valency"],
                "drill": _make_svo_spotter(
                    "请在该句中依次点选出构成“参与”配价的【不及物谓语动词】、【专属介词】以及句末 avoid 支配的【动名词宾语】：",
                    [
                        "Hundreds",
                        "of",
                        "coastal",
                        "villagers",
                        "actively",
                        "participate",
                        "in",
                        "recycling",
                        "schemes",
                        "and",
                        "avoid",
                        "burning",
                        "household",
                        "plastic",
                        "waste.",
                    ],
                    ["participate", "in", "burning"],
                    "不及物动词 participate 必须配介词 in 才能接名词宾语 schemes；并列谓语 avoid 后固定接动名词 burning 作宾语。",
                ),
            },
            {
                "drillId": "g04_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "transitive_no_prep",
                "errorTags": ["core:verb_valency"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "委员会将在明天上午讨论这项交通方案。（discuss 为纯及物动词，严禁误加介词 about）",
                    "scene": "市政规划会议",
                    "keySkeleton": "The committee + will discuss + this transport proposal + tomorrow morning.",
                    "hintKeywords": ["committee", "discuss", "transport proposal"],
                    "requiredPatterns": ["committee", "discuss"],
                    "acceptableAnswers": [
                        "The committee will discuss this transport proposal tomorrow morning.",
                        "The committee will discuss the transport plan tomorrow morning.",
                    ],
                    "naturalRef": "The committee will discuss this transport proposal tomorrow morning.",
                    "formalRef": "The municipal committee will discuss the regional transport proposal tomorrow morning.",
                    "pitfallTip": "discuss 已经包含“关于”的及物支配力，切勿画蛇添足写成 *discuss about this transport proposal！",
                    "errorTag": "core:verb_valency",
                },
            },
            {
                "drillId": "g04_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "intransitive_with_prep",
                "errorTags": ["core:verb_valency"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "许多当地居民反对在公园附近建造大型停车场。（使用 object to + doing 结构）",
                    "scene": "社区公共事务",
                    "keySkeleton": "Many local residents + object to + building + a large car park near the park.",
                    "hintKeywords": ["residents", "object to", "building", "car park"],
                    "requiredPatterns": ["object to", "building"],
                    "acceptableAnswers": [
                        "Many local residents object to building a large car park near the park.",
                        "Many local residents strongly object to building a large car park near the park.",
                    ],
                    "naturalRef": "Many local residents object to building a large car park near the park.",
                    "formalRef": "Numerous neighbourhood residents strongly object to constructing an extensive car park beside the public park.",
                    "pitfallTip": "object 是不及物动词必带介词 to，且此处的 to 是介词，后面接动词“建造”必须用动名词 building 而非原形 build！",
                    "errorTag": "core:non_finite",
                },
            },
            {
                "drillId": "g04_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "infinitive_vs_gerund",
                "errorTags": ["core:non_finite"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "医生建议每天步行，但许多忙碌的职员往往乘坐出租车。（前半句用 suggest doing，后半句用 tend to do）",
                    "scene": "健康与现代生活",
                    "keySkeleton": "Doctors suggest walking every day, but many busy clerks tend to take taxis.",
                    "hintKeywords": ["suggest walking", "tend to", "take taxis"],
                    "requiredPatterns": ["suggest", "tend to"],
                    "acceptableAnswers": [
                        "Doctors suggest walking every day, but many busy office workers tend to take taxis.",
                        "Doctors suggest walking daily, yet many busy employees tend to take taxis.",
                    ],
                    "naturalRef": "Doctors suggest walking every day, but many busy office workers tend to take taxis.",
                    "formalRef": "Physicians suggest walking daily, whereas numerous time-pressed employees tend to travel by taxi.",
                    "pitfallTip": "牢记分工：suggest 后面绝不能写 *suggest to walk（必须用 walking），tend 后面必须写 tend to take。",
                    "errorTag": "core:non_finite",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g04_1",
                "cardType": "rule",
                "ruleTitleZh": "及物动词禁冗余介词 vs 不及物动词必带专属介词铁律",
                "coreFormula": "vt. 直连：discuss/enter/contact/approach/emphasise/marry + O；vi. 必带：listen to/graduate from/participate in/account for/object to",
                "pitfallSummaryZh": "严禁写 *discuss about / *contact with / *emphasise on；也严禁漏写 *participate the event / *graduate university / *account 30%。",
                "remediationRoute": {
                    "unitId": "G04",
                    "atomId": "atom:clinic:grammar_g04",
                    "stageIndex": 2,
                    "sliceId": "g04_sl1_transitive",
                    "targetHash": "#/foundation/grammar?unit=G04&stage=2",
                    "labelZh": "回看 G04 及物与不及物配价切片",
                },
                "variants": [
                    make_variant(
                        "g04_d1_v1",
                        "下列哪一句中的动词与介词配价完全符合英文母语规范？",
                        "Candidates should contact the recruitment team directly before participating in interviews.",
                        [
                            (
                                "Candidates should contact with the recruitment team before participating interviews.",
                                "及物动词 contact 误加了冗余介词 with，而不及物动词 participating 反而漏了必带介词 in。",
                                "core:verb_valency",
                            ),
                            (
                                "Candidates should discuss about salary expectations when they approach to the final round.",
                                "discuss 与 approach 均为纯及物动词，误加 about 和 to 属于双处冗余介词错误。",
                                "core:verb_valency",
                            ),
                            (
                                "Candidates who graduated famous universities often emphasise on practical leadership.",
                                "不及物动词 graduated 漏了介词 from，而及物动词 emphasise 又画蛇添足多加了介词 on。",
                                "core:verb_valency",
                            ),
                        ],
                        "及物动词 contact 零介词直连宾语 team，不及物动词 participating 搭配专属介词 in 接 interviews。",
                        example_sentence="Candidates should contact the recruitment team directly before participating in interviews.",
                        example_zh="候选人在参加面试前应直接联系招聘团队。",
                    ),
                    make_variant(
                        "g04_d1_v2",
                        "句子 'Tourism revenues ____ nearly a quarter of the island's annual income.' 横线处应填？",
                        "account for",
                        [
                            (
                                "account about",
                                "account 表“占……份额”时固定搭配介词 for，不能误换为 about（表大约须写 account for about）。",
                                "core:verb_valency",
                            ),
                            (
                                "account",
                                "account 作“占比”讲是不及物动词，漏掉介词 for 无法直接支配后方名词宾语。",
                                "core:verb_valency",
                            ),
                            (
                                "emphasise on",
                                "不仅词义偏离“占比”，且及物动词 emphasise 后接 on 本身就是语法错配。",
                                "core:verb_valency",
                            ),
                        ],
                        "account for 是学术图表与议论文表达“占……比例”的黄金不及物动词短语。",
                        example_sentence="Tourism revenues account for nearly a quarter of the island's annual income.",
                        example_zh="旅游收入占该岛年度总收入的近四分之一。",
                    ),
                    make_variant(
                        "g04_d1_v3",
                        "哪一句正确修复了中式病句 '*The speaker emphasised on safety before entering into the lab'？",
                        "The speaker emphasised safety before entering the chemistry laboratory.",
                        [
                            (
                                "The speaker emphasised about safety before entering the chemistry laboratory.",
                                "把 on 换成 about 依然错误，emphasise 是纯及物动词，后面绝不能夹任何介词。",
                                "core:verb_valency",
                            ),
                            (
                                "The speaker emphasised safety before entering into the chemistry laboratory.",
                                "enter 表步入具体实验室空间时是纯及物动词，保留 into 仍属冗余介词错误。",
                                "core:verb_valency",
                            ),
                            (
                                "The speaker listened safety rules before entering the chemistry laboratory.",
                                "listen 是不及物动词，后面接宾语 safety rules 时漏掉了必带介词 to。",
                                "core:verb_valency",
                            ),
                        ],
                        "emphasised 与 entering 均为纯及物用法，分别直接连接宾语 safety 与 the chemistry laboratory。",
                        example_sentence="The speaker emphasised safety before entering the chemistry laboratory.",
                        example_zh="主讲人在进入化学实验室前强调了安全事项。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g04_2",
                "cardType": "rule",
                "ruleTitleZh": "非谓语宾语分工：未发生 to do vs 活动体验 doing（含双义词与介词 to）",
                "coreFormula": "decide/tend/afford/refuse + to do | avoid/suggest/consider/admit + doing | object to + doing",
                "pitfallSummaryZh": "严禁写 *suggest to do / *avoid to do / *afford doing；见到 object to 须认准 to 是介词，后接 doing！",
                "remediationRoute": {
                    "unitId": "G04",
                    "atomId": "atom:clinic:grammar_g04",
                    "stageIndex": 2,
                    "sliceId": "g04_sl3_nonfinite_obj",
                    "targetHash": "#/foundation/grammar?unit=G04&stage=2",
                    "labelZh": "回看 G04 to do 与 doing 宾语分工切片",
                },
                "variants": [
                    make_variant(
                        "g04_d2_v1",
                        "句子 'City planners are considering ____ car-free zones and have decided ____ bus frequencies.' 应填？",
                        "creating / to double",
                        [
                            (
                                "to create / doubling",
                                "consider 后须接动名词 creating，而 decide 后须接不定式 to double，该项两处全反。",
                                "core:non_finite",
                            ),
                            (
                                "to create / to double",
                                "consider（考虑某项行动方案）后面固定接动名词 doing，不能接不定式 to create。",
                                "core:non_finite",
                            ),
                            (
                                "creating / doubling",
                                "decide（决定去执行未来目标）后面固定接不定式 to double，不能接动名词 doubling。",
                                "core:non_finite",
                            ),
                        ],
                        "consider 搭配动名词 creating，decide 搭配不定式 to double，严格契合两类动词的宾语分工。",
                        example_sentence="City planners are considering creating car-free zones and have decided to double bus frequencies.",
                        example_zh="城市规划者正考虑设立无车区，并已决定将公交发车频次提高一倍。",
                    ),
                    make_variant(
                        "g04_d2_v2",
                        "对比 regret to do（遗憾地即将宣布）与 regret doing（后悔以前做过），哪一句表达“她后悔大学期间浪费了太多空闲时间”？",
                        "She deeply regrets wasting precious free time during her undergraduate years.",
                        [
                            (
                                "She deeply regrets to waste precious free time during her undergraduate years.",
                                "regret to do 仅用于“遗憾地要通知/宣布某件未发生的事（regret to inform）”，回顾往事须用 wasting。",
                                "core:non_finite",
                            ),
                            (
                                "She deeply objected to waste precious free time during her undergraduate years.",
                                "object to 中的 to 是介词，后面必须接动名词 wasting 而非动词原形 waste。",
                                "core:non_finite",
                            ),
                            (
                                "She deeply admitted to waste precious free time during her undergraduate years.",
                                "admit 表承认过往行为时后面应接动名词 wasting，接一般不定式 to waste 不合语法规范。",
                                "core:non_finite",
                            ),
                        ],
                        "大学时光已成过去，为“已发生行为”感到懊悔，regret 后必须接动名词 wasting。",
                        example_sentence="She deeply regrets wasting precious free time during her undergraduate years.",
                        example_zh="她非常后悔在本科阶段浪费了宝贵的业余时间。",
                    ),
                    make_variant(
                        "g04_d2_v3",
                        "在 'Several shift workers objected to ____ overnight without extra pay.' 中，横线处应填？（提示：留意 to 的词性）",
                        "working",
                        [
                            (
                                "work",
                                "object to 里的 to 是介词而非不定式标记，后面绝不能跟动词原形 work。",
                                "core:non_finite",
                            ),
                            (
                                "worked",
                                "介词 to 后面需要名词性成分充当介词宾语，不能跟过去式或过去分词 worked。",
                                "core:non_finite",
                            ),
                            (
                                "be working",
                                "动词原形 be 不能直接放在介词 to 之后充当宾语，介词后须直接接动名词 working。",
                                "core:non_finite",
                            ),
                        ],
                        "object to 中的 to 是纯正介词，介词后接动作作宾语必须使用动名词 working。",
                        example_sentence="Several shift workers objected to working overnight without extra pay.",
                        example_zh="好几名轮班工人反对在没有加班补贴的情况下通宵工作。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊强化动词配价与非谓语宾语",
            "descriptionZh": "在高频学术动词造句中彻底杜绝 discuss about、suggest to do 等母语负迁移。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Shard 01"),
}


# =============================================================================
# G05 — 核心时态体系与时间轴边界（含 P1-01 50 高频不规则动词三态速查表）
# =============================================================================

G05_IRREGULAR_VERBS_50_ROWS: List[List[str]] = [
    ["arise", "arose", "arisen", "出现；产生（不及物，常搭配 problems arise；切勿与及物 arouse 混淆）"],
    ["rise", "rose", "risen", "上升；增长（不及物无宾语，严格区分及物规则动词 raise / raised / raised 提高）"],
    ["lay", "laid", "laid", "放置；奠定（及物 lay foundations，严禁误拼为 *layed）"],
    ["lie", "lay", "lain", "位于；躺（不及物 lie in，过去式恰与及物原形 lay 同形；说谎为规则词 lie/lied/lied）"],
    ["seek", "sought", "sought", "寻求；试图（seek to do，注意是 -ought 而非 -aught）"],
    ["lead", "led", "led", "导致；引领（lead to，过去式与过去分词均为 led，勿与名词铅 lead 混拼）"],
    ["choose", "chose", "chosen", "选择（原形双 o，过去式与过去分词均为单 o：chose / chosen）"],
    ["fall", "fell", "fallen", "下降；跌落（过去式 fell 切勿与 feel 的过去式 felt 混淆）"],
    ["feel", "felt", "felt", "感到；认为（过去式与过去分词均为 felt，严格区分 fall 的过去式 fell）"],
    ["undergo", "underwent", "undergone", "经历；承受（及物学术高频词 undergo rapid transformation，按 go/went/gone 变形）"],
    ["overcome", "overcame", "overcome", "克服；解决（A-B-A 型，过去分词回归原形 overcome，禁写 *overcamed）"],
    ["withdraw", "withdrew", "withdrawn", "撤回；退出；提取（按 draw/drew/drawn 规律变形）"],
    ["spread", "spread", "spread", "传播；蔓延（A-A-A 三态同形，绝不存在 *spreaded）"],
    ["cost", "cost", "cost", "花费；使付出代价（表开销代价时 A-A-A 三态同形，禁写 *costed）"],
    ["broadcast", "broadcast", "broadcast", "广播；播报（A-A-A 三态同形，学术写作优先保持 broadcast 原形）"],
    ["shrink", "shrank", "shrunk", "缩减；萎缩（i-a-u 元音交替：shrink -> shrank -> shrunk）"],
    ["strike", "struck", "struck", "袭击；罢工；撞击（过去式与过去分词均为 struck）"],
    ["teach", "taught", "taught", "教授；教导（带 a 的 -aught 拼写，仅 catch 与 teach 用 -aught）"],
    ["bring", "brought", "brought", "带来；引起（bring about，带 r，切勿与 buy -> bought 混写）"],
    ["buy", "bought", "bought", "购买（无 r，注意与 bring -> brought 严格区分）"],
    ["catch", "caught", "caught", "捕捉；赶上（带 a 的 -aught 结尾，勿误写为 -ought）"],
    ["think", "thought", "thought", "思考；认为（-ought 结尾，注意保留不发音的 gh）"],
    ["fight", "fought", "fought", "对抗；奋斗（fight against，过去式与过去分词均为 fought）"],
    ["grow", "grew", "grown", "增长；成长；种植（ow -> ew -> own 规律，禁写 *growed）"],
    ["throw", "threw", "thrown", "投掷；丢弃（throw away，遵循 ow -> ew -> own 规律）"],
    ["know", "knew", "known", "知道；熟知（遵循 ow -> ew -> own 规律，完成时用 have known）"],
    ["draw", "drew", "drawn", "得出结论；吸引；绘制（draw a conclusion，过去分词为 drawn）"],
    ["fly", "flew", "flown", "飞行；乘机（过去分词 flown 切勿与规则词 flow/flowed/flowed“流动”混淆）"],
    ["write", "wrote", "written", "撰写；记录（过去式 wrote 单 t，过去分词 written 必须双写 t）"],
    ["drive", "drove", "driven", "驱动；驾驶（drive economic growth，过去分词 driven 单 v）"],
    ["ride", "rode", "ridden", "骑行；乘车（过去分词 ridden 必须双写 d，对比 driven 单辅音）"],
    ["begin", "began", "begun", "开始（i-a-u 交替：has begun 禁写 *has began；同类还有 swim/swam/swum）"],
    ["drink", "drank", "drunk", "饮用（i-a-u 元音交替，完成时用 drunk；同类还有 sing/sang/sung）"],
    ["sink", "sank", "sunk", "下沉；跌落（i-a-u 元音交替，图表下跌与海事高频词）"],
    ["run", "ran", "run", "运行；经营；奔跑（A-B-A 型，完成时 has run out，过去分词回到原形 run）"],
    ["become", "became", "become", "变成；成为（A-B-A 型：has become 最高频误写为 *has became！）"],
    ["come", "came", "come", "来到；出现（A-B-A 型：has come about，过去分词回到原形 come）"],
    ["hold", "held", "held", "举办；持有观点（hold the view，过去式与过去分词均为 held）"],
    ["stand", "stood", "stood", "站立；承受；代表（stand for，后两态均为 stood）"],
    ["understand", "understood", "understood", "理解；领会（完全遵循词根 stand -> stood 变形）"],
    ["lose", "lost", "lost", "失去；流失（动词原形单 o 为 lose，切勿误拼成形容词 loose“宽松的”）"],
    ["spend", "spent", "spent", "花费时间或金钱（词尾 d -> t，固定搭配 spend...on / doing）"],
    ["lend", "lent", "lent", "借出；提供支持（lend support to，遵循词尾 d -> t 规律）"],
    ["send", "sent", "sent", "发送；派遣（遵循词尾 d -> t 规律，禁写 *sended）"],
    ["build", "built", "built", "建造；构建（build infrastructure，词尾 d -> t，禁写 *builded）"],
    ["mean", "meant", "meant", "意味着；打算（原形尾加 t 读 /ment/，禁写 *meaned）"],
    ["keep", "kept", "kept", "保持；维持（长元音变短元音 ee -> e 加 t：kept）"],
    ["leave", "left", "left", "离开；留下；使处于（leave -> left -> left，注意拼写去 av 变 ft）"],
    ["meet", "met", "met", "满足需求；遇见（meet the demand，双 e 变单 e：met，禁写 *meeted）"],
    ["pay", "paid", "paid", "支付；付出代价（pay attention，与 lay -> laid 一致，严禁误拼为 *payed！）"],
]

if len(G05_IRREGULAR_VERBS_50_ROWS) != 50:
    raise AssertionError(f"Expected exactly 50 irregular verb rows, got {len(G05_IRREGULAR_VERBS_50_ROWS)}")


G05: Dict[str, Any] = {
    "unitId": "G05",
    "atomId": "atom:clinic:grammar_g05",
    "domain": "clinic",
    "courseGroup": "l2_grammar_course",
    "trackScope": "l2_shared",
    "order": 5,
    "code": "G05",
    "titleZh": "核心时态体系与时间轴边界",
    "subtitleZh": "划清“封闭过去点”与“连通现在跨度”铁界，精准驾驭客观常态、阶段进行时与“过去的过去”",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "grammar",
    "catExemptMinCefr": 3,
    "legacyAliases": ["L1.6", "atom:clinic:spine_l1_6", "atom:clinic:out_tense_passive"],
    "referenceTable": {
        "tableId": "g05_irregular_verbs_50",
        "toggleLabelZh": "展开 50 高频学术与考场不规则动词三态速查表",
        "columns": [
            "原形 (Base)",
            "过去式 (Past)",
            "过去分词 (Past Participle)",
            "核心释义与易错提示",
        ],
        "rows": G05_IRREGULAR_VERBS_50_ROWS,
    },
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么中文同样翻译成“已经上升了”，配 in 2019 绝不能用 has risen，配 since 2019 又绝不能用 rose？",
        "scenarioContextZh": "中文靠“了、过、已经”表语气而不分时间区间是否与“现在”切断；英文时态却像精准的坐标标尺——一旦时间锚点与现在断开，现在完成时立刻非法！",
        "contrastivePair": {
            "wrongSentence": "Solar power capacity has risen sharply in 2019 across this region.",
            "wrongNoteZh": "in 2019 是与现在彻底切断的“封闭过去时间点”，严禁与连着现在的现在完成时 has risen 混搭。",
            "rightSentence": "Solar power capacity rose sharply in 2019, and it has grown further since 2020.",
            "rightNoteZh": "封闭过去点 in 2019 配一般过去时 rose；从过去一直延续至今的跨度 since 2020 配现在完成时 has grown。",
            "highlights": [
                {"text": "rose sharply in 2019", "role": "verb", "label": "封闭过去 -> 一般过去时"},
                {"text": "has grown further since 2020", "role": "verb", "label": "连通现在 -> 现在完成时"},
            ],
            "speakRightText": "Solar power capacity rose sharply in 2019, and it has grown further since 2020.",
        },
        "cognitiveInsightZh": "选英文时态永远先盯“时间锚点”：① 与现在切断的过去历史点 = 一般过去时（did）；② 延续到此刻或对当下留有结果 = 现在完成时（have/has done）；③ 永恒规律 = 一般现在时，眼前阶段变化 = 现在进行时；④ 过去某节点之前已发生 = 过去完成时（had done）。",
        "entryQuickCheck": make_quick_check(
            "g05_s1_qc1",
            "根据时间轴锚点与不规则动词三态规范，下列哪一句的时态完全正确？",
            "Over the past decade, remote working has become common in technology firms.",
            [
                (
                    "Over the past decade, remote working became common in major technology firms.",
                    "Over the past decade（在过去十年至今的跨度内）连通现在，标准学术表达须用现在完成时 has become。",
                    "core:tense_aspect",
                ),
                (
                    "Over the past decade, remote working has became common in technology firms.",
                    "become 为 A-B-A 型不规则动词（become-became-become），助动词 has 后必须接过去分词 become 而非过去式 became。",
                    "core:irregular_verb",
                ),
                (
                    "In 2018, the municipal government has built three new suburban railway stations.",
                    "In 2018 是已经彻底结束的封闭过去年份，绝不能搭配现在完成时 has built（只能写 built）。",
                    "core:tense_aspect",
                ),
            ],
            "Over the past decade 锚定连通现在的十年跨度，单数动名词主语配 has + 准确过去分词 become。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "g05_sl1_past_vs_perf",
                "branchTag": "past_vs_present_perfect",
                "badge": "机制切片 1",
                "headlineZh": "一般过去时 vs 现在完成时：看时间段跟“现在”断没断！",
                "explanationZh": "凡带 in 2019、last decade、three years ago、between 2010 and 2015 等与当下断开的封闭过去标志，一律锁定一般过去时（did）；凡带 since 2019、over the past decade、in recent years、so far 等一路连到现在的跨度，一律锁定现在完成时（have/has + 过去分词）。",
                "formulaText": "封闭过去（in 2019 / last year）-> did  |  连通现在（since / over the past decade）-> have/has done",
                "contrastivePair": {
                    "wrongSentence": "Since 2018, household coal consumption fell steadily in northern towns.",
                    "wrongNoteZh": "since 2018 表示“从 2018 年一直延续至今”，主句误用只表封闭过去的过去式 fell。",
                    "rightSentence": "Since 2018, household coal consumption has fallen steadily in northern towns.",
                    "rightNoteZh": "since 2018 连通当下，主句采用现在完成时单数 has + 不规则过去分词 fallen（fall-fell-fallen）。",
                    "highlights": [
                        {"text": "Since 2018", "role": "modifier", "label": "连通现在锚点"},
                        {"text": "has fallen", "role": "verb", "label": "现在完成时 has + 过去分词"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g05_s2_qc1",
                    "对比封闭过去与连通现在的时间锚点，下列哪一句时态与动词变形均无懈可击？",
                    "Since the library opened in 2017, student borrowing numbers have risen twofold.",
                    [
                        (
                            "Since the library has opened in 2017, student borrowing numbers have risen twofold.",
                            "since 引导的时间起点从句带封闭年份 in 2017，从句内部必须用一般过去时 opened 而非 has opened。",
                            "core:tense_aspect",
                        ),
                        (
                            "Since the library opened in 2017, student borrowing numbers have rose twofold.",
                            "rise 的三态为 rise-rose-risen，助动词 have 后误填了过去式 rose 而非过去分词 risen。",
                            "core:irregular_verb",
                        ),
                        (
                            "Between 2012 and 2016, regional wind power output has grown by forty percent.",
                            "Between 2012 and 2016 是两端封死的历史区间，与现在无关，必须用一般过去时 grew 而非 has grown。",
                            "core:tense_aspect",
                        ),
                    ],
                    "since 从句内含过去起点 in 2017 用一般过去时 opened，主句表 2017 至今累计结果用现在完成时 have risen。",
                ),
            },
            {
                "sliceId": "g05_sl2_pres_vs_cont",
                "branchTag": "present_simple_vs_continuous",
                "badge": "机制切片 2",
                "headlineZh": "一般现在时 vs 现在进行时：客观规律/常态机制 vs 眼下阶段正在推进的变化",
                "explanationZh": "科学事实、普遍社会规律、永久特征一律用一般现在时（do/does）；只有强调“当前这一阶段/眼下正在临时推进的动作或趋势”（常伴随 currently, at present, this month）才用现在进行时（am/is/are doing）。",
                "formulaText": "客观真理/永久机制 -> do / does  |  当前阶段临时推进 -> am / is / are doing",
                "contrastivePair": {
                    "wrongSentence": "Wetlands absorb floodwater naturally, and engineers build a temporary dyke right now.",
                    "wrongNoteZh": "后半句带有明确此刻正在施工的时间标志 right now，误用表常态的一般现在时 build。",
                    "rightSentence": "Wetlands absorb floodwater naturally, and engineers are building a temporary dyke right now.",
                    "rightNoteZh": "前半句湿地蓄洪为永久自然机利用一般现在时 absorb；后半句眼下临时抢修用现在进行时 are building。",
                    "highlights": [
                        {"text": "absorb", "role": "verb", "label": "永久自然规律 -> 一般现在"},
                        {"text": "are building", "role": "verb", "label": "眼下临时工程 -> 现在进行"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g05_s2_qc2",
                    "下列哪一句准确区分了“客观普遍规律（一般现在时）”与“现阶段正在进行的调查（现在进行时）”？",
                    "Ocean currents regulate coastal climates, and marine biologists are currently tracking a warm stream.",
                    [
                        (
                            "Ocean currents are regulating coastal climates temporarily, and biologists track a stream right now.",
                            "洋流调节海岸气候是亿万年的客观自然规律（应用 regulate），而此刻追踪暖流反而漏了进行时。",
                            "core:tense_aspect",
                        ),
                        (
                            "Pure water is boiling at one hundred degrees Celsius at standard sea-level pressure.",
                            "物理沸点常数属于永恒客观科学定律，必须使用一般现在时 boils 而非表临时动作的现在进行时。",
                            "core:tense_aspect",
                        ),
                        (
                            "At present, municipal crews repair the damaged harbour bridge while ferries carry commuters.",
                            "At present 明确锚定“目前正处于阶段性抢修施工中”，谓语应采用现在进行时 are repairing 更精准。",
                            "core:tense_aspect",
                        ),
                    ],
                    "洋流调节气候属客观规律用一般现在时 regulate，目前正追踪一股暖流属阶段性动态用 are currently tracking。",
                ),
            },
            {
                "sliceId": "g05_sl3_past_perfect",
                "branchTag": "past_perfect_anchor",
                "badge": "机制切片 3",
                "headlineZh": "过去完成时（had done）：没有“过去参照点”，绝不乱用“过去的过去”！",
                "explanationZh": "过去完成时（had + 过去分词）不是用来形容“很久以前”的！它必须先在句中树起一根“过去参照桩”（如 By 2015 / Before the new law took effect / By the time rescue teams arrived），用来表示在该过去节点之前就已经完成的动作。",
                "formulaText": "By + 过去年份 / Before + 一般过去时从句, 主句 + had + 过去分词 (done)",
                "contrastivePair": {
                    "wrongSentence": "By the time the safety inspectors arrived, the factory owners withdrew the faulty batch.",
                    "wrongNoteZh": "“撤回批次”发生在“检查员抵达（过去式 arrived）”之前，未用过去完成时导致先后顺序模糊。",
                    "rightSentence": "By the time the safety inspectors arrived, the factory owners had withdrawn the faulty batch.",
                    "rightNoteZh": "以过去动作 arrived 为参照桩，此前已完成的撤回用过去完成时 had withdrawn（withdraw-withdrew-withdrawn）。",
                    "highlights": [
                        {"text": "arrived", "role": "verb", "label": "过去参照锚点 (Past)"},
                        {"text": "had withdrawn", "role": "verb", "label": "过去的过去 (had + p.p.)"},
                    ],
                },
                "microCheck": make_quick_check(
                    "g05_s2_qc3",
                    "下列哪一句合法且精准地使用了过去完成时（had done）？",
                    "By 2016, wind farms had overtaken coal plants as the region's primary power source.",
                    [
                        (
                            "In 2016, wind farms had overtaken coal plants across the northern coastal region.",
                            "In 2016 只是单一过去时间点（并非截止某过去点之前 By 2016），无“过去的过去”对比，只应用一般过去时 overtook。",
                            "core:tense_aspect",
                        ),
                        (
                            "By the time the lecture started, over two hundred students had began taking notes.",
                            "begin 三态为 begin-began-begun，助动词 had 后误用了过去式 began 而非过去分词 begun。",
                            "core:irregular_verb",
                        ),
                        (
                            "Before the storm hits tomorrow evening, fishermen had secured their boats in the harbour.",
                            "从句 hits 与 tomorrow evening 指向将来时间，不能倒错搭配表“过去的过去”的过去完成时 had secured。",
                            "core:tense_aspect",
                        ),
                    ],
                    "By 2016（截止到 2016 年这一过去时间界碑之前）明确界定了“过去的过去”，精准匹配 had overtaken。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "g05_s3_d1",
                "tierLabel": "locate",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": _make_svo_spotter(
                    "请在该句中依次点选出由时间跨度标志 since 2019 触发的现在完成时【助动词】与【不规则过去分词】：",
                    [
                        "Public",
                        "trust",
                        "in",
                        "digital",
                        "payment",
                        "platforms",
                        "has",
                        "grown",
                        "steadily",
                        "since",
                        "2019.",
                    ],
                    ["has", "grown"],
                    "since 2019 连通现在，单数不可数主语 trust 触发单数助动词 has + grow 的过去分词 grown（grow-grew-grown）。",
                ),
            },
            {
                "drillId": "g05_s3_d2",
                "tierLabel": "locate",
                "branchTag": "past_perfect_anchor",
                "errorTags": ["core:tense_aspect"],
                "drill": _make_svo_spotter(
                    "请在该句中依次点选出“过去参照点谓语动词”以及发生在此之前的过去完成时【助动词】与【过去分词】：",
                    [
                        "Before",
                        "the",
                        "medical",
                        "team",
                        "arrived,",
                        "local",
                        "volunteers",
                        "had",
                        "laid",
                        "clean",
                        "blankets",
                        "inside",
                        "the",
                        "hall.",
                    ],
                    ["arrived", "had", "laid"],
                    "arrived 为过去参照锚点；志愿者铺好毛毯发生在抵达之前，故用过去完成时 had + lay（放置）的过去分词 laid。",
                ),
            },
            {
                "drillId": "g05_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": make_spot_and_fix_choice(
                    "时态边界排雷 1",
                    "在边境限制措施开始前的 2019 年，国际游客抵达人数达到了四百万。",
                    [
                        "International tourist arrivals",
                        "have reached",
                        "four million",
                        "in 2019",
                        "before travel rules tightened.",
                    ],
                    1,
                    "reached",
                    [
                        (
                            "has reached",
                            "不仅单数 has 与复数主语 arrivals 主谓不一致，且封闭过去年份 in 2019 严禁使用现在完成时。",
                            "core:tense_aspect",
                        ),
                        (
                            "are reaching",
                            "现在进行时 are reaching 表示眼下正在发生，与历史封闭年份 in 2019 时间轴严重冲突。",
                            "core:tense_aspect",
                        ),
                        (
                            "reach",
                            "一般现在时 reach 无法叙述 2019 年已经终结的单次历史统计事实。",
                            "core:tense_aspect",
                        ),
                    ],
                    "International tourist arrivals reached four million in 2019 before travel rules tightened.",
                    "句中明确出现了与当下切断的封闭过去年份 in 2019，谓语动词必须退回一般过去时 reached。",
                    grammar_hint="观察句中的具体年份时间状语是否已经彻底成为历史封闭点，判断能否用现在完成时。",
                    error_tag="core:tense_aspect",
                ),
            },
            {
                "drillId": "g05_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "present_simple_vs_continuous",
                "errorTags": ["core:tense_aspect"],
                "drill": make_spot_and_fix_choice(
                    "常态与进行排雷 2",
                    "目前，市政工程师正在中央车站外搭建一座临时行人天桥。",
                    [
                        "At present,",
                        "municipal engineers",
                        "build",
                        "a temporary pedestrian footbridge",
                        "outside the central station.",
                    ],
                    2,
                    "are building",
                    [
                        (
                            "were building",
                            "过去进行时 were building 表示过去某刻正在施工，与句首锚定当前阶段的 At present 时间冲突。",
                            "core:tense_aspect",
                        ),
                        (
                            "had built",
                            "过去完成时 had built 要求有过去参照节点，绝不能跟表“目前”的 At present 连用。",
                            "core:tense_aspect",
                        ),
                        (
                            "is building",
                            "时态虽选了现在进行时，但复数主语 engineers 不能搭配单数助动词 is。",
                            "core:sv_agreement",
                        ),
                    ],
                    "At present, municipal engineers are building a temporary pedestrian footbridge outside the central station.",
                    "At present + temporary footbridge 明确指向“现阶段正在推进的临时工程”，须用现在进行时 are building。",
                    grammar_hint="句首时间标志强调“当前阶段正在临时推进”，对比一般现在时与现在进行时的边界。",
                    error_tag="core:tense_aspect",
                ),
            },
            {
                "drillId": "g05_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "past_perfect_anchor",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "spot_and_fix",
                    "title": "过去的过去排雷 3",
                    "zhIntent": "截至 2015 年底，电池制造成本已经下降了近一半。",
                    "segments": [
                        "By the end of 2015,",
                        "battery manufacturing costs",
                        "have dropped",
                        "by nearly fifty percent.",
                    ],
                    "flawedSegmentIndex": 2,
                    "grammarHint": "句首时间状语代表“截止到过去某一年份结束之前”，动作属于过去的过去，请将完成时助动词连同过去分词改为过去完成时形态。",
                    "fixMode": "input",
                    "acceptedFixes": ["had dropped", "had fallen"],
                    "correctedFullSentence": "By the end of 2015, battery manufacturing costs had dropped by nearly fifty percent.",
                    "explanationZh": "By the end of 2015 以过去年份 2015 为截止界碑，发生在它之前的累计降幅必须使用过去完成时 had dropped。",
                    "errorTag": "core:tense_aspect",
                },
            },
            {
                "drillId": "g05_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:irregular_verb"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "现在完成时与高频不规则过去分词辨析",
                    "questions": [
                        make_mcq_question(
                            "g05_s3_mcq1",
                            "结合不规则动词三态表（arise / rise / shrink / undergo），哪一句现在完成时拼写与时态完全正确？",
                            "Several ethical questions have arisen since hospitals adopted automated diagnosis.",
                            [
                                (
                                    "Several ethical questions have arose since hospitals adopted automated diagnosis.",
                                    "arise 的三态为 arise-arose-arisen，助动词 have 后误填了过去式 arose 而非过去分词 arisen。",
                                    "core:irregular_verb",
                                ),
                                (
                                    "Arctic summer sea ice has shrank dramatically over the past three decades.",
                                    "shrink 的三态为 shrink-shrank-shrunk，助动词 has 后应接过去分词 shrunk 而非过去式 shrank。",
                                    "core:irregular_verb",
                                ),
                                (
                                    "Rural postal services have underwent major restructuring in 2014 across the county.",
                                    "既错把过去式 underwent 当过去分词（应为 undergone），又将现在完成时与封闭年份 in 2014 非法混搭。",
                                    "core:irregular_verb",
                                ),
                            ],
                            "since 从句用一般过去时 adopted 定起点，主句用复数现在完成时 have + 准确过去分词 arisen。",
                        )
                    ],
                },
            },
            {
                "drillId": "g05_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "present_simple_vs_continuous",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "客观规律与阶段进行时辨析",
                    "questions": [
                        make_mcq_question(
                            "g05_s3_mcq2",
                            "哪一句在表达“树木通过光合作用吸收二氧化碳（永久规律），而林务员本周正在补种橡树（阶段动作）”时最准确？",
                            "Trees absorb carbon dioxide naturally, and foresters are planting young oaks this week.",
                            [
                                (
                                    "Trees are absorbing carbon dioxide temporarily, and foresters plant young oaks this week.",
                                    "光合作用固碳属于永久生物规律（应用 absorb），而本周临时补种动作（this week）反而漏了进行时。",
                                    "core:tense_aspect",
                                ),
                                (
                                    "Trees absorbed carbon dioxide naturally, and foresters are planting young oaks this week.",
                                    "一般过去时 absorbed 暗示“树木过去吸碳、现在不再吸碳”，违背客观自然事实须用一般现在时的铁律。",
                                    "core:tense_aspect",
                                ),
                                (
                                    "Trees absorb carbon dioxide naturally, and foresters had planted young oaks this week.",
                                    "this week 指向当下本周，绝不能使用表“过去的过去”的过去完成时 had planted。",
                                    "core:tense_aspect",
                                ),
                            ],
                            "永久客观规律用一般现在时 absorb，本周正在推进的阶段性种植工作用现在进行时 are planting。",
                        )
                    ],
                },
            },
            {
                "drillId": "g05_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "past_perfect_anchor",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "过去完成时“双过去时间差”辨析",
                    "questions": [
                        make_mcq_question(
                            "g05_s3_mcq3",
                            "下列哪一句准确运用了“一般过去时参照点 + 过去完成时（过去的过去）”时间轴并写对了不规则分词？",
                            "Before the tunnel opened in 2016, ferries had carried harbour commuters for decades.",
                            [
                                (
                                    "Before the tunnel opened in 2016, ferries have carried harbour commuters for decades.",
                                    "参照时间点 opened in 2016 属于过去，发生在 2016 年之前的几十年前史须用 had carried 而非现在完成时。",
                                    "core:tense_aspect",
                                ),
                                (
                                    "Last Tuesday morning, heavy coastal rain had flooded two underground car parks.",
                                    "全句只有单一过去时间 Last Tuesday morning，无第二过去参照事件，滥用过去完成时（应写 flooded）。",
                                    "core:tense_aspect",
                                ),
                                (
                                    "By the time the rescue boat arrived, the damaged cargo vessel had sank beneath the waves.",
                                    "sink 的三态为 sink-sank-sunk，过去完成时助动词 had 后必须接过去分词 sunk 而非过去式 sank。",
                                    "core:irregular_verb",
                                ),
                            ],
                            "隧道 2016 年开通（一般过去时 opened）构成过去参照桩，开通前渡轮承担运输属于“过去的过去”（had carried）。",
                        )
                    ],
                },
            },
            {
                "drillId": "g05_s3_d9",
                "tierLabel": "transform",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "连通现在时间跨度助动词补全",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Over the past decade, urban cycling ____ become a popular commuting choice across European capitals.",
                    "answers": [["has"]],
                    "explanation": "Over the past decade 锚定连通现在的十年跨度，不可数动名词主语 urban cycling 搭配单数助动词 has + 过去分词 become。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "g05_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": _make_svo_spotter(
                    "在这句含 since 从句的学术长句中，请依次点选出从句中的【一般过去时起点动词】与主句现在完成时的【助动词】及【过去分词】：",
                    [
                        "Since",
                        "the",
                        "municipal",
                        "council",
                        "introduced",
                        "clean-air",
                        "zones",
                        "in",
                        "2020,",
                        "exhaust",
                        "emissions",
                        "across",
                        "central",
                        "avenues",
                        "have",
                        "fallen",
                        "markedly.",
                    ],
                    ["introduced", "have", "fallen"],
                    "since 从句内含过去起点 in 2020 用一般过去时 introduced；主句表 2020 至今累计降幅，复数主语 emissions 配 have fallen。",
                ),
            },
            {
                "drillId": "g05_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "past_perfect_anchor",
                "errorTags": ["core:tense_aspect"],
                "drill": _make_svo_spotter(
                    "请在该句中依次点选出 before 从句里的【一般过去时参照动词】与主句表“过去的过去”的【助动词】及【过去分词】：",
                    [
                        "Before",
                        "commercial",
                        "aviation",
                        "expanded",
                        "rapidly",
                        "during",
                        "the",
                        "1960s,",
                        "ocean",
                        "liners",
                        "had",
                        "carried",
                        "most",
                        "intercontinental",
                        "travellers",
                        "for",
                        "decades.",
                    ],
                    ["expanded", "had", "carried"],
                    "20 世纪 60 年代航空扩张是过去参照点（expanded），在此之前远洋班轮长期载客属于过去的过去（had carried）。",
                ),
            },
            {
                "drillId": "g05_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "在过去十年里，太阳能发电成本显著下降。（使用 Over the past decade 与现在完成时 has fallen / has dropped）",
                    "scene": "清洁能源趋势",
                    "keySkeleton": "Over the past decade, + the cost of solar power + has fallen / has dropped + significantly.",
                    "hintKeywords": ["Over the past decade", "cost", "has fallen", "solar power"],
                    "requiredPatterns": ["past decade", "has"],
                    "acceptableAnswers": [
                        "Over the past decade, the cost of solar power has fallen significantly.",
                        "Over the past decade, the cost of solar energy has dropped markedly.",
                    ],
                    "naturalRef": "Over the past decade, the cost of solar power has fallen significantly.",
                    "formalRef": "Over the past decade, the generation cost of solar electricity has fallen substantially.",
                    "pitfallTip": "Over the past decade 连通现在，必须用现在完成时 has fallen（fall-fell-fallen），切勿用一般过去时 fell 或误拼 *has fell。",
                    "errorTag": "core:tense_aspect",
                },
            },
            {
                "drillId": "g05_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "past_vs_present_perfect",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "市政府在 2018 年建造了三座社区体育中心。（含封闭过去时间点 in 2018，必须用一般过去时 built）",
                    "scene": "城市公共设施历史",
                    "keySkeleton": "The city council + built + three community sports centres + in 2018.",
                    "hintKeywords": ["built", "three", "sports centres", "in 2018"],
                    "requiredPatterns": ["built", "2018"],
                    "acceptableAnswers": [
                        "The city government built three community sports centres in 2018.",
                        "The municipal council built three community sports centres in 2018.",
                    ],
                    "naturalRef": "The city government built three community sports centres in 2018.",
                    "formalRef": "The municipal government built three neighbourhood sports centres in 2018.",
                    "pitfallTip": "in 2018 是已经彻底结束的封闭过去年份，严禁写 *has built；同时注意 build 的过去式是不规则变形 built 而非 *builded。",
                    "errorTag": "core:tense_aspect",
                },
            },
            {
                "drillId": "g05_s4_d5",
                "tierLabel": "transfer",
                "branchTag": "past_perfect_anchor",
                "errorTags": ["core:tense_aspect"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "到 2016 年底，电动汽车销量已经翻了一番。（“截止到过去时间界碑”必须用过去完成时 had doubled）",
                    "scene": "历史数据回溯",
                    "keySkeleton": "By the end of 2016, + electric vehicle sales + had doubled.",
                    "hintKeywords": ["By the end of 2016", "electric vehicle sales", "had doubled"],
                    "requiredPatterns": ["2016", "had doubled"],
                    "acceptableAnswers": [
                        "By the end of 2016, electric vehicle sales had doubled.",
                        "By the end of 2016, electric car sales had doubled.",
                    ],
                    "naturalRef": "By the end of 2016, electric vehicle sales had doubled.",
                    "formalRef": "By the end of 2016, regional electric vehicle sales had already doubled.",
                    "pitfallTip": "By + 过去年份（截止到 2016 年底）是典型的“过去的过去”时间锚点，必须用 had doubled，切勿写成现在完成时 have doubled。",
                    "errorTag": "core:tense_aspect",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:g05_1",
                "cardType": "rule",
                "ruleTitleZh": "封闭过去点（一般过去时）vs 连通现在跨度（现在完成时）",
                "coreFormula": "in 2019 / last decade / ago -> did（与现在切断）；since / over the past decade / so far -> have/has done",
                "pitfallSummaryZh": "现在完成时绝不能与 in + 过去年份 / yesterday / last year 同句混搭；不规则过去分词严禁误填过去式（*has rose / *has became）。",
                "remediationRoute": {
                    "unitId": "G05",
                    "atomId": "atom:clinic:grammar_g05",
                    "stageIndex": 2,
                    "sliceId": "g05_sl1_past_vs_perf",
                    "targetHash": "#/foundation/grammar?unit=G05&stage=2",
                    "labelZh": "回看 G05 一般过去与现在完成边界切片",
                },
                "variants": [
                    make_variant(
                        "g05_d1_v1",
                        "下列哪一句的时间状语与谓语时态完全契合、无任何时态越界？",
                        "Housing rents rose sharply in 2019, and they have remained high since then.",
                        [
                            (
                                "Housing rents have risen sharply in 2019, and they remained high since then.",
                                "前半句封闭过去点 in 2019 误用了现在完成时 have risen，后半句连通现在的 since then 反而误用了一般过去时。",
                                "core:tense_aspect",
                            ),
                            (
                                "Housing rents rose sharply in 2019, and they have rose even higher since then.",
                                "rise 的过去分词是 risen 而非过去式 rose，have rose 属于高频不规则动词三态硬伤。",
                                "core:irregular_verb",
                            ),
                            (
                                "Housing rents raised sharply in 2019, and they have remained high since then.",
                                "raise 是及物动词后面必须接宾语（提高某物），表租金自身上涨须用不及物动词 rose（rise 的过去式）。",
                                "core:irregular_verb",
                            ),
                        ],
                        "in 2019 封闭过去点配不及物过去式 rose，since then 连通现在跨度配现在完成时 have remained。",
                        example_sentence="Housing rents rose sharply in 2019, and they have remained high since then.",
                        example_zh="房租在 2019 年大幅上涨，自那以后一直居高不下。",
                    ),
                    make_variant(
                        "g05_d1_v2",
                        "句子 'Over the past five years, this coastal town ____ rapid economic transformation.' 横线处应填？",
                        "has undergone",
                        [
                            (
                                "underwent",
                                "Over the past five years 连通当下此刻，学术书面语应使用现在完成时而非一般过去时 underwent。",
                                "core:tense_aspect",
                            ),
                            (
                                "has underwent",
                                "undergo 的三态为 undergo-underwent-undergone，助动词 has 后不能误接过去式 underwent。",
                                "core:irregular_verb",
                            ),
                            (
                                "have undergone",
                                "主语 this coastal town 为第三人称单数，不能搭配复数现在完成时助动词 have。",
                                "core:sv_agreement",
                            ),
                        ],
                        "Over the past five years 触发现在完成时，单数主语 town 配 has + 不规则过去分词 undergone。",
                        example_sentence="Over the past five years, this coastal town has undergone rapid economic transformation.",
                        example_zh="在过去五年里，这座海滨小镇经历了快速的经济转型。",
                    ),
                    make_variant(
                        "g05_d1_v3",
                        "哪一句正确使用了不规则动词 pay / lay / spread 的过去式或完成时形态？",
                        "The charity laid solid foundations in 2015 and has spread health knowledge ever since.",
                        [
                            (
                                "The charity layed solid foundations in 2015 and has spreaded health knowledge ever since.",
                                "lay（奠定）的过去式是 laid 而非 *layed，spread 三态同形绝不存在 *spreaded 拼写。",
                                "core:irregular_verb",
                            ),
                            (
                                "The charity has laid solid foundations in 2015 and spread health knowledge ever since.",
                                "封闭过去年份 in 2015 严禁搭配现在完成时 has laid。",
                                "core:tense_aspect",
                            ),
                            (
                                "Local sponsors payed generous grants in 2015 and have kept supporting rural schools.",
                                "pay 的过去式与过去分词均为 paid，写成 *payed 属于考场最常见不规则拼写错误之一。",
                                "core:irregular_verb",
                            ),
                        ],
                        "in 2015 配 lay 的准确过去式 laid，ever since 连通现在配 spread 三态同形的现在完成时 has spread。",
                        example_sentence="The charity laid solid foundations in 2015 and has spread health knowledge ever since.",
                        example_zh="该慈善机构于 2015 年打下了坚实基础，并自那以后一直传播健康知识。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:g05_2",
                "cardType": "rule",
                "ruleTitleZh": "客观常态 vs 阶段进行时 & 过去完成时“过去的过去”铁律",
                "coreFormula": "客观规律 -> do/does；现阶段临时动作 -> is/are doing；By + 过去时间 / Before + 过去式 -> had done",
                "pitfallSummaryZh": "永恒真理不用进行时；没有明确的“过去参照锚点”，绝不在单句中凭空滥用过去完成时 had done。",
                "remediationRoute": {
                    "unitId": "G05",
                    "atomId": "atom:clinic:grammar_g05",
                    "stageIndex": 2,
                    "sliceId": "g05_sl3_past_perfect",
                    "targetHash": "#/foundation/grammar?unit=G05&stage=2",
                    "labelZh": "回看 G05 时态轴与过去完成时切片",
                },
                "variants": [
                    make_variant(
                        "g05_d2_v1",
                        "句子 'By the time emergency crews reached the valley, melting snow ____ two wooden bridges.' 应填？",
                        "had destroyed",
                        [
                            (
                                "has destroyed",
                                "参照从句 reached the valley 是过去时间锚点，冲毁木桥发生在过去之前，不能用现在完成时 has destroyed。",
                                "core:tense_aspect",
                            ),
                            (
                                "have destroyed",
                                "现在完成时与过去参照点 reached 冲突，且复数助动词 have 与不可数单数主语 snow 主谓不一致。",
                                "core:tense_aspect",
                            ),
                            (
                                "is destroying",
                                "现在进行时 is destroying 锚定此时此刻，无法回溯过去救援队到达之前的既有损毁。",
                                "core:tense_aspect",
                            ),
                        ],
                        "By the time + 一般过去时 reached 树立过去界碑，此前已发生的冲毁必须用过去完成时 had destroyed。",
                        example_sentence="By the time emergency crews reached the valley, melting snow had destroyed two wooden bridges.",
                        example_zh="等到应急救援人员抵达山谷时，融雪已经冲毁了两座木桥。",
                    ),
                    make_variant(
                        "g05_d2_v2",
                        "下列哪一句准确区分了一般现在时、一般过去时与过去完成时的适用边界？",
                        "Earth orbits the Sun, whereas ancient astronomers once believed the skies revolved around us.",
                        [
                            (
                                "Earth is orbiting the Sun temporarily, whereas ancient astronomers had believed otherwise.",
                                "地球绕日公转是永恒天文客观定律（应用 orbits），且古人曾认为仅单一过去事实无需滥用 had believed。",
                                "core:tense_aspect",
                            ),
                            (
                                "Last autumn, our university had hosted an international symposium on renewable materials.",
                                "句中仅有单一过去时间 Last autumn，无更早参照点，滥用过去完成时 had hosted（应写 hosted）。",
                                "core:tense_aspect",
                            ),
                            (
                                "By 2012, smartphone adoption has already transformed mobile banking in urban centres.",
                                "By 2012 截止于过去年份，属于“过去的过去”，助动词不能用现在完成时 has（必须改为 had）。",
                                "core:tense_aspect",
                            ),
                        ],
                        "科学客观真理用一般现在时 orbits，单一历史认知事实 once believed 用一般过去时，时态层次分明。",
                        example_sentence="Earth orbits the Sun, whereas ancient astronomers once believed the skies revolved around us.",
                        example_zh="地球绕太阳公转，而古代天文学家曾以为天空围绕我们旋转。",
                    ),
                    make_variant(
                        "g05_d2_v3",
                        "结合 50 不规则动词表（write / begin / withdraw），哪一句过去完成时的过去分词拼写完全正确？",
                        "Before the journal published her paper, she had rewritten the methodology section twice.",
                        [
                            (
                                "Before the journal published her paper, she had rewrote the methodology section twice.",
                                "write 家族动词三态为 write-wrote-written，过去完成时助动词 had 后必须双写 t 用 rewritten 而非过去式 rewrote。",
                                "core:irregular_verb",
                            ),
                            (
                                "By the time winter arrived, mountain bears had withdrew into deep limestone caves.",
                                "withdraw 的过去分词是 withdrawn（遵循 draw-drew-drawn），误填过去式 withdrew 构成词形硬伤。",
                                "core:irregular_verb",
                            ),
                            (
                                "Before the concert hall darkened, the choir had already began singing the opening hymn.",
                                "begin 的三态为 begin-began-begun，助动词 had 后必须用 u 元音过去分词 begun 而非过去式 began。",
                                "core:irregular_verb",
                            ),
                        ],
                        "published 为过去参照点，此前改写两遍使用过去完成时 had + 准确双写 t 的过去分词 rewritten。",
                        example_sentence="Before the journal published her paper, she had rewritten the methodology section twice.",
                        example_zh="在期刊发表她的论文之前，她已经把方法论部分重写了两遍。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "前往句子工坊打磨时态时间轴微造句",
            "descriptionZh": "结合 50 不规则动词三态速查表，在多时间锚点汉译英中彻底消除时态越界与分词错拼。",
            "targetHash": "#/foundation/sentences?sub=builder",
            "estimatedMinutes": 15,
        },
    },
    "source": default_v10_source("English Pilot V10 L2 Grammar Shard 01"),
}


UNITS: List[Dict[str, Any]] = [G01, G02, G03, G04, G05]
