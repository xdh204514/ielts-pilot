# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II Shard 06: L2 Morphology (M00), Paraphrase Mechanisms (PM00)
& Root Families 01–20 (`l2_morphology_paraphrase_course`).
"""

from __future__ import annotations

import copy
from typing import Any, Dict, List, Sequence, Tuple

from v10_mastery_data._shard_helpers import (
    default_v10_source,
    interleave_stage3_drills,
    load_legacy_root_families_slice,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_variant,
)

SHARD_ID = "shard_06_m00_pm00_roots_a"
TARGET_PACK_KEY = "l2_morphology_paraphrase_course"

_SRC_M00 = default_v10_source("English Pilot V10 L2 Morphology Foundation (M00)")
_SRC_PM00 = default_v10_source("English Pilot V10 L2 Paraphrase Mechanisms (PM00)")


def _root_mcq_entry(
    root_id: str,
    idx: int,
    tier_label: str,
    branch_tag: str,
    title: str,
    prompt: str,
    correct_option: str,
    distractors: Sequence[Tuple[str, str, str]],
    explanation_zh: str,
    *,
    error_tag: str = "synonym_paraphrase",
) -> Dict[str, Any]:
    did = f"root_{root_id}_d{idx}"
    qid = f"root_{root_id}_q{idx}"
    return {
        "drillId": did,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": [error_tag],
        "drill": {
            "kind": "mcq_single",
            "title": title,
            "questions": [
                make_mcq_question(
                    qid,
                    prompt,
                    correct_option,
                    distractors,
                    explanation_zh,
                )
            ],
        },
    }


def _root_gap_entry(
    root_id: str,
    idx: int,
    tier_label: str,
    title: str,
    template: str,
    answers: List[List[str]],
    explanation_zh: str,
    *,
    error_tag: str = "core:grammar_g01",
) -> Dict[str, Any]:
    return {
        "drillId": f"root_{root_id}_d{idx}",
        "tierLabel": tier_label,
        "branchTag": "contextual_derivation",
        "errorTags": [error_tag],
        "drill": {
            "kind": "gap_completion",
            "title": title,
            "variant": "sentence",
            "source": "reading",
            "wordLimit": "ONE WORD ONLY",
            "template": template,
            "answers": answers,
            "explanation": explanation_zh,
        },
    }


# =============================================================================
# Part A — UNITS: M00 (Morphology Masterclass) & PM00 (6 Paraphrase Mechanisms)
# =============================================================================

UNIT_M00: Dict[str, Any] = {
    "unitId": "M00",
    "atomId": "atom:vocab:morph_m00",
    "domain": "vocab",
    "courseGroup": "l2_morphology_course",
    "trackScope": "l2_shared",
    "order": 1,
    "code": "M00",
    "titleZh": "英语构词法总纲（词缀方向矩阵、同根双形容词与伪否定避坑）",
    "subtitleZh": "打通空间方向前缀、四大词性槽位后缀、五组高频同根双形容词与伪否定陷阱词",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "vocab",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L1.3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 invaluable 不是“毫无价值”，economical 也绝不等于“国家经济”？",
        "scenarioContextZh": "学术长词不是乱序字母串，而是“前缀定空间与逻辑方向 + 词根锁动作核心 + 后缀卡句法词性槽位”的精密积木。",
        "contrastivePair": {
            "wrongSentence": "Her mentor gave worthless (= invaluable?) advice, and hybrid buses are economic to run.",
            "wrongNoteZh": "误把 invaluable 的 in- 当成否定名词 value，又混淆了“宏观经济领域的（economic）”与“节俭省钱的（economical）”。",
            "rightSentence": "Her mentor offered invaluable guidance, and hybrid buses proved economical to operate.",
            "rightNoteZh": "in- 否定的是后缀 -able（价值高到不可估量=极宝贵）；-ical 表节省开销，-ic 表经济体系。",
            "speakRightText": "Her mentor offered invaluable guidance, and hybrid buses proved economical to operate.",
        },
        "cognitiveInsightZh": "先拆前缀判方向（sub-/super-/trans-/inter-/counter-/de-），再盯词根抓动作，最后按句子成分锁后缀（名/动/形/副）并避开双形容词与伪否定暗礁。",
        "entryQuickCheck": make_quick_check(
            "m00_s1_qc",
            "句子 'Installing rooftop solar panels proved a highly ____ decision for rural clinics.' 应填入哪个派生词？",
            "economical",
            [
                ("economic", "economic 专指“与国家或行业经济体系相关的”，不表示日常开支节省划算。", "synonym_paraphrase"),
                ("economist", "economist 是指人名词“经济学家”，不能受副词 highly 修饰去充当前置定语。", "core:grammar_g01"),
                ("economically", "economically 是副词后缀，不能直接夹在副词 highly 与名词 decision 之间作定语。", "core:grammar_g01"),
            ],
            "修饰“节省日常运行成本、经济实惠的决策”须用形容词 economical；economic 仅用于宏观经济范畴。",
            speak_text="Installing rooftop solar panels proved a highly economical decision for rural clinics.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "m00_sl1_prefix_dir",
                "branchTag": "prefix_direction",
                "badge": "构词切片 1",
                "headlineZh": "空间与逻辑方向前缀矩阵：sub-/super-/trans-/inter-/counter-/de-",
                "explanationZh": "学术动词与抽象名词往往共享同一词根核心，全靠前缀切换空间矢量：sub-（在下方，如 infrastructure 底层设施）、super-（在上方俯视，如 supervise 监督）、trans-（横跨转移，如 transmit 传输）、inter-（在二者之间，如 intervene 介入）、counter-（反向对抗，如 counteract 抵消）、de-（向下或去除，如 deduct 扣除 / degrade 降解）。",
                "formulaText": "sub-(下) / super-(上) / trans-(跨) / inter-(间) / counter-(反) / de-(降·除) + Root",
                "contrastivePair": {
                    "wrongSentence": "Central banks rarely supervise (= intervene?) between two competing trade treaties.",
                    "wrongNoteZh": "super- 表“居高向下监管”，要在两股力量“之间介入调停”必须选前缀 inter-（intervene）。",
                    "rightSentence": "Regulators supervise daily banking operations and intervene during sudden liquidity crises.",
                    "rightNoteZh": "supervise（在上方监督日常运行）与 intervene（走入危机双方之间干预）空间职责界限分明。",
                },
                "microCheck": make_quick_check(
                    "m00_s2_qc1",
                    "已知前缀 counter- 表“反向对抗”，de- 表“向下削减”，句子 'Buffer wetlands ____ coastal flood surges.' 表“反向抵消”应选？",
                    "counteract",
                    [
                        ("transcribe", "trans-（跨越转换）+ scrib（写）指把录音转录成文字，不含抵消冲击之义。", "synonym_paraphrase"),
                        ("submerge", "sub-（向水下）+ merg（沉没）指淹没潜入水中，与抵消洪峰语义方向相反。", "synonym_paraphrase"),
                        ("interchange", "inter-（在彼此之间）+ change 指双向互换或立交枢纽，不表反向对抗消解。", "synonym_paraphrase"),
                    ],
                    "counter-（反向对抗）+ act（起作用）= counteract（抵消、中和、反制），精准契合湿地削弱风暴潮冲击。",
                ),
            },
            {
                "sliceId": "m00_sl2_pos_matrix",
                "branchTag": "pos_suffix_matrix",
                "badge": "构词切片 2",
                "headlineZh": "四大词性后缀槽位矩阵：看穿句法缺口秒锁名·动·形·副",
                "explanationZh": "阅读填空与写作造句先判槽位再选后缀：① 名词槽（冠词/形容词/及物动词后）：-tion/-ment/-ity；② 动词槽（主语/情态动词后）：-ise/-ify/-en；③ 形容词槽（系动词后或修饰名词）：-ive/-ous/-al；④ 副词槽（修饰动词/形容词/整句）：加 -ly（注意 -ic 形容词变副词加 -ally 如 dramatically，唯独 public 变 publicly）。",
                "formulaText": "N: -tion/-ment/-ity | V: -ise/-ify/-en | Adj: -ive/-ous/-al | Adv: -ly (-ic -> -ally, 特例 publicly)",
                "contrastivePair": {
                    "wrongSentence": "Municipal filters pure river water and dramatic reduce bacterial risks.",
                    "wrongNoteZh": "主语 filters 后缺谓语动词（误用形容词 pure），实义动词 reduce 前缺副词（误用形容词 dramatic）。",
                    "rightSentence": "Municipal filters purify river water and dramatically reduce bacterial risks.",
                    "rightNoteZh": "pure 加动词后缀 -ify 变为谓语 purify；dramatic 加 -ally 变为副词 dramatically 修饰 reduce。",
                },
                "microCheck": make_quick_check(
                    "m00_s2_qc2",
                    "句子 'Local councils must ____ ageing tram networks to cut commuter delays.' 中情态动词 must 后应填？",
                    "modernise",
                    [
                        ("modernisation", "-isation 是抽象名词后缀，情态动词 must 后必须接动词原形而不能直接接名词。", "core:grammar_g01"),
                        ("modernity", "-ity 是表性质状态的抽象名词后缀“现代性”，无法充当 must 后的及物谓语动词。", "core:grammar_g01"),
                        ("modernly", "-ly 为副词后缀，不能单独跟在情态动词 must 后带宾语 ageing tram networks。", "core:grammar_g01"),
                    ],
                    "情态动词 must 后带名词短语宾语 ageing tram networks，槽位锁定及物动词原形后缀 -ise -> modernise。",
                ),
            },
            {
                "sliceId": "m00_sl3_dual_adj",
                "branchTag": "dual_adj_contrast",
                "badge": "构词切片 3",
                "headlineZh": "五组高频同根双形容词：一字之差语义天壤之别",
                "explanationZh": "同一词根派生出两个合法形容词时绝不可混用：① economic（经济领域的）vs economical（节俭省钱的）；② historic（载入史册具有重大历史意义的）vs historical（历史学的/过往史实的）；③ classic（经典的/典型的）vs classical（古典主义的/传统正统的）；④ considerate（体贴周到的）vs considerable（相当大/可观的）；⑤ sensible（明智理性的）vs sensitive（敏感易受影响的）。",
                "formulaText": "economic/economical | historic/historical | classic/classical | considerate/considerable | sensible/sensitive",
                "contrastivePair": {
                    "wrongSentence": "Investing considerate funds in vaccine storage proved a sensitive precaution.",
                    "wrongNoteZh": "considerate 只能形容人“体贴周到”不能修饰大笔资金；sensitive 表“脆弱敏感”而非“明智之举”。",
                    "rightSentence": "Investing considerable funds in vaccine storage proved a sensible precaution.",
                    "rightNoteZh": "considerable funds（相当可观的资金）搭配 sensible precaution（明智理性的预防措施）精准地道。",
                },
                "microCheck": make_quick_check(
                    "m00_s2_qc3",
                    "句子 'Wearing insulated gloves is a ____ rule when handling glass sensors that are ____ to heat.' 依次应填？",
                    "sensible / sensitive",
                    [
                        ("sensitive / sensible", "把“明智理性的规定（sensible rule）”与“对温度敏感的传感器（sensitive to heat）”彻底颠倒。", "synonym_paraphrase"),
                        ("considerate / classical", "防护手套规定关乎安全理性而非人际体贴，且传感器对热敏感与古典主义无关。", "synonym_paraphrase"),
                        ("historical / economic", "实验室戴隔热手套操作热敏元件属于工程规范，与历史学研究或宏观经济毫无关联。", "synonym_paraphrase"),
                    ],
                    "sensible 指“合乎常理、明智务实的”；be sensitive to... 固定表“对（温度/光线/情感）高度敏感的”。",
                ),
            },
            {
                "sliceId": "m00_sl4_pseudo_neg",
                "branchTag": "pseudo_negative_trap",
                "badge": "构词切片 4",
                "headlineZh": "伪否定与欺骗性词缀避坑：invaluable · inflammable · infamous · priceless",
                "explanationZh": "并非所有 in- 或 -less 都顺着直觉走：① invaluable = in-(不可) + valu + -able(估价) = 无价极宝贵的（对比 valueless / worthless 一文不值）；② priceless = 珍贵到无法标价的（绝非 worthless！）；③ inflammable = in-(使进入火焰) + flammable = 极易燃的（阻燃须写 non-flammable）；④ infamous = 臭名昭著的、声名狼藉的（绝非“默默无名的 unknown”）。",
                "formulaText": "invaluable ≈ priceless (极宝贵的) ≠ worthless (无价值的) | inflammable (极易燃) | infamous (臭名昭著)",
                "contrastivePair": {
                    "wrongSentence": "The factory became unknown (= infamous?) for river pollution and stored worthless (= priceless?) manuscripts.",
                    "wrongNoteZh": "把 infamous 误读为“不知名的”，又把 priceless（无价之宝）与 worthless（毫无价值）混为一谈。",
                    "rightSentence": "The plant became infamous for river pollution, whereas the abbey preserved priceless manuscripts.",
                    "rightNoteZh": "infamous 表因恶行而“臭名昭著”；priceless 表珍贵到无法用金钱标价，与 invaluable 同极性。",
                },
                "microCheck": make_quick_check(
                    "m00_s2_qc4",
                    "历史报道写 'The merchant became infamous for smuggling counterfeit coins.'，其中 infamous 的准确含义是？",
                    "因伪造走私恶行而臭名昭著、声名狼藉的",
                    [
                        ("隐姓埋名、从未被公众与史书知晓的无名状态", "误将 in- + famous 拆作“不出名的”；英语表达默默无名应使用 unknown 或 obscure。", "synonym_paraphrase"),
                        ("因慈善捐赠而备受敬仰、享誉海内外的杰出声望", "infamous 带有强烈负面贬义色彩，绝不能用于正面盛誉（正面著名用 renowned 或 celebrated）。", "synonym_paraphrase"),
                        ("资产高到无法用货币衡量的极度富有状态", "混淆了 infamous（臭名昭著）与 invaluable / priceless（价值不可估量）的词根核心。", "synonym_paraphrase"),
                    ],
                    "infamous 专指因坏事、丑闻或恶行而“声名狼藉、臭名昭著”，常接介词 for 引出负面事由。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "m00_s3_d1",
                "tierLabel": "locate",
                "branchTag": "prefix_direction",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "方向前缀矢量推理（inter- vs trans- vs sub- vs de-）",
                    "questions": [
                        make_mcq_question(
                            "m00_s3_q1",
                            "句子 'UN mediators had to ____ before the border dispute escalated further.' 中表达“走到双方之间介入调停”应选？",
                            "intervene",
                            [
                                ("deduct", "de-（向下扣除）+ duct（引）指从总额中扣除款项，不符合外交斡旋介入语境。", "synonym_paraphrase"),
                                ("transcribe", "trans-（跨越载体）+ scrib（书写）指把语音转录成文本，并非介入冲突。", "synonym_paraphrase"),
                                ("subordinate", "sub-（置于下级）表使从属或次要化，不含站在争端双方之间调停之义。", "synonym_paraphrase"),
                            ],
                            "inter-（在二者之间）+ ven（来到）= intervene（介入、干预、调停），空间意象与调解争端完全吻合。",
                        )
                    ],
                },
            },
            {
                "drillId": "m00_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "pseudo_negative_trap",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "伪否定安全标识判别（inflammable vs non-flammable）",
                    "questions": [
                        make_mcq_question(
                            "m00_s3_q2",
                            "实验室化学品钢瓶贴有警示语 'Caution: Highly inflammable vapour'，实验员必须采取哪项操作？",
                            "严禁任何明火与电火花靠近，保持通风隔离存放",
                            [
                                ("可将其当作高效阻燃灭火剂直接喷向燃烧的油锅", "误将 inflammable 的前缀 in- 当作否定词缀；它源自拉丁语“使起火”，阻燃必须写 non-flammable。", "synonym_paraphrase"),
                                ("可在高温烘箱旁敞口加热以加速无害水蒸气挥发", "极易燃蒸汽遇到高温热源会引发爆燃，完全违背警示标签的核心警告。", "synonym_paraphrase"),
                                ("说明该气体化学性质惰性稳定，无需佩戴防护装备", "inflammable 恰恰警告高度易燃危险，绝非化学惰性气体。", "synonym_paraphrase"),
                            ],
                            "inflammable 与 flammable 同义，均表示“极易燃烧的”；表达“不易燃、阻燃”必须使用 non-flammable。",
                        )
                    ],
                },
            },
            {
                "drillId": "m00_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "dual_adj_contrast",
                "errorTags": ["synonym_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "m00_s3_sf3",
                    "在冬季取暖费暴涨期间，热泵系统对普通家庭更加经济省钱。",
                    [
                        "During winter tariff spikes,",
                        "modern heat pumps",
                        "prove far more economic",
                        "for ordinary households.",
                    ],
                    2,
                    "prove far more economical",
                    [
                        ("prove far more economically", "系动词 prove 后需要形容词作表语说明主语 heat pumps 的属性，不能填副词 economically。", "core:grammar_g01"),
                        ("far more economical", "直接删去限定谓语动词 prove 会导致整个主句丧失唯一谓语。", "core:grammar_g01"),
                        ("prove far more economics", "economics 是学科名词“经济学”，无法受比较级修饰语 far more 修饰作形容词表语。", "core:grammar_g01"),
                    ],
                    "During winter tariff spikes, modern heat pumps prove far more economical for ordinary households.",
                    "economical 专指“节省开支、划算省钱的”；economic 仅表示“宏观经济体系或经济学领域的”。",
                    grammar_hint="检查同根双形容词后缀：描述设备日常运行“省钱实惠”应当选用哪个派生词？",
                    error_tag="synonym_paraphrase",
                ),
            },
            {
                "drillId": "m00_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "dual_adj_contrast",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "同根双形容词辨析（considerable vs considerate）",
                    "questions": [
                        make_mcq_question(
                            "m00_s3_q4",
                            "句子 'Restoring the wetland required a ____ investment, yet our ____ host arranged quiet rooms for tired volunteers.' 依次应选？",
                            "considerable / considerate",
                            [
                                ("considerate / considerable", "considerate 只能形容人“体贴周到”，不能修饰投资额；considerable 不能形容主人体贴。", "synonym_paraphrase"),
                                ("sensitive / economical", "湿地修复巨额投资用 sensitive（敏感的）搭配不当，安排安静房间体现体贴而非省钱。", "synonym_paraphrase"),
                                ("considerably / considerately", "两处空格后紧跟名词 investment 与 host，均需形容词作前置定语而非副词 -ly。", "core:grammar_g01"),
                            ],
                            "a considerable investment 表“相当可观、数额巨大的投资”；a considerate host 表“体贴周到的东道主”。",
                        )
                    ],
                },
            },
            {
                "drillId": "m00_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "dual_adj_contrast",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "同根双形容词辨析（classic vs classical & historic vs historical）",
                    "questions": [
                        make_mcq_question(
                            "m00_s3_q5",
                            "句子 'Overheating batteries are a ____ symptom of poor ventilation, whereas she trained in ____ violin and studied ____ census archives.' 依次应填？",
                            "classic / classical / historical",
                            [
                                ("classical / classic / historic", "“典型症状”固定用 classic symptom，“古典小提琴”用 classical violin，“普通历史人口档案”用 historical。", "synonym_paraphrase"),
                                ("historical / classical / historic", "电池过热是工程上的“典型案例（classic）”而非历史案例，普通户籍档案也不是划时代事件（historic）。", "synonym_paraphrase"),
                                ("classic / historic / classical", "小提琴古典音乐流派必须用 classical 而非 historic，历史文献档案应搭配 historical。", "synonym_paraphrase"),
                            ],
                            "a classic symptom/example 指“最典型代表性的例子”；classical music 指“古典音乐流派”；historical archives 指“历史文献档案”。",
                        )
                    ],
                },
            },
            {
                "drillId": "m00_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "pseudo_negative_trap",
                "errorTags": ["synonym_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "m00_s3_sf6",
                    "大英图书馆特藏室保存着价值连城的中世纪手稿，而伪造的赝品在学术上毫无价值。",
                    [
                        "The cathedral vault preserves",
                        "worthless medieval manuscripts,",
                        "whereas forged copies remain",
                        "academically useless to scholars.",
                    ],
                    1,
                    "priceless medieval manuscripts,",
                    [
                        ("valueless medieval manuscripts,", "valueless 与 worthless 完全同义，均带否定后缀 -less 表“毫无价值的废品”，依然与后半句转折矛盾。", "synonym_paraphrase"),
                        ("infamous medieval manuscripts,", "infamous 意为“臭名昭著的”，违背珍藏中世纪真迹与后文赝品对比的正面语境。", "synonym_paraphrase"),
                        ("inflammable medieval manuscripts,", "inflammable 意为“极易燃烧的”，无法与后半句 academically useless 构成“真迹极珍贵 vs 赝品无价值”的对比。", "synonym_paraphrase"),
                    ],
                    "The cathedral vault preserves priceless medieval manuscripts, whereas forged copies remain academically useless to scholars.",
                    "priceless（或 invaluable）表“无价之宝、极其珍贵”，与后半句 whereas 引出的 useless 赝品形成鲜明对比；worthless / valueless 表“一文不值”。",
                    grammar_hint="注意 whereas 前后语义对比：后半句说赝品毫无学术用处，前半句珍藏的真迹应当换哪个表“珍贵无价”的词？",
                    error_tag="synonym_paraphrase",
                ),
            },
            {
                "drillId": "m00_s3_d7",
                "tierLabel": "discriminate",
                "branchTag": "prefix_direction",
                "errorTags": ["synonym_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "m00_s3_sf7",
                    "跨境高压电网能够将近海风电高效传输至内陆工业中心。",
                    [
                        "High-voltage grid cables",
                        "efficiently deduct offshore wind power",
                        "across regional borders",
                        "to inland industrial centres.",
                    ],
                    1,
                    "efficiently transmit offshore wind power",
                    [
                        ("efficiently submerge offshore wind power", "sub-（向水下淹没）与跨区域输送电力搭配荒谬，跨空间传送应选前缀 trans-。", "synonym_paraphrase"),
                        ("efficiently transmission offshore wind power", "副词 efficiently 后缺限定谓语动词，不能误填抽象名词后缀 -ion（transmission）。", "core:grammar_g01"),
                        ("efficiently contradict offshore wind power", "contra-（反驳抵触）+ dict（说）用于观点矛盾，不能带能源宾语表达跨境输电。", "synonym_paraphrase"),
                    ],
                    "High-voltage grid cables efficiently transmit offshore wind power across regional borders to inland industrial centres.",
                    "trans-（跨越空间）+ mit（送出）= transmit（传输、输送），与 across regional borders to inland centres 完美呼应；deduct 意为扣除款项。",
                    grammar_hint="根据后文 across regional borders（跨越区域边界），谓语动词应换用哪个带“跨域传送”前缀的词？",
                    error_tag="synonym_paraphrase",
                ),
            },
            {
                "drillId": "m00_s3_d8",
                "tierLabel": "transform",
                "branchTag": "pos_suffix_matrix",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "句法槽位词性派生（diverse -> 抽象名词）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Preserving ancient hedgerows protects biological ____ across lowland farming regions. (derive from: diverse)",
                    "answers": [["diversity"]],
                    "explanation": "及物动词 protects 后紧跟形容词 biological，句法槽位锁定抽象名词后缀 -ity -> diversity。",
                },
            },
            {
                "drillId": "m00_s3_d9",
                "tierLabel": "transform",
                "branchTag": "pos_suffix_matrix",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "句法槽位词性派生（sustain -> 前置形容词）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Port authorities must invest in ____ freight solutions to curb harbour emissions. (derive from: sustain)",
                    "answers": [["sustainable"]],
                    "explanation": "介词 in 后与名词短语 freight solutions 之间需填形容词定语“可持续的” -> sustainable。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "m00_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "pos_suffix_matrix",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "学术语境副词正字法变形（dramatic -> -ally）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Automated optical sensors have ____ improved sorting accuracy inside recycling plants. (derive from: dramatic)",
                    "answers": [["dramatically"]],
                    "explanation": "助动词 have 与过去分词 improved 之间需填副词；以 -ic 结尾的形容词变副词加 -ally -> dramatically。",
                },
            },
            {
                "drillId": "m00_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "pos_suffix_matrix",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "学术语境使动后缀变形（pure -> -ify）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Constructed reed beds can naturally ____ agricultural runoff before it enters rivers. (derive from: pure)",
                    "answers": [["purify"]],
                    "explanation": "情态动词 can 与副词 naturally 后紧接宾语 agricultural runoff，槽位锁定及物动词后缀 -ify -> purify。",
                },
            },
            {
                "drillId": "m00_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "dual_adj_contrast",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "扩建电动有轨电车网络对通勤家庭而言是一项既明智又省钱的政策。（请准确运用 sensible 与 economical）",
                    "scene": "城市交通与公共政策",
                    "keySkeleton": "Expanding electric tram networks + is a sensible and economical policy + for commuting families.",
                    "hintKeywords": ["sensible", "economical", "policy", "commuting families"],
                    "requiredPatterns": ["sensible", "economical"],
                    "acceptableAnswers": [
                        "Expanding electric tram networks is a sensible and economical policy for commuting families.",
                        "Expanding the electric tram network is a sensible and economical policy for commuting families.",
                    ],
                    "naturalRef": "Expanding electric tram networks is a sensible and economical policy for commuting families.",
                    "formalRef": "Expanding municipal electric tram networks represents a sensible and economical policy for commuting households.",
                    "pitfallTip": "切勿把“明智理性的”误写为 sensitive（敏感的），也切勿把“省钱划算的”误写为 economic（经济领域的）。",
                    "errorTag": "synonym_paraphrase",
                },
            },
            {
                "drillId": "m00_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "pseudo_negative_trap",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "长期的实地考察为年轻的海洋学者提供了极其宝贵的研究经验。（请使用伪否定高频词 invaluable 修饰 research experience）",
                    "scene": "科研与高等教育",
                    "keySkeleton": "Long-term fieldwork + provides invaluable research experience + for young marine scholars.",
                    "hintKeywords": ["fieldwork", "provides", "invaluable", "research experience"],
                    "requiredPatterns": ["invaluable", "experience"],
                    "acceptableAnswers": [
                        "Long-term fieldwork provides invaluable research experience for young marine scholars.",
                        "Long-term fieldwork offers invaluable research experience to young marine scholars.",
                    ],
                    "naturalRef": "Long-term fieldwork provides invaluable research experience for young marine scholars.",
                    "formalRef": "Extended fieldwork provides invaluable research experience for early-career marine scientists.",
                    "pitfallTip": "invaluable 中 in- 否定的是 -able（不可估价=极宝贵），不可误写成 valueless 或 worthless（毫无价值）。",
                    "errorTag": "synonym_paraphrase",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:atom:vocab:morph_m00:1",
                "cardType": "rule",
                "ruleTitleZh": "同根双形容词五组高频辨析矩阵",
                "coreFormula": "economic(经济体系) vs economical(省钱) | historic(重大历史意义) vs historical(历史文献) | classic(典型/经典) vs classical(古典) | considerate(体贴) vs considerable(可观) | sensible(明智) vs sensitive(敏感)",
                "pitfallSummaryZh": "修饰宏观增长用 economic growth，修饰省油省钱用 economical；修饰巨额数量用 considerable，修饰为人周到用 considerate。",
                "remediationRoute": {
                    "unitId": "M00",
                    "atomId": "atom:vocab:morph_m00",
                    "stageIndex": 2,
                    "sliceId": "m00_sl3_dual_adj",
                    "targetHash": "#/foundation/vocab?sub=roots&unit=M00&stage=2",
                    "labelZh": "回看 M00 五组同根双形容词辨析切片",
                },
                "variants": [
                    make_variant(
                        "m00_dep1_v1",
                        "区分 economic 与 economical：'____ uncertainty forced logistics firms to adopt ____ hybrid vans.' 应选？",
                        "Economic / economical",
                        [
                            ("Economical / economic", "把“宏观经济不确定性”与“省油节俭的混动货车”两个形容词后缀职责彻底颠倒。", "synonym_paraphrase"),
                            ("Economy / economical", "修饰名词 uncertainty 需用专门形容词 economic，名词 economy 直接修饰显得生硬失范。", "core:grammar_g01"),
                            ("Economic / economically", "第二空直接修饰名词短语 hybrid vans，必须用形容词 economical 而非副词 economically。", "core:grammar_g01"),
                        ],
                        "第一空指宏观“经济不确定性（Economic uncertainty）”，第二空指“节省成本的混动货车（economical hybrid vans）”。",
                        example_sentence="Economic uncertainty forced logistics firms to adopt economical hybrid vans.",
                        example_zh="宏观经济的不确定性迫使物流企业采用经济省油的混合动力货车。",
                    ),
                    make_variant(
                        "m00_dep1_v2",
                        "句子 'Signing the peace accord was a ____ moment documented in ____ newspapers.' 中最准确的组合是？",
                        "historic / historical",
                        [
                            ("historical / historic", "把“具有重大历史意义的时刻（historic moment）”与“历史文献报纸（historical newspapers）”用反。", "synonym_paraphrase"),
                            ("classical / considerate", "和平协议签署与古典艺术流派或人际体贴毫无语义交集。", "synonym_paraphrase"),
                            ("historically / histories", "两处空格均位于冠词或介词后修饰名词，必须填形容词而非副词或复数名词。", "core:grammar_g01"),
                        ],
                        "historic 强调“载入史册、改变历史进程的重大事件”；historical 指“属于过去历史时期的档案文献”。",
                        example_sentence="Signing the peace accord was a historic moment documented in historical newspapers.",
                        example_zh="签署和平协议是载入史册的重大时刻，被记录在当时的历史报刊之中。",
                    ),
                    make_variant(
                        "m00_dep1_v3",
                        "句子 'After ____ debate, the committee made a ____ choice to protect habitats ____ to drought.' 依次应填？",
                        "considerable / sensible / sensitive",
                        [
                            ("considerate / sensitive / sensible", "considerate 不能修饰讨论规模，sensitive choice 误作“脆弱选择”，sensible 不能接 to drought 表生态敏感。", "synonym_paraphrase"),
                            ("considerable / classical / economic", "保护干旱脆弱栖息地的明智决策与古典艺术（classical）或宏观经济（economic）语境不符。", "synonym_paraphrase"),
                            ("considerate / sensible / considerable", "两处将“体贴的”与“相当大量的”、“敏感的”全部错位混搭。", "synonym_paraphrase"),
                        ],
                        "considerable debate 表“相当深入大量的讨论”，sensible choice 表“明智理性的选择”，sensitive to drought 表“对干旱敏感”。",
                        example_sentence="After considerable debate, the committee made a sensible choice to protect habitats sensitive to drought.",
                        example_zh="经过相当充分的讨论后，委员会作出了保护对干旱敏感栖息地的明智决定。",
                    ),
                ],
            },
            {
                "cardId": "rule:atom:vocab:morph_m00:2",
                "cardType": "rule",
                "ruleTitleZh": "伪否定词缀避坑与四大词性正字法槽位",
                "coreFormula": "invaluable ≈ priceless (无价极宝贵) ≠ worthless | inflammable (极易燃) | infamous (臭名昭著) | -ic -> -ally (特例 publicly)",
                "pitfallSummaryZh": "看到 in- 先查它修饰词根还是 -able；-ic 形容词变副词补 -ally（dramatically），唯独 public 直接加 -ly 作 publicly。",
                "remediationRoute": {
                    "unitId": "M00",
                    "atomId": "atom:vocab:morph_m00",
                    "stageIndex": 2,
                    "sliceId": "m00_sl4_pseudo_neg",
                    "targetHash": "#/foundation/vocab?sub=roots&unit=M00&stage=2",
                    "labelZh": "回看 M00 伪否定词缀与词性槽位切片",
                },
                "variants": [
                    make_variant(
                        "m00_dep2_v1",
                        "阅读句子 'Satellite radar provided invaluable data during the volcanic crisis.' 意味着这批雷达数据？",
                        "极其珍贵且实用，价值高到难以用金钱估量",
                        [
                            ("缺乏基础校准参考，在科研上毫无使用价值", "把 invaluable 误判为反义词 valueless 或 worthless（一文不值的）。", "synonym_paraphrase"),
                            ("因造假丑闻而声名狼藉，遭到学术界公开抵制", "混淆了 invaluable（极其宝贵的）与 infamous（臭名昭著的）两个伪否定词。", "synonym_paraphrase"),
                            ("遇高温极易起火燃烧，必须在低温氮气罐保存", "混淆了 invaluable（极宝贵）与 inflammable（极易燃的）的词根含义。", "synonym_paraphrase"),
                        ],
                        "invaluable 中前缀 in- 否定的是 -able（不可估价的），即价值极高、极其宝贵实用。",
                        example_sentence="Satellite radar provided invaluable data during the volcanic crisis.",
                        example_zh="卫星雷达在火山危机期间提供了极其宝贵的监测数据。",
                    ),
                    make_variant(
                        "m00_dep2_v2",
                        "将形容词 systematic 与 public 分别派生为副词时，符合英式学术正字法的拼写组合是？",
                        "systematically 与 publicly",
                        [
                            ("systematicly 与 publicly", "以 -ic 结尾的形容词 systematic 变副词必须补齐 -ally，不能直接加 -ly。", "silent_letter"),
                            ("systematically 与 publickly", "public 属于 -ic 结尾形容词变副词的唯一高频特例，直接加 -ly，绝不加 k 或 -ally。", "double_consonant"),
                            ("systematicly 与 publically", "两词同时违背了常规 -ic -> -ally 规则与 public -> publicly 的专属特例规则。", "silent_letter"),
                        ],
                        "常规 -ic 形容词变副词一律加 -ally（systematically / dramatically），唯独 public 直接加 -ly 写作 publicly。",
                        example_sentence="Auditors systematically reviewed every contract and publicly released their findings.",
                        example_zh="审计人员系统地审查了每一份合同，并公开发布了调查结果。",
                    ),
                    make_variant(
                        "m00_dep2_v3",
                        "区分 priceless、worthless 与 infamous：'The ____ smuggler tried to swap ____ museum bronzes for ____ tin replicas.' 应选？",
                        "infamous / priceless / worthless",
                        [
                            ("infamous / worthless / priceless", "把博物馆珍藏的“无价青铜真品（priceless）”与“一文不值的锡制假货（worthless）”极性颠倒。", "synonym_paraphrase"),
                            ("invaluable / priceless / infamous", "invaluable 表高度正面赞誉“极宝贵的”，不能用来修饰臭名昭著的走私犯 smuggler。", "synonym_paraphrase"),
                            ("inflammable / valueless / priceless", "走私犯不能用“易燃的（inflammable）”修饰，且馆藏真品并非毫无价值（valueless）。", "synonym_paraphrase"),
                        ],
                        "infamous 修饰臭名昭著的走私犯，priceless 修饰无价馆藏青铜器，worthless 修饰毫无价值的锡制复制品。",
                        example_sentence="The infamous smuggler tried to swap priceless museum bronzes for worthless tin replicas.",
                        example_zh="这名臭名昭著的走私犯企图用毫无价值的锡制仿品调包博物馆的无价青铜器。",
                    ),
                ],
            },
        ],
    },
    "source": copy.deepcopy(_SRC_M00),
}


UNIT_PM00: Dict[str, Any] = {
    "unitId": "PM00",
    "atomId": "atom:vocab:para_pm00",
    "domain": "vocab",
    "courseGroup": "l2_paraphrase_course",
    "trackScope": "l2_shared",
    "order": 2,
    "code": "PM00",
    "titleZh": "六大同义改写底层机制导学（打通听力/阅读定位与写作换词）",
    "subtitleZh": "吃透词性转换、主被动视角切换、上下义抽象概括、极性翻转、释义展开与比例程度映射",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "catExemptDim": "vocab",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么背熟了近义词表，做阅读听力还是锁不到原文对应的证据句？",
        "scenarioContextZh": "考场同义替换极少只做“一对一换单字”，而是靠六大结构与语义机制把整句逻辑重新包装。",
        "contrastivePair": {
            "wrongSentence": "只盯题干单字 stabilise 扫读 -> 错过原文 'continued to fluctuate wildly'",
            "wrongNoteZh": "只会机械找同根原词，遇到“极性翻转（failed to stabilise ⇄ continued to fluctuate）”当场失明。",
            "rightSentence": "Grain prices failed to stabilise and continued to fluctuate throughout the drought.",
            "rightNoteZh": "一眼识破“否定 + 原词 ⇄ 肯定 + 反义词”等六大底层机制，阅读定位与写作换词双向贯通。",
        },
        "cognitiveInsightZh": "全部 336 组高频同义替换均可归入 6 把钥匙：① 词性转换、② 主被动与视角切换、③ 上下义抽象概括、④ 极性翻转正话反说、⑤ 释义描述展开、⑥ 数量比例程度映射。",
        "entryQuickCheck": make_quick_check(
            "pm00_s1_qc",
            "原文写 'Urban sprawl destroyed coastal wetlands.'，题干改写为 'Coastal wetlands were lost to urban expansion.' 同时调用了哪两项机制？",
            "主被动与受事视角切换 + 近义名词短语替换",
            [
                ("将精确统计百分比换算为分数区间并叠加双重否定极性翻转", "句中既无任何百分比数字，也未出现双重否定或反义词正话反说。", "synonym_paraphrase"),
                ("照搬原句主动语态主谓宾顺序，仅将专有地名缩写为首字母", "题干已把宾语 Coastal wetlands 提前作主语并改为被动结构 were lost to。", "core:passive_voice"),
                ("故意颠倒施事者与受事者方向以制造阅读判断题的逻辑矛盾", "were lost to urban expansion 严格保留了“城市扩张吞噬湿地”的真实因果方向，并非颠倒陷阱。", "subject_reversal"),
            ],
            "原句宾语 wetlands 切换为主语（were lost to... 视角切换），同时 urban sprawl 同义替换为 urban expansion。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "pm00_sl1_pos_voice",
                "branchTag": "pos_and_voice",
                "badge": "机制 ① & ②",
                "headlineZh": "词性转换（动+副 ⇄ 形+名词化）与主被动视角切换",
                "explanationZh": "① 词性转换：把“实义动词 + 副词”重组为“轻动词/介词 + 形容词 + 抽象名词”，如 analyse rapidly -> conduct a rapid analysis；② 主被动与视角切换：urban sprawl destroyed wetlands -> wetlands were lost to urban expansion（切换主语视角时，务必核对 by / to 引出的施事与受事方向未被颠倒！）。",
                "formulaText": "analyse rapidly ⇄ conduct a rapid analysis | A destroyed B ⇄ B was lost to / destroyed by A",
                "contrastivePair": {
                    "wrongSentence": "Urban sprawl destroyed wetlands -> Wetlands destroyed urban expansion (主客体反转陷阱!)",
                    "wrongNoteZh": "只看到原词重现却不查施受方向，立刻掉进阅读判断题 FALSE 的主客体颠倒陷阱。",
                    "rightSentence": "Analysts rapidly analysed tide logs, and coastal wetlands were lost to urban expansion.",
                    "rightNoteZh": "词性名词化与受事主语被动视角（were lost to）在严守因果方向的前提下实现高阶换壳。",
                },
                "microCheck": make_quick_check(
                    "pm00_s2_qc1",
                    "原文 'Engineers rapidly analysed the bridge vibration data.' 最地道的词性转换等价改写是？",
                    "Engineers conducted a rapid analysis of the bridge vibration data.",
                    [
                        ("The bridge vibration data rapidly analysed the structural engineers.", "把无生命的数据当成发出“分析”动作的主语，造成荒谬的主客体施受颠倒。", "subject_reversal"),
                        ("Engineers refused to examine any vibration readings from the bridge.", "refused to examine（拒绝检查）将原文肯定事实直接篡改为负面否定。", "synonym_paraphrase"),
                        ("Bridge vibrations disappeared permanently before engineers arrived on site.", "disappeared permanently（永久消失）属于原文毫无依据的捏造细节。", "tfng_overinference"),
                    ],
                    "动词 analysed 名词化为 analysis，副词 rapidly 转为前置形容词 rapid，并搭配学术轻动词 conducted。",
                ),
            },
            {
                "sliceId": "pm00_sl2_hypernym",
                "branchTag": "hypernym_generalisation",
                "badge": "机制 ③",
                "headlineZh": "上下义词抽象概括：把具体并列实例浓缩为上位统称词",
                "explanationZh": "原文常列举两三个具体的下义实例，而题干或写作主题句会用高一层的学术上位词（hypernym）统括：例如 salmon, cod and herring -> commercial marine fish species；buses, trams and underground lines -> municipal public transport。",
                "formulaText": "salmon, cod & herring ⇄ commercial marine fish species | buses, trams & underground ⇄ municipal public transport",
                "contrastivePair": {
                    "wrongSentence": "原文列举 buses, trams and underground lines -> 见题干写 municipal public transport 误判无中生有",
                    "wrongNoteZh": "不敢将公交、有轨电车与地铁归纳为上位概念词“市政公共交通”，导致白白丢掉定位锚点。",
                    "rightSentence": "Upgrading buses, trams, and underground lines strengthened municipal public transport.",
                    "rightNoteZh": "三个具体城市轨道与道路客运工具精准收敛于上位词伙 municipal public transport。",
                },
                "microCheck": make_quick_check(
                    "pm00_s2_qc2",
                    "原文 'Quotas helped salmon, cod, and herring recover in North Sea waters.' 最精准的上下义改写是？",
                    "Fishing limits aided the recovery of commercial marine fish species.",
                    [
                        ("All freshwater amphibians and reptiles multiplied across inland lakes.", "将海洋经济鱼类偷换为“淡水两栖与爬行动物”，且加上绝对词 All 严重越界。", "absolute_modifier"),
                        ("Only Atlantic salmon benefited from the new maritime catch quotas.", "绝对限定词 Only 抹杀了原文同样恢复的鳕鱼（cod）与鲱鱼（herring）。", "absolute_modifier"),
                        ("Commercial marine fish species imposed strict quotas on coastal fishers.", "把受保护的鱼群写成了颁布配额的施事主体，犯了主客体颠倒错误。", "subject_reversal"),
                    ],
                    "salmon, cod, and herring 精准概括为上位统称词 commercial marine fish species，quotas 对应 fishing limits。",
                ),
            },
            {
                "sliceId": "pm00_sl3_polarity",
                "branchTag": "polarity_antonym",
                "badge": "机制 ④",
                "headlineZh": "极性翻转与正话反说：否定词 + 反义词 = 原意守恒",
                "explanationZh": "当原文使用准否定词（rarely / seldom / hardly / little / few）或否定动词（fail to / avoid / prevent）时，题干极常翻转极性改写为肯定反义表达：rarely affordable -> prohibitively expensive；failed to stabilise -> continued to fluctuate。",
                "formulaText": "rarely affordable ⇄ prohibitively expensive | failed to stabilise ⇄ continued to fluctuate",
                "contrastivePair": {
                    "wrongSentence": "Housing was rarely affordable -> Housing was hardly expensive (漏算双重极性导致意思写反!)",
                    "wrongNoteZh": "把 affordable 换成了反义词 expensive，却忘了删掉否定词 rarely/hardly，导致语义彻底反转。",
                    "rightSentence": "Central flats were rarely affordable and proved prohibitively expensive for trainees.",
                    "rightNoteZh": "rarely（极少）+ affordable（负担得起）翻转一次极性，等价于 prohibitively expensive（昂贵得令人却步）。",
                },
                "microCheck": make_quick_check(
                    "pm00_s2_qc3",
                    "原文 'Wholesale timber prices failed to stabilise throughout autumn.' 与哪句正话反说完全等价？",
                    "Wholesale timber prices continued to fluctuate throughout the autumn months.",
                    [
                        ("Wholesale timber prices remained completely unchanged during the autumn.", "remained completely unchanged 意为“完全稳定不变”，漏看了原文否定动词 failed to。", "synonym_paraphrase"),
                        ("Timber merchants permanently shut down all wholesale markets in autumn.", "permanently shut down all（永久关闭全部市场）属于毫无根据的极端脑补。", "tfng_overinference"),
                        ("Autumn weather had zero measurable influence on retail furniture exports.", "原文只陈述批发木材价格未能企稳，未讨论秋季天气对零售家具出口的影响。", "reading_anchor_miss"),
                    ],
                    "failed to stabilise（未能稳定下来）经极性翻转后正面等价于 continued to fluctuate（持续波动起伏）。",
                ),
            },
            {
                "sliceId": "pm00_sl4_def_quant",
                "branchTag": "definition_and_quantifier",
                "badge": "机制 ⑤ & ⑥",
                "headlineZh": "词典式释义描述展开与数量、比例、程度等级映射",
                "explanationZh": "⑤ 释义展开：用解释性短语拆解单个高频学术词，如 annual -> once every twelve months，mandatory -> required by official regulations；⑥ 数量、比例与程度映射：76% -> roughly three quarters / a clear majority；22% -> just over one fifth；nearly doubled -> rose almost twofold。",
                "formulaText": "annual ⇄ once every twelve months | mandatory ⇄ required by official regulations | 76% ⇄ roughly three quarters | 22% ⇄ just over one fifth | nearly doubled ⇄ rose almost twofold",
                "contrastivePair": {
                    "wrongSentence": "录音说 'twenty-two per cent' -> 错选 'almost a third'；见 mandatory 不认识 required by rules",
                    "wrongNoteZh": "22% 略高于五分之一（20%），远不到三分之一（33.3%）；术语与词典式释义短语必须建立条件反射。",
                    "rightSentence": "Mandatory annual audits cover roughly three quarters of regional charities.",
                    "rightNoteZh": "mandatory（法规强制要求）、annual（每十二个月一次）与 three quarters（约 75%~76%）三大考点同句贯通。",
                },
                "microCheck": make_quick_check(
                    "pm00_s2_qc4",
                    "报告写 '22% of freight depots adopted solar roofs, while rail tonnage nearly doubled.' 最精准的量化改写是？",
                    "Just over one fifth of depots installed solar roofs, and rail freight rose almost twofold.",
                    [
                        ("Roughly three quarters of depots fitted solar roofs, while rail cargo fell by half.", "three quarters 为 75%（严重夸大 22%），且 fell by half 与 nearly doubled 方向相反。", "listening_distractor"),
                        ("Exactly half of all freight depots rejected solar panels as rail cargo stagnated.", "half（50%）与 22% 比例失真，stagnated（停滞）违背 nearly doubled（几乎翻倍）。", "listening_distractor"),
                        ("Fewer than one in ten depots tested solar power, and rail freight tripled overnight.", "one in ten 为 10%（低估 22%），tripled（增至三倍）夸大了 nearly doubled（接近两倍）。", "listening_distractor"),
                    ],
                    "one fifth 为 20%，故 22% 精准映射为 just over one fifth；nearly doubled 等价映射为 rose almost twofold。",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "pm00_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pos_and_voice",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "paraphrase_reflex",
                    "title": "机制 ① 词性转换 & ② 视角切换闪电四连配",
                    "pairs": [
                        {
                            "stem": "analyse rapidly",
                            "paraphrase": "conduct a rapid analysis",
                            "zh": "迅速开展分析",
                            "ruleType": "机制① 动+副转形+名",
                        },
                        {
                            "stem": "urban sprawl destroyed wetlands",
                            "paraphrase": "wetlands were lost to urban expansion",
                            "zh": "湿地因城市扩张而消失",
                            "ruleType": "机制② 主被动视角切换",
                        },
                        {
                            "stem": "investigate thoroughly",
                            "paraphrase": "carry out an in-depth inquiry",
                            "zh": "进行深入调查",
                            "ruleType": "机制① 动词名词化",
                        },
                        {
                            "stem": "charities funded the clinic",
                            "paraphrase": "the clinic received backing from non-profits",
                            "zh": "诊所获得慈善机构资助",
                            "ruleType": "机制② 施受视角转换",
                        },
                    ],
                },
            },
            {
                "drillId": "pm00_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "pos_and_voice",
                "errorTags": ["subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "机制 ② 被动改写防主客体颠倒排雷",
                    "passage": "Invasive water weeds gradually displaced native reed beds along the shallow canal.",
                    "questions": [
                        make_mcq_question(
                            "pm00_s3_q2",
                            "哪一句在切换被动语态视角的同时严格保持了原文的施受因果逻辑？",
                            "Native reed beds were progressively replaced by invasive aquatic plants.",
                            [
                                ("Native reed beds gradually pushed out invasive water weeds along the canal.", "把受害退缩的本土芦苇写成了驱逐入侵水草的主动方，触发典型主客体颠倒。", "subject_reversal"),
                                ("Shallow canals completely eliminated both water weeds and native reed beds.", "completely eliminated both 与原文“入侵水草逐步取代本土芦苇”的事实不符。", "absolute_modifier"),
                                ("Municipal engineers planted invasive weeds to shelter native canal reed beds.", "虚构了市政工程师种植入侵水草的主观目的，原文仅客观描述自然演替过程。", "tfng_overinference"),
                            ],
                            "主动句 A displaced B 等价转换为被动句 B were replaced by A，副词 gradually 同义对应 progressively。",
                        )
                    ],
                },
            },
            {
                "drillId": "pm00_s3_d3",
                "tierLabel": "transform",
                "branchTag": "pos_and_voice",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "机制 ① 动词短语转名词化同义填空（analyse -> analysis）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "passage": "Marine chemists rapidly analysed water samples collected near the harbour mouth.",
                    "wordBank": ["analysis", "analytical", "analyst", "analysing"],
                    "template": "Marine chemists conducted a rapid ____ of water samples collected near the harbour. (one word)",
                    "answers": [["analysis"]],
                    "explanation": "原文谓语动词 analysed 在 'conducted a rapid ____ of' 结构中转换为单数抽象名词 analysis。",
                },
            },
            {
                "drillId": "pm00_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "hypernym_generalisation",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "机制 ③ 上下义抽象概括边界判别",
                    "passage": "Field trials confirmed that copper pipes, steel beams, and aluminium frames withstood subzero temperatures without cracking.",
                    "questions": [
                        make_mcq_question(
                            "pm00_s3_q4",
                            "下列哪项是对上文实验结论最严谨的上位词抽象概括改写？",
                            "Several structural metals remained intact under severe freezing conditions.",
                            [
                                ("All synthetic plastic building materials failed during winter field trials.", "既把三种金属构件偷换成了“合成塑料”，又把“未开裂”反转为“实验失败”。", "absolute_modifier"),
                                ("Only copper piping survived subzero temperatures without surface cracks.", "绝对排他词 Only 抹杀了原文同样通过抗冻测试的钢梁与铝质框架。", "absolute_modifier"),
                                ("Timber frames proved more durable than metallic beams in cold climates.", "原文只测试了铜管、钢梁与铝框三种金属，根本未引入木质框架做对比。", "tfng_overinference"),
                            ],
                            "copper, steel, and aluminium 精准概括为上位词 structural metals；withstood without cracking 对应 remained intact。",
                        )
                    ],
                },
            },
            {
                "drillId": "pm00_s3_d5",
                "tierLabel": "transform",
                "branchTag": "hypernym_generalisation",
                "errorTags": ["synonym_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "pm00_s3_sf5",
                    "原句列举公交车、有轨电车与地铁线路升级，摘要应将其准确概括为“市政公共交通”。",
                    [
                        "Electrifying buses, trams, and underground lines",
                        "means that upgrading",
                        "private luxury vehicles",
                        "has cut commuter emissions.",
                    ],
                    2,
                    "municipal public transport",
                    [
                        ("long-haul aviation fleets", "公交、有轨电车与地铁均属城市地面及轨道交通，绝不能越界归入“远程民航机队”。", "synonym_paraphrase"),
                        ("intercontinental cargo ships", "跨洲际货运轮船属于海运物流范畴，与原文三种市内客运工具毫无上下义关系。", "synonym_paraphrase"),
                        ("rural pedestrian footpaths", "乡村步行小径属于无动力步道设施，无法作为电动公交与地铁的上位统称词。", "synonym_paraphrase"),
                    ],
                    "Electrifying buses, trams, and underground lines means that upgrading municipal public transport has cut commuter emissions.",
                    "buses, trams, and underground lines 共同构成城市公共交通系统，标准上位概括词伙为 municipal public transport。",
                    grammar_hint="观察前半句并列列举的三种市内客运工具，摘要句误用了“私人豪华汽车”，应换为哪个上位统称短语？",
                    error_tag="synonym_paraphrase",
                ),
            },
            {
                "drillId": "pm00_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "polarity_antonym",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "机制 ④ 准否定词与极性翻转解码",
                    "passage": "Independent auditors found little evidence to doubt the accuracy of the tidal gauge readings.",
                    "questions": [
                        make_mcq_question(
                            "pm00_s3_q6",
                            "根据极性翻转法则，独立审计团队对潮汐测量仪读数准确性的真实结论是？",
                            "他们几乎没有理由质疑读数，即认可潮汐测量数据总体可靠",
                            [
                                ("他们发现潮汐测量仪读数漏洞百出，建议立即作废全部记录", "漏读了准否定词 little（几乎没有），把“几乎不怀疑”彻底反读成了“强烈质疑”。", "synonym_paraphrase"),
                                ("他们决定无限期冻结所有沿海潮汐观测站的年度维护拨款", "原文仅评估观测数据准确性，从未提及冻结观测站维护预算。", "tfng_overinference"),
                                ("他们尚未调阅任何潮汐读数档案，因此拒绝发表审计意见", "found little evidence to doubt 表明已经审阅完毕且未见疑点，而非尚未查看。", "reading_anchor_miss"),
                            ],
                            "little evidence to doubt（几乎没有证据去怀疑）构成“准否定 + 负面动词 = 肯定”的极性翻转，即确认数据准确。",
                        )
                    ],
                },
            },
            {
                "drillId": "pm00_s3_d7",
                "tierLabel": "transform",
                "branchTag": "polarity_antonym",
                "errorTags": ["synonym_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "pm00_s3_sf7",
                    "市中心公寓对实习生而言极少负担得起，换言之租金昂贵得令人望而却步。",
                    [
                        "Because central flats are rarely affordable,",
                        "renting near the harbour",
                        "remains hardly expensive",
                        "for newly qualified trainees.",
                    ],
                    2,
                    "remains prohibitively expensive",
                    [
                        ("remains quite easily affordable", "前半句明确交代因果前提 rarely affordable（极少买得起），主句写 easily affordable 自相矛盾。", "synonym_paraphrase"),
                        ("remains seldom overly expensive", "seldom overly expensive 与 hardly expensive 一样犯了“换反义词却多留一个否定词”的双重极性错误。", "synonym_paraphrase"),
                        ("remains completely free to rent", "completely free to rent（完全免费租住）与原文高房价难以负担的语境背道而驰。", "absolute_modifier"),
                    ],
                    "Because central flats are rarely affordable, renting near the harbour remains prohibitively expensive for newly qualified trainees.",
                    "rarely affordable（否定 + 负担得起）翻转极性改为肯定反义词组时，必须去掉否定词，写作 prohibitively expensive（昂贵得令人却步）。",
                    grammar_hint="前半句说公寓极少能负担得起，后半句既已改用反义形容词，前方的否定副词该如何替换为肯定程度副词？",
                    error_tag="synonym_paraphrase",
                ),
            },
            {
                "drillId": "pm00_s3_d8",
                "tierLabel": "locate",
                "branchTag": "definition_and_quantifier",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "paraphrase_reflex",
                    "title": "机制 ⑤ 释义展开 & ⑥ 比例程度映射闪电四连配",
                    "pairs": [
                        {
                            "stem": "annual safety checks",
                            "paraphrase": "inspections held once every twelve months",
                            "zh": "每年一次的安全检查",
                            "ruleType": "机制⑤ 词典式释义展开",
                        },
                        {
                            "stem": "mandatory protective helmets",
                            "paraphrase": "headgear required by official regulations",
                            "zh": "法规强制要求佩戴的安全帽",
                            "ruleType": "机制⑤ 词典式释义展开",
                        },
                        {
                            "stem": "76% of surveyed commuters",
                            "paraphrase": "roughly three quarters of respondents",
                            "zh": "约四分之三的受访通勤者",
                            "ruleType": "机制⑥ 百分比转分数映射",
                        },
                        {
                            "stem": "output nearly doubled",
                            "paraphrase": "production rose almost twofold",
                            "zh": "产量几乎翻了一番",
                            "ruleType": "机制⑥ 倍数程度等级映射",
                        },
                    ],
                },
            },
            {
                "drillId": "pm00_s3_d9",
                "tierLabel": "discriminate",
                "branchTag": "definition_and_quantifier",
                "errorTags": ["listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "机制 ⑤ & ⑥ 复合句子精准对位",
                    "passage": "In the 2024 port audit, mandatory shore-power rules applied to 76% of berths, and clean electricity usage nearly doubled.",
                    "questions": [
                        make_mcq_question(
                            "pm00_s3_q9",
                            "下列哪一项改写同时准确还原了原文中 mandatory 与 76% 以及 nearly doubled 三处同义替换机制？",
                            "Regulations required shore power at roughly three quarters of berths, and clean power use rose almost twofold.",
                            [
                                ("Optional guidelines covered just over one fifth of berths, and clean power use fell slightly.", "optional 违背 mandatory（强制），one fifth（20%）错配 76%，fell 违背 nearly doubled。", "listening_distractor"),
                                ("Official rules applied to fewer than half of berths, while clean power consumption tripled.", "fewer than half（<50%）低估了 76% 的大多数比例，tripled（三倍）夸大了 nearly doubled。", "listening_distractor"),
                                ("Voluntary shore-power trials reached every single berth, keeping electricity demand unchanged.", "voluntary 与 every single berth（100%）同时失真，unchanged 与翻倍增长正面冲突。", "absolute_modifier"),
                            ],
                            "mandatory -> Regulations required；76% -> roughly three quarters（约 75%）；nearly doubled -> rose almost twofold。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "pm00_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "pos_and_voice",
                "errorTags": ["core:grammar_g01"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "写作换词迁移：动词转抽象名词主语（introduce -> introduction）",
                    "variant": "sentence",
                    "source": "reading",
                    "wordLimit": "ONE WORD ONLY",
                    "passage": "When the council introduced congestion charges, central London traffic dropped noticeably.",
                    "wordBank": ["introduction", "introductory", "introducing", "introducer"],
                    "template": "The ____ of congestion charges by the council noticeably reduced central London traffic. (one word)",
                    "answers": [["introduction"]],
                    "explanation": "从句谓语动词 introduced 在定冠词 The 与介词 of 之间名词化为单数名词 introduction，把时间状语从句浓缩为紧凑名词短语主语。",
                },
            },
            {
                "drillId": "pm00_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "definition_and_quantifier",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "阅读长句多机制联合定位实战",
                    "passage": "Under mandatory maritime rules reviewed on a yearly basis, 22% of coastal trawlers tracking salmon, cod, and herring switched to hybrid engines.",
                    "questions": [
                        make_mcq_question(
                            "pm00_s4_q2",
                            "哪项题干与原文在“法规性质 + 审查周期 + 船只比例 + 捕捞对象”四个维度上完全同义？",
                            "Compulsory annual regulations saw just over one fifth of vessels targeting commercial marine fish adopt hybrid power.",
                            [
                                ("Voluntary monthly checks persuaded roughly three quarters of freshwater boats to test hybrid engines.", "voluntary（自愿）、monthly（每月）、three quarters（75%）与 freshwater（淡水）四处全部篡改原文。", "listening_distractor"),
                                ("Compulsory annual rules forced every coastal trawler to abandon commercial marine fishing permanently.", "every（100%）夸大了原文 22% 的比例，且 abandon fishing 曲解了更换混合动力引擎。", "absolute_modifier"),
                                ("Commercial marine fish species required coastal trawlers to undergo inspections twice a decade.", "主客体荒谬颠倒，且 twice a decade（十年两次）与 once every twelve months（每年一次）不符。", "subject_reversal"),
                            ],
                            "mandatory -> Compulsory；once every twelve months -> annual；22% -> just over one fifth；salmon/cod/herring -> commercial marine fish。",
                        )
                    ],
                },
            },
            {
                "drillId": "pm00_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "polarity_antonym",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "将“市中心住房极少负担得起（rarely affordable）”用正话反说机制改写为：“市中心住房对年轻毕业生而言昂贵得令人望而却步。”（请使用 prohibitively expensive）",
                    "scene": "写作 Task 2 同义换词",
                    "keySkeleton": "Central city housing + is prohibitively expensive + for young graduates.",
                    "hintKeywords": ["Central city housing", "prohibitively expensive", "young graduates"],
                    "requiredPatterns": ["prohibitively", "expensive"],
                    "acceptableAnswers": [
                        "Central city housing is prohibitively expensive for young graduates.",
                        "City-centre housing remains prohibitively expensive for young graduates.",
                    ],
                    "naturalRef": "Central city housing is prohibitively expensive for young graduates.",
                    "formalRef": "Metropolitan city-centre housing remains prohibitively expensive for recent university graduates.",
                    "pitfallTip": "已经换用反义词 expensive 后，严禁再保留 rarely 或 hardly，否则负负得正会变成“并不贵”！",
                    "errorTag": "synonym_paraphrase",
                },
            },
            {
                "drillId": "pm00_s4_d4",
                "tierLabel": "transfer",
                "branchTag": "hypernym_generalisation",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "将主动句 'Urban sprawl destroyed coastal wetlands.' 切换为受事视角改写：“大片沿海湿地因城市无序扩张而消失。”（请用 were lost to urban expansion）",
                    "scene": "环境类阅读与写作同义重构",
                    "keySkeleton": "Extensive coastal wetlands + were lost to + urban expansion.",
                    "hintKeywords": ["coastal wetlands", "were lost to", "urban expansion"],
                    "requiredPatterns": ["wetlands", "were lost to", "urban expansion"],
                    "acceptableAnswers": [
                        "Extensive coastal wetlands were lost to urban expansion.",
                        "Large coastal wetlands were lost to rapid urban expansion.",
                    ],
                    "naturalRef": "Extensive coastal wetlands were lost to urban expansion.",
                    "formalRef": "Extensive coastal wetlands were progressively lost to unregulated urban expansion.",
                    "pitfallTip": "以受事者 wetlands 作复数主语时注意搭配复数过去时被动结构 were lost to，保住“因城市扩张而丧失”的因果方向。",
                    "errorTag": "synonym_paraphrase",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:atom:vocab:para_pm00:1",
                "cardType": "rule",
                "ruleTitleZh": "同义改写前半场：词性转换·语态视角切换·上下义抽象概括",
                "coreFormula": "① V+Adv ⇄ Adj+Noun (analyse rapidly ⇄ rapid analysis) | ② A destroyed B ⇄ B was lost to A | ③ 具体群像 ⇄ 上位统称词",
                "pitfallSummaryZh": "见原词重现必查主被动施受方向（防 subject_reversal）；见并列下义实例（公交/电车/地铁）主动联想上位词（public transport）。",
                "remediationRoute": {
                    "unitId": "PM00",
                    "atomId": "atom:vocab:para_pm00",
                    "stageIndex": 2,
                    "sliceId": "pm00_sl1_pos_voice",
                    "targetHash": "#/foundation/vocab?sub=paraphrase&unit=PM00&stage=2",
                    "labelZh": "回看 PM00 词性·语态·上下义改写切片",
                },
                "variants": [
                    make_variant(
                        "pm00_dep1_v1",
                        "原文 'Researchers rapidly analysed satellite images.' 与哪项词性转换改写严格同义？",
                        "Researchers conducted a rapid analysis of satellite imagery.",
                        [
                            ("Satellite imagery rapidly analysed the research team.", "把无生命客体卫星图像写成了发出分析动作的主语，造成主客体施受反转。", "subject_reversal"),
                            ("Researchers postponed any analysis of satellite images indefinitely.", "postponed indefinitely（无限期推迟）直接否定了原文已经迅速完成分析的事实。", "synonym_paraphrase"),
                            ("Satellite cameras failed to capture clear images for researchers.", "原文根本未提及卫星相机拍摄失败，属于无中生有的干扰项。", "tfng_overinference"),
                        ],
                        "动词 analysed 转为抽象名词 analysis，副词 rapidly 转为前置形容词 rapid，images 上位同义替换为 imagery。",
                        example_sentence="Researchers conducted a rapid analysis of satellite imagery.",
                        example_zh="研究人员对卫星图像开展了快速分析。",
                    ),
                    make_variant(
                        "pm00_dep1_v2",
                        "原文 'Modernising buses, trams, and underground lines cut commuter delays.' 题干用 'municipal public transport' 属于？",
                        "将具体并列交通工具合法归纳为上位统称词的上下义替换",
                        [
                            ("脱离原文范围将市内交通夸大为跨国航空网络的过度推理", "公交、有轨电车与地铁均属于市政公共交通范畴，绝非越界夸大。", "tfng_overinference"),
                            ("故意颠倒改善措施与延误减少之间因果方向的主客体陷阱", "升级公共交通依然是主语施事方，减少通勤延误依然是结果，因果方向完全一致。", "subject_reversal"),
                            ("使用否定词叠加反义形容词来实现双重否定的极性翻转", "该改写是名词上下义抽象概括，并未动用任何否定词或反义极性转换。", "synonym_paraphrase"),
                        ],
                        "buses, trams, and underground lines 是下义具体实例，浓缩为 municipal public transport 是最标准的机制 ③ 上下义概括。",
                        example_sentence="Investing in municipal public transport cut daily commuter delays.",
                        example_zh="投资市政公共交通减少了日常通勤延误。",
                    ),
                    make_variant(
                        "pm00_dep1_v3",
                        "原文 'Unchecked urban sprawl destroyed fragile reed marshes.' 哪项被动视角改写严守了真实因果？",
                        "Fragile reed marshes were lost to unchecked urban expansion.",
                        [
                            ("Fragile reed marshes destroyed unchecked urban expansion projects.", "把被吞噬的脆弱芦苇沼泽写成了摧毁城市扩张的主动方，施受完全颠倒。", "subject_reversal"),
                            ("Unchecked urban expansion actively restored fragile reed marshes.", "restored（修复重建）与原文 destroyed（摧毁）动作极性截然相反。", "synonym_paraphrase"),
                            ("All coastal wetlands survived urban expansion without any loss.", "All...survived without any loss 与原文湿地被毁的事实正面冲突。", "absolute_modifier"),
                        ],
                        "受事者 fragile reed marshes 提作主语搭配 were lost to...，既完成被动视角切换又保留了城市扩张破坏湿地的因果关系。",
                        example_sentence="Fragile reed marshes were lost to unchecked urban expansion.",
                        example_zh="脆弱的芦苇沼泽因无序的城市扩张而消失。",
                    ),
                ],
            },
            {
                "cardId": "rule:atom:vocab:para_pm00:2",
                "cardType": "rule",
                "ruleTitleZh": "同义改写后半场：极性翻转·词典释义展开·比例程度映射",
                "coreFormula": "④ Neg+Antonym=Affirmative (rarely affordable ⇄ prohibitively expensive) | ⑤ 术语⇄释义 (mandatory ⇄ required by regulations) | ⑥ 76%⇄3/4, 22%⇄>1/5, doubled⇄twofold",
                "pitfallSummaryZh": "换反义词时必须消掉否定词（防负负得正弄巧成拙）；百分比转分数牢记 20%=1/5、25%=1/4、50%=half、75%=3/4。",
                "remediationRoute": {
                    "unitId": "PM00",
                    "atomId": "atom:vocab:para_pm00",
                    "stageIndex": 2,
                    "sliceId": "pm00_sl4_def_quant",
                    "targetHash": "#/foundation/vocab?sub=paraphrase&unit=PM00&stage=2",
                    "labelZh": "回看 PM00 极性翻转·释义·量化映射切片",
                },
                "variants": [
                    make_variant(
                        "pm00_dep2_v1",
                        "原文 'Freight rates failed to stabilise after winter.' 等价于哪项极性翻转改写？",
                        "Freight rates continued to fluctuate once winter ended.",
                        [
                            ("Freight rates remained completely steady once winter ended.", "漏读否定动词 failed to，把“未能稳定”误判成了完全相反的“保持稳定”。", "synonym_paraphrase"),
                            ("Shipping companies abolished all freight charges after winter.", "abolished all charges（取消一切运费）属于脱离原文价格波动语境的极端捏造。", "absolute_modifier"),
                            ("Winter storms had no effect on maritime cargo schedules.", "原文讨论冬季过后的货运费率波动，并未涉及船期受风暴影响与否。", "reading_anchor_miss"),
                        ],
                        "failed to stabilise（未能稳定下来）经正话反说极性翻转后，等价于 continued to fluctuate（持续波动）。",
                        slot_index=3,
                        example_sentence="Freight rates continued to fluctuate once winter ended.",
                        example_zh="冬季结束后，货运费率依然持续波动。",
                    ),
                    make_variant(
                        "pm00_dep2_v2",
                        "听力录音说 'Attendance at the annual seminar is mandatory for first-year fellows.'，选项最可能改写为？",
                        "First-year fellows are required by official rules to attend the seminar held once a year.",
                        [
                            ("Senior professors optionally host the seminar twice every month.", "Senior professors 偷换受众，optionally 违背 mandatory，twice every month 错配 annual。", "listening_distractor"),
                            ("First-year fellows are forbidden from attending the yearly academic conference.", "forbidden from（严禁参加）与 mandatory（强制要求参加）极性完全相反。", "synonym_paraphrase"),
                            ("Roughly three quarters of fellows skipped the voluntary autumn workshop.", "原文陈述规章要求全员必修，并未统计四分之三学员缺席自愿工坊。", "listening_distractor"),
                        ],
                        "mandatory 释义展开为 required by official rules；annual 释义展开为 held once a year（每十二个月一次）。",
                        speak_text="Attendance at the annual seminar is mandatory for first-year fellows.",
                        example_sentence="First-year fellows are required by official rules to attend the seminar held once a year.",
                        example_zh="官方规章要求一年级研究员必须参加每年举办一次的研讨会。",
                    ),
                    make_variant(
                        "pm00_dep2_v3",
                        "调查显示 '76% of households recycled glass, while compost volume nearly doubled.' 最准确的量化改写是？",
                        "Roughly three quarters of households recycled glass, and compost output rose almost twofold.",
                        [
                            ("Just over one fifth of households recycled glass, and compost output tripled.", "one fifth 为 20%（错配 76%），tripled 为增长至三倍（夸大了 nearly doubled）。", "listening_distractor"),
                            ("Fewer than half of households sorted glass, while compost volume dropped by half.", "fewer than half（<50%）严重低估 76%，dropped by half 与翻倍增长方向相反。", "listening_distractor"),
                            ("Every single household recycled glass, keeping compost volume completely unchanged.", "Every single（100%）绝对化篡改 76%，unchanged 违背 nearly doubled。", "absolute_modifier"),
                        ],
                        "76% 紧邻 75%（四分之三），映射为 roughly three quarters；nearly doubled 等价映射为 rose almost twofold。",
                        example_sentence="Roughly three quarters of households recycled glass, and compost output rose almost twofold.",
                        example_zh="大约四分之三的家庭回收玻璃，同时堆肥产量增长了近一倍。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": {
            "labelZh": "进入 336 组同义改写闪电配对工坊",
            "descriptionZh": "用刚打通的六大底层改写机制，横扫听力与阅读高频同义替换矩阵。",
            "targetHash": "#/foundation/vocab?sub=paraphrase",
            "estimatedMinutes": 15,
        },
    },
    "source": copy.deepcopy(_SRC_PM00),
}

UNITS: List[Dict[str, Any]] = [UNIT_M00, UNIT_PM00]


# =============================================================================
# Part B — ROOT_FAMILIES 01–20 (`load_legacy_root_families_slice(0, 20)`)
# =============================================================================

_ROOT_UPGRADES: Dict[str, Dict[str, Any]] = {
    # -------------------------------------------------------------------------
    # [01] spect (看、观察)
    # -------------------------------------------------------------------------
    "spect": {
        "affixMatrixNoteZh": "拉丁词根 spect（看、观察）：配方向前缀 in-（向内细看 -> inspect 检查 / inspection 检验）、pro-（向前展望 -> prospect 前景）、retro-（向后回望 -> retrospect 回顾）、per-（穿透审视 -> perspective 视角）、re-（反复敬重地看 -> respect 尊重）、sub-（在暗处下看 -> suspect 怀疑）、ex-（向外盼望 -> expect 预期）、a-（朝向某面看 -> aspect 方面）；加后缀 -acle 成名词 spectacle（壮观奇观）。",
        "tieredDrills": [
            _root_mcq_entry(
                "spect", 1, "locate", "morpheme_logic",
                "前缀空间方向拆解（retro- + spect）",
                "已知拉丁前缀 retro- 表“向后、往回”，短语 'in retrospect' 在学术复盘语境中最准确的意思是？",
                "事后回过头来审视与反思",
                [
                    ("向未来十年展望市场潜在前景", "“向前展望未来前景”对应前缀 pro-（prospect），将空间方向向后与向前彻底搞反。", "synonym_paraphrase"),
                    ("深入工厂车间内部做安全抽检", "“向内仔细检查”对应前缀 in-（inspect / inspection），不含向过去回望之义。", "synonym_paraphrase"),
                    ("在暗处对异常数据产生初步怀疑", "“由下往上暗中猜疑”对应前缀 sub-（suspect），与事后回顾无关。", "synonym_paraphrase"),
                ],
                "retro-（向后）+ spect（看）= 往回看已经发生的事情，in retrospect 固定表“事后回顾起来”。",
            ),
            _root_mcq_entry(
                "spect", 2, "locate", "morpheme_logic",
                "前缀空间方向拆解（per- + spect + -ive）",
                "前缀 per- 表“穿透、贯通”，句子 'Comparative history offers a fresh perspective on urban reform.' 中 perspective 指？",
                "审视复杂议题的观察视角与思考维度",
                [
                    ("对违章建筑开展的年度官方质量检验", "官方质量检验对应 inspection（in- 向内看），混淆了穿透前缀 per- 与向内前缀 in-。", "synonym_paraphrase"),
                    ("令游客叹为观止的盛大烟花视觉奇观", "壮观场面或视觉奇观对应后缀 -acle（spectacle），并非抽象观察视角 perspective。", "synonym_paraphrase"),
                    ("经济学界对下季度消费回暖的乐观预期", "向外期盼未来结果对应 ex- + spect（expectation），而非看问题的透视视角。", "synonym_paraphrase"),
                ],
                "per-（穿透表象）+ spect（看）+ -ive = 看透事物的透视法、观察视角与立场。",
            ),
            _root_mcq_entry(
                "spect", 3, "discriminate", "sibling_contrast",
                "同根名词方向辨析（prospect vs retrospect vs aspect vs respect）",
                "句子 'The ____ of secure laboratory funding attracted postdoctoral researchers worldwide.' 应填入哪个同根词？",
                "prospect",
                [
                    ("retrospect", "retrospect 指“对过去往事的回顾”，而吸引博士后到来的是面向未来的经费前景，时间方向相反。", "synonym_paraphrase"),
                    ("inspection", "inspection 指“安全或合规视察检查”，代入选句变成“被经费检查所吸引”，语义不通。", "synonym_paraphrase"),
                    ("spectacle", "spectacle 指“宏大壮观的演出或奇观场面”，不能搭配 of secure funding 表未来可能性。", "synonym_paraphrase"),
                ],
                "the prospect of...（……的前景/有望实现的机会）由 pro-（向前看）决定其面向未来的正向期待语义。",
            ),
            _root_mcq_entry(
                "spect", 4, "discriminate", "sibling_contrast",
                "同根动词方向辨析（suspect vs expect vs inspect vs respect）",
                "句子 'Marine ecologists ____ that warmer currents are shifting herring migration, though final proof is pending.' 应选？",
                "suspect",
                [
                    ("inspect", "inspect 是及物动词“实地检查某物”，后面直接接名词宾语，不能引导 that 从句表“猜想疑有”。", "core:verb_valency"),
                    ("respect", "respect 表“尊敬、尊重”，无法接气候变暖改变鱼群迁徙这类客观科学假说从句。", "synonym_paraphrase"),
                    ("spectacle", "spectacle 是可数名词“奇观场面”，不能在主语 ecologists 后充当限定谓语动词。", "core:grammar_g01"),
                ],
                "sub-（在表象之下暗看）-> suspect，在学术语境中常接 that 从句表“初步怀疑、推测某因果正在发生”。",
            ),
            _root_gap_entry(
                "spect", 5, "transform",
                "学术句法词性派生（inspect -> 名词 inspection）",
                "Every municipal bridge undergoes a rigorous structural ____ after severe winter floods. (derive from: inspect)",
                [["inspection"]],
                "不定冠词 a 与形容词 rigorous structural 之后锁定单数可数名词 -> inspection（检查、视察）。",
            ),
            _root_gap_entry(
                "spect", 6, "transfer",
                "学术搭配同根词产出（问题的一个层面 aspect）",
                "Affordability remains the most widely debated ____ of metropolitan housing reform. (root: spect)",
                [["aspect"]],
                "表达复杂公共政策中的“某一个方面、层面”，搭配 the most... ____ of 填入单数同根词 aspect。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 spect = 看、观察（前缀空间方向四维矩阵）",
            "coreFormula": "in-(向内)->inspect 检查 | pro-(向前)->prospect 前景 | retro-(向后)->retrospect 回顾 | per-(穿透)->perspective 视角 | a-(朝向)->aspect 方面",
            "pitfallSummaryZh": "向前展望未来用 prospect，向后反思过去用 retrospect；指议题的“某一方面”用 aspect，指看问题的“主观视角”用 perspective。",
            "variants": [
                make_variant(
                    "root_spect_v1",
                    "哪一组 spect 同根词的前缀空间方向与核心词义配对完全准确？",
                    "prospect 向前看表发展前景，retrospect 向后看表事后回顾",
                    [
                        ("prospect 向后看表历史追忆，retrospect 向前看表职业前景", "将前缀 pro-（向前）与 retro-（向后）的时间空间矢量彻底记反。", "synonym_paraphrase"),
                        ("inspect 穿透看表个人视角，perspective 向内看表安全抽检", "inspect（in- 向内看）才是视察抽检，perspective（per- 穿透看）才是观点视角。", "synonym_paraphrase"),
                        ("suspect 向外看表满怀期待，expect 在暗处看表暗中怀疑", "sub-（在下暗看）对应 suspect 怀疑，ex-（向外期盼）对应 expect 预料期望。", "synonym_paraphrase"),
                    ],
                    "pro- 恒定指向前方未来（prospect 前景），retro- 恒定指向过去回望（retrospect 回顾）。",
                    example_sentence="In retrospect, the prospect of clean rail transport transformed regional planning.",
                    example_zh="事后回顾起来，清洁轨道交通的前景重塑了区域规划。",
                ),
                make_variant(
                    "root_spect_v2",
                    "句子 'Fieldwork in rural clinics gave medical students a broader ____ on preventive care.' 最贴切的词是？",
                    "perspective",
                    [
                        ("inspection", "inspection 意为“监督检查”，不与 broader...on 搭配表达拓宽对预防医学的认知视野。", "synonym_paraphrase"),
                        ("spectacle", "spectacle 意为“壮观奇观场面”，不能表示医学生看待预防保健的思维视角。", "synonym_paraphrase"),
                        ("retrospect", "retrospect 多用于固定短语 in retrospect，不能受 broader 修饰后接 on 表认知视角。", "core:grammar_g01"),
                    ],
                    "a broader perspective on... 是高分学术搭配，意为“对……拥有更宽广的观察视角与理解”。",
                    example_sentence="Fieldwork in rural clinics gave medical students a broader perspective on preventive care.",
                    example_zh="在乡村诊所的实地实习让医学生对预防保健有了更宽广的视角。",
                ),
                make_variant(
                    "root_spect_v3",
                    "表达“电池寿命是电动车设计中最关键的一个方面”，'Battery lifespan is a crucial ____ of electric vehicle design' 选？",
                    "aspect",
                    [
                        ("suspect", "suspect 作名词指“嫌疑人”，完全偏离工程设计构成要素的学术语境。", "synonym_paraphrase"),
                        ("prospect", "prospect 指“未来的可能性或前景”，不用于指代技术设计内部的某个组成方面。", "synonym_paraphrase"),
                        ("respect", "respect 单数泛指“敬意”（in this respect 除外），搭配 a crucial ____ of design 必须用 aspect。", "synonym_paraphrase"),
                    ],
                    "a crucial aspect of... 固定表达事物或议题中“至关重要的一个方面/层面”。",
                    example_sentence="Battery lifespan is a crucial aspect of electric vehicle design.",
                    example_zh="电池寿命是电动汽车设计中至关重要的一个方面。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [02] duct (引导、带领)
    # -------------------------------------------------------------------------
    "duct": {
        "affixMatrixNoteZh": "拉丁词根 duct / duc（引导、带领）：配前缀 con-（聚拢引导 -> conduct 开展/传导）、pro-（向前引出 -> produce 生产 -> product/production/productive）、re-（往回引退 -> reduce 减少 -> reduction）、intro-（向内引入 -> introduce 引入/介绍 -> introduction）、de-（向下引走 -> deduct 扣除）。注意动词尾 -duce 变名词常转 -duction！",
        "tieredDrills": [
            _root_mcq_entry(
                "duct", 1, "locate", "morpheme_logic",
                "前缀方向与词根推导（de- + duct vs re- + duc）",
                "前缀 de- 表“向下移走”，句子 'Employers automatically deduct pension contributions from monthly pay.' 中 deduct 指？",
                "从薪资总额中按规扣除相应款项",
                [
                    ("向新入职员工正式引见部门主管", "“向内引见或推行新制度”对应前缀 intro-（introduce），而非向下移走的 de-。", "synonym_paraphrase"),
                    ("组织研究团队在社区开展问卷访谈", "“聚拢资源组织开展调查”对应前缀 con-（conduct），不表示金额扣减。", "synonym_paraphrase"),
                    ("批量制造并发售高附加值工业产品", "“向前引出并制造产物”对应前缀 pro-（produce），与薪资代扣语义相反。", "synonym_paraphrase"),
                ],
                "de-（向下拿走）+ duct（引导）= 从原有总额里向下划走一部分，专指“扣除（税款、费用或分数）”。",
            ),
            _root_mcq_entry(
                "duct", 2, "locate", "morpheme_logic",
                "前缀方向与名词化推导（intro- + duct + -ion）",
                "句子 'The introduction of bus priority lanes eased morning congestion.' 中 introduction 的准确语境义是？",
                "新交通政策或设施的正式引入与推行",
                [
                    ("对市政道路养护经费的大幅度削减", "经费或排放的“削减降低”对应前缀 re-（reduction），误将 intro-（向内引入）读成往回缩减。", "synonym_paraphrase"),
                    ("公交制造工厂全年车辆产量的统计", "工业“生产与产量”对应前缀 pro-（production），与推行公交专用道政策不符。", "synonym_paraphrase"),
                    ("实验室内金属导线对热能的物理传导", "物理“传导或调查执行”对应前缀 con-（conduction / conduct），不含新制度落地之义。", "synonym_paraphrase"),
                ],
                "intro-（向内）+ duct（引导）+ -ion = 把新事物首次领进体系内，在政策与科技语境高频表“引入、推行”。",
            ),
            _root_mcq_entry(
                "duct", 3, "discriminate", "sibling_contrast",
                "同根动词搭配辨析（conduct vs produce vs reduce vs deduct）",
                "句子 'Independent sociologists will ____ follow-up interviews with three hundred apprentices.' 应选哪个同根动词？",
                "conduct",
                [
                    ("deduct", "deduct 专指“扣除款项或分数”，不能搭配宾语 follow-up interviews（后续访谈）。", "synonym_paraphrase"),
                    ("reduce", "reduce 意为“减少缩减”，与后文具体执行三百人追踪访谈的科研动作语境不合。", "synonym_paraphrase"),
                    ("productive", "productive 是形容词“富有成效的”，助动词 will 后必须接动词原形而不能接形容词。", "core:grammar_g01"),
                ],
                "conduct interviews / surveys / experiments 是学术英语最核心的固定搭配，意为“组织并开展（调查/实验）”。",
            ),
            _root_mcq_entry(
                "duct", 4, "discriminate", "sibling_contrast",
                "同根形容词与名词辨析（productive vs production vs product）",
                "句子 'Shorter agenda items made Friday laboratory meetings far more ____ than before.' 应填入哪个派生词？",
                "productive",
                [
                    ("production", "production 是不可数抽象名词“生产、产量”，不能受副词比较级 far more 修饰作宾语补足语。", "core:grammar_g01"),
                    ("product", "product 是可数名词“具体产品”，make meetings far more... 需要形容词描述会议成效。", "core:grammar_g01"),
                    ("reduction", "reduction 是名词“减少”，既违反形容词补语词性要求，又偏离议程精简提升效率的语境。", "core:grammar_g01"),
                ],
                "make + 宾语 + 形容词补语结构中，productive 表“富有成效的、高产出的”，精准描述高效会议。",
            ),
            _root_gap_entry(
                "duct", 5, "transform",
                "动词变名词拼写变形（reduce -> reduction）",
                "Upgrading loft insulation achieved a noticeable ____ in household heating demand. (derive from: reduce)",
                [["reduction"]],
                "不定冠词 a 与形容词 noticeable 后接介词 in，槽位锁定单数名词；-duce 结尾动词去 e 转 -duction -> reduction。",
            ),
            _root_gap_entry(
                "duct", 6, "transfer",
                "动词变抽象名词变形（produce -> production）",
                "Offshore wind farms expanded clean electricity ____ across northern coastal regions. (derive from: produce)",
                [["production"]],
                "修饰语 clean electricity 后作及物动词 expanded 的核心宾语，表“电力的生产/发电量”填不可数名词 production。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 duct / duc = 引导、带领（-duce 动词与 -duction 名词转换）",
            "coreFormula": "con-(聚拢)->conduct 开展 | pro-(向前)->produce/productive 生产/高产的 | re-(往回)->reduce/reduction 减少 | intro-(向内)->introduction 引入 | de-(向下)->deduct 扣除",
            "pitfallSummaryZh": "开展调查实验固定用 conduct surveys/experiments；-duce 动词变名词一律转 -duction（reduce -> reduction，introduce -> introduction）。",
            "variants": [
                make_variant(
                    "root_duct_v1",
                    "阅读题干出现 'following the introduction of congestion charges'，其中 introduction 最准确的含义是？",
                    "拥堵收费政策在城市中的正式引入与实施",
                    [
                        ("市政部门对拥堵收费标准的彻底取消与废止", "把 intro-（向内引入实施）误读成了反义的取消废除。", "synonym_paraphrase"),
                        ("学术著作开篇处由作者撰写的简短个人自序", "虽然在书籍语境可指导言，但接 of congestion charges（政策措施）专指新制度推行。", "synonym_paraphrase"),
                        ("从违规司机账户中直接划扣滞纳金的财务操作", "财务“划扣款项”对应同根词 deduction（de- 向下扣减），并非 introduction。", "synonym_paraphrase"),
                    ],
                    "the introduction of + 政策/技术/法规，在雅思阅读与写作中恒表“……的引入、推行与落地”。",
                    example_sentence="The introduction of congestion charges reduced central London traffic.",
                    example_zh="拥堵费的推行使伦敦市中心的车流量有所下降。",
                ),
                make_variant(
                    "root_duct_v2",
                    "句子 'Clinical teams ____ a five-year trial and observed a sharp ____ in infection rates.' 依次应选？",
                    "conducted / reduction",
                    [
                        ("deducted / production", "deducted 意为扣款不能搭配临床试验，且感染率大幅“上升产量（production）”违背医学改进逻辑。", "synonym_paraphrase"),
                        ("reduced / introduction", "reduced a trial（缩减试验）搭配失当，且 a sharp introduction in infection rates 介词与语义皆不通。", "synonym_paraphrase"),
                        ("productive / reduce", "第一空缺过去式谓语动词不能填形容词 productive，第二空冠词形容词后缺名词不能填动词原形 reduce。", "core:grammar_g01"),
                    ],
                    "conduct a trial 固定表“开展一项试验”；a sharp reduction in... 固定表“……的大幅降低/减少”。",
                    example_sentence="Clinical teams conducted a five-year trial and observed a sharp reduction in infection rates.",
                    example_zh="临床团队开展了一项为期五年的试验，观察到感染率大幅下降。",
                ),
                make_variant(
                    "root_duct_v3",
                    "区分 product、production 与 productive：'Flexible hours made the design studio more ____ without delaying annual ____.' 选？",
                    "productive / production",
                    [
                        ("production / productive", "把形容词宾语补足语（more productive）与形容词 annual 后的名词槽位（production）彻底填反。", "core:grammar_g01"),
                        ("product / reduction", "more 后不能接单数可数名词 product 作形容词补语，且 without delaying 与 reduction 逻辑不搭。", "core:grammar_g01"),
                        ("deductive / introduction", "弹性工作制使工作室“更有成效（productive）”，而非逻辑学上的“演绎推理的（deductive）”。", "synonym_paraphrase"),
                    ],
                    "make + 宾语 + more productive（使工作室更富有成效）；annual production 表“年度总产量/产出”。",
                    example_sentence="Flexible hours made the design studio more productive without delaying annual production.",
                    example_zh="弹性工时让设计工作室效率更高，同时没有延误年度产出。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [03] port (搬运、携带)
    # -------------------------------------------------------------------------
    "port": {
        "affixMatrixNoteZh": "拉丁词根 port（搬运、携带）：配前缀 trans-（跨地搬运 -> transport / transportation 交通运输）、im-（向内运入 -> import 进口）、ex-（向外运出 -> export 出口）、sub-（在底下托举承载 -> support 支持 / supportive 支持的）、re-（把消息带回 -> report 汇报）；加后缀 -able 成 portable（便携式的），复合词根 folio（纸页）成 portfolio（作品集/投资组合）。",
        "tieredDrills": [
            _root_mcq_entry(
                "port", 1, "locate", "morpheme_logic",
                "复合词根构词推理（port + folio -> portfolio）",
                "已知 port 表“携带”，folio 表“纸张书页”，申请建筑学院时提交的 'an architectural design portfolio' 指什么？",
                "汇集代表性图纸与方案的便携设计作品集",
                [
                    ("建筑工地用于吊装钢梁的大型港口起重设备", "受港湾名词 port 干扰产生望文生义，portfolio 的 port 源自“随身携带纸页的文件夹”。", "synonym_paraphrase"),
                    ("海关针对进口木材签发的跨境检疫通关许可", "跨境商品输入对应 im- + port（import），与个人代表作档案袋无关。", "synonym_paraphrase"),
                    ("市政交通局发布的年度轨道客流统计调查报告", "把情况带回汇报对应 re- + port（report），并非申请者个人设计作品集。", "synonym_paraphrase"),
                ],
                "port（携带）+ folio（纸页）最初指随身携带画稿的折页夹，现代英语引申为“个人代表作品集”或金融“投资组合”。",
            ),
            _root_mcq_entry(
                "port", 2, "locate", "morpheme_logic",
                "前缀空间方向对比（im- + port vs ex- + port vs sub- + port）",
                "前缀 sub-（同化为 sup-）表“在下方承托”，句子 'Core sediment samples support the glacial flood hypothesis.' 中 support 的构词逻辑是？",
                "在下方提供坚实承托，即用证据支撑科学假说",
                [
                    ("将大宗农产品从本国港口向外运往海外市场", "向外运出货物对应前缀 ex-（export），而非在底部托举支撑的 sub-/sup-。", "synonym_paraphrase"),
                    ("将紧缺工业原材料从海外运入本国加工园区", "向内运入商品对应前缀 im-（import），与沉积物样本印证假说无关。", "synonym_paraphrase"),
                    ("把实验室笨重仪器改装成可随身手提的轻便设备", "可随身携带的属性由形容词后缀 -able 派生（portable），并非动词 support。", "core:grammar_g01"),
                ],
                "sup-（在底下）+ port（承载托起）= 从底部托住使其不倒，学术写作高频用于“数据/证据支持某种理论假说”。",
            ),
            _root_mcq_entry(
                "port", 3, "discriminate", "sibling_contrast",
                "同根进出口方向与搭配辨析（import vs export vs transport）",
                "句子 'Strict biosecurity checks regulate the ____ of untreated logs from overseas forests into local ports.' 应选？",
                "import",
                [
                    ("export", "后文线索 from overseas...into local ports 明确指示“由海外运入本地”，与向外出口（export）方向相反。", "synonym_paraphrase"),
                    ("portable", "定冠词 the 与介词 of 之间必须填入名词，不能填形容词 portable（便携式的）。", "core:grammar_g01"),
                    ("supportive", "supportive 是形容词“给予支持鼓励的”，既不符合名词槽位也与木材跨境检疫无关。", "core:grammar_g01"),
                ],
                "from overseas...into local ports（从海外进入本地港口）锁死空间向内方向 im- -> the import of untreated logs。",
            ),
            _root_mcq_entry(
                "port", 4, "discriminate", "sibling_contrast",
                "同根形容词辨析（portable vs supportive）",
                "句子 'Field geologists rely on ____ water-testing kits while working in remote mountain valleys.' 应选哪个同根词？",
                "portable",
                [
                    ("supportive", "supportive 专指人或环境“给予情感鼓励与支持的”，不能描述野外水质检测箱便于携带。", "synonym_paraphrase"),
                    ("portfolio", "portfolio 是名词“作品集/投资组合”，不能作形容词前置修饰 water-testing kits。", "core:grammar_g01"),
                    ("transportation", "transportation 表宏观“交通运输体系”，此处强调检测工具小巧可随身手提（portable）。", "synonym_paraphrase"),
                ],
                "port（携带）+ -able（能……的）= portable（便携式的、轻便易携的），契合偏远山谷野外考察场景。",
            ),
            _root_gap_entry(
                "port", 5, "transform",
                "动词转形容词派生（support -> supportive）",
                "Apprentices progressed rapidly thanks to a highly ____ mentor team in the workshop. (derive from: support)",
                [["supportive"]],
                "不定冠词 a、程度副词 highly 与名词短语 mentor team 之间锁定形容词后缀 -ive -> supportive（给予支持和鼓励的）。",
            ),
            _root_gap_entry(
                "port", 6, "transfer",
                "语境同根名词拼写产出（作品集/投资组合 portfolio）",
                "Every graphic design applicant must upload a digital ____ showcasing six original projects. (root: port)",
                [["portfolio"]],
                "展示六项原创设计作品的“电子作品集”，搭配 a digital ____ 填入同根复合名词 portfolio。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 port = 搬运、携带（进出口方向与复合词 portfolio）",
            "coreFormula": "im-(入)->import 进口 | ex-(出)->export 出口 | trans-(跨)->transport 运输 | sub-(下托)->support/supportive 支持 | port+folio->portfolio 作品集",
            "pitfallSummaryZh": "看准介词线索 into（选 import）与 abroad/overseas markets（选 export）；形容人热心扶持用 supportive，形容设备轻便用 portable。",
            "variants": [
                make_variant(
                    "root_port_v1",
                    "句子 'Island nations ____ fresh tropical fruit abroad while relying on the ____ of heavy machinery.' 依次应填？",
                    "export / import",
                    [
                        ("import / export", "abroad 提示把本国热带水果“向外出口（export）”，而重型机械需“从外进口（import）”，方向颠倒。", "synonym_paraphrase"),
                        ("support / report", "支撑（support）与汇报（report）均不表达国际贸易中货物的跨境进出流向。", "synonym_paraphrase"),
                        ("portable / transport", "第一空主语 nations 后缺限定谓语动词，不能填形容词 portable。", "core:grammar_g01"),
                    ],
                    "export...abroad 表向海外出口本国特产；rely on the import of... 表依赖重型机械进口。",
                    example_sentence="Island nations export fresh tropical fruit abroad while relying on the import of heavy machinery.",
                    example_zh="岛国向海外出口新鲜热带水果，同时依赖重型机械的进口。",
                ),
                make_variant(
                    "root_port_v2",
                    "区分 portable 与 supportive：'____ air monitors gained popularity thanks to ____ municipal funding.' 应选？",
                    "Portable / supportive",
                    [
                        ("Supportive / portable", "空气监测仪具有“便携式（portable）”物理属性，市政资金具有“扶持性（supportive）”功能，二者不可互换。", "synonym_paraphrase"),
                        ("Portfolio / transportation", "两处均需前置形容词修饰名词短语，portfolio 与 transportation 皆为名词。", "core:grammar_g01"),
                        ("Exported / imported", "本市扶持资金推动普及便携式空气监测仪，无需套用进出口贸易词汇强行拼凑。", "synonym_paraphrase"),
                    ],
                    "Portable air monitors 指“便携式空气监测仪”，supportive municipal funding 指“扶持性的市政资助”。",
                    example_sentence="Portable air monitors gained popularity thanks to supportive municipal funding.",
                    example_zh="得益于市政扶持资金，便携式空气监测仪得到了普及。",
                ),
                make_variant(
                    "root_port_v3",
                    "阅读财经报道出现 'diversify an energy investment portfolio'，其中 portfolio 的准确含义是？",
                    "包含多种能源资产项目的投资组合",
                    [
                        ("用于海上钻井平台的便携式手提工具箱", "混淆了 portable kit（便携工具箱）与金融投资领域的 portfolio（资产组合）。", "synonym_paraphrase"),
                        ("能源部按季度向议会提交的书面工作汇报", "书面汇报对应同根词 report，并非包含多元资产配置的 portfolio。", "synonym_paraphrase"),
                        ("跨国港口集装箱码头的年度货物吞吐总量", "货物运输吞吐对应 transport volume，不能用“纸页档案夹”词源的 portfolio。", "synonym_paraphrase"),
                    ],
                    "portfolio 除指艺术设计“作品集”外，在经济与商业阅读中高频表示“（股票、基金或能源项目的）投资组合”。",
                    example_sentence="Pension funds sought to diversify their clean energy investment portfolio.",
                    example_zh="养老基金力求使其清洁能源投资组合多元化。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [04] struct (建造、搭建)
    # -------------------------------------------------------------------------
    "struct": {
        "affixMatrixNoteZh": "拉丁词根 struct（建造、搭建）：加 -ure/-ural 成 structure（结构）/ structural（结构上的）；配前缀 con-（共同搭建 -> construct 建造 / construction 施工）、re-con-（重新搭建 -> reconstruct 重建复原）、de-（向下拆毁 -> destruction 破坏 / destructive 破坏性的）、in-（在心智内搭建知识 -> instruction 指导教学 / instructor 导师）、infra-（在社会底层之下搭建 -> infrastructure 基础设施）。",
        "tieredDrills": [
            _root_mcq_entry(
                "struct", 1, "locate", "morpheme_logic",
                "前缀空间层级拆解（infra- + struct + -ure）",
                "拉丁前缀 infra- 表“在下方、底层”，高频写作大词 'urban infrastructure' 的构词本义与指代对象是？",
                "支撑城市正常运转的底层供水电网与交通基础设施",
                [
                    ("市中心地标摩天大楼顶部的玻璃观景穹顶", "“在上方高层”对应前缀 super-（superstructure 上层建筑），而 infra- 明确指向地基底层。", "synonym_paraphrase"),
                    ("大学实验室里指导新生操作仪器的专业讲师", "“在头脑内部搭建知识框架的导师”对应 in- + struct + -or（instructor）。", "synonym_paraphrase"),
                    ("台风过境后对沿海木质码头造成的毁灭性破坏", "“向下推倒拆毁”对应前缀 de-（destruction），与支撑社会运行的底层设施相反。", "synonym_paraphrase"),
                ],
                "infra-（在底层之下）+ struct（建造）+ -ure = 埋在社会运行最底层的骨架工程，即交通、水电、通信等“基础设施”。",
            ),
            _root_mcq_entry(
                "struct", 2, "locate", "morpheme_logic",
                "心智隐喻前缀推导（in- + struct + -ion）",
                "为什么与“建造（struct）”同根的 instruction 会表示“教学指导、操作说明”？",
                "前缀 in- 表“向内”，在学习者头脑内部一步步搭建知识与操作框架",
                [
                    ("前缀 in- 表“否定不建”，指禁止施工人员进入危险拆除现场的禁令", "此处 in- 是空间向内前缀而非否定前缀，“不具建设性的”应写 unconstructive。", "synonym_paraphrase"),
                    ("指考古队利用散落石块把倒塌神庙按原貌重新拼装复原的工程", "“按原貌重新搭建复原”必须叠加前缀 re- + con-（reconstruction）。", "synonym_paraphrase"),
                    ("指地质断层移动对桥梁承重柱内部造成的隐蔽结构性裂缝", "物理“结构性损伤”应使用形容词派生词 structural damage，而非 instruction。", "synonym_paraphrase"),
                ],
                "in-（进入心智内部）+ struct（搭建体系）+ -ion = 把零散步骤在他人脑中搭建成型，即“教学、指导、用法说明”。",
            ),
            _root_mcq_entry(
                "struct", 3, "discriminate", "sibling_contrast",
                "同根正反方向辨析（reconstruct vs construct vs destruction vs instruction）",
                "句子 'Using laser scans, archaeologists hope to ____ the shattered Roman archway from original stone fragments.' 应选？",
                "reconstruct",
                [
                    ("destruction", "不定式符号 to 后需接动词原形，且考古学家用碎石残片是“复原重建”而非“毁灭（名词 destruction）”。", "core:grammar_g01"),
                    ("instruct", "instruct 意为“指导、吩咐某人”，不能接被震碎的古罗马石拱门作复原对象。", "synonym_paraphrase"),
                    ("structural", "structural 是形容词“结构上的”，无法跟在 hope to 之后充当及物动词。", "core:grammar_g01"),
                ],
                "shattered（破碎的）与 original stone fragments（原始石块残片）锁定“重新搭建复原” -> re- + con- + struct = reconstruct。",
            ),
            _root_mcq_entry(
                "struct", 4, "discriminate", "sibling_contrast",
                "同根形容词辨析（structural vs destructive vs constructive）",
                "句子 'Engineers closed the viaduct after ultrasonic sensors detected minor ____ cracks inside two concrete pillars.' 应选？",
                "structural",
                [
                    ("destructive", "destructive 指外力“具有毁灭破坏性的（如 destructive storms）”，桥墩内部出现的是“结构性裂缝（structural cracks）”。", "synonym_paraphrase"),
                    ("infrastructure", "infrastructure 是不可数名词“基础设施”，此处修饰 cracks 需要专门派生形容词 structural。", "core:grammar_g01"),
                    ("instructor", "instructor 是指人名词“教练、导师”，无法修饰混凝土桥墩裂缝。", "core:grammar_g01"),
                ],
                "structural cracks / structural damage 是工程与建筑阅读固定词伙，指“承重结构层面的裂缝或损伤”。",
            ),
            _root_gap_entry(
                "struct", 5, "transform",
                "名词转动词反向或正向派生（destruct/destroy -> destructive 形容词）",
                "Bottom trawling nets have a highly ____ impact on fragile deep-sea coral reefs. (derive from: destruction)",
                [["destructive"]],
                "不定冠词 a、程度副词 highly 与名词 impact 之间锁定形容词槽位 -> destructive（破坏性的、毁灭性的）。",
            ),
            _root_gap_entry(
                "struct", 6, "transfer",
                "学术写作高频不可数名词产出（基础设施 infrastructure）",
                "Sustained public investment in rail and broadband ____ boosts regional productivity. (root: struct)",
                [["infrastructure"]],
                "rail and broadband（铁路与宽带网络）并列指向底层公共工程，填入不可数同根名词 infrastructure（切勿加复数 -s！）。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 struct = 建造、搭建（施工·复原·破坏·教学·底层基建）",
            "coreFormula": "con-->construct 建造 | re+con-->reconstruct 重建复原 | de-->destruction/destructive 破坏 | in-->instruction 指导 | infra-->infrastructure 基础设施(不可数)",
            "pitfallSummaryZh": "infrastructure 在学术写作中通常作不可数集合名词（不加 s）；区分物体内部的 structural damage（结构损伤）与外力的 destructive storm（破坏性风暴）。",
            "variants": [
                make_variant(
                    "root_struct_v1",
                    "雅思写作高频词 infrastructure 在句法使用上最需警惕哪项铁律？",
                    "它源自 infra-（底层）+ struct，通常作不可数集合名词统称水电交通基建",
                    [
                        ("它是单数可数名词，表达多项城市基建时必须加复数词尾写作 infrastructures", "英语学术写作中 infrastructure 绝大多数语境作不可数集合名词，泛指基建时严禁乱加 -s。", "plural_omission"),
                        ("它专指高层摩天大楼的顶部装饰结构，不能涵盖地下排水与通信管网", "infra- 恰恰表示“在底层下方”，地下管网、电网与铁路正是其最核心的指代范围。", "synonym_paraphrase"),
                        ("它是及物动词，可直接置于情态动词 must 之后带宾语表达施工建设", "-ure 是典型名词后缀，表达动词“建造施工”必须使用同根动词 construct。", "core:grammar_g01"),
                    ],
                    "infra-（底层）+ struct（搭建）+ -ure -> infrastructure，像 equipment / information 一样在通用语境作不可数名词。",
                    example_sentence="Modernising ageing water infrastructure prevents costly urban leaks.",
                    example_zh="对老旧供水基础设施进行现代化改造可防止代价高昂的城市漏水。",
                ),
                make_variant(
                    "root_struct_v2",
                    "句子 'Clear laboratory ____ prevented novices from causing ____ chemical spills.' 依次应填哪组同根词？",
                    "instruction / destructive",
                    [
                        ("destruction / structural", "“清晰的实验室破坏”语义荒谬，且化学泄漏本身是外在破坏性事故而非结构部位。", "synonym_paraphrase"),
                        ("instructor / destruction", "Clear laboratory instructor 缺少冠词且导师不能直接作“清晰的操作说明”，第二空修饰 spills 需形容词。", "core:grammar_g01"),
                        ("construction / reconstruct", "实验室新生需要的是“操作指导（instruction）”而非建筑施工，且第二空不能填动词原形。", "core:grammar_g01"),
                    ],
                    "clear laboratory instruction 表“清晰的实验室指导说明”；destructive chemical spills 表“具有破坏性的化学品泄漏”。",
                    example_sentence="Clear laboratory instruction prevented novices from causing destructive chemical spills.",
                    example_zh="清晰的实验室操作指导防止了新手引发具破坏性的化学品泄漏。",
                ),
                make_variant(
                    "root_struct_v3",
                    "历史学家利用航拍照片“复原被毁古城的原始布局”，'____ the original layout of the ruined citadel' 应选？",
                    "reconstruct",
                    [
                        ("destruction", "不定式或祈使句槽位需要及物动词原形而非抽象名词 destruction，且考古目标是复原而非摧毁遗址。", "core:grammar_g01"),
                        ("instruct", "instruct 意为“教授、指示某人”，无法接古城布局（layout）表达还原重现。", "synonym_paraphrase"),
                        ("structural", "句子祈使或不定式槽位需要及物动词原形，不能填形容词 structural。", "core:grammar_g01"),
                    ],
                    "re-（重新）+ con-（共同）+ struct（搭建）= reconstruct（重建、根据史料复原再现）。",
                    example_sentence="Historians used aerial photographs to reconstruct the original layout of the ruined citadel.",
                    example_zh="历史学家利用航拍照片复原了这座废弃古城堡的原始布局。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [05] tract (拉、拖、吸引)
    # -------------------------------------------------------------------------
    "tract": {
        "affixMatrixNoteZh": "拉丁词根 tract（拉、拖、抽引）：配前缀 ad-/at-（向跟前拉 -> attract 吸引 / attraction / attractive）、con-（往一起拉紧 -> contract 合同·收缩 / contraction 收缩）、ex-（向外拔出 -> extract 提取开采 / extraction）、dis-（向旁拉走视线 -> distract 使分心 / distraction 干扰）、ab-/abs-（从具体实物中抽离出来 -> abstract 抽象的·摘要）。",
        "tieredDrills": [
            _root_mcq_entry(
                "tract", 1, "locate", "morpheme_logic",
                "前缀语义隐喻拆解（abs- + tract -> abstract）",
                "前缀 ab-/abs- 表“离开、脱离”，为什么词根为“拉、抽（tract）”的 abstract 既表“抽象的”又表“论文摘要”？",
                "把核心本质从具体琐碎的细节或全文中“抽离提炼出来”",
                [
                    ("把买卖双方的权利义务“拉到一起绑紧”形成具有法律约束力的契约", "“把双方拉到一起缔约或使物体向内收缩”对应前缀 con-（contract），而非 abs-。", "synonym_paraphrase"),
                    ("用闪亮色彩或优惠票价把公众目光“拉向自己身边”产生吸引力", "“向自己方向拉拢吸引”对应同化前缀 at-（attract），不含脱离具体事物之义。", "synonym_paraphrase"),
                    ("把原本集中的注意力“向四面八方扯散”导致工作学习分心走神", "“向四处拉扯分散注意力”对应前缀 dis-（distract），与提炼抽象概念相反。", "synonym_paraphrase"),
                ],
                "abs-（脱离具体表象）+ tract（抽拉出来）-> 抽离具体实物只留概念即“抽象的”，从长论文抽出精华即“摘要”。",
            ),
            _root_mcq_entry(
                "tract", 2, "locate", "morpheme_logic",
                "一词多义词源贯通（con- + tract -> contract / contraction）",
                "前缀 con- 表“共同、向内聚拢”，医学与经济语境中 'muscle contraction' 与 'economic contraction' 的共同核心义是？",
                "向内拉紧聚拢，即肌肉的物理收缩与宏观经济规模的萎缩",
                [
                    ("从深层矿石或古老骨骼样本中向外提取纯净化学成分的过程", "“向外拔出、提炼开采”对应前缀 ex-（extraction），方向与向内收缩截然相反。", "synonym_paraphrase"),
                    ("旅游景区凭借古罗马浴场遗迹对海外游客产生的巨大吸引力", "“向跟前吸引游客”对应前缀 at-（attraction），并非向内紧缩。", "synonym_paraphrase"),
                    ("开放式办公室内嘈杂电话铃声对程序员造成的注意力干扰", "“把思绪往旁处拉走”对应前缀 dis-（distraction），与体积规模收缩无关。", "synonym_paraphrase"),
                ],
                "con-（往一块拉紧）+ tract（拉）+ -ion -> 空间或规模向内缩紧，既指生理“肌肉收缩”也指经济周期“萎缩紧缩”。",
            ),
            _root_mcq_entry(
                "tract", 3, "discriminate", "sibling_contrast",
                "同根动词精准辨析（extract vs attract vs distract vs contract）",
                "句子 'Palaeontologists managed to ____ intact protein sequences from fossilised ivory.' 应选哪个同根动词？",
                "extract",
                [
                    ("distract", "distract 意为“分散某人的注意力”，常搭配 distract sb from sth，不能接从象牙化石中提取蛋白质。", "synonym_paraphrase"),
                    ("attract", "attract 意为“吸引目光或昆虫”，搭配 from fossilised ivory（从化石中向外抽出）空间方向不合。", "synonym_paraphrase"),
                    ("abstract", "现代学术英语中“从具体样本中化学提取物质”固定用 extract...from，abstract 作形容词或摘要名词为主。", "synonym_paraphrase"),
                ],
                "ex-（向外）+ tract（抽出）= extract，搭配介词 from 专指“从矿石、植物或化石样本中提取/提炼”。",
            ),
            _root_mcq_entry(
                "tract", 4, "discriminate", "sibling_contrast",
                "同根干扰与吸引辨析（distract vs attract vs contraction）",
                "句子 'Dashboard notifications can dangerously ____ drivers from watching pedestrian crossings.' 应选？",
                "distract",
                [
                    ("attract", "attract sb to sth 表“把某人吸引向某目标”，而 ____ sb from doing sth（使分心偏离路况）必须用 distract。", "core:verb_valency"),
                    ("distraction", "情态动词 can 与副词 dangerously 后必须接动词原形，不能填抽象名词 distraction。", "core:grammar_g01"),
                    ("contract", "contract 作动词指“签约、收缩或感染疾病”，不构成 ____ drivers from watching 的分心结构。", "synonym_paraphrase"),
                ],
                "dis-（向旁扯开）+ tract（拉）= distract，固定句型 distract sb from (doing) sth 表“使某人分心而忽略某事”。",
            ),
            _root_gap_entry(
                "tract", 5, "transform",
                "动词转名词派生（distract -> distraction）",
                "Switching phones to silent mode eliminates a major ____ during intensive revision sessions. (derive from: distract)",
                [["distraction"]],
                "不定冠词 a 与形容词 major 后锁定单数可数名词 -> distraction（令人分心的事物、干扰源）。",
            ),
            _root_gap_entry(
                "tract", 6, "transfer",
                "动词转不可数工程名词派生（extract -> extraction）",
                "Strict groundwater rules limit excessive mineral ____ beneath fragile karst valleys. (derive from: extract)",
                [["extraction"]],
                "形容词 excessive 与名词定语 mineral 后作及物动词 limit 的宾语，填抽象名词 extraction（开采、提取）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 tract = 拉、拖、抽引（吸引·收缩签约·提取·分心·抽象）",
            "coreFormula": "at-(向近处)->attract 吸引 | con-(向内聚)->contract 合同/收缩 | ex-(向外拔)->extract 提取 | dis-(向旁扯)->distract 分心 | abs-(抽离)->abstract 抽象/摘要",
            "pitfallSummaryZh": "注意介词信号：extract A from B（从 B 中提取 A），distract sb from sth（使某人分心偏离某事），attract sb to sth（把某人吸引向某物）。",
            "variants": [
                make_variant(
                    "root_tract_v1",
                    "句子 'Mobile alerts ____ students from deep reading, whereas clear diagrams make ____ theories easier to grasp.' 应选？",
                    "distract / abstract",
                    [
                        ("attract / distraction", "attract 不接 students from deep reading 表分心干扰，且名词 distraction 不能修饰 theories 作“抽象理论”。", "core:verb_valency"),
                        ("extract / attractive", "手机弹窗不是把学生“提炼萃取（extract）”出来，且图表是为了讲清难懂的“抽象理论（abstract theories）”。", "synonym_paraphrase"),
                        ("contract / extracted", "contract students from... 搭配完全错误，与阅读走神和抽象理论语境无关。", "synonym_paraphrase"),
                    ],
                    "distract sb from... 表“使某人分心而无法专注阅读”；abstract theories 表“抽象难懂的理论”。",
                    example_sentence="Mobile alerts distract students from deep reading, whereas clear diagrams make abstract theories easier to grasp.",
                    example_zh="手机提醒会分散学生深度阅读的注意力，而清晰的图表能让抽象理论更易理解。",
                ),
                make_variant(
                    "root_tract_v2",
                    "阅读科技段落出现 'sustainable lithium extraction and battery recycling contracts'，两处 tract 同根词分别指？",
                    "锂矿资源的提取开采 与 电池回收商业合同",
                    [
                        ("锂原子的物理体积收缩 与 电池回收景点的旅游吸引力", "混淆了 extraction（ex- 向外提取开采）与 contraction（con- 收缩），以及 contract 与 attraction。", "synonym_paraphrase"),
                        ("锂电池研究论文的开篇摘要 与 回收工厂的噪音分心干扰", "论文摘要是 abstract，分心干扰是 distraction，与 extraction 和 contracts 词形明显不同。", "synonym_paraphrase"),
                        ("对锂矿投资者的宣传吸引 与 电池金属外壳的冷却缩水", "宣传吸引为 attraction；此处 contracts 为复数可数名词，搭配商业回收指“合同契约”。", "synonym_paraphrase"),
                    ],
                    "lithium extraction 指“锂的提取/开采”；recycling contracts 指“回收合约/合同”。",
                    example_sentence="New laws govern sustainable lithium extraction and battery recycling contracts.",
                    example_zh="新法规规范了可持续的锂资源开采以及电池回收合同。",
                ),
                make_variant(
                    "root_tract_v3",
                    "表达“票价下调使城际铁路成为更具吸引力的出行选择”，'Lower fares make intercity rail a more ____ option' 选？",
                    "attractive",
                    [
                        ("attraction", "不定冠词 a、比较级副词 more 与名词 option 之间必须填形容词，不能填抽象名词 attraction。", "core:grammar_g01"),
                        ("abstract", "abstract 意为“抽象的”，降低票价是让铁路出行“更有吸引力（attractive）”而非更抽象。", "synonym_paraphrase"),
                        ("distracted", "distracted 形容人“注意力分散的、心烦意乱的”，不能修饰交通出行方案 option。", "synonym_paraphrase"),
                    ],
                    "a more attractive option（更具吸引力的选择）由动词 attract 加形容词后缀 -ive 派生而成。",
                    example_sentence="Lower fares make intercity rail a more attractive option for commuters.",
                    example_zh="票价下调使城际铁路成为对通勤者更具吸引力的选择。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [06] rupt (打破、破裂)
    # -------------------------------------------------------------------------
    "rupt": {
        "affixMatrixNoteZh": "拉丁词根 rupt（打破、断裂）：配前缀 inter-（在中间打断 -> interrupt / interruption 中断打断）、dis-（向四处震碎打乱 -> disrupt / disruption 扰乱颠覆）、cor-（彻底败坏破裂 -> corrupt / corruption 腐败贪污）、e-（向外爆裂冲出 -> erupt / eruption 火山或冲突喷发）、ab-（陡然折断 -> abrupt 突然唐突的）；复合词 bank + rupt（钱庄柜台被砸碎 -> bankrupt 破产的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "rupt", 1, "locate", "morpheme_logic",
                "历史词源构词拆解（bank + rupt -> bankrupt）",
                "文艺复兴时期意大利钱庄商人若无力偿债，债主会当众砸碎其交易长凳（banca）。由此演变的 bankrupt 核心词义是？",
                "资金链彻底断裂、无力偿还债务的破产状态",
                [
                    ("火山岩浆冲破地壳向外剧烈喷发的地质现象", "“向外猛烈爆裂喷出”对应前缀 e-（erupt / eruption），不含商业长凳 bank 词素。", "synonym_paraphrase"),
                    ("公职人员滥用职权收受贿赂的道德与财务腐败", "“彻底变质败坏”对应强化前缀 cor-（corrupt / corruption），并非资金链断裂破产。", "synonym_paraphrase"),
                    ("在他人发言中途突然插话打断谈话的不礼貌行为", "“在进程中间插入打断”对应前缀 inter-（interrupt），与债务违约破产无关。", "synonym_paraphrase"),
                ],
                "bank（钱庄柜台长凳）+ rupt（打破断裂）= 交易台被砸断无法营业，即“破产的、无力偿债的”。",
            ),
            _root_mcq_entry(
                "rupt", 2, "locate", "morpheme_logic",
                "前缀空间方向拆解（e- + rupt vs ab- + rupt）",
                "前缀 e-（ex-）表“向外冲出”，ab- 表“陡然断开”，句子 'An abrupt drop in pressure preceded the volcanic eruption.' 中两词分别指？",
                "陡然突如其来的（气压骤降） 与 火山向外喷发",
                [
                    ("长期缓慢持续的（气压微降） 与 火山内部的腐败侵蚀", "abrupt 恰恰强调毫无预兆的“突然陡峭断裂”，且火山喷发（eruption）绝非腐败（corruption）。", "synonym_paraphrase"),
                    ("被人为中途暂停的（气压记录） 与 航线秩序的轻微扰乱", "中途暂停是 interruption，秩序扰乱是 disruption，均混淆了 ab- 与 e- 的前缀意象。", "synonym_paraphrase"),
                    ("导致航空公司破产的（气压变化） 与 熔岩通道的彻底堵塞", "破产为 bankrupt；e- + rupt 表熔岩冲破岩层“向外爆发”而非向内堵塞。", "synonym_paraphrase"),
                ],
                "ab-（断开连续过渡）+ rupt = abrupt（突然的、陡峭意外的）；e-（向外爆出）+ rupt + -ion = eruption（喷发）。",
            ),
            _root_mcq_entry(
                "rupt", 3, "discriminate", "sibling_contrast",
                "同根高频近义辨析（disrupt vs interrupt vs erupt vs corrupt）",
                "句子 'Supply-chain bottlenecks can severely ____ global semiconductor manufacturing for months.' 强调“打乱整个系统正常运转秩序”应选？",
                "disrupt",
                [
                    ("erupt", "erupt 是不及物动词“（火山、怒火或冲突）爆发”，后面不能直接带宾语 global manufacturing。", "core:verb_valency"),
                    ("abrupt", "abrupt 是形容词“突然的”，情态动词 can 与副词 severely 之后必须接动词原形。", "core:grammar_g01"),
                    ("corrupt", "corrupt 指“腐蚀贿赂某人或损坏计算机数据文件”，不用于供应链瓶颈打乱制造业生产秩序。", "synonym_paraphrase"),
                ],
                "dis-（向四面八方打散）+ rupt -> disrupt 侧重“彻底扰乱、打乱庞大体系或行业的运转秩序”（比短暂打断说话的 interrupt 程度更深、范围更广）。",
            ),
            _root_mcq_entry(
                "rupt", 4, "discriminate", "sibling_contrast",
                "同根名词语境辨析（corruption vs disruption vs eruption vs interruption）",
                "句子 'Independent financial audits remain essential for exposing municipal ____ and bribery.' 应选哪个同根名词？",
                "corruption",
                [
                    ("eruption", "eruption 指火山喷发或疫情突然爆发，不能与 and bribery（受贿行贿）并列指财务贪腐。", "synonym_paraphrase"),
                    ("interruption", "interruption 指谈话、供电或信号的“暂时中断”，并非审计员揭露的贪污腐败行为。", "synonym_paraphrase"),
                    ("abrupt", "形容词 municipal 后与连词 and bribery 前必须填入抽象名词，不能填形容词 abrupt。", "core:grammar_g01"),
                ],
                "cor-（完全、彻底）+ rupt（败坏破裂）+ -ion = corruption（贪污、腐败、舞弊），与审计（audits）和贿赂（bribery）精准呼应。",
            ),
            _root_gap_entry(
                "rupt", 5, "transform",
                "动词转抽象名词派生（disrupt -> disruption）",
                "Dense freezing fog caused widespread ____ across European rail and ferry terminals. (derive from: disrupt)",
                [["disruption"]],
                "及物动词 caused 与形容词 widespread 后接介词 across，槽位锁定抽象名词 disruption（大面积混乱与运行中断）。",
            ),
            _root_gap_entry(
                "rupt", 6, "transfer",
                "动词转可数/不可数地质名词派生（erupt -> eruption）",
                "Ash clouds from the 2010 Icelandic volcanic ____ grounded commercial flights for six days. (derive from: erupt)",
                [["eruption"]],
                "定冠词 the、年份地名与形容词 volcanic 后作介词 from 的核心宾语，填入单数名词 eruption（火山喷发）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 rupt = 打破、破裂（打断·扰乱·腐败·喷发·突然·破产）",
            "coreFormula": "inter-->interrupt 暂时打断 | dis-->disrupt 扰乱体系 | cor-->corruption 贪腐 | e-->erupt 喷发(不及物) | ab-->abrupt 突然的 | bank+rupt->bankrupt 破产",
            "pitfallSummaryZh": "erupt 是不及物动词（volcanoes erupt，严禁用于被动语态 be erupted！）；打断某人说话/信号暂停用 interrupt，扰乱供应链或生态平衡用 disrupt。",
            "variants": [
                make_variant(
                    "root_rupt_v1",
                    "关于地质与社会报道高频动词 erupt 的语法属性，下列哪句完全正确？",
                    "Submarine volcanoes occasionally erupt along tectonic plate boundaries.",
                    [
                        ("Submarine volcanoes are occasionally erupted along tectonic plate boundaries.", "erupt 是纯粹不及物动词（岩浆自行向外爆裂冲出），绝对不能写成被动语态 are erupted！", "core:passive_voice"),
                        ("Heavy ash clouds erupted commercial aviation schedules across northern Europe.", "把不及物动词 erupt 误当成及物动词带宾语 schedules；“打乱航班时刻表”应当用 disrupted。", "core:verb_valency"),
                        ("Sudden volcanic abruptness was erupted beneath the shallow coastal lagoon.", "既混淆了形容词派生词，又犯了不及物动词 erupt 被动化的语法硬伤。", "core:passive_voice"),
                    ],
                    "e-（向外）+ rupt = erupt（喷发、爆发）是不及物动词，主语直接是火山、间歇泉或冲突本身，无被动语态。",
                    example_sentence="Submarine volcanoes occasionally erupt along tectonic plate boundaries.",
                    example_zh="海底火山偶尔会沿着构造板块边界喷发。",
                ),
                make_variant(
                    "root_rupt_v2",
                    "区分 abrupt、bankrupt 与 corrupt：'An ____ drop in tourism left three debt-laden resorts nearly ____.' 应选？",
                    "abrupt / bankrupt",
                    [
                        ("bankrupt / abrupt", "破产的（bankrupt）不能修饰“旅游客流下降”，且后半句负债累累的度假村面临的是“破产”而非“突然”。", "synonym_paraphrase"),
                        ("corrupt / eruption", "旅游客流骤降是市场突变（abrupt drop）而非贪腐，且系动词性补语 nearly 后需形容词而非名词 eruption。", "core:grammar_g01"),
                        ("interrupted / disruptive", "An interrupted drop 搭配不通，负债累累的企业的财务结局应为濒临破产（nearly bankrupt）。", "synonym_paraphrase"),
                    ],
                    "an abrupt drop in... 表“……的骤然下跌”；leave...nearly bankrupt 表“使……濒临破产”。",
                    example_sentence="An abrupt drop in tourism left three debt-laden resorts nearly bankrupt.",
                    example_zh="旅游业客流的骤然下跌使三家负债累累的度假村濒临破产。",
                ),
                make_variant(
                    "root_rupt_v3",
                    "句子 'Sorry to ____ your presentation, but the storm may cause severe ____ to afternoon trains.' 依次应填？",
                    "interrupt / disruption",
                    [
                        ("disrupt / interruption", "礼貌插话暂停对方演讲用习惯搭配 Sorry to interrupt，而暴风雨对整个下午铁路网造成的是系统性混乱 disruption。", "synonym_paraphrase"),
                        ("erupt / corruption", "erupt 不及物不能接 your presentation，暴风雨也不会导致铁路出现“贪污腐败（corruption）”。", "core:verb_valency"),
                        ("corrupt / eruption", "corrupt your presentation 意为损坏文件或腐蚀演讲，且火车延误不是火山喷发（eruption）。", "synonym_paraphrase"),
                    ],
                    "打断发言用 interrupt；自然灾害造成大面积交通秩序混乱用 cause severe disruption to...。",
                    example_sentence="Sorry to interrupt your presentation, but the storm may cause severe disruption to afternoon trains.",
                    example_zh="抱歉打断您的演示，但这场暴风雨可能会对下午的列车运行造成严重干扰。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [07] ject (投掷、抛出)
    # -------------------------------------------------------------------------
    "ject": {
        "affixMatrixNoteZh": "拉丁词根 ject（投掷、抛出）：配前缀 re-（往回扔掉 -> reject 拒绝驳回 / rejection）、pro-（向前投射 -> project 工程项目·投射 / projection 预测·投影）、in-（向内注入 -> inject 注射投入 / injection）、ob-（迎面扔过去阻拦 -> object 反对·物体 / objection 异议 / objective 客观的·目标）、sub-（扔在权威之下管辖 -> subject 主题·受试者·使服从）。",
        "tieredDrills": [
            _root_mcq_entry(
                "ject", 1, "locate", "morpheme_logic",
                "前缀方向与学术多义拆解（pro- + ject + -ion）",
                "前缀 pro- 表“向前、向未来”，人口统计学报告中 'demographic projections for 2050' 的核心含义是？",
                "基于现有趋势向未来投射推算的人口预测",
                [
                    ("审稿专家将缺乏证据的论文退回拒稿的决定", "“往回扔退拒稿”对应前缀 re-（rejection），与面向 2050 年的未来推算方向相反。", "synonym_paraphrase"),
                    ("听证会上居民代表当场抛出的强烈反对异议", "“迎面抛出异议反对”对应前缀 ob-（objections），并非统计预测模型。", "synonym_paraphrase"),
                    ("财政部向濒临倒闭剧院紧急注入的专项拨款", "“向内打入资金或药剂”对应前缀 in-（injection），不含向未来推演之义。", "synonym_paraphrase"),
                ],
                "pro-（向前方未来）+ ject（投射）+ -ion = 把当前数据曲线向未来延伸投射，学术阅读高频表“预测、推算值”。",
            ),
            _root_mcq_entry(
                "ject", 2, "locate", "morpheme_logic",
                "前缀对抗方向拆解（ob- + ject -> objection vs objective）",
                "前缀 ob- 表“迎面相对”，为什么同带 ob- + ject 的 objection 表“反对异议”，而 objective 作名词却表“既定目标”？",
                "迎面扔过去阻挡对方即“异议”，立在正前方瞄准靶心即“目标”",
                [
                    ("两者均表示被放置在实验台下接受观察的受试样本", "“置于管辖或观察之下”对应前缀 sub-（subject），混淆了 ob- 与 sub- 的空间位置。", "synonym_paraphrase"),
                    ("两者均表示把疫苗药液推入人体皮下组织的医疗操作", "“向身体或系统内部推入”对应前缀 in-（injection），与迎面相对的 ob- 无关。", "synonym_paraphrase"),
                    ("两者均表示把不合格残次品从流水线剔除退回的工序", "“向后退回剔除”对应前缀 re-（rejection），并非立在正前方的靶心目标。", "synonym_paraphrase"),
                ],
                "ob-（朝向正对面）+ ject：把话迎面顶回去就是 objection（反对意见）；摆在正前方要击中的靶子就是 objective（目标）与客观实物。",
            ),
            _root_mcq_entry(
                "ject", 3, "discriminate", "sibling_contrast",
                "同根易混名词辨析（objection vs objective vs projection vs rejection）",
                "句子 'Our primary ____ is cutting harbour emissions by half, and no delegate raised an ____ during the vote.' 依次应选？",
                "objective / objection",
                [
                    ("objection / objective", "前半句“首要目标是减排”需用 objective，后半句 raise an objection 才是固定搭配“提出异议”，两词彻底颠倒。", "synonym_paraphrase"),
                    ("rejection / injection", "首要宗旨不能说成“首要拒绝（rejection）”，投票表决无人反对也不是“提出注射（injection）”。", "synonym_paraphrase"),
                    ("subject / projection", "raise a projection 不表达“在表决中提出反对意见”，必须搭配 raise an objection。", "synonym_paraphrase"),
                ],
                "primary objective 指“首要目标/宗旨”；raise an objection (to...) 是高频固定词伙，意为“对……提出反对异议”。",
            ),
            _root_mcq_entry(
                "ject", 4, "discriminate", "sibling_contrast",
                "同根比喻搭配辨析（injection vs rejection vs projection）",
                "句子 'A timely ____ of public capital rescued the regional railway from bankruptcy.' 表达“资金注入”应选？",
                "injection",
                [
                    ("rejection", "rejection 指“拒绝、驳回”，拒绝公共资本只会加速铁路破产而非挽救危机。", "synonym_paraphrase"),
                    ("objection", "objection 指“反对异议”，后面常接介词 to 而非 of public capital，且语义与挽救破产相悖。", "synonym_paraphrase"),
                    ("projection", "projection 指“预测或投影”，仅靠纸面预测公共资本无法在财务上直接把铁路从破产中救活。", "synonym_paraphrase"),
                ],
                "an injection of capital / funds（一笔资金注入）借用医疗“注射（in- 向内打入）”隐喻向困境机构输血注资。",
            ),
            _root_gap_entry(
                "ject", 5, "transform",
                "动词转抽象名词派生（reject -> rejection）",
                "Initial manuscript ____ by a top journal motivated the authors to refine their statistical model. (derive from: reject)",
                [["rejection"]],
                "形容词 Initial 与名词定语 manuscript 后作主语核心词，由 by a top journal 修饰，填入抽象名词 rejection（拒稿、驳回）。",
            ),
            _root_gap_entry(
                "ject", 6, "transfer",
                "动词转学术预测名词派生（project -> projection）",
                "Actual passenger numbers far exceeded every official ____ published before the tunnel opened. (derive from: project)",
                [["projection"]],
                "限定词 every 与形容词 official 后锁定单数可数名词 -> projection（官方客流预测值）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 ject = 投掷、抛出（驳回·项目与预测·注入·异议与目标）",
            "coreFormula": "re-->reject/rejection 驳回 | pro-->project 项目 / projection 预测 | in-->inject/injection 注入 | ob-->objection 异议 / objective 目标·客观的 | sub-->subject 受试者·主题",
            "pitfallSummaryZh": "严防拼写相近的 objection（反对异议：raise an objection）与 objective（目标/客观的：achieve an objective）；实验“受试对象”在学术论文中常用复数 subjects。",
            "variants": [
                make_variant(
                    "root_ject_v1",
                    "心理学实验论文写 'Sixty healthy adult subjects completed the memory task.'，句中 subjects 的准确含义是？",
                    "参与心理学实验测试的成年受试对象",
                    [
                        ("大学课程表里开设的六十门选修学科", "虽然日常语境可指“学科科目”，但搭配 healthy adult（健康的成年人）完成测试专指“实验受试者”。", "synonym_paraphrase"),
                        ("英语语法分析中位于句首的六十个主语", "语法术语“主语”无法用 healthy adult 修饰，也不可能亲自动手完成记忆测试。", "synonym_paraphrase"),
                        ("评审委员会针对实验方案提出的主观异议", "混淆了实验对象 subjects 与反对异议 objections（以及主观的 subjective）。", "synonym_paraphrase"),
                    ],
                    "sub-（置于实验观察之下）+ ject -> subject，在医学与心理学阅读中极高频指代“实验受试者、研究对象”。",
                    example_sentence="Sixty healthy adult subjects completed the spatial memory task.",
                    example_zh="六十名健康的成年受试者完成了这项空间记忆测试。",
                ),
                make_variant(
                    "root_ject_v2",
                    "区分 projection、rejection 与 injection：'Despite early ____ by cautious banks, a fresh ____ of grant funding matched our growth ____.' 选？",
                    "rejection / injection / projection",
                    [
                        ("projection / rejection / injection", "谨慎银行早期态度应为“拒绝放贷（rejection）”，挽救项目的是拨款“注入（injection）”，与增长“预测（projection）”吻合。", "synonym_paraphrase"),
                        ("objection / projection / rejection", "a fresh projection of grant funding 不能表达实际获得资金输血，且 growth rejection 语义荒谬。", "synonym_paraphrase"),
                        ("injection / objection / objective", "连词 Despite 提示前后转折：若银行早期就“注资（injection）”，与后文靠拨款解围失去转折逻辑。", "synonym_paraphrase"),
                    ],
                    "early rejection by banks（早期遭银行拒贷）、injection of funding（资金注入）、growth projection（增长预测）三词各司其职。",
                    example_sentence="A fresh injection of grant funding helped the laboratory exceed its annual growth projection.",
                    example_zh="一笔新的科研拨款注入帮助该实验室超越了年度增长预测。",
                ),
                make_variant(
                    "root_ject_v3",
                    "句子 'No resident raised any ____ to the park plan, as its main ____ was reducing traffic noise.' 依次应填？",
                    "objection / objective",
                    [
                        ("objective / objection", "raise an objection to...（对……提出异议）与 main objective（主要目标）被彻底颠倒。", "synonym_paraphrase"),
                        ("rejection / subject", "raise any rejection to 不符合英语惯用搭配（应说 raise an objection to）。", "core:verb_valency"),
                        ("projection / injection", "居民对公园方案“未提预测”且主要“注射”是降噪，完全背离句意。", "synonym_paraphrase"),
                    ],
                    "raise an objection to... 固定接介词 to 表提出反对意见；main objective 表核心宗旨目标。",
                    example_sentence="No resident raised any objection to the park plan, as its main objective was reducing noise.",
                    example_zh="没有居民对该公园方案提出异议，因为其主要目标是降低噪音。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [08] vers (转向、改变)
    # -------------------------------------------------------------------------
    "vers": {
        "affixMatrixNoteZh": "拉丁词根 vers / vert（旋转、转向）：配前缀 con-（共同转化 -> convert 转换改造）、re-（向反方向转回 -> reverse 逆转扭转）、di-（朝不同方向转开 -> diverse 多样的 / diversity 多样性；divert 使改道转移）、in-（上下翻转 -> invert 使倒置）、contra-/contro-（面对面反向对立转 -> controversy 争议争论）；加后缀成 version（版本）、vertical（垂直纵向的）、versatile（多才多艺/多用途的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "vers", 1, "locate", "morpheme_logic",
                "前缀方向与学术词汇拆解（contro- + vers + -y）",
                "前缀 contro-（contra-）表“相对、相反”，词根 vers 表“转向”，名词 controversy 在公共政策阅读中的核心词义是？",
                "各方立场背道而驰引发的激烈公开争议与争论",
                [
                    ("将废弃老旧水塔改造为社区图书馆的建筑转型", "“转变改造用途或形态”对应前缀 con-（conversion / convert），并非对立前缀 contro-。", "synonym_paraphrase"),
                    ("在摩天大楼外立面纵向种植蔬菜的垂直农业体系", "空间“垂直竖直方向”对应形容词 vertical，不含多方观点对立争辩之义。", "synonym_paraphrase"),
                    ("软件工程团队向测试用户发布的早期试用版本", "同一作品转译或迭代出的“版本”对应 version，并非公共舆论争议。", "synonym_paraphrase"),
                ],
                "contro-（相反对抗）+ vers（转向）+ -y = 众人观点纷纷转向对立面针锋相对，即“公开争议、争论（spark fierce controversy）”。",
            ),
            _root_mcq_entry(
                "vers", 2, "locate", "morpheme_logic",
                "同源双生词辨析拆解（di- + vers -> diverse vs di- + vert -> divert）",
                "同样带前缀 di-（分开、偏离）与转向词根，形容词 diverse 与及物动词 divert 在语义分工上有何本质区别？",
                "diverse 指朝各方向绽放呈“多种多样的”，divert 指使车流或资金“改道转向”",
                [
                    ("diverse 指把光学图像上下颠倒，divert 指扭转恶化的生态趋势", "“使图像上下倒置”对应 invert（in- 翻转），“使趋势彻底逆转”对应 reverse（re- 反向）。", "synonym_paraphrase"),
                    ("diverse 指材料用途单一死板，divert 指将太阳能直接转化为电能", "多用途灵活多变是 versatile，能量形态“转化转换”是 convert（con- + vert）。", "synonym_paraphrase"),
                    ("diverse 是动词表引发社会争议，divert 是名词表生物物种多样性", "词性与词义全错：引发争议用 spark controversy，多样性名词为 diversity。", "core:grammar_g01"),
                ],
                "diverse（adj. 多种多样的 -> diversity 多样性）描述静态多元分布；divert（v. 使转向、使改道、转移资金或视线）描述动态偏折动作。",
            ),
            _root_mcq_entry(
                "vers", 3, "discriminate", "sibling_contrast",
                "同根动词精准辨析（divert vs convert vs reverse vs invert）",
                "句子 'During bridge repairs, traffic police had to ____ heavy lorries onto an alternative ring road.' 表“使车辆改道绕行”应选？",
                "divert",
                [
                    ("convert", "convert A into B 指“把某物在性质或形态上转化为另一物（如光能转电能）”，卡车绕行并未改变卡车本身属性。", "synonym_paraphrase"),
                    ("invert", "invert 指“把物体上下倒置或倒扣过来”，把重型卡车上下翻个底朝天完全违背交通常识。", "synonym_paraphrase"),
                    ("versatile", "versatile 是形容词“多用途的、多才多艺的”，不能在半助动词 had to 后充当及物动词。", "core:grammar_g01"),
                ],
                "divert traffic / flights / rivers (onto / to...) 是地道核心词伙，意为“使（交通、航班、水流或资金）改道、转向”。",
            ),
            _root_mcq_entry(
                "vers", 4, "discriminate", "sibling_contrast",
                "同根形容词辨析（versatile vs vertical vs diverse）",
                "句子 'Bamboo is a remarkably ____ raw material used for scaffolding, textiles, paper, and flooring.' 强调单一材料“用途广泛多样、能轻松切换多种角色”应选？",
                "versatile",
                [
                    ("vertical", "vertical 仅描述空间几何上的“垂直的、竖直的”，不能概括竹子横跨脚手架、纺织与造纸的广泛用途。", "synonym_paraphrase"),
                    ("controversy", "controversy 是名词“争议”，不定冠词 a 与副词 remarkably 之后修饰 raw material 必须用形容词。", "core:grammar_g01"),
                    ("diversity", "diversity 是抽象名词“多样性”，不能直接置于副词 remarkably 后充当前置形容词修饰单数名词 material。", "core:grammar_g01"),
                ],
                "vers（轻松转动切换）+ -atile = versatile，形容人“多才多艺”，形容材料、工具或软件“用途广泛的、多功能的”。",
            ),
            _root_gap_entry(
                "vers", 5, "transform",
                "形容词转抽象名词派生（diverse -> diversity）",
                "Restoring tidal salt marshes dramatically increased avian species ____ along the estuary. (derive from: diverse)",
                [["diversity"]],
                "及物动词 increased 后由名词定语 avian species 修饰，句法槽位锁定不可数/抽象名词 diversity（物种多样性）。",
            ),
            _root_gap_entry(
                "vers", 6, "transfer",
                "语境同根动词拼写产出（逆转衰退趋势 reverse）",
                "Targeted wetland subsidies helped ____ the thirty-year decline in native frog populations. (root: vers)",
                [["reverse"]],
                "reverse the decline in... 为环境类阅读与写作黄金词伙，意为“彻底扭转/逆转……的下降衰退趋势”。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 vers / vert = 转向、改变（转换·逆转·改道·多才多用·争议）",
            "coreFormula": "con-->convert 转化 | re-->reverse 逆转趋势 | di-->diverse/diversity 多样 & divert 使改道 | in-->invert 倒置 | versatile 多功能/多才艺 | controversy 争议",
            "pitfallSummaryZh": "转化能量形态用 convert A into B；使交通/河水/资金改道用 divert A to B；形容一种材料多种用途用单数搭配 a versatile material（勿误用复数概念的 diverse）。",
            "variants": [
                make_variant(
                    "root_vers_v1",
                    "区分 convert、divert 与 reverse：'Engineers ____ floodwater into reservoirs and ____ decades of soil erosion.' 依次应选？",
                    "diverted / reversed",
                    [
                        ("inverted / converted", "把洪水“上下倒扣（inverted）”进水库语义不通，且把水土流失“转化（converted）”后缺少 into 目标宾语。", "core:verb_valency"),
                        ("converted / diverted", "洪水引流入库只是空间“分流改道（diverted）”而非变成别的物质，扭转数十年侵蚀趋势应用 reversed。", "synonym_paraphrase"),
                        ("diverse / vertical", "两处空格分别为并列谓语动词，不能填入形容词 diverse 与 vertical。", "core:grammar_g01"),
                    ],
                    "divert floodwater into reservoirs 指“将洪水引流改道至水库”；reverse soil erosion 指“逆转水土流失趋势”。",
                    example_sentence="Engineers diverted floodwater into reservoirs and reversed decades of soil erosion.",
                    example_zh="工程师将洪水分流引入水库，并逆转了数十年的水土流失趋势。",
                ),
                make_variant(
                    "root_vers_v2",
                    "句子 'Growing crops on ____ indoor racks sparked ____ over high electricity demand.' 依次应填哪组同根词？",
                    "vertical / controversy",
                    [
                        ("controversy / vertical", "介词 on 与名词短语 indoor racks 之间需形容词 vertical（垂直货架），及物动词 sparked 后需宾语名词 controversy（争议）。", "core:grammar_g01"),
                        ("versatile / version", "sparked version over high electricity（引发了关于高耗电的版本）搭配完全失当，引发争议固定说 spark controversy。", "synonym_paraphrase"),
                        ("inverted / diversity", "室内农场是在“垂直多层架（vertical racks）”而非倒扣架上种菜，且耗电高引发的是争论而非多样性。", "synonym_paraphrase"),
                    ],
                    "vertical indoor racks 指垂直农业的立体种植架；spark controversy over... 固定表“引发关于……的争议”。",
                    example_sentence="Growing crops on vertical indoor racks sparked controversy over high electricity demand.",
                    example_zh="在室内垂直架上种植农作物引发了关于高耗电量的争议。",
                ),
                make_variant(
                    "root_vers_v3",
                    "表达“石墨烯是一种用途极其广泛的工业材料”，'Graphene is an exceptionally ____ industrial material' 最地道的是？",
                    "versatile",
                    [
                        ("diverse", "diverse 通常修饰包含多个不同个体的复数群体或集合（如 diverse habitats），修饰单数材料“多用途”首选 versatile。", "synonym_paraphrase"),
                        ("reverse", "reverse 作形容词仅表“反向的、背面的（如 reverse gear 倒挡）”，不表多功能用途广泛。", "synonym_paraphrase"),
                        ("diverted", "diverted 意为“被改道的、被转移的”，与新材料具备多重工业用途无关。", "synonym_paraphrase"),
                    ],
                    "an exceptionally versatile material 精准表达同一种材料能胜任导电、隔热、加固等多种工业用途。",
                    example_sentence="Graphene is an exceptionally versatile industrial material.",
                    example_zh="石墨烯是一种用途极其广泛的工业材料。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [09] scrib (书写、记录)
    # -------------------------------------------------------------------------
    "scrib": {
        "affixMatrixNoteZh": "拉丁词根 scrib（动词尾）/ script（名词·形容词干）= 书写、记录：de-（向下描绘写清 -> describe / description / descriptive）、pre-（事先写好医嘱规定 -> prescribe 开处方·规定 / prescription 处方）、sub-（在协议下方签字 -> subscribe 订阅·赞同 / subscription）、trans-（跨媒介转写 -> transcribe 转录 / transcript 文字记录稿）；复合词 man（手）+ script = manuscript（手稿、原稿）。",
        "tieredDrills": [
            _root_mcq_entry(
                "scrib", 1, "locate", "morpheme_logic",
                "前缀动作隐喻拆解（sub- + scrib -> subscribe）",
                "前缀 sub- 表“在下方”，词根 scrib 表“写”，为什么 subscribe 会演变为“定期订阅（期刊/服务）”和“赞同（观点）”？",
                "古人在契约或声明正文的“最下方签下自己的名字”表示认购或认同",
                [
                    ("医生在病人服药“之前预先写下”药剂剂量与疗程说明", "“事先写下药方或硬性规定”对应时间前缀 pre-（prescribe / prescription）。", "synonym_paraphrase"),
                    ("语言学家把田野访谈录音“跨载体逐字转写成”书面文本", "“跨媒介从声音转写为文字”对应前缀 trans-（transcribe / transcript）。", "synonym_paraphrase"),
                    ("中世纪修道士不用印刷机而纯靠“双手亲笔抄写的”羊皮纸书稿", "“用双手（man-）书写的原稿或未刊稿”对应复合词 manuscript。", "synonym_paraphrase"),
                ],
                "sub-（在文件底部）+ scrib（写下姓名）-> 签字认购即“订阅（subscribe to a journal）”，签字背书即“赞同（subscribe to a view）”。",
            ),
            _root_mcq_entry(
                "scrib", 2, "locate", "morpheme_logic",
                "复合词素拆解（man- + script -> manuscript）",
                "拉丁词素 man-（manu-）表“手（如 manual 手工的）”，学术出版与历史阅读高频词 manuscript 指哪两类文本？",
                "古代手工抄写的古籍手稿，或现代作者提交待发表的论文书稿原稿",
                [
                    ("药剂师必须凭注册医师签字才能配发的处方药物清单", "医疗“处方、药方”对应 pre- + script + -ion（prescription），不含表“手”的词素 man-。", "synonym_paraphrase"),
                    ("法庭速记员根据庭审现场录音整理的逐字发言文字记录", "录音或庭审的“逐字文字记录稿”对应 trans- + script（transcript）。", "synonym_paraphrase"),
                    ("博物馆展品标牌上对文物尺寸与年代作客观说明的描述段落", "客观“描述说明文字”对应 de- + script + -ion（description）。", "synonym_paraphrase"),
                ],
                "man（手）+ script（写件）= manuscript，在考古历史文中指“古手稿/抄本”，在科研出版文中指“投给期刊的未刊原稿”。",
            ),
            _root_mcq_entry(
                "scrib", 3, "discriminate", "sibling_contrast",
                "同根动词精准辨析（prescribe vs describe vs subscribe vs transcribe）",
                "句子 'General practitioners rarely ____ antibiotics for mild viral colds to curb drug resistance.' 表达医生“开具处方药”应选？",
                "prescribe",
                [
                    ("subscribe", "subscribe 是不及物动词（需接 to 表订阅期刊或赞同观点），不能直接接 antibiotics 表医生开药。", "core:verb_valency"),
                    ("transcribe", "transcribe 指“把语音或乐谱转录抄写成文字”，与医生开具抗生素处方毫无关系。", "synonym_paraphrase"),
                    ("describe", "describe 指口头或书面“描述形容”抗生素外观，而非临床医生给患者开药治疗。", "synonym_paraphrase"),
                ],
                "pre-（事先）+ scribe（写下医嘱）= prescribe，医疗卫生话题核心词伙 prescribe antibiotics / medication（开处方药）。",
            ),
            _root_mcq_entry(
                "scrib", 4, "discriminate", "sibling_contrast",
                "同根名词辨析（transcript vs prescription vs subscription vs manuscript）",
                "听力学习结束后，学生想对照“录音的逐字文字原文稿”复盘漏听连读，应点击查看哪一项？",
                "transcript",
                [
                    ("prescription", "prescription 指医院开具的“医疗处方”或政策“药方”，不是音频对应的逐字台词稿。", "synonym_paraphrase"),
                    ("subscription", "subscription 指“会员订阅费或期刊订购服务”，并非录音转写出来的文字记录。", "synonym_paraphrase"),
                    ("descriptive", "descriptive 是形容词“描述性的”，不能单独充当指代文字记录稿的可数名词。", "core:grammar_g01"),
                ],
                "trans-（跨媒介转换）+ script（文字）= transcript（录音逐字稿、庭审记录稿或大学官方成绩单）。",
            ),
            _root_gap_entry(
                "scrib", 5, "transform",
                "动词变名词辅音交替变形（describe -> description）",
                "Witnesses gave an accurate ____ of the vessel moments before coastal radar lost contact. (derive from: describe)",
                [["description"]],
                "不定冠词 an 与形容词 accurate 后接介词 of，动词尾 -scribe 变名词须把 b 交替为 pt 再加 -ion -> description。",
            ),
            _root_gap_entry(
                "scrib", 6, "transfer",
                "动词变名词辅音交替变形（subscribe -> subscription）",
                "University libraries share digital journal ____ costs to widen open-access research. (derive from: subscribe)",
                [["subscription"]],
                "修饰名词 costs 作定语（journal subscription costs 期刊订阅费用），-scribe 变名词把 b 转为 pt 加 -ion -> subscription。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 scrib / script = 书写、记录（b -> pt 音变铁律与五大高频词）",
            "coreFormula": "describe->description 描述 | prescribe->prescription 处方·规定 | subscribe->subscription 订阅(接to) | transcribe->transcript 录音文字稿 | manuscript 手稿",
            "pitfallSummaryZh": "所有 -scribe 动词变名词或形容词时，尾辅音 b 一律变为 pt（绝不可拼成 describtion 或 subscribtion！）；医生开药是 prescribe，读者订阅是 subscribe to。",
            "variants": [
                make_variant(
                    "root_scrib_v1",
                    "把动词 describe、prescribe、subscribe 转换为对应名词时，完全符合正字法音变规律的一组是？",
                    "description · prescription · subscription",
                    [
                        ("describtion · prescribtion · subscribtion", "漏掉了拉丁词根 scrib 在清辅音 t 前必须将浊辅音 b 清化为 p 的拼写铁律。", "silent_letter"),
                        ("descripsion · prescripsion · subscripsion", "不仅保留了 p，还把标准名词后缀 -tion 误拼成了错误的 -sion。", "silent_letter"),
                        ("describation · prescribation · subscribation", "-scribe 家族动词直接转 -scription，不存在生造的 -bation 后缀。", "silent_letter"),
                    ],
                    "-scribe 动词派生为名词或 -ive 形容词时，词根尾一律切换为 -script-（description / descriptive / prescription / subscription）。",
                    example_sentence="An annual journal subscription includes full access to every archived transcript.",
                    example_zh="年度期刊订阅包含查阅每一份归档文字记录的完整权限。",
                ),
                make_variant(
                    "root_scrib_v2",
                    "区分 prescribe 与 subscribe：'Few linguists ____ to that outdated theory, and modern curricula no longer ____ rote memorisation.' 选？",
                    "subscribe / prescribe",
                    [
                        ("prescribe / subscribe", "前半句接介词 to 表“赞同认同某种理论”固定用 subscribe to；后半句及物动词表教学大纲“硬性规定要求”用 prescribe。", "core:verb_valency"),
                        ("transcribe / describe", "transcribe 不接介词 to 表认同理论，且大纲“不再描述死记硬背”不如“不再硬性规定（prescribe）”契合规范性语境。", "core:verb_valency"),
                        ("subscription / prescription", "两处空格分别位于主语 linguists 与副词 no longer 后，均需限定谓语动词而非名词。", "core:grammar_g01"),
                    ],
                    "subscribe to a theory 是地道学术高分搭配，表“赞同/持某种学术观点”；prescribe 除开药外在法规教育语境表“规定、指定”。",
                    example_sentence="Few linguists subscribe to that outdated theory today.",
                    example_zh="如今几乎没有语言学家赞同那种过时的理论。",
                ),
                make_variant(
                    "root_scrib_v3",
                    "句子 'Researchers ____ twenty hours of dialect recordings and compared each ____ against an eighteenth-century ____.' 依次应填？",
                    "transcribed / transcript / manuscript",
                    [
                        ("described / prescription / subscription", "把二十小时方言录音转换成可比对的文字稿须用 transcribed / transcript，十八世纪古文献是手稿 manuscript 而非订阅费。", "synonym_paraphrase"),
                        ("prescribed / manuscript / transcript", "方言录音不能“开处方（prescribed）”，且录音对应的文字记录是 transcript 而非手稿。", "synonym_paraphrase"),
                        ("subscribed / description / prescription", "subscribed 不及物不能直接接录音宾语，十八世纪历史档案也不是药方 prescription。", "core:verb_valency"),
                    ],
                    "transcribe recordings（转录录音）生成 transcript（逐字文字稿），再与历史 manuscript（古代手稿）比对。",
                    example_sentence="Researchers transcribed the dialect recordings and checked each transcript carefully.",
                    example_zh="研究人员将方言录音转录成文字，并仔细核对了每一份文字稿。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [10] vis (看见、视觉)
    # -------------------------------------------------------------------------
    "vis": {
        "affixMatrixNoteZh": "拉丁词根 vis / vid（看见、察看）：vis + -ible -> visible（看得见的）/ invisible（隐形的）；vis + -ion/-ual -> vision（视力·远见愿景）/ visual（视觉直观的）；re- + vis -> revise（重新审视修改·复习）/ revision；super- + vis -> supervise（居高向下俯视监管）/ supervisor（主管导师）；e- + vid + -ent/-ence -> evident（一目了然明显的）/ evidence（不可数：证据）。",
        "tieredDrills": [
            _root_mcq_entry(
                "vis", 1, "locate", "morpheme_logic",
                "前缀空间位置拆解（super- + vis -> supervise）",
                "拉丁前缀 super- 表“在上方、居高”，词根 vis 表“看”，动词 supervise 与指人名词 supervisor 的构词逻辑是？",
                "站在高处全局俯视察看现场进展，即“监督、指导”与“主管/论文导师”",
                [
                    ("在交稿前从头到尾再看一遍以修改错漏，即“修订文稿”与“审稿编辑”", "“回头再看一遍进行修改或温习”对应前缀 re-（revise / revision），而非居高俯视的 super-。", "synonym_paraphrase"),
                    ("肉眼完全无法直接观测到的微观状态，即“隐形遮蔽”与“隐形涂层”", "“不可见的、无形的”对应否定前缀 in- + visible（invisible），并非动词 supervise。", "synonym_paraphrase"),
                    ("从泥土层中一目了然显露出来的遗迹，即“确凿物证”与“考古证人”", "“向外清晰显现出来的迹象证据”对应 e- + vid + -ence（evidence）。", "synonym_paraphrase"),
                ],
                "super-（在上面）+ vis（看）= 居高临下把控全局运作，即 supervise（监督管理）；在英国大学语境中 supervisor 还专指“硕博论文导师”。",
            ),
            _root_mcq_entry(
                "vis", 2, "locate", "morpheme_logic",
                "同源变体词根拆解（e- + vid + -ent -> evident / evidence）",
                "词根变体 vid 与 vis 同源（均表“看”），前缀 e-（ex-）表“向外显现”，形容词 evident 的构词本义是？",
                "事实直接向外显现到眼前、一目了然且显而易见的",
                [
                    ("借助彩色图表与投影仪呈现、具有纯视觉感官冲击的", "“视觉层面的、视力辅助的”对应形容词 visual（如 visual aids），并非表逻辑显而易见的 evident。", "synonym_paraphrase"),
                    ("对城市未来三十年低碳转型怀有宏大远见与憧憬的", "“未来的宏大愿景或视力”对应名词 vision（形容词为 visionary），与眼前事实明显不同。", "synonym_paraphrase"),
                    ("经过多轮同行评审后反复删改润色与大幅重写的", "“经重新审视修改的”对应过去分词形容词 revised（re- 再看），而非 e- + vid。", "synonym_paraphrase"),
                ],
                "e-（向外跳出）+ vid（被看见）+ -ent = 无需费力推理便清晰呈现在眼前，即“明显的、清楚的（It is evident that...）”。",
            ),
            _root_mcq_entry(
                "vis", 3, "discriminate", "sibling_contrast",
                "同根形容词高频辨析（visual vs visible vs evident vs invisible）",
                "句子 'Clear ____ aids such as flowcharts make ____ patterns in raw data immediately ____ to the audience.' 依次应选？",
                "visual / invisible / visible",
                [
                    ("visible / visual / invisible", "“视觉辅助图表”固定说 visual aids（不说 visible aids），且图表的作用是让原本隐藏“看不见的规律”变得“清晰可见”，而非变隐形。", "synonym_paraphrase"),
                    ("evident / visible / visual", "evident aids 不构成“视觉教具”固定词伙，且 make patterns visual to the audience 混淆了感官属性与“可被看见（visible）”。", "synonym_paraphrase"),
                    ("vision / revision / supervisor", "三处槽位分别修饰名词 aids、名词 patterns 及作 make 的形容词补语，不能填入三个名词。", "core:grammar_g01"),
                ],
                "visual aids 指“视觉辅助工具（图表/幻灯片）”；invisible 指原本肉眼“看不见的”隐蔽规律；visible 指变得“清晰可见的”。",
            ),
            _root_mcq_entry(
                "vis", 4, "discriminate", "sibling_contrast",
                "同根动词精准辨析（revise vs supervise）",
                "句子 'Doctoral candidates must ____ their methodology chapter after meeting their thesis ____.' 依次应填？",
                "revise / supervisor",
                [
                    ("supervise / revision", "博士生是“修改修订（revise）”自己的方法论章节，且会见的对象是“论文导师（thesis supervisor）”而非抽象名词 revision。", "synonym_paraphrase"),
                    ("visible / evidence", "情态动词 must 后缺及物动词原形（不能填形容词 visible），且 thesis evidence 不指代会面商讨的导师。", "core:grammar_g01"),
                    ("vision / invisible", "vision 主要作名词，且物主代词 their thesis 后需指人名词而非形容词 invisible。", "core:grammar_g01"),
                ],
                "revise a draft / chapter 表“修订论文初稿（英式英语亦表考前复习）”；thesis supervisor 指“学位论文指导教授”。",
            ),
            _root_gap_entry(
                "vis", 5, "transform",
                "形容词转不可数名词派生（evident -> evidence）",
                "Ice-core bubbles provide compelling ____ that atmospheric methane fluctuated across glacial cycles. (derive from: evident)",
                [["evidence"]],
                "及物动词 provide 与形容词 compelling 后锁定不可数抽象名词 evidence（确凿证据；切记不可加复数 -s！）。",
            ),
            _root_gap_entry(
                "vis", 6, "transfer",
                "动词转抽象名词派生（revise -> revision）",
                "Following peer feedback, the clinical protocol underwent a thorough ____ before hospital rollout. (derive from: revise)",
                [["revision"]],
                "不定冠词 a 与形容词 thorough 后锁定单数名词 -> revision（全面修订、修改版）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 vis / vid = 看见、视觉（visual vs visible 辨析与不可数 evidence）",
            "coreFormula": "visual 视觉的(visual aids) vs visible 看得见的 | in-->invisible 隐形的 | re-->revise/revision 修订·复习 | super-->supervise/supervisor 监督·导师 | evident->evidence 证据(不可数)",
            "pitfallSummaryZh": "evidence 是绝对不可数名词（严禁写 an evidence 或 evidences，一条证据写 a piece of evidence）；修饰图表设计用 visual，表肉眼能看见用 visible。",
            "variants": [
                make_variant(
                    "root_vis_v1",
                    "关于雅思写作最高频论证词 evidence 的语法规则，下列哪个句子完全符合标准英式学术规范？",
                    "Archaeologists uncovered compelling evidence of early copper smelting.",
                    [
                        ("Archaeologists uncovered several compelling evidences of early copper smelting.", "evidence 是绝对不可数名词，任何语境下都严禁加复数词尾写作 evidences！", "plural_omission"),
                        ("Archaeologists uncovered a compelling evidence of early copper smelting.", "不可数名词 evidence 前不能直接使用不定冠词 a/an（若表一项证据需写 a piece of evidence）。", "core:grammar_g01"),
                        ("Archaeologists uncovered compelling evident of early copper smelting.", "evident 是形容词“明显的”，不能直接充当及物动词 uncovered 的名词宾语。", "core:grammar_g01"),
                    ],
                    "evidence（证据）属典型不可数抽象名词，前面直接用 compelling / clear / abundant / little 修饰，绝不加 a 或 -s。",
                    example_sentence="Archaeologists uncovered compelling evidence of early copper smelting.",
                    example_zh="考古学家发掘出了早期炼铜的确凿证据。",
                ),
                make_variant(
                    "root_vis_v2",
                    "区分 visual、visible 与 vision：'The architect outlined a bold ____ using ____ models of towers ____ from across the bay.' 选？",
                    "vision / visual / visible",
                    [
                        ("visible / vision / visual", "不定冠词 a bold 后需名词 vision（宏伟愿景），models 前需形容词 visual（直观视觉模型），从海湾对面“能被肉眼看见”需后置定语 visible。", "core:grammar_g01"),
                        ("revision / invisible / evident", "用“隐形看不见的模型（invisible models）”向公众展示规划方案不符合建筑汇报常理。", "synonym_paraphrase"),
                        ("supervisor / visual / evidence", "outlined a bold supervisor（勾勒出一位大胆的主管）语义荒谬，第三空修饰 towers 需形容词而非名词 evidence。", "synonym_paraphrase"),
                    ],
                    "a bold vision 表“大胆的规划愿景”；visual models 表“视觉直观模型”；visible from... 表“从……清晰可见的”。",
                    example_sentence="Distant snow-capped peaks remain clearly visible on crisp winter mornings.",
                    example_zh="在清爽的冬日清晨，远处白雪皑皑的山峰依然清晰可见。",
                ),
                make_variant(
                    "root_vis_v3",
                    "英式大学场景中 'My supervisor advised me to revise early for the summer exams.' 两处同根词分别表示？",
                    "论文导师/指导老师 与 考前温习复习",
                    [
                        ("工地安全巡视员 与 彻底推翻重写教材", "在大学考试语境（for the summer exams）中，supervisor 指学业导师，revise 在英式英语中专指“考前复习温习”。", "synonym_paraphrase"),
                        ("眼科视力检测师 与 配戴矫正隐形眼镜", "将词根 vis（看）机械字面化误读为医学视力检查，完全脱离大学备考语境。", "synonym_paraphrase"),
                        ("博物馆策展主管 与 提交视觉艺术作品", "句中宾语补足语针对 summer exams（夏季期末考试），并非筹办视觉艺术展览。", "synonym_paraphrase"),
                    ],
                    "在英式学术英语中，supervisor 指“导师/主管”，revise for exams 固定表“为备考而复习功课”。",
                    example_sentence="Students should revise key formulas regularly rather than cramming overnight.",
                    example_zh="学生应当定期复习核心公式，而不是考前通宵突击。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [11] fer (带来、携带、承载)
    # -------------------------------------------------------------------------
    "fer": {
        "affixMatrixNoteZh": "拉丁词根 fer（拿来、携带、承载）：trans-（跨处搬移 -> transfer 转移调动·转学分）、re-（把视线带回某处 -> refer 参考提及 / reference 参考文献·推荐信）、pre-（把某物拿到更前面优先选 -> prefer 更偏好 / preference 偏好）、dis-/dif-（朝不同方向拿开 -> differ 不同 / different / difference）、in-（把隐藏结论带进脑海 -> infer 推断 / inference 逻辑推论）。注意：全部 -fer 动词变名词均加 -ence（重音在词尾的双写 r 如 referral，但 reference/preference/difference/inference 均不双写 r！）。",
        "tieredDrills": [
            _root_mcq_entry(
                "fer", 1, "locate", "morpheme_logic",
                "阅读思维动词拆解（in- + fer -> infer / inference）",
                "阅读题常问 'What can be inferred from the third paragraph?'，其中 in-（向内）+ fer（带来）构成的 infer 要求考生做什么？",
                "依据段落给出的字面线索，在逻辑上严密推导得出隐含结论",
                [
                    ("直接翻到文章末尾查阅作者列出的参考书目清单", "“查阅参考或直接提及”对应前缀 re-（refer to / reference），并非逻辑推断 infer。", "synonym_paraphrase"),
                    ("按照个人主观喜好挑选自己最偏爱的修辞表达方式", "“优先偏爱某项选择”对应前缀 pre-（prefer / preference），与客观文本推理无关。", "synonym_paraphrase"),
                    ("把第三段整段文字原封不动跨页搬移复制到答题卡上", "“跨位置转移搬动”对应前缀 trans-（transfer），而阅读推断题绝非机械抄写。", "synonym_paraphrase"),
                ],
                "in-（向心智内部）+ fer（带入）= 从已知事实向内带出未明说的必然结论，即“推断、推论（draw a logical inference）”。",
            ),
            _root_mcq_entry(
                "fer", 2, "locate", "morpheme_logic",
                "重音移位正字法拆解（prefer -> preference & refer -> reference）",
                "动词 prefer 与 refer 变过去式时需双写 r（preferred / referred），为何变名词 preference 与 reference 时却单写一个 r？",
                "变名词后单词主重音前移到第一音节，词根尾 -fer 不再重读故不双写 r",
                [
                    ("因为英语规定所有以字母 r 结尾的词根后面永远禁止连续出现两个 r", "该说法违背事实：重音留在 fer 上的派生词如 preferred、referred、referral 全都必须双写 r！", "double_consonant"),
                    ("因为 -ence 后缀只能接在单数形容词之后，与动词重音位置毫无关系", "preference 与 reference 直接由动词 prefer / refer 加名词后缀 -ence 派生，并非来自形容词。", "core:grammar_g01"),
                    ("因为双写 r 的拼写形式 preferrence 专指商业优先股，日常拼写才省掉 r", "英语正字法中根本不存在 preferrence 或 referrence 这两种拼写，写双 r 一律算拼写错误！", "double_consonant"),
                ],
                "pre'fer / re'fer 重音在末音节故过去式双写 r（preferred）；变名词 'preference / 'reference 重音前移至首音节，绝不双写 r！",
            ),
            _root_mcq_entry(
                "fer", 3, "discriminate", "sibling_contrast",
                "同根动词与介词配价辨析（refer vs prefer vs differ vs transfer）",
                "句子 'Commuters in compact cities often ____ rail travel to driving, whereas rural transport needs ____ sharply from urban ones.' 依次应选？",
                "prefer / differ",
                [
                    ("refer / transfer", "refer A to B 意为“把病人/案件转交给某机构”，不表“宁愿坐火车而不开车”；needs transfer from 也不表城乡需求存在显著差异。", "core:verb_valency"),
                    ("infer / prefer", "infer 不构成 infer A to B 比较偏好结构，且 prefer sharply from 介词搭配完全错误。", "core:verb_valency"),
                    ("preference / difference", "两处分句主语 Commuters 与 needs 后均缺限定谓语动词，不能填入抽象名词。", "core:grammar_g01"),
                ],
                "prefer A to B 固定表“比起 B 更偏爱 A（注意用介词 to 而非 than！）”；differ from... 固定表“与……不同”。",
            ),
            _root_mcq_entry(
                "fer", 4, "discriminate", "sibling_contrast",
                "同根名词多义辨析（reference vs inference vs preference vs difference）",
                "句子 'University admission tutors check each applicant's academic grades alongside a confidential ____ from a former teacher.' 应选？",
                "reference",
                [
                    ("inference", "inference 指读者或学者得出的“逻辑推论”，前任老师为申请学生撰写的是保密“推荐信（reference）”。", "synonym_paraphrase"),
                    ("preference", "preference 指个人“偏好倾向”，搭配 from a former teacher 用于招生审核不如“推荐信/评语（reference）”贴切。", "synonym_paraphrase"),
                    ("difference", "a confidential difference（一份机密差异）与大学招生审查老师评语的真实场景完全不符。", "synonym_paraphrase"),
                ],
                "reference 除表“参考文献、查阅参考”外，在留学申请与求职听力/阅读中极高频表示“推荐信（a letter of reference）”。",
            ),
            _root_gap_entry(
                "fer", 5, "transform",
                "重音前移名词拼写产出（prefer -> preference，严防双写 r）",
                "Surveyed households expressed a clear ____ for refillable glass milk bottles over plastic cartons. (derive from: prefer)",
                [["preference"]],
                "a clear ____ for... 锁定单数名词 preference（对……的明确偏好）；重音前移至首音节，切勿误双写 r！",
                error_tag="double_consonant",
            ),
            _root_gap_entry(
                "fer", 6, "transfer",
                "阅读逻辑名词拼写产出（infer -> inference）",
                "Careful readers can draw a reasonable ____ about ancient diets from wear patterns on fossil teeth. (derive from: infer)",
                [["inference"]],
                "draw a reasonable ____ from... 固定表“从……得出合理的推论”，单写一个 r 拼作 inference。",
                error_tag="double_consonant",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 fer = 承载、带来（四大介词黄金搭配与单 r 名词拼写铁律）",
            "coreFormula": "prefer A to B 偏爱 | refer to 提及/查阅 | differ from 不同于 | transfer A to B 转移 | infer A from B 从B推断A | 名词单r: reference/preference/inference",
            "pitfallSummaryZh": "preferred / referred / transferred 过去式双写 r，但变名词 reference / preference / inference / difference 重音前移一律只写单 r！",
            "variants": [
                make_variant(
                    "root_fer_v1",
                    "下列哪一组派生词的辅音字母 r 双写与单写完全符合英式正字法标准？",
                    "preferred · referred · preference · reference",
                    [
                        ("preferred · referred · preferrence · referrence", "误把过去式双写 r 的规则套用到重音前移的 -ence 名词上，preferrence 与 referrence 均为典型错拼。", "double_consonant"),
                        ("prefered · refered · preference · reference", "动词 prefer 与 refer 重音落在末音节 -fer 上，加 -ed 变过去式必须双写 r。", "double_consonant"),
                        ("prefered · refered · preferrence · referrence", "过去式漏双写 r 而名词又多写 r，两处重音双写规则全部弄反。", "double_consonant"),
                    ],
                    "末音节重读闭音节加 -ed 双写 r（preferred / referred）；加 -ence 后重音前移至首音节故单写 r（preference / reference）。",
                    example_sentence="Most interviewees preferred cycling and expressed a strong preference for segregated lanes.",
                    example_zh="大多数受访者更喜欢骑车，并表达了对隔离自行车道的强烈偏好。",
                ),
                make_variant(
                    "root_fer_v2",
                    "句子 'Readers should not ____ universal rules from one case, even when authors ____ to famous trials.' 依次应选？",
                    "infer / refer",
                    [
                        ("refer / infer", "infer A from B（从单一案例推断普遍规律）与 refer to（提及引用著名试验）介词结构不可互换。", "core:verb_valency"),
                        ("prefer / differ", "prefer 不与 from one case 搭配表归纳推论，differ 也不接 to famous trials 表引用。", "core:verb_valency"),
                        ("transfer / reference", "transfer universal rules from one case 不表逻辑推理，且从句主语 authors 后需动词 refer 而非名词。", "core:grammar_g01"),
                    ],
                    "infer...from... 表“从……推断出……”；refer to... 表“提及、引用、查阅……”。",
                    example_sentence="Scientists cautiously infer past ocean temperatures from oxygen isotopes in shells.",
                    example_zh="科学家谨慎地从贝壳中的氧同位素推断过去的海洋温度。",
                ),
                make_variant(
                    "root_fer_v3",
                    "句子 'Modular credits allow apprentices to ____ smoothly between regional colleges without curriculum ____.' 依次应填？",
                    "transfer / differences",
                    [
                        ("differ / preferences", "allow apprentices to differ smoothly（允许学徒顺利产生分歧）违背学分互认顺畅转学的句意。", "synonym_paraphrase"),
                        ("prefer / inferences", "prefer 是及物动词不能单独构成 prefer smoothly between colleges 表转学调动。", "core:verb_valency"),
                        ("refer / transfers", "学徒本人在院校间转学流动用不及物/及物均可的 transfer，refer 需用被动 be referred to。", "core:verb_valency"),
                    ],
                    "transfer between colleges 表“在院校之间转学/转换学分”；curriculum differences 表“课程体系差异”。",
                    example_sentence="Students can transfer credits smoothly between partner universities.",
                    example_zh="学生可以在合作大学之间顺利转换学分。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [12] mit (送出、派遣、放行)
    # -------------------------------------------------------------------------
    "mit": {
        "affixMatrixNoteZh": "拉丁词根 mit（动词尾）/ miss（名词干）= 送出、放行：sub-（从下往上呈送 -> submit 提交·屈服 / submission）、trans-（跨空间传送 -> transmit 传播传输 / transmission）、per-（从头到尾放行通过 -> permit 允许·许可证 / permission 许可）、ad-（放行让其进入 -> admit 准入·承认 / admission 录取·门票·承认）、e-（向外散发排出 -> emit 排放发出 / emission 排放物）。铁律：全部 -mit 动词变名词一律把 t 换为 ss 加 -ion！",
        "tieredDrills": [
            _root_mcq_entry(
                "mit", 1, "locate", "morpheme_logic",
                "前缀方向与学术多义拆解（ad- + mit -> admit / admission）",
                "前缀 ad- 表“朝向、进入”，词根 mit/miss 表“放行”，为什么 admission 既能指“大学录取/展馆门票”又能指“承认过失”？",
                "打开大门放行某人进入机构，或松口承认过失事实",
                [
                    ("把尾气与热量“向外排放到大气层中”引发温室效应的过程", "“向外散发排出气体或光热”对应前缀 e-（emission），与向内准入的 ad- 方向相反。", "synonym_paraphrase"),
                    ("无线电基站或蚊虫把信号与病原体“跨越空间传送”给远方受体", "“跨越介质或空间传播输送”对应前缀 trans-（transmission）。", "synonym_paraphrase"),
                    ("下级部门在截止日期前“自下而上呈递”年度财务决算报告", "“自下而上呈交提案或报告”对应前缀 sub-（submission）。", "synonym_paraphrase"),
                ],
                "ad-（向内进入）+ miss + -ion = 准许进入（university admission 大学录取 / admission fee 入场门票）或接纳事实（an admission of error 承认错误）。",
            ),
            _root_mcq_entry(
                "mit", 2, "locate", "morpheme_logic",
                "正字法音变铁律拆解（-mit 动词 -> -mission 名词 & -tted 过去式）",
                "观察 submit、transmit、permit、admit、emit 五大核心动词，它们在变过去式与变抽象名词时遵循哪两条统一拼写铁律？",
                "过去式重音在末音节故双写 t 加 -ed，变名词把尾字母 t 转为双 s 加 -ion",
                [
                    ("过去式直接单写 t 加 -ed，变名词直接在 t 后加 -tion 写作 submittion", "五大双音节 -mit 动词重音全在 -mit 上，过去式必须双写 t（submitted），且英语绝无 submittion 拼法！", "double_consonant"),
                    ("过去式把 t 改成 d 加 -ed，变名词只保留单个 s 加 -ion 写作 emision", "变名词必须用双 s（-mission：emission / permission / transmission），单 s 拼写 emision 属严重错拼。", "double_consonant"),
                    ("过去式保持原形不变，变名词统一改加后缀 -ment 写作 permitment", "五词均为规则双写过去式（permitted / emitted），且名词全部走 -mission 而非 -ment。", "silent_letter"),
                ],
                "sub'mit / per'mit / ad'mit / e'mit / trans'mit：过去式一律双写 t（submitted / permitted / emitted），名词一律转 -mission（submission / permission / emission）。",
            ),
            _root_mcq_entry(
                "mit", 3, "discriminate", "sibling_contrast",
                "同根环境与医学高频辨析（emit vs transmit vs submit vs permit）",
                "句子 'Hydrogen fuel-cell ferries ____ only water vapour, whereas ticks can ____ Lyme disease across woodland habitats.' 依次应选？",
                "emit / transmit",
                [
                    ("transmit / emit", "渡轮引擎向外“排放散发”水蒸气用 emit；蜱虫作为媒介把莱姆病“传播传染”给宿主要用跨体传递的 transmit。", "synonym_paraphrase"),
                    ("submit / permit", "氢能渡轮不是“提交（submit）”水蒸气，蜱虫也不是在法律上“准许（permit）”莱姆病。", "synonym_paraphrase"),
                    ("emission / transmission", "主句主语 ferries 与从句情态动词 can 后均需动词原形，不能填抽象名词。", "core:grammar_g01"),
                ],
                "emit 专指源头向外“排放、散发（气体/光/热/噪音）”；transmit 专指媒介跨越空间“传播（疾病）、传输（信号/电力）”。",
            ),
            _root_mcq_entry(
                "mit", 4, "discriminate", "sibling_contrast",
                "同根可数与不可数名词辨析（permission vs permit vs submission vs admission）",
                "句子 'Filmmakers must obtain written ____ from the council and display a parking ____ on the van windscreen.' 依次应填？",
                "permission / permit",
                [
                    ("permit / permission", "written permission 为不可数抽象名词“书面许可批准”；不定冠词 a 后贴在挡风玻璃上的实体证件必须是可数名词 a parking permit（停车许可证）！", "core:grammar_g01"),
                    ("submission / emission", "剧组向市政厅申请获批的是“拍摄许可（permission）”而非获批一份提交动作，车窗上贴的也不是尾气排放。", "synonym_paraphrase"),
                    ("admission / transmission", "挡风玻璃上张贴的官方停车证固定说 a parking permit，不说 a parking transmission。", "synonym_paraphrase"),
                ],
                "permission 是不可数抽象名词“准许、同意（obtain permission）”；permit 作名词（重音在首音节 'permit）是可数名词“许可证、通行证（a parking/work permit）”。",
            ),
            _root_gap_entry(
                "mit", 5, "transform",
                "动词变名词 t -> ss 拼写产出（submit -> submission）",
                "Late essay ____ without a medical certificate incurs a five-mark penalty. (derive from: submit)",
                [["submission"]],
                "形容词短语 Late essay 后作主语核心名词，-mit 变名词把 t 换为双 s 加 -ion -> submission（提交、呈递）。",
                error_tag="double_consonant",
            ),
            _root_gap_entry(
                "mit", 6, "transfer",
                "气候话题高频名词拼写产出（emit -> emission / emissions）",
                "Electrifying port cranes achieved a forty-percent cut in carbon dioxide ____ within two years. (derive from: emit)",
                [["emissions", "emission"]],
                "carbon dioxide emissions（二氧化碳排放量，学术语境常作复数 emissions 或抽象单数 emission），注意双 s 拼写！",
                error_tag="double_consonant",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 mit / miss = 送出、放行（排放 vs 传播 & permit vs permission 可数性陷阱）",
            "coreFormula": "emit->emission(s) 排放光热气体 | transmit->transmission 传播疾病/信号 | submit->submission 提交 | admit->admission 准入/承认 | permit(可数证件) vs permission(不可数许可)",
            "pitfallSummaryZh": "听力填空大坑：有不定冠词 a 必填可数名词 permit（a work/parking permit），无冠词表抽象准许填不可数 permission；过去式一律双写 t（emitted/submitted），名词一律双 s（emission/submission）。",
            "variants": [
                make_variant(
                    "root_mit_v1",
                    "听力 Section 1 题干写 'Applicants must apply for a temporary ____ at reception.'（限填一词），语法上唯一合法的同根词是？",
                    "permit",
                    [
                        ("permission", "permission 是绝对不可数名词，前面出现了不定冠词 a，填 permission 会造成严重的可数性语法冲突！", "core:grammar_g01"),
                        ("permitted", "不定冠词 a 与形容词 temporary 后接介词 at，槽位必须填单数可数名词而非过去分词 permitted。", "core:grammar_g01"),
                        ("permittion", "英语中根本不存在 permittion 这一拼写（不可数名词拼为 permission，可数许可证拼为 permit）。", "silent_letter"),
                    ],
                    "前面有不定冠词 a + 形容词 temporary，锁定单数可数名词 permit（临时通行证/许可证）！",
                    speak_text="Applicants must apply for a temporary permit at the main reception desk.",
                    example_sentence="Visitors must display a temporary parking permit at the gate.",
                    example_zh="访客必须在大门处出示临时停车许可证。",
                ),
                make_variant(
                    "root_mit_v2",
                    "区分 emission、transmission 与 admission：'Better ventilation curbed airborne virus ____, while free museum ____ boosted weekend visits.' 选？",
                    "transmission / admission",
                    [
                        ("emission / submission", "病毒在人与人之间通过空气“传播传染”固定用 transmission（emission 指烟囱排废气），且博物馆免费入场门票用 free admission。", "synonym_paraphrase"),
                        ("admission / transmission", "通风系统遏制的是空气病毒“传播（transmission）”，让周末客流上升的是博物馆免费“入场（admission）”，两词填反。", "synonym_paraphrase"),
                        ("permission / omission", "通风无法遏制病毒“许可”，且博物馆免费开放的固定表达是 free admission 而非 omission。", "synonym_paraphrase"),
                    ],
                    "airborne virus transmission 指“空气病毒传播”；free museum admission 指“博物馆免费入场/免门票”。",
                    example_sentence="Improved cabin ventilation curbed airborne virus transmission during flights.",
                    example_zh="机舱通风的改善遏制了飞行途中的空气病毒传播。",
                ),
                make_variant(
                    "root_mit_v3",
                    "检查下列句中 -mit 家族过去式拼写，哪一项完全正确无误？",
                    "The factory admitted that old boilers had emitted excess sulphur before engineers submitted the upgrade plan.",
                    [
                        ("The factory admited that old boilers had emited excess sulphur before engineers submited the upgrade plan.", "admit、emit、submit 重音均在末音节闭音节 -mit 上，加 -ed 变过去式必须全部双写字母 t！", "double_consonant"),
                        ("The factory admitted that old boilers had emmited excess sulphur before engineers submmited the upgrade plan.", "应当双写的是词尾辅音字母 t（emitted / submitted），而不是词根首辅音字母 m！", "double_consonant"),
                        ("The factory admissted that old boilers had emissted excess sulphur before engineers submissted the plan.", "把名词词干 -miss- 错误混入了规则动词过去式变形之中。", "silent_letter"),
                    ],
                    "admitted · emitted · submitted · permitted · transmitted 五大高频过去式无一例外全部双写末字母 t。",
                    example_sentence="Coal power plants emitted vast quantities of carbon dioxide last century.",
                    example_zh="燃煤发电厂在上个世纪排放了大量二氧化碳。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [13] ven (来到、到来)
    # -------------------------------------------------------------------------
    "ven": {
        "affixMatrixNoteZh": "拉丁词根 ven / vent（来到、走来）：pre-（赶在坏事发生前先一步到场挡住 -> prevent 预防阻止 / prevention）、in-（走入未知领域碰见新事物 -> invent 发明创造）、e-（从过程中走出来的结果 -> event 大事事件 / eventually 最终终于）、inter-（走到两方中间来 -> intervene 干预介入 / intervention）、con-（众人从四面八方走到一起开会 -> convene 召集开会 / convention 大会·国际公约·传统习俗 / conventional 传统的·常规的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "ven", 1, "locate", "morpheme_logic",
                "多义链条词源贯通（con- + ven -> convene -> convention -> conventional）",
                "众人“走到一起（con- + ven）”开会叫 convene，为什么名词 convention 既表“大型会议/国际公约”，其形容词 conventional 却表“传统的、常规守旧的”？",
                "众人聚会共同商定并长期共同遵守的约定俗成做法，即演变为“常规与传统”",
                [
                    ("因为前缀 con- 表彻底否定，专门指代从未在历史上出现过的颠覆性新发明", "“颠覆性发明”对应 in- + vent（invention），而 conventional 恰恰是 novel / innovative（新颖创新的）的反义词！", "synonym_paraphrase"),
                    ("因为词根 vent 源自狂风吹拂，专指自然灾害发生后政府采取的紧急医疗干预", "“紧急医疗干预介入”对应 inter- + vent + -ion（medical intervention），与风口无关。", "synonym_paraphrase"),
                    ("因为后缀 -tional 专表时间终点，指漫长实验历经波折后终于迎来的最终结局", "“历经漫长过程最终终于”对应副词 eventually（e- + vent + -ually），并非 conventional。", "synonym_paraphrase"),
                ],
                "con-（共同）+ vent（来到一块）-> 聚在一起开的会是“大会”，会上签的协议是“国际公约”，大家约定俗成的老规矩就是“习俗惯例 -> conventional（传统的、常规的）”。",
            ),
            _root_mcq_entry(
                "ven", 2, "locate", "morpheme_logic",
                "前缀空间位置拆解（pre- + vent vs inter- + ven）",
                "对比 prevent（pre- 在前 + vent 来）与 intervene（inter- 在中间 + ven 来），两者处理危机的空间时机有何差异？",
                "prevent 是赶在危机发生之前提前阻断，intervene 是在事态发展中途走入双方或进程之间介入干预",
                [
                    ("prevent 是在危机结束后事后召集庆功大会，intervene 是从零开始发明全新机械装置", "召集大会对应 convene，发明新装置对应 invent，完全背离了 pre-（在前）与 inter-（在中间）的方向。", "synonym_paraphrase"),
                    ("prevent 是顺其自然放任事态最终缓慢平息，intervene 是遵循几百年不变的传统耕作惯例", "最终平息涉及副词 eventually，遵循传统惯例对应 conventional farming，均非阻断与干预。", "synonym_paraphrase"),
                    ("两者语法完全相同，均为及物动词且可直接写成 intervene chronic diseases 表预防慢性病", "prevent 是及物动词（prevent diseases），而 intervene 是不及物动词（需接 in/between，不能直接接疾病宾语）！", "core:verb_valency"),
                ],
                "pre-（抢先一步堵在前面）-> prevent（及物：预防、阻止）；inter-（切入中间）-> intervene（不及物：介入、干预，常接 in）。",
            ),
            _root_mcq_entry(
                "ven", 3, "discriminate", "sibling_contrast",
                "同根高频反义语境辨析（conventional vs inventive / intervention vs convention）",
                "句子 'Organic orchards avoid ____ synthetic pesticides and instead rely on early biological ____ against pests.' 依次应选？",
                "conventional / intervention",
                [
                    ("eventually / prevention", "avoid 后修饰名词短语 synthetic pesticides 需用形容词而非副词 eventually；且 biological intervention（生物干预防治）更契合 against pests。", "core:grammar_g01"),
                    ("intervening / convention", "有机果园规避的是“常规传统的（conventional）”合成农药，且靠早期生物“国际公约（convention）”治虫搭配不通。", "synonym_paraphrase"),
                    ("preventive / convene", "避免“预防性的农药”逻辑不通（农民规避的是常规化学农药），且形容词 biological 后需名词而非动词原形 convene。", "core:grammar_g01"),
                ],
                "conventional synthetic pesticides / fertilisers 是农业生态阅读经典词伙，指“常规/传统化学农药化肥”；early biological intervention 指“早期生物防治干预”。",
            ),
            _root_mcq_entry(
                "ven", 4, "discriminate", "sibling_contrast",
                "同根正式动词辨析（convene vs intervene vs prevent vs invent）",
                "句子 'The emergency committee will ____ on Monday morning to review flood defences, and central banks may ____ if markets panic.' 依次应选？",
                "convene / intervene",
                [
                    ("invent / prevent", "委员会周一上午是“召开集结会议（convene）”而非不及物地“发明”，且 prevent 是及物动词，后无宾语时不能单独悬空收尾。", "core:verb_valency"),
                    ("intervene / conventional", "情态动词 may 后必须接动词原形 intervene，不能接形容词 conventional。", "core:grammar_g01"),
                    ("prevent / convene", "prevent 后缺宾语无法表达委员会“开会集结”，市场恐慌时央行采取的是“入市干预（intervene）”。", "core:verb_valency"),
                ],
                "委员会/峰会“召开、召集聚会”用正式动词 convene；央行或调解方在危机中“出手干预介入”用不及物动词 intervene。",
            ),
            _root_gap_entry(
                "ven", 5, "transform",
                "名词转时间衔接副词派生（event -> eventually）",
                "After three failed prototypes, the desalination team ____ engineered a membrane resistant to salt build-up. (derive from: event)",
                [["eventually"]],
                "前有经历三次失败的时间铺垫 After three failed prototypes，主语 team 与过去式谓语 engineered 之间填副词 eventually（最终、终于）。",
            ),
            _root_gap_entry(
                "ven", 6, "transfer",
                "动词转抽象名词派生（prevent -> prevention）",
                "Public health budgets increasingly prioritise chronic disease ____ over costly late-stage hospital treatment. (derive from: prevent)",
                [["prevention"]],
                "与后文 hospital treatment（后期住院治疗）对称，名词定语 chronic disease 后填抽象名词 prevention（疾病预防）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 ven / vent = 来到（预防·介入干预·大会公约与常规传统）",
            "coreFormula": "pre-->prevent/prevention 预防(prevent sb from doing) | inter-->intervene/intervention 介入干预(不及物,接in) | con-->convene 召开 / convention 公约·大会 / conventional 常规传统的 | eventually 最终",
            "pitfallSummaryZh": "写作高频坑：conventional 意为“传统的、常规老套的”（绝不是“方便的 convenient”！）；intervene 是不及物动词（intervene in a crisis），不能直接加宾语。",
            "variants": [
                make_variant(
                    "root_ven_v1",
                    "中国考生极易混淆形近词 conventional 与 convenient：'High-speed rail is ____ for commuters, outperforming ____ diesel trains.' 应选？",
                    "convenient / conventional",
                    [
                        ("conventional / convenient", "高铁对通勤者而言是“便利方便的（convenient）”，被它超越的老式内燃机火车才是“传统常规的（conventional）”，两词彻底用反！", "synonym_paraphrase"),
                        ("convention / intervention", "系动词 is 后及名词短语 diesel trains 前均需要形容词，不能填入两个抽象名词。", "core:grammar_g01"),
                        ("eventually / preventive", "is 后不能单独用时间副词 eventually 作表语描述高铁便利性，老式柴油列车也不叫预防性列车。", "core:grammar_g01"),
                    ],
                    "convenient 指“省时便利的”；conventional（来自 convention 惯例传统）指“传统的、常规守旧的（如 conventional energy / medicine / weapons）”。",
                    example_sentence="Solar microgrids offer a cleaner alternative to conventional diesel generators.",
                    example_zh="太阳能微电网为传统的柴油发电机提供了一种更清洁的替代方案。",
                ),
                make_variant(
                    "root_ven_v2",
                    "检查动词 intervene 与 prevent 的句法搭配，下列哪一句完全符合标准学术语法？",
                    "Early speech therapy can prevent reading delays, so specialists intervene in high-risk cases promptly.",
                    [
                        ("Early speech therapy can intervene reading delays, so specialists prevent in high-risk cases promptly.", "把不及物动词 intervene 当成及物动词接 delays，又把及物动词 prevent 当成不及物接 in，配价彻底颠倒！", "core:verb_valency"),
                        ("Early speech therapy can prevent from reading delays without any specialist intervention.", "prevent 作“预防某疾病/问题”时直接接宾语 prevent reading delays（只有“阻止某人做某事”才写 prevent sb from doing）。", "core:verb_valency"),
                        ("Specialists were intervened the reading delays before the international convention convened.", "intervene 是不及物动词，既无被动语态 were intervened，更不能后面再接名词宾语。", "core:passive_voice"),
                    ],
                    "prevent 是及物动词（prevent delays / prevent sb from doing）；intervene 是不及物动词，必须搭配介词 intervene in...。",
                    example_sentence="Regulators intervened in the wholesale power market to curb extreme price spikes.",
                    example_zh="监管机构介入批发电力市场以遏制极端价格飙升。",
                ),
                make_variant(
                    "root_ven_v3",
                    "国际环境阅读写 'Forty nations ratified the maritime convention in Geneva.'，句中 convention 的准确词义是？",
                    "多国政府正式签署批准的国际公约或协定",
                    [
                        ("延续数百年未经成文立法的民间传统风俗", "搭配 ratified（正式批准生效）与 Forty nations（四十个国家），此处的 convention 专指具有法律效力的“国际公约”而非民间风俗。", "synonym_paraphrase"),
                        ("瑞士工程师最新发明的海洋清洁动力涡轮机", "技术“新发明”对应同根词 invention（in- + vent + -ion），并非 convention。", "synonym_paraphrase"),
                        ("联合国安全部队对公海渔业冲突的武装介入", "冲突“介入干预”对应同根词 intervention（inter- + vent + -ion）。", "synonym_paraphrase"),
                    ],
                    "ratify / sign an international convention 是外交与环保阅读核心搭配，意为“批准/签署一项国际公约”。",
                    example_sentence="Delegates signed an international convention protecting migratory seabirds.",
                    example_zh="代表们签署了一项保护迁徙海鸟的国际公约。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [14] press (压、按、挤)
    # -------------------------------------------------------------------------
    "press": {
        "affixMatrixNoteZh": "拉丁词根 press（按、压、挤）：press + -ure -> pressure（压力·压强）；ex-（把内心想法向外挤出 -> express 表达 / expression 表达·神情）、im-（向内深深印入脑海 -> impress 留下印象 / impression / impressive）、de-（向下压低 -> depress 使低迷沮丧 / depression 抑郁症·经济萧条）、com-（向一起挤压缩小体积 -> compress 压缩）、sub-/sup-（向下死死按住不让冒头 -> suppress 压制·抑制·隐瞒）。",
        "tieredDrills": [
            _root_mcq_entry(
                "press", 1, "locate", "morpheme_logic",
                "前缀方向与经济医学多义拆解（de- + press -> depress / depression）",
                "前缀 de- 表“向下压低”，为什么名词 depression 在心理学指“抑郁症”，在宏观经济学指“大萧条”，在气象地理学还指“低气压/洼地”？",
                "情绪、经济活力、大气压或地势被“向下压入低谷凹陷状态”的统一空间隐喻",
                [
                    ("把分散的数据文件“向内挤压紧缩”以节省硬盘存储空间的算法", "“向中心挤压紧缩体积或文件大小”对应前缀 com-（compress / compression），而非向下压低的 de-。", "synonym_paraphrase"),
                    ("把内心的真实情感“向外挤出流露”在面部神情或言辞之中的过程", "“由内向外挤出表达”对应前缀 ex-（expression），与陷入低谷的 depression 方向相反。", "synonym_paraphrase"),
                    ("宏伟的石造穹顶在游客脑海中“深深烙下”赞叹印记的视觉震撼感", "“向心智内压出深刻印记”对应前缀 im-（impression / impressive）。", "synonym_paraphrase"),
                ],
                "de-（向下）+ press（压）+ -ion = 无论心情低落（抑郁）、经济低迷（萧条）、气压走低（低压气旋）还是地面下陷（洼地），本质全是“向下压低”。",
            ),
            _root_mcq_entry(
                "press", 2, "locate", "morpheme_logic",
                "前缀挤压方向拆解（com- + press vs sup- + press）",
                "对比 compress（com- 往一块压）与 suppress（sub-/sup- 往下按住不放），两者在学术语境中的动作目的一目了然：",
                "compress 是把气体或图像“压缩变紧”，suppress 是把咳嗽、火势或不利真相“压制隐瞒”",
                [
                    ("compress 是公开自由表达个人政见，suppress 是给评审专家留下极佳印象", "公开表达观点对应 express，留下深刻好印象对应 impress，均与挤压或压制无关。", "synonym_paraphrase"),
                    ("compress 是使海滨旅游消费持续低迷，suppress 是测量自来水管道内部压强", "使消费低迷萎靡对应 depress，管道内部水压对应名词 pressure。", "synonym_paraphrase"),
                    ("两者完全同义可随意互换，压缩音频文件既可写 compress audio 也可写 suppress audio", "suppress audio 意为“消音屏蔽掉某段声音不让其发出”，而压缩文件体积只能用 compress audio files！", "synonym_paraphrase"),
                ],
                "com-（聚拢）+ press = compress（物理或数字体积压缩）；sup-（按在底下不准冒头）+ press = suppress（抑制症状、镇压动乱、隐瞒报告）。",
            ),
            _root_mcq_entry(
                "press", 3, "discriminate", "sibling_contrast",
                "同根动词精准辨析（suppress vs compress vs depress vs express）",
                "句子 'Immune-modulating drugs temporarily ____ inflammation, while lossless algorithms ____ medical scan files for archiving.' 依次应选？",
                "suppress / compress",
                [
                    ("compress / suppress", "免疫药物是“抑制压制（suppress）”炎症反应而非把炎症压缩存档，无损算法则是“压缩（compress）”扫描文件体积。", "synonym_paraphrase"),
                    ("express / impress", "药物治疗目的不是把炎症“表达出来（express）”，归档算法也不是为了“打动（impress）”扫描文件。", "synonym_paraphrase"),
                    ("depression / pressure", "主句主语 drugs 与从句主语 algorithms 后均缺限定谓语动词，不能填抽象名词。", "core:grammar_g01"),
                ],
                "suppress inflammation / symptoms 是医学阅读高频词伙（抑制炎症/症状）；compress files / gas 是工程计算机高频词伙（压缩文件/气体）。",
            ),
            _root_mcq_entry(
                "press", 4, "discriminate", "sibling_contrast",
                "同根动词在经济语境辨析（depress vs impress vs express）",
                "句子 'Prolonged wet summers often ____ seaside retail sales, even when resorts boast ____ indoor aquariums.' 依次应选？",
                "depress / impressive",
                [
                    ("impress / depressive", "漫长阴雨夏季只会“打击压低（depress）”海滨零售额而不会“打动销售额”，且度假村引以为傲的水族馆是“令人赞叹的（impressive）”而非抑郁的。", "synonym_paraphrase"),
                    ("compress / expression", "阴雨天气不会对零售额做物理“体积压缩”，且修饰名词短语 indoor aquariums 需要形容词而非名词 expression。", "core:grammar_g01"),
                    ("suppress / impression", "boast 后修饰复数名词 indoor aquariums 必须填形容词 impressive，不能填单数抽象名词 impression。", "core:grammar_g01"),
                ],
                "depress spending / wages / prices 在经济学阅读中极高频，意为“使（消费、工资或价格）低迷下挫”；impressive 意为“令人赞叹的、壮观的”。",
            ),
            _root_gap_entry(
                "press", 5, "transform",
                "动词转形容词派生（impress -> impressive）",
                "Solar desalination plants achieved an ____ reduction in energy cost within five years. (derive from: impress)",
                [["impressive"]],
                "不定冠词 an 与单数名词 reduction 之间锁定以元音音素开头的形容词 -> impressive（令人印象深刻的、显著可观的）。",
            ),
            _root_gap_entry(
                "press", 6, "transfer",
                "动词转抽象名词派生（express -> expression）",
                "Constitutional scholars view freedom of ____ as a cornerstone of open academic inquiry. (derive from: express)",
                [["expression"]],
                "介词 of 后作不可数抽象名词，freedom of expression 固定表“言论与表达自由”。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 press = 压、按、挤（压低经济·压缩体积·压制症状与真相）",
            "coreFormula": "ex-->express/expression 表达 | im-->impress/impression/impressive 深刻印象 | de-->depress 使低迷 / depression 抑郁·萧条 | com-->compress 压缩 | sup-->suppress 抑制·隐瞒",
            "pitfallSummaryZh": "经济语境 depress wages/sales 表“压低工资/使销量低迷”；切勿混淆缩小体积的 compress（压缩气体/文件）与按住不让冒头的 suppress（抑制炎症/隐瞒证据）。",
            "variants": [
                make_variant(
                    "root_press_v1",
                    "财经阅读写 'High interest rates tend to depress housing construction.'，句中 depress 的准确含义是？",
                    "抑制并压低住房建设的市场活跃度，使其陷入低迷",
                    [
                        ("使建筑工人患上需要临床心理治疗的季节性抑郁症", "宾语是宏观产业名词 housing construction（住房建设）而非个人，此处取经济“压低、使不景气”之义。", "synonym_paraphrase"),
                        ("用重型液压机械把建筑废料挤压成高密度再生砖块", "物理“挤压紧缩体积”对应同根动词 compress，而非经济下行语境的 depress。", "synonym_paraphrase"),
                        ("向社会公众高调表达对房地产开发项目的乐观赞赏", "公开“表达观点”对应 express，“赞赏佩服”对应 be impressed by，皆与高利率抑制建房相反。", "synonym_paraphrase"),
                    ],
                    "depress + 价格/工资/消费/建设规模，在雅思阅读中恒表“使……低迷、压低、削弱活跃度”。",
                    example_sentence="High interest rates tend to depress housing construction.",
                    example_zh="高利率往往会使住房建设陷入低迷。",
                ),
                make_variant(
                    "root_press_v2",
                    "区分 suppress 与 compress：'Turbines ____ intake air to high ____, while woodland patrols ____ small brush fires early.' 依次应填？",
                    "compress / pressure / suppress",
                    [
                        ("suppress / impression / compress", "涡轮发动机是把进气“压缩（compress）”至高压强（high pressure），护林队则是尽早“扑灭压制（suppress）”灌木小火。", "synonym_paraphrase"),
                        ("depress / expression / impress", "发动机进气需要增压而非减压，林火防控是压制火苗而非“给火苗留下深刻印象（impress）”。", "synonym_paraphrase"),
                        ("express / depression / suppress", "Turbines express intake air to high depression 既违背工程增压原理又用错全部词汇。", "synonym_paraphrase"),
                    ],
                    "compress air to high pressure（将空气压缩至高压）；suppress fires（压制扑灭初期火势）。",
                    example_sentence="Early rainfall helped rangers suppress smouldering peat fires.",
                    example_zh="及时的降雨帮助护林员压制住了阴燃的泥炭火。",
                ),
                make_variant(
                    "root_press_v3",
                    "表达“整洁的港口街道给海外游客留下了积极的第一印象”，'Clean harbour streets create a positive first ____ on visitors' 选？",
                    "impression",
                    [
                        ("impressive", "不定冠词 a、形容词 positive 与序数词 first 之后接介词 on，槽位必须填单数名词 impression 而非形容词。", "core:grammar_g01"),
                        ("depression", "a positive first depression（积极的第一次萧条/抑郁）正负感情色彩直接冲突。", "synonym_paraphrase"),
                        ("compression", "compression 意为“物理或数字压缩”，不能搭配 create a...on visitors 表观感印象。", "synonym_paraphrase"),
                    ],
                    "create / leave a positive impression on sb 是口语与写作高频词伙，意为“给某人留下积极良好的印象”。",
                    example_sentence="Clean harbour streets create a positive first impression on overseas visitors.",
                    example_zh="整洁的港口街道给海外游客留下了积极的第一印象。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [15] form (形状、构成)
    # -------------------------------------------------------------------------
    "form": {
        "affixMatrixNoteZh": "拉丁词根 form（形状、形态）：trans-（跨形态彻底改观 -> transform / transformation 彻底变革转型）、in-（在心智内赋予清晰形态 -> inform 告知通知 / information 不可数：信息）、re-（重塑不合理旧形态 -> reform 改革改良）、uni-（单一统一形态 -> uniform 制服·均匀一致的）、per-（把形式从头到尾完整呈现出来 -> perform 履行·表现·演出 / performance 性能·表现）；form + -al -> formal（正式的）/ informal（非正式的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "form", 1, "locate", "morpheme_logic",
                "前缀与多词性拆解（uni- + form -> uniform）",
                "拉丁数词前缀 uni- 表“单一、一致（如 unique）”，词根 form 表“形态”，阅读句 'Sensor readings remained uniform across all six depths.' 中 uniform 的词性与词义是？",
                "形容词：在各个水深处保持“均匀一致的、整齐划一的”",
                [
                    ("可数名词：发给六名深海潜水员统一穿着的蓝色防水制服", "虽然作名词可指“制服校服”，但在系动词 remained 后作表语修饰读数 readings，必须取形容词“均匀一致的”！", "core:grammar_g01"),
                    ("形容词：未经官方校准、仅限于内部茶歇讨论的非正式随意的", "“非正式的、随和日常的”对应否定前缀 in- + formal（informal），不含数词前缀 uni-。", "synonym_paraphrase"),
                    ("及物动词：彻底颠覆并重塑海洋温度传感器的传统硬件形态", "“彻底改变形态使改观”对应及物动词 transform（trans- 跨形态），而非形容词 uniform。", "core:grammar_g01"),
                ],
                "uni-（单一相同）+ form（形态）-> 作名词是全员同款的“制服”，作形容词在理工与地理阅读中高频表“均匀的、一致相同的（uniform temperature / thickness）”。",
            ),
            _root_mcq_entry(
                "form", 2, "locate", "morpheme_logic",
                "前缀程度对比拆解（trans- + form vs re- + form）",
                "同样改变原有形态，transform（trans- 跨越）与 reform（re- 重新）在社会科技语境中的语义重心有何不同？",
                "transform 强调本质面貌“彻底改观蜕变”，reform 强调对制度弊端进行“改革改良”",
                [
                    ("transform 专指把日常便装换成正式礼服，reform 专指在舞台上完整演奏交响乐", "正式礼服涉及形容词 formal，舞台演出履行对应 perform（per- + form）。", "synonym_paraphrase"),
                    ("transform 专指提前打电话通知学校办公室，reform 专指收集不可数的统计信息", "通知告知某人对应 inform sb of sth，不可数资料信息对应 information。", "synonym_paraphrase"),
                    ("两者均只能作不可数名词使用，前面绝对不能出现助动词 can 或情态动词 must", "transform 与 reform 均可直接作及物动词（can transform healthcare / must reform tax laws）！", "core:grammar_g01"),
                ],
                "trans-（跨到全新形态）-> transform（使彻底改观、发生质变转型）；re-（回炉修正缺陷）-> reform（改革教育、税制或法律体系）。",
            ),
            _root_mcq_entry(
                "form", 3, "discriminate", "sibling_contrast",
                "同根动词配价与语境辨析（inform vs perform vs transform vs reform）",
                "句子 'Tenants must ____ the housing office of any address change, while new thermal windows ____ well in winter.' 依次应选？",
                "inform / perform",
                [
                    ("perform / inform", "inform sb of sth（告知某机构某事）是专属双宾介词配价，而后半句保温窗在冬季“表现发挥良好（perform well）”是不及物用法。", "core:verb_valency"),
                    ("transform / formal", "transform the office of address change 搭配不通，且后半句主语 thermal windows 后缺谓语动词而非形容词 formal。", "core:grammar_g01"),
                    ("information / performance", "情态动词 must 后及从句主语 windows 后均缺限定谓语动词，不能填抽象名词。", "core:grammar_g01"),
                ],
                "inform A of B 固定表“通知/告知 A 关于 B 的情况”；perform well / reliably 表机器、材料或选手“性能表现优异”。",
            ),
            _root_mcq_entry(
                "form", 4, "discriminate", "sibling_contrast",
                "同根语体色彩辨析（formal vs informal vs uniform）",
                "句子 'Ideas first floated during an ____ coffee chat later became a ____ written proposal submitted to the dean.' 依次应填？",
                "informal / formal",
                [
                    ("formal / informal", "午休喝咖啡闲聊属于“非正式随意的（informal）”，最终呈交院长的书面提案才是“正式规范的（formal）”，语体顺序颠倒。", "synonym_paraphrase"),
                    ("uniform / information", "不定冠词 an 后需接元音音素开头的词（uniform 以半元音 /juː/ 开头只能配 a uniform！），且第二空修饰 proposal 需形容词。", "core:grammar_g01"),
                    ("reformed / performance", "喝咖啡闲聊不叫“被改革过的闲聊”，且 written proposal 前需形容词 formal 而非名词 performance。", "synonym_paraphrase"),
                ],
                "注意语音冠词细节：an informal chat（非正式闲聊）对比 a formal written proposal（正式书面提案）；顺记 uniform 发 /ˈjuːnɪfɔːm/ 故用 a uniform！",
            ),
            _root_gap_entry(
                "form", 5, "transform",
                "动词转抽象名词派生（transform -> transformation）",
                "Cloud computing has driven a fundamental ____ in how regional hospitals share diagnostic scans. (derive from: transform)",
                [["transformation"]],
                "不定冠词 a 与形容词 fundamental 后接介词 in，槽位锁定单数抽象名词 transformation（根本性变革与转型）。",
            ),
            _root_gap_entry(
                "form", 6, "transfer",
                "动词转工程性能名词派生（perform -> performance）",
                "Routine blade cleaning keeps offshore wind turbine ____ at peak efficiency throughout winter. (derive from: perform)",
                [["performance"]],
                "名词串 offshore wind turbine 后作及物动词 keeps 的核心宾语，表设备“运行性能、工作表现”填不可数名词 performance。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 form = 形状、构成（变革转型·不可数 information·a uniform 冠词与性能表现）",
            "coreFormula": "trans-->transform/transformation 彻底变革 | in-->inform sb of sth / information(不可数) | re-->reform 改革 | a uniform 制服·均匀的 | per-->perform/performance 性能表现",
            "pitfallSummaryZh": "两大高频语法雷：① information 是绝对不可数名词（严禁写 informations 或 an information）；② uniform 首音素为辅音半元音 /j/，前面必须用 a uniform 而非 an！",
            "variants": [
                make_variant(
                    "root_form_v1",
                    "检查 information 与 uniform 的冠词和可数性语法，下列哪一句完全正确？",
                    "Every station guard wears a blue uniform and provides accurate travel information.",
                    [
                        ("Every station guard wears an uniform and provides accurate travel informations.", "连踩两雷：uniform 发 /ˈjuː.../ 开头必须用 a 而非 an；information 绝对不可数，严禁加 -s！", "plural_omission"),
                        ("Every station guard wears a blue uniform and provides an useful travel information.", "useful 同样以 /j/ 开头用 a，且不可数名词 information 前绝不能用不定冠词 a/an（一条信息写 a piece of information）。", "core:grammar_g01"),
                        ("Every station guard wears uniformness and informs accurate travel informations.", "生造词且违反 inform 必须先接指人宾语（inform passengers of...）的及物配价规则。", "core:verb_valency"),
                    ],
                    "a uniform（辅音 /j/ 开头用 a）与不可数名词 information（无冠词 a/an、无复数 -s）是听力填空与写作必考细节。",
                    example_sentence="Staff wearing a blue uniform provide free travel information at the terminal.",
                    example_zh="身穿蓝色制服的工作人员在航站楼提供免费出行信息。",
                ),
                make_variant(
                    "root_form_v2",
                    "区分 transformation、reform 与 performance：'Battery breakthroughs improved vehicle ____ and accelerated the green ____ of freight.' 选？",
                    "performance / transformation",
                    [
                        ("information / uniformity", "电池技术突破提升的是车辆“运行性能（performance）”而非车辆信息，推动的是货运绿色“转型变革（transformation）”。", "synonym_paraphrase"),
                        ("informality / performer", "车辆工程突破与“非正式随意度”无关，且 the green performer of freight 搭配不通。", "synonym_paraphrase"),
                        ("performing / transforming", "名词定语 vehicle 后与形容词 the green 后接 of 均需纯正抽象名词，而非动名词/现在分词。", "core:grammar_g01"),
                    ],
                    "vehicle performance 指“车辆性能表现”；the green transformation of... 指“……的绿色转型变革”。",
                    example_sentence="Battery breakthroughs improved vehicle performance and accelerated the green transformation of freight.",
                    example_zh="电池技术的突破提升了车辆性能，并加速了货运行业的绿色转型。",
                ),
                make_variant(
                    "root_form_v3",
                    "动词 inform 在正式书信或学术写作中的标准搭配句式是？",
                    "Please inform the registry office of any change to your contact details.",
                    [
                        ("Please inform to the registry office about any change to your contact details.", "inform 是直接及物动词，后面紧接通知对象 the registry office，严禁画蛇添足插入介词 to！", "core:verb_valency"),
                        ("Please inform any change of your contact details to the registry office.", "inform 的直接宾语必须是“被告知的人或机构（inform sb of sth）”，不能把事情消息直接放在 inform 后作单宾语！", "core:verb_valency"),
                        ("Please information the registry office of any change to your contact details.", "祈使句 Please 后缺动词原形 inform，不能误用不可数名词 information 充当谓语。", "core:grammar_g01"),
                    ],
                    "牢记双宾介词公式 inform sb of sth（或 inform sb that...），直接接人作宾语，用 of 引出所告知事项。",
                    example_sentence="Please inform the registry office of any change to your contact details.",
                    example_zh="如果您的联系方式有任何变动，请通知注册办公室。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [16] dict (说、宣称、指明)
    # -------------------------------------------------------------------------
    "dict": {
        "affixMatrixNoteZh": "拉丁词根 dict（说、断言、指明）：pre-（在事情发生前提前说 -> predict 预测预报 / prediction / predictable 可预测的）、contra-（对着干反着说 -> contradict 反驳·与……相矛盾 / contradiction 矛盾抵触）、in-（用手指明说出 -> indicate 表明显示 / indication 迹象指示）、ver-（真实诚实地说 -> verdict 陪审团裁决·定论）；dict + -ate -> dictate（口述·发号施令支配决定）；dict + -ionary -> dictionary（词典）。",
        "tieredDrills": [
            _root_mcq_entry(
                "dict", 1, "locate", "morpheme_logic",
                "复合词根词源拆解（ver- + dict -> verdict）",
                "拉丁词素 ver- 表“真实、真相（如 verify 核实）”，词根 dict 表“说出宣称”，法庭与学术评估词汇 verdict 的本义是？",
                "查明真相后宣读的陪审团正式裁决或权威最终定论",
                [
                    ("两份官方调查报告之间出现的自相矛盾与数据冲突", "“反着说、互相抵触矛盾”对应前缀 contra-（contradiction），不含表真实的词素 ver-。", "synonym_paraphrase"),
                    ("气象卫星在台风登陆三天前提前发布的路径预报", "“在发生之前提前断言预测”对应前缀 pre-（prediction），并非事后查明真相的裁决。", "synonym_paraphrase"),
                    ("按字母顺序收录词汇拼写、音标与释义的工具书词典", "收录词汇话语的工具书对应后缀 -ionary（dictionary），与法庭裁决定论无关。", "synonym_paraphrase"),
                ],
                "ver（真实）+ dict（宣判说出）= 陪审团宣读真实认定的“裁决（reach a unanimous verdict）”，阅读中也常指专家对某技术的“最终评判定论”。",
            ),
            _root_mcq_entry(
                "dict", 2, "locate", "morpheme_logic",
                "非人主语支配隐喻拆解（dict + -ate -> dictate）",
                "dictate 字面指“口述命令”，在自然地理句 'Monsoon rainfall patterns dictate when lowland farmers transplant rice.' 中表示什么？",
                "客观自然条件像发号施令一样“决定、支配、左右”农事时机",
                [
                    ("低地农民拿着气象词典大声朗读并听写季风降雨术语", "把“支配决定（dictate）”与课堂“听写口述”混为一谈，降雨模式不可能开口朗读词典。", "synonym_paraphrase"),
                    ("季风降雨观测数据与早期古气候模型产生了直接矛盾抵触", "数据与旧理论“相矛盾反驳”对应及物动词 contradict（contra- 反着说），并非 dictate。", "synonym_paraphrase"),
                    ("早春花蕾绽放为气候变暖提供了一个模糊的间接迹象", "提供“迹象、指示表明”对应 indicate / indication，语气远比强力支配决定的 dictate 温和。", "synonym_paraphrase"),
                ],
                "在学术阅读与 Task 2 写作中，气候/预算/地理地形 + dictate + 从句/名词，是表达“客观因素严格决定、支配某事”的高分动词用法！",
            ),
            _root_mcq_entry(
                "dict", 3, "discriminate", "sibling_contrast",
                "同根科研论证动词辨析（contradict vs indicate vs predict vs dictate）",
                "句子 'New radiocarbon dates directly ____ the old textbook claim, whereas pollen layers clearly ____ a drier climate.' 依次应选？",
                "contradict / indicate",
                [
                    ("predict / dictate", "放射性碳测年是对古代遗存测年以“推翻反驳（contradict）”旧教材定论而非预报未来，花粉地层是“表明显示（indicate）”古气候较干燥。", "synonym_paraphrase"),
                    ("contradiction / indication", "主句主语 dates 与从句主语 layers 后均需限定谓语动词，不能填抽象名词后缀 -ion。", "core:grammar_g01"),
                    ("dictate / predictable", "测年数据不会“命令”旧教材，且副词 clearly 后需及物动词接宾语 a drier climate 而非形容词 predictable。", "core:grammar_g01"),
                ],
                "directly contradict earlier claims/theories 表“直接反驳旧观点/与旧说相矛盾”；clearly indicate... 表“清晰表明/显示……”。",
            ),
            _root_mcq_entry(
                "dict", 4, "discriminate", "sibling_contrast",
                "同根形容词与名词辨析（predictable vs prediction vs contradiction vs verdict）",
                "句子 'Unlike sudden earthquakes, tidal cycles follow a highly ____ rhythm governed by lunar gravity.' 应选哪个同根词？",
                "predictable",
                [
                    ("prediction", "不定冠词 a、程度副词 highly 与名词 rhythm 之间必须填入形容词定语，不能填抽象名词 prediction。", "core:grammar_g01"),
                    ("contradiction", "既违背形容词槽位要求，且受月球引力支配的潮汐节律是规律可循而非自相矛盾的。", "core:grammar_g01"),
                    ("verdict", "verdict 是名词“裁决定论”，无法受副词 highly 修饰去充当 rhythm 的前置形容词。", "core:grammar_g01"),
                ],
                "Unlike sudden earthquakes（与突发地震不同）提示反义对比：潮汐遵循高度“可预测的、有规律可循的（highly predictable）”节律。",
            ),
            _root_gap_entry(
                "dict", 5, "transform",
                "动词转抽象名词派生（contradict -> contradiction）",
                "Auditors flagged a glaring ____ between the company's green pledge and its rising coal use. (derive from: contradict)",
                [["contradiction"]],
                "不定冠词 a 与形容词 glaring 后接介词 between A and B，槽位锁定单数可数名词 contradiction（明显矛盾、言行抵触）。",
            ),
            _root_gap_entry(
                "dict", 6, "transfer",
                "动词转迹象名词派生（indicate -> indication）",
                "Rising lichen diversity on city tree bark gives a reliable ____ of cleaner urban air. (derive from: indicate)",
                [["indication"]],
                "gives a reliable ____ of... 锁定单数名词 indication（可靠的迹象、指标信号；动词去 e 加 -ion）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 dict = 说、宣称、指明（预测·反驳矛盾·迹象表明·客观支配·最终裁决）",
            "coreFormula": "pre-->predict/prediction/predictable 预测 | contra-->contradict/contradiction 与…矛盾(及物!) | in-->indicate/indication 表明·迹象 | dictate 支配决定 | verdict 裁决",
            "pitfallSummaryZh": "写作极高频介词冗余错误：contradict 是直接及物动词，必须直接写 A contradicts B（绝对禁止画蛇添足写 contradict with B！）。",
            "variants": [
                make_variant(
                    "root_dict_v1",
                    "检查动词 contradict 的及物语法规范，下列哪一句完全地道正确？",
                    "Recent satellite measurements directly contradict earlier assumptions about glacier melt.",
                    [
                        ("Recent satellite measurements directly contradict with earlier assumptions about glacier melt.", "受汉语“与……相矛盾”母语负迁移干扰误加了 with；contradict 是直接及物动词，严禁接 with！", "core:verb_valency"),
                        ("Recent satellite measurements are directly contradiction to earlier glacier assumptions.", "系动词 are 后不能既放副词 directly 又直接用单数抽象名词 contradiction 充当谓语。", "core:grammar_g01"),
                        ("Recent satellite measurements directly dictate with earlier assumptions about glacier melt.", "既用错词义（卫星测量是反驳旧假设而非向旧假设口述命令），又错加了介词 with。", "core:verb_valency"),
                    ],
                    "牢记：动词直接接宾语 A contradicts B；若用名词才搭配介词 a contradiction between A and B。",
                    example_sentence="Recent fossil measurements directly contradict earlier theories about dinosaur metabolism.",
                    example_zh="近期的化石测量结果直接反驳了早先关于恐龙新陈代谢的理论。",
                ),
                make_variant(
                    "root_dict_v2",
                    "句子 'Early frost gave a clear ____ of a harsh winter, yet accurate long-range storm ____ remains difficult.' 依次应选？",
                    "indication / prediction",
                    [
                        ("verdict / dictionary", "早霜提供的是严冬来临的自然“迹象（indication）”而非法庭裁决，气象难点在于远期风暴“预测（prediction）”而非词典。", "synonym_paraphrase"),
                        ("contradiction / predictable", "早霜预示寒冬顺理成章并非矛盾，且第二空作从句主语（接单数谓语 remains）必须用名词 prediction 而非形容词。", "core:grammar_g01"),
                        ("indicate / predict", "第一空冠词形容词 a clear 后、第二空形容词串 accurate long-range storm 后均需名词而非动词原形。", "core:grammar_g01"),
                    ],
                    "give a clear indication of... 表“给出……的明确迹象”；long-range storm prediction 表“远期风暴预测”。",
                    example_sentence="Early flower growth provides a clear indication of warmer springs.",
                    example_zh="花朵提早生长为春季变暖提供了明确的迹象。",
                ),
                make_variant(
                    "root_dict_v3",
                    "在句 'Safety regulations rather than aesthetic fashion dictate how aircraft cabins are wired.' 中，dictate 的同义替换是？",
                    "strictly determine and govern",
                    [
                        ("read aloud word for word in class", "主语是抽象法规 Safety regulations，不可能开口朗读，此处取“严格规定、决定支配”之义。", "synonym_paraphrase"),
                        ("openly question and directly refute", "质疑反驳对应 contradict，而安全法规是正面决定机舱布线标准而非反驳布线。", "synonym_paraphrase"),
                        ("casually guess without solid proof", "随意猜测与具备强制效力的航空安全法规（Safety regulations）语义截然相反。", "synonym_paraphrase"),
                    ],
                    "A dictates how B... 在学术读写中等价于 strictly determines / governs（严格决定、支配）。",
                    example_sentence="Local soil chemistry often dictates which native shrubs thrive on restored slopes.",
                    example_zh="当地土壤化学性质往往决定了哪些本土灌木能在修复后的山坡上茁壮成长。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [17] aud (听、声音)
    # -------------------------------------------------------------------------
    "aud": {
        "affixMatrixNoteZh": "拉丁词根 aud（听、倾听）：aud + -io -> audio（音频的·有声读物）；aud + -ience -> audience（听众·观众·读者受众）；aud + -ible -> audible（听得见的）/ inaudible（微弱到听不见的）；aud + -it -> audit（原指听取账目汇报 -> 财务审计·安全核查）/ auditor（审计员）；aud + -ition -> audition（试音·试镜）；aud + -itorium -> auditorium（礼堂·音乐厅观众席）。",
        "tieredDrills": [
            _root_mcq_entry(
                "aud", 1, "locate", "morpheme_logic",
                "历史词源跨界拆解（aud + -it -> audit / auditor）",
                "为什么与“听（aud）”同根的 audit 和 auditor 在现代商业与公共管理中分别表示“财务/合规审计”与“审计员”？",
                "古时核查官通过现场逐笔听取管账人口头报账来审查账目真伪",
                [
                    ("因为审计员的主要职责是在歌剧院大礼堂里测试音响混响分贝", "大礼堂空间对应场所后缀 -orium（auditorium），并非查核账目合规性的 audit。", "synonym_paraphrase"),
                    ("因为只有嗓音洪亮、通过声乐试音选拔的演员才有资格担任会计", "演员或歌手上台“试音、试镜”对应名词/动词 audition，与财务查账审计无关。", "synonym_paraphrase"),
                    ("因为审计报告通常使用超声波加密，人类耳朵完全听不见其内容", "“人耳听不见的”对应否定形容词 inaudible，完全曲解了账目听证核查的历史词源。", "synonym_paraphrase"),
                ],
                "中世纪查账称为“听账（hearing of accounts）”，故 aud（听取核实）+ -it 演变为现代商业与环保高频词 audit（独立审计、能耗核查）及 auditor（审计员）。",
            ),
            _root_mcq_entry(
                "aud", 2, "locate", "morpheme_logic",
                "场所与行为后缀拆解（audition vs auditorium vs audience）",
                "同样以词根 aud（听）为核心，后缀 -ience、-ition 与 -itorium 分别把词义锁定在哪三个类别上？",
                "audience 指群体“听众受众”，audition 指选拔“试音试镜”，auditorium 指建筑场所“大礼堂”",
                [
                    ("audience 指大礼堂建筑，audition 指财务审计员，auditorium 指免费语音导览器", "把指人集合名词、表演试音选拔与场馆后缀 -orium（如 planetarium 天文馆）全部错位张冠李戴。", "synonym_paraphrase"),
                    ("三词均为形容词，分别表示声音清晰可闻的、微弱不可闻的与立体环绕声的", "“听得见的/听不见的”形容词后缀是 -ible（audible / inaudible），这三词全都是名词（audition 兼作动词）！", "core:grammar_g01"),
                    ("audience 专指体育场看球观众，audition 专指年度税务审查，auditorium 专指录音文字稿", "体育场观赛观众是 spectators，税务审计是 audit，录音文字稿是 transcript。", "synonym_paraphrase"),
                ],
                "-ience 表集合受众（audience 听众/观众/目标读者）；-ition 表选拔动作（audition 试音/试镜）；-orium 表专用大厅场所（auditorium 礼堂）。",
            ),
            _root_mcq_entry(
                "aud", 3, "discriminate", "sibling_contrast",
                "同根形容词正反极性辨析（audible vs inaudible vs audio）",
                "句子 'Bats communicate using ultrasonic calls that remain completely ____ to human ears without specialised ____ sensors.' 依次应选？",
                "inaudible / audio",
                [
                    ("audible / auditorium", "蝙蝠超声波超出人耳听觉上限，对人耳而言是“听不见的（inaudible）”而非清晰可闻；且修饰 sensors 不能用礼堂名词 auditorium。", "synonym_paraphrase"),
                    ("audio / audible", "系动词 remain 与副词 completely 后需表能力属性的形容词 inaudible（audio 不作程度表语），且语境强调人耳直接听不见。", "core:grammar_g01"),
                    ("auditor / audition", "两处空格分别为系动词表语与名词前定语，不能填入审计员 auditor 与试音 audition。", "core:grammar_g01"),
                ],
                "ultrasonic calls（超声波叫声）对人耳而言“完全听不见” -> completely inaudible to human ears；specialised audio sensors 指专业声学音频传感器。",
            ),
            _root_mcq_entry(
                "aud", 4, "discriminate", "sibling_contrast",
                "校园与职场听力场景辨析（auditorium vs audition vs audit）",
                "校园听力通知 'The keynote lecture has been moved to the main ____ to seat a larger ____.' 依次应填？",
                "auditorium / audience",
                [
                    ("audition / auditor", "容纳更多听众的主题学术讲座应搬往“主礼堂（main auditorium）”而非搬去“试镜”，且容纳的是大批听众（audience）而非单个审计员。", "synonym_paraphrase"),
                    ("audit / audio", "moved to the main audit（搬去主查账）场所搭配荒谬，且不定冠词 a larger 后需集合名词 audience 而非音频定语 audio。", "core:grammar_g01"),
                    ("audience / auditorium", "把场所（搬往主礼堂 auditorium）与容纳人群（坐下更大规模听众群 a larger audience）顺序颠倒。", "synonym_paraphrase"),
                ],
                "move the lecture to the main auditorium（将讲座移至主礼堂）以容纳 a larger audience（更大规模的听众群体），是雅思听力校园场景经典原句框架。",
            ),
            _root_gap_entry(
                "aud", 5, "transform",
                "形容词否定前缀派生（audible -> inaudible）",
                "From the back row of the unrenovated hall, the panel's quiet remarks were barely audible, prompting complaints; without microphones they became wholly [0] during heavy rain. (negate: audible)",
                [["inaudible"]],
                "前句铺垫没有麦克风加上大雨噪音，wholly [0] 锁定否定前缀 in- + audible -> inaudible（完全听不见的）。",
            ),
            _root_gap_entry(
                "aud", 6, "transfer",
                "动词/名词派生指人职业词产出（audit -> auditor）",
                "An independent external ____ verified every grant receipt before the charity published its annual report. (derive from: audit)",
                [["auditor"]],
                "不定冠词 An、形容词 independent external 后作及物动词 verified（核实凭证）的指人主语，填入单数职业名词 auditor（外部独立审计员）。",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 aud = 听、声音（受众群体·可闻与不可闻·大礼堂·独立审计）",
            "coreFormula": "audio 音频 | audience 听众·目标受众 | audible 听得见的 <-> inaudible 听不见的 | auditorium 礼堂 | audition 试音试镜 | audit 审计核查 -> auditor 审计员",
            "pitfallSummaryZh": "阅读写作高频熟词僻义：target audience 不仅指现场听众，也泛指书籍/广告的“目标读者群或受众”；environmental / energy audit 指“环境/能耗合规审查”。",
            "variants": [
                make_variant(
                    "root_aud_v1",
                    "阅读环保管理段落出现 'The factory commissioned an independent energy audit.'，句中 energy audit 指？",
                    "对工厂能源消耗效率与排放账目开展的独立专项核查评估",
                    [
                        ("工厂在员工大礼堂举办的年度环保主题交响音乐会", "混淆了专项核查审查 audit 与音乐厅大礼堂 auditorium。", "synonym_paraphrase"),
                        ("利用高灵敏度麦克风对车间机器噪音开展的音频录制", "音频录制使用 audio recording，energy audit 评估的是水电燃气等能耗效率而非录声音。", "synonym_paraphrase"),
                        ("招聘环保宣传片配音演员时组织的现场声音试镜选拔", "配音演员试音选拔对应名词 audition，并非企业委托开展的能源审计 audit。", "synonym_paraphrase"),
                    ],
                    "audit 从财务“查账审计”广泛延伸至现代管理学的 safety audit（安全审查）与 energy audit（能源审计核查）。",
                    example_sentence="An independent energy audit identified three major heat leaks in the warehouse.",
                    example_zh="一项独立的能源审计查出了仓库中三处主要的热量泄漏点。",
                ),
                make_variant(
                    "root_aud_v2",
                    "区分 audible、inaudible 与 audio：'Visitors borrow a free ____ headset so the narrator's soft voice stays clearly ____ in busy galleries.' 选？",
                    "audio / audible",
                    [
                        ("audible / inaudible", "耳机设备定语固定说 audio headset（音频耳机），且戴耳机的目的是让解说声在嘈杂展厅里“清晰听得见（clearly audible）”而非听不见！", "synonym_paraphrase"),
                        ("inaudible / audio", "a free inaudible headset（一副听不见声音的免费耳机）违背导览常理，且 stays clearly 后需表语形容词 audible。", "core:grammar_g01"),
                        ("audition / auditorium", "两处槽位分别为设备类别定语与系动词 stays 的表语，不能填试镜与礼堂。", "core:grammar_g01"),
                    ],
                    "an audio headset / guide 指“语音导览耳机”；stay clearly audible 指“保持清晰可闻”。",
                    example_sentence="The museum provides a free audio guide so commentary remains clearly audible.",
                    example_zh="博物馆提供免费语音导览器，以便解说词保持清晰可闻。",
                ),
                make_variant(
                    "root_aud_v3",
                    "听力艺术院校场景 'Nervous violinists waited outside the ____ for their five-minute orchestra ____.' 依次应填？",
                    "auditorium / audition",
                    [
                        ("audition / auditorium", "小提琴手是在建筑场所“大礼堂（the auditorium）”门外等候，进去参加的是五分钟乐团“试音选拔（orchestra audition）”，位置与事件颠倒。", "synonym_paraphrase"),
                        ("auditor / audience", "waited outside the auditor（等在审计员外面）语义荒谬，五分钟个人选拔考核是 audition 而非整群听众。", "synonym_paraphrase"),
                        ("audit / audio", "艺术学院管弦乐团选拔演奏者不叫财务审计 audit，也不叫 five-minute orchestra audio。", "synonym_paraphrase"),
                    ],
                    "outside the auditorium（在大礼堂外）指明建筑空间；orchestra audition（管弦乐团试音考核）指明选拔活动。",
                    speak_text="Nervous violinists waited outside the auditorium for their five-minute orchestra audition.",
                    example_sentence="Twenty actors attended an afternoon audition inside the college auditorium.",
                    example_zh="二十名演员下午在学院礼堂内参加了试镜选拔。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [18] bio (生命、生物)
    # -------------------------------------------------------------------------
    "bio": {
        "affixMatrixNoteZh": "希腊词根 bio（生命、生物体）：bio + -logy -> biology（生物学）/ biological（生物的）/ biologist（生物学家）；bio + -graphy（写）-> biography（人物传记）；anti-（对抗抑制）+ bio + -tic -> antibiotic（抗生素）；bio + diversity（多样性）-> biodiversity（生物多样性）；bio + de-（向下分解）+ grad（级阶）+ -able -> biodegradable（可生物降解的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "bio", 1, "locate", "morpheme_logic",
                "三词素环保大词拆解（bio- + de- + grad + -able）",
                "把环保材料高频词 biodegradable 拆成 bio（微生物）+ de（向下拆解）+ grad（步骤层级）+ -able（能够……的），其精准含义是？",
                "能够被自然界细菌等微生物逐步分解为无害成分的可生物降解属性",
                [
                    ("能够杀灭或抑制人体内部致病细菌繁殖的强效广谱抗菌药理属性", "“对抗杀灭致病细菌的药物”对应前缀 anti- + bio + -tic（antibiotic 抗生素），不含分解词素 degrad-。", "synonym_paraphrase"),
                    ("详细记述某位杰出科学家生平经历与学术贡献的人物传记图书体裁", "“用文字书写（-graphy）某人一生经历”对应名词 biography（传记），与塑料降解无关。", "synonym_paraphrase"),
                    ("某片热带雨林中动植物与真菌物种极其繁多的高度生物多样性状态", "“物种丰富多元的状态”对应复合抽象名词 biodiversity，并非材料可自然分解属性。", "synonym_paraphrase"),
                ],
                "bio-（靠生物作用）+ degradable（可降级分解的）= biodegradable（可生物降解的），是环境类阅读与写作包装替代话题的核心词汇。",
            ),
            _root_mcq_entry(
                "bio", 2, "locate", "morpheme_logic",
                "希腊复合词根对比（bio + -logy vs bio + -graphy）",
                "同以希腊词根 bio（生命）开头，为什么 biology 指自然科学“生物学”，而 biography 却指人文图书“人物传记”？",
                "-logy 表“学科机理研究（研究生物生命）”，-graphy 表“书写记录（记录某人一生的生平）”",
                [
                    ("-logy 表“抗击杀灭病原体”，-graphy 表“农田灌木丛的物种多样性”", "抗击细菌对应 anti-（antibiotic），物种多样性对应 diversity（biodiversity），均非 -logy 与 -graphy 的本义。", "synonym_paraphrase"),
                    ("biology 专指海洋鱼类的迁徙生物钟，biography 专指用玉米淀粉制成的可降解餐盒", "生物钟是形容词搭配 biological clock，可降解材料是形容词 biodegradable。", "synonym_paraphrase"),
                    ("两词词义完全重合，在学术图书馆分类中既可把达尔文传记叫 biology 也可把细胞教材叫 biography", "混淆学科（biology 生物学）与生平作品（biography 人物传记）在听力填空与写作中属致命用词错误！", "synonym_paraphrase"),
                ],
                "古希腊语 bios 兼指“生物有机生命（-> biology 生物学）”与“人的一生历程（+ -graphy 书写 -> biography 人物传记；若加 auto- 自己则成 autobiography 自传）”。",
            ),
            _root_mcq_entry(
                "bio", 3, "discriminate", "sibling_contrast",
                "医疗与生态同根词辨析（antibiotic vs biodegradable vs biological）",
                "句子 'Replacing plastic film with ____ starch packaging cuts landfill waste, whereas overusing a broad-spectrum ____ breeds resistant superbugs.' 依次应选？",
                "biodegradable / antibiotic",
                [
                    ("antibiotic / biodegradable", "替代塑料薄膜减少填埋垃圾的是“可生物降解的（biodegradable）”淀粉包装，滥用诱发耐药超级细菌的则是“抗生素（antibiotic）”，两词颠倒。", "synonym_paraphrase"),
                    ("biologist / biography", "淀粉包装不能用指人名词“生物学家”修饰，医院滥用产生耐药菌的也不是一本“人物传记”。", "synonym_paraphrase"),
                    ("biodiversity / biology", "不定冠词 a 与形容词 broad-spectrum（广谱的）后需填可数药物名词 antibiotic，不能填学科名词 biology。", "core:grammar_g01"),
                ],
                "biodegradable packaging 指“可生物降解包装”；broad-spectrum antibiotic 指“广谱抗生素（overuse accelerates bacterial resistance）”。",
            ),
            _root_mcq_entry(
                "bio", 4, "discriminate", "sibling_contrast",
                "学科·学者·属性三词性辨析（biology vs biologist vs biological vs biography）",
                "句子 'A marine ____ warned that artificial harbour lights disrupt the ____ clock of nocturnal reef organisms.' 依次应填？",
                "biologist / biological",
                [
                    ("biology / biography", "不定冠词 A marine 后发出警告主语必须是“海洋生物学家（biologist）”而非学科名，且昼夜节律固定说 biological clock（生物钟）而非传记钟！", "core:grammar_g01"),
                    ("biological / biologist", "冠词 A 后缺指人单数名词主语 biologist，定冠词 the 与名词 clock 之间缺前置形容词 biological，词性完全填反。", "core:grammar_g01"),
                    ("biography / biodiversity", "一本传记（biography）不会作为海洋专家发出生态警告，且 the biodiversity clock 不符合英语固定术语。", "synonym_paraphrase"),
                ],
                "-ist 锁指人专家（a marine biologist 海洋生物学家）；-ical 锁属性形容词（the biological clock 生物钟 / biological pest control 生物防治）。",
            ),
            _root_gap_entry(
                "bio", 5, "transform",
                "环保写作核心复合名词产出（bio + diverse -> biodiversity）",
                "Preserving native woodland corridors is vital for maintaining regional ____ across fragmented farmland. (root: bio,不可数)",
                [["biodiversity"]],
                "maintaining regional ____ 表达维持区域“生物多样性”，填入不可数复合抽象名词 biodiversity（切勿拆写或加复数 -ies！）。",
                error_tag="synonym_paraphrase",
            ),
            _root_gap_entry(
                "bio", 6, "transfer",
                "材料环保属性形容词产出（bio + degrade -> biodegradable）",
                "Many coastal cafes now serve takeaway drinks in fully ____ plant-fibre cups instead of foam plastic. (root: bio)",
                [["biodegradable"]],
                "副词 fully 与名词短语 plant-fibre cups 之间修饰替代泡沫塑料的环保纸杯，填入形容词 biodegradable（可生物降解的）。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 bio = 生命、生物（生物钟·人物传记·抗生素耐药·生物多样性·可生物降解）",
            "coreFormula": "biology/biological/biologist 生物学·生物的·学家 | biography 传记 | antibiotic 抗生素 | biodiversity 生物多样性(不可数) | biodegradable 可生物降解的",
            "pitfallSummaryZh": "biodiversity 是不可数抽象名词（preserve biodiversity，严禁写 biodiversities！）；注意拼写 biodegradable 中间有字母 e（de- + grad + -able，勿漏写成 biodgradable）。",
            "variants": [
                make_variant(
                    "root_bio_v1",
                    "关于环保写作核心词 biodiversity 与 biodegradable 的用法，下列哪句完全准确规范？",
                    "Switching to biodegradable mulch films helps safeguard soil biodiversity on vegetable farms.",
                    [
                        ("Switching to biodegradable mulch films helps safeguard many soil biodiversities on vegetable farms.", "biodiversity（生物多样性）是不可数抽象名词，前面不能用 many，词尾更严禁变复数 biodiversities！", "plural_omission"),
                        ("Switching to antibiotic mulch films helps safeguard soil biography on vegetable farms.", "农田地膜使用的是“可生物降解地膜”而非抗生素地膜，保护的是土壤“生物多样性”而非土壤人物传记。", "synonym_paraphrase"),
                        ("Switching to biologist mulch films helps safeguard biological on vegetable farms.", "指人名词 biologist 不能作材料可降解属性定语，且及物动词 safeguard 后缺名词宾语（误留形容词 biological）。", "core:grammar_g01"),
                    ],
                    "biodegradable 作前置形容词修饰环保材料，soil / marine biodiversity 作不可数抽象名词宾语。",
                    example_sentence="Protecting ancient hedgerows helps preserve biodiversity across lowland farmland.",
                    example_zh="保护古老的树篱有助于维持低地农田的生物多样性。",
                ),
                make_variant(
                    "root_bio_v2",
                    "听力图书馆借阅对话说 'You will find Darwin's two-volume ____ on the history shelf, not in the marine ____ section.' 依次应填？",
                    "biography / biology",
                    [
                        ("biology / biography", "放在历史书架上、分上下两卷讲述达尔文生平的著作是“人物传记（biography）”，自然科学区才是“海洋生物学（marine biology）”。", "synonym_paraphrase"),
                        ("biologist / biological", "two-volume（两卷本的）修饰的是图书体裁 biography 而非专家本人，且 section 前作学科定语用名词 marine biology。", "synonym_paraphrase"),
                        ("antibiotic / biodiversity", "十九世纪博物学家达尔文的两卷本历史藏书不可能是“两卷本抗生素”。", "synonym_paraphrase"),
                    ],
                    "two-volume biography 指“两卷本人物传记”；marine biology section 指图书馆“海洋生物学专区”。",
                    speak_text="You will find Darwin's two-volume biography on the history shelf, not in the marine biology section.",
                    example_sentence="The historian published a definitive biography of the pioneering botanist.",
                    example_zh="这位历史学家出版了一部关于那位先驱植物学家的权威传记。",
                ),
                make_variant(
                    "root_bio_v3",
                    "医学阅读警告 'Prescribing an ____ for viral flu is ineffective and undermines ____ defences.' 依次应选？",
                    "antibiotic / biological",
                    [
                        ("biodegradable / biologist", "不定冠词 an 后接以元音开头的药物名词 antibiotic（biodegradable 以辅音 /b/ 开头且是形容词！），后空修饰 defences 用形容词 biological。", "core:grammar_g01"),
                        ("biography / biodiversity", "biography 以辅音 /b/ 开头不能配不定冠词 an，医生也不可能给流感患者开具一本传记。", "core:grammar_g01"),
                        ("biology / biodegradable", "an 后不能接辅音开头的不可数名词 biology，人体天然免疫防线也不叫可降解防线。", "core:grammar_g01"),
                    ],
                    "注意冠词细节：an antibiotic（元音 /ˌæn.../ 开头配 an）治疗细菌感染，对病毒性流感无效。",
                    example_sentence="Overusing a common antibiotic can accelerate bacterial resistance in hospitals.",
                    example_zh="过度使用常见抗生素会加速医院内的细菌耐药性。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [19] geo (地球、土地)
    # -------------------------------------------------------------------------
    "geo": {
        "affixMatrixNoteZh": "希腊词根 geo（地球、土地、大地）：geo + -graphy（描绘记录地表分布）-> geography（地理学·地形地貌）/ geographic / geographical（地理上的）；geo + -logy（深究地下岩层机理）-> geology（地质学）/ geological（地质岩层上的）/ geologist（地质学家）；geo + -metry（丈量土地面积角度）-> geometry（几何学）；geo + therm（热）+ -al -> geothermal（地热的、地热能的）。",
        "tieredDrills": [
            _root_mcq_entry(
                "geo", 1, "locate", "morpheme_logic",
                "希腊词素精准分界（geography 地表地理 vs geology 地下地质）",
                "中国学习者常混淆 geography（geo + -graphy）与 geology（geo + -logy），两者在自然科学阅读中的研究空间有何清晰分界？",
                "geography 描绘地表空间分布（气候·城市·版图），geology 探究地下岩层构造、断层与矿物演化",
                [
                    ("geography 专指计算三角形与圆锥体积的几何数学，geology 专指利用火山蒸汽发电的清洁能源", "丈量图形空间角度的“几何学”对应 geometry（-metry 测量），利用地下热能对应形容词 geothermal。", "synonym_paraphrase"),
                    ("geography 专指地下三千米深处的花岗岩断层年代，geology 专指国家行政边界与贸易港口区位", "把“地表人文自然区位分布（geography）”与“地下岩石地层历史（geology）”的职责彻底弄反。", "synonym_paraphrase"),
                    ("两词均是指人职业名词，分别指地图测绘工程师与极地冰川钻探技师", "-graphy 与 -logy 均为学科/体系名词后缀；指人专家必须改用后缀 -er / -ist（geographer / geologist）！", "core:grammar_g01"),
                ],
                "-graphy（画图记录表面分布）-> geography（地表山川气候与人文区位地理）；-logy（深究底层成因）-> geology（地壳岩石、板块断层与地球历史地质学）。",
            ),
            _root_mcq_entry(
                "geo", 2, "locate", "morpheme_logic",
                "双词根能源与数学拆解（geo + therm + -al & geo + -metry）",
                "古埃及尼罗河每年泛滥冲毁田界，人们靠重新“测量（-metry）土地（geo）”创立了 geometry；而冰岛利用“大地（geo）内部热量（therm）”供暖的能源叫什么？",
                "geometry 指几何学，冰岛地下清洁热能叫 geothermal energy 地热能",
                [
                    ("geometry 指地质勘探学，冰岛地下热能叫 geographical heating 地理供暖", "geographical 仅表“地理位置上的”，不含希腊热能词根 therm（如 thermometer 温度计 / thermal 热量的）。", "synonym_paraphrase"),
                    ("geometry 指地球物理学，冰岛地下热能叫 geologist power 地质学家电力", "geologist 是指人名词“地质学家”，不能替代包含热能词素 therm 的能源术语 geothermal。", "synonym_paraphrase"),
                    ("geometry 指地形测绘仪，冰岛地下热能叫 geometric steam 几何图形蒸汽", "geometric 意为“几何图形的”，无法表达来自地壳深处岩浆热源的地热属性。", "synonym_paraphrase"),
                ],
                "geo（土地）+ -metry（测量）= geometry（几何学）；geo（地球内部）+ therm（热）+ -al = geothermal（地热的，如 geothermal power plants 地热发电厂）。",
            ),
            _root_mcq_entry(
                "geo", 3, "discriminate", "sibling_contrast",
                "地理分布与地质岩层语境辨析（geographical vs geological vs geothermal）",
                "句子 'Despite wide ____ separation across three continents, the two mountain ranges share identical ____ rock strata.' 依次应选？",
                "geographical / geological",
                [
                    ("geological / geographical", "横跨三大洲的空间距离隔离属于地表版图上的“地理分隔（geographical separation）”，山脉底层相同的岩石地层（rock strata）才属“地质岩层的（geological）”。", "synonym_paraphrase"),
                    ("geothermal / geometry", "跨越三大洲的距离不叫“地热分隔”，且修饰名词短语 rock strata 需要形容词 geological 而非几何学名词 geometry。", "core:grammar_g01"),
                    ("geologist / geography", "形容词 wide 后修饰抽象名词 separation，以及形容词 identical 后修饰 rock strata，均需形容词而非指人或学科名词。", "core:grammar_g01"),
                ],
                "geographical（或 geographic）separation / distribution 指版图空间位置分布；geological strata / fault lines 指地下岩石地层与地质断层。",
            ),
            _root_mcq_entry(
                "geo", 4, "discriminate", "sibling_contrast",
                "建筑几何与清洁能源辨析（geometry vs geothermal vs geology）",
                "句子 'Islamic courtyard arches display intricate ____, while volcanic islands tap ____ steam to heat greenhouses.' 依次应选？",
                "geometry / geothermal",
                [
                    ("geothermal / geometry", "形容词 intricate 后缺抽象名词宾语（庭院拱门展现精妙的“几何图形结构 geometry”），后半句修饰名词 steam 需形容词 geothermal（地热蒸汽）。", "core:grammar_g01"),
                    ("geologist / geographical", "庭院拱门展现的不是“精妙的地质学家”，火山岛加热温室利用的是地下热能（geothermal）而非泛泛的地理蒸汽。", "synonym_paraphrase"),
                    ("geography / geological", "建筑拱门的对称比例美学属于空间“几何结构（geometry）”而非国家地理学，火山地下蒸汽核心特征是含热（geothermal）。", "synonym_paraphrase"),
                ],
                "intricate geometry 在建筑艺术阅读中高频指“精妙复杂的几何图形构造”；geothermal steam / energy 指“地热蒸汽/地热能”。",
            ),
            _root_gap_entry(
                "geo", 5, "transform",
                "学科名词转指人专家派生（geology -> geologist）",
                "A senior petroleum ____ analysed core samples drilled three kilometres beneath the North Sea seabed. (derive from: geology)",
                [["geologist"]],
                "不定冠词 A、修饰语 senior petroleum 后作及物动词 analysed（分析海底三千米岩芯样本）的指人单数主语 -> geologist（地质学家）。",
            ),
            _root_gap_entry(
                "geo", 6, "transfer",
                "新能源话题复合形容词产出（geo + thermal -> geothermal）",
                "Reykjavik pipes natural ____ hot water from underground volcanic springs directly into district radiators. (root: geo)",
                [["geothermal"]],
                "from underground volcanic springs（来自地下火山温泉的热水）锁定地热复合形容词 -> geothermal。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 geo = 地球、土地（地表地理 vs 地下地质 · 几何构造 · 地热清洁能源）",
            "coreFormula": "geography/geographical 地表区位地理 | geology/geological/geologist 地下岩层地质·地质学家 | geometry 几何学/几何构造 | geothermal 地热能的",
            "pitfallSummaryZh": "谈人口/贸易/气候的空间版图分布选 geographical distribution；谈地震断层/化石岩层年代选 geological fault / era；注意拼写 geothermal（geo + thermal，一个单词无连字符）。",
            "variants": [
                make_variant(
                    "root_geo_v1",
                    "区分 geographical 与 geological：'____ barriers like oceans limit seed dispersal, whereas ____ faults trigger deep earthquakes.' 选？",
                    "Geographical / geological",
                    [
                        ("Geological / geographical", "海洋山脉阻隔种子跨区域传播属于地表空间“地理屏障（Geographical barriers）”，引发深源地震的地壳断裂带才是“地质断层（geological faults）”。", "synonym_paraphrase"),
                        ("Geothermal / geometry", "大洋阻隔种子传播与“地热”无关，且修饰名词 faults 不能用学科名词 geometry。", "core:grammar_g01"),
                        ("Geography / geology", "两处空格均直接修饰复数名词 barriers 与 faults，应使用派生形容词而非学科名词原形。", "core:grammar_g01"),
                    ],
                    "geographical barriers 指海洋、沙漠等地表空间阻隔；geological faults 指地壳岩石层面的地质断层。",
                    example_sentence="Geographical barriers isolated island birds across thousands of years.",
                    example_zh="数千年来，地理屏障将岛屿鸟类与外界隔离开来。",
                ),
                make_variant(
                    "root_geo_v2",
                    "阅读可再生能源文章出现 'Unlike solar and wind, geothermal baseload power is unaffected by weather.'，原因在于 geothermal 能源来自？",
                    "地球地壳内部持续稳定的地下岩石与岩浆热能",
                    [
                        ("沿着海岸线几何对称排列的潮汐波浪能浮标", "混淆了表热量的词素 therm 与几何图形 geometry 及海洋潮汐能。", "synonym_paraphrase"),
                        ("高纬度地理区域夏季长达二十小时的极昼日照", "日照仍属太阳能（solar），而原文明确指出 Unlike solar and wind（与太阳能和风能不同，不受天气影响）。", "reading_anchor_miss"),
                        ("地质学家在露天煤矿表层开采的高热量褐煤燃料", "燃煤属于传统化石燃料而非可再生清洁地热能（geo 地球 + therm 热）。", "synonym_paraphrase"),
                    ],
                    "geo-（地球深部）+ therm-（热量）+ -al = geothermal（地热的），因热源深藏地下故不受地面阴晴风力波动影响。",
                    example_sentence="Geothermal power stations supply reliable clean electricity regardless of surface weather.",
                    example_zh="无论地表天气如何，地热发电站都能提供可靠的清洁电力。",
                ),
                make_variant(
                    "root_geo_v3",
                    "句子 'Spiderwebs rely on precise radial ____ to distribute wind tension evenly.' 最契合工程力学语境的同根词是？",
                    "geometry",
                    [
                        ("geology", "蜘蛛网结网排布丝线依靠的是精密的放射状“几何结构（radial geometry）”，与地下岩石地质学（geology）毫无关联。", "synonym_paraphrase"),
                        ("geologist", "蜘蛛网不可能依靠“精确的放射状地质学家”来分散风力张力。", "synonym_paraphrase"),
                        ("geographical", "形容词 radial 后作动词短语 rely on 的核心宾语，必须填入名词 geometry 而非形容词 geographical。", "core:grammar_g01"),
                    ],
                    "geometry 在工程与生物力学阅读中常指物体排布的“几何结构、几何构型（radial geometry 放射状几何结构）”。",
                    example_sentence="Spiderwebs rely on precise radial geometry to distribute wind tension evenly.",
                    example_zh="蜘蛛网依靠精确的放射状几何结构来均匀分散风力张力。",
                ),
            ],
        },
    },
    # -------------------------------------------------------------------------
    # [20] chron (时间、长期)
    # -------------------------------------------------------------------------
    "chron": {
        "affixMatrixNoteZh": "希腊词根 chron（时间）：chron + -ic -> chronic（长期慢性的·顽固难除的）；chron + -icle -> chronicle（编年史·按时间详实记录）；chron + -ology -> chronology（年代学·事件大事年表）/ chronological（按时间先后顺序排列的）；syn-（相同共同）+ chron + -ise/-ous -> synchronise（英式 -ise / 美式 synchronize：使同步同时发生）/ synchronous（同步的）；ana-（错逆背离）+ chron + -ism -> anachronism（时代错置的事物·过时落伍之物）。",
        "tieredDrills": [
            _root_mcq_entry(
                "chron", 1, "locate", "morpheme_logic",
                "前缀逻辑拆解（ana- + chron + -ism -> anachronism）",
                "希腊前缀 ana- 在此表“逆向、错位违背”，词根 chron 表“时间时代”，文学评论说 'A wristwatch in a film about Julius Caesar is a glaring anachronism.' 指什么？",
                "把不属于该历史时代的事物放错年代的时代错置或不合时宜旧物",
                [
                    ("按照从古至今严格时间先后顺序编排的古罗马帝王大事年表", "“按时间先后顺序排列的大事年表”对应 chronology（in chronological order），不含错位前缀 ana-。", "synonym_paraphrase"),
                    ("将影院画面帧率与杜比环绕声音轨精确校准到同一毫秒的技术", "“使两个进程在同一时间步调一致发生”对应前缀 syn-（synchronise / synchronous）。", "synonym_paraphrase"),
                    ("困扰老年患者长达十余年反复发作的慢性支气管呼吸系统疾病", "“长期持续、迁延不愈的慢性病或顽疾”对应形容词 chronic（区别于急性 acute）。", "synonym_paraphrase"),
                ],
                "ana-（放错位置）+ chron（时代时间）+ -ism = anachronism，既指历史剧/史料中的“时代错置错误”，也引申指现代社会里“过时落伍的制度或器物”。",
            ),
            _root_mcq_entry(
                "chron", 2, "locate", "morpheme_logic",
                "医学与社会议题高频义拆解（chron + -ic -> chronic）",
                "在公共政策句 'The port city faces a chronic shortage of affordable starter homes.' 中，chronic 修饰社会问题时的准确含义是？",
                "持续多年、长期积重难返且难以迅速根除的慢性顽固状态",
                [
                    ("突发于昨日清晨、在二十四小时内即可迎刃而解的短暂现象", "“突发急剧、历时短暂的”在医学与政策语境中用反义词 acute（急性的/急剧的），与长期拖延的 chronic 正好相对！", "synonym_paraphrase"),
                    ("按照房屋竣工年份从早到晚井井有条依次归档排列的", "“按时间先后顺序排列的”必须使用派生形容词 chronological，绝不能误用 chronic！", "synonym_paraphrase"),
                    ("与周边三个卫星城镇在同一时刻整齐划一同步启动的", "“同时同步进行的”对应带共同前缀 syn- 的形容词 synchronous。", "synonym_paraphrase"),
                ],
                "chronic 源自“时间漫长（chron）”，在医学中指“慢性的（chronic asthma 慢性哮喘）”，在社会经济写作中高频指问题“长期存在的、顽固难解的（chronic shortage / underfunding）”。",
            ),
            _root_mcq_entry(
                "chron", 3, "discriminate", "sibling_contrast",
                "同根最大易混词辨析（chronic vs chronological vs synchronous）",
                "句子 'Candidates should list their work experience in reverse ____ order, whereas ____ sleep deprivation impairs memory.' 依次应选？",
                "chronological / chronic",
                [
                    ("chronic / chronological", "简历工作经历按时间倒序排列固定说 in (reverse) chronological order（绝不能说慢性顺序 chronic order！）；长期睡眠不足则是 chronic sleep deprivation。", "synonym_paraphrase"),
                    ("synchronous / anachronism", "按从近到远时间顺序罗列过往经历不是“同步同时发生（synchronous）”，且修饰名词短语 sleep deprivation 需形容词而非名词 anachronism。", "core:grammar_g01"),
                    ("chronology / chronicle", "两处空格分别修饰名词 order 与名词短语 sleep deprivation，均需专用形容词而非名词 chronology / chronicle。", "core:grammar_g01"),
                ],
                "死记黄金分野：排时间先后顺序用 chronological order；谈慢性疾病或长期短缺顽疾用 chronic illness / shortage！",
            ),
            _root_mcq_entry(
                "chron", 4, "discriminate", "sibling_contrast",
                "同根动词与远程教学术语辨析（synchronise vs chronicle vs synchronous）",
                "句子 'Traffic lights ____ green waves across junctions, while live ____ online seminars allow instant debate.' 依次应选？",
                "synchronise / synchronous",
                [
                    ("chronicle / chronic", "智能红绿灯是让各路口绿波带“同步协调（synchronise）”而非撰写编年史，实时直播在线研讨会称为“同步教学（synchronous seminars）”而非慢性研讨会。", "synonym_paraphrase"),
                    ("synchronous / synchronise", "第一空主语 traffic lights 后缺及物谓语动词 synchronise，第二空修饰名词短语 online seminars 缺前置形容词 synchronous，词性填反。", "core:grammar_g01"),
                    ("anachronism / chronology", "两处空格分别为谓语动词与前置形容词，不能填入时代错置与大事年表两个抽象名词。", "core:grammar_g01"),
                ],
                "synchronise（v. 使同步协调；英式拼写 -ise，美式 -ize）；synchronous learning / seminars（adj. 师生实时在线互动的同步课堂，反义词 asynchronous 异步录播课）。",
            ),
            _root_gap_entry(
                "chron", 5, "transform",
                "名词转时间顺序形容词派生（chronology -> chronological）",
                "Museum galleries display the bronze vessels in strict ____ sequence from earliest dynasty to latest. (derive from: chronology)",
                [["chronological"]],
                "from earliest dynasty to latest（从最早朝代到最晚朝代）明确指向按时间先后排序，修饰名词 sequence 填形容词 chronological。",
            ),
            _root_gap_entry(
                "chron", 6, "transfer",
                "同根史录动词/名词产出（详实记录编年 chronicle）",
                "Tree-ring widths faithfully ____ centuries of drought and volcanic cooling across northern forests. (root: chron)",
                [["chronicle"]],
                "主语复数名词 widths 与副词 faithfully 后缺及物谓语动词，表达树木年轮忠实“按时间顺序记载/记录”数百年气候变迁，填动词原形 chronicle。",
                error_tag="synonym_paraphrase",
            ),
        ],
        "fsrsDeposit": {
            "ruleTitleZh": "词根 chron = 时间（慢性长期顽疾 vs 时间先后顺序 · 同步 · 时代错置）",
            "coreFormula": "chronic 慢性的·长期严重的 <-> acute 急性的 | chronological order 时间先后顺序 | chronicle 编年史·记载 | synchronise/synchronous 使同步/同步的 | anachronism 时代错置",
            "pitfallSummaryZh": "绝对禁止把“按时间顺序排列”写成 chronic order（必须写 in chronological order！）；英式学术写作中动词“使同步”推荐拼写为 synchronise。",
            "variants": [
                make_variant(
                    "root_chron_v1",
                    "区分 chronic 与 chronological：'Historians arranged the letters in ____ order to trace the port's ____ labour shortage.' 应选？",
                    "chronological / chronic",
                    [
                        ("chronic / chronological", "把书信按日期排序固定用 in chronological order，而困扰港口多年的长期用工荒必须用 chronic labour shortage，两词彻底混用。", "synonym_paraphrase"),
                        ("synchronous / anachronism", "跨越多年的历史往来书信不是同一秒发出的“同步顺序”，且所有格 port's 后修饰名词短语 labour shortage 需形容词而非名词。", "core:grammar_g01"),
                        ("chronology / chronicle", "介词 in 与名词 order 之间需填形容词 chronological，不能直接填抽象名词 chronology。", "core:grammar_g01"),
                    ],
                    "in chronological order = 按时间先后顺序；chronic shortage = 长期顽固短缺。",
                    example_sentence="Archivists arranged the letters in chronological order before digitising them.",
                    example_zh="档案管理员在对信件进行数字化处理前，先按时间先后顺序将它们整理好。",
                ),
                make_variant(
                    "root_chron_v2",
                    "教育科技阅读对比 'synchronous tutorials and asynchronous recorded lectures'，其中 synchronous tutorials 的特征是？",
                    "导师与学生在同一时间段实时在线接入并即时互动问答的同步辅导课",
                    [
                        ("学生可随时随地自行倍速回放、无需师生同时在线的录播视频课", "无需同时在线的异时回放课程对应带否定/分离前缀 a- 的反义词 asynchronous（异步的），而非 synchronous！", "synonym_paraphrase"),
                        ("专门研究古希腊与中世纪修道院编年史文献的历史学专题讨论课", "编年史文献对应名词 chronicles，把词根 chron（时间）过度字面脑补成了古代历史专业。", "synonym_paraphrase"),
                        ("因教学大纲几十年未更新而已彻底脱离现代职场需求的过时课程", "脱离时代、过时落伍的事物对应名词 anachronism，并非描述实时互动模式的 synchronous。", "synonym_paraphrase"),
                    ],
                    "syn-（共同同一）+ chron（时间）+ -ous = synchronous（同步实时的），与 asynchronous（异步非实时的）构成现代远程教育核心对比术语。",
                    example_sentence="Blended courses combine recorded lectures with weekly synchronous tutorials.",
                    example_zh="混合式课程将录播讲座与每周一次的实时同步辅导课结合起来。",
                ),
                make_variant(
                    "root_chron_v3",
                    "阅读评论写 'Paper boarding passes are fast becoming an anachronism at automated airports.'，作者意在表达纸质登机牌？",
                    "在自动化现代机场里正迅速沦为过时落伍、不合时宜的旧物",
                    [
                        ("是保障所有航班在同一时刻精准同步起降的核心计时凭证", "“使时间同步校准”对应动词 synchronise，与 ana-（错离时代）构成的 anachronism 词义无关。", "synonym_paraphrase"),
                        ("引发了航空旅客长期无法治愈的慢性呼吸道过敏性疾病", "“长期慢性疾病”对应形容词 chronic，纸质登机牌不会变成慢性病。", "synonym_paraphrase"),
                        ("必须按照乘客出生年月日的时间先后顺序依次发放登机", "“按时间先后顺序”对应 chronological，完全偏离自动化机场淘汰纸质票据的语境。", "synonym_paraphrase"),
                    ],
                    "become an anachronism 在议论文与科技阅读中高频表示旧制度或旧工具“变得不合时宜、沦为时代淘汰的旧物”。",
                    example_sentence="Cash-only toll booths have become an anachronism on modern motorways.",
                    example_zh="在现代化高速公路上，只收现金的收费亭已经成了过时的旧物。",
                ),
            ],
        },
    },
}


def _build_root_families_01_20() -> List[Dict[str, Any]]:
    base_families = load_legacy_root_families_slice(0, 20)
    if len(base_families) != 20:
        raise RuntimeError(f"{SHARD_ID}: expected 20 legacy root families, got {len(base_families)}")

    upgraded: List[Dict[str, Any]] = []
    for fam in base_families:
        rid = str(fam["rootId"]).strip()
        if rid not in _ROOT_UPGRADES:
            raise KeyError(f"{SHARD_ID}: missing V10 upgrade specification for rootId={rid!r}")
        spec = _ROOT_UPGRADES[rid]
        dep_spec = spec["fsrsDeposit"]

        item = copy.deepcopy(fam)
        item["affixMatrixNoteZh"] = str(spec["affixMatrixNoteZh"]).strip()
        item["tieredDrills"] = interleave_stage3_drills(list(spec["tieredDrills"]))
        item["fsrsDeposit"] = {
            "cardId": f"root:v10:{rid}",
            "cardType": "root",
            "ruleTitleZh": str(dep_spec["ruleTitleZh"]).strip(),
            "coreFormula": str(dep_spec["coreFormula"]).strip(),
            "pitfallSummaryZh": str(dep_spec["pitfallSummaryZh"]).strip(),
            "remediationRoute": {
                "unitId": "M00",
                "atomId": item["atomId"],
                "stageIndex": 2,
                "targetHash": "#/foundation/vocab?sub=roots",
                "labelZh": f"回到 {item['root']} 词根族拆解工坊",
            },
            "variants": list(dep_spec["variants"]),
        }
        upgraded.append(item)
    return upgraded


ROOT_FAMILIES: List[Dict[str, Any]] = _build_root_families_01_20()
