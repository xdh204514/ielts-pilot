# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Reading Mastery Shard (`shard_11_ir01_ir05.py`)
==================================================================================

Covers IELTS Academic Reading foundations, locating workflow, gap completion, and
TFNG / YNNG surgical boundaries (`IR01..IR05`):
  - IR01: Academic paraphrase radar (POS-shift, hypernym, polarity-flip, verbatim traps)
  - IR02: Three-tier locating anchor hierarchy & ordered vs unordered battle plan
  - IR03: Dual-mode summary/note completion (verbatim slot extraction vs banked synonyms)
  - IR04: Factual TRUE / FALSE / NOT GIVEN contradiction vs unmentioned-link boundary
  - IR05: Writer-stance YES / NO / NOT GIVEN foil claims, modality degree & comparison void
"""

from __future__ import annotations

from typing import Any, Dict, List

from v10_mastery_data._shard_helpers import (
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_variant,
)

SHARD_ID = "shard_11_ir01_ir05"
TARGET_PACK_KEY = "ielts_reading_course"

SRC: Dict[str, str] = default_v10_source("self_generated")

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "前往雅思阅读整篇计时实战靶场",
    "descriptionZh": "在 450～800 词长篇双栏阅读环境中检验三级定位锚点与同义排雷速度。",
    "targetHash": "#/benchmark/ielts/reading?sub=arena",
    "estimatedMinutes": 20,
}


# =============================================================================
# IR01 — 学术阅读同义替换雷达与题干核心逻辑拆解
# =============================================================================
IR01: Dict[str, Any] = {
    "unitId": "IR01",
    "atomId": "atom:ielts:reading_ir01",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 1,
    "code": "IR01",
    "titleZh": "学术阅读同义替换雷达与题干核心逻辑拆解",
    "subtitleZh": "打破逐字扫原词执念：拆解词性转换、上下义概括与隐性极性对冲，剥除原词拼贴干扰项",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么找到了定位段，却总在二选一里错选满是原文原词的干扰项？",
        "scenarioContextZh": "雅思学术阅读考的是“语义等值重构”而非“字面连连看”：正确答案往往经历了词性转换或上下义概括，而集齐原文多个醒目长词的选项常暗中篡改了因果或否定极性。",
        "contrastivePair": {
            "wrongSentence": "死盯题干抽象动词 promote 通读全篇，一看到集齐原文四个长词的选项立刻勾选。",
            "wrongNoteZh": "抽象谓语极易被改写为 foster 或 encourage，而高密度原词重现往往伴随主客体颠倒或绝对词陷阱。",
            "rightSentence": "Scan fixed nouns to locate the sentence, then verify predicate and polarity paraphrases.",
            "rightNoteZh": "拆清“话题名词（定位坐标）”与“谓语/程度逻辑核（同义核对标尺）”，不被表面字面重合诱捕。",
        },
        "cognitiveInsightZh": "审题干永远做两步拆解：【方框圈话题锚点】锁证据句位置 + 【横线划谓语逻辑与极性词】核对词性转换、上下义概括及隐性否定是否语义同构。",
        "entryQuickCheck": make_quick_check(
            "ir01_s1_qc",
            "面对题干 'Why did early glasshouse botanists struggle to cultivate alpine mosses?'，最科学的审题拆解策略是？",
            "先凭 glasshouse 与 mosses 锁句，再核对因果谓语同义改写",
            [
                (
                    "死盯抽象动词 struggle 与 cultivate 的拼写，在全文逐行检索完全一致的动词原形",
                    "抽象动词在原文常被改写为 failed to grow 或 proved difficult to rear，死守原形必漏证据句。",
                    "reading_anchor_miss",
                ),
                (
                    "忽略题干里的因果疑问词 Why，只要某选项出现 glasshouse 和 mosses 两个原词就直接判定正确",
                    "只看话题名词重现而不核对因果谓语，极易掉进原词拼贴干扰项。",
                    "synonym_paraphrase",
                ),
                (
                    "先不划任何题干定位词，从首段首句起逐句通读翻译整篇植物学文章后再凭印象选答案",
                    "不带题干锚点逐句通读译文会严重透支单篇二十分钟配速，且凭模糊印象极易误选拼贴项。",
                    "slow_reflex",
                ),
            ],
            "具象场景词 glasshouse 与物种词 alpine mosses 负责物理锁句，而疑问逻辑 Why 与核心谓语 struggle to cultivate 才是原文必定改写的判分核心。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir01_sl1_pos_hypernym",
                "branchTag": "pos_hypernym",
                "badge": "阅读机制 1",
                "headlineZh": "词性转换与上下义概括：具体物种/器物上升为范畴词，动词重铸为名词短语",
                "explanationZh": "考官极少做一对一简单近义替换，而是把原文下义词（bumblebees, pine planks）概括为上位词（pollinators, softwood timber），同时把动态谓语（plummeted）名词化（a sharp drop）。",
                "formulaText": "[下义实例 -> 上位范畴名词] + [动态谓语动词 ⇄ 形容词+动作名词] = 高频学术改写",
                "contrastivePair": {
                    "wrongSentence": "题干写 pollinator numbers experienced a sharp drop，回原文苦苦搜寻 pollinator 和 drop。",
                    "wrongNoteZh": "不懂上下义与词性转换，视线扫过 wild bumblebee colonies plummeted 却毫无察觉。",
                    "rightSentence": "Wild bumblebee colonies plummeted across lowland orchards during wet springs.",
                    "rightNoteZh": "wild bumblebee colonies 归入上位词 pollinator numbers，动词 plummeted 名词化为 experienced a sharp drop。",
                },
                "microCheck": make_quick_check(
                    "ir01_s2_qc1",
                    "原文写 'Oak and chestnut beams deteriorated rapidly inside damp cellars.'，哪项构成精准的上下义+词性转换匹配？",
                    "Hardwood structural supports suffered swift decay in humid underground rooms.",
                    [
                        (
                            "Oak and chestnut trees grew much faster inside damp underground cellars.",
                            "照搬 oak and chestnut 与 damp cellars 原词，却把腐朽 deteriorated 篡改成了生长更快。",
                            "synonym_paraphrase",
                        ),
                        (
                            "All timber supports remained completely intact across dry upstairs halls.",
                            "remained completely intact 与 deteriorated 趋势完全相反，且擅自加绝对词 All。",
                            "absolute_modifier",
                        ),
                        (
                            "Softwood pine planks resisted fungal rot when stored inside ventilated cellars.",
                            "上下义范畴与极性双错：橡木与栗木属硬木而非松木软材，且原文为迅速腐朽而非抗腐。",
                            "synonym_paraphrase",
                        ),
                    ],
                    "oak and chestnut 概括为上位词 hardwood，beams 对位 structural supports，动词+副词 deteriorated rapidly 词性转换为名词短语 suffered swift decay。",
                ),
            },
            {
                "sliceId": "ir01_sl2_polarity_logic",
                "branchTag": "polarity_logic",
                "badge": "阅读机制 2",
                "headlineZh": "隐性否定与极性守恒：盯紧 seldom / starve / devoid of / fail to 的双向对冲",
                "explanationZh": "学术英语偏好不用 not，而用准否定副词（seldom, rarely, scarcely）或负向动词（starve X of Y, halt, deter, lack）表达否定。若原文含“准否定+without”，正确改写往往转为“rarely... unless...”。",
                "formulaText": "准否定词 (seldom/rarely/fail to) = 负极性 (-1) | 负负得正 (-1 × -1 = +1) 极性必须严格守恒",
                "contrastivePair": {
                    "wrongSentence": "看到原文 Seldom do glass towers cut cooling costs without external shades，误选带 cut cooling costs 的肯定项。",
                    "wrongNoteZh": "漏看句首倒装否定词 Seldom 与句尾条件 without，导致整句肯定/否定极性被彻底看反。",
                    "rightSentence": "Glass skyscrapers rarely lower air-conditioning bills unless fitted with outside blinds.",
                    "rightNoteZh": "Seldom... without...（没有外遮阳就极少能省电）等值转换为 rarely... unless fitted with...，极性完全守恒。",
                },
                "microCheck": make_quick_check(
                    "ir01_s2_qc2",
                    "原文 'Compacted clay layers starve deep tree roots of oxygen during winter floods.' 的等值同义改写是？",
                    "Dense clay soil deprives underground root systems of air when winter flooding occurs.",
                    [
                        (
                            "Compacted clay layers supply deep tree roots with extra oxygen throughout winter floods.",
                            "极性反转陷阱：照抄全部环境原词，却把负向剥夺动词 starve 篡改成了正向供给 supply。",
                            "synonym_paraphrase",
                        ),
                        (
                            "Deep tree roots draw residual oxygen out of compacted clay layers before winter floods peak.",
                            "施受与语义曲解：starve X of oxygen 指板结黏土阻断树根获氧，而非树根抽走黏土层氧气。",
                            "subject_reversal",
                        ),
                        (
                            "Dense clay soil restricts root air supply only when summer droughts follow winter floods.",
                            "无据嫁接唯一条件：原文明确指出冬季洪涝期即阻断根系氧气，并未限定须叠加夏季干旱。",
                            "absolute_modifier",
                        ),
                    ],
                    "starve X of oxygen（使根系缺氧，隐性负向谓语）精准对位 deprive X of air，compacted clay 对位 dense clay soil。",
                ),
            },
            {
                "sliceId": "ir01_sl3_verbatim_trap",
                "branchTag": "verbatim_trap",
                "badge": "阅读机制 3",
                "headlineZh": "原词拼贴陷阱排雷：越是跨句剪贴醒目长原词，越要严查因果与限定词",
                "explanationZh": "干扰项最常用的障眼法，是从定位句和相邻句各抠出两三个显眼实词拼成新句，再用 only / all / caused by 嫁接虚假的唯一条件或颠倒因果。",
                "formulaText": "跨句原词剪贴 + 嫁接唯一条件/绝对词 (only/all/solely) = 高危假选项 | 完整主谓宾重述 = 真解",
                "contrastivePair": {
                    "wrongSentence": "原文写 Although bamboo grows swiftly, untreated stalks decay in three damp summers -> 错选 grows swiftly only when stalks decay。",
                    "wrongNoteZh": "被 bamboo / grows swiftly / stalks decay / damp summers 四个原词闪花眼，忽略了 Although 被篡改为 only when。",
                    "rightSentence": "Raw bamboo stems deteriorate fairly quickly when exposed to humid summer weather.",
                    "rightNoteZh": "零长串原词照搬：untreated stalks -> raw bamboo stems，decay -> deteriorate，damp summers -> humid summer weather。",
                },
                "microCheck": make_quick_check(
                    "ir01_s2_qc3",
                    "原文 'Kelp forests absorb vast carbon stores, though fierce autumn gales frequently tear mature fronds loose.' 哪项正确？",
                    "Rough autumn storms often detach fully grown seaweed blades from coastal kelp beds.",
                    [
                        (
                            "Fierce autumn gales help mature kelp fronds absorb far larger carbon stores every year.",
                            "典型跨分句原词拼贴：集齐原文五大原词，却把转折受损 though... tear loose 篡改成了促进碳吸收。",
                            "reading_anchor_miss",
                        ),
                        (
                            "Kelp forests absorb carbon stores only after all mature fronds detach during autumn gales.",
                            "恶意嫁接唯一条件词 only after 与绝对量词 all，彻底扭曲原文让步转折关系。",
                            "absolute_modifier",
                        ),
                        (
                            "Coastal conservation teams harvest mature kelp fronds before fierce autumn gales arrive.",
                            "原文只提秋风撕裂成熟叶片，从未提及人工团队在风暴前抢收海带。",
                            "tfng_overinference",
                        ),
                    ],
                    "fierce autumn gales 对位 rough autumn storms，frequently tear... loose 对位 often detach，mature fronds 对位 fully grown seaweed blades。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir01_we_peatland",
            "modality": "reading",
            "title": "北极泥炭沼泽碳汇修复研究：逻辑拆解与原词拼贴排雷慢镜头",
            "questionTypeLabel": "Reading Multiple Choice (Single Answer)",
            "contextPassageOrTranscript": (
                "Across northern Europe and western Siberia, waterlogged peat bogs store nearly twice as much "
                "carbon as all the world's forests combined. Because stagnant groundwater starves soil microbes "
                "of oxygen, fallen moss and sedge stems decompose at an extraordinarily slow pace, locking organic "
                "carbon underground for millennia. During the mid-twentieth century, however, agricultural agencies "
                "drained vast stretches of bog to create pasture and commercial timber plantations. Once the water "
                "table dropped, air penetrated the upper peat layers and triggered rapid microbial respiration, "
                "turning ancient carbon sinks into major sources of greenhouse gases. In a 2021 restoration study "
                "led by Dr Henry Clarke in northern Sweden, researchers blocked nineteenth-century drainage ditches "
                "with compacted turf dams. Within two autumn seasons, water levels stabilised near the surface and "
                "methane spikes proved far smaller than early critics had feared, whereas adjacent drained plots "
                "continued releasing substantial carbon dioxide throughout mild winters. Nevertheless, Clarke "
                "cautioned that re-wetting alone cannot immediately restore rare bog orchids whose seed banks "
                "perished decades ago, meaning biodiversity recovery lags well behind groundwater repair. For that "
                "reason, conservation teams now combine ditch blocking with targeted native seed planting across "
                "degraded northern wetlands to accelerate ecological recovery."
            ),
            "questionStem": "What did Dr Clarke's 2021 study demonstrate about blocking old drainage ditches in Swedish peat bogs?",
            "options": [
                "A. It immediately revived rare bog orchids whose underground seed banks had lain dormant.",
                "B. It stabilised shallow groundwater without causing the severe methane surges predicted by sceptics.",
                "C. It doubled commercial timber yields across adjacent forest plantations during mild winters.",
                "D. It starved surface orchids of oxygen and turned northern wetlands into greenhouse gas sources.",
            ],
            "answerSummaryZh": "正确选项 B：锁 2021 与 Dr Henry Clarke 定位实验结果句，原文 'water levels stabilised near the surface and methane spikes proved far smaller than early critics had feared' 经由上下义与隐性否定转换为选项 B。",
            "steps": [
                {
                    "stepId": "ir01_we_st1",
                    "stepBadge": "第 1 步 · 拆题干锁实验句",
                    "instructionZh": "先用题干专名年份 2021 与 Dr Clarke 跳过前半段排水历史背景，直接锁定中后部堵沟复湿实验句。",
                    "focusHighlights": [
                        {"text": "2021 restoration study led by Dr Henry Clarke", "role": "signal", "label": "实验定位锚"},
                        {"text": "blocked nineteenth-century drainage ditches", "role": "object", "label": "题干动作对位"},
                    ],
                },
                {
                    "stepId": "ir01_we_st2",
                    "stepBadge": "第 2 步 · 剥除极性反转与原词拼贴",
                    "instructionZh": "核对实验后文：A 删掉了 cannot 造成极性反转；C 与 D 则是从前文抽抠 timber plantations / oxygen / sources 跨句拼贴的假选项。",
                    "focusHighlights": [
                        {"text": "cannot immediately restore rare bog orchids", "role": "modifier", "label": "排除 A 极性反转"},
                        {"text": "turning ancient carbon sinks into major sources of greenhouse gases", "role": "modifier", "label": "前文排水恶果（排除 D）"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "否定极性反转", "reasonZh": "原文明确指出 cannot immediately restore rare bog orchids，A 抹掉否定变成立即复活。"},
                        {"label": "选项 C", "trapTypeZh": "跨句原词杂交", "reasonZh": "把前文二十世纪排水的 commercial timber plantations 与后文 mild winters 恶意剪贴。"},
                        {"label": "选项 D", "trapTypeZh": "因果张冠李戴", "reasonZh": "变成温室气体排放源是前文“抽干沼泽”的后果，而非堵沟复湿实验的结果。"},
                    ],
                },
                {
                    "stepId": "ir01_we_st3",
                    "stepBadge": "第 3 步 · 核对同义与极性守恒",
                    "instructionZh": "精读结果分句：water levels stabilised near the surface ⇄ stabilised shallow groundwater；methane spikes proved far smaller than early critics had feared ⇄ without causing the severe methane surges predicted by sceptics。",
                    "focusHighlights": [
                        {"text": "water levels stabilised near the surface", "role": "verb", "label": "对位 stabilised shallow groundwater"},
                        {"text": "methane spikes proved far smaller than early critics had feared", "role": "verb", "label": "对位 without severe methane surges"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir01_we_st3_qc",
                        "选项 B 中的 'without causing the severe methane surges predicted by sceptics' 运用了哪组同义重构？",
                        "far smaller -> without severe；spikes -> surges；critics -> sceptics",
                        [
                            (
                                "perished decades ago -> lain dormant；bog orchids -> shallow groundwater",
                                "perished（已消亡）与 lain dormant（休眠）语义矛盾，且属于干扰项 A 的错误偷换。",
                                "synonym_paraphrase",
                            ),
                            (
                                "commercial timber plantations -> sceptics；mild winters -> methane surges",
                                "人工林与暖冬和质疑者、甲烷峰值毫无语义同构关系。",
                                "reading_anchor_miss",
                            ),
                            (
                                "starves soil microbes -> without causing；stagnant groundwater -> early critics",
                                "前文微生物缺氧机制与后文质疑者担忧甲烷激增分属不同句子，不可乱配。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "程度比较 far smaller than early critics had feared 被隐性否定结构 without causing the severe... predicted by sceptics 等值重述，且 spikes 换为 surges。",
                    ),
                    "takeawayRuleZh": "跨越首尾两段集齐多个耀眼原词的选项十有八九是拼贴陷阱；真答案常是对定位句紧邻结果分句的词性/极性同构改写。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir01_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pos_hypernym",
                "errorTags": ["synonym_paraphrase", "ielts:reading_paraphrase"],
                "drill": {
                    "kind": "paraphrase_reflex",
                    "title": "词性转换与上下义概括四组闪电配",
                    "pairs": [
                        {
                            "stem": "cultivated barley and oats",
                            "paraphrase": "grown hardy cereal crops",
                            "zh": "种植耐寒谷物作物",
                            "ruleType": "下义物种归入上位词",
                        },
                        {
                            "stem": "coastal cliffs eroded rapidly",
                            "paraphrase": "rapid loss of shoreline rock",
                            "zh": "海岸岩体迅速流失",
                            "ruleType": "动词+副词转名词短语",
                        },
                        {
                            "stem": "a sudden surge in methane",
                            "paraphrase": "an abrupt spike in gas emissions",
                            "zh": "气体排放骤然激增",
                            "ruleType": "近义程度与上位词替换",
                        },
                        {
                            "stem": "lags well behind",
                            "paraphrase": "recovers much more slowly than",
                            "zh": "恢复进度远滞后于",
                            "ruleType": "隐喻短语具象展开",
                        },
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d2",
                "tierLabel": "locate",
                "branchTag": "polarity_logic",
                "errorTags": ["synonym_paraphrase", "ielts:reading_paraphrase"],
                "drill": {
                    "kind": "paraphrase_reflex",
                    "title": "隐性否定与极性守恒四组闪电配",
                    "pairs": [
                        {
                            "stem": "starves soil microbes of oxygen",
                            "paraphrase": "deprives underground bacteria of air",
                            "zh": "剥夺土壤微生物氧气",
                            "ruleType": "隐性负向动介结构同构",
                        },
                        {
                            "stem": "seldom thrives without shade",
                            "paraphrase": "rarely survives in direct sunlight",
                            "zh": "无遮阴处极难存活",
                            "ruleType": "双重准否定等值转换",
                        },
                        {
                            "stem": "halted further water seepage",
                            "paraphrase": "prevented additional moisture leaks",
                            "zh": "阻止水分进一步渗漏",
                            "ruleType": "终止动词转阻断动词",
                        },
                        {
                            "stem": "cast doubt on early estimates",
                            "paraphrase": "questioned initial calculations",
                            "zh": "质疑早期估算结果",
                            "ruleType": "学术态度短语动词化",
                        },
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "pos_hypernym",
                "errorTags": ["synonym_paraphrase", "ielts:reading_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "上下义概括破译：跨大西洋电报电缆绝缘层",
                    "passage": (
                        "Nineteenth-century telegraph cables laid across the Atlantic seabed suffered repeated "
                        "electrical leaks until British engineers coated copper wires with natural latex tapped "
                        "from wild forest trees in Malaya."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir01_s3_d3_q1",
                            "How did engineers overcome electrical leakage in early transatlantic telegraph cables?",
                            "By wrapping the wires in a plant-derived rubber substance tapped from forest trees.",
                            [
                                (
                                    "By relocating British copper-wire factories directly into wild forest regions across Malaya.",
                                    "原词拼贴陷阱：原文仅说树胶采自马来亚森林树木，从未提及把英国电缆工厂迁往马来亚。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "By replacing all submerged copper conductors with synthetic plastic tubes across the seabed.",
                                    "synthetic plastic（人工合成塑料）与原文 natural latex（天然植物乳胶）属性截然相反。",
                                    "synonym_paraphrase",
                                ),
                                (
                                    "By abandoning deep-sea cables entirely in favour of coastal timber signalling towers.",
                                    "abandoning entirely 无中生有且与成功改良海底电缆绝缘层的事实相悖。",
                                    "absolute_modifier",
                                ),
                            ],
                            "copper wires 上位概括为 conductors，coated... with 对位 wrapping... in，natural latex tapped from wild forest trees 概括为 plant-derived rubber substance。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "polarity_logic",
                "errorTags": ["synonym_paraphrase", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "倒装准否定极性辨析：玻璃幕墙写字楼能耗",
                    "passage": (
                        "Seldom do glass-fronted office towers curb summer air-conditioning demand unless architects "
                        "install external aluminium shading fins angled against midday glare."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir01_s3_d4_q1",
                            "What does the writer state about glass-fronted office towers during summer?",
                            "They rarely reduce cooling energy consumption without outside metal sun shades.",
                            [
                                (
                                    "They curb summer air-conditioning demand dramatically whenever external shading fins are removed.",
                                    "极性反转陷阱：照搬原词却把 unless... install 篡改成了意思完全相反的 whenever... removed。",
                                    "synonym_paraphrase",
                                ),
                                (
                                    "External aluminium shading fins increase midday glare and cooling bills across all glass towers.",
                                    "颠倒了外遮阳百叶阻挡眩光与降低能耗的功能，且滥用绝对词 all。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Municipal planners have permanently prohibited glass-fronted office towers in warm cities.",
                                    "permanently prohibited（永久禁建玻璃写字楼）属于脱离文本的过度臆测。",
                                    "tfng_overinference",
                                ),
                            ],
                            "倒装否定 Seldom... curb... unless architects install... 等值重述为 rarely reduce... without outside metal sun shades，双重否定极性一致。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "verbatim_trap",
                "errorTags": ["reading_anchor_miss", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "剥除跨分句原词拼贴：高寒地衣抗逆机制",
                    "passage": (
                        "Although alpine lichens grow less than two millimetres per decade on exposed granite ridges, "
                        "dense pigments inside their outer cortex shield algal cells from intense ultraviolet radiation."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir01_s3_d5_q1",
                            "What protects the internal algal cells of alpine lichens on high rock ridges?",
                            "Protective colouring compounds concentrated within the organism's outer surface layer.",
                            [
                                (
                                    "Growing more than two millimetres per decade beneath intense ultraviolet granite radiation.",
                                    "典型原词拼贴+数值反转：照抄 millimetres per decade 与 ultraviolet radiation，还把 less than 改成 more than。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Granite ridges absorb all ultraviolet radiation before sunlight reaches exposed alpine lichens.",
                                    "张冠李戴且含绝对词 all：阻挡紫外线的是地衣外皮层色素，而非花岗岩山脊吸收全部紫外线。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Algal cells survive only when alpine lichens retreat inside deep damp granite caves.",
                                    "原文明确说地衣生长在裸露花岗岩山脊（exposed granite ridges），躲进深洞属凭空编造。",
                                    "tfng_overinference",
                                ),
                            ],
                            "dense pigments 同义转换为 protective colouring compounds，outer cortex 对位 outer surface layer。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d6",
                "tierLabel": "transform",
                "branchTag": "pos_hypernym",
                "errorTags": ["synonym_paraphrase", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "名动互转与上位概括：潮间带牡蛎礁消浪",
                    "passage": (
                        "Along shallow muddy estuaries, dense reefs of wild oysters act as living breakwaters "
                        "that dissipate wave energy before winter storm surges reach fragile salt marshes."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir01_s3_d6_q1",
                            "How do wild oyster beds benefit coastal salt marshes during winter storms?",
                            "They function as natural barriers that weaken incoming waves ahead of the marshes.",
                            [
                                (
                                    "Fragile salt marshes dissipate storm surges before muddy waves reach wild oyster reefs.",
                                    "主客体颠倒：是外侧牡蛎礁保护脆弱盐沼，而非盐沼替牡蛎礁挡浪。",
                                    "subject_reversal",
                                ),
                                (
                                    "Winter storm surges deposit fresh mud that helps engineers build concrete breakwaters.",
                                    "把比喻 living breakwaters（活体防波堤）曲解为人类工程师修建混凝土防波堤。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Wild oyster beds prevent tidal flooding across deep offshore basins throughout the year.",
                                    "范围与地点双重越界：原文仅指浅水河口冬季削弱风浪，并非全年防止深海盆地潮汐洪涝。",
                                    "absolute_modifier",
                                ),
                            ],
                            "act as living breakwaters 对位 function as natural barriers，dissipate wave energy 对位 weaken incoming waves。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir01_s3_d7",
                "tierLabel": "transform",
                "branchTag": "verbatim_trap",
                "errorTags": ["reading_anchor_miss", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "因果倒置原词陷阱：中世纪石堰水磨与泥沙淤积",
                    "passage": (
                        "Medieval flour mills along chalk streams generated steady mechanical power, yet their stone "
                        "weirs trapped downstream gravel and choked gravel-bed spawning grounds used by wild trout."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir01_s3_d7_q1",
                            "What unintended environmental drawback resulted from medieval stone mill weirs?",
                            "They obstructed river sediment movement and damaged breeding habitats for native fish.",
                            [
                                (
                                    "Wild trout spawning grounds choked stone mill weirs and halted steady mechanical power.",
                                    "主客体因果彻底倒置：集齐全部原词，却把“石堰淤塞鳟鱼产卵场”说成“产卵场堵塞石堰停机”。",
                                    "subject_reversal",
                                ),
                                (
                                    "Chalk streams lost all mechanical power unless millers cleared wild trout from stone weirs.",
                                    "恶意用 unless 嫁接虚假条件，原文从未说必须清除野生鳟鱼才能维持水磨动力。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Medieval millers built gravel spawning beds beside stone weirs to farm commercial trout.",
                                    "原文明确说石堰窒息了野生鳟鱼产卵床（choked spawning grounds），而非建产卵床养鱼。",
                                    "tfng_overinference",
                                ),
                            ],
                            "trapped downstream gravel 对位 obstructed river sediment movement，choked spawning grounds used by wild trout 对位 damaged breeding habitats for native fish。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir01_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "pos_hypernym",
                "errorTags": ["ielts:reading_paraphrase", "synonym_paraphrase"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "城市微气候与透水行道树池三问实战 —— 210 词双栏台同义排雷",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Urban heat islands intensify when dark asphalt roads absorb solar radiation throughout "
                                "clear summer afternoons and release trapped warmth slowly after sunset. Municipal "
                                "planners have long planted avenue trees to shade city pavements, yet recent "
                                "thermal-imaging surveys conducted across Melbourne and Madrid reveal that canopy width "
                                "alone rarely guarantees daytime cooling. Where watertight concrete kerbs surround "
                                "narrow street tree pits, shallow roots struggle to extract adequate soil moisture "
                                "between brief summer showers, forcing leaves to shut their microscopic pores during "
                                "peak afternoon heat and halting evaporative cooling altogether."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "When civil engineers replaced sealed kerbs with porous paving slabs that channel storm "
                                "runoff directly into underground root zones, leaf transpiration persisted steadily even "
                                "during thirty-eight-degree heatwaves. Pavement surface temperatures beneath well-watered "
                                "canopies fell by up to twelve degrees Celsius, whereas neighbouring streets planted "
                                "with identical tree species inside dry sealed pits recorded barely a two-degree drop "
                                "at midday. Researchers concluded that combining urban forestry with water-permeable "
                                "street surfaces is vital if growing cities hope to shield older residents and outdoor "
                                "workers from severe summer heat stress. Long-term monitoring across both cities also "
                                "confirmed that porous slabs reduced localised storm water puddling around busy tram "
                                "stops during sudden autumn downpours."
                            ),
                        },
                    ],
                    "questions": [
                        {
                            "qId": "ir01_s4_mq1",
                            "qType": "mcq",
                            "qTypeLabel": "单项选择",
                            "prompt": "Why did street trees planted inside narrow concrete pits fail to cool pavements during extreme heat?",
                            "options": [
                                "Insufficient root water forced leaves to close tiny openings and cease evaporation.",
                                "Dark tree bark absorbed extra solar radiation throughout warm nights after sunset.",
                                "Excessive storm runoff flooded narrow root zones and rotted lower tree trunks.",
                                "Planners in Melbourne and Madrid chose tree species with unusually narrow canopies.",
                            ],
                            "correctIndex": 0,
                            "explanation": "A 段末句 shallow roots struggle to extract adequate soil moisture -> Insufficient root water；shut their microscopic pores... halting evaporative cooling -> close tiny openings and cease evaporation。",
                        },
                        {
                            "qId": "ir01_s4_mq2",
                            "qType": "mcq",
                            "qTypeLabel": "单项选择",
                            "prompt": "What difference did engineers observe after installing porous paving slabs around avenue trees?",
                            "options": [
                                "Identical cooling drops of twelve degrees occurred across both dry sealed pits and porous streets.",
                                "Midday air temperatures across surrounding districts dropped by twelve degrees after sunset.",
                                "Tree roots cracked porous paving slabs whenever storm runoff entered narrow kerbs.",
                                "Leaves continued releasing water vapour during heatwaves, sharply lowering pavement heat.",
                            ],
                            "correctIndex": 3,
                            "explanation": "B 段首二句 leaf transpiration persisted steadily even during thirty-eight-degree heatwaves 且铺装表面降温达 12°C，对位选项 D。",
                        },
                        {
                            "qId": "ir01_s4_mq3",
                            "qType": "mcq",
                            "qTypeLabel": "单项选择",
                            "prompt": "What broad recommendation did the researchers make for municipal heat management?",
                            "options": [
                                "Replacing all urban avenue trees with pale concrete slabs that reflect midday sunlight.",
                                "Restricting elderly residents from walking outdoors during Melbourne and Madrid summers.",
                                "Pairing street tree planting with pavement designs that allow rainwater to soak underground.",
                                "Resurfacing wide asphalt avenues so trapped solar heat dissipates rapidly after sunset.",
                            ],
                            "correctIndex": 2,
                            "explanation": "B 段末句 combining urban forestry with water-permeable street surfaces 完整同义改写为 Pairing street tree planting with pavement designs that allow rainwater to soak underground。",
                        },
                    ],
                },
            }
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir01_1",
                "cardType": "rule",
                "ruleTitleZh": "学术同义改写双核：具体下义归入上位范畴 + 动态谓语名词化",
                "coreFormula": "下义具体词 (bees/oak) -> 上位范畴词 (pollinators/hardwood) | 动词+副词 ⇄ 形容词+动作名词",
                "pitfallSummaryZh": "切勿拿题干里的抽象上位词或动词原形回原文死找一模一样的拼写，要主动预判原文会出现具体物种、材料实例或词性转换。",
                "remediationRoute": {
                    "unitId": "IR01",
                    "atomId": "atom:ielts:reading_ir01",
                    "stageIndex": 2,
                    "sliceId": "ir01_sl1_pos_hypernym",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR01&stage=2",
                    "labelZh": "回看 IR01 词性转换与上下义概括切片",
                },
                "variants": [
                    make_variant(
                        "ir01_dep1_v1",
                        "原文写 'Wheat and rye harvests declined steeply across upland farms.'，哪项构成标准学术同义替换？",
                        "Cereal crop yields suffered a sharp drop across high-altitude farms.",
                        [
                            (
                                "Wheat and rye prices doubled steeply across all lowland grain markets.",
                                "把产量下降 harvests declined 偷换成了市场价格翻倍，且改 upland 为 lowland。",
                                "synonym_paraphrase",
                            ),
                            (
                                "High-altitude farmers reduced wheat and rye planting areas slightly on gentle slopes.",
                                "程度与对象双重偏离：原文是收成急剧下滑（declined steeply），而非微调缓坡播种面积。",
                                "absolute_modifier",
                            ),
                            (
                                "Steep upland farms produced record wheat and rye harvests every autumn.",
                                "record harvests（创纪录丰收）与原文 declined steeply（急剧减产）方向完全相反。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "wheat and rye 上位概括为 cereal crop，harvests 对位 yields，动词短语 declined steeply 名词化为 experienced a sharp reduction。",
                    ),
                    make_variant(
                        "ir01_dep1_v2",
                        "题干询问 'damage to marine vessels'，扫读原文时最应重点留意的下义具体表达是？",
                        "cracked hulls on cargo ships and fishing boats",
                        [
                            (
                                "freight tariffs charged on imported timber cargoes",
                                "港口进口木材货运费率虽属海运贸易语境，但涉及费用而非船体本身物理受损。",
                                "reading_anchor_miss",
                            ),
                            (
                                "improved stone lighthouses built on mainland cliffs",
                                "陆地悬崖灯塔升级属于海岸建筑，并不等同于船只本体受损。",
                                "synonym_paraphrase",
                            ),
                            (
                                "seasonal migration routes of coastal whales and seabirds",
                                "海洋鲸类与海鸟迁徙虽含海洋语境，但对象是野生动物而非人工船舶受损。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "cargo ships and fishing boats 是上位词 marine vessels 的典型下义词，cracked hulls 具体对应 damage。",
                    ),
                    make_variant(
                        "ir01_dep1_v3",
                        "原文 'Copper pipes corroded swiftly in acidic groundwater.' 经词性转换后的等值表述是？",
                        "Acidic underground water caused rapid corrosion in copper piping.",
                        [
                            (
                                "Copper pipes purified acidic groundwater swiftly without any corrosion.",
                                "照搬原词却把 corroded（被腐蚀）篡改为 purified... without corrosion。",
                                "synonym_paraphrase",
                            ),
                            (
                                "Acidic groundwater flowed swiftly through corroded copper supply pipes.",
                                "副词修饰错位：swiftly 在原文修饰腐蚀速度极快，而非地下水在锈管内流动速度快。",
                                "tfng_overinference",
                            ),
                            (
                                "Rapid corrosion turned copper pipes into acidic groundwater sources.",
                                "因果主客体颠倒：是酸性地下水腐蚀铜管，而非铜管变成地下水源。",
                                "subject_reversal",
                            ),
                        ],
                        "动词+副词 corroded swiftly 转换为形容词+名词 rapid corrosion，主客体因果关系严密守恒。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir01_2",
                "cardType": "rule",
                "ruleTitleZh": "极性守恒与原词排雷铁律：高密度原词拼贴必查隐性否定与绝对词",
                "coreFormula": "Seldom/Starve/Without 极性必守恒 | 跨句原词剪贴 + only/all = 假选项",
                "pitfallSummaryZh": "遇到集齐定位段四五个长原词的选项切勿盲选，务必核查是否漏看了句首 seldom/little 或被塞进了 only/all 篡改边界。",
                "remediationRoute": {
                    "unitId": "IR01",
                    "atomId": "atom:ielts:reading_ir01",
                    "stageIndex": 2,
                    "sliceId": "ir01_sl3_verbatim_trap",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR01&stage=2",
                    "labelZh": "回看 IR01 泥炭地慢镜头与原词拼贴排雷切片",
                },
                "variants": [
                    make_variant(
                        "ir01_dep2_v1",
                        "原文 'Little evidence supports the claim that vertical farms reduce city freight traffic.' 意味着？",
                        "There is scant proof that urban vertical farming cuts municipal delivery transport.",
                        [
                            (
                                "Vertical farms have sharply reduced city freight traffic according to recent evidence.",
                                "漏看句首准否定词 Little evidence，把“几乎无证据支持”看成了“已有证据证实”。",
                                "synonym_paraphrase",
                            ),
                            (
                                "City freight traffic prevents engineers from building vertical farms in urban centres.",
                                "跨词拼贴并颠倒主客体：把“垂直农场能否减货运”篡改为“货运阻止建垂直农场”。",
                                "subject_reversal",
                            ),
                            (
                                "Vertical farms double city freight traffic across every metropolitan district.",
                                "缺乏证据支持“减少货运”并不等于证明“所有城区货运翻倍”，属过度反推。",
                                "tfng_overinference",
                            ),
                        ],
                        "准否定名词短语 Little evidence supports... 同义对位 scant proof that...，reduce city freight traffic 对位 cuts municipal delivery transport。",
                    ),
                    make_variant(
                        "ir01_dep2_v2",
                        "二选一纠结时：选项 A 照抄相邻两句 5 个醒目长原词但用 only 连接，选项 B 零长词复现却精准改写了主谓宾，应选？",
                        "核实 A 的唯一词是否篡改边界，确认语义同构后选完整改写的 B",
                        [
                            (
                                "直接勾选原词重合数最多的 A，因为学术阅读越贴近原文原词拼写越安全",
                                "盲目迷信字面原词重合度正是掉进跨句拼贴陷阱的头号诱因。",
                                "reading_anchor_miss",
                            ),
                            (
                                "凡是出现原文未印出的新英文单词一律视为无中生有，直接排除选项 B",
                                "把合法的上下义与近义改写误判为无中生有，会导致筛掉几乎所有真答案。",
                                "synonym_paraphrase",
                            ),
                            (
                                "不再回原文核对定位句，凭个人环保或科学常识挑选听起来最温和的一项",
                                "脱离文本证据链凭主观背景常识做题违背雅思阅读实证核对原则。",
                                "tfng_overinference",
                            ),
                        ],
                        "雅思阅读真答案依赖语义同构重述，而跨句原词剪贴配绝对限定词 only 是经典命题干扰套路。",
                    ),
                    make_variant(
                        "ir01_dep2_v3",
                        "原文 'Shade nets deter birds from pecking ripening grapes, though afternoon airflow drops slightly.' 哪项正确？",
                        "Protective netting keeps birds off maturing fruit while slightly curbing airflow.",
                        [
                            (
                                "Ripening grapes deter afternoon airflow only when birds peck through vineyard shade nets.",
                                "恶劣原词大杂烩：照抄五个原词却拼出毫无逻辑的虚假唯一条件句。",
                                "reading_anchor_miss",
                            ),
                            (
                                "Protective netting severely restricts afternoon ventilation and delays grape ripening.",
                                "程度篡改与无据延伸：把原文气流轻微下降（drops slightly）夸大为严重阻碍通风并推迟成熟。",
                                "absolute_modifier",
                            ),
                            (
                                "Vineyard birds peck ripening grapes more aggressively beneath protective shade nets.",
                                "极性看反：deter birds from pecking 是阻止鸟类啄食，而非加剧啄食。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "deter birds from pecking ripening grapes 对位 keeps birds away from maturing fruit，drops slightly 对位 modestly reducing。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IR02 — 三级定位锚点体系与顺序/乱序题型作战总表
# =============================================================================
IR02: Dict[str, Any] = {
    "unitId": "IR02",
    "atomId": "atom:ielts:reading_ir02",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 2,
    "code": "IR02",
    "titleZh": "三级定位锚点体系与顺序/乱序题型作战总表",
    "subtitleZh": "按防改写硬度分级题干锚点，联动顺序题上下夹逼与乱序题后置并发扫读，终结全文反复返工",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.2"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么别人 18 分钟做完一篇阅读，你却为了找一道题把 800 词长文来回重读四遍？",
        "scenarioContextZh": "阅读超时九成源于两大失误：一是拿极易被改写的软动词去大海捞针；二是开局先啃乱序的“段落细节配对题”，导致每做一题就把全文从头扫到尾。",
        "contrastivePair": {
            "wrongSentence": "按题号死磕：一上来先做 Questions 14–18 乱序段落细节配对，每题通读一遍八百词全文。",
            "wrongNoteZh": "乱序题毫无位置约束，裸做五道题等于盲读全文五遍，时间直接崩盘。",
            "rightSentence": "Solve ordered anchor drills first to map paragraphs, then clear unordered matching in one pass.",
            "rightNoteZh": "先用铁锚/铜锚速破顺序题（判断/填空/单选）摸清每段主旨坐标，最后顺手核销乱序配对题。",
        },
        "cognitiveInsightZh": "定位先分硬度，做题先分顺乱：【一级铁锚】（年代/大写专名/连字符术语）>【二级铜锚】（具象领域名词）>【三级软核】（抽象动词形容词，只判题不扫读）；【顺序题卡位夹逼，乱序题后置顺带】。",
        "entryQuickCheck": make_quick_check(
            "ir02_s1_qc",
            "当某篇阅读同时包含：① 段落细节信息配对（乱序）、② 判断题 TFNG（顺序）、③ 局部笔记填空（顺序）时，最高效的作战顺序是？",
            "先划出 ② 与 ③ 的铁锚/铜锚优先完成顺序题并标记段落主题，最后一次扫读收割 ①",
            [
                (
                    "严格按试卷印刷题号先死磕 ① 段落细节配对，找不到就把全文反复通读直到找出为止",
                    "开局硬啃乱序细节配对会导致全文重复无效扫读四五遍，直接拖垮后两篇配速。",
                    "slow_reflex",
                ),
                (
                    "先不看任何题目，花八分钟从头到尾精读全文理清脉络后，再按题号从 ① 依次往后作答",
                    "不带锚点先行精读全文再回头做乱序配对，会导致定位时仍需二次重扫，严重透支配速。",
                    "slow_reflex",
                ),
                (
                    "按题号提取 ① 中抽象概括词回文逐行扫读，暂不理会后两组顺序题里的年份与人名专名",
                    "抽象概括词在原文几乎必被同义替换，搁置后两组题的年份与专名铁锚会大幅拖慢首轮定位。",
                    "reading_anchor_miss",
                ),
            ],
            "顺序题（TFNG 与局部填空）自带天然段落递增坐标，先做完它们就等于免费摸清了各段内容，再回头核销乱序段落细节配对只需一遍。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir02_sl1_hard_medium",
                "branchTag": "hard_medium_anchors",
                "badge": "阅读机制 1",
                "headlineZh": "三级定位锚点硬度谱：铁锚（专名/数字）> 铜锚（具象名词）> 软核（谓语修饰）",
                "explanationZh": "一级铁锚（1874, Bell Rock, Dr Evans, X-ray）在原文几乎零改写，3 秒眼球跳读即中；无铁锚题必抓二级铜锚（具体器物/物种/物质，如 granite, termites, barges）；三级软核（accelerate, vital）绝不用来扫读，留到定位后核对逻辑。",
                "formulaText": "扫读优先级：[1级大写专名/年代数字/特殊符号] -> [2级具象领域名词] (严禁拿3级抽象动词扫读)",
                "contrastivePair": {
                    "wrongSentence": "题干无大写字母时慌了神，拿 significant change 或 influence 全文乱找。",
                    "wrongNoteZh": "高频抽象学术词满篇皆可改写，毫无视觉驻留度与段落区分度。",
                    "rightSentence": "Lock concrete domain nouns such as limestone kilns or freight barges to pinpoint the paragraph.",
                    "rightNoteZh": "具象物质与工程器物名词（石灰窑、货运驳船）即便改写也逃不出固定语义场，定位极稳。",
                },
                "microCheck": make_quick_check(
                    "ir02_s2_qc1",
                    "以下哪组题干词属于没有大写专名时最可靠的“二级铜锚（具象领域名词）”？",
                    "freight barges 与 canal locks —— 货运驳船与运河船闸",
                    [
                        (
                            "significantly improve 与 potential impact —— 显著改善与潜在影响",
                            "纯抽象程度与因果套话属于三级软核，原文随时可改写为 boost 或 consequence。",
                            "reading_anchor_miss",
                        ),
                        (
                            "various factors 与 recent developments —— 多种因素与近期发展",
                            "全篇任何段落都可能涉及的泛化学术壳词，完全不具备单段定位能力。",
                            "reading_anchor_miss",
                        ),
                        (
                            "contribute to 与 widely believed —— 促成与普遍认为",
                            "高频关系动词与观点引导词只用于定位后的逻辑判题，不能充当扫读锚点。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "freight barges 与 canal locks 指代具体工程设施与交通载具，在段落中辨识度高且极难被泛化抹除。",
                ),
            },
            {
                "sliceId": "ir02_sl2_ordered_sandwich",
                "branchTag": "ordered_sandwich",
                "badge": "阅读机制 2",
                "headlineZh": "顺序题型“上下夹逼定位法”：两道铁锚题直接框死中间无锚题的物理区间",
                "explanationZh": "判断题（TFNG/YNNG）、单选题（Single MCQ）与常规局部填空（Note/Table/Flowchart/局部 Summary）总体严格遵循原文出题顺序。当第 20 题全是软词难定位时，先锁第 19 题（如 1952）和第 21 题（如 Dr Grant），第 20 题答案必夹在两处之间（若两处紧挨无该信息则直判 NOT GIVEN）！",
                "formulaText": "Q(n) 锁在 B 段末 + Q(n+2) 锁在 D 段首 => 无铁锚 Q(n+1) 100% 被框死在 C 段！",
                "contrastivePair": {
                    "wrongSentence": "第 20 题没年份人名找不到，于是从 A 段第一行到 G 段末行重读全文。",
                    "wrongNoteZh": "忘记 TFNG 严格顺序原则，白白浪费上下两道铁锚题已经画好的物理边界。",
                    "rightSentence": "Bracket a hard-to-locate ordered question tightly between the confirmed anchors above and below it.",
                    "rightNoteZh": "先定两头铁锚再夹击中间，把 800 词搜索面瞬间压缩到 60 词单段之内。",
                },
                "microCheck": make_quick_check(
                    "ir02_s2_qc2",
                    "做 TFNG 时，Q1 凭年份 1912 锁在 B 段第 4 行，Q3 凭人名 Dr Cole 锁在 C 段第 6 行；而 Q2 全是抽象词。此时应去哪里核查 Q2？",
                    "严格聚焦在 B 段第 4 行之后至 C 段第 6 行之间的夹逼区间内逐句精读核对",
                    [
                        (
                            "跳出 B、C 两段范围，继续往 D 段之后扫读全文寻找是否印有与 Q2 完全相同的抽象动词",
                            "违背 TFNG 严格顺序原则，越过 Q3 下界往后段找重词极易被无关段落的同形词误导。",
                            "reading_anchor_miss",
                        ),
                        (
                            "因夹逼区间内未出现 Q2 题干的字面原词，不核查是否存在同义改写就直接判定为 FALSE",
                            "未见原词可能存在同义转换或属信息未提及（NOT GIVEN），绝不可因缺字面原词直接判 FALSE。",
                            "tfng_overinference",
                        ),
                        (
                            "认为无专名题不受顺序原则约束，倒回 A 段首句起重新逐段通读以排查早期背景铺垫",
                            "无专名判断题同样受上下题顺序约束，倒回 Q1 之前的 A 段重读只会白白损耗定位时间。",
                            "slow_reflex",
                        ),
                    ],
                    "TFNG 严格遵守原文顺序出题，Q1 与 Q3 的铁锚已为 Q2 划出精确物理围栏，既防漏找也能在区间确无此话时自信判 NOT GIVEN。",
                ),
            },
            {
                "sliceId": "ir02_sl3_unordered_routing",
                "branchTag": "unordered_routing",
                "badge": "阅读机制 3",
                "headlineZh": "顺序 vs 乱序作战总表：乱序配对后置并发，人名观点先圈全部人名坐标",
                "explanationZh": "必须背熟顺乱属性表：【顺序军团】= TFNG/YNNG、单选 MCQ、句子配对题干、常规 Note/Table/Flowchart 填空；【乱序军团】= 段落信息配对（Which paragraph contains）、段落标题（List of Headings，按段顺读但选项乱）、人名-观点配对（人名按首次出现或乱序复现，须先在全文把所有人名全部圈出再集中比对引号/宾语从句）。",
                "formulaText": "顺序军团（夹逼速破）先行 -> 人名配对（全文先圈死所有人名） -> 段落细节配对（熟文最后核销）",
                "contrastivePair": {
                    "wrongSentence": "做人名观点配对时，按选项观点一句句回全文找，忘了同一学者在 B 段和 F 段各发了一次言。",
                    "wrongNoteZh": "漏圈该学者第二次出场的位置，导致恰好处在 F 段的真正观点句被直接漏掉。",
                    "rightSentence": "Circle every appearance of listed researchers across all paragraphs before matching their claims.",
                    "rightNoteZh": "人名是一级铁锚，先花 20 秒把名单上所有学者的全部出场位置圈全，再只读其观点句即可精准锁定。",
                },
                "microCheck": make_quick_check(
                    "ir02_s2_qc3",
                    "面对乱序的“学者人名—学术观点配对题（Matching Features）”，最防漏点的高效操作是？",
                    "先在全篇圈出名单学者的全部出场位置与复现处，再集中比对言论改写",
                    [
                        (
                            "假定每位学者在全文只会出现唯一一次，找到第一次出场句后就绝不再往后段扫读",
                            "考官常在首段仅介绍学者头衔，而在末段二次点名时才给出真正考到的核心论断。",
                            "reading_anchor_miss",
                        ),
                        (
                            "不圈原文学者姓名，按选项 A 到 F 的顺序逐条提取观点关键词回全文从头检索对应句",
                            "舍弃零改写的大写人名铁锚不用，反拿已被高度同义改写的选项词逐条扫全文，极易漏解超时。",
                            "slow_reflex",
                        ),
                        (
                            "默认选项 A 到 F 的观点顺序与原文第一段到第六段的顺序百分之百一一对应",
                            "人名观点配对属于典型乱序题型，选项排列顺序与原文段落顺序绝不绑定。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "人名属于最好找的一级铁锚，且阅读常把同一学者的核心反驳放在后段二次出场处；先全篇圈死人名坐标能彻底杜绝漏看。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir02_we_lighthouse",
            "modality": "reading",
            "title": "苏格兰贝尔岩外海石塔工程：铁锚夹逼与具象铜锚定位慢镜头",
            "questionTypeLabel": "Ordered Locating & Sandwiching Walkthrough",
            "contextPassageOrTranscript": (
                "Building permanent masonry lighthouses on wave-swept offshore reefs posed one of nineteenth-century "
                "Britain's toughest civil engineering challenges. Before stone towers existed, timber beacons anchored "
                "on underwater rocks off eastern Scotland were repeatedly smashed by winter gales within a couple of "
                "seasons. In 1807, Scottish engineer Robert Stevenson began constructing a thirty-five-metre tower "
                "on the Bell Rock reef, a sandstone ledge uncovered only for a few hours during low spring tides. "
                "Because mortar could not set reliably beneath pounding surf, Stevenson designed interlocking granite "
                "blocks carved with dovetail joints and fastened each course vertically using oak dowels. Iron "
                "railway tracks laid temporarily across the reef allowed masons to haul dressed stones swiftly from "
                "anchored barges before the rising tide flooded the foundation pit. When the lantern first shone in "
                "February 1811, clockwork machinery rotated red and white glass reflectors so mariners could "
                "distinguish the reef from mainland coastal lights. Over six decades later, in 1874, lighthouse "
                "keepers replaced expensive sperm-whale oil burners with multi-wick mineral paraffin lamps, doubling "
                "beam range during thick North Sea fog without altering Stevenson's original granite masonry. "
                "Remarkably, the lower stone courses have never required structural replacement despite two centuries "
                "of Atlantic storm surges."
            ),
            "questionStem": "Ordered Q2 (between Q1 anchored at 1807 and Q3 anchored at February 1811): How did construction crews transport heavy cut stones across the Bell Rock reef during brief low-tide windows?",
            "options": [
                "A. By floating granite blocks over pounding surf inside paraffin-powered timber beacons.",
                "B. By moving the dressed masonry along temporary iron rails laid between barges and the pit.",
                "C. By winching stones down from mainland coastal cliffs using clockwork glass machinery.",
                "D. By sliding uncut sandstone ledges directly across frozen winter sea ice at low tide.",
            ],
            "answerSummaryZh": "正确选项 B：利用顺序题上锚 1807 与下锚 February 1811 将搜索区精准锁在段落中部两句，再对位二级铜锚 Iron railway tracks 与 anchored barges 即可一击命中。",
            "steps": [
                {
                    "stepId": "ir02_we_st1",
                    "stepBadge": "第 1 步 · 上下铁锚夹逼画框",
                    "instructionZh": "利用顺序题坐标：上题锁在 In 1807，下题锁在 February 1811，无需看首尾背景句，直接把本题搜索范围框死在两处年份之间的两句话！",
                    "focusHighlights": [
                        {"text": "In 1807, Scottish engineer Robert Stevenson", "role": "signal", "label": "上界铁锚 (Q1)"},
                        {"text": "When the lantern first shone in February 1811", "role": "signal", "label": "下界铁锚 (Q3)"},
                    ],
                },
                {
                    "stepId": "ir02_we_st2",
                    "stepBadge": "第 2 步 · 区间内抓二级具象铜锚",
                    "instructionZh": "在夹逼框内部核对题干具象动作与器物 transport heavy cut stones：视线直接钉在 Iron railway tracks、haul dressed stones 与 anchored barges 上。",
                    "focusHighlights": [
                        {"text": "Iron railway tracks laid temporarily across the reef", "role": "subject", "label": "二级器物铜锚"},
                        {"text": "haul dressed stones swiftly from anchored barges", "role": "verb", "label": "对位 transport cut stones"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "越界跨锚拼贴", "reasonZh": "timber beacons 位于 1807 上锚之前，paraffin 位于 1874 下锚之后，均越出夹逼边界。"},
                        {"label": "选项 C", "trapTypeZh": "下界越位杂交", "reasonZh": "clockwork 与 mainland coastal lights 属于 1811 亮灯后的光学识别机制，与运石无关。"},
                        {"label": "选项 D", "trapTypeZh": "无中生有编造", "reasonZh": "原文从未提及冬季海冰滑运（frozen winter sea ice），且运送的是切割好的花岗岩而非砂岩礁体。"},
                    ],
                },
                {
                    "stepId": "ir02_we_st3",
                    "stepBadge": "第 3 步 · 同义核验锁定真解",
                    "instructionZh": "核对区间证据句：haul dressed stones ⇄ moving the dressed masonry；Iron railway tracks laid temporarily ⇄ temporary iron rails。",
                    "focusHighlights": [
                        {"text": "before the rising tide flooded the foundation pit", "role": "modifier", "label": "对位 brief low-tide windows"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir02_we_st3_qc",
                        "若该题组紧接着出现第 4 道顺序填空题，题干含铜锚 'thick North Sea fog'，你的视线应从哪里起扫？",
                        "直接从下界铁锚 February 1811 往后扫读，瞬间命中 1874 煤油灯升级句",
                        [
                            (
                                "回到段落最开头第一句重新通读 timber beacons 被冬季风暴摧毁的历史背景",
                                "倒退回 Q1 之前的开头句重读，违反顺序题单向推进规律并浪费时间。",
                                "slow_reflex",
                            ),
                            (
                                "只在 1807 与 February 1811 中间的修铁路运石句里反复死找 North Sea fog",
                                "那是 Q2 的已结案区间，Q4 的证据位于 Q3（February 1811）之后。",
                                "reading_anchor_miss",
                            ),
                            (
                                "因 1811 句已提及灯塔亮灯，不再往后看 1874 句，直接从 1811 句中抽取 reflectors 填入",
                                "1811 句仅交代红白反光镜区分航标，并未涉及北海浓雾射程升级，属未扫到下界后方即提前止步。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "顺序题坐标单向递增：第 3 题已推进至 February 1811，第 4 题必然位于 February 1811 之后的 1874 段落后部。",
                    ),
                    "takeawayRuleZh": "做顺序题永远在卷面边缘标出已锁定的年份/专名行号；任何越出上下锚围栏的拼贴选项直接一票否决！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir02_s3_d1",
                "tierLabel": "locate",
                "branchTag": "hard_medium_anchors",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "svo_spotter",
                    "prompt": "请点选出该阅读题干中全部 3 组几乎无法被同义替换的【一级铁锚（年份 / 法案专名 / 大写城市）】：",
                    "tokens": [
                        "How",
                        "did",
                        "the",
                        "1956",
                        "Clean Air Act",
                        "alter",
                        "household",
                        "heating",
                        "across",
                        "London?",
                    ],
                    "targetIndices": [3, 4, 9],
                    "explanation": "年份 1956、大写专名法案 Clean Air Act 与城市名 London 属于零改写一级铁锚；而动词 alter 与泛化词 household heating 极易在原文被改写。",
                },
            },
            {
                "drillId": "ir02_s3_d2",
                "tierLabel": "locate",
                "branchTag": "hard_medium_anchors",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "svo_spotter",
                    "prompt": "该题干不含大写与数字，请点选出最适合用来扫读锁段的 3 组【二级具象领域名词锚点】：",
                    "tokens": [
                        "Why",
                        "do",
                        "forest",
                        "termites",
                        "construct",
                        "porous",
                        "ventilation chimneys",
                        "before",
                        "monsoon rains",
                        "arrive?",
                    ],
                    "targetIndices": [3, 6, 8],
                    "explanation": "无大写与数字时，具体生物 termites（白蚁）、具象构造 ventilation chimneys（通风烟囱）与自然现象 monsoon rains（季风暴雨）是最稳的二级铜锚，远优于抽象动词 construct 与 arrive。",
                },
            },
            {
                "drillId": "ir02_s3_d3",
                "tierLabel": "locate",
                "branchTag": "ordered_sandwich",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "svo_spotter",
                    "prompt": "请点选出该学术证据长句中的 3 组核心定位坐标（【年份铁锚】、【学者专名铁锚】与【具象仪器铜锚】）：",
                    "tokens": [
                        "Following",
                        "the",
                        "1889",
                        "estuary",
                        "survey,",
                        "Dr Evans",
                        "installed",
                        "bronze",
                        "tide gauges",
                        "along",
                        "stone",
                        "piers.",
                    ],
                    "targetIndices": [2, 5, 8],
                    "explanation": "1889（年份铁锚）、Dr Evans（人名铁锚）与 tide gauges（潮汐计具象仪器铜锚）共同构成三点一线高速扫读路标。",
                },
            },
            {
                "drillId": "ir02_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "ordered_sandwich",
                "errorTags": ["reading_anchor_miss", "slow_reflex"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "顺序题上下夹逼实战决策",
                    "passage": (
                        "In a six-question TFNG set, you have confirmed Question 1 at Paragraph B (line 3, anchor: "
                        "'1928') and Question 3 at Paragraph D (line 2, anchor: 'Professor Morgan'). Question 2 asks "
                        "whether local farmers welcomed irrigation subsidies, containing no numbers or capital letters."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir02_s3_d4_q1",
                            "What is the fastest and safest procedure to determine the answer to Question 2?",
                            "Scan concrete nouns like farmers or irrigation strictly between Paragraph B line 3 and Paragraph D line 2.",
                            [
                                (
                                    "Re-read the entire eight-paragraph article from Paragraph A to Paragraph H looking for the exact verb welcomed.",
                                    "放弃上下锚夹逼围栏去盲扫全文，且死找极易改写的软动词 welcomed，双重低效。",
                                    "slow_reflex",
                                ),
                                (
                                    "Search Paragraph F and Paragraph G first because subsidies are usually discussed near the conclusion.",
                                    "主观臆断段落结构而跳出顺序题 Q1–Q3 的物理夹逼区间，必掉入后文重词陷阱。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Mark FALSE immediately whenever Paragraph C does not print the exact two words irrigation subsidies.",
                                    "未见原词可能存在同义改写（如 water grants）或属 NOT GIVEN，绝不可盲判 FALSE。",
                                    "tfng_overinference",
                                ),
                            ],
                            "TFNG 严格顺序出题：Q2 的证据（或缺失）100% 落在 B 段第 3 行至 D 段第 2 行之间，在此窄区间查二级铜锚 farmers/irrigation 即可定案。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir02_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "unordered_routing",
                "errorTags": ["slow_reflex", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "混合题组乱序后置作战总表",
                    "passage": (
                        "Passage 2 (Paragraphs A–G) carries three question groups: Questions 14–18 ask 'Which paragraph "
                        "contains the following information?'; Questions 19–22 are a Note Completion block anchored to "
                        "'Victorian Glasshouses (1845–1880)'; Questions 23–26 are YES / NO / NOT GIVEN statements."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir02_s3_d5_q1",
                            "Which execution sequence minimises repeated full-text scanning across Passage 2?",
                            "Solve ordered Questions 19–22 and 23–26 via hard anchors first, then clear Questions 14–18.",
                            [
                                (
                                    "Tackle Questions 14–18 one by one from Paragraph A to Paragraph G before looking at Question 19.",
                                    "开局逐题硬扫乱序段落信息配对，会导致未摸清文章结构前把全文重复通读五遍。",
                                    "slow_reflex",
                                ),
                                (
                                    "Answer Questions 14–18 first by skimming only each paragraph's opening topic sentence before moving on.",
                                    "把段落细节配对误作标题主旨题：细节信息常藏在段中例证或转折句内，只扫首句必漏核心证据。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Assume Questions 14–18 follow strict paragraph order from A to E and assign letters sequentially.",
                                    "段落信息配对是彻底的乱序题型，甚至可能出现同一段落含两条信息（NB 提示）。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "19–22（带年代铁锚的顺序笔记填空）与 23–26（顺序判断）能快速定位并帮你顺带摸清各段核心内容，最后再一次性核销 14–18 乱序细节配对最高效。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir02_s3_d6",
                "tierLabel": "transform",
                "branchTag": "ordered_sandwich",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "双年份铁锚夹逼精准抽词 —— 古罗马渡槽砂浆",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "During an 1894 survey outside Naples, engineers mapped three Roman aqueduct tunnels cut "
                        "through hillside rock. Chemical testing revealed that masons had mixed crushed limestone with "
                        "volcanic ash to seal porous channel walls against mineral seepage. By 1912, municipal "
                        "authorities restored two intact sections to supply coastal orchards."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "template": (
                        "1894 survey: mapped three hillside aqueduct tunnels.\n"
                        "Waterproofing method: blended volcanic ash with powdered ____ to line channel walls.\n"
                        "1912 restoration: reopened two tunnel sections for orchard irrigation."
                    ),
                    "answers": [["limestone"]],
                    "explanation": "上锚 1894 与下锚 1912 将第 2 行笔记精准夹逼在中间句，powdered 对位 crushed，with 对位 mixed... with，直接提取原词 limestone。",
                },
            },
            {
                "drillId": "ir02_s3_d7",
                "tierLabel": "transform",
                "branchTag": "unordered_routing",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "无铁锚句二级铜锚锁词 —— 内河货运驳船改造",
                    "variant": "sentence",
                    "source": "reading",
                    "passage": (
                        "Regional transport reports often focus on electrified rail corridors, yet inland waterways "
                        "quietly move bulk grain harvests at a fraction of motorway fuel use. Narrow freight barges "
                        "face bottlenecks mainly where ageing canal locks delay upstream passage for several hours."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "template": "Upstream journeys by inland freight barges are chiefly slowed down by old ____.",
                    "answers": [["canal locks"]],
                    "explanation": "题干不含年份与大写，抓二级具象铜锚 freight barges 直接锁定末句；slowed down 对位 delay，old 对位 ageing，提取具象设施原词 canal locks。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir02_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "ordered_sandwich",
                "errorTags": ["reading_anchor_miss", "ielts:reading_paraphrase"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "布里斯托尔浮动海港排淤工程：三级锚点双栏综合定位 —— 208 词",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Bristol's historic harbour sits several miles inland along the tidal River Avon, where "
                                "twice-daily tides exceed twelve metres—among the highest coastal tidal ranges recorded "
                                "anywhere in the world. Prior to 1809, visiting merchant sailing ships grounded heavily "
                                "on thick mud banks at every low tide, straining wooden oak hulls under heavy imported "
                                "cargo loads. Creating the enclosed Floating Harbour in 1809 kept water levels constant "
                                "behind massive stone entrance locks, yet calm stagnant river water soon dropped "
                                "thousands of tonnes of fine river silt across busy commercial quays."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "In 1832, anxious harbour commissioners invited civil engineer Thomas Clarke to solve "
                                "the chronic silting crisis without draining the commercial basin for several months. "
                                "Rather than hiring expensive coal-fired steam dredgers year-round, Clarke installed "
                                "deep cast-iron bottom sluices beneath the masonry spillway dam and launched an iron "
                                "scraper boat winched steadily across muddy berths. Opening those lower sluices during "
                                "low river tide unleashed a powerful floor current that flushed loosened mud straight "
                                "back out to the wider Severn estuary without interrupting daily cargo unloading. "
                                "Harbour ledgers from the following decade showed annual dredging costs fell by over "
                                "half while deep-water berths remained accessible to larger Atlantic merchant vessels."
                            ),
                        },
                    ],
                    "questions": [
                        {
                            "qId": "ir02_s4_mq1",
                            "qType": "mcq",
                            "qTypeLabel": "单项选择",
                            "prompt": "What new problem emerged inside Bristol's harbour immediately after constant water levels were achieved in 1809?",
                            "options": [
                                "Merchant sailing ships grounded on dry mud banks twice daily and cracked their oak hulls.",
                                "Suspended river mud settled inside the still basin and clogged cargo mooring areas.",
                                "Twelve-metre storm tides smashed the cast-iron bottom sluices beneath the spillway dam.",
                                "Harbour commissioners drained the entire basin for several months to repair stone locks.",
                            ],
                            "correctIndex": 1,
                            "explanation": "利用上锚 1809 与下段 1832 夹逼 A 段末句：kept water levels constant... yet calm stagnant river water soon dropped thousands of tonnes of fine river silt across busy commercial quays，对位选项 B。",
                        },
                        {
                            "qId": "ir02_s4_mq2",
                            "qType": "mcq",
                            "qTypeLabel": "单项选择",
                            "prompt": "How did Thomas Clarke clear accumulated mud from the harbour floor after 1832?",
                            "options": [
                                "By operating fleets of coal-fired steam dredgers continuously throughout every season.",
                                "By diverting the tidal River Avon permanently away from Bristol's commercial stone quays.",
                                "By combining a winched bed-scraping vessel with low-level floodgates that scoured silt out.",
                                "By employing dock crews to shovel dry river mud onto cargo barges during summer.",
                            ],
                            "correctIndex": 2,
                            "explanation": "锁铁锚 1832 与 Thomas Clarke：installed deep cast-iron bottom sluices + iron scraper boat winched steadily across muddy berths + flushed loosened mud straight back out，完整同义对位选项 C。",
                        },
                    ],
                },
            },
            {
                "drillId": "ir02_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "hard_medium_anchors",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "航海天文钟温度补偿锚点抽词",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "During long eighteenth-century voyages between Portsmouth and Jamaica, ordinary pendulum "
                        "clocks failed utterly aboard pitching ships. In 1761, carpenter John Harrison tested a compact "
                        "marine watch whose balance wheel relied on bimetallic brass springs to offset tropical heat "
                        "expansion. By 1773, Admiralty trials confirmed the timepiece lost fewer than five seconds "
                        "across an entire ocean crossing."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "template": (
                        "1761 sea trial (John Harrison): countered tropical heat effects using bimetallic ____ inside the balance mechanism."
                    ),
                    "answers": [["brass springs"]],
                    "explanation": "锁上锚 1761 / John Harrison 与下锚 1773，bimetallic 后紧接具象零件原词 brass springs（对位 countered tropical heat effects ⇄ offset tropical heat expansion）。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir02_1",
                "cardType": "rule",
                "ruleTitleZh": "三级定位锚点铁律：铁锚跳读 > 铜锚锁域 > 软核只判题不扫读",
                "coreFormula": "1级[年代/大写专名/连字符] > 2级[具象物种器物名词] >> 3级[抽象动词形容词:禁作扫读锚]",
                "pitfallSummaryZh": "无大写与数字时切忌抓 improve / factor / significant 去扫读全文，必须锁定题干里的具体物质、生物或工程设施名词（二级铜锚）。",
                "remediationRoute": {
                    "unitId": "IR02",
                    "atomId": "atom:ielts:reading_ir02",
                    "stageIndex": 2,
                    "sliceId": "ir02_sl1_hard_medium",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR02&stage=2",
                    "labelZh": "回看 IR02 三级定位锚点硬度谱切片",
                },
                "variants": [
                    make_variant(
                        "ir02_dep1_v1",
                        "题干 'Why did medieval cathedral builders add flying buttresses above limestone walls?' 中，最佳定位锚组合是？",
                        "cathedral 与 limestone walls 等具象建筑专业铜锚",
                        [
                            (
                                "Why did 与 add 两个在任何段落都高频出现且极易被改写的疑问词与普通动词",
                                "功能疑问词与常见轻动词 add 毫无段落辨识度，绝不能用作扫读锚点。",
                                "reading_anchor_miss",
                            ),
                            (
                                "单抓泛化人物词 builders 全文检索，忽略建筑史文章每段都会反复提及工匠与建造者",
                                "全文主题词在各段高频复现而缺乏单段锁定区分度，必须配合具象建筑构件铜锚。",
                                "reading_anchor_miss",
                            ),
                            (
                                "不画任何定位锚点，从第一段首句开始逐词精译直到读完文章最后一页",
                                "放弃建筑专业具象名词锚点而全文盲读，严重浪费单篇配速。",
                                "slow_reflex",
                            ),
                        ],
                        "题干虽无年份与人名，但 flying buttresses（飞扶壁）与 limestone walls（石灰岩墙体）属于极难被抹掉的建筑专业具象铜锚。",
                    ),
                    make_variant(
                        "ir02_dep1_v2",
                        "题干 'What impact did the 1962 Thames flood barrier proposal have on dockland warehouses?' 的一级铁锚是？",
                        "1962 与 Thames —— 年份数字与大写河流专名",
                        [
                            (
                                "What impact 与 have on 两组全篇通用的抽象因果提问外壳",
                                "impact 与 have on 是最典型的三级软核壳词，原文必改写。",
                                "reading_anchor_miss",
                            ),
                            (
                                "proposal 单一泛化抽象名词，完全忽略旁边的年份与泰晤士河大写专名",
                                "放着零改写的 1962 与 Thames 不用而去找泛化词 proposal，舍近求远。",
                                "reading_anchor_miss",
                            ),
                            (
                                "warehouses 单一普通名词，忽略同句更醒目且零改写的四位年份与大写河流专名",
                                "普通名词虽可作辅助铜锚，但搁置零改写的 1962 与 Thames 一级铁锚会显著拉慢扫读速度。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "四位年份 1962 与大写地理专名 Thames 在排版上最醒目且无法被同义替换，属于最高优先级一级铁锚。",
                    ),
                    make_variant(
                        "ir02_dep1_v3",
                        "关于题干中的“三级软核词”（如 accelerate / beneficial / reluctant），正确的使用时机是？",
                        "仅在靠铁锚或铜锚锁定原文证据句之后，用来精细比对谓语态度与同义改写",
                        [
                            (
                                "作为第一步扫读全篇的唯一视觉关键词，找不到原词拼写就直接放弃该题",
                                "三级软核词在原文十有八九被同义替换，拿来扫读必漏过真正证据句。",
                                "reading_anchor_miss",
                            ),
                            (
                                "定位到原句后只要核对专名与具象名词吻合即可选定，无需再耗费时间比对软核动词与态度词",
                                "定位后若只对名词不核软核谓语与态度词，极易落入主谓极性相反的原词拼贴干扰项。",
                                "synonym_paraphrase",
                            ),
                            (
                                "只要某个选项原封不动照抄了题干软核词，不回原文核对就优先判为正确答案",
                                "题干词与选项词的改写关系必须以原文证据句为唯一桥梁。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "硬锚管“去哪找”，软核管“对不对”：两步职责严格分离才能既快又准。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir02_2",
                "cardType": "rule",
                "ruleTitleZh": "顺乱分流作战总表：顺序题夹逼先行，乱序配对后置一网打尽",
                "coreFormula": "顺序[TFNG/YNNG/单选/局部填空]夹逼先做 -> 人名配对[先全篇圈死人名] -> 段落细节配对[最后收尾]",
                "pitfallSummaryZh": "严禁开局裸做 Which paragraph contains 乱序细节配对；做人名观点配对严禁只看学者第一次出场而漏圈后段二次复现。",
                "remediationRoute": {
                    "unitId": "IR02",
                    "atomId": "atom:ielts:reading_ir02",
                    "stageIndex": 2,
                    "sliceId": "ir02_sl3_unordered_routing",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR02&stage=2",
                    "labelZh": "回看 IR02 贝尔岩灯塔夹逼与顺乱作战总表",
                },
                "variants": [
                    make_variant(
                        "ir02_dep2_v1",
                        "以下哪一组雅思阅读题型整体上【不属于】严格按原文顺序递增出题的“顺序军团”？",
                        "Paragraph Information Matching —— 跨段乱序细节信息配对题",
                        [
                            (
                                "TRUE / FALSE / NOT GIVEN 事实类正误与未提及判断题组",
                                "TFNG 判断题是考纲最经典的严格顺序题型，最适合上下锚夹逼定位。",
                                "reading_anchor_miss",
                            ),
                            (
                                "Four-option Single-Answer Multiple Choice 常规四选一单项选择题组",
                                "常规四选一单选题组（非全文主旨最后一题）题干按原文段落顺序依次推进。",
                                "reading_anchor_miss",
                            ),
                            (
                                "Flowchart & Table Gap Completion 局部工序流程图与分类表格原词填空",
                                "描述特定实验或工艺阶段的流程图与表格填空总体遵循该段落局部顺序。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "Which paragraph contains the following information 是彻头彻尾的乱序跨段配对题，必须后置在顺序题摸清段落坐标之后完成。",
                    ),
                    make_variant(
                        "ir02_dep2_v2",
                        "做人名—观点配对题时，名单里有 Dr Lin，你在 B 段第 2 行圈到了 Dr Lin 的名字但该句只是介绍其任职大学，未匹配任何选项。接下来应该？",
                        "继续往后段快速扫读该学者姓氏及指代词，核查其二次出场的真正论断",
                        [
                            (
                                "围绕 B 段第 2 行介绍其任职院系的研究领域名词，在选项池里挑话题最接近的一项配给 Dr Lin",
                                "把首处介绍学者任职领域的背景词强配选项极易中招；学术篇章常在后段单姓复现处才亮出真论断。",
                                "reading_anchor_miss",
                            ),
                            (
                                "把 B 段里另一位学者 Dr Bell 的观点强行张冠李戴算到 Dr Lin 头上凑出答案",
                                "人名配对最忌跨学者串台，考官常在同一段放两位持相反立场的学者设伏。",
                                "subject_reversal",
                            ),
                            (
                                "放弃圈人名，改把所有选项翻译成中文后从 A 段第一句重新精读整篇文章",
                                "舍弃极易跳读的大写专名不用而退回全文盲读，严重浪费考场时间。",
                                "slow_reflex",
                            ),
                        ],
                        "先花二十秒从头到尾把名单内每位学者的【全部出场位置】一次性圈齐，就能彻底免疫“首次出场仅报头衔、二次出场才抛观点”的经典布局。",
                    ),
                    make_variant(
                        "ir02_dep2_v3",
                        "在顺序判断题中，若第 8 题锁在 C 段第 5 行，第 10 题锁在 D 段第 1 行，而第 9 题在 C 段第 5 行至 D 段第 1 行之间完全找不到对应谓语论述，最稳妥的判定是？",
                        "确认夹逼区间内确无该谓语关系或比较维度后，果断判定第 9 题为 NOT GIVEN",
                        [
                            (
                                "怀疑顺序原则失效，花五分钟去 A 段开头和 G 段结尾强行凑出相似原词判 TRUE",
                                "不信顺序围栏而跨段乱找重词，很容易把无关背景句误认作证据。",
                                "reading_anchor_miss",
                            ),
                            (
                                "凡是在夹逼区间里没找到对应谓语表述的情况，一律自动等同于事实矛盾判 FALSE",
                                "区间内未提及目标谓语属于信息缺失（NOT GIVEN），而非正面事实驳斥（FALSE）。",
                                "tfng_overinference",
                            ),
                            (
                                "把第 8 题或第 10 题原本已经确认正确的答案推翻改掉，强行腾出句子给第 9 题",
                                "为了给 NOT GIVEN 题硬找句子而推翻已锁死的铁锚题，会导致连环错两题。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "上下夹逼法不仅能加速找题，更是考场上不超时、不内耗、自信秒判 NOT GIVEN 的物理止损神器！",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IR03 — 摘要与笔记填空全形态：原文原词直填 vs 带词库（Word Bank）同义选填
# =============================================================================
IR03: Dict[str, Any] = {
    "unitId": "IR03",
    "atomId": "atom:ielts:reading_ir03",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 3,
    "code": "IR03",
    "titleZh": "摘要与笔记填空全形态：原文原词直填 vs 带词库（Word Bank）同义选填",
    "subtitleZh": "双轨攻克阅读填空：无词库靠语法卡槽与字数红线零变形抓原词，带词库靠两步法先锁影子原词再筛同义词",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么无词库填空总因多抄一个修饰词或改错词形丢分，一遇到带词库（Word Bank）反而更懵？",
        "scenarioContextZh": "阅读 Summary 填空分截然不同的两种考法：无词库题必须 100% 照抄原文原词且严守字数与已印修饰词边界；带词库题则几乎从不放原文原词，词库里全由近义词、同词性反义词和同根错词性词设伏！",
        "contrastivePair": {
            "wrongSentence": "做带词库 Summary 时根本不回原文定位，光读摘要句觉得 scarcity 和 abundance 放进去语法都通顺就瞎猜一个。",
            "wrongNoteZh": "反义词与正解词性完全相同，只读摘要句语法 100% 通顺，不回原文找影子原词必掉进反义坑。",
            "rightSentence": "Predict the grammatical slot first, locate the passage shadow word, then match bank synonyms.",
            "rightNoteZh": "先看横线前后卡定词性与单复数，回原文抓出“影子原词”，无词库直抄原词，有词库换同词性同极性近义词。",
        },
        "cognitiveInsightZh": "阅读填空双轨铁律：【无词库（Verbatim）】= 预判词性单复数 + 剥除题干已改写的修饰词 + 原文原词零变形直填；【带词库（Word Bank）】= 先筛词库词性缩小候选 -> 回原文抓影子原词 -> 剔除词库反义词与错词性同根词后选同义/上位词。",
        "entryQuickCheck": make_quick_check(
            "ir03_s1_qc",
            "当遇到带词库（Word Bank）的 Summary 填空：横线为 'a severe ____ of clean water'，词库同时给出 scarcity、scarce、abundance 三个词时，标准破题动作是？",
            "先按冠词形容词槽筛掉形容词 scarce，再回原文查极性以区分匮乏与充沛",
            [
                (
                    "不回原文定位，凭感觉觉得 clean water 通常很充沛就直接选名词 abundance",
                    "脱离原文靠常识猜词，正好撞上出题人成对摆放的同词性反义词陷阱。",
                    "tfng_overinference",
                ),
                (
                    "看到原文对应句写的是 water was scarce，不看横线前的冠词与形容词直接把 scarce 抄上去",
                    "忽略摘要句词性转换重构：原文系表结构用形容词 scarce，但摘要句 a severe ____ of 必须填名词 scarcity。",
                    "synonym_paraphrase",
                ),
                (
                    "放弃使用词库里的候选词，直接把原文里的另一个生僻名词 dearth 写进答题卡",
                    "带词库题的答案必须且只能从给定的 Word Bank 词库（或对应字母编号）中选取。",
                    "listening_wordlimit",
                ),
            ],
            "语法卡槽（a + adj. + 单数名词 + of）能一秒淘汰错词性干扰词 scarce，而原文影子词核对能一秒淘汰同词性反义干扰词 abundance。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir03_sl1_verbatim_slot",
                "branchTag": "verbatim_slot",
                "badge": "阅读机制 1",
                "headlineZh": "无词库原词直填：冠词/介词语法卡槽预判与“已改写修饰词防重抄”",
                "explanationZh": "无词库填空答案必原样取自原文（绝不自行加 -s/-ed 或改词性）。落笔前必查两点：① 横线前后的冠词（a/an 锁单数可数，无冠词配复数谓语锁复数或不可数）与介词搭配；② 若原文写 excess moisture，而题干已把 excess 改写印出为 surplus ____，在 ONE WORD ONLY 下只能填核心词 moisture！",
                "formulaText": "卡槽预判 [a/an + 单数 | by + N/V-ing | adj. + 核心N] + 剥离题干已印同义修饰词 = 零失误直填",
                "contrastivePair": {
                    "wrongSentence": "原文写 microscopic clay pores absorb excess moisture，题干印 take in surplus ____（限一词），硬填 excess moisture 超字数。",
                    "wrongNoteZh": "没发现题干的 surplus 已经同义消化了原文修饰词 excess，连抄两词既语义重复又直接违反 ONE WORD ONLY。",
                    "rightSentence": "Tiny openings in rammed clay walls take in surplus moisture during humid afternoons.",
                    "rightNoteZh": "take in 对位 absorb，surplus 已对位 excess，横线精准只抽核心不可数名词原词 moisture。",
                },
                "microCheck": make_quick_check(
                    "ir03_s2_qc1",
                    "原文写 'Engineers lined aqueduct tunnels with waterproof hydraulic plaster.'，在限填 NO MORE THAN TWO WORDS 且题干为 'Tunnels were coated with water-resistant ____.' 时，应填？",
                    "hydraulic plaster —— 题干已消化防水修饰词，精准提取剩余两词核心专名",
                    [
                        (
                            "waterproof hydraulic plaster —— 把三词完整抄入横线以确保修饰成分不遗漏",
                            "超过 NO MORE THAN TWO WORDS 两词红线直接零分，且 waterproof 与题干 water-resistant 语义重复。",
                            "listening_wordlimit",
                        ),
                        (
                            "waterproof hydraulic —— 按从左到右顺序截取前两个形容词填入横线",
                            "只抄两个修饰形容词而丢掉中心名词 plaster，导致 coated with 后缺少宾语核心。",
                            "reading_anchor_miss",
                        ),
                        (
                            "plasters —— 自行把原文不可数材料名词 plaster 改成复数形式填入",
                            "阅读原词填空严禁擅自改动原文单词单复数或词尾形态，且漏了关键定语 hydraulic。",
                            "plural_omission",
                        ),
                    ],
                    "coated with 对位 lined... with，water-resistant 已同义替换了 waterproof，在两词上限内恰好原样提取核心名词短语 hydraulic plaster。",
                ),
            },
            {
                "sliceId": "ir03_sl2_banked_synonym",
                "branchTag": "banked_synonym",
                "badge": "阅读机制 2",
                "headlineZh": "带词库（Word Bank）两步同义选填：先回原文抓“影子原词”，再配词库近义/上位词",
                "explanationZh": "Word Bank 题是“填空皮囊下的高阶同义替换题”。绝对不能跳过原文直接在词库里盲试！必须：① 凭摘要句定位锚回原文揪出该空对应的“影子原词（shadow word）”；② 去词库里找该影子原词的同词性近义词或上位概括词（如原文 breakwaters -> 词库选 barriers）。",
                "formulaText": "Step 1 回原文抓出该空[影子原词] -> Step 2 在 Word Bank 匹配[同词性 + 同极性]近义/上位词",
                "contrastivePair": {
                    "wrongSentence": "看到原文写 natural breakwaters，去词库里死找 breakwaters 没找到就慌神乱蒙 currents。",
                    "wrongNoteZh": "带词库题本来就不会把原文原词放进词库；乱选原文附近出现过的无关背景词 currents 必错。",
                    "rightSentence": "Locate the shadow word breakwaters in the text, then select its broader synonym barriers from the bank.",
                    "rightNoteZh": "影子原词 breakwaters（防波堤）锁定“阻挡海浪的屏障”语义，再去词库一击命中上位词 barriers。",
                },
                "microCheck": make_quick_check(
                    "ir03_s2_qc2",
                    "原文写 'Homeowners showed strong hesitation towards heat-pump retrofits due to noisy drilling.'，摘要句为 'Public ____ regarding noisy installation slowed adoption.'，词库含 reluctance / enthusiasm / subsidise / obstacles，应选？",
                    "reluctance —— 先锁原文影子词迟疑态度，再匹配同词性近义名词",
                    [
                        (
                            "enthusiasm —— 词性与语法卡槽完全匹配 Public ____，表达居民对改造的热情",
                            "经典词库反义词陷阱：enthusiasm（热情）语法虽通顺，但与原文影子词 hesitation 极性完全相反。",
                            "synonym_paraphrase",
                        ),
                        (
                            "subsidise —— 现代环保改造常见的政府补贴动词，贴合热泵主题背景",
                            "词性卡槽错误：形容词 Public 后作主语必须填名词，动词 subsidise 语法不通且原文未提补贴。",
                            "synonym_paraphrase",
                        ),
                        (
                            "obstacles —— 复数可数名词，笼统指代钻孔施工过程中遇到的物理障碍物",
                            "偷换主语心理状态为外部障碍：Public ____ regarding 描写的是公众态度（hesitation），而非 obstacles。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "摘要句 Public ____ regarding... 对位原文 Homeowners showed strong hesitation towards...，影子原词 hesitation（犹豫迟疑）的精准同义词是 reluctance。",
                ),
            },
            {
                "sliceId": "ir03_sl3_bank_trap_filter",
                "branchTag": "bank_trap_filter",
                "badge": "阅读机制 3",
                "headlineZh": "词库三大陪跑刺客过滤网：同根错词性、成对反义词与原文邻句拼贴词",
                "explanationZh": "一个 6～8 词的标准雅思 Word Bank 通常按“1 真解 + 1 同根错词性词（durable vs durability）+ 1 同词性反义词（fragile）+ 3～4 原文邻句陪跑词”精心编排。养成先划词性标签（N/Adj/V）的习惯，能在回原文前先把候选范围砍掉一半以上！",
                "formulaText": "词库预筛三刀：① 卡槽词性砍一半 -> ② 影子原词砍邻句陪跑词 -> ③ 褒贬极性砍反义刺客",
                "contrastivePair": {
                    "wrongSentence": "原文写 cedar shingles proved remarkably resilient，扫见词库里有 durability 意思差不多就直接填进 proved highly ____。",
                    "wrongNoteZh": "系动词 proved + 副词 highly 后面必须接形容词作表语，填抽象名词 durability 直接构成低级语法病句。",
                    "rightSentence": "Filter the bank by part of speech first so highly durable beats the noun trap durability.",
                    "rightNoteZh": "先按 proved highly + Adj. 淘汰名词 durability，再用影子词 resilient 淘汰反义形容词 fragile，稳锁 durable。",
                },
                "microCheck": make_quick_check(
                    "ir03_s2_qc3",
                    "摘要横线为 'Kiln-dried cedar roof tiles remained highly ____ throughout coastal gales.'，原文影子词为 resilient，词库给出 durable / durability / fragile / timber，哪步过滤最准确？",
                    "先按副词后系表槽淘汰两个名词，再按正向极性淘汰反义词并锁定 durable",
                    [
                        (
                            "优先选原文出现过的材料原词 timber，因为原词复现比近义形容词更保险",
                            "remained highly timber 语法荒谬，且词库里的原文背景名词往往是专门诱捕不看语法者的陪跑项。",
                            "reading_anchor_miss",
                        ),
                        (
                            "选抽象名词 durability，因为它的音节比 durable 更长、学术词汇感更强",
                            "掉进同根错词性陷阱：副词 highly 不能修饰名词 durability。",
                            "synonym_paraphrase",
                        ),
                        (
                            "选形容词 fragile，因为沿海狂风（coastal gales）在常识中一定会吹碎木瓦片",
                            "违背原文实证依靠常识反推，一头扎进词库成对设置的同词性反义词陷阱。",
                            "tfng_overinference",
                        ),
                    ],
                    "先卡系表结构语法槽筛出形容词候选 {durable, fragile}，再依据原文影子词 resilient（耐受坚韧）锁定同极性近义词 durable。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir03_we_scrolls",
            "modality": "reading",
            "title": "炭化纸莎草古卷无损 X 光破译：带词库 Summary 三刀过滤慢镜头",
            "questionTypeLabel": "Banked Summary Completion (with Word Bank)",
            "contextPassageOrTranscript": (
                "When a catastrophic volcanic eruption buried a seaside Roman villa nearly two thousand years ago, superheated surges "
                "of ash and gas carbonised more than eight hundred papyrus scrolls stored inside its private "
                "library. Sealed beneath twenty metres of compacted volcanic rock, the blackened cylinders escaped "
                "the damp soil microbes that destroyed ordinary ancient manuscripts elsewhere around the Mediterranean. "
                "During the mid-eighteenth century, royal curators attempted to slice several rolls open with thin "
                "steel blades, yet the brittle outer layers shattered into illegible fragments while inner layers "
                "remained fused together like charcoal briquettes. Over the following two centuries, chemists tested "
                "vapour treatments using mercury and plant gums, inadvertently obscuring faint ink traces on dozens "
                "of specimens. A genuine breakthrough arrived only recently when physicists directed high-energy "
                "X-ray beams from a particle accelerator through intact scrolls to record three-dimensional internal "
                "scans. Because ancient scribes mixed soot ink rather than metallic pigments, conventional X-ray "
                "imaging initially detected almost no contrast between letters and charred papyrus fibres. Researchers "
                "overcame this obstacle by training machine-learning software to recognise microscopic surface relief "
                "where dried ink subtly altered fibre texture, enabling classicists to read Greek philosophical "
                "passages without physically unrolling a single fragile sheet."
            ),
            "questionStem": (
                "Summary Gap (Word Bank: [delicate, resilience, resilient, metallic, unreadable, intact, moisture]): "
                "Eighteenth-century efforts to cut the carbonised scrolls open with knives failed because the brittle "
                "exteriors broke into ____ pieces, whereas modern X-ray scanning and machine learning can decipher "
                "Greek texts while leaving every fragile sheet completely untouched."
            ),
            "options": [
                "A. delicate (from 'fragile sheet' in the final sentence)",
                "B. unreadable (matching shadow word 'illegible' before 'fragments')",
                "C. resilience (noun form contrasting with 'brittle outer layers')",
                "D. metallic (copied directly from 'metallic pigments' in the X-ray sentence)",
            ],
            "answerSummaryZh": "正确选词 B (unreadable)：第 1 步卡定 broke into [形容词] pieces；第 2 步凭 Eighteenth-century 与 knives 锁原文 shattered into illegible fragments，揪出影子原词 illegible；第 3 步在词库匹配精准同义形容词 unreadable。",
            "steps": [
                {
                    "stepId": "ir03_we_st1",
                    "stepBadge": "第 1 步 · 语法卡槽先砍错词性",
                    "instructionZh": "观察横线结构 broke into ____ pieces：介词宾语核心名词 pieces 已给出，横线必填【形容词】，当场淘汰词库里的两个抽象名词 resilience 与 moisture！",
                    "focusHighlights": [
                        {"text": "broke into", "role": "verb", "label": "题干动词短语"},
                        {"text": "Eighteenth-century efforts to cut the carbonised scrolls open with knives", "role": "signal", "label": "世纪与器物锚点"},
                    ],
                },
                {
                    "stepId": "ir03_we_st2",
                    "stepBadge": "第 2 步 · 锁十八世纪定位句揪影子原词",
                    "instructionZh": "凭 mid-eighteenth century 与 thin steel blades 锁定原文第三句：shattered into illegible fragments 对位 broke into ____ pieces，揪出唯一影子原词 illegible（字迹无法辨认的）！",
                    "focusHighlights": [
                        {"text": "mid-eighteenth century, royal curators attempted to slice several rolls open with thin steel blades", "role": "signal", "label": "原文定位句"},
                        {"text": "brittle outer layers shattered into illegible fragments", "role": "object", "label": "揪出影子词 illegible"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "干扰词 delicate / intact", "trapTypeZh": "跨句邻词错位", "reasonZh": "题干前半句已印出 brittle exteriors，broke into 修饰的是碎裂后的“字迹不可辨碎片”而非完整 intact。"},
                        {"label": "干扰词 resilience", "trapTypeZh": "错词性+反义", "reasonZh": "名词无法修饰复数名词 pieces，且坚韧与易碎崩裂语义相反。"},
                        {"label": "干扰词 metallic", "trapTypeZh": "后段原词陪跑", "reasonZh": "取自后文 X 光段的 metallic pigments（金属颜料），与十八世纪刀割碎片毫不相干。"},
                    ],
                },
                {
                    "stepId": "ir03_we_st3",
                    "stepBadge": "第 3 步 · 词库同义配对验算",
                    "instructionZh": "将影子形容词 illegible 与剩余形容词候选核对：illegible（字迹模糊难辨的）= unreadable（无法阅读辨认的），词性与极性 100% 严丝合缝！",
                    "focusHighlights": [
                        {"text": "without physically unrolling a single fragile sheet", "role": "modifier", "label": "对应摘要后半句 untouched"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir03_we_st3_qc",
                        "若该段紧接着再出一道【无词库原词填空（ONE WORD ONLY）】：'Chemists later applied ____ treatments involving mercury, which accidentally blurred faint ink.'，应从原文提取哪个原词？",
                        "vapour —— 核对汞蒸气处理原句，精准提取名词前单数修饰原词",
                        [
                            (
                                "mercury vapour —— 同时抄入两个词，无视一词上限与后文已印出的 involving mercury",
                                "违反 ONE WORD ONLY 一词上限直接零分，且 mercury 已在后半句印出。",
                                "listening_wordlimit",
                            ),
                            (
                                "gaseous —— 自行把原文的 vapour 同义改写成原文未出现过的形容词 gaseous",
                                "把带词库法则用反到无词库题上：无词库填空严禁自行造同义词替换原文原词。",
                                "synonym_paraphrase",
                            ),
                            (
                                "treatments —— 重复抄写横线后面已经明确印出来的中心名词 treatments",
                                "忽略横线后紧邻已印词，填成 treatments treatments 造成语法崩塌。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "无词库题严守原文原词与一词红线：applied 对位 tested，involving mercury 对位 using mercury，横线与 treatments 之间唯一缺失的原文原词即英式拼写 vapour。",
                    ),
                    "takeawayRuleZh": "无词库题“严禁改词”，带词库题“必抓影子原词再换词”——动笔前先扫一眼题头有无 Word Bank 词框！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir03_s3_d1",
                "tierLabel": "locate",
                "branchTag": "verbatim_slot",
                "errorTags": ["reading_anchor_miss", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "无词库原词填空（一）：阿尔泰冻土墓葬蓝色植物颜料",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "High in the Altai Mountains, subterranean lenses of permafrost ice preserved felt carpets "
                        "and carved cedar saddles for over two millennia. Excavations conducted during the late 1920s "
                        "recovered vivid blue dye pigments derived from wild woad plants."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Late-1920s Altai excavations: uncovered bright blue ____ obtained from wild woad.",
                    "answers": [["pigments"]],
                    "explanation": "无词库原词直填：bright blue 已同义消化 vivid blue，obtained from 对位 derived from，在 ONE WORD ONLY 下精准提取复数核心名词原词 pigments。",
                },
            },
            {
                "drillId": "ir03_s3_d2",
                "tierLabel": "locate",
                "branchTag": "banked_synonym",
                "errorTags": ["synonym_paraphrase", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "带词库同义选填（一）：河口牡蛎礁天然防波屏障",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Along shallow muddy estuaries, dense beds of wild oysters act as natural breakwaters, "
                        "absorbing wave energy before winter storm surges reach vulnerable coastal salt marshes."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "barriers",
                        "currents",
                        "erosion",
                        "habitats",
                        "openings",
                        "pollutants",
                        "shortages",
                    ],
                    "template": (
                        "In shallow estuaries, wild oyster reefs shield fragile marshes by serving as living ____ "
                        "that weaken incoming storm waves."
                    ),
                    "answers": [["barriers"]],
                    "explanation": "带词库两步法：serving as living ____ 对位原文 act as natural breakwaters，揪出影子原词 breakwaters（防波堤），在词库中匹配复数同义上位词 barriers。",
                },
            },
            {
                "drillId": "ir03_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "verbatim_slot",
                "errorTags": ["listening_wordlimit", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "无词库原词填空（二）：古罗马渡槽防水火山灰灰浆",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "Roman civil engineers maintained steady water pressure across long valley crossings by "
                        "coating porous stone channels with waterproof hydraulic plaster blended from slaked lime "
                        "and volcanic ash."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "template": "Aqueduct channel lining: stone walls sealed using water-resistant ____ to prevent leaks.",
                    "answers": [["hydraulic plaster"]],
                    "explanation": "题干 water-resistant 已同义改写原文 waterproof，严禁重复抄写导致超两词上限；精准抽取剩余两词专名原词 hydraulic plaster。",
                },
            },
            {
                "drillId": "ir03_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "bank_trap_filter",
                "errorTags": ["synonym_paraphrase", "tfng_overinference"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "带词库同义选填（二）：山地捕雾网与淡水匮乏（词性+反义双筛）",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Villages perched on arid coastal ridges in northern Chile experience a chronic dearth of "
                        "surface streams, prompting engineers to erect fine polypropylene meshes that trap drifting "
                        "ocean fog."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "abundance",
                        "scarcity",
                        "scarce",
                        "abundant",
                        "consumption",
                        "surplus",
                        "moisture",
                    ],
                    "template": (
                        "Engineers installed fog-catching meshes along dry Chilean ridges to address a persistent ____ "
                        "of stream water."
                    ),
                    "answers": [["scarcity"]],
                    "explanation": "第 1 刀按 a persistent ____ of 卡定单数名词，筛掉形容词 scarce 与 abundant；第 2 刀回原文抓影子原词 dearth（匮乏）；第 3 刀筛掉反义词 abundance 与 surplus，锁定 scarcity。",
                },
            },
            {
                "drillId": "ir03_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "bank_trap_filter",
                "errorTags": ["synonym_paraphrase", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "诊断词库反义与同根错词性失分根源",
                    "passage": (
                        "Passage sentence: 'Untreated willow baskets proved surprisingly perishable in damp storage "
                        "sheds.'\nSummary gap: 'In humid sheds, raw willow containers turned out to be unexpectedly "
                        "____.'\nWord Bank: [fragile, fragility, durable, durability, dampness, timber]"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir03_s3_d5_q1",
                            "Which word from the Word Bank accurately completes the summary gap, and why?",
                            "fragile — the slot after 'be unexpectedly' needs an adjective matching 'perishable'.",
                            [
                                (
                                    "fragility — because abstract nouns sound more academic after adverbs such as unexpectedly.",
                                    "同根错词性陷阱：系动词 to be + 副词 unexpectedly 后作表语必须用形容词，不能填抽象名词 fragility。",
                                    "synonym_paraphrase",
                                ),
                                (
                                    "durable — because willow baskets are traditionally woven tightly to carry heavy farm loads.",
                                    "脱离原文靠常识臆测，一头撞上词库里与 perishable（易腐易损）极性完全相反的反义词 durable。",
                                    "tfng_overinference",
                                ),
                                (
                                    "dampness — because damp appears directly inside the original passage sentence.",
                                    "原词陪跑陷阱：humid sheds 已改写 damp sheds，且名词 dampness 放在 be unexpectedly 后语法不通。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "turned out to be unexpectedly + Adj. 先把候选缩至 {fragile, durable}，再依据原文影子词 perishable（易腐坏损毁的）锁定正向对位的 fragile。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir03_s3_d6",
                "tierLabel": "transform",
                "branchTag": "verbatim_slot",
                "errorTags": ["listening_wordlimit", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "无词库原词填空（三）：夯土墙微孔调节室内湿度",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Unlike kiln-fired bricks, compacted rammed-earth walls regulate indoor humidity naturally "
                        "because microscopic clay pores absorb excess water vapour during muggy summer afternoons."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "template": (
                        "Microscopic openings within rammed-earth walls take in surplus water ____ on humid afternoons, "
                        "helping stabilise interior air naturally."
                    ),
                    "answers": [["vapour"]],
                    "explanation": "注意观察空前两个已印词 surplus water ____：surplus 已替换 excess，且 water 也已印在横线前！在 ONE WORD ONLY 下只能提取紧随 water 之后的原词 vapour。",
                },
            },
            {
                "drillId": "ir03_s3_d7",
                "tierLabel": "transform",
                "branchTag": "banked_synonym",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "带词库同义选填（三）：烘干雪松木瓦抗风暴韧性",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Kiln-dried western cedar roof shingles contain natural preservative oils, enabling steep "
                        "cottage roofs to remain remarkably resilient against salt spray and winter gales for eighty years."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "fragile",
                        "durable",
                        "durability",
                        "obsolete",
                        "synthetic",
                        "abundant",
                        "flexible",
                    ],
                    "template": (
                        "Thanks to natural oils inside the wood, kiln-dried cedar shingles stay highly ____ when "
                        "exposed to coastal storms over many decades."
                    ),
                    "answers": [["durable"]],
                    "explanation": "stay highly + Adj. 淘汰名词 durability；回原文抓影子原词 resilient（经久耐受的，维持八十年），淘汰反义词 fragile 与无关词 synthetic/obsolete，锁定 durable。",
                },
            },
            {
                "drillId": "ir03_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "verbatim_slot",
                "errorTags": ["listening_wordlimit", "plural_omission"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "无词库填空冠词单复数与已印词边界核验",
                    "passage": (
                        "Passage sentence: 'Subterranean storage vaults carved beneath dry chalk hills kept grain "
                        "reserves free from weevil pests.'\nNote gap (ONE WORD ONLY): 'Underground ____ beneath chalk "
                        "hills protected stored grain from insects.'"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir03_s3_d8_q1",
                            "What is the ONLY valid entry for the ONE WORD ONLY note gap above?",
                            "vaults — 'Underground' paraphrases 'Subterranean', leaving plural 'vaults' as head noun.",
                            [
                                (
                                    "storage vaults — both nouns are required together to preserve the full technical meaning.",
                                    "题头明确规定 ONE WORD ONLY（仅限一词），填两个词无论语义多准都会被机器直接判零分。",
                                    "listening_wordlimit",
                                ),
                                (
                                    "Subterranean — it is the first prominent academic word at the start of the passage sentence.",
                                    "题干开头已印出同义词 Underground，再填 Subterranean 会变成 Underground Subterranean 缺少主语名词。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "vault — singular nouns are safer than plural forms when completing short academic notes.",
                                    "横线前无不定冠词 a/an，且原文原词为复数 vaults，擅自删去词尾 -s 破坏原词精准度。",
                                    "plural_omission",
                                ),
                            ],
                            "题干 Underground 已消化原文首词 Subterranean，在一词上限且无冠词修饰的主语槽位下，必须提取中心复数名词原词 vaults。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir03_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "verbatim_slot",
                "errorTags": ["reading_anchor_miss", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "迁移实战（一 · 无词库原词直填）：冰岛地热集中供暖管网",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "During the 1930s, Reykjavik began replacing imported coal stoves with municipal district "
                        "heating fed by geothermal boreholes drilled deep into porous basalt rock. Naturally heated "
                        "groundwater travels from upland wells through insulated steel mains directly to domestic "
                        "radiators, cutting winter sulphur emissions across the capital to negligible levels."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "template": (
                        "Reykjavik geothermal network:\n"
                        "• Heat source: boreholes drilled down into permeable ____.\n"
                        "• Environmental outcome: virtually eliminated urban winter sulphur pollution."
                    ),
                    "answers": [["basalt rock"]],
                    "explanation": "无词库直填：drilled down into permeable ____ 对位原文 drilled deep into porous basalt rock；permeable 已消化修饰词 porous，在两词上限内精准提取原词 basalt rock。",
                },
            },
            {
                "drillId": "ir03_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "banked_synonym",
                "errorTags": ["synonym_paraphrase", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "迁移实战（二 · 带词库同义选填）：老旧住宅热泵改造阻力",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Although electric air-source heat pumps cut household carbon emissions substantially, "
                        "adoption across older terraced streets has progressed slowly. Surveyed homeowners expressed "
                        "widespread hesitation over disruptive pipework renovations rather than monthly electricity "
                        "tariffs, suggesting that streamlined installation crews matter as much as cash grants."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "obstacles",
                        "incentives",
                        "penalties",
                        "subsidise",
                        "reluctance",
                        "enthusiasm",
                        "tariffs",
                    ],
                    "template": (
                        "Uptake of domestic heat pumps in older streets remains gradual largely because residents "
                        "feel considerable ____ about messy indoor plumbing work."
                    ),
                    "answers": [["reluctance"]],
                    "explanation": "带词库两步法：residents feel considerable ____ about messy indoor plumbing work 对位原文 homeowners expressed widespread hesitation over disruptive pipework renovations；影子原词 hesitation 在词库中唯一同词性同极性近义词为 reluctance（排除反义词 enthusiasm 与错词性动词 subsidise）。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir03_1",
                "cardType": "rule",
                "ruleTitleZh": "无词库填空三红线：语法卡槽预判 + 剥离已印修饰词 + 原文原词零变形",
                "coreFormula": "核字数上限 -> 查空前/空后已印同义修饰词防重抄 -> 按冠词单复数提取 100% 原文原词",
                "pitfallSummaryZh": "最易白丢分的不是找不到句，而是没看见横线前已印出同义形容词（如 surplus ____ 对位 excess moisture）导致连抄两词超上限，或手痒擅自删改词尾 -s。",
                "remediationRoute": {
                    "unitId": "IR03",
                    "atomId": "atom:ielts:reading_ir03",
                    "stageIndex": 2,
                    "sliceId": "ir03_sl1_verbatim_slot",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR03&stage=2",
                    "labelZh": "回看 IR03 无词库语法卡槽与防重抄切片",
                },
                "variants": [
                    make_variant(
                        "ir03_dep1_v1",
                        "无词库填空（ONE WORD ONLY）：原文写 'Boats unloaded salted cod onto timber wharves.'，题干为 'Vessels discharged preserved ____ onto wooden docks.'，应填？",
                        "cod —— 题干已同义替换腌制修饰词，仅提取单复数同形核心原词",
                        [
                            (
                                "salted cod —— 把修饰词与名词完整抄入以确保食物加工状态不丢失",
                                "违反 ONE WORD ONLY 一词上限必得零分，且 salted 已被题干 preserved 同义替换。",
                                "listening_wordlimit",
                            ),
                            (
                                "salted —— 按原文词序截取紧跟在动词 unloaded 后面的第一个单词",
                                "preserved salted 两个过去分词叠在一起缺少宾语核心名词，语法不成立。",
                                "reading_anchor_miss",
                            ),
                            (
                                "fishes —— 自行用泛化复数词 fishes 替换原文具体的鱼类名词 cod",
                                "无词库填空严禁自行编造同义词替换原文原词，必须百分百原词抽取。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "discharged 对位 unloaded，wooden docks 对位 timber wharves，preserved 已消化 salted，横线唯一合法原词为 cod。",
                    ),
                    make_variant(
                        "ir03_dep1_v2",
                        "无词库填空看到横线前紧邻不定冠词 'an ____' 时，能立刻帮你排除哪类原文候选词？",
                        "所有辅音音素开头的词、复数名词以及不可数物质名词",
                        [
                            (
                                "所有元音音素开头的单数可数名词，例如 an orchard 或 an estuary",
                                "an 恰恰要求后接元音音素开头的单数可数名词（或元音开头的修饰词+单数名词）。",
                                "plural_omission",
                            ),
                            (
                                "原文中出现在从句里的所有实义名词，只允许从主句主语里挑选单词",
                                "填空答案经常取自从句或介词短语，语法卡槽看的是横线局部冠词而非主从句位置。",
                                "reading_anchor_miss",
                            ),
                            (
                                "两词上限下所有由元音开头形容词加单数可数名词构成的名词短语",
                                "在允许填两词时，元音音素开头的形容词加单数可数名词完全契合不定冠词 an 的语法槽位。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "不定冠词 an 是极强的双重物理筛子：后接首词必须以元音音素开头，且该名词短语的核心词必须是单数可数名词。",
                    ),
                    make_variant(
                        "ir03_dep1_v3",
                        "做无词库阅读填空时，若原文对应词是复数 'turbines'，而摘要横线前没有 a/an/one，落笔时应如何处理词尾？",
                        "原封不动照抄复数原词 turbines，严禁手痒删掉词尾 -s 改成单数",
                        [
                            (
                                "一律删掉复数词尾改成词典原形 turbine，因为答题卡只认词典词条原形",
                                "雅思阅读原词填空要求填入后整句语法正确且与原文原词一致，擅删 -s 必判错。",
                                "plural_omission",
                            ),
                            (
                                "在答题卡上同时写 turbine / turbines 用斜杠并列让阅卷系统自己挑一个",
                                "答题卡并列写两个候选答案属于违规作答，机器与考官一律直接判零分。",
                                "listening_wordlimit",
                            ),
                            (
                                "把原文名词 turbines 改写成原文没出现过的上位词 generators 展现词汇量",
                                "无词库填空严禁做任何同义改写，必须百分百忠实提取原文印刷原词。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "无词库填空第一铁律就是“原文什么词形就抄什么词形”，空前无单数冠词且原文为复数时必须保留 -s。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir03_2",
                "cardType": "rule",
                "ruleTitleZh": "带词库（Word Bank）三刀必杀法：卡词性 -> 揪原文影子词 -> 斩反义刺客",
                "coreFormula": "词库先标 N/Adj/V 砍一半 -> 回原文抓[影子原词] -> 剔除词库[同根错词性 + 同词性反义词]",
                "pitfallSummaryZh": "绝对禁止不看原文直接把词库单词塞进摘要句读通顺度——因为词库里成对埋伏的反义词在语法上 100% 一样通顺！",
                "remediationRoute": {
                    "unitId": "IR03",
                    "atomId": "atom:ielts:reading_ir03",
                    "stageIndex": 2,
                    "sliceId": "ir03_sl3_bank_trap_filter",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR03&stage=2",
                    "labelZh": "回看 IR03 炭化古卷慢镜头与词库三刀过滤切片",
                },
                "variants": [
                    make_variant(
                        "ir03_dep2_v1",
                        "为什么带词库 Summary 绝对不能“不回原文、光靠把词库词代入摘要句读着通顺”来定答案？",
                        "因为词库常成对埋伏同词性反义词，不回原文核对极性则两者代入摘要句语法同样通顺",
                        [
                            (
                                "因为带词库题的正确选项在代入摘要句后在语法上往往是故意不通顺的病句",
                                "正确选项代入摘要句后语法必然百分百通顺，只是反义干扰词语法同样通顺。",
                                "synonym_paraphrase",
                            ),
                            (
                                "因为词库里的单词全部都是原文一字不差的原词，必须数哪个词在原文出现次数最多",
                                "恰恰相反，带词库题的核心正确答案几乎都是原文影子词的同义词或上位词。",
                                "reading_anchor_miss",
                            ),
                            (
                                "因为带词库题完全不按任何段落范围出题，每一空都必须综合全文八段大意靠主观猜测",
                                "绝大多数 Summary 都有明确的标题或首句铁锚对应原文特定的一至三段。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "语法卡槽只能筛掉错词性干扰词；同词性的近义词与反义词必须靠回原文定位“影子原词”核对极性才能决出胜负。",
                    ),
                    make_variant(
                        "ir03_dep2_v2",
                        "原文写 'Early solar panels suffered rapid degradation under coastal salt mist.'，摘要为 'Coastal salt spray caused swift ____ in early solar panels.'，词库含 deterioration / deteriorate / improvement / mist，应选？",
                        "deterioration —— 先按形容词后名词槽筛掉动词，再凭退化影子词斩掉反义词",
                        [
                            (
                                "deteriorate —— 与影子词 degradation 语义完全对口的核心退化动词原形",
                                "同根错词性陷阱：形容词 swift 后作 caused 的宾语必须用名词 deterioration，不能填动词原形。",
                                "synonym_paraphrase",
                            ),
                            (
                                "improvement —— 同样是抽象单数名词，接在 caused swift 后面构成通顺动宾短语",
                                "同词性反义词陷阱：语法虽严密契合，但与原文影子词 suffered rapid degradation（迅速退化受损）极性相反。",
                                "synonym_paraphrase",
                            ),
                            (
                                "mist —— 原文句尾一模一样出现过的原词，放进海雾语境最稳妥",
                                "原词陪跑陷阱：coastal salt mist 已被摘要首词 Coastal salt spray 改写，caused swift mist 语义荒谬。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "先卡形容词 swift 后的名词槽淘汰动词 deteriorate，再凭影子词 degradation（退化恶化）斩掉反义词 improvement 与陪跑原词 mist。",
                    ),
                    make_variant(
                        "ir03_dep2_v3",
                        "考场上若带词库 Summary 答题纸要求填写词库每个词前面的大写字母代号（A–H），最需警惕的低级失误是？",
                        "落笔前核清题头指令：要求写字母代号就填字母，要求选词就照抄词库原词",
                        [
                            (
                                "发现词库里没有原文原词时，自行划掉 A–H 词库并把原文原词强行写上答题卡",
                                "带词库题严禁脱离给定候选池自行默写原文原词，否则一律判零分。",
                                "listening_wordlimit",
                            ),
                            (
                                "把选中的词库形容词 durable 手动加上 -ly 改成副词 durably 再填进去",
                                "词库候选词已由命题人按正确词性备好，若觉得需改词性说明你挑错了同根词。",
                                "synonym_paraphrase",
                            ),
                            (
                                "默认词库第一个词 A 对应第一空、第二个词 B 对应第二空按字母顺序依次照填",
                                "词库候选词常按首字母或随机打乱排列且多出一半干扰词，绝不按题号顺序排列。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "带词库题落笔前一眼看清指令（Write the correct letter A–H 还是 Choose ONE WORD from the box），且绝不改动词库给定词形。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IR04 — 判断题手术刀（一）：事实类 TRUE / FALSE / NOT GIVEN 驳斥边界
# =============================================================================
IR04: Dict[str, Any] = {
    "unitId": "IR04",
    "atomId": "atom:ielts:reading_ir04",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 4,
    "code": "IR04",
    "titleZh": "判断题手术刀（一）：事实类 TRUE / FALSE / NOT GIVEN 驳斥边界",
    "subtitleZh": "建立“原文事实能否直接推翻题干”唯一判准：精准切割显性驳斥（FALSE）与强加因果/谓语缺失（NOT GIVEN）",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.4"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么你总把 NOT GIVEN 错判成 FALSE，一复盘才发现自己又在“替考官脑补潜台词”？",
        "scenarioContextZh": "事实类判断题最大的丢分黑洞，就是把“原文没这么说”自动滑坡等同于“原文否定了它”。记住：只有当原文给出显性互斥事实或冲突量词，能像法庭铁证一样直接驳倒题干时才能判 FALSE；推不翻也证不出，一律归 NOT GIVEN！",
        "contrastivePair": {
            "wrongSentence": "原文写医院走廊换了暖光灯并配了静音寻呼机，题干说“换暖光灯是为了延长寻呼机电池寿命”，心想肯定不是这原因就选错。",
            "wrongNoteZh": "原文只是并列陈述两项改造，从未说明二者是否存在目的关系；用生活常识替原文补上“否定”就掉进了过度推断坑。",
            "rightSentence": "Demand an explicit textual contradiction before rejecting a factual statement; silence is merely unstated.",
            "rightNoteZh": "严守反证手术刀：把题干加上“并非”读一遍——只有原文白纸黑字证实了“并非如此”才是互斥驳斥，沉默永远是未提及。",
        },
        "cognitiveInsightZh": "事实判断终极手术刀——【反证测试法】：给题干套上“事实并非……”回定位句核验：① 原文同义证实题干 = 事实一致；② 原文白纸黑字证实“事实并非如此”（状态互斥 / all 撞上 only a few）= 事实矛盾；③ 原文既未证实题干，也推不翻题干（双名词同框却无因果 / 缺目标谓语 / 未提未来计划）= 未提及。",
        "entryQuickCheck": make_quick_check(
            "ir04_s1_qc",
            "原文写 'In 2019, the harbour authority opened a new cycle bridge and closed the old diesel ferry.'，题干为 'The old diesel ferry was closed because the new cycle bridge opened.'，应如何定性？",
            "两件事虽同句出现，但原文仅用 and 陈述并列发生而未交代因果，既证不出也推不翻，属未提及关系",
            [
                (
                    "两处专名与动词全部在定位句原词复现，信息重合度高达九成，应直接判定为事实一致",
                    "只点名词人头不查逻辑关系词 because，把时间并列误当成因果成立。",
                    "reading_anchor_miss",
                ),
                (
                    "渡轮停运按常识肯定是因为柴油太贵而不是因为自行车桥开通，所以与原文直接矛盾",
                    "调用外部生活常识替原文编造另一套原因来反驳题干，是典型的过度脑补。",
                    "tfng_overinference",
                ),
                (
                    "只要题干出现了因果连词 because 而原文没印出 because 这个词，就一律判为事实矛盾",
                    "原文若用 due to / triggered 则为事实一致，若只并列无因果则为未提及，绝非机械判矛盾。",
                    "synonym_paraphrase",
                ),
            ],
            "双实体同框（cycle bridge 与 diesel ferry）但原文仅用并列连词 and 连接，完全没有交代关闭渡轮的原因，属于最经典的“强加因果型未提及”。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir04_sl1_contradiction",
                "branchTag": "explicit_contradiction",
                "badge": "阅读机制 1",
                "headlineZh": "显性事实矛盾边界：互斥状态词（temporary vs permanent）与冲突量词（all/always vs rarely/a few）",
                "explanationZh": "判事实矛盾必须握有原文的“正面反击铁证”：① 状态属性互斥（原文说记忆下降只是暂时的且三天即完全恢复，题干说造成不可逆损伤）；② 范围频次正面相撞（原文说 only a few upland farms 或 rarely，题干说 all farms 或 always）。",
                "formulaText": "[原文 temporary / rarely / one of several] 正面相撞 [题干 permanent / always / the sole] => 显性矛盾",
                "contrastivePair": {
                    "wrongSentence": "原文写 Only three coastal stations recorded rising salinity，题干写 All coastal stations recorded rising salinity，误以为不知道其余站点情况而犹豫。",
                    "wrongNoteZh": "Only three（仅仅三个站点）已经明确封死了数量上限，直接推翻了 All（全部站点），属于铁板钉钉的量词冲突。",
                    "rightSentence": "Explicitly restrictive quantifiers such as only three or sole directly refute universal claims.",
                    "rightNoteZh": "带排他封顶词（only a few / exclusively / never）与全称量词（all / every / always）构成逻辑互斥，可直接反证推翻。",
                },
                "microCheck": make_quick_check(
                    "ir04_s2_qc1",
                    "原文写 'Early sleep manuals treated uninterrupted eight-hour rest as the sole window for brain recovery, yet modern scans show brief afternoon naps also clear metabolic waste.'，若题干写 'Uninterrupted eight-hour sleep is the only period when the brain clears metabolic waste.'，核心冲突点在哪？",
                    "原文证实午间小睡同样能清理代谢废物，正面推翻了题干唯一时段的排他断言",
                    [
                        (
                            "原文完全没有提到大脑在睡眠期间清理代谢废物这件事，因此属于谓语缺失",
                            "原文明确出现了 clear metabolic waste，并非未提及谓语。",
                            "reading_anchor_miss",
                        ),
                        (
                            "题干中的 the only period 与原文前半句 the sole window 同义，因此与原文事实一致",
                            "前半句是已被 yet modern scans 推翻的旧教材错误假设，不能把被证伪的旧假设当真事实。",
                            "reading_anchor_miss",
                        ),
                        (
                            "原文没有公布现代脑扫描受试者的具体年龄分布，因此无法判断该结论真伪",
                            "题干根本未涉及受试者年龄，抓无关细节逃避显性唯一性冲突会错失铁证。",
                            "tfng_overinference",
                        ),
                    ],
                    "yet 转折后的现代扫描事实（brief afternoon naps also clear...）直接证伪了“唯有八小时连续睡眠才能清理（the only period）”的唯一性。",
                ),
            },
            {
                "sliceId": "ir04_sl2_unmentioned_link",
                "branchTag": "unmentioned_link",
                "badge": "阅读机制 2",
                "headlineZh": "未提及头号杀手：双名词同框但“强加因果、目的或触发条件”",
                "explanationZh": "考官最阴险的布阵，是让题干的主语名词 A 和宾语名词 B 都在定位句里原样出现，让你不敢判未提及；但原文只说“A 与 B 同时期发生”，题干却偷偷焊上 led to / in order to / because of 强加因果或目的链条！",
                "formulaText": "实体 A ∈ 原文 且 实体 B ∈ 原文，但原文无 [A -> 导致/为了 -> B] 关系链 => 强加关系型未提及",
                "contrastivePair": {
                    "wrongSentence": "定位句里既有 coffee intake 又有 library lighting，一激动觉得没说咖啡是因为灯光才喝的，随手判成事实矛盾。",
                    "wrongNoteZh": "原文没说“明亮灯光导致学生喝浓缩咖啡”，但也同样没说“灯光与喝咖啡绝对无关”——无法证伪只能判未提及！",
                    "rightSentence": "Co-occurrence of two nouns inside one sentence never proves a causal link between them.",
                    "rightNoteZh": "两名词同句同框只代表定位成功，关系动词（caused / aimed to）若在原文悬空无据，必属未提及。",
                },
                "microCheck": make_quick_check(
                    "ir04_s2_qc2",
                    "原文写 'During the 1980s, municipal libraries introduced barcode scanners and extended evening opening hours.'，题干为 'Libraries introduced barcode scanners in order to extend evening opening hours.'，为何属于未提及而非矛盾？",
                    "原文仅并列记录八十年代的两项举措，既未证实扫码器是为了延长夜间开放，也未提供任何否定该目的的证据",
                    [
                        (
                            "因为扫码器在常识里只能加快借书速度而不可能影响开馆时间，所以能直接判为事实矛盾",
                            "用场外常识脑补“不可能有关系”正是把未提及错判成矛盾的头号病因（万一扫码省了人力从而支撑夜班呢？原文根本没谈）。",
                            "tfng_overinference",
                        ),
                        (
                            "因为 barcode scanners 和 evening opening hours 全都在原句出现，所以两者必然构成目的关系",
                            "把并列连词 and 强行升级为目的状语 in order to，属于无据强加逻辑链。",
                            "tfng_overinference",
                        ),
                        (
                            "因为题干里的 1980s 被删掉了，凡是省略时间状语的题干在阅读中一律直接判为事实矛盾",
                            "省略时间状语并非判矛盾依据，核心缺失在于两事件间的目的关系 in order to 全文无据。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "判断能否判矛盾唯一看【文本内证据】而非场外常识：并列连词 and 对两项举措之间是否存在目的关系保持彻底沉默。",
                ),
            },
            {
                "sliceId": "ir04_sl3_missing_predicate",
                "branchTag": "missing_predicate",
                "badge": "阅读机制 3",
                "headlineZh": "未提及第二杀手：具体属性/谓语缺失与“未公布的未来规划（plans to / will）”",
                "explanationZh": "两类高频未提及盲区：① 原文提到了某工程成功建成，题干却断言其“具体造价金额、公众满意度投票或获某奖项”（属性谓语缺失）；② 原文只总结了过去五年的试点成效，题干却断言“当局计划明年在全国推广（plans to expand nationwide next year）”。",
                "formulaText": "原文仅述[过去/现状成效] vs 题干断言[造价/满意度/未来扩建计划] => 目标谓语缺失 —— 未提及",
                "contrastivePair": {
                    "wrongSentence": "原文结尾写试点使公交准点率提升 28%，题干写市政厅计划明年把该收费区扩大一倍，觉得这么成功肯定会扩大就选了一致。",
                    "wrongNoteZh": "试点成功不代表市政厅已制定明年扩建两倍的官方计划！替政府做未来决策属于典型的越界外推。",
                    "rightSentence": "Past trial success never entails an unstated future expansion plan or nationwide mandate.",
                    "rightNoteZh": "紧盯时态与计划谓语（plan to / intend to / will）：原文停留在过去时实证数据而未谈未来部署时，严禁外推。",
                },
                "microCheck": make_quick_check(
                    "ir04_s2_qc3",
                    "原文末句写 'The three-year wetland dam pilot cut downstream silt levels by forty percent.'，面对题干 'Environmental agencies plan to construct identical wetland dams across neighbouring valleys next year.' 应如何拆解？",
                    "原文仅陈述三年试点的过去减淤数据，对是否计划明年推广到邻近山谷只字未提，属未来规划未提及",
                    [
                        (
                            "减淤高达四成证明技术极其成功，环保部门明年理所当然会向邻近山谷推广，故事实一致",
                            "把过去实验成功主观顺推为未来行政扩建计划，违背零脑补铁律。",
                            "tfng_overinference",
                        ),
                        (
                            "原文写的是三年试点而非明年扩建，时间对不上，说明环保部门已经否决了明年扩建计划",
                            "过去完成了三年试点与明年是否继续扩建毫不互斥，绝不能臆造“已否决”。",
                            "tfng_overinference",
                        ),
                        (
                            "只要题干里出现了数字以外的形容词 identical，就代表与原文 forty percent 构成数值矛盾",
                            "identical wetland dams 指同类湿地坝，与减淤百分比分属不同成分，并不矛盾。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "过去试点有效（cut... by forty percent）与未来行政规划（plan to construct... next year）是完全独立的两个事实维度，原文未表态即未提及。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir04_we_circadian",
            "modality": "reading",
            "title": "住院医师夜班昼夜节律追踪：事实矛盾 vs 未提及三步切割慢镜头",
            "questionTypeLabel": "Reading Identification (TRUE / FALSE / NOT GIVEN)",
            "contextPassageOrTranscript": (
                "Hospital doctors who rotate frequently between overnight emergency shifts and daytime clinics "
                "often worry that chronic circadian disruption causes permanent cognitive decline. To test this "
                "concern objectively, sleep researchers at Bristol University tracked sixty-four junior medical "
                "registrars across an eighteen-month clinical rotation using portable wrist sensors and functional "
                "brain scans. Neuroimaging conducted immediately after four consecutive twelve-hour night duties "
                "revealed a measurable drop in working-memory accuracy alongside slower reaction times during "
                "complex dosage calculations. Crucially, however, follow-up scans taken after registrars completed "
                "three uninterrupted nights of nocturnal sleep at home showed that both memory scores and prefrontal "
                "cortex activity returned completely to baseline levels. During a ward refurbishment in 2022, "
                "hospital estates engineers installed amber-tinted corridor lighting after midnight and introduced "
                "quieter digital pagers to reduce unnecessary noise on rest breaks. Staff questionnaires collected "
                "six months later indicated improved subjective alertness after 3 a.m. during busy winter ward "
                "admissions, although laboratory blood samples showed no measurable change in overnight melatonin "
                "secretion among night doctors. While several union representatives urged hospital administrators "
                "to cap consecutive night shifts at two days, health-service managers have not announced whether "
                "roster rules will be revised when current employment contracts expire."
            ),
            "questionStem": "Working four consecutive twelve-hour night shifts inflicted irreversible damage on the working memory of the tracked medical registrars.",
            "options": [
                "A. TRUE — Brain scans immediately after four night duties detected a measurable drop in working-memory accuracy.",
                "B. FALSE — Follow-up scans after three regular nights of sleep proved memory scores returned completely to baseline.",
                "C. NOT GIVEN — Health-service managers have not yet announced whether future night-shift rosters will be revised.",
            ],
            "answerSummaryZh": "正确判定 B (FALSE)：题干核心谓语定语是 inflicted irreversible damage（造成不可逆损伤），而原文第四句明确证实休息三晚后 memory scores... returned completely to baseline levels（完全恢复基线，即完全可逆），构成正面互斥驳斥！",
            "steps": [
                {
                    "stepId": "ir04_we_st1",
                    "stepBadge": "第 1 步 · 锁锚点并划出高危属性词",
                    "instructionZh": "用 four consecutive twelve-hour night shifts 与 working memory 定位段落第三、四句，同时重重划出题干高危定语 irreversible（不可逆转的）！",
                    "focusHighlights": [
                        {"text": "four consecutive twelve-hour night duties", "role": "signal", "label": "夜班时长铁锚"},
                        {"text": "measurable drop in working-memory accuracy", "role": "object", "label": "短期即时表现"},
                    ],
                },
                {
                    "stepId": "ir04_we_st2",
                    "stepBadge": "第 2 步 · 跨过转折词核对反证铁证",
                    "instructionZh": "切忌只读完第三句见 drop 就急着选一致！紧跟第四句转折词 Crucially, however：睡足三晚后记忆分数与前额叶活动 returned completely to baseline levels。",
                    "focusHighlights": [
                        {"text": "Crucially, however, follow-up scans taken after registrars completed three uninterrupted nights", "role": "signal", "label": "追踪转折核心"},
                        {"text": "memory scores and prefrontal cortex activity returned completely to baseline levels", "role": "verb", "label": "正面推翻 irreversible"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "误判 TRUE", "trapTypeZh": "半截断章取义", "reasonZh": "只看到第三句即时扫描下降 measurable drop，漏读紧邻第四句追踪恢复，把暂时波动错当成永久不可逆损伤。"},
                        {"label": "误判 NOT GIVEN", "trapTypeZh": "忽视互斥状态词", "reasonZh": "returned completely to baseline levels（完全恢复原状）在逻辑上直接证伪了 irreversible damage（不可逆损伤）。"},
                    ],
                },
                {
                    "stepId": "ir04_we_st3",
                    "stepBadge": "第 3 步 · 对比同段真正的 NOT GIVEN 边界",
                    "instructionZh": "对比末句：工会虽敦促将连值夜班上限缩至两天，但管理层尚未宣布合同到期后是否修改排班规则——若题干说“医院将于明年把连值夜班减至两天”，那才是标准未提及！",
                    "focusHighlights": [
                        {"text": "health-service managers have not announced whether roster rules will be revised", "role": "modifier", "label": "未来规则悬置区"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir04_we_st3_qc",
                        "基于同一段落 2022 病房改造句，若另一道题干写：'Hospital engineers installed amber-tinted corridor lighting in 2022 in order to boost registrars' overnight melatonin secretion.'，应判哪项？",
                        "未提及目的关系：原文仅陈述安装了琥珀色走廊灯且事后血检显示褪黑素无变化，从未说明装灯初衷是否为了提升褪黑素",
                        [
                            (
                                "显性矛盾：既然六个月后血检显示褪黑素分泌无变化，就证明工程师装灯时的初衷绝对不是为了提升褪黑素",
                                "混淆了“事后效果未改变”与“事前初衷”：完全可能初衷想改善但未奏效，也可能初衷只为护眼，原文未交代初衷故无法证伪。",
                                "tfng_overinference",
                            ),
                            (
                                "事实一致：原文同一小段同时印出了 amber-tinted corridor lighting 与 melatonin secretion 两组原词",
                                "双名词跨句同框绝不等于目的状语 in order to 成立。",
                                "reading_anchor_miss",
                            ),
                            (
                                "事实一致：静音寻呼机注明了是为了减少休息噪音，由此可顺推出装琥珀色灯肯定是为了促进褪黑素",
                                "to reduce unnecessary noise 语法上修饰的是 quieter digital pagers，不可靠生理常识跨词脑补灯光目的。",
                                "tfng_overinference",
                            ),
                        ],
                        "注意区分“客观结果无变化（showed no change）”与“当初安装的主观目的（in order to）”：装灯句根本没写目的状语，客观未变也不能反推主观初衷不是它！",
                    ),
                    "takeawayRuleZh": "判矛盾必须抓死互斥状态词（returned completely to baseline 驳倒 irreversible）；凡涉及未写明的初衷目的或未来排班决定，一律守住未提及底线！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir04_s3_d1",
                "tierLabel": "locate",
                "branchTag": "explicit_contradiction",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "Groundwater records from forty monitoring wells reveal that while seasonal rainfall across "
                        "the valley remained steady between 1990 and 2020, deep aquifer reserves dropped sharply "
                        "because of illegal farm boreholes."
                    ),
                    "evidencePhrase": "seasonal rainfall across the valley remained steady between 1990 and 2020",
                    "statement": "The amount of rain falling in the valley stayed relatively constant over the thirty-year period from 1990 to 2020.",
                    "answer": "TRUE",
                    "step1Hint": "先在定位句前半部分圈出描述 1990 至 2020 年间流域降雨量变化趋势的证据短语。",
                    "explanation": "seasonal rainfall across the valley remained steady between 1990 and 2020 与题干 stayed relatively constant over the thirty-year period 完全同义吻合（TRUE）。",
                },
            },
            {
                "drillId": "ir04_s3_d2",
                "tierLabel": "locate",
                "branchTag": "explicit_contradiction",
                "errorTags": ["absolute_modifier"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "While automated optical sorters identify clear beverage bottles at high speed, black plastic "
                        "meal trays absorb infrared sorting beams and still end up in municipal landfill sites."
                    ),
                    "evidencePhrase": "black plastic meal trays absorb infrared sorting beams and still end up in municipal landfill sites",
                    "statement": "Automated optical sorting plants currently recycle black plastic meal trays just as reliably as clear beverage bottles.",
                    "answer": "FALSE",
                    "step1Hint": "点选出原文后半句交代黑色塑料餐盒在红外分拣线上的真实去向证据。",
                    "explanation": "原文明确指出黑色塑料餐盒会吸收红外光束并依然沦入垃圾填埋场（still end up in municipal landfill sites），正面推翻题干“与透明饮料瓶一样可靠回收”（FALSE）。",
                },
            },
            {
                "drillId": "ir04_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "unmentioned_link",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "In 1884, the northern dock company replaced coal-fired steam cranes with hydraulic lifting "
                        "gear and dismissed twelve night-shift watchmen during the same winter."
                    ),
                    "evidencePhrase": "replaced coal-fired steam cranes with hydraulic lifting gear and dismissed twelve night-shift watchmen",
                    "statement": "Twelve night-shift watchmen lost their jobs because the northern dock company installed hydraulic lifting gear.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "锁定 1884 年码头公司同个冬天发生的两件事，核查连词是否交代了裁员的直接原因。",
                    "explanation": "典型双事件同框强加因果陷阱：原文仅用并列连词 and 记录同个冬天更换液压起重设备与解雇十二名夜班看守，从未说明裁员是否由新起重设备引起（NOT GIVEN）。",
                },
            },
            {
                "drillId": "ir04_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "explicit_contradiction",
                "errorTags": ["absolute_modifier", "synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "Field trials across Scottish barley farms showed that liquid seaweed sprays boosted grain "
                        "weight during dry springs, yet offered zero measurable yield advantage in wet growing seasons."
                    ),
                    "evidencePhrase": "offered zero measurable yield advantage in wet growing seasons",
                    "statement": "Liquid seaweed sprays increased Scottish barley yields under every type of seasonal rainfall condition.",
                    "answer": "FALSE",
                    "step1Hint": "在 yet 转折后点选出多雨生长季海藻叶面喷雾产量表现的实证短语。",
                    "explanation": "原文明确证实多雨季海藻喷雾毫无增产效果（zero measurable yield advantage in wet growing seasons），直接驳倒题干全称断言 under every type of seasonal rainfall condition（FALSE）。",
                },
            },
            {
                "drillId": "ir04_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "unmentioned_link",
                "errorTags": ["tfng_overinference", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "精准切割 FALSE 与 NOT GIVEN 边界诊断",
                    "passage": (
                        "Passage: 'Museum conservators stored the bronze helmets inside nitrogen-filled glass cases "
                        "and photographed every inscription using ultraviolet lamps.'"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir04_s3_d5_q1",
                            "Compare Statement X ('The helmets were kept in open wooden shelves') and Statement Y ('Nitrogen cases were chosen to make ultraviolet photography clearer'). What are their correct labels?",
                            "Statement X is FALSE (direct material/state clash); Statement Y is NOT GIVEN (unstated purpose link).",
                            [
                                (
                                    "Both Statement X and Statement Y are FALSE because neither claim matches the conservators' real workflow.",
                                    "把未提及目的关系 Statement Y 误判为 FALSE：原文仅并列用 and 连接充氮展柜与紫外拍摄，并未否定两者有关。",
                                    "tfng_overinference",
                                ),
                                (
                                    "Statement X is NOT GIVEN (wooden shelves are unmentioned); Statement Y is TRUE (both nouns appear together).",
                                    "双重误判：已装在密封充氮玻璃柜里就排除了敞开木架（X 属互斥 FALSE），而双名词并列绝不等于目的成立（Y 属 NG）。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Both Statement X and Statement Y are NOT GIVEN because the passage omits budget and staffing records.",
                                    "忽略了 nitrogen-filled glass cases 对 open wooden shelves 的物理状态互斥驳斥。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "X 中敞开木架与密封充氮玻璃展柜构成物理存放状态互斥（FALSE）；Y 将并列动作强加目的关系 to make... clearer，原文无据也无法反证（NOT GIVEN）。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir04_s3_d6",
                "tierLabel": "transform",
                "branchTag": "missing_predicate",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "By converting disused railway viaducts into elevated linear parks, Manchester council "
                        "attracted over three hundred thousand pedestrian visitors during the twelve-month pilot phase."
                    ),
                    "evidencePhrase": "attracted over three hundred thousand pedestrian visitors during the twelve-month pilot phase",
                    "statement": "Manchester council plans to convert three additional disused railway viaducts into linear parks next summer.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "点选出原文陈述十二个月试点期访客数据的核心片段，检查全文是否提及明年夏天的扩建数量计划。",
                    "explanation": "原文仅总结了十二个月试点期吸引超三十万访客的既有成果，对市政厅是否计划明年夏天再改造三座废弃高架桥只字未提（NOT GIVEN）。",
                },
            },
            {
                "drillId": "ir04_s3_d7",
                "tierLabel": "transform",
                "branchTag": "missing_predicate",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "Unlike traditional desalination plants powered by imported heavy fuel oil, the Scottish "
                        "coastal facility runs entirely on electricity generated by onshore wind turbines."
                    ),
                    "evidencePhrase": "runs entirely on electricity generated by onshore wind turbines",
                    "statement": "Onshore wind power supplies all the electricity required to operate the Scottish desalination facility.",
                    "answer": "TRUE",
                    "step1Hint": "锁定描述苏格兰海岸淡化厂电力来源的核心谓语短语，核对全量限定词是否等值。",
                    "explanation": "原文 runs entirely on electricity generated by onshore wind turbines 中的 entirely（完全依靠）与题干 supplies all the electricity 构成等值全量对位（TRUE）。",
                },
            },
            {
                "drillId": "ir04_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "missing_predicate",
                "errorTags": ["tfng_overinference", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "全称量词（all/entirely）何时判 TRUE、何时判 FALSE、何时判 NG？",
                    "passage": (
                        "Many candidates memorise a flawed shortcut: 'Whenever a factual reading statement contains "
                        "ALL or ONLY, always mark FALSE blindly.'"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir04_s3_d8_q1",
                            "Why is the mechanical rule 'see ALL/ONLY -> blindly mark FALSE' dangerous in academic reading exams?",
                            "Passages may hold matching absolutes ('entirely' -> TRUE) or omit proportions (-> NOT GIVEN).",
                            [
                                (
                                    "Because statements containing ALL or ONLY in Academic Reading are guaranteed to be TRUE ninety percent of the time.",
                                    "极端反向迷信：绝对词确实常设陷阱，但必须回原文查是匹配 entirely（TRUE）、撞上 some（FALSE）还是未提比例（NG）。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Because when a passage states a general fact without mentioning exceptions, ALL statements are inferred as FALSE.",
                                    "无比例或无例外说明时既证不出全部也推不翻全部，应判 NOT GIVEN 而非自行脑补例外判 FALSE。",
                                    "tfng_overinference",
                                ),
                                (
                                    "Because restrictive modifiers like ONLY can only be judged TRUE when the exact word ONLY appears in the text.",
                                    "原文无需印出 only 原词，若出现 exclusively / sole / entirely 等同义排他表达同样可判 TRUE。",
                                    "synonym_paraphrase",
                                ),
                            ],
                            "盲猜必死：若原文写 runs entirely on wind 则 all 判 TRUE；若原文写 runs partly on wind 则 all 判 FALSE；若原文只写 uses wind power 未提是否还有其他电源，则 all 判 NOT GIVEN！",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir04_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "explicit_contradiction",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "Archaeological soil cores from medieval Greenland homesteads demonstrate that Norse settlers "
                        "supplemented dairy farming by hunting migratory seals each spring along outer fjord ice edges."
                    ),
                    "evidencePhrase": "supplemented dairy farming by hunting migratory seals each spring",
                    "statement": "Medieval Norse inhabitants in Greenland relied on springtime seal hunting to add to the food produced on their dairy farms.",
                    "answer": "TRUE",
                    "step1Hint": "在定位句中标出格陵兰诺斯定居者每年春季除乳畜业外的食物补充方式证据。",
                    "explanation": "supplemented dairy farming by hunting migratory seals each spring 与 relied on springtime seal hunting to add to the food produced on their dairy farms 严密同义对应（TRUE）。",
                },
            },
            {
                "drillId": "ir04_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "explicit_contradiction",
                "errorTags": ["absolute_modifier"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "Acoustic tags attached to juvenile Atlantic salmon revealed that eighty-five percent of "
                        "young fish navigated river weirs safely at night, whereas daytime migrants suffered heavy "
                        "losses from diving birds."
                    ),
                    "evidencePhrase": "eighty-five percent of young fish navigated river weirs safely at night, whereas daytime migrants suffered heavy losses",
                    "statement": "Juvenile Atlantic salmon crossed river weirs with equal survival rates regardless of whether they travelled by day or at night.",
                    "answer": "FALSE",
                    "step1Hint": "点选出对比幼鲑夜间过堰安全率与白天遭鸬鹚重度捕食差异的证据分句。",
                    "explanation": "原文夜间 85% 安全通过而白天惨遭鸬鹚重度捕食（whereas daytime migrants suffered heavy predation），直接证伪题干 equal survival rates regardless of day or night（FALSE）。",
                },
            },
            {
                "drillId": "ir04_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "unmentioned_link",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "TFNG",
                    "passageSnippet": (
                        "In 2017, the national postal service introduced three-wheeled electric delivery vans across "
                        "historic city centres and reduced standard parcel locker fees by fifteen percent."
                    ),
                    "evidencePhrase": "introduced three-wheeled electric delivery vans across historic city centres and reduced standard parcel locker fees",
                    "statement": "Fuel savings generated by three-wheeled electric delivery vans enabled the postal service to cut parcel locker fees in 2017.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "圈出 2017 年邮政部门并列实施的两项举措，检查原文是否提到电车省油钱支撑了快递柜降价。",
                    "explanation": "原文仅用 and 并列陈述引入电动三轮派送车与下调快递柜费用 15%，全文既未提 Fuel savings，也未说明前者促成了后者（NOT GIVEN）。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir04_1",
                "cardType": "rule",
                "ruleTitleZh": "事实判断反证铁律：能用原文互斥事实推翻才判 FALSE，推不翻即 NOT GIVEN",
                "coreFormula": "给题干加[并非]回原文验算：原文证实题干=TRUE | 原文证实[并非]=FALSE | 两头都证不出=NOT GIVEN",
                "pitfallSummaryZh": "严禁调用生活常识替原文脑补否定理由！哪怕题干里含有 all/only，若原文压根没提比例（如只说 uses wind power 未提是否全用），也必须判 NOT GIVEN 而非盲猜 FALSE。",
                "remediationRoute": {
                    "unitId": "IR04",
                    "atomId": "atom:ielts:reading_ir04",
                    "stageIndex": 2,
                    "sliceId": "ir04_sl1_contradiction",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR04&stage=2",
                    "labelZh": "回看 IR04 住院医师夜班慢镜头与显性矛盾边界",
                },
                "variants": [
                    make_variant(
                        "ir04_dep1_v1",
                        "原文写 'The botanical archive digitised rare fern specimens collected in Tasmania.'，题干为 'All fern specimens in the botanical archive were collected in Tasmania.'，应判？",
                        "NOT GIVEN —— 原文仅提及数字化了采自塔斯马尼亚的珍稀蕨类标本，未交代馆藏是否还有其他产地标本",
                        [
                            (
                                "FALSE —— 凡是题干出现绝对全称量词 All，无需核对原文比例一律自动判定为事实矛盾",
                                "机械套用绝对词秒选公式：原文既没说“全部来自塔州”也没说“部分来自别处”，无法反证故不能判 FALSE。",
                                "absolute_modifier",
                            ),
                            (
                                "TRUE —— botanical archive、fern specimens 与 collected in Tasmania 三处核心词全部原词重现",
                                "忽略题干新增的全称范围限定词 All，把局部子集擅自放大为全馆总集。",
                                "reading_anchor_miss",
                            ),
                            (
                                "FALSE —— 按植物学常识，大型植物标本馆肯定还会收藏来自新西兰和南美洲的蕨类",
                                "严禁搬用场外常识补全馆藏结构来替原文做否定反驳。",
                                "tfng_overinference",
                            ),
                        ],
                        "反证测试：原文有没有说“馆内并非所有蕨类都采自塔州”？完全没说！既证不出 All，也推不翻 All，标准 NOT GIVEN。",
                    ),
                    make_variant(
                        "ir04_dep1_v2",
                        "若上题原文改为 'Only a small fraction of the archive's fern specimens originated in Tasmania.'，同一题干 'All fern specimens in the archive were collected in Tasmania.' 应改判为？",
                        "FALSE —— 原文 Only a small fraction 明确封死占比仅为极小部分，正面推翻了 All 全称断言",
                        [
                            (
                                "NOT GIVEN —— 原文依然没有列出其余蕨类标本究竟采集自哪几个具体国家",
                                "无需知道其余标本来自哪国，Only a small fraction 本身已在数量逻辑上 100% 证伪了 All。",
                                "reading_anchor_miss",
                            ),
                            (
                                "TRUE —— originated in Tasmania 与 were collected in Tasmania 构成标准同义改写",
                                "只看句尾地点同义改写而漏看句首量词 Only a small fraction 与 All 的正面相撞。",
                                "synonym_paraphrase",
                            ),
                            (
                                "NOT GIVEN —— small fraction 没有给出精确到小数点后的百分比数字，因此无法判断",
                                "极小部分（small fraction < 50%）与全部（100%）无需精确小数即构成严格互斥。",
                                "tfng_overinference",
                            ),
                        ],
                        "对比这两道变式就能彻底悟透：无比例信息撞上 All = NOT GIVEN；有排他/局部比例（Only a small fraction）撞上 All = FALSE！",
                    ),
                    make_variant(
                        "ir04_dep1_v3",
                        "原文写 'Temporary bamboo scaffolding remained in place for six weeks before dismantling.'，题干写 'The bamboo structure was left standing permanently around the tower.'，应判？",
                        "FALSE —— 原文临时搭建且六周后即拆除，与题干永久保留的状态完全互斥",
                        [
                            (
                                "NOT GIVEN —— 原文只提到竹脚手架，并没有使用题干里的 the bamboo structure 这个词",
                                "the bamboo structure 是 bamboo scaffolding 的合法上位指代，不能因上位改写误判未提及。",
                                "synonym_paraphrase",
                            ),
                            (
                                "TRUE —— remained in place 与 was left standing 都表达保留在原地不动的相同含义",
                                "截断阅读陷阱：漏看句首 Temporary 与后半句 before dismantling，把临时保留六周看成永久保留。",
                                "reading_anchor_miss",
                            ),
                            (
                                "NOT GIVEN —— 原文没有交代六周拆除下来的竹竿后来被运去了哪里处理",
                                "竹竿去向与“是否永久保留在塔周”无关，before dismantling 已足够证伪 permanently。",
                                "tfng_overinference",
                            ),
                        ],
                        "temporary + six weeks before dismantling 直接从时间存续状态上彻底推翻 permanently，属典型状态互斥型 FALSE。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir04_2",
                "cardType": "rule",
                "ruleTitleZh": "双名词同框与未来规划防坑律：并列不等于因果，过去成效不等于未来扩建",
                "coreFormula": "[A and B 同框无因果词] + 题干强加 because/to => NOT GIVEN | [过去试点成功] + 题干 plans to/will => NOT GIVEN",
                "pitfallSummaryZh": "看到定位句把题干两个专名全凑齐时最要冷静：立刻检查连接它们的逻辑谓语（caused / in order to / plans to）是不是出题人凭空焊上去的！",
                "remediationRoute": {
                    "unitId": "IR04",
                    "atomId": "atom:ielts:reading_ir04",
                    "stageIndex": 2,
                    "sliceId": "ir04_sl2_unmentioned_link",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR04&stage=2",
                    "labelZh": "回看 IR04 强加因果与未来规划缺失切片",
                },
                "variants": [
                    make_variant(
                        "ir04_dep2_v1",
                        "原文写 'In 1998, the conservatory hired a new acoustic consultant and replaced velvet seats with oak benches.'，题干为 'The new acoustic consultant advised replacing velvet seats with oak benches.'，应判？",
                        "NOT GIVEN —— 原文仅并列陈述聘顾问与换木椅，未交代换椅是否出自顾问建议",
                        [
                            (
                                "TRUE —— 既然请的是声学顾问且木椅反声效果不同，换椅子按常理肯定是这位顾问提的建议",
                                "典型职业联想脑补：万一是消防规范或翻新预算要求换座椅呢？原文未写 advised 即无据。",
                                "tfng_overinference",
                            ),
                            (
                                "FALSE —— 连词 and 证明聘请顾问与更换座椅完全独立，绝对不可能是顾问提出的建议",
                                "并列连词 and 只陈述两件事先后/同年发生，既不证明也不排除二者存在建议关系。",
                                "tfng_overinference",
                            ),
                            (
                                "TRUE —— 题干全部五个实词在 1998 定位句里一字不差地重现，属于百分百事实复述",
                                "漏查题干悄悄塞进的核心及物动词 advised 在原文中毫无对应。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "查人头全在，查谓语（advised）悬空——这是考场区分 6.5 分与 8.0 分阅读选手的分水岭级 NOT GIVEN 陷阱。",
                    ),
                    make_variant(
                        "ir04_dep2_v2",
                        "原文末段写 'The automated tram shuttle carried two million passengers without a single collision during its first two years.'，题干为 'Transport officials intend to extend the automated tram line to the airport within five years.'，应判？",
                        "NOT GIVEN —— 原文仅汇报前两年零事故客流实绩，对未来五年是否计划延伸至机场只字未提",
                        [
                            (
                                "TRUE —— 两年运送两百万人且零碰撞，官员肯定打算在五年内把线路延伸到客流更大的机场",
                                "把过去运营安全数据主观外推为未来五年机场延伸工程规划。",
                                "tfng_overinference",
                            ),
                            (
                                "FALSE —— 原文写的是 two years 而题干写的是 five years，年限数字直接矛盾",
                                "two years 是过去已运营时长，five years 是题干虚构的未来扩建期限，并非同一事件的数字冲突。",
                                "reading_anchor_miss",
                            ),
                            (
                                "FALSE —— 原文完全没提 airport，凡是原文没提的地点在判断题里都代表官员明确拒绝修过去",
                                "未提及某地点正是 NOT GIVEN 的定义本身，绝不可把未提及曲解为明确否决。",
                                "tfng_overinference",
                            ),
                        ],
                        "紧盯题干计划动词 intend to 与未来时间状语 within five years：原文停留在过去时实绩总结时，未来规划一律判 NOT GIVEN。",
                    ),
                    make_variant(
                        "ir04_dep2_v3",
                        "什么时候“两个同框名词 + 题干 because”才能真正被判为 FALSE（而非 NOT GIVEN）？",
                        "当原文明确指出了导致该结果的唯一排他原因，从正面直接否定了题干所给因果链条时",
                        [
                            (
                                "只要原文两个名词中间用的是逗号或并列连词 and，就可以直接判题干 because 为 FALSE",
                                "仅用 and 并列而未排除因果时属于无据（NOT GIVEN），不能判 FALSE。",
                                "tfng_overinference",
                            ),
                            (
                                "凭大学专业课背景常识即可断定名词 A 在现实物理世界里绝无可能引起名词 B",
                                "雅思阅读严格以卷面文本为唯一证据源，禁止用外部学科知识越俎代庖判 FALSE。",
                                "tfng_overinference",
                            ),
                            (
                                "永远不可能判 FALSE，凡是带 because 的判断题在考场上只有 TRUE 和 NOT GIVEN 两种答案",
                                "若原文明确写了 caused by frost rather than drought，题干说 because of drought 就是标准 FALSE！",
                                "absolute_modifier",
                            ),
                        ],
                        "有显性排除证据（solely due to X / rather than Y / had no effect on）推翻因果链 = FALSE；仅并列沉默 = NOT GIVEN。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IR05 — 判断题手术刀（二）：作者观点类 YES / NO / NOT GIVEN 态度情态与比较陷阱
# =============================================================================
IR05: Dict[str, Any] = {
    "unitId": "IR05",
    "atomId": "atom:ielts:reading_ir05",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 5,
    "code": "IR05",
    "titleZh": "判断题手术刀（二）：作者观点类 YES / NO / NOT GIVEN 态度情态与比较陷阱",
    "subtitleZh": "剥离靶子人物言论锁定作者底牌，死守情态词权重边界与“单方描述 ≠ 双方比较”黄金铁律",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么议论文里明明印着跟题干一模一样的观点句，你选了 YES 却被直接判成 NO？",
        "scenarioContextZh": "YES / NO / NOT GIVEN 考的是【文章作者本人（the writer）的立场与主张】！学术议论文极爱“先树靶子再打靶”：开头用 Early critics argued / Popular accounts assume 引出靶子观点，紧接着用 Yet / However 亮刀反驳——把被作者批驳的靶子言论算到作者头上，正好把 NO 答成 YES！",
        "contrastivePair": {
            "wrongSentence": "扫见首句 Critics warned that congestion tolls would cripple city shops 与题干字面一致，不看后句 Yet 直接秒选同意。",
            "wrongNoteZh": "那是批评者（靶子人物）的担忧，紧随其后的 Yet retail audits disproved those fears 才是作者亮出的真底牌！",
            "rightSentence": "Distinguish third-party foil claims before a pivot from the writer's own endorsed conclusion after it.",
            "rightNoteZh": "做 YNNG 必查“话是谁说的 + 转折后作者认不认”：作者引用实证推翻的靶子观点，对作者而言必判反驳（NO）。",
        },
        "cognitiveInsightZh": "攻克作者观点类 YNNG 三大手术刀：①【靶子剥离刀】`Critics claim / Conventional wisdom holds... Yet / In reality...` 转折后才是作者立场，拿靶子当作者必判反驳；②【情态权重刀】原文谨慎降级 `may play a minor role` vs 题干武断拔高 `is the primary driver`（当作者另指明主因时直判反驳）；③【比较悬空刀】原文只夸 `A is inexpensive` 未与 `B` 同维度比高低，题干写 `A is cheaper than B` 一律判未提及！",
        "entryQuickCheck": make_quick_check(
            "ir05_s1_qc",
            "原文写 'Industry lobbyists claim plastic wrapping prevents half of all supermarket fruit waste. Yet independent shelf-life audits show loose produce spoils no faster than wrapped items.'，题干（问作者是否同意）：'Plastic wrapping substantially reduces supermarket fruit spoilage.'，应如何判定？",
            "作者用 Yet 后面的独立审计数据直接证伪了游说团体的说法，与作者本人立场正面相悖",
            [
                (
                    "首句白纸黑字印着 prevents half of all supermarket fruit waste，字面完全吻合故作者同意",
                    "典型的“认贼作父”错误：把被作者立起来打的第三方游说靶子言论误当成了作者本人的主张。",
                    "reading_anchor_miss",
                ),
                (
                    "原文既有游说团体说有用、又有审计说没用，双方打平意味着作者本人完全中立未表态",
                    "转折连词 Yet 带有极强的论证倾向性，转折后的独立审计数据正是作者采信并用来定调的立场。",
                    "synonym_paraphrase",
                ),
                (
                    "只要文章里引用了第三方机构或学者的话，整道题就不再代表作者观点，必须一律判未提及",
                    "作者正面背书引用（as audits demonstrate / rightly notes）代表作者赞同，批驳引用代表作者反对，绝非一律未提及。",
                    "tfng_overinference",
                ),
            ],
            "首句是带信号词 Industry lobbyists claim 的靶子观点，作者用转折词 Yet 援引独立实证（spoils no faster）予以正面驳斥，因此作者明确不同意该论断。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir05_sl1_foil_pivot",
                "branchTag": "stance_vs_foil",
                "badge": "阅读机制 1",
                "headlineZh": "靶子观点 vs 作者底牌：识别“欲抑先扬/先引后驳”修辞，盯死转折枢轴",
                "explanationZh": "看到 It was long assumed / Proponents argue / Sceptics predicted 先拉响靶子警报！继续往下读一句：① 若接 Yet / However / In reality / Such fears proved unfounded，则前句靶子被作者推翻（与靶子一致的题干判反驳，与转折后一致的判赞同）；② 若原文仅客观罗列 A 派说东、B 派说西而作者全程未偏袒任何一方，题干断言“作者认为东对”则属未提及。",
                "formulaText": "[Foil 靶子: Critics claim X] + [Pivot 转折: Yet evidence disproves X] => 作者立场 = 非 X！",
                "contrastivePair": {
                    "wrongSentence": "看到 Early economists assumed automated tolls would consume most revenue 就停笔选赞同。",
                    "wrongNoteZh": "漏看下句 Five-year treasury ledgers told a very different story，把已被账本证伪的旧假设算到作者名下。",
                    "rightSentence": "Read past introductory foil attributions until the writer's evaluative pivot settles the argument.",
                    "rightNoteZh": "凡遇过去时假设（assumed / predicted）或利益方声称（claim），必须读完下一句作者的评判词才准落笔。",
                },
                "microCheck": make_quick_check(
                    "ir05_s2_qc1",
                    "原文写 'Popular gardening columns often praise peat compost as indispensable for seedlings. In practice, however, bark-fibre mixes nourish young roots equally well without destroying ancient bogs.'，作者对 'Peat compost is essential for growing healthy seedlings' 的态度是？",
                    "明确反对：作者在转折后指出树皮纤维基质育苗效果同样优良，直接驳斥了泥炭不可或缺说",
                    [
                        (
                            "明确赞同：原文首句使用了 indispensable（不可或缺），与题干中的 essential 构成严密近义替换",
                            "只做局部近义词连线而不看句首归属 Popular columns 与下句 In practice, however 的反驳。",
                            "reading_anchor_miss",
                        ),
                        (
                            "未提及态度：原文只讨论了大众园艺专栏怎么写，作者本人对泥炭育苗好不好没有发表任何看法",
                            "In practice, however 引导的无归属陈述句正是作者本人站在客观实证角度直接下达的结论。",
                            "synonym_paraphrase",
                        ),
                        (
                            "未提及态度：原文没有给出泥炭基质与树皮纤维基质在超市每袋零售价的对比数据",
                            "题干问的是育苗必要性（essential for growing healthy seedlings），与零售价毫无关系。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "Popular gardening columns often praise... 是典型靶子迷思，In practice, however 后作者亲自定调树皮基质效果同等优良，直接证伪“泥炭必不可少”。",
                ),
            },
            {
                "sliceId": "ir05_sl2_modality_degree",
                "branchTag": "modality_degree",
                "badge": "阅读机制 2",
                "headlineZh": "情态词强度与权重顺位陷阱：`may play a minor role` 直撞 `is the primary driver`",
                "explanationZh": "学术作者极重分寸感，常用情态词（may, could, might）与权重词（a modest role, secondary, marginal, chief driver）排定主次。若作者明确表态“X 仅起次要辅助作用（modest/minor role），真正核心推手是 Y（chief driver is Y）”，题干却写成“X 是首要原因/必然保证成功”，直接与作者的主次定性正面冲突！",
                "formulaText": "作者定调 [X 仅为 minor/modest 辅助，Y 才是 chief/primary 主因] vs 题干 [X is the main factor] => 正面冲突",
                "contrastivePair": {
                    "wrongSentence": "看到原文承认 wetland reeds do trap modest quantities of silt，题干写 trapping silt is the chief benefit，觉得都夸了拦泥沙就选赞同。",
                    "wrongNoteZh": "漏看作者紧接着用 rests on flood attenuation rather than water chemistry 明确把拦泥沙定为次要、把削减洪峰定为首要价值！",
                    "rightSentence": "Check epistemic hedging and causal ranking whenever a statement upgrades a modest factor to primary status.",
                    "rightNoteZh": "不但要看作者承不承认某因素存在，更要盯死作者给它排的“权重名次（minor vs primary）”与“确定性（may vs inevitably）”。",
                },
                "microCheck": make_quick_check(
                    "ir05_s2_qc2",
                    "原文写 'While cheaper rail fares may play a minor part in commuter shifts, reliable peak-hour frequency remains the decisive factor.'，若题干写 'Ticket price reductions are the main reason why commuters switch to rail.'，为何违背作者观点？",
                    "作者明确将低票价定为次要可能因素，并指定高峰发车频次才是决定性主因，主次被题干颠倒",
                    [
                        (
                            "因为作者在原文中认为降低火车票价反而会导致通勤乘客大量流失，与题干方向相反",
                            "作者承认低票价可能起一点小作用（may play a minor part），冲突点在于“主次颠倒”而非“导致流失”。",
                            "synonym_paraphrase",
                        ),
                        (
                            "因为原文使用了情态词 may，凡是带情态词的句子都代表作者什么都没说，必须判为未提及",
                            "后半句 remains the decisive factor 已板上钉钉指明了唯一主因，直接排除了票价是主因。",
                            "tfng_overinference",
                        ),
                        (
                            "因为 cheaper rail fares 与 Ticket price reductions 属于完全对应的同义词，其实应该判为作者赞同",
                            "只看主语同义改写而无视表语 core claim 从 minor part 被篡改为 the main reason。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "当作者在句中已完成显性主次排序（A = minor part, B = decisive factor）时，题干宣称 A = the main reason 直接推翻了作者的权重判断。",
                ),
            },
            {
                "sliceId": "ir05_sl3_comparison_void",
                "branchTag": "comparison_void",
                "badge": "阅读机制 3",
                "headlineZh": "单方描述 ≠ 双方比较：原文未架起比较天平，题干出现 `more / cheaper / faster than` 必警惕",
                "explanationZh": "阅读最经典的未提及模具：原文前半句说“木结构校舍造价低廉（inexpensive）”，后半句提到了“砖混校舍隔音良好（well insulated）”，全程根本没把两者的【造价】放到同一架天平上比高低；题干却写成 `Timber school buildings are cheaper to construct than brick ones`——单方低廉绝不自动推出比另一方更便宜（万一砖混也很便宜呢）！",
                "formulaText": "原文仅述 [A 具有属性 P]（未比 B 的属性 P） + 题干断言 [A is more P than B] => 虚假比较型未提及",
                "contrastivePair": {
                    "wrongSentence": "原文写线上讲座成本很低，又在下一句顺嘴提到了线下研讨会，看到题干“线上讲座比线下研讨会更省钱”立刻凭常识选赞同。",
                    "wrongNoteZh": "你用的是自己的生活经验在比价，而作者在文本里压根没拿线下研讨会的成本跟线上讲座做过比较！",
                    "rightSentence": "Verify that both compared entities and the exact comparison dimension appear on the writer's scale.",
                    "rightNoteZh": "凡题干含比较级（more / less / faster / higher than）或最高级，回原文必查三要素：比较对象 A、比较对象 B、同一比较维度是否真比过！",
                },
                "microCheck": make_quick_check(
                    "ir05_s2_qc3",
                    "原文写 'Electric trams dramatically reduced coal soot along main avenues, while suburban steam trains continued carrying regional mail.'，题干为 'Electric trams carried regional mail faster than suburban steam trains.'，核心陷阱是什么？",
                    "虚假比较陷阱：原文仅分别陈述电车减煤烟与火车运邮件，从未比较过运送邮件速度",
                    [
                        (
                            "显性矛盾：蒸汽火车在常识里速度肯定比城市有轨电车快得多，因此与题干直接矛盾",
                            "拿场外交通工具常识替作者补上速度对比，是掉入比较陷阱的典型表现。",
                            "tfng_overinference",
                        ),
                        (
                            "作者赞同：有轨电车既然是电力驱动的新技术，运送邮件的速度自然比老式蒸汽火车更快",
                            "原文连有轨电车是否运邮件都没提，更谈不上比较运送速度。",
                            "tfng_overinference",
                        ),
                        (
                            "显性矛盾：原文说有轨电车减少了煤烟，这就直接证明有轨电车被法律严禁搭载任何邮政包裹",
                            "减少煤烟与是否运送邮件毫无互斥关系，纯属臆造禁令。",
                            "tfng_overinference",
                        ),
                    ],
                    "比较三要素核验：对象 A（electric trams）与对象 B（steam trains）虽同句出场，但比较维度（运送邮件的速度 faster than）在原文完全空白，必判未提及。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir05_we_rewilding",
            "modality": "reading",
            "title": "英国河狸重引入与防洪政策论战：靶子剥离与权重比较慢镜头",
            "questionTypeLabel": "Writer's Views / Claims (YES / NO / NOT GIVEN)",
            "contextPassageOrTranscript": (
                "Reintroducing Eurasian beavers into upland British river valleys remains one of conservation "
                "policy's fiercest debates. Rural landowners' associations initially warned that timber dams built "
                "across narrow streams would flood prime riverside pasture and undermine stone bridge foundations. "
                "Yet five-year river monitoring across enclosed Devon catchments has thoroughly overturned "
                "those early anxieties, revealing that dam complexes rarely spill beyond marginal woodland along "
                "steep gullies. Popular media reports often celebrate beaver ponds mainly as natural filters for "
                "farm fertiliser runoff, and wetland reeds do trap modest quantities of suspended agricultural silt. "
                "In reality, however, the decisive public-policy case for beaver restoration rests on peak flood "
                "attenuation rather than water chemistry. During intense autumn rainstorms, cascading networks of "
                "leaky wooden barriers slow surge velocities by up to forty percent, sparing downstream market towns "
                "from sudden flash flooding. Compared with poured-concrete flood walls that demand costly periodic "
                "engineering inspections, self-repairing beaver dams require virtually no municipal maintenance "
                "expenditure once willow saplings establish dense root networks along riverbanks. Regional tourism "
                "boards also welcome wildlife visitors to wooden riverside viewing hides throughout spring and "
                "summer, though economists have not yet assessed whether nature tourists spend more in village "
                "shops than visiting anglers."
            ),
            "questionStem": "Does the following statement agree with the views of the writer? Filtering agricultural sediment and fertiliser pollution is the chief public-policy justification for restoring beavers to British river valleys.",
            "options": [
                "A. YES — The writer notes that beaver ponds act as natural filters and wetland reeds trap suspended agricultural silt.",
                "B. NO — The writer argues that the decisive public-policy case rests on peak flood attenuation rather than water chemistry.",
                "C. NOT GIVEN — Economists have not yet calculated the exact financial value of agricultural silt filtration.",
            ],
            "answerSummaryZh": "正确判定 B (NO)：前半句 Popular media reports often celebrate... mainly as natural filters 是媒体靶子视角，作者虽让步承认芦苇能拦少量泥沙（modest quantities），但紧接着用 In reality, however 亮明自身核心论断：决定性的公共政策理由在于削减洪峰（peak flood attenuation）而非水质净化（rather than water chemistry），与题干 the chief justification 正面冲突！",
            "steps": [
                {
                    "stepId": "ir05_we_st1",
                    "stepBadge": "第 1 步 · 识别媒体靶子与作者让步",
                    "instructionZh": "锁肥料与泥沙句：看清 celebrate... mainly as natural filters 的主语是 Popular media reports（大众媒体报道，非作者本人！），作者仅让步承认拦下 modest quantities（少量泥沙）。",
                    "focusHighlights": [
                        {"text": "Popular media reports often celebrate beaver ponds mainly as natural filters", "role": "signal", "label": "第三方媒体靶子视角"},
                        {"text": "wetland reeds do trap modest quantities of suspended agricultural silt", "role": "modifier", "label": "作者让步：仅限少量"},
                    ],
                },
                {
                    "stepId": "ir05_we_st2",
                    "stepBadge": "第 2 步 · 锁定枢轴词后的作者真底牌",
                    "instructionZh": "紧盯下一句强转折枢轴 In reality, however：作者明确拍板 the decisive public-policy case... rests on peak flood attenuation rather than water chemistry（决定性理由是削减洪峰，而非水质化学净化）！",
                    "focusHighlights": [
                        {"text": "In reality, however, the decisive public-policy case for beaver restoration", "role": "signal", "label": "作者本尊定调枢轴"},
                        {"text": "rests on peak flood attenuation rather than water chemistry", "role": "verb", "label": "正面驳倒 chief justification"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "误判 YES", "trapTypeZh": "靶子视角错认", "reasonZh": "把大众媒体的宣传点（mainly as natural filters）与作者的轻微让步（modest quantities）误当成作者认定的首要政策理由。"},
                        {"label": "误判 NOT GIVEN", "trapTypeZh": "忽略主次排他词", "reasonZh": "作者已用 decisive... rests on... rather than... 明确排定主次顺位，并非未对首要理由表态。"},
                    ],
                },
                {
                    "stepId": "ir05_we_st3",
                    "stepBadge": "第 3 步 · 区分同段真比较（YES）与悬空比较（NG）",
                    "instructionZh": "对比倒数第二句（Compared with poured-concrete flood walls... 真比较过维护费！）与末句（economists have not yet assessed whether nature tourists spend more... than visiting anglers 明说尚未评估的悬空比较 -> NG）。",
                    "focusHighlights": [
                        {"text": "Compared with poured-concrete flood walls that demand costly periodic engineering inspections", "role": "modifier", "label": "真比较天平"},
                        {"text": "economists have not yet assessed whether nature tourists spend more in village shops than visiting anglers", "role": "modifier", "label": "未评估比较维度"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir05_we_st3_qc",
                        "若基于上文第二、三句再出一题（问作者观点）：'Beaver dams built in upland valleys frequently flood valuable riverside pasture.'，应判哪项？",
                        "与作者立场相悖：那是农场主协会早期的担忧靶子，已被作者援引的五年水文监测数据彻底推翻",
                        [
                            (
                                "与作者立场一致（判赞同）：第二句白纸黑字印着 flood prime riverside pasture，prime 与 valuable 完全同义",
                                "再次掉入靶子陷阱：flood prime riverside pasture 是 Landowners' associations initially warned 的宾语从句，紧接着就被 Yet... overturned 推翻了！",
                                "reading_anchor_miss",
                            ),
                            (
                                "未提及作者态度：原文只列出了农场主协会的警告与水文监测结果，作者并没有用第一人称 I 表态",
                                "学术议论文极少用第一人称 I，作者正是通过 Yet... thoroughly overturned 等评价性措辞亮明自身立场。",
                                "synonym_paraphrase",
                            ),
                            (
                                "未提及作者态度：原文只监测了德文郡五年的数据，没有说明一百年后水坝会不会淹没牧场",
                                "题干使用的是描述常规现状的一般现在时 frequently flood，已被原文 rarely spill beyond marginal scrubland 直接反驳。",
                                "tfng_overinference",
                            ),
                        ],
                        "作者使用评价性极强的副词+动词 thoroughly overturned those early anxieties（彻底推翻了早期焦虑）并指出极少溢出边缘灌木沟，代表作者完全采信监测结论并否定靶子担忧。",
                    ),
                    "takeawayRuleZh": "学术文章不写“我认为”，作者的态度全藏在转折词（Yet / In reality）后的评价动词（overturned / rests on... rather than...）里！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir05_s3_d1",
                "tierLabel": "locate",
                "branchTag": "stance_vs_foil",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Critics of urban congestion pricing predicted that software maintenance and billing disputes "
                        "would swallow most toll income, yet five-year municipal treasury ledgers confirm that net "
                        "revenues funded twenty express bus corridors."
                    ),
                    "evidencePhrase": "five-year municipal treasury ledgers confirm that net revenues funded twenty express bus corridors",
                    "statement": "Congestion pricing schemes have generated sufficient net income to finance substantial public bus improvements.",
                    "answer": "YES",
                    "step1Hint": "跨过句首批评者的预测，点选出 yet 转折后作者采信的五年财政账本实证短语。",
                    "explanation": "yet 转折后作者用 confirm 背书五年市政账本实证：净收入资助了二十条快线公交走廊，完全支持题干论断（YES）。",
                },
            },
            {
                "drillId": "ir05_s3_d2",
                "tierLabel": "locate",
                "branchTag": "stance_vs_foil",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Conventional management textbooks long portrayed open-plan offices as catalysts for spontaneous "
                        "teamwork. Rigorous badge-tracking studies, however, reveal that face-to-face collaboration "
                        "drops by nearly seventy percent once partition walls disappear."
                    ),
                    "evidencePhrase": "face-to-face collaboration drops by nearly seventy percent once partition walls disappear",
                    "statement": "Removing interior office walls encourages staff to collaborate face to face far more frequently.",
                    "answer": "NO",
                    "step1Hint": "跳过首句传统管理学教材的旧观念，点选出 however 后严谨工牌追踪研究揭示的真实协作变化。",
                    "explanation": "首句教材旧说只是靶子，作者以 Rigorous studies, however, reveal 定调：拆除隔断墙后当面协作骤降近七成，与题干 encourages... far more frequently 正面相反（NO）。",
                },
            },
            {
                "drillId": "ir05_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "modality_degree",
                "errorTags": ["absolute_modifier", "synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "While classroom tablet apps may offer modest supplementary drill practice for older pupils, "
                        "sustained feedback from skilled human teachers remains the primary driver of early literacy."
                    ),
                    "evidencePhrase": "sustained feedback from skilled human teachers remains the primary driver of early literacy",
                    "statement": "Tablet applications represent the most important factor in developing early reading and writing skills.",
                    "answer": "NO",
                    "step1Hint": "点选出主句中作者明确指认“早期读写能力首要驱动力”的核心证据短语。",
                    "explanation": "作者将平板应用严格限定为或有轻微辅助（may offer modest supplementary practice），并指明真人教师持续反馈才是首要推手（remains the primary driver），题干把平板捧成最重要因素直接违背作者权重判断（NO）。",
                },
            },
            {
                "drillId": "ir05_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "comparison_void",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Cross-laminated timber frames can be assembled swiftly on cramped urban plots, while recycled "
                        "steel girders remain popular for long-span warehouse roofs."
                    ),
                    "evidencePhrase": "Cross-laminated timber frames can be assembled swiftly on cramped urban plots",
                    "statement": "Cross-laminated timber frames are substantially cheaper to manufacture than recycled steel girders.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "圈出原文描述正交胶合木框架施工特点的分句，核查作者是否将它与再生钢梁进行过制造成本比价。",
                    "explanation": "典型悬空比较陷阱：原文仅分别提及胶合木在狭窄场地组装快、再生钢梁常用于大跨度仓库屋顶，全文只字未提两者的制造成本高低对比（NOT GIVEN）。",
                },
            },
            {
                "drillId": "ir05_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "stance_vs_foil",
                "errorTags": ["reading_anchor_miss", "tfng_overinference"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "识别“作者背书引用” vs “作者批驳靶子” vs “中立悬置争议”",
                    "passage": (
                        "Excerpt: 'Dr Hall argues that tidal lagoons disrupt wading birds, whereas Professor Patel "
                        "contends that artificial seawalls provide sheltered roosting ledges. Until long-term estuary "
                        "counts conclude, neither claim can be verified.'"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir05_s3_d5_q1",
                            "If an exam statement says 'Artificial tidal lagoon seawalls benefit coastal wading birds overall', what is the writer's stance?",
                            "NOT GIVEN — The writer explicitly suspends judgement ('neither claim can be verified') between two rival scholars.",
                            [
                                (
                                    "YES — Professor Patel appears second in the sentence and explicitly states that seawalls provide sheltered ledges.",
                                    "误把后出场学者的单方观点当成作者立场，漏读末句作者亲自定调“两派主张目前均无法证实”。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "NO — Dr Hall warns first that tidal lagoons disrupt wading birds, which disproves the statement.",
                                    "误把先出场学者的单方反对意见当成作者结论，忽略了作者对双方均持暂不采信的悬置态度。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "NO — Saying neither claim can be verified proves that artificial seawalls definitely harm wading birds.",
                                    "“尚无法证实有益或有害”等于作者暂未下结论（NOT GIVEN），绝不等于证实了必定有害（NO）。",
                                    "tfng_overinference",
                                ),
                            ],
                            "当原文罗列正反两派学者观点且作者在末句明确声明“目前尚无定论（neither claim can be verified）”时，任何断言作者已站队某一方的题干均判 NOT GIVEN！",
                        )
                    ],
                },
            },
            {
                "drillId": "ir05_s3_d6",
                "tierLabel": "transform",
                "branchTag": "modality_degree",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Adding crushed volcanic basalt to acidic cropland could modestly accelerate natural carbon "
                        "capture, provided quarry transport distances remain reasonably short."
                    ),
                    "evidencePhrase": "could modestly accelerate natural carbon capture, provided quarry transport distances remain reasonably short",
                    "statement": "Spreading powdered basalt on farmland has the potential to speed up carbon absorption slightly if haulage routes are not overly long.",
                    "answer": "YES",
                    "step1Hint": "点选出主句情态动词与 provided 条件状语从句，核对题干是否精准保留了谨慎语气与前提条件。",
                    "explanation": "could modestly accelerate 对位 has the potential to speed up... slightly，provided quarry transport distances remain reasonably short 对位 if haulage routes are not overly long，情态分寸与前提条件 100% 守恒（YES）。",
                },
            },
            {
                "drillId": "ir05_s3_d7",
                "tierLabel": "transform",
                "branchTag": "comparison_void",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Community repair cafes have proved remarkably effective at extending the lifespan of small "
                        "kitchen appliances across suburban neighbourhoods in Bristol."
                    ),
                    "evidencePhrase": "proved remarkably effective at extending the lifespan of small kitchen appliances",
                    "statement": "Community repair cafes extend appliance lifespans more effectively in Bristol than in larger industrial cities.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "锁定描述布里斯托尔社区维修工坊成效的谓语短语，检查原文是否将其与其他大型工业城市做过横向对比。",
                    "explanation": "单方表扬不等于跨城比较：原文仅肯定布里斯托尔郊区社区维修工坊效果显著，从未将其与任何 larger industrial cities 做过成效高低比较（NOT GIVEN）。",
                },
            },
            {
                "drillId": "ir05_s3_d8",
                "tierLabel": "discriminate",
                "branchTag": "comparison_void",
                "errorTags": ["tfng_overinference", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "情态词拔高与单方描述转比较级双陷阱复盘",
                    "passage": (
                        "Writer's sentence: 'Drip-irrigation pipes are relatively inexpensive to install in small "
                        "olive groves and may curb summer water loss.'"
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir05_s3_d8_q1",
                            "Why would the writer-stance statement 'Drip-irrigation pipes are cheaper to install than overhead sprinklers' be marked NOT GIVEN?",
                            "The writer calls drip pipes 'relatively inexpensive' alone without comparing overhead sprinklers.",
                            [
                                (
                                    "It should actually be marked YES because 'relatively inexpensive' always implies cheaper than overhead sprinklers.",
                                    "relatively inexpensive 仅表示安装费相对低廉，原文连 overhead sprinklers 提都没提，绝不可凭常识补出比较对象。",
                                    "tfng_overinference",
                                ),
                                (
                                    "It should actually be marked NO because the modal verb 'may' proves drip pipes are extremely costly.",
                                    "情态词 may 修饰的是后半句节水效果（curb water loss），且谨慎语气绝不代表价格昂贵。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Because every YNNG statement containing a comparative adjective such as 'cheaper' is automatically NOT GIVEN.",
                                    "若原文明确写了 costs half as much as overhead sprinklers，则 cheaper than 就是标准 YES；必须回原文核查天平是否存在。",
                                    "absolute_modifier",
                                ),
                            ],
                            "单方属性（A is relatively inexpensive）≠ 特定双方比较（A is cheaper than B）：比较对象 B 在文本中缺席时，比较天平根本不成立，必判 NOT GIVEN。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir05_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "stance_vs_foil",
                "errorTags": ["reading_anchor_miss"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Sceptics initially dismissed late-night museum openings as costly publicity stunts, yet "
                        "ticket audits demonstrate that evening sessions consistently attract first-time visitors "
                        "who rarely attend daytime exhibitions."
                    ),
                    "evidencePhrase": "evening sessions consistently attract first-time visitors who rarely attend daytime exhibitions",
                    "statement": "Late-night museum sessions succeed in drawing new audiences who seldom visit during standard daytime hours.",
                    "answer": "YES",
                    "step1Hint": "越过句首怀疑论者的贬低靶子，在 yet ticket audits demonstrate 后点选出作者认可的夜间场观众画像。",
                    "explanation": "作者以 ticket audits demonstrate 正面背书：晚间场持续吸引白天极少看展的首次到访观众，与题干 succeed in drawing new audiences who seldom visit... 完全一致（YES）。",
                },
            },
            {
                "drillId": "ir05_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "modality_degree",
                "errorTags": ["absolute_modifier"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Popular nutrition blogs frequently claim that cold-water swimming guarantees rapid fat loss. "
                        "Controlled metabolic trials, however, indicate that post-swim appetite surges typically "
                        "offset the extra calories burned in chilly water."
                    ),
                    "evidencePhrase": "post-swim appetite surges typically offset the extra calories burned in chilly water",
                    "statement": "Swimming in cold water is a reliable way to achieve rapid reductions in body fat.",
                    "answer": "NO",
                    "step1Hint": "剥离首句大众营养博客的夸大宣称，点选出 however 后受控代谢试验揭示的真实热量抵消结论。",
                    "explanation": "首句营养博客说法是靶子，作者援引受控试验（Controlled metabolic trials, however, indicate）指出游完泳食欲激增通常会抵消冷水多消耗的热量，正面否定题干 reliable way to achieve rapid reductions（NO）。",
                },
            },
            {
                "drillId": "ir05_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "comparison_void",
                "errorTags": ["tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Printed paperbacks remain popular for long leisure novels, while university libraries "
                        "increasingly subscribe to searchable digital journals for scientific research."
                    ),
                    "evidencePhrase": "Printed paperbacks remain popular for long leisure novels",
                    "statement": "Readers retain plot details from long leisure novels better when reading printed paperbacks than digital screens.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "点选出原文提及纸质平装本受长篇休闲小说欢迎的分句，检查作者是否比较过纸书与电子屏的情节记忆留存率。",
                    "explanation": "原文仅陈述纸质平装本在长篇休闲小说上依然受欢迎、高校图书馆科研多订电子期刊，全文从未提及或比较过读者在两种媒介上的“小说情节记忆留存效果（retain plot details better than）”（NOT GIVEN）。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir05_1",
                "cardType": "rule",
                "ruleTitleZh": "作者观点剥离铁律：先引后驳认准转折后，两派悬置无定论判 NOT GIVEN",
                "coreFormula": "[Critics/Blogs claim X] + [Yet/However data shows Y] => 题干说 X 判 NO，说 Y 判 YES；若作者声明未定论 => NOT GIVEN",
                "pitfallSummaryZh": "切忌在 YNNG 中看到某句话字面与题干一模一样就秒选 YES！必须往左看主语是谁（是不是 Critics/Popular accounts），往右看下一句有没有 Yet/However 把它一刀砍翻。",
                "remediationRoute": {
                    "unitId": "IR05",
                    "atomId": "atom:ielts:reading_ir05",
                    "stageIndex": 2,
                    "sliceId": "ir05_sl1_foil_pivot",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR05&stage=2",
                    "labelZh": "回看 IR05 英国河狸重引入慢镜头与靶子剥离切片",
                },
                "variants": [
                    make_variant(
                        "ir05_dep1_v1",
                        "原文写 'Early aviation writers predicted airships would dominate ocean passenger travel. Subsequent safety disasters and faster monoplanes soon rendered that vision obsolete.'，对作者而言 'Airships came to dominate ocean passenger travel' 应判？",
                        "NO —— 首句是早期航空作者的错误预测靶子，下句作者明确指出安全灾难与单翼机已令该愿景彻底过时落空",
                        [
                            (
                                "YES —— 首句明确印着 airships would dominate ocean passenger travel，核心词全部重合",
                                "把已被下句 rendered that vision obsolete 彻底证伪的早期预测误当成既成事实与作者立场。",
                                "reading_anchor_miss",
                            ),
                            (
                                "NOT GIVEN —— 作者没有使用 I disagree 等第一人称短语明确表达个人好恶",
                                "rendered that vision obsolete（令该愿景沦为过时泡影）已是作者极明确的否定定调。",
                                "synonym_paraphrase",
                            ),
                            (
                                "NOT GIVEN —— 原文没有给出跨洋单翼机头等舱机票与飞艇船票的具体差价",
                                "票价无关紧要，dominate 这一核心谓语已被 obsolete 正面证伪。",
                                "tfng_overinference",
                            ),
                        ],
                        "识别“早期预测靶子（predicted）+ 后文事实证伪（rendered that vision obsolete）”无需见到 however 也能精准捕捉隐性转折，果断判 NO。",
                    ),
                    make_variant(
                        "ir05_dep1_v2",
                        "原文写 'As Professor Clarke rightly observes, planting single-species pine blocks leaves hillsides vulnerable to bark beetles.'，作者对 'Single-species pine plantations are vulnerable to bark beetle damage' 的态度是？",
                        "YES —— 引述动词前带有显性背书副词，表明作者完全赞同并采纳该教授的论断",
                        [
                            (
                                "NOT GIVEN —— 这句话是 Clarke 教授说的，并不能代表文章作者本人的观点",
                                "副词 rightly（恰如其分地/正确地指出）是作者亲自盖下的赞同印章，代表作者与被引学者立场合一。",
                                "synonym_paraphrase",
                            ),
                            (
                                "NO —— 学术文章凡是点名引用某位教授的言论，都是为了在下一段对其进行批判反驳",
                                "并非所有引用都是靶子！带 rightly / demonstrates / confirms 的正面背书引用直接代表作者赞同。",
                                "reading_anchor_miss",
                            ),
                            (
                                "NOT GIVEN —— 原文没有统计松树人工林每年因树皮甲虫损失多少立方米木材",
                                "题干仅判断“易受甲虫侵害（vulnerable to）”，无需具体损失立方米数。",
                                "tfng_overinference",
                            ),
                        ],
                        "分清“正面背书引用（rightly observes / confirms / demonstrates -> 作者赞同）”与“怀疑靶子引用（claim / assume + Yet -> 作者反驳）”。",
                    ),
                    make_variant(
                        "ir05_dep1_v3",
                        "为什么在阅读作者观点题（YNNG）时，遇到答题卡要求必须极其小心拼写格式？",
                        "因为问是否契合作者观点时必须规范填写 YES / NO，严禁串写成事实类的 TRUE / FALSE",
                        [
                            (
                                "因为只要全大写写成了 TRUE 和 FALSE，机器会自动帮你满分折算成 YES 和 NO 而绝不扣分",
                                "官方机考选框固然锁定，但在纸笔考试或严格校验中把 NO 写成 FALSE 面临零分风险，必须严守题头指令。",
                                "listening_wordlimit",
                            ),
                            (
                                "因为作者观点类 YNNG 的题目顺序全部是彻底打乱的乱序题，完全不能使用上下铁锚夹逼定位法",
                                "YNNG 与 TFNG 一样，均属于严格按原文段落顺序推进的顺序军团！",
                                "reading_anchor_miss",
                            ),
                            (
                                "因为 YNNG 允许考生脱离原文证据，根据自己个人是否同意题干社会议题来自由作答",
                                "YNNG 考的是文章作者（the writer）在文本中体现的立场，与考生个人观点毫无关系。",
                                "tfng_overinference",
                            ),
                        ],
                        "YNNG 同样遵循原文顺序，但判准聚焦“作者立场/态度/情态分寸”，且落笔严守 YES / NO / NOT GIVEN 三词体系。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir05_2",
                "cardType": "rule",
                "ruleTitleZh": "情态权重与比较悬空双刃剑：次要因素升主因判 NO，单方描述变比较判 NOT GIVEN",
                "coreFormula": "[X=minor, Y=primary] vs 题干 [X=main] => NO | [原文仅述 A 属性] vs 题干 [A > B] => NOT GIVEN",
                "pitfallSummaryZh": "最易混淆的两刀：若作者已在原文排定了主次（Y 才是主因，X 只是次要可能因素），题干说 X 是主因必判 NO；若作者只夸了 A 没拿 A 跟 B 比，题干写 A better than B 必判 NOT GIVEN！",
                "remediationRoute": {
                    "unitId": "IR05",
                    "atomId": "atom:ielts:reading_ir05",
                    "stageIndex": 2,
                    "sliceId": "ir05_sl3_comparison_void",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR05&stage=2",
                    "labelZh": "回看 IR05 情态权重与单方描述转比较陷阱切片",
                },
                "variants": [
                    make_variant(
                        "ir05_dep2_v1",
                        "原文写 'While packaging tax might slightly curb littering, deposit-return machines remain the chief catalyst for high bottle recovery.'，题干为 'Packaging tax is the primary reason for high bottle recovery rates.'，应判？",
                        "NO —— 作者明确将包装税定为或有轻微作用，并指明押金返还机才是瓶罐高回收率的首要推手 chief catalyst",
                        [
                            (
                                "YES —— 原文承认包装税能够 curb littering，说明作者对包装税持积极肯定态度",
                                "肯定轻微辅助作用不等于认同它是“首要原因（primary reason）”，主次排位正面相撞。",
                                "synonym_paraphrase",
                            ),
                            (
                                "NOT GIVEN —— 因为前半句含有情态动词 might，代表作者对谁是主因完全不确定",
                                "主句 remain the chief catalyst 已斩钉截铁指认押金机为首要推手，直接证伪了包装税是首要原因。",
                                "tfng_overinference",
                            ),
                            (
                                "YES —— packaging tax 与 high bottle recovery 两个核心名词短语都在原句中完整出现",
                                "只看首尾名词复现而不核对表语权重词从 slightly 拔高成了 primary reason。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "主次倒挂必判 NO：当作者点名 Y = chief catalyst 且 X = might slightly... 时，题干宣称 X = primary reason 直接违背作者定性。",
                    ),
                    make_variant(
                        "ir05_dep2_v2",
                        "原文写 'Solar water heaters perform reliably across Mediterranean islands, and geothermal pumps heat civic pools in Iceland.'，题干为 'Geothermal pumps require less annual servicing than solar water heaters.'，应判？",
                        "NOT GIVEN —— 原文仅分别介绍两地采用不同清洁供热技术，从未比较过两者年度维护保养工作量的多少",
                        [
                            (
                                "NO —— 原文先写了太阳能热水器 perform reliably，可靠就意味着太阳能比地热泵需要更少的维护",
                                "单方可靠不代表比另一方维护更少（万一地热泵维护更省呢？），原文根本没架设年度维护对比天平。",
                                "tfng_overinference",
                            ),
                            (
                                "YES —— 冰岛市政泳池规模远大于普通海岛民宅，能供暖泳池说明地热泵维护工作肯定更少",
                                "完全凭主观工程臆测补造比较关系，文本中连 annual servicing 这个维度都未提及。",
                                "tfng_overinference",
                            ),
                            (
                                "NO —— 地中海岛屿与冰岛气候完全不同，因此两种设备在逻辑上绝不可能拿来比较",
                                "作者未做比较归属“信息未提及（NOT GIVEN）”，而非作者断言“地热泵维护量大于等于太阳能（NO）”。",
                                "tfng_overinference",
                            ),
                        ],
                        "比较三要素核验：A（地热泵）与 B（太阳能热水器）虽同句出现，但比较维度（require less annual servicing than）全文零提及，稳判 NOT GIVEN。",
                    ),
                    make_variant(
                        "ir05_dep2_v3",
                        "原文写 'Hedging plants could potentially reduce roadside dust near primary schools.'（仅此一句相关论述），题干为 'Hedging plants are guaranteed to eliminate all roadside dust near primary schools.'，应判？",
                        "NO —— 作者用双重审慎情态词限定或然边界，题干篡改为绝对必然保证，违背作者分寸",
                        [
                            (
                                "YES —— hedging plants、roadside dust 与 near primary schools 三大话题词百分之百一致",
                                "完全无视情态与程度词从“或许能减少一些（could potentially reduce）”被极端扭曲为“保证彻底消除全部（guaranteed to eliminate all）”。",
                                "absolute_modifier",
                            ),
                            (
                                "NOT GIVEN —— 原文没做十年追踪实验，所以不知道绿篱究竟能不能保证消除全部粉尘",
                                "YNNG 问的是“是否契合作者表达的立场分寸”：作者持审慎或然态度（could potentially），题干说“板上钉钉保证消除全部”，直接违背作者表述分寸。",
                                "synonym_paraphrase",
                            ),
                            (
                                "YES —— 植物叶片吸附灰尘是公认的生态学常识，所以保证消除粉尘完全符合科学真理",
                                "既违背科学常识也违背原文审慎情态词边界。",
                                "tfng_overinference",
                            ),
                        ],
                        "在 YNNG 中，作者用谨慎或然情态（could potentially / may）限定边界，题干强行升级为绝对必然保证（guaranteed to eliminate all），直接违背作者审慎主张（NO）。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    IR01,
    IR02,
    IR03,
    IR04,
    IR05,
]
