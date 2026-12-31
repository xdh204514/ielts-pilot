# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II WP-5F IELTS Reading Mastery Shard (`shard_13_ir10_ir13.py`)
=========================================================================================

Covers the final 4 units of `ielts_reading_course` (`IR10`..`IR13`):
  - IR10 (`L3.10`): Multiple Selection (`Pick TWO` / `mcq_multi`) & Matching Sentence Endings
    (`matching`) — bounded parallel window lock, paired-opposite & rejected-proposal dual sieve,
    and strict stem-first sequential alignment (`ZERO tfng_guided`).
  - IR11 (`L3.11`): Parallel Reading (`220~310`-word `multi_question_passage` + `matching` +
    `mcq_single`) — dual-track `[Ordered Anchor + Unordered Feature]` working-memory buffer
    and single-pass paragraph clearance (`ZERO reading_endurance_sprint`).
  - IR12 (`L3.12`): Passage 3 Abstract Academic Humanities & Research (`220~310`-word
    `multi_question_passage` + `mcq_single` + `1:1:1` balanced `YNNG` `tfng_guided`) —
    cross-sentence shell-noun anaphora tracking, dense nominalisation unpacking, and subtle
    scholarly hedging discrimination.
  - IR13 (`L6.6`): Full-Paper 60-Minute Pacing Masterplan (`220~320`-word synthesis
    `multi_question_passage` + `gap_completion` with `wordBank` & verbatim + `mcq_single`) —
    `15-20-25` allocation, 90-second `NOT GIVEN` stop-loss rule, endgame ROI triage, and
    direct Stage 4 `deepPracticeBridge` handoff to the 20-minute full-passage sprint arena.
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

SHARD_DIR = Path(__file__).resolve().parent
V10_DATA_DIR = SHARD_DIR.parent
if str(V10_DATA_DIR) not in sys.path:
    sys.path.insert(0, str(V10_DATA_DIR))

from _shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_variant,
)

SHARD_ID = "shard_13_ir10_ir13"
TARGET_PACK_KEY = "ielts_reading_course"

_SOURCE = default_v10_source("English Pilot V10 IELTS Reading Curriculum (IR10-IR13)")

_DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "进入雅思阅读 20 分钟整篇全真冲刺靶场",
    "descriptionZh": "衔接 450～800 词长篇双栏限时模考，检验平行阅读与 90 秒止损配速。",
    "targetHash": "#/benchmark/ielts/reading?sub=arena",
    "estimatedMinutes": 20,
}


def _make_passage_mcq(
    q_id: str,
    q_type_label: str,
    prompt: str,
    correct_option: str,
    distractor_options: Sequence[str],
    explanation_zh: str,
    *,
    slot_index: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Deterministic slot-balanced `multi_question_passage` MCQ builder reusing
    `make_mcq_question` so `L-POS`, `L-LEN2`, and `L-PAREN` invariants hold at build time.
    """
    dummy_distractors = [
        (opt, "用于段落多题组选项均衡与长度比校验的内联占位说明", "reading_anchor_miss")
        for opt in distractor_options
    ]
    built = make_mcq_question(
        q_id,
        prompt,
        correct_option,
        dummy_distractors,
        explanation_zh,
        slot_index=slot_index,
    )
    return {
        "qId": q_id,
        "qType": "mcq",
        "qTypeLabel": q_type_label,
        "prompt": built["prompt"],
        "options": built["options"],
        "correctIndex": built["correctIndex"],
        "explanation": built["explanation"],
    }


# =============================================================================
# 1. IR10 — Pick TWO (`mcq_multi`) & Matching Sentence Endings (`matching`)
# =============================================================================

IR10: Dict[str, Any] = {
    "unitId": "IR10",
    "atomId": "atom:ielts:reading_ir10",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 10,
    "code": "IR10",
    "titleZh": "多项选择（Pick TWO）与句首配句尾（Sentence Endings）：并列区间锁与逻辑双筛",
    "subtitleZh": "五选二先圈并列证据段再踢反义与已否决项；句首配句尾严守正序铁律，杜绝未回原文先靠常识盲拼语法",
    "estimatedMinutes": 24,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.10"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么五选二总是一对一错只拿一半分，句首配句尾看着语法极其通顺却全军覆没？",
        "scenarioContextZh": "做 Pick TWO 时若撒网通篇找原词，极易把“曾提议但已被否决的旧方案”误选入袋；而 Sentence Endings 的选项箱故意设计得几乎每条都能跟题干拼出通顺语法句，不回原文锁主谓，纯靠常识拼句必中圈套！",
        "contrastivePair": {
            "wrongSentence": "Read stem 'Installing porous tram beds...' -> immediately scan endings A-F to pick whichever sounds grammatically logical",
            "wrongNoteZh": "句尾箱 A-F 全是同构动词短语，脱离原文直接读句尾会被常识合理但原文相反的毒饵带偏。",
            "rightSentence": "Locate Stem 1 in the text first, paraphrase its predicate, and only then match the corresponding ending in the box.",
            "rightNoteZh": "先按题干硬锚点正序锁死原文原句，读懂谓语意思后再去选项箱对号入座，零幻觉干扰。",
        },
        "cognitiveInsightZh": "破局双律：① 五选二（Choose TWO letters, A–E）先用题干限定词锁死 1～2 个并列证据段，再用“反义互斥筛 + 已否决时态筛”双筛排雷；② 句首配句尾 100% 严格正序，坚持“先回文锁句首，后进箱配改写”。",
        "entryQuickCheck": make_quick_check(
            "ir10_s1_qc",
            "面对阅读 Matching Sentence Endings（句首配句尾，3 道题配 A–F 六个句尾），最高效且防陷阱的标准起手动作是？",
            "先拿第 1 题句首硬锚点回原文正序定位原句，读懂原句后半截逻辑再去 A–F 匹配同义句尾",
            [
                (
                    "先把第 1 题句首分别与 A–F 六个句尾逐一拼读，直接勾选语法最工整且最符合生活常识的一项",
                    "句尾箱绝大多数选项在语法上都能与任意句首无缝拼接，靠常识盲拼极易踏入无中生有陷阱。",
                    "tfng_overinference",
                ),
                (
                    "默认句首配句尾全部是全文乱序题，先从文章最后一段倒着往前通读寻找第 1 题的信息",
                    "Matching Sentence Endings 题干严格遵循原文先后正序，倒序盲扫只会白白浪费定位时间。",
                    "reading_anchor_miss",
                ),
                (
                    "先拿 A–F 六条句尾去全文逐一反搜原词，哪个句尾在文中出现的专名原词最多就优先配给第 1 题",
                    "句尾箱含大量冗余干扰项且高密度照抄专名原词的句尾常篡改因果极性，反向拿句尾扫全文耗时且易中招。",
                    "synonym_paraphrase",
                ),
            ],
            "句首配句尾题干严格正序，且干扰句尾全部满足语法兼容，唯有先锁原文证据句再核对同义谓语才能避开常识毒饵。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir10_sl1_pick_two_window",
                "branchTag": "pick_two_window",
                "badge": "阅读机制 1",
                "headlineZh": "五选二“并列区间锁”：90% 的 Pick TWO 集中于 1～2 个并列论述段",
                "explanationZh": "五选二题干常带明确对象与属性限定（如 two drawbacks of early kelp films / two reasons why Zurich adopted...）。回文锁死该主题段后，重点抓并列路标词（both... and / first... alongside / moreover / another obstacle）。",
                "formulaText": "题干双限定词锁靶段 -> 抓段内并列连接词切出双槽位 -> 跨段原词拼贴项直接出局",
                "contrastivePair": {
                    "wrongSentence": "题干问 Paragraph B 提到的两项维护难题 -> 跑去选 Paragraph D 里提到的造价优势原词项",
                    "wrongNoteZh": "脱离靶段边界乱抓眼熟词，把不同段落讨论的其它属性张冠李戴。",
                    "rightSentence": "Lock the target paragraph, then trace both parallel signal clauses inside that bounded section.",
                    "rightNoteZh": "用并列推进词切出同一主题下的两个平行分论点，一锤定音锁定双解。",
                },
                "microCheck": make_quick_check(
                    "ir10_s2_qc1",
                    "题干问 'Which TWO practical obstacles delayed the 2019 harbour tidal turbine trial?'，扫读定位后应重点紧盯哪类文本信号？",
                    "2019 港口试验所在段内串联两项阻碍的并列递进路标词",
                    [
                        (
                            "文章首段泛泛介绍十九世纪全球潮汐发电早期理论构想时的历史背景铺垫句",
                            "十九世纪早期历史背景脱离了 2019 harbour trial 这一硬时间与特定试验限定区间。",
                            "reading_anchor_miss",
                        ),
                        (
                            "文章末段展望 2035 年深海漂浮式风电组网愿景时出现的未来规划预测句",
                            "2035 年远期风电展望既非 2019 港口潮汐试验，也非阻碍试验推进的现实障碍。",
                            "reading_anchor_miss",
                        ),
                        (
                            "全文所有带褒义形容词（如 promising、innovative、profitable）的宣传优势句",
                            "题干问的是 practical obstacles（现实阻碍），褒义优势句与题干属性极性完全相反。",
                            "synonym_paraphrase",
                        ),
                    ],
                    "五选二的两项真解通常由段内并列或递进信号词串联在同一局部证据窗内，锁窗抓并列最快最稳。",
                ),
            },
            {
                "sliceId": "ir10_sl2_dual_sieve",
                "branchTag": "dual_sieve",
                "badge": "阅读机制 2",
                "headlineZh": "五选二“逻辑双筛”：反义互斥最多留一 + 提及但已否决项必踢",
                "explanationZh": "五个备选项 A–E 通常在原文全都有词被提及！破局靠两把筛子：① 若 A 与 D 表意直接相反，其中必有一假（至多进一）；② 凡带 initially proposed yet abandoned / proved unnecessary / restricted elsewhere 的“陪跑旧方案”一律淘汰。",
                "formulaText": "五个选项全被提及 ≠ 全对 -> 筛掉[已被推翻/未落地的旧提议] + 拆开[反义互斥对]",
                "contrastivePair": {
                    "wrongSentence": "原文: 'Adding copper salts was proposed, though toxicity rules ruled it out.' -> 看见 copper salts 立即勾选",
                    "wrongNoteZh": "只认名词不看谓语结局（ruled it out 已因毒性法规出局），踏入“提及但否决”高频坑。",
                    "rightSentence": "Eliminate 'copper salts' (ruled out) and test paired opposites -> keep only currently adopted measures.",
                    "rightNoteZh": "用时态和态度卡尺核验动作到底“成了没有”，把流产提议与反面陪衬干净剥离。",
                },
                "microCheck": make_quick_check(
                    "ir10_s2_qc2",
                    "原文写 'Early prototypes relied on heated air blowers, a costly feature later dropped in favour of passive roof vents and lime-coated trays.' 若问最终方案保留了哪两项特征，应如何排雷？",
                    "剔除标注 later dropped 的鼓风机，锁定保留的两项现行设计",
                    [
                        (
                            "优先勾选排在句首最显眼的 heated air blowers，因为它在段落第一行就出现了完整原词",
                            "heated air blowers 已被同位语 later dropped 明确宣告废弃，属于典型“提及但已淘汰”干扰项。",
                            "listening_distractor",
                        ),
                        (
                            "按设备名词在句中出场的先后顺序，直接截取排在最前面的鼓风机与被动屋顶通风口两项入袋",
                            "只按出场顺序点名词人头而不看同位语 later dropped in favour of 的废旧立新逻辑，必误选已淘汰方案。",
                            "slow_reflex",
                        ),
                        (
                            "把 costly 一词直接套到 passive roof vents 头上，判定被动屋顶通风口因造价昂贵而被弃用",
                            "a costly feature 是紧贴前文 heated air blowers 的同位语评价，并非修饰后文被动通风口。",
                            "subject_reversal",
                        ),
                    ],
                    "later dropped in favour of A and B 清晰完成了“废旧立新”切换：淘汰鼓风机，保留被动通风口与石灰托盘。",
                ),
            },
            {
                "sliceId": "ir10_sl3_sentence_endings",
                "branchTag": "sentence_endings",
                "badge": "阅读机制 3",
                "headlineZh": "句首配句尾正序铁律：锁主语顺藤摸瓜，严查主被动与因果极性",
                "explanationZh": "Sentence Endings 有两大黄金属性：① 题干 1→2→3 在原文中 100% 依次顺延出现；② 多余的 2～3 个干扰句尾全是“语法零瑕疵 + 偷换施受方向或正负结果”的伪装者。务必把题干句首与原文谓语先连成完整句意，再选同义句尾。",
                "formulaText": "按正序锁句首锚点 -> 提取原文后半句[动词极性+宾语] -> 拒绝语法顺口但反转主客体的伪句尾",
                "contrastivePair": {
                    "wrongSentence": "Stem: 'Storing damp grain in airtight silos...' -> 凭常识盲配 '...causes rapid fungal spoilage within days.'",
                    "wrongNoteZh": "没看原文写的是 CO2 缺氧环境抑制霉菌（suppresses mould），凭生活直觉选出完全相反的答案！",
                    "rightSentence": "Locate 'airtight silos', read 'starves mould spores of oxygen', and match the ending 'prevents fungal decay without chemical sprays'.",
                    "rightNoteZh": "严格服从原文缺氧抑菌证据链，把 starves... of oxygen 同义转写为 prevents fungal decay。",
                },
                "microCheck": make_quick_check(
                    "ir10_s2_qc3",
                    "在做一套 4 道题的句首配句尾时，第 1 题在 B 段第 2 句找到，第 3 题在 D 段首句找到，则第 2 题的原文证据必然位于哪里？",
                    "严格位于 B 段第 2 句之后至 D 段首句之间的夹层区间",
                    [
                        (
                            "大概率藏在文章最开头的 A 段导语里，必须立刻翻回第一段重新逐字精读",
                            "Matching Sentence Endings 题干严格按原文正序排列，第 2 题绝不会倒流回第 1 题之前的 A 段。",
                            "reading_anchor_miss",
                        ),
                        (
                            "大概率跳到了全文最末尾的 F 段结论句，应该直接略过 C 段去最后一段找",
                            "第 3 题已封住下界在 D 段首句，第 2 题不可能越过第 3 题跑到更靠后的 F 段。",
                            "reading_anchor_miss",
                        ),
                        (
                            "可能随机散落在全文任何角落，甚至需要把 A 段与 F 段两句不相干的话拼起来作答",
                            "句首配句尾每题均对应正序区间内的明确单处论述，不存在跨首尾段胡乱杂交。",
                            "tfng_overinference",
                        ),
                    ],
                    "利用正序夹逼原理（Sandwich Bounding），第 1 题与第 3 题直接为第 2 题划定了零返工的精确搜索夹层。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir10_we_basalt_tramway",
            "modality": "reading",
            "title": "苏黎世多孔玄武岩有轨电车路基：句首配句尾与已否决方案慢镜头拆解",
            "questionTypeLabel": "Matching Sentence Endings (Stem-First Lock)",
            "contextPassageOrTranscript": "Across older European tram networks, concrete track slabs seal city avenues beneath an impermeable grey shell. During intense summer cloudbursts, rainwater rushes straight off these sealed corridors into overloaded nineteenth-century municipal sewers. Since 2018, municipal transport engineers in Zurich and Ghent have replaced cracked concrete beds along suburban avenues with interlocking crushed basalt gravel planted with drought-tolerant moss mats. Continuous field monitoring over four winters revealed two simultaneous civic gains along the upgraded routes. First, the porous stone matrix absorbs sudden storm runoff within seconds and filters brake dust before water reaches urban soil. Second, its rough mineral cavities muffle steel wheel vibration by nearly six decibels compared with rigid concrete slabs. Municipal accountants initially proposed spraying polymer binders across the gravel to prevent stray stones shifting under braking trams. Trial tracks soon showed, however, that resin coatings sealed the surface voids and defeated drainage altogether. Consequently, maintenance crews decided to discard chemical sprays in favour of deeper kerb edging along the rails. Even so, transport planners restrict green basalt beds to avenues where cars and delivery lorries are excluded. Heavy rubber tyres quickly compact the planted moss layer and crush underlying drainage channels within a single wet autumn.",
            "questionStem": "Complete the sentence with the correct ending: Applying polymer resin binders to crushed basalt tram beds…",
            "options": [
                "A. reduced steel wheel noise by six decibels along suburban corridors.",
                "B. blocked the stone pores and ruined the track's rainwater absorption.",
                "C. protected planted moss mats from heavy delivery lorries in autumn.",
                "D. replaced deeper kerb edging across Zurich's older concrete avenues.",
            ],
            "answerSummaryZh": "正确选项 B：先拿句首硬锚点 polymer / resin binders 顺着正序定位到段中第四、五句，原文 'resin coatings sealed the surface voids and defeated drainage altogether' 完整同义对应 B（堵塞石材孔隙并毁掉雨水吸收功能）。",
            "steps": [
                {
                    "stepId": "ir10_we_st1",
                    "stepBadge": "第 1 步 · 捂住句尾箱，先拿句首锚点锁原文",
                    "instructionZh": "先不读 A–D 句尾，直接提取句首具象物质锚点 polymer / binders，在段落中部第四、五句锁定提议与实测转折句。",
                    "focusHighlights": [
                        {"text": "initially proposed spraying polymer binders across the gravel", "role": "object", "label": "句首锚点初现"},
                        {"text": "Trial tracks soon showed, however, that resin coatings sealed the surface voids", "role": "signal", "label": "实测转折真相"},
                    ],
                },
                {
                    "stepId": "ir10_we_st2",
                    "stepBadge": "第 2 步 · 剥除跨句张冠李戴与被淘汰反义句尾",
                    "instructionZh": "注意 A–D 四个句尾在语法上全都是过去时动词短语，拼在句首后面全都通顺！必须靠原文证据逐一验明正身。",
                    "focusHighlights": [
                        {"text": "muffle steel wheel vibration by nearly six decibels", "role": "modifier", "label": "属于未涂胶玄武岩本身"},
                        {"text": "discard chemical sprays in favour of deeper kerb edging", "role": "verb", "label": "喷胶被路缘石取代"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "张冠李戴拼贴", "reasonZh": "降噪 6 分贝是前句多孔玄武岩路基自身的优势，而非喷涂聚合物胶粘剂的功劳。"},
                        {"label": "选项 C", "trapTypeZh": "跨句常识臆造", "reasonZh": "末句货车碾压景天植物是禁行汽车的原因，与喷涂树脂胶粘剂毫无保护关系。"},
                        {"label": "选项 D", "trapTypeZh": "施受关系颠倒", "reasonZh": "原文是放弃化学喷胶改用更深路缘石（discard sprays in favour of deeper kerb edging），D 把淘汰方向彻底说反。"},
                    ],
                },
                {
                    "stepId": "ir10_we_st3",
                    "stepBadge": "第 3 步 · 谓语同义对位锁定唯一句尾",
                    "instructionZh": "核对实测结果后半句：sealed the surface voids ⇄ blocked the stone pores；defeated drainage altogether ⇄ ruined the track's rainwater absorption，锁定 B。",
                    "focusHighlights": [
                        {"text": "sealed the surface voids and defeated drainage altogether", "role": "verb", "label": "核心谓语同义源"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir10_we_st3_qc",
                        "若基于同一段落再出一道 Pick TWO：'Which TWO benefits of moss-planted basalt tram beds were confirmed over four winters?'，哪组并列证据能直接命中双解？",
                        "迅速吸收暴雨地表径流，同时显著降低车轮与钢轨的震动噪音",
                        [
                            (
                                "允许重型货运卡车在潮湿秋季全天候借道行驶，并用树脂涂层彻底免除路缘石施工",
                                "末句明确禁止货车驶入，且树脂涂层在试验后已被养护团队彻底废弃。",
                                "listening_distractor",
                            ),
                            (
                                "把十九世纪老旧地下排污管道扩容两倍，并在干热夏季向周边公寓免费输送饮用水",
                                "原文仅说减轻老下水道负担，从未提及扩建管道两倍或向居民楼供应饮用水。",
                                "tfng_overinference",
                            ),
                            (
                                "用光滑不透水混凝土板固定松散碎石，使电车紧急制动时不再产生任何横向位移",
                                "不透水混凝土板正是自 2018 年起被替换淘汰的旧路基，且固定碎石靠的是加深路缘石。",
                                "subject_reversal",
                            ),
                        ],
                        "锁死段中 'two simultaneous civic gains:' 冒号后的两个并列分句（absorbs... and... muffle...），两秒即可收割双解。",
                    ),
                    "takeawayRuleZh": "句首配句尾严禁先读选项拼语法；五选二紧盯 two gains / both... and 并列槽，遇到 initially proposed... however... discard 立即画叉。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir10_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pick_two_window",
                "errorTags": ["reading_anchor_miss", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Pick TWO 并列区间锁：海藻生物包装膜冷链实测双优势",
                    "passage": (
                        "Supermarket berry punnets wrapped in petrochemical film preserve fruit firmness yet linger in landfills for centuries. "
                        "In a 2022 cold-chain trial across Scottish soft-fruit farms, packaging chemists tested a translucent film pressed from farmed brown kelp fibres. "
                        "Warehouse audits highlighted two decisive commercial strengths during refrigerated transit: its breathable natural fibre mesh prevented condensation droplets from fogging the lid, "
                        "and used punnets dissolved harmlessly inside municipal food-waste composting tanks within four weeks. "
                        "Early laboratory batches had included beeswax coatings to boost tear resistance, though engineers removed the wax after discovering it slowed composting. "
                        "At present, kelp film remains slightly pricier per roll than conventional polypropylene."
                    ),
                    "prompt": "Choose TWO letters, A–E. Which TWO commercial advantages of the brown-kelp packaging film were confirmed during the 2022 Scottish cold-chain trial?",
                    "options": [
                        "It cost significantly less per roll than standard polypropylene film.",
                        "It stopped moisture droplets clouding the punnet cover inside chillers.",
                        "It relied on thick beeswax layers to double its tear strength.",
                        "It broke down cleanly in city organic-waste plants within a month.",
                        "It allowed soft berries to be stored at room temperature all summer.",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": (
                        "锁死第三句并列信号词 `two decisive commercial strengths`："
                        "① `prevented condensation droplets from fogging the lid` 对应第 2 项（防止冷凝水珠弄雾盒盖）；"
                        "② `dissolved harmlessly inside municipal food-waste digesters within four weeks` 对应第 4 项（四周即一个月内在市政餐厨厌氧罐无害降解）。"
                        "第 1 项与末句 `slightly pricier` 相反；第 3 项 `beeswax` 已被 `removed`（提及但淘汰陷阱）；第 5 项常温保存全文无据。"
                    ),
                },
            },
            {
                "drillId": "ir10_s3_d2",
                "tierLabel": "locate",
                "branchTag": "sentence_endings",
                "errorTags": ["reading_anchor_miss", "subject_reversal"],
                "drill": {
                    "kind": "matching",
                    "title": "句首配句尾正序三连锁：高山木构古籍库低氧防火系统",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Historic monastery libraries in the Swiss Alps house irreplaceable parchment manuscripts inside centuries-old pine chambers. "
                                "Installing conventional overhead water sprinklers poses an unacceptable conservation hazard, because drenching vellum pages warps calfskin irreparably within minutes and triggers toxic black mould."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "To eliminate water risk without sealing reading rooms off from scholars, conservation engineers fitted nitrogen-enrichment membranes that gently lower indoor oxygen from twenty-one percent to fifteen percent. "
                                "At that thin-air threshold—equivalent to walking at an altitude of two thousand seven hundred metres—open flames cannot ignite dry pine shelves, yet visiting historians can browse catalogues comfortably for hours. "
                                "However, staff working full shifts inside low-oxygen vaults must take midday breaks outdoors so they avoid mild altitude fatigue."
                            ),
                        },
                    ],
                    "items": [
                        "Fitting standard water-sprinkler pipes inside parchment archives",
                        "Lowering vault oxygen levels to fifteen percent with nitrogen membranes",
                        "Spending an entire working day inside the oxygen-reduced chambers",
                    ],
                    "options": [
                        "requires archive employees to schedule fresh-air intervals outside.",
                        "prevents dry timber shelving from catching fire while remaining safe for visitors.",
                        "seals rare manuscript rooms permanently off from visiting historians.",
                        "damages delicate animal-skin pages worse than dry storage conditions.",
                        "raises indoor air pressure above normal mountain levels during winter.",
                    ],
                    "answer": [3, 1, 0],
                    "explanation": (
                        "三道句首严格遵循 A 段→B 段前半→B 段末句正序："
                        "Q1 水喷淋定位 A 段末句 `drenching vellum pages warps calfskin irreparably`，配 `damages delicate animal-skin pages...`（索引 3）；"
                        "Q2 降至 15% 氧浓度定位 B 段第二句 `open flames cannot ignite dry pine shelves, yet visiting historians can browse... comfortably`，配 `prevents dry timber shelving from catching fire...`（索引 1）；"
                        "Q3 全班次久留定位 B 段末句 `staff working full shifts... must take midday breaks outdoors`，配 `requires archive employees to schedule fresh-air intervals outside.`（索引 0）。"
                    ),
                },
            },
            {
                "drillId": "ir10_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "dual_sieve",
                "errorTags": ["listening_distractor", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Pick TWO 逻辑双筛：剔除反义互斥项与已被推翻的旧假说",
                    "passage": (
                        "When marine archaeologists raised seventeenth-century oak hull timbers from cold Baltic mud in 2016, preventing cellular collapse during drying proved arduous. "
                        "Conservators debated soaking the planks in heavy mineral oil, yet chemical trials showed oil darkened the oak permanently and blocked future repairs, so the team abandoned oil baths altogether. "
                        "Instead, workshops adopted a two-stage stabilisation protocol: technicians first sprayed waterlogged beams with low-weight polyethylene glycol for eighteen months, "
                        "and subsequently freeze-dried smaller carved ornaments inside vacuum chambers to stop surface cracking. "
                        "Contrary to media rumours, oak recovered from brackish Baltic waters suffered minimal marine worm damage because winter salinity stayed too low for wood-boring molluscs."
                    ),
                    "prompt": "Choose TWO letters, A–E. Which TWO preservation procedures were actually used by the conservation workshops on the 2016 Baltic oak timbers?",
                    "options": [
                        "Submerging waterlogged hull planks in heavy mineral oil baths",
                        "Misting damp structural beams with polyethylene glycol over a year and a half",
                        "Exposing carved wooden ornaments to warm outdoor sunshine to speed evaporation",
                        "Using vacuum freeze-drying chambers to prevent fine carvings from splitting",
                        "Treating severe marine worm tunnels with high-salinity Baltic brine sprays",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": (
                        "运用逻辑双筛："
                        "第 1 项 `mineral oil baths` 在第二句明确写明 `abandoned oil baths altogether`（提及但已否决陷阱，剔除）；"
                        "第 3 项户外暴晒与第 4 项真空冷冻干燥处理雕花饰件构成工艺互斥，原文第四句证实采用 `freeze-dried smaller carved ornaments inside vacuum chambers to stop surface cracking`（选索引 3，剔除索引 2）；"
                        "第 5 项船蛆严重蛀蚀与末句 `minimal shipworm damage` 事实相反；"
                        "第三句 `sprayed... with low-weight polyethylene glycol for eighteen months` 对应索引 1（一年半喷淋聚乙二醇）。"
                    ),
                },
            },
            {
                "drillId": "ir10_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "pick_two_window",
                "errorTags": ["reading_anchor_miss", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "五选二靶段越界诊断：识别跨段同名异属性的诱捕项",
                    "passage": (
                        "Section 2 reports that municipal trials of electric cargo tricycles in Bristol identified two operational bottlenecks during December peak deliveries. "
                        "Replaceable battery packs lost nearly a quarter of their range below freezing, and narrow Victorian cycle kerbs forced riders to dismount at cobbled junctions.\n"
                        "Section 3 adds that fleet audits still confirmed major environmental gains. "
                        "Cargo tricycles slashed last-mile diesel emissions by sixty-four percent and halved parking fines across congested shopping streets."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir10_s3_d4_q1",
                            "A Pick-TWO prompt asks: 'Which TWO operational problems affected electric cargo tricycles during Bristol's December peak trials?' Why must an option stating 'They reduced parking fines by fifty percent on busy streets' be eliminated immediately?",
                            "It cites a Section 3 benefit rather than a winter problem from Section 2.",
                            [
                                (
                                    "It exaggerates the sixty-four percent reduction in parking fines reported in Section 3.",
                                    "64% 是柴油排放降幅而非罚单降幅（halved 恰好就是 50%），淘汰它的真正原因是答非所问（优势而非问题）。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "It refers to diesel delivery vans in London instead of electric tricycles in Bristol.",
                                    "后段主语依然是布里斯托尔的货运电动三轮车队，并未偷换城市或车型。",
                                    "subject_reversal",
                                ),
                                (
                                    "It describes an early prototype feature that municipal auditors abandoned before December.",
                                    "罚单减半是车队审计确认的真实正向成效，并非被放弃的早期原型方案。",
                                    "listening_distractor",
                                ),
                            ],
                            "题干严格限定 operational problems（运营痛点，锁死前段两项瓶颈）；后段罚单减半虽事实为真，但属性是优势（benefit），犯了越界答非所问之忌。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir10_s3_d5",
                "tierLabel": "transform",
                "branchTag": "sentence_endings",
                "errorTags": ["synonym_paraphrase", "tfng_overinference"],
                "drill": {
                    "kind": "matching",
                    "title": "句首配句尾抗常识盲拼：维多利亚时代伦敦气动邮筒管网",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "In 1863, the Pneumatic Dispatch Company laid cast-iron vacuum tubes beneath central London to propel wheeled mail capsules between railway terminals and the General Post Office. "
                                "Steam engines pumped air out ahead of each iron carriage, shooting three tonnes of correspondence beneath gridlocked horse-drawn traffic in under four minutes."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Encouraged by reliable freight runs, directors demonstrated passenger travel by inviting daring guests to lie flat inside cushioned mail wagons. "
                                "Far from winning public commuter contracts, the claustrophobic tunnel ride terrified Victorian investors, and persistent water seepage through lead pipe joints corroded leather air seals within a decade, forcing the company into liquidation in 1874."
                            ),
                        },
                    ],
                    "items": [
                        "Pumping air out in front of underground mail carriages in 1863",
                        "Demonstrating cramped human rides alongside leaking lead pipe joints",
                    ],
                    "options": [
                        "convinced London commuters to abandon horse-drawn street carriages.",
                        "moved heavy postal loads rapidly past congested surface streets.",
                        "frightened financial backers and hastened the firm's eventual collapse.",
                        "kept leather vacuum seals dry beneath railway terminals for a century.",
                    ],
                    "answer": [1, 2],
                    "explanation": (
                        "若不看原文凭常识盲拼，Q2 `Demonstrating... rides` 极易错配索引 0 `convinced London commuters...`！"
                        "回文核对：Q1 锁 A 段第二句 `shooting three tonnes of correspondence beneath gridlocked horse-drawn traffic in under four minutes`，配索引 1；"
                        "Q2 锁 B 段第二句 `Far from winning public commuter contracts... terrified Victorian investors... forcing the company into liquidation`，配索引 2！"
                    ),
                },
            },
            {
                "drillId": "ir10_s3_d6",
                "tierLabel": "discriminate",
                "branchTag": "dual_sieve",
                "errorTags": ["tfng_overinference", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "句首配句尾语法诱饵解剖：为什么语法全通却一分不得？",
                    "passage": (
                        "Shallow coral nurseries often bleach whenever late-summer lagoon temperatures spike by two degrees. "
                        "By contrast, deep-water reefs forty metres below the surface benefit from cool tidal upwellings that buffer thermal stress. "
                        "However, low light at that depth prevents fast-growing branching corals from colonising the seabed."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir10_s3_d6_q1",
                            "Stem: 'Cool tidal upwellings around forty-metre deep-water reefs…' Which ending accurately matches the passage rather than falling for a grammatically smooth trap?",
                            "shield deep reef habitats against sudden late-summer heat spikes.",
                            [
                                (
                                    "prevent fast-growing branching corals from colonising the seabed.",
                                    "语法虽完全通顺，但阻碍分枝珊瑚定殖的真正主语是后半句的 low light at that depth，而非冷水上涌。",
                                    "subject_reversal",
                                ),
                                (
                                    "trigger severe coral bleaching whenever lagoon water warms by two degrees.",
                                    "升温两度即白化是句首 Unlike 引出的浅水珊瑚礁特征，与深水礁受冷水缓冲的事实完全相反。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "supply extra sunlight so branching corals grow twice as fast as shallow reefs.",
                                    "原文明确指出四十米水深光照微弱（low light），提供额外阳光纯属反事实臆造。",
                                    "tfng_overinference",
                                ),
                            ],
                            "原文 'cool tidal upwellings that buffer thermal stress' 中 buffer thermal stress（缓冲热应激）精准同义改写为 shield deep reef habitats against sudden late-summer heat spikes。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir10_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "dual_sieve",
                "errorTags": ["listening_distractor", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Stage 4 迁移实战（一）：五选二并列锁窗与废弃提议双筛",
                    "passage": (
                        "To curb nocturnal bird collisions along Toronto's glass office waterfront, building managers evaluated several retrofit measures between 2020 and 2023. "
                        "Broadcasting hawk distress calls from rooftop speakers had been trialled a decade earlier, yet migratory warblers habituated to the recordings within days, leading wildlife boards to strike acoustic deterrents from municipal guidelines. "
                        "By contrast, the three-year audit verified two highly effective interventions: applying ceramic tiny-dot patterns spaced five centimetres apart across lower atrium panes, "
                        "and programming automated blinds to close whenever interior offices remained illuminated after ten o'clock at night. "
                        "Replacing existing tower facades with frosted opaque glass proved financially prohibitive for commercial landlords."
                    ),
                    "prompt": "Choose TWO letters, A–E. Which TWO bird-safety measures proved effective in the 2020–2023 Toronto waterfront audit?",
                    "options": [
                        "Playing recorded predator calls from high-rise rooftop loudspeakers",
                        "Adding closely spaced ceramic dots to lower-level glass atrium panels",
                        "Swapping entire office tower exteriors for frosted opaque glazing",
                        "Shutting motorised window shades automatically in late-lit offices",
                        "Switching off all street-level harbour navigation beacons before midnight",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": (
                        "锁死第三句 `verified two highly effective interventions:` 冒号后的双并列项："
                        "① `applying ceramic micro-dot patterns... across lower atrium panes` 对应索引 1；"
                        "② `programming automated blinds to close whenever interior offices remained illuminated after ten o'clock` 对应索引 3。"
                        "索引 0 鹰鸣喇叭已被 `strike... from municipal guidelines` 除名；索引 2 整体换磨砂玻璃因 `financially prohibitive` 未采用；索引 4 港口航标灯全文未提。"
                    ),
                },
            },
            {
                "drillId": "ir10_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "sentence_endings",
                "errorTags": ["reading_anchor_miss", "subject_reversal"],
                "drill": {
                    "kind": "matching",
                    "title": "Stage 4 迁移实战（二）：245 词三段正序句首配句尾闭环检验",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "For over a century, coffee roasters discarded silver chaff—the papery husk shed when green coffee beans expand inside hot roasting drums—as troublesome industrial waste. "
                                "Dumping tonnes of loose husks into municipal landfills created spontaneous smouldering hazards and wasted a fibre-rich agricultural by-product."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Materials scientists in Milan recently blended ground coffee husks with natural potato starch to mould rigid protective trays for fragile electronics. "
                                "Because roasted husks already undergo intense heat sterilisation inside the roaster, factory presses can form clean packaging moulds without energy-hungry chemical bleaching."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Independent drop-test laboratories confirmed that husk cushions absorb impact shocks almost as effectively as expanded polystyrene foam. "
                                "Nevertheless, unsealed starch-husk trays soften rapidly if stored inside damp shipping containers, meaning exporters must coat outer surfaces with a thin plant-resin barrier before ocean transit."
                            ),
                        },
                    ],
                    "items": [
                        "Disposing of loose coffee roasting husks in city landfills",
                        "Using pre-roasted bean husks to manufacture moulded electronics trays",
                        "Shipping uncoated starch-husk trays through humid sea routes",
                    ],
                    "options": [
                        "eliminates the need for high-energy chemical bleaching during pressing.",
                        "protects fragile appliances better than plant-resin ocean coatings.",
                        "posed fire risks while squandering usable plant fibre.",
                        "causes the protective packaging to lose structural stiffness.",
                        "prevents green coffee beans from expanding inside roasting drums.",
                    ],
                    "answer": [2, 0, 3],
                    "explanation": (
                        "严格正序锁三段："
                        "Q1 锁 A 段第二句 `created spontaneous smouldering hazards and wasted a fibre-rich agricultural by-product`，同义对应索引 2（引发阴燃火险且浪费植物纤维）；"
                        "Q2 锁 B 段第二句 `form clean packaging moulds without energy-hungry chemical bleaching`，同义对应索引 0（省去高耗能化学漂白工序）；"
                        "Q3 锁 C 段末句 `unsealed starch-husk trays soften rapidly if stored inside damp shipping containers`，同义对应索引 3（导致包装变软失去结构刚性）。"
                    ),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir10_1",
                "cardType": "rule",
                "ruleTitleZh": "五选二（Pick TWO）并列区间锁与逻辑双筛铁律",
                "coreFormula": "题干双限定锁1-2段 -> 抓并列词切双槽 -> 踢[initially... yet abandoned 已否决项] + 拆[反义互斥对]",
                "pitfallSummaryZh": "五个选项通常在原文全有词出现；切忌见原词就勾，必须查谓语动作最终“落地了还是被否了”，并严防跨段偷换属性（问痛点却选优势）。",
                "remediationRoute": {
                    "unitId": "IR10",
                    "atomId": "atom:ielts:reading_ir10",
                    "stageIndex": 2,
                    "sliceId": "ir10_sl2_dual_sieve",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR10&stage=2",
                    "labelZh": "回看 IR10 五选二并列区间锁与逻辑双筛切片",
                },
                "variants": [
                    make_variant(
                        "ir10_dep1_v1",
                        "做 Choose TWO letters, A–E 时，发现选项 B 与选项 E 对同一实验结果做出了完全相反的论断，此时最理性的判断是？",
                        "B 与 E 构成互斥对，两者之中至多只有一项可能正确，绝不可能同时入选双解",
                        [
                            (
                                "既然两个选项都紧扣核心实验名词，最保险的策略是直接把 B 和 E 一起打包勾选上",
                                "同一客观实证结论不可能同时为真又为假，把反义互斥对同时选上必丢至少一分。",
                                "tfng_overinference",
                            ),
                            (
                                "说明 B 和 E 全部是出题人故意捏造的假话，无需回原文核对即可将两项同时直接划掉",
                                "反义互斥对往往是一真一假，直接不查原文把两项全删极易误杀其中的真解。",
                                "slow_reflex",
                            ),
                            (
                                "忽略互斥逻辑，只数 B 和 E 哪一项包含更多大写专有名词原词就单独保留哪一项",
                                "专有名词原词多寡不是判真标准，回定位句核对谓语极性才能辨明互斥对谁真谁假。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "反义互斥对把五选二瞬间降维成“B/E 二选一（或全非）+ 其余三选一”，大幅压缩核验工作量。",
                    ),
                    make_variant(
                        "ir10_dep1_v2",
                        "原文写 'Engineers initially considered copper mesh filters, yet corrosion in salt spray forced a switch to ceramic plates and nylon screens.' 若问最终采用了哪两项材料，为何不能选 copper mesh？",
                        "它属于虽被提及但在后半句已明确宣告废弃的早期方案",
                        [
                            (
                                "因为 copper mesh 出现在句子前半截，而五选二铁律规定句首出现的名词永远是干扰项",
                                "真解完全可能出现在句首，淘汰铜网的依据是后半句 forced a switch 的废弃语义而非位置。",
                                "reading_anchor_miss",
                            ),
                            (
                                "因为 ceramic plates 与 nylon screens 属于口语非正式词汇，只有铜网才是学术书面术语",
                                "三种材料均为标准工程名词，语域高低与该方案在工程中是否落地毫无关联。",
                                "synonym_paraphrase",
                            ),
                            (
                                "因为原文根本没有提到任何关于铜网过滤器在盐雾环境中的测试表现或材料名称",
                                "原文首分句明确提到了 copper mesh filters 及其盐雾腐蚀缺陷，属于“提及但否决”而非未提及。",
                                "tfng_overinference",
                            ),
                        ],
                        "紧盯时态与取舍动词（initially considered / ruled out / forced a switch to...），把流产提议挡在答案门外。",
                    ),
                    make_variant(
                        "ir10_dep1_v3",
                        "题干问 'Which TWO financial risks of offshore kelp farms are noted in Paragraph C?'，选项 D 忠实概括了 Paragraph E 中的生态固碳优势，应如何处理？",
                        "立即排除：选项 D 虽符合原文第五段事实，但违背了题干“第三段 + 财务风险”双重边界",
                        [
                            (
                                "优先勾选选项 D，只要一句话在全文任何段落曾被证实为真就一定是五选二正确答案",
                                "五选二严守题干限定的段落区间与语义类别（financial risks），跨段答非所问必判错。",
                                "reading_anchor_miss",
                            ),
                            (
                                "将生态固碳优势自行脑补换算成未来的碳交易亏损，强行把选项 D 解释为一种财务风险",
                                "雅思阅读严禁脱离字面证据链做多步商业脑补，优势就是优势，不能强拗成风险。",
                                "tfng_overinference",
                            ),
                            (
                                "跳过 Paragraph C 完全不读，只把全文所有带数字百分比的句子凑在一起猜两个选项",
                                "放弃靶段锁窗而在全文盲抓数字，极易把产量数据或生态指标误当作财务风险。",
                                "slow_reflex",
                            ),
                        ],
                        "先核题干双锁（哪一段？问风险还是收益？），凡越出区间或属性反转的“真话干扰项”一律秒踢。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir10_2",
                "cardType": "rule",
                "ruleTitleZh": "句首配句尾（Sentence Endings）正序锁主语、禁盲拼语法铁律",
                "coreFormula": "题干1->2->3严格正序 | 先捂句尾箱拿句首回文锁原句 -> 读懂谓语极性 -> 进箱配同义句尾",
                "pitfallSummaryZh": "句尾箱 A–F 在语法词性上故意写成“百搭同构短语”，未定位原文前绝不可拿句首跟句尾硬拼通顺度或靠常识猜答案。",
                "remediationRoute": {
                    "unitId": "IR10",
                    "atomId": "atom:ielts:reading_ir10",
                    "stageIndex": 2,
                    "sliceId": "ir10_sl3_sentence_endings",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR10&stage=2",
                    "labelZh": "回看 IR10 句首配句尾正序双锁与慢镜头拆解",
                },
                "variants": [
                    make_variant(
                        "ir10_dep2_v1",
                        "为什么在 Matching Sentence Endings 题型中，“用语法单复数或词性排除一半句尾选项”的捷径往往彻底失效？",
                        "选项箱 A–G 均设计为同构短语，使每条句尾都能在语法上顺畅拼接",
                        [
                            (
                                "因为雅思阅读句首配句尾允许语法完全不通顺的残缺碎句作为最终标准正确答案",
                                "真题正确拼接后的完整句必定语法严谨，难点在于所有错误干扰句尾同样语法严谨。",
                                "synonym_paraphrase",
                            ),
                            (
                                "因为句尾选项箱全部照抄自另一篇毫不相干的文章，没有任何一个单词与本篇主题有关",
                                "干扰句尾恰恰大量借用本篇真实主题词，并暗中颠倒因果或施受关系来诱捕盲拼者。",
                                "listening_distractor",
                            ),
                            (
                                "因为句首题干在原文中是彻底随机打乱顺序的，无法通过上下文位置缩小查找范围",
                                "句首题干在原文中严格保持从前到后的正序排列，这正是该题型最核心的定位抓手。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "看穿“语法全兼容”的命题构造后，就会彻底戒掉考场盲拼常识的侥幸心理，老老实实先锁原文证据句。",
                    ),
                    make_variant(
                        "ir10_dep2_v2",
                        "原文写 'Far from accelerating snowmelt, thin layers of volcanic ash over five centimetres thick insulate glacier ice against midday radiation.' 若题干句首为 'Volcanic ash deposits exceeding five centimetres...'，应匹配哪条句尾？",
                        "shield underlying glacier surfaces from intense daytime solar heat.",
                        [
                            (
                                "speed up summer glacier melting by absorbing extra midday radiation.",
                                "完全无视句首准否定转折 Far from accelerating snowmelt（非但没有加速融雪），踏入极性反转坑。",
                                "absolute_modifier",
                            ),
                            (
                                "occur only on glaciers where summer midday radiation remains weak.",
                                "原文仅论述厚火山灰层对正午辐射的隔热保护效应，从未限定火山灰只落在弱辐射冰川。",
                                "tfng_overinference",
                            ),
                            (
                                "melt rapidly whenever ash thickness drops below five centimetres.",
                                "融化与被隔热的客体是冰川冰（glacier ice）而非火山灰本身，且篡改了句首超过五厘米的前提。",
                                "subject_reversal",
                            ),
                        ],
                        "Far from accelerating... 排除加速融雪假象，主句谓语 insulate glacier ice against midday radiation 同义转写为 shield... from intense daytime solar heat。",
                    ),
                    make_variant(
                        "ir10_dep2_v3",
                        "句首配句尾共 3 题，你已在 C 段末句精准锁定第 2 题答案，接下来定位第 3 题句首锚点时应从哪里开始扫读？",
                        "直接从 D 段第一句开始顺着往下扫读，无需再回头翻看 A～C 段已扫过的上文",
                        [
                            (
                                "立刻翻回文章第一段开头重新通读，防止第 3 题逆序藏在开篇导语段里",
                                "Sentence Endings 严格遵循文本先后正序，第 3 题绝不会倒退回 C 段末句之前的区间。",
                                "reading_anchor_miss",
                            ),
                            (
                                "不看 D 段及后续原文，只从剩下的句尾选项里挑一个字数最长、修饰词最严谨的直接填上",
                                "脱离原文靠选项长短猜题违背实证核对准则，长句尾极可能是拼贴了绝对词的干扰项。",
                                "slow_reflex",
                            ),
                            (
                                "只盯着刚才做第 2 题的 C 段末句反复重读五遍，试图在同一句话里硬凑出第 3 题答案",
                                "不同题号通常对应依次递进的不同证据句，死磕已解完的旧句只会浪费宝贵配速。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "正序题型最大的提速红利就是“指针单向推进不回头”：每解完一题，上文即刻封存。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# 2. IR11 — Parallel Reading (`multi_question_passage` >180w + `matching` + `mcq_single`)
# =============================================================================

IR11: Dict[str, Any] = {
    "unitId": "IR11",
    "atomId": "atom:ielts:reading_ir11",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 11,
    "code": "IR11",
    "titleZh": "平行阅读法（Parallel Reading）：同篇跨题型双轨锚点联动与一遍过章法",
    "subtitleZh": "终结“换一种题型重读一遍八百词长文”的时间破产：工作记忆同步挂载正序首锚与乱序雷达，单遍逐段双线清账",
    "estimatedMinutes": 24,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.11"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么单做 TFNG 或单做配对都很准，一遇到“段落大意 + 人名配对 + 判断题”三合一真题就超时 10 分钟？",
        "scenarioContextZh": "传统串行做法把 850 词文章当三篇读：做完 List of Headings 从头读一遍做 TFNG，再从头读第三遍找人名观点——光重复扫读同一段废话就烧掉 12 分钟！平行阅读的核心是在进入每一段前，同时拎着两类题的探针一次收割。",
        "contrastivePair": {
            "wrongSentence": "Read Paragraphs A-G for Headings -> return to A-G for TFNG Q6-Q10 -> return to A-G a third time for Researcher Q11-Q13",
            "wrongNoteZh": "三遍串行返工让眼球在已读段落上空转两千四百词，到第三篇必然时间崩盘。",
            "rightSentence": "Hold two ordered statement anchors alongside unordered researcher names simultaneously, clearing each paragraph in one sweep.",
            "rightNoteZh": "正序指针单向推进，乱序人名/段意顺手落袋，每读完一段就把该段彻底封存。",
        },
        "cognitiveInsightZh": "平行阅读“2+1 工作记忆槽”法则：进段前只装【正序题当前第 1 锚 + 备胎第 2 锚】（防 NG 跑穿全文）+【乱序题全员人名圈记 / 段落主旨顺手批注】，单段读完 5 秒清账推进指针！",
        "entryQuickCheck": make_quick_check(
            "ir11_s1_qc",
            "一篇文章后附有两套题：Q1–Q4 为 Paragraph Information Matching（哪段包含以下信息），Q5–Q9 为 TFNG 判断题。采用平行阅读法时，进入 Paragraph A 前最科学的预处理动作是？",
            "速圈 Q1–Q4 特征词备查，装入正序 Q5 与备胎 Q6 双锚开始读 A 段",
            [
                (
                    "试图把 Q1–Q4 与 Q5–Q9 共九道题的完整题干细节一次性全部记在脑中，再从头到尾通读全文",
                    "同时挂载九道长题干会直接击穿短时工作记忆上限，导致读正文时顾此失彼、被迫反复回看题干。",
                    "slow_reflex",
                ),
                (
                    "完全不管 Q5–Q9 判断题，先把 A 到 G 七个自然段从头到尾精读一遍只做完乱序的 Q1–Q4 再说",
                    "先通读全文做乱序题、再从头返工做正序题正是导致单篇耗时突破 28 分钟的串行老毛病。",
                    "slow_reflex",
                ),
                (
                    "默认 Q1–Q4 段落信息配对也是严格正序题，认定 Q1 必定在 A 段、Q2 必定在 B 段依次对号入座",
                    "Which paragraph contains the following information 是雅思阅读头号完全乱序题，绝不可按正序硬套。",
                    "reading_anchor_miss",
                ),
            ],
            "乱序特征词留印象作“段末核销清单”，正序题只挂当前 Q5+Q6 双锚点作“句级触发器”，既零返工又不爆内存。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir11_sl1_order_matrix",
                "branchTag": "order_matrix",
                "badge": "平行机制 1",
                "headlineZh": "审题 15 秒先判“正乱序基因”：正序做推进指针，乱序做段末顺手网",
                "explanationZh": "拿到整篇 13 道题，先用 15 秒给每个题组贴正乱序标签：【正序组】（TFNG/YNNG、单选 MCQ、句首配句尾、简答、局部连续填空）充当向前推进的主轴指针；【乱序组】（Which paragraph contains、List of Headings、跨段重复出现的人名观点配对）充当每段读完顺手勾选的副网。",
                "formulaText": "正序组(TFNG/单选/句尾/局部Summary) = 单向推进主指针 | 乱序组(段配/Headings/人名) = 逐段顺手清账网",
                "contrastivePair": {
                    "wrongSentence": "把乱序的 Paragraph Matching Q1 当主指针死找 -> 从 A 段一直翻到 F 段才找到，中间漏掉全部正序题",
                    "wrongNoteZh": "拿乱序题领航会让视线在全文来回乱跳，彻底破坏逐段推进节奏。",
                    "rightSentence": "Let the first ordered anchor, such as the 1988 sonar survey, guide your forward scan while sweeping the opening paragraph for headings.",
                    "rightNoteZh": "正序锚点稳步把阅读前沿从 A 段推向 G 段，每过一段顺带核销该段主旨与乱序细节。",
                },
                "microCheck": make_quick_check(
                    "ir11_s2_qc1",
                    "某篇阅读含三组题：① List of Headings（Q14–Q19）、② Researcher Matching 人名配对（Q20–Q23，人名在全文多段反复出现）、③ YNNG 观点判断（Q24–Q26）。哪一组应作为单向推进的“正序主轴指针”？",
                    "第 ③ 组 YNNG 观点判断（Q24–Q26）严格正序，应作为单向推进指针，同时每段顺手收割 ① 段意与 ② 人名",
                    [
                        (
                            "第 ① 组 List of Headings 选项箱里的罗马数字 i–ix 在原文中严格正序出现，应按 i 到 ix 顺序找段落",
                            "段落本身 A→F 虽有顺序，但罗马数字标题箱 i–ix 是彻底打乱且含多余干扰项的。",
                            "reading_anchor_miss",
                        ),
                        (
                            "第 ② 组跨段复现的人名观点题永远按题号在原文依次出现一次，做完 Q20 绝不用再看前文人名",
                            "当同一学者在多段反复发声时，人名观点配对呈明显乱序分布，必须见人名即核对全表。",
                            "reading_anchor_miss",
                        ),
                        (
                            "三组题全都是彻底乱序题，没有任何一组具备顺序规律，只能分三遍独立通读全文",
                            "YNNG 观点判断题 100% 遵循原文正序，配双锚推进即可一遍联动带出前两组乱序题。",
                            "slow_reflex",
                        ),
                    ],
                    "分清正乱序后，每读完一段：先拍板该段 Heading（清 ①），圈验段内出场学者言论（清 ②），同时推进正序 YNNG 指针（清 ③）。",
                ),
            },
            {
                "sliceId": "ir11_sl2_dual_anchor_buffer",
                "branchTag": "dual_anchor_buffer",
                "badge": "平行机制 2",
                "headlineZh": "工作记忆“当前锚 + 备胎锚”双保险：彻底封死 NOT GIVEN 跑穿全文惨案",
                "explanationZh": "正序题最怕当前挂着的 Q6 其实是 NOT GIVEN！如果脑子里只挂 Q6 一个锚点，你会一直读到最后一段都没见着它，白白错过 Q7～Q10。正确做法是永远同时挂 `[当前题 Qn + 下一题 Q(n+1)]`：一旦原文撞见了 `Q(n+1)` 的硬锚点而 `Qn` 仍未露面，立刻回头判 `Qn = NG`，并把指针滑向 `[Q(n+1) + Q(n+2)]`！",
                "formulaText": "正序缓冲槽 = [当前锚 Qn + 护栏备胎锚 Q(n+1)] -> 撞见 Q(n+1) 即封死 Qn 区间秒判 NG",
                "contrastivePair": {
                    "wrongSentence": "只记 Q6 锚点 'insurance premiums' -> 全文没提保费 -> 一口气读穿到末段才惊觉 Q7-Q10 全被跳过",
                    "wrongNoteZh": "单锚裸奔一旦撞上 NOT GIVEN 就会失去刹车护栏，造成灾难性的全文返工。",
                    "rightSentence": "Hold the active anchor ('insurance premiums') plus the next reserve anchor ('1997 frost sensor') so hitting '1997' instantly caps the earlier item as NOT GIVEN.",
                    "rightNoteZh": "备胎锚点 Q7 像路障一样精准拦住视线：B 段已进入 Q7 领地，Q6 必在更前区间未提及！",
                },
                "microCheck": make_quick_check(
                    "ir11_s2_qc2",
                    "你在 A 段第 2 句解出正序 Q1 后，脑中同时挂载 Q2（锚点：'municipal tax rebates'）与备胎 Q3（锚点：'titanium heat exchangers'）。读到 B 段第 3 句突然出现 'titanium heat exchangers'，而 A 段后半与 B 段前两句从未出现税收返还。此时标准动作是？",
                    "立判被跨过的 Q2 为 NOT GIVEN，当场解 Q3 并把备胎锚滑向 Q4",
                    [
                        (
                            "暂停解答眼前的 Q3，怀疑自己漏读了 C～F 段，先往后翻遍全文每个角落非要找出税收返还不可",
                            "正序铁律下 Q3 已在 B 段第 3 句封死下界，往 C～F 段盲翻不仅找不到 Q2，还会打乱平行节奏。",
                            "slow_reflex",
                        ),
                        (
                            "只要在 A～B 段夹层没见到税收返还，就一律直接判定 Q2 与原文事实尖锐矛盾而填 FALSE",
                            "夹层区间内完全未作任何陈述或比较属于信息缺失（NOT GIVEN），绝非与原文直接抵触的 FALSE。",
                            "tfng_overinference",
                        ),
                        (
                            "放弃已定位到的 B 段第 3 句 Q3 证据，重新回到 A 段第 1 句逐词默译中文三遍确认",
                            "Q1 与 Q3 已把夹层锁死在 A 段第 2 句之后至 B 段第 3 句之前，回 A 段首句重译纯属无效内耗。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "备胎锚点 Q3 就是 Q2 的天然止损护栏：撞见 Q3 即宣告 Q2 搜索窗口关闭，3 秒拍板 NG 丝滑接力。",
                ),
            },
            {
                "sliceId": "ir11_sl3_paragraph_sweep",
                "branchTag": "paragraph_sweep",
                "badge": "平行机制 3",
                "headlineZh": "单段 5 秒闭环清账（Paragraph Checkout）：读完一段清一段，绝不吃回头草",
                "explanationZh": "平行阅读不是“一目十行乱跳”，而是以自然段为最小作战单元：进段前扫一眼手中双轨探针 → 读段时抓首二句与转折句主干 + 圈出大写人名年份 → **段末停顿 5 秒做三连核销**（① 正序指针触发了吗？② 段内人名在配对表有账吗？③ 本段核心功能命中哪条段配/Heading？），清完账再进下一段！",
                "formulaText": "进段看双针 -> 段内抓[首句+However转折+专名圈] -> 段末5秒三连核销(正序+人名+段意) -> 封存本段",
                "contrastivePair": {
                    "wrongSentence": "读完 B 段看到 Dr Patel 发言觉得眼熟，但不去核对人名题，想着“等做完判断题第二遍再来找他”",
                    "wrongNoteZh": "当时刚读懂上下文却不顺手核销，十分钟后回来还得重新精读整段才能看懂他到底赞成什么！",
                    "rightSentence": "The instant Dr Patel's critique appears in the second paragraph, match his statement in the researcher list while the context is live.",
                    "rightNoteZh": "趁语义热乎当场把人名观点和正序题一并结清，把单段阅读的边际收益榨到 100%。",
                },
                "microCheck": make_quick_check(
                    "ir11_s2_qc3",
                    "在平行阅读中刚读完 Paragraph C，段内既包含转折主旨句，又出现了学者 Dr Evans 的一段反驳引语，还命中了正序单选 Q28。段末 5 秒闭环清账的正确做法是？",
                    "趁语境鲜活当场结清 Q28、Dr Evans 观点与 C 段主旨，随即封存本段",
                    [
                        (
                            "当下只做正序单选 Q28，故意把 Dr Evans 观点和 C 段主旨留到全文读完后再回来重读两遍 C 段",
                            "人为拆成三次重读同一段直接违背平行阅读单遍清账核心原则，白白损耗两倍阅读时间。",
                            "slow_reflex",
                        ),
                        (
                            "只顾盯着 Dr Evans 引语里的生僻修饰词查词根，把正序 Q28 指针和备胎 Q29 锚点彻底忘在脑后",
                            "局部恋战单个生词而丢掉双轨指针会导致后续段落正序链断裂。",
                            "reading_anchor_miss",
                        ),
                        (
                            "还没核对 Dr Evans 引语的转折后半句，看到引语前半句里有一个与选项相同的名词就草率连线",
                            "学者引语常采用“先让步引述旧说，后用 yet 亮明真立场”，不读完转折后半句必中铺垫陷阱。",
                            "listening_distractor",
                        ),
                    ],
                    "同一自然段的语义理解成本只需付一次，段末 5 秒把该段挂载的所有跨题型账单一次结清即是提速关键。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir11_we_seawater_greenhouse",
            "modality": "reading",
            "title": "干旱海岸太阳能海水温室：正序单选 + 乱序学者配对双轨一遍过慢镜头",
            "questionTypeLabel": "Parallel Reading (Ordered MCQ + Unordered Researcher Matching)",
            "contextPassageOrTranscript": "Along arid subtropical coastlines from Oman to northern Chile, over-pumping of shallow wells has drawn salty seawater into coastal aquifers and ruined centuries-old orchard soils. Conventional reverse-osmosis desalination plants can supply fresh irrigation water, yet small farming cooperatives rarely afford their heavy electricity demand and membrane replacement bills. In a 2017 pilot facility erected two kilometres inland from the Gulf of Oman, agricultural engineers tested a passive seawater greenhouse powered solely by rooftop solar panels. Prevailing daytime sea breezes pass first through porous cardboard pads soaked with cool pumped seawater. This simple evaporation wall chills and moistens the incoming desert air, allowing fragile tomato vines to thrive even when outside temperatures exceed forty degrees Celsius. At the rear of the structure, warm moisture-laden air crosses metal condensers cooled by deeper night-stored seawater, yielding pure distilled water for root drip lines. Reviewing three full harvests, hydrologist Dr Helen Clarke praised the greenhouse for cutting crop water demand by seventy percent compared with open fields. However, she noted that humid coastal fog occasionally halved fresh condensate output during January. Meanwhile, agricultural economist Dr Samuel Brooks argued that evaporating leftover mineral brine inside shallow outdoor pans to sell gourmet sea salt proved decisive in helping village cooperatives repay construction loans within four years.",
            "questionStem": "First Track (Ordered Question 1): Why do small coastal farming cooperatives struggle to use conventional reverse-osmosis desalination? | Second Track (Researcher Dr Brooks): What made the pilot greenhouse financially viable for villages?",
            "options": [
                "A. Question 1: Reverse-osmosis membranes corrode in January fog; Dr Brooks: Cutting crop water use by 70%.",
                "B. Question 1: Running power and filter maintenance cost too much; Dr Brooks: Selling culinary salt from leftover brine.",
                "C. Question 1: Rooftop solar panels overheat above forty degrees; Dr Brooks: Importing shallow aquifer water for tomatoes.",
                "D. Question 1: Sea breezes dry out fragile tomato vines; Dr Brooks: Subsidising diesel membrane pumps.",
            ],
            "answerSummaryZh": "正确组合 B：单遍推进中，第 2 句命中正序第 1 题（heavy electricity demand and membrane replacement bills ⇄ 电力与滤膜维护成本过高），指针推向后续题；读至段末顺手核销两位学者——Dr Helen Clarke 谈节水 70% 与一月雾天产水减半，Dr Samuel Brooks 谈卤水晒制食盐助四年内还清建造成本。",
            "steps": [
                {
                    "stepId": "ir11_we_st1",
                    "stepBadge": "第 1 步 · 进段前装填“2+1 双轨探针”",
                    "instructionZh": "不盲读正文：左轨装入正序 Q1 硬锚点 reverse-osmosis desalination（备胎 Q2：2017 pilot cardboard pads）；右轨扫一眼乱序学者名单（Dr Clarke / Dr Brooks），准备见大写人名即画圈。",
                    "focusHighlights": [
                        {"text": "Conventional reverse-osmosis desalination plants", "role": "subject", "label": "左轨正序 Q1 触发"},
                        {"text": "In a 2017 pilot facility", "role": "signal", "label": "左轨备胎 Q2 路标"},
                    ],
                },
                {
                    "stepId": "ir11_we_st2",
                    "stepBadge": "第 2 步 · 第 2 句当场结清正序 Q1 并顺推指针",
                    "instructionZh": "第 2 句 yet 后直接亮出合作社用不起反渗透淡化的原因：heavy electricity demand and membrane replacement bills，当场锁定 Q1 真解并把左轨指针滑向 2017 纸板蒸发垫。",
                    "focusHighlights": [
                        {"text": "rarely afford their heavy electricity demand and membrane replacement bills", "role": "verb", "label": "Q1 谓语同义源"},
                        {"text": "porous cardboard pads soaked with cool pumped seawater", "role": "object", "label": "顺推阅读中段机制"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "跨学者张冠李戴", "reasonZh": "一月浓雾致凝结水减半与节水 70% 全部是 Dr Clarke 的水文学评估，与反渗透痛点及 Dr Brooks 均错位。"},
                        {"label": "选项 C", "trapTypeZh": "原词拼贴反转", "reasonZh": "四十度高温与太阳能板属于新温室运行环境，并非传统反渗透工厂的阻碍。"},
                        {"label": "选项 D", "trapTypeZh": "因果极性颠倒", "reasonZh": "海风经湿纸板后是给番茄降温增湿使其茁壮生长（thrive），而非吹干藤蔓。"},
                    ],
                },
                {
                    "stepId": "ir11_we_st3",
                    "stepBadge": "第 3 步 · 段末双人名同屏切分，单遍零返工收官",
                    "instructionZh": "读到最后三句撞见大写人名圈记：先分清 Dr Helen Clarke（节水率 + 雾天波动），紧接着末句锁定 Dr Samuel Brooks 的经济账（晒卤水卖海盐四年还清贷款），一次通读双题全清！",
                    "focusHighlights": [
                        {"text": "hydrologist Dr Helen Clarke praised the greenhouse", "role": "subject", "label": "学者 1 边界"},
                        {"text": "agricultural economist Dr Samuel Brooks argued that evaporating leftover mineral brine", "role": "subject", "label": "学者 2 精准命中"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir11_we_st3_qc",
                        "若乱序人名配对题里还有一条选项 'warned that winter coastal mist can temporarily reduce freshwater yield'，在刚才单遍读到段末时应直接划归谁名下？",
                        "直接配给段末转折句中指出一月海雾减产的 Dr Helen Clarke",
                        [
                            (
                                "直接配给末句的经济学家 Dr Samuel Brooks，因为他专门核算了温室全年各季的贷款偿还周期",
                                "Dr Brooks 仅论述晒盐副产品收入加速还贷，冬季海雾导致淡水凝结量减半是水文学家 Clarke 指出的。",
                                "subject_reversal",
                            ),
                            (
                                "先不做任何标记，等把后面所有自然段全读完之后再从第一段重新逐行寻找 winter mist 原词",
                                "刚读完 she noted that humid coastal fog occasionally halved fresh condensate output 却不核销，平白制造二次返工。",
                                "slow_reflex",
                            ),
                            (
                                "判定该选项在全文无人提及，因为原文写的是 January humid coastal fog 而非 winter coastal mist",
                                "北半球阿曼湾一月（January）潮湿海雾（humid coastal fog）正是 winter coastal mist 的标准学术同义替换。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "注意学者发言句常含 praise A, However note B 双层态度，圈住人名时顺手把褒贬两层都看清，乱序配对秒清零返工。",
                    ),
                    "takeawayRuleZh": "正序锚点推着眼睛往前走，大写人名和段首转折顺手往篮里收——读完最后一句就是交卷时刻。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir11_s3_d1",
                "tierLabel": "locate",
                "branchTag": "order_matrix",
                "errorTags": ["reading_anchor_miss", "slow_reflex"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "进段前 15 秒双轨装填演练：识别正确的“2+1 工作记忆槽”配置",
                    "passage": (
                        "Passage 2 Task Preview. "
                        "Items 14 to 17 ask which section among the six labelled paragraphs contains specific engineering details. "
                        "Items 18 to 21 ask candidates to match each claim with Dr Ward, Dr Chen, or Professor Foster. "
                        "Items 22 to 26 are ordered TRUE, FALSE, or NOT GIVEN statements beginning with Bergen oak bridges in item 22 and the 2004 acoustic sensor audit in item 23."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir11_s3_d1_q1",
                            "Before reading the opening paragraph of this six-paragraph passage, which working-memory setup best executes Parallel Reading?",
                            "Skim items 14–17 cues, note the three scholar names, and hold item 22 plus reserve item 23 as forward anchors.",
                            [
                                (
                                    "Ignore items 18–26 completely and read all six paragraphs four separate times to hunt items 14, 15, 16, and 17 one by one.",
                                    "为四道乱序段落细节题分四遍通读全文是最典型的低效返工，会直接耗尽整篇 20 分钟预算。",
                                    "slow_reflex",
                                ),
                                (
                                    "Memorise all thirteen questions word for word so you never have to glance back at the right-hand question column.",
                                    "强背十三道题超出工作记忆极限，宽屏双栏或卷面对照只需挂当前双正序锚与乱序短词印象即可。",
                                    "slow_reflex",
                                ),
                                (
                                    "Hold only item 26 from the end of the statement list and scan backwards from the final paragraph to the opening lines.",
                                    "倒序单锚盲扫既破坏篇章递进理解，又无法保护中间题号的 NOT GIVEN 夹层边界。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "正序组只装 [第 22 题当前锚 + 第 23 题备胎锚] 领航，乱序组留特征词与三位学者姓氏雷达，单遍逐段三组同清。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir11_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "dual_anchor_buffer",
                "errorTags": ["reading_anchor_miss", "tfng_overinference"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "255 词双栏平行实战（一）：海底光纤电缆声学测鲸（正序 TFNG/单选 + 乱序学者联动）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Tracking endangered baleen whales across stormy subarctic shipping lanes has historically relied on towed hydrophone arrays or battery-powered seabed recorders. "
                                "Unfortunately, both monitoring tools leave wide seasonal blind spots along busy freight corridors where fast container vessels cross summer feeding grounds. "
                                "Research vessels rarely sail during violent winter gales, when collisions between surfacing whales and heavy cargo hulls peak. "
                                "Furthermore, autonomous seafloor pods cannot transmit live alerts to merchant ships until divers retrieve their memory cards months later."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Since 2021, geophysicists in Norway have repurposed spare glass strands inside existing telecommunications cables laid across the Arctic continental shelf. "
                                "Shore stations fire rapid laser pulses down an unused dark fibre every millisecond using a method called distributed acoustic sensing. "
                                "Sensitive optical receivers onshore then measure microscopic glass vibrations caused by low-frequency fin-whale songs up to eighty kilometres offshore. "
                                "Automated software converts those acoustic bearings into instant speed-reduction advisories for nearby bridge crews within seconds of each vocalisation."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Marine physicist Dr Henry Palmer notes that turning an existing telecom cable into thousands of virtual sensors costs a fraction of deploying dedicated naval buoys. "
                                "Continuous shore power also frees engineers from scheduling expensive offshore battery-replacement voyages every autumn. "
                                "Conversely, maritime policy analyst Dr Claire Bennett cautions that laser sensing loses precision beyond shallow coastal shelves. "
                                "Where deep abyssal trenches muffle cable contact with the seabed, detection range drops sharply, so satellite tagging must still complement fibre networks across open ocean basins."
                            ),
                        },
                    ],
                    "questions": [
                        {
                            "qId": "ir11_s3_d2_q1",
                            "qType": "tfng",
                            "qTypeLabel": "正序轨 · TFNG 判断",
                            "prompt": "Battery-operated seafloor recording pods are unable to send real-time whale warnings to passing cargo vessels while submerged.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 0,
                            "explanation": "A 段末句 `autonomous seafloor pods cannot transmit live alerts to merchant ships until divers retrieve them months later` 与题干 unable to send real-time whale warnings 完全吻合（TRUE），解完即把正序指针推向 B 段 2021 激光光纤。",
                        },
                        _make_passage_mcq(
                            "ir11_s3_d2_q2",
                            "正序轨 · 机制单选",
                            "How does distributed acoustic sensing detect fin-whale songs along Norwegian telecommunications cables?",
                            "Onshore lasers detect tiny glass-fibre vibrations triggered by underwater fin-whale calls.",
                            [
                                "Divers attach external battery microphones every eighty kilometres along active internet cables.",
                                "Submerged cables emit low-frequency sonar pings that bounce off whale pods during winter gales.",
                                "Dedicated naval buoys relay live hydrophone radio signals to shore stations via fibre hubs.",
                            ],
                            "正序指针推进至 B 段第二句：`firing rapid laser pulses... instruments onshore measure microscopic glass vibrations caused by low-frequency fin-whale songs`。",
                        ),
                        _make_passage_mcq(
                            "ir11_s3_d2_q3",
                            "乱序轨 · 学者观点配对",
                            "Which limitation of fibre-optic whale monitoring is highlighted by Dr Claire Bennett?",
                            "Its accuracy drops off beyond coastal shelves where deep ocean trenches weaken seabed contact.",
                            [
                                "Firing continuous laser pulses disrupts commercial internet traffic along Arctic telecom routes.",
                                "Converting spare telecom strands costs more than maintaining dedicated naval hydrophone buoys.",
                                "Low-frequency fin-whale calls cannot travel farther than eight kilometres through cold water.",
                            ],
                            "读至 C 段顺手圈出两位学者：Dr Palmer 谈低成本优势，Dr Claire Bennett（`cautions that laser sensing loses precision beyond shallow coastal shelves...`）指出深海海沟削弱海床贴合导致精度下降。",
                        ),
                    ],
                },
            },
            {
                "drillId": "ir11_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "paragraph_sweep",
                "errorTags": ["subject_reversal", "listening_distractor"],
                "drill": {
                    "kind": "matching",
                    "title": "235 词单遍逐段学者核销：威尼斯泻湖水下桤木桩千年不腐之谜",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Beneath Venice's marble palaces stand millions of slender alder and larch trunks driven upside down into lagoon silt during the fifteenth century. "
                                "Timber historian Dr Marco Bellini explains that medieval builders prized waterlogged alder even though its dry structural strength is modest. "
                                "Crucially, anoxic tidal mud starves wood-rotting fungi of oxygen from the moment piles are hammered below the waterline."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Materials chemist Professor Hannah Ward analysed cores drilled from Grand Canal bridge foundations in 2020 and discovered a second mineral process. "
                                "Calcium and magnesium dissolved in brackish tidal water gradually permeated wooden cell walls over centuries, petrifying soft timber into stone-like density."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Nevertheless, structural engineer Dr Lucas Grant warns that heavy wakes churned up by modern deep-hulled cruise vessels scour protective silt away from outer canal piles. "
                                "That erosion exposes ancient wood to oxygen-rich surface currents and marine wood-boring creatures for the first time in five hundred years."
                            ),
                        },
                    ],
                    "items": [
                        "Dr Marco Bellini",
                        "Professor Hannah Ward",
                        "Dr Lucas Grant",
                    ],
                    "options": [
                        "Mineral-rich lagoon water slowly hardens submerged wood fibres from within.",
                        "Airless mud environments prevent fungal decay in otherwise soft timber.",
                        "Medieval builders coated larch trunks with molten tar before driving piles.",
                        "Turbulence from heavy vessels strips away mud and exposes piles to decay.",
                        "Rising lagoon salinity has killed off all wood-boring organisms near Rialto.",
                    ],
                    "answer": [1, 0, 3],
                    "explanation": (
                        "单遍逐段段末 5 秒核销："
                        "A 段圈 Dr Marco Bellini（注意 `not for dry strength... but because anoxic estuarine mud starves wood-rotting fungi of oxygen`）➔ 配索引 1；"
                        "B 段圈 Professor Hannah Ward（矿物质渗入细胞壁使木材石化变硬 `petrifying soft timber`）➔ 配索引 0；"
                        "C 段圈 Dr Lucas Grant（现代大型船只尾流冲走护桩淤泥使其暴露于富氧水流与蛀木生物）➔ 配索引 3。"
                    ),
                },
            },
            {
                "drillId": "ir11_s3_d4",
                "tierLabel": "transform",
                "branchTag": "paragraph_sweep",
                "errorTags": ["tfng_overinference", "reading_anchor_miss"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "260 词双栏平行实战（二）：阿尔卑斯冰川反照率土工布（段意配对 + 双锚护栏判 NG）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Each May, ski-resort operators and hydroelectric authorities across the Swiss Alps unroll pale polypropylene blankets across vulnerable glacier tongues above two thousand five hundred metres. "
                                "Winter dust and dark rock debris normally darken bare glacier surfaces and accelerate summer melting under strong mountain sunshine. "
                                "By reflecting up to seventy percent of incoming solar radiation compared with dirty exposed ice, these four-millimetre textiles cut local seasonal ice loss by roughly half beneath covered strips. "
                                "Technicians stitch long fabric panels together across groomed snow slopes before warm June winds arrive."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Climate scientist Dr Matthew Keller calculated in 2021 that blanketing narrow cable-car landings and reservoir intake channels makes sound economic sense for local mountain parishes. "
                                "Targeted summer shading preserves high-value snow ramps and steady glacier runoff inflows through peak tourist months. "
                                "However, extending synthetic covers across entire Alpine ice fields would never prove viable at a regional scale. "
                                "Such massive deployments would cost billions of francs annually while shedding synthetic microplastic fibres into downstream mountain streams and drinking reservoirs."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "To eliminate synthetic fibre shedding, textile researchers in Zurich trialled biodegradable sheets spun from compressed wood pulp and hemp stalks during the 2023 melt season. "
                                "The plant-based fabric matched polypropylene's solar reflectivity throughout July and August across high-altitude test plots. "
                                "Violent autumn hailstorms, however, tore plain stitched seams along windy ridges, prompting engineers to weave tough flax edge straps into next summer's rolls."
                            ),
                        },
                    ],
                    "questions": [
                        _make_passage_mcq(
                            "ir11_s3_d4_q1",
                            "乱序轨 · 段落细节定位",
                            "Which paragraph explains both the financial barrier and the river-pollution risk of scaling glacier blankets across whole mountain ranges?",
                            "Paragraph B — massive annual cost plus microplastic shedding into streams",
                            [
                                "Paragraph A — seasonal May deployment by ski resorts and hydropower boards",
                                "Paragraph C — autumn hailstorm damage to unreinforced wood-pulp seams",
                                "Paragraph A and Paragraph C jointly — reflection rates of dirty summer ice",
                            ],
                            "读完 B 段顺手清账：`cost billions of francs annually while shedding microplastic fibres into mountain streams` 同时命中巨额资金门槛与河流微塑料污染风险。",
                            slot_index=1,
                        ),
                        {
                            "qId": "ir11_s3_d4_q2",
                            "qType": "tfng",
                            "qTypeLabel": "正序轨 · 备胎锚拦截判 NG",
                            "prompt": "Hydroelectric authorities pay a larger share of Swiss glacier-blanket budgets than alpine ski-resort operators.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 2,
                            "explanation": "【备胎锚拦截演练】A 段首句并列提及 `ski-resort operators and hydroelectric authorities`，而 B 段已进入 2021 Dr Keller 全冰原推广测算（备胎锚触发！），夹层从未比较两类机构谁出的预算比例更高，秒判 NOT GIVEN！",
                        },
                        {
                            "qId": "ir11_s3_d4_q3",
                            "qType": "tfng",
                            "qTypeLabel": "正序轨 · TFNG 判断",
                            "prompt": "In the 2023 trial, plant-based pulp blankets reflected noticeably less summer sunlight in July and August than synthetic polypropylene covers.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 1,
                            "explanation": "正序指针推进至 C 段第二句：`The plant-based fabric matched polypropylene's solar reflectivity throughout July and August`（七八月太阳反射率与聚丙烯持平），与题干 reflected noticeably less 直接矛盾（FALSE）。",
                        },
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir11_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "dual_anchor_buffer",
                "errorTags": ["reading_anchor_miss", "subject_reversal"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "Stage 4 迁移实战：265 词双栏三轨平行一遍过（正交胶合木高层抗震试验）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "For over a century, municipal fire and seismic codes restricted timber construction to low-rise suburban housing, leaving steel and reinforced concrete to dominate urban skylines. "
                                "Over the past fifteen years, however, kiln-dried cross-laminated timber has transformed structural engineering across Europe and North America. "
                                "Formed by gluing seasoned spruce boards in alternating perpendicular layers under intense hydraulic pressure, these solid panels rival precast concrete in structural stiffness. "
                                "Consequently, municipal regulators in Vienna and Vancouver have approved eighteen-storey wooden residential towers."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "During a landmark 2023 shake-table experiment in California, structural teams tested a full-scale ten-storey cross-laminated timber tower under simulated magnitude-seven earthquake tremors. "
                                "High-speed optical cameras tracked every millimetre of storey drift across repeated horizontal shock waves. "
                                "Because massive wood panels weigh roughly one-fifth as much as equivalent concrete slabs, lateral inertial forces dropped sharply throughout the frame. "
                                "Meanwhile, vertical steel tension rods threaded through rocking shear walls snapped the building upright after peak swaying without structural cracks or permanent tilt."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Fire-safety researcher Dr Eleanor Hughes points out that thick laminated spruce beams char slowly on the outside at a predictable rate during furnace trials. "
                                "That outer carbon crust insulates the load-bearing timber core beneath from high heat and prevents sudden structural collapse. "
                                "By contrast, acoustic consultant Dr Gareth Palmer notes that lightweight wooden floors transmit footstep vibration far more readily than dense concrete, forcing builders to add crushed-stone screed layers between apartments."
                            ),
                        },
                    ],
                    "questions": [
                        _make_passage_mcq(
                            "ir11_s4_d1_q1",
                            "乱序轨 · 段落功能主旨",
                            "What is the primary function of Paragraph B within the passage?",
                            "To report seismic test proof showing how light timber and tension rods survive major quakes",
                            [
                                "To explain why nineteenth-century municipal fire codes banned spruce housing in Vienna and Vancouver",
                                "To compare apartment soundproofing complaints across ten-storey concrete and timber residential blocks",
                                "To demonstrate how hydraulic factory presses alternate perpendicular spruce layers during kiln drying",
                            ],
                            "读完 B 段顺手清段意：2023 全尺寸十层振动台抗震实测 + 轻质减惯性与钢拉杆摇摆复位机制。",
                        ),
                        _make_passage_mcq(
                            "ir11_s4_d1_q2",
                            "正序轨 · 细节因果定位",
                            "In the 2023 California shake-table test, what returned the swaying ten-storey timber tower to its vertical position?",
                            "Vertical steel tension rods running inside the rocking wooden shear walls",
                            [
                                "Heavy reinforced concrete foundations weighing five times as much as upper floors",
                                "Hydraulic kiln presses bolted externally along the ground-floor apartment columns",
                                "Crushed-stone screed layers poured across each ceiling to dampen lateral tremors",
                            ],
                            "正序指针在 B 段末句触发：`vertical steel tension rods threaded through rocking shear walls snapped the building upright after peak swaying`。",
                        ),
                        _make_passage_mcq(
                            "ir11_s4_d1_q3",
                            "乱序轨 · 学者观点配对",
                            "Which engineering drawback of cross-laminated timber apartments is identified by Dr Gareth Palmer?",
                            "Light wooden floor slabs transmit footstep noise easily without added mineral weight.",
                            [
                                "Outer spruce layers ignite unpredictably and fail faster than steel beams during office fires.",
                                "Perpendicular glue joints weaken when transported to humid coastal cities such as Vancouver.",
                                "Vertical steel tension rods corrode inside rocking walls within fifteen years of construction.",
                            ],
                            "C 段双学者同屏切分：Dr Hughes 谈炭化保护层耐火优势，Dr Gareth Palmer 指出轻质木楼板易传脚步震动噪音，需铺碎石找平层增重隔音。",
                        ),
                    ],
                },
            }
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir11_1",
                "cardType": "rule",
                "ruleTitleZh": "平行阅读“正乱序分轨 + 2+1 工作记忆槽”铁律",
                "coreFormula": "正序主指针=[当前锚Qn + 备胎锚Q(n+1)] | 乱序副网=[段意首转折 + 学者大写名圈记] | 撞见Q(n+1)即封死Qn",
                "pitfallSummaryZh": "切忌分三遍串行重读全文，也切忌一次背下 13 道题导致工作记忆瘫痪；单锚裸奔不挂备胎锚 Q(n+1) 必被一道 NG 题拖穿全文。",
                "remediationRoute": {
                    "unitId": "IR11",
                    "atomId": "atom:ielts:reading_ir11",
                    "stageIndex": 2,
                    "sliceId": "ir11_sl2_dual_anchor_buffer",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR11&stage=2",
                    "labelZh": "回看 IR11 双轨缓冲槽与海水温室慢镜头",
                },
                "variants": [
                    make_variant(
                        "ir11_dep1_v1",
                        "平行阅读中，为什么要强制在工作记忆里同时挂载“当前正序题 Qn”与“下一道备胎题 Q(n+1)”两个硬锚点？",
                        "先撞见备胎锚即可封死前题下界秒判 NG，免于为未提及题读穿全文",
                        [
                            (
                                "因为雅思阅读正序题经常把相邻两道题的先后顺序故意颠倒，挂两道题才能应付逆序",
                                "标准正序题（TFNG/单选/句尾）几乎严格遵守顺序，挂备胎锚的核心目的是给 NOT GIVEN 设刹车护栏。",
                                "reading_anchor_miss",
                            ),
                            (
                                "因为只有同时凑齐两道题的关键词才能猜出本段 List of Headings 的正确罗马数字标题",
                                "Headings 取决于本段首二句与转折主旨，而非局部细节正序题锚点的简单相加。",
                                "tfng_overinference",
                            ),
                            (
                                "因为相邻两道正序判断题必然合并在同一句话里考察，不把两题绑在一起就无法拆清句子语法",
                                "相邻正序题通常分布在依次推进的不同句子甚至相邻段落中，挂备胎锚是为了界定前题搜索下界而非合句。",
                                "slow_reflex",
                            ),
                        ],
                        "备胎锚 Q(n+1) 是正序推进的物理刹车片：没有它，每一道 NOT GIVEN 都会变成吞噬五分钟的无底洞。",
                    ),
                    make_variant(
                        "ir11_dep1_v2",
                        "下列哪一组雅思阅读题型组合中，前者必须当“乱序段末清账网”、后者必须当“正序推进主指针”？",
                        "前者：段落细节信息配对；后者：句首配句尾正序配对题",
                        [
                            (
                                "前者：TRUE / FALSE / NOT GIVEN；后者：List of Headings 段落标题配对",
                                "完全颠倒：TFNG 是经典正序推进主指针，而 List of Headings 选项箱 i–ix 是乱序段末核销项。",
                                "reading_anchor_miss",
                            ),
                            (
                                "前者：四选一单选 Multiple Choice；后者：跨全篇多段反复出场的人名观点配对",
                                "完全颠倒：常规四选一单选严格正序，而多段复现的人名观点配对属于乱序核销题。",
                                "reading_anchor_miss",
                            ),
                            (
                                "前者：针对单一段落的局部填空；后者：Which paragraph contains 段落细节信息配对",
                                "完全颠倒：Which paragraph contains 是全卷最典型的乱序题，绝不可当正序推进指针。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "段落信息配对（彻底乱序）配句首配句尾（严格正序），正好构成“主指针推进 + 每段末顺手勾细节”的黄金双轨。",
                    ),
                    make_variant(
                        "ir11_dep1_v3",
                        "进段前扫视乱序人名配对（Q19–Q22，涉及四位学者）时，最省脑力且零遗漏的预处理方式是？",
                        "先记住四位学者的姓氏特征，读正文时凡撞见大写人名立刻画圈并当场比对 Q19–Q22 观点箱",
                        [
                            (
                                "在没读正文前先把 A–G 七个选项箱里的抽象英文长句背熟，却根本不看有哪些学者姓氏",
                                "学者姓氏是视觉最醒目的大写一级铁锚，不盯铁锚反去硬背七条改写长句完全本末倒置。",
                                "reading_anchor_miss",
                            ),
                            (
                                "第一遍读正文遇到学者发言一律跳过去不读，等所有正序题做完后再从头翻找四位学者",
                                "跳过正在眼前的学者引语日后再返工重读上下文，直接损失平行阅读一半的省时红利。",
                                "slow_reflex",
                            ),
                            (
                                "只要看到某学者引语前半句出现了选项里的原词就立刻选定，不读引语里的 however 转折后半句",
                                "学者常先引述他人旧观点再以 however/yet 驳斥，只看前半句必中“靶子观点”陷阱。",
                                "listening_distractor",
                            ),
                        ],
                        "大写人名在版面上天然凸出，边顺推正序题边“见名画圈、当段核销”，一遍即可把乱序人名题全部清空。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir11_2",
                "cardType": "rule",
                "ruleTitleZh": "单段 5 秒闭环清账（Paragraph Checkout）零回头纪律",
                "coreFormula": "读完每段停5秒 -> ①核销触发的正序锚并滑指针 -> ②清掉本段出场人名 -> ③拍板本段Heading/细节 -> 封存本段",
                "pitfallSummaryZh": "最忌讳“读懂了本段却拖延不落笔勾乱序题”；离开当前段超过 3 分钟后语境记忆消退，回头再选必被迫重读整段。",
                "remediationRoute": {
                    "unitId": "IR11",
                    "atomId": "atom:ielts:reading_ir11",
                    "stageIndex": 2,
                    "sliceId": "ir11_sl3_paragraph_sweep",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR11&stage=2",
                    "labelZh": "回看 IR11 单段闭环清账与平行阅读切片",
                },
                "variants": [
                    make_variant(
                        "ir11_dep2_v1",
                        "为什么 List of Headings 与 Paragraph Information Matching 必须在“刚读完该自然段的那 5 秒钟”立刻拍板核销？",
                        "此时该段主旨与细节记忆最鲜活，当场核销可避免遗忘后返工重读",
                        [
                            (
                                "因为雅思机考系统规定每读完一段落就会自动锁定屏幕，不允许考生再向上滚动查看前文",
                                "机考与纸笔全程允许自由回看全文，段末即清是为了节省宝贵时间而非系统锁定限制。",
                                "tfng_overinference",
                            ),
                            (
                                "因为每一段必定不多不少恰好对应一道 Heading 加一道段落细节题，绝不会出现无题空段",
                                "段落细节配对常有某些段落完全不出题、而另某一段连出两题的情况，需实证核对而非平均摊派。",
                                "absolute_modifier",
                            ),
                            (
                                "因为只需看每段最后三个单词就能选对所有 Heading，根本不需要理解段首与转折句",
                                "段末常为局部举例或补充细节，不看段首与段中转折主句极易误选局部例子毒饵。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "把短时语义记忆变现的黄金窗口只有刚读完该段的 5 秒钟——趁热结账，过段封存。",
                    ),
                    make_variant(
                        "ir11_dep2_v2",
                        "读完 Paragraph D 后，正序指针 Q8 在该段顺利解出并滑向 Q9，同时你确认 D 段未出现任何学者姓名，也未命中剩余两道乱序细节题。此时应如何推进？",
                        "确认 D 段轮空后不恋战，携新双锚 Q9、Q10 直接进入下一段",
                        [
                            (
                                "因担心漏选 D 段而将剩余细节题中含有相似话题背景词的一道勉强配给 D，避免出现轮空段落",
                                "七个自然段考四道段落信息题时必然有至少三个自然段完全轮空，受“每段必选”执念驱使勉强摊派必错。",
                                "tfng_overinference",
                            ),
                            (
                                "怀疑自己没读懂 D 段，停下来把 D 段每个从句反复精读四遍直到硬抠出一个学者观点为止",
                                "有没有大写人名一眼便知，在无题落点的过渡段反复恋战会严重拖垮全局配速。",
                                "slow_reflex",
                            ),
                            (
                                "丢下还没读的 E、F 两段不管，重头翻回 A 段第一句把前面四段再通读一遍确认",
                                "已清账封存的 A～D 段无需无故返工，剩余两道乱序题大概率就在尚未涉足的 E、F 段中。",
                                "slow_reflex",
                            ),
                        ],
                        "“某段只出正序题、乱序题轮空”在真题中极为常见；确认轮空后毫不恋战直奔下一段，才是成熟控盘手。",
                    ),
                    make_variant(
                        "ir11_dep2_v3",
                        "平行阅读遇到某段同时包含 'At first glance, open-plan studios appear collaborative. Yet badge-sensor audits proved face-to-face talk fell sharply.' 时，段末核销 Heading 与正序题应紧抓哪半句？",
                        "紧抓 Yet 转折后的实证审计主句核定段意 Heading，同时警惕拿前半句旧假说设坑的正序干扰项",
                        [
                            (
                                "优先采用段首第一句 At first glance 的直观印象选定 Heading，忽略第二句局部传感器数据",
                                "At first glance... Yet... 是标准“先立旧靶子、后亮真核心”结构，选首句必中欲扬先抑靶子坑。",
                                "listening_distractor",
                            ),
                            (
                                "把前半句“促进协作”和后半句“面对面交流骤降”折中平均，选一个“开放办公对交流毫无影响”的选项",
                                "实证数据直接推翻了表面假象，不能把被证伪的旧观念与真结论和稀泥折中。",
                                "tfng_overinference",
                            ),
                            (
                                "只盯着 badge-sensor 这个硬件器材词，选一个“现代企业如何研发制造新型胸牌传感器”的标题",
                                "胸牌传感器只是采集交流频率的测量工具，段落核心论题仍是开放式办公室的真实沟通效应。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "段内转折词 Yet / However 一箭双雕：既是 List of Headings 的定音锤，也是正序题排除前半句铺垫陷阱的分水岭。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# 3. IR12 — Passage 3 Abstract Academic Reading (Anaphora, Nominalisation, Hedging)
# =============================================================================

IR12: Dict[str, Any] = {
    "unitId": "IR12",
    "atomId": "atom:ielts:reading_ir12",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 12,
    "code": "IR12",
    "titleZh": "Passage 3 高阶抽象人文科研长文攻坚：指代链追踪、名词化剥壳与学者立场甄别",
    "subtitleZh": "击穿第三篇“每个单词都认识、连起来不知所云”的学术迷雾：顺藤回溯外壳指代词、把四重抽象名词拆回主谓宾，精准切分作者保留态度",
    "estimatedMinutes": 24,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.12"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Passage 3 没有多少生僻专名，定位到了句子却依然看不懂选项跟原文到底是不是一个意思？",
        "scenarioContextZh": "Passage 3（认知心理学、科学哲学、博物馆史学、语言学）难在三大“学术隐身术”：① 证据句主语写成 `This reservation` 或 `The latter assumption`（真正主语藏在上一句）；② 简单动作被打包成五词一串的名词化硬壳；③ 作者引述主流学派是为了用 `stops short of` 或 `hardly warrants` 委婉泼冷水！",
        "contrastivePair": {
            "wrongSentence": "定位句: 'Such optimism, however, rests on a flawed premise.' -> 只盯本句死猜 optimism 是什么，乱选一个带 flawed 的选项",
            "wrongNoteZh": "Such + 抽象外壳名词是空指针！不往前退一句绑定它指代的具体主张，本句等于没主语。",
            "rightSentence": "Step back one sentence to bind what 'Such optimism' refers to, unpack dense noun phrases into clear clauses, and verify author hedging.",
            "rightNoteZh": "先回溯绑定先行命题，再剥开抽象名词外壳核对施受方向与作者保留极性。",
        },
        "cognitiveInsightZh": "Passage 3 三把手术刀：① 见 `This / Such + 抽象词` 或 `the former / the latter` 必退一步绑先行句；② 见 `the A of B by C` 名词化硬壳立刻还原为 `C 动词化A 了 B`；③ 见 `ostensibly / stops short of / far from` 立即标出作者真实保留边界。",
        "entryQuickCheck": make_quick_check(
            "ir12_s1_qc",
            "在 Passage 3 中定位到核心句：'Yet this reluctance among museum curators has distorted public perceptions of medieval craft.' 要选出与该句匹配的四选一答案，第一步必须做什么？",
            "立即回看紧邻前句，查明馆长究竟不情愿做哪件事以绑定指代真身",
            [
                (
                    "仅在当前定位句内部推敲词汇，将 this reluctance 直接按博物馆常规语境理解为馆长不愿更新展陈设备",
                    "this reluctance 是典型的跨句回指外壳名词，不回退前句绑定具体先行事件而靠常规语境臆测必中干扰项。",
                    "tfng_overinference",
                ),
                (
                    "直接跳过本句往后翻两段，只去寻找包含 reluctance 和 perceptions 两个一模一样原词的选项",
                    "正确选项恰恰会把 this reluctance 展开改写为前句的具体动作内容，死找外壳原词注定脱靶。",
                    "reading_anchor_miss",
                ),
                (
                    "看见句首有转折词 Yet 就断定作者严厉谴责中世纪工匠手艺低劣、误导了现代博物馆观众",
                    "主谓宾剥离错误：扭曲公众认知的主语是“当代策展人的这种不情愿做法”，而非中世纪工匠。",
                    "subject_reversal",
                ),
            ],
            "Passage 3 的选择题几乎必把证据句里的 `this + 外壳名词` 替换成前句的具体事件，退一步绑指代是破题第一钥匙。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir12_sl1_anaphora_chain",
                "branchTag": "anaphora_chain",
                "badge": "高阶机制 1",
                "headlineZh": "跨句“外壳名词”指代链追踪（Shell-Noun Anaphora）：退半步把空指针填实",
                "explanationZh": "学术英语极爱用 `This paradox / Such scepticism / That omission / The former approach / The latter claim` 把前文整整一句话打包浓缩成两个词。命题人出题时，题干问后半句的结果，正确选项却直接写出前一句被打包的具体内容！",
                "formulaText": "证据句含 [This/Such/These + 抽象外壳词] 或 [former/latter] -> 强制回退 1-2 句提取具体主谓命题代入",
                "contrastivePair": {
                    "wrongSentence": "S1: 'A relies on self-reports, whereas B tracks eye movements.' S2: 'The latter avoids recall bias.' -> 错选 'Self-reports avoid recall bias'",
                    "wrongNoteZh": "没分清 the former（前者 A）与 the latter（后者 B），直接把核心结论安反到错误对象头上！",
                    "rightSentence": "Bind 'The latter' -> 'eye-movement tracking (B)' -> match 'Monitoring gaze patterns eliminates memory distortion.'",
                    "rightNoteZh": "精准将 the latter 代入眼动追踪，并完成 avoids recall bias ⇄ eliminates memory distortion 同义转换。",
                },
                "microCheck": make_quick_check(
                    "ir12_s2_qc1",
                    "原文：'Early linguists catalogued written royal decrees while ignoring spoken market dialects. This methodological blind spot left everyday grammar poorly documented.' 选项中哪项准确还原了导致日常语法记录匮乏的原因？",
                    "Focusing exclusively on formal court texts while neglecting ordinary spoken speech",
                    [
                        (
                            "Royal scribes deliberately burned records of market dialects to standardise court grammar",
                            "原文仅指出早期语言学家忽略了口头市井方言（ignoring），从未说皇室抄写员蓄意焚毁记录。",
                            "tfng_overinference",
                        ),
                        (
                            "Everyday market traders refused to speak dialects in front of early university linguists",
                            "施受方向颠倒：盲区在于学者自身的选材忽略，而非集市商贩拒绝开口说话。",
                            "subject_reversal",
                        ),
                        (
                            "Early linguists suffered from poor eyesight when reading faded medieval royal decrees",
                            "把学术比喻词 blind spot（方法论盲区）按字面曲解成了生理视力衰退。",
                            "synonym_paraphrase",
                        ),
                    ],
                    "将第二句主语 This methodological blind spot 回退一步代入首句 catalogued written royal decrees while ignoring spoken market dialects，即刻命中真解。",
                ),
            },
            {
                "sliceId": "ir12_sl2_nominalisation_unpack",
                "branchTag": "nominalisation_unpack",
                "badge": "高阶机制 2",
                "headlineZh": "高密度学术名词化“剥壳还原术”：把 `the A of B by C` 拆回“谁对谁做了什么”",
                "explanationZh": "Passage 3 常把简单动词拆成抽象名词串（如 `the premature dismissal of oral testimony by nineteenth-century archivists`），让人一眼分不清谁否定谁。碰到 `of / by / towards / over` 连接的三重抽象名词，立刻在脑中拆回主动短句：`19th-century archivists (C) prematurely dismissed (A) oral testimony (B)`！",
                "formulaText": "the [形容词 + 动作名词A] of [受事B] by [施事C]  ==>  还原主动句：[C] + [副词 + 动词A] + [B]",
                "contrastivePair": {
                    "wrongSentence": "原文: 'the subordination of craft intuition to mathematical proof by academy fellows' -> 错判为工匠直觉压倒了数学证明",
                    "wrongNoteZh": "被名词串绕晕了介词配价：subordination of X to Y 是“把 X 置于从属于 Y 的次要地位”，主次完全弄反！",
                    "rightSentence": "Unpack: 'Academy fellows ranked craft intuition below mathematical proof' -> clear actor and hierarchy!",
                    "rightNoteZh": "一拆回“院士们把工匠直觉排在数学证明之下”，选项无论怎么换主动被动都骗不到你。",
                },
                "microCheck": make_quick_check(
                    "ir12_s2_qc2",
                    "将学术高密度名词短语 'the uncritical adoption of corporate productivity metrics by public hospital boards' 剥壳还原为主谓宾短句，哪项完全等价？",
                    "Public hospital boards adopted business efficiency metrics without questioning their suitability.",
                    [
                        (
                            "Corporate executives harshly criticised public hospital boards for measuring staff productivity.",
                            "把 uncritical（不加批判审视地盲目照搬）误读成动词 criticise，且颠倒了医院董事会与企业的主客体。",
                            "subject_reversal",
                        ),
                        (
                            "Business corporations adopted public hospital medical standards to boost factory output.",
                            "完全弄反了 of 与 by 的施受角色：是公立医院董事会照搬企业指标，而非企业采用医院标准。",
                            "subject_reversal",
                        ),
                        (
                            "Public hospital boards rejected all corporate efficiency targets after a critical independent audit.",
                            "adoption（采纳沿用）被反义篡改成了 rejected（拒绝），语义极性截然相反。",
                            "synonym_paraphrase",
                        ),
                    ],
                    "by 后是动作发出者（公立医院董事会），adoption 还原为动词 accepted，of 后是受事宾语（企业效率指标），uncritical 还原为不加审视照单全收。",
                ),
            },
            {
                "sliceId": "ir12_sl3_scholarly_hedging",
                "branchTag": "scholarly_hedging",
                "badge": "高阶机制 3",
                "headlineZh": "学者立场分层与微弱保留词（Hedging）：在 YNNG 中切清“引述靶子”与“作者微词”",
                "explanationZh": "Passage 3 考 `YES / NO / NOT GIVEN`（作者观点判断）时极少出现粗暴的 `wrong / impossible`。作者表达否定或保留靠高级软钉子：`ostensibly`（表面看似，实则不然）、`hardly warrants`（几乎不足以支撑）、`far from conclusive`（远未定论）、`stops short of endorsing`（并未走远到赞同的地步，即不赞同全面推广！）。",
                "formulaText": "Commonly assumed / Advocates claim = 他人靶子 | Yet / ostensibly / hardly / stops short of = 作者真立场",
                "contrastivePair": {
                    "wrongSentence": "原文: 'Dr Ross stops short of calling the archive a forgery, yet questions its dating.' -> 题干 'Ross believes the archive is a complete fake' 错选 YES",
                    "wrongNoteZh": "没看懂 stops short of doing（止步于、并未断言其为伪造），把谨慎质疑年代夸大成了认定彻底造假！",
                    "rightSentence": "Recognise 'stops short of calling it a forgery' = Ross explicitly refrains from labelling it a total fake -> NO!",
                    "rightNoteZh": "精准捕捉学术分寸词 stops short of：怀疑断代有误，但明确拒绝扣上“伪造品”帽子，直接抵触题干。",
                },
                "microCheck": make_quick_check(
                    "ir12_s2_qc3",
                    "Passage 3 作者写道：'Ostensibly objective credit-scoring algorithms often encode historical neighbourhood biases under a veneer of mathematical neutrality.' 若 YNNG 题干为 'The writer accepts that automated credit-scoring systems operate free from historical bias.'，应判为？",
                    "NO — ostensibly 与 under a veneer of 明确揭露所谓客观中立只是表面伪装，实则暗藏历史偏见",
                    [
                        (
                            "YES — 句首第一个副词就明确写着 objective 与 mathematical neutrality，说明作者认可其数学中立性",
                            "严重忽略句首反讽保留副词 Ostensibly（表面上声称）及 veneer（虚饰外皮），把被批驳的表象当真立场。",
                            "synonym_paraphrase",
                        ),
                        (
                            "NOT GIVEN — 作者只客观描述了算法与社区数据，全文从未流露任何关于系统是否公正的个人判断",
                            "encode... biases under a veneer of neutrality 带有极鲜明的批判定性，作者否定态度铁证如山。",
                            "tfng_overinference",
                        ),
                        (
                            "YES — 只要作者使用了 often 而非 always，就代表作者整体上赞同该系统已经彻底消除了历史偏见",
                            "频率副词 often encode biases 是在指出偏见频繁发生，与题干 operate free from bias 直接冲突。",
                            "absolute_modifier",
                        ),
                    ],
                    "ostensibly（表面看似）与 veneer（粉饰外皮）是 Passage 3 作者戳穿假象的标志性手术刀，与 free from bias 正面冲突，必选 NO。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir12_we_artisan_historiography",
            "modality": "reading",
            "title": "科学仪器史中的“隐形工匠”悖论：指代回溯、名词化剥壳与作者分寸慢镜头",
            "questionTypeLabel": "Passage 3 Academic Stance & Reference MCQ",
            "contextPassageOrTranscript": "Standard histories of the seventeenth-century Scientific Revolution long portrayed breakthrough instruments, from air pumps to pendulum clocks, as effortless physical extensions of abstract theorems drafted by solitary natural philosophers. Central to that comforting narrative was the systematic omission of salaried glass-grinders, brass-turners, and foundry apprentices from published royal academy memoirs. Because aristocratic fellows authored the surviving Latin treatises while guild artisans left behind few personal notebooks, later archivists routinely mistook an imbalance in surviving paperwork for a hierarchy of intellectual invention. Over the past decade, material-culture reconstructions at Oxford and Leiden have dismantled this documentary illusion through practical workshop trials. When historians attempted to replicate early vacuum chambers using solely the schematic diagrams printed in famous treatises, brass joints leaked persistently under pressure. Air-tight seals failed repeatedly until master metalworkers improvised leather-collar tolerances and oil-soaked packing methods nowhere recorded on paper. Such hands-on troubleshooting demonstrates that tacit workshop judgement actively shaped what seventeenth-century experiments could measure, rather than passively executing finished mathematical blueprints. Even so, revisionist historians stop short of dismissing theoretical treatises as mere post-hoc propaganda. Instead, they urge scholars to view early laboratories as collaborative ecosystems where abstract mathematics and artisanal skill continually recalibrated one another across successive prototypes.",
            "questionStem": "What does the writer mean by 'this documentary illusion' in the fourth sentence of the passage?",
            "options": [
                "A. The false belief that seventeenth-century Latin treatises contained deliberate mathematical fabrications.",
                "B. The mistaken assumption that philosophers invented key advances alone simply because written records omitted artisans.",
                "C. The claim by revisionist historians that workshop apprentices secretly wrote royal academy memoirs.",
                "D. The illusion created when leaking brass vacuum joints distorted air-pressure measurements at Oxford.",
            ],
            "answerSummaryZh": "正确选项 B：将第四句 'this documentary illusion' 往回退一句绑定先行命题 'mistook an imbalance in surviving paperwork for a hierarchy of intellectual invention'，并结合第二句名词化剥壳（皇家学会回忆录系统性抹去了受薪工匠），精准对应 B。",
            "steps": [
                {
                    "stepId": "ir12_we_st1",
                    "stepBadge": "第 1 步 · 退一步锁定外壳名词 'this documentary illusion' 的先行句",
                    "instructionZh": "第四句单独看只有“拆穿了这种文献幻觉”，必须立即回退到紧邻的第三句与第二句，查明“文献记录为什么会制造幻觉”。",
                    "focusHighlights": [
                        {"text": "dismantled this documentary illusion", "role": "object", "label": "题干外壳指代锚"},
                        {"text": "mistook an imbalance in surviving paperwork for a hierarchy of intellectual invention", "role": "verb", "label": "前句先行命题核心"},
                    ],
                },
                {
                    "stepId": "ir12_we_st2",
                    "stepBadge": "第 2 步 · 剥开前文双重名词化硬壳，排除偷换分寸干扰项",
                    "instructionZh": "把第二句 the systematic omission of salaried glass-grinders... from published royal academy memoirs 拆回主动语义：出版文献把工匠漏掉了，后世档案学者误以为只有留字的哲学家才有智力创造；同时核对末句 stop short of 排除极端化干扰项。",
                    "focusHighlights": [
                        {"text": "the systematic omission of salaried glass-grinders, brass-turners, and foundry apprentices", "role": "object", "label": "名词化剥壳源"},
                        {"text": "stop short of dismissing theoretical treatises as mere post-hoc propaganda", "role": "modifier", "label": "作者/新史学派分寸护栏"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "突破学术分寸词", "reasonZh": "末句明确说 stop short of dismissing... as propaganda（并未把理论著作贬为虚假造假），A 捏造蓄意数学造假。"},
                        {"label": "选项 C", "trapTypeZh": "施受角色荒谬反转", "reasonZh": "第三句明确写明 aristocratic fellows authored the surviving Latin treatises，工匠是没留笔记本而非秘密代笔。"},
                        {"label": "选项 D", "trapTypeZh": "向后错绑实验细节", "reasonZh": "this 永远回指上文文献偏见，第五句牛津复刻铜接缝漏气是用来拆穿幻觉的实验证据，而非幻觉本身。"},
                    ],
                },
                {
                    "stepId": "ir12_we_st3",
                    "stepBadge": "第 3 步 · 跨句指代 + 同义重构闭环验真",
                    "instructionZh": "核对第三句：an imbalance in surviving paperwork ⇄ written records omitted artisans；mistook... for a hierarchy of intellectual invention ⇄ mistaken assumption that philosophers invented key advances alone，锁定 B。",
                    "focusHighlights": [
                        {"text": "Because aristocratic fellows authored the surviving Latin treatises while guild artisans left behind few personal notebooks", "role": "signal", "label": "文献失衡根源"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir12_we_st3_qc",
                        "根据末句 'revisionist historians stop short of dismissing theoretical treatises as mere post-hoc propaganda'，修正派史学家对十七世纪理论专著的真实态度是？",
                        "拒绝走极端全盘否定理论专著的价值，主张将其与工匠隐性技艺视为双向校准的协作关系",
                        [
                            (
                                "彻底揭露早期拉丁文理论专著全都是哲学家在实验失败后编造的事后政治宣传品",
                                "stop short of doing 的核心含义正是“止步于、并未做出该极端论断”，选此项把正反极性彻底读反。",
                                "synonym_paraphrase",
                            ),
                            (
                                "认为只要照着著名专著里的印刷示意图施工，无需金属工匠调整就能造出不漏气的真空室",
                                "这与第五句牛津和莱顿复刻实验“仅靠图纸铜接缝持续漏气”的实证结论正面冲突。",
                                "reading_anchor_miss",
                            ),
                            (
                                "呼吁现代大学历史系停止研究一切拉丁文文献，今后只做金属车床和皮革密封圈手工复刻",
                                "末句 collaborative ecosystems 强调抽象数学与工匠技艺相互校准，而非废弃文献研究。",
                                "absolute_modifier",
                            ),
                        ],
                        "Passage 3 压轴句最爱考 `stop short of X; instead, they urge Y`：既不退回旧偏见，也不冲向全盘否定 X 的另一极端。",
                    ),
                    "takeawayRuleZh": "遇到 This + 抽象词先向上退一句找真身，遇到 stop short of 记住它是“踩刹车不走极端”的精准否定信号。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir12_s3_d1",
                "tierLabel": "locate",
                "branchTag": "anaphora_chain",
                "errorTags": ["reading_anchor_miss", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "跨句双指代回溯：破解 'the former mechanism' 与 'Such misplaced confidence'",
                    "passage": (
                        "Behavioural economists distinguish between mandatory fee disclosure and simplified default enrolment when designing retirement savings schemes. "
                        "While the former mechanism floods employees with forty-page cost tables on the assumption that raw transparency breeds wise choices, the latter quietly places newcomers into balanced funds unless they opt out. "
                        "Field audits across twelve British engineering firms revealed that fuller fee booklets actually paralysed hesitant savers. "
                        "Such misplaced confidence in exhaustive data ignores how cognitive overload drives busy workers to postpone decisions indefinitely."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir12_s3_d1_q1",
                            "In the final sentence, what does 'Such misplaced confidence in exhaustive data' refer back to?",
                            "Mandatory disclosure's assumption that handing staff long fee tables yields wise pension choices.",
                            [
                                (
                                    "The expectation that simplified default enrolment forces reluctant newcomers to stay in balanced funds.",
                                    "错把 the former（强制披露四十页费用表）与 the latter（默认自动参保）绑混，详尽数据指前者而非默认参保。",
                                    "subject_reversal",
                                ),
                                (
                                    "The confidence of twelve British engineering firms that workers would never read pension booklets.",
                                    "先行假设是政策设计者以为“原始透明能催生明智选择”，而非英国工程公司确信员工不读书册。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "The statistical reliability of twelve-firm field audits conducted by behavioural economists.",
                                    "作者完全认同十二家企业的实地审计结论，批评的靶子是第二句中盲目迷信海量表格披露的旧假设。",
                                    "subject_reversal",
                                ),
                            ],
                            "回退两步建立指代链：exhaustive data 对应 forty-page cost tables -> the former mechanism -> mandatory fee disclosure 假设海量透明信息能带来明智决策。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir12_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "scholarly_hedging",
                "errorTags": ["synonym_paraphrase", "tfng_overinference"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Advocates of neural machine translation frequently celebrate its capacity to render legal contracts across dozens of languages in seconds. "
                        "Yet this enthusiasm overlooks how statistical models flatten culturally specific idioms into bland dominant-language equivalents, quietly erasing minority conceptual distinctions under a smooth grammatical surface."
                    ),
                    "evidencePhrase": "quietly erasing minority conceptual distinctions under a smooth grammatical surface",
                    "statement": "The writer believes rapid automated translation can obscure subtle cultural meanings despite producing fluent sentences.",
                    "answer": "YES",
                    "step1Hint": "跳过首句 Advocates 引述的他方赞美靶子，在第二句 Yet 转折后定位作者对机器翻译消抹少数文化概念差异的批判短语。",
                    "explanation": (
                        "首句 Advocates... celebrate 是欲扬先抑的铺垫靶子，第二句 `Yet this enthusiasm overlooks...` 亮出作者真立场："
                        "`quietly erasing minority conceptual distinctions` 对位 `obscure subtle cultural meanings`，"
                        "`under a smooth grammatical surface` 对位 `despite producing fluent sentences`，观点完全契合（YES）。"
                    ),
                },
            },
            {
                "drillId": "ir12_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "nominalisation_unpack",
                "errorTags": ["subject_reversal", "absolute_modifier"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Medical journal editors increasingly warn against the routine conflation of minor statistical significance with meaningful patient recovery in large pharmaceutical trials. "
                        "When sample sizes exceed twenty thousand volunteers, a drug that shortens seasonal migraine duration by twelve minutes can pass mathematical thresholds while offering negligible relief in daily clinical practice."
                    ),
                    "evidencePhrase": "a drug that shortens seasonal migraine duration by twelve minutes can pass mathematical thresholds while offering negligible relief",
                    "statement": "Passing statistical thresholds in a massive clinical trial guarantees that a treatment delivers worthwhile practical benefits to patients.",
                    "answer": "NO",
                    "step1Hint": "剥开首句 conflation of A with B（把统计显著性与患者实质康复混为一谈）名词外壳，并在次句定位大样本下“过数学门槛却无实际疗效”的实证句。",
                    "explanation": (
                        "首句 `warn against the routine conflation of...` 已警示不可将统计显著与临床价值混为一谈；"
                        "次句更明证两万人大样本下缩短 12 分钟偏头痛即可 `pass mathematical thresholds while offering negligible relief in daily clinical practice`（临床实际缓解微乎其微），"
                        "直接驳斥题干 `guarantees... worthwhile practical benefits`（NO）。"
                    ),
                },
            },
            {
                "drillId": "ir12_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "anaphora_chain",
                "errorTags": ["tfng_overinference", "reading_anchor_miss"],
                "drill": {
                    "kind": "tfng_guided",
                    "mode": "YNNG",
                    "passageSnippet": (
                        "Listeners raised within Western twelve-tone harmony often struggle to detect quarter-tone pitch intervals common in classical Arabic musical modes. "
                        "This perceptual bottleneck reflects early auditory pruning during childhood rather than any innate deficit in adult ear anatomy. "
                        "Targeted listening drills can partially reopen pitch sensitivity within weeks."
                    ),
                    "evidencePhrase": "Targeted listening drills can partially reopen pitch sensitivity within weeks",
                    "statement": "Self-taught folk musicians recover quarter-tone pitch sensitivity faster through listening drills than conservatory-trained classical graduates.",
                    "answer": "NOT GIVEN",
                    "step1Hint": "回溯绑定 This perceptual bottleneck（微音程感知瓶颈）及末分句听觉训练恢复效果，核查作者是否对比过“自学民谣乐手”与“音乐学院毕业生”的恢复速度。",
                    "explanation": (
                        "末分句仅指出针对性听觉训练可在数周内部分重开成年人的音高敏感度（`targeted listening drills can partially reopen pitch sensitivity within weeks`），"
                        "全文从未引入“自学民谣乐手 vs 音乐学院科班毕业生”两类人群的恢复快慢比较，必选 NOT GIVEN。"
                    ),
                },
            },
            {
                "drillId": "ir12_s3_d5",
                "tierLabel": "transform",
                "branchTag": "nominalisation_unpack",
                "errorTags": ["subject_reversal", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "三重名词化剥壳 + 学者保留分寸双重核验：古地图投影争议",
                    "passage": (
                        "Sixteenth-century Mercator sea charts stretched high-latitude landmasses dramatically so navigators could plot constant-compass courses as straight lines across oceans. "
                        "Twentieth-century cultural critics rightly challenged the unthinking retention of maritime navigation projections inside primary-school geography classrooms, where Greenland appeared as vast as Africa. "
                        "Yet cartographic historian Professor Arthur Turner stops short of attributing ideological malice to Mercator himself. "
                        "He notes that blaming imperial motives for a mathematical tool designed strictly for sailors confuses subsequent classroom misuse with original engineering intent."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir12_s3_d5_q1",
                            "What distinction does Professor Arthur Turner draw regarding the Mercator map projection?",
                            "Classroom misuse of the chart later on must not be confused with its practical sailing design.",
                            [
                                (
                                    "Mercator deliberately exaggerated northern European territory to promote sixteenth-century imperial ambitions.",
                                    "正面撞上 stops short of attributing ideological malice（明确拒绝给墨卡托扣上意识形态恶意帽子）否定护栏。",
                                    "synonym_paraphrase",
                                ),
                                (
                                    "Primary-school geography teachers improved sailors' compass accuracy by keeping Mercator wall charts.",
                                    "剥壳失败：原文批评的正是“小学地理课堂不加思考地沿用航海投影（the unthinking retention...）”。",
                                    "subject_reversal",
                                ),
                                (
                                    "Twentieth-century cultural critics proved that straight compass lines were useless for ocean navigation.",
                                    "文化批评家质疑的是小学课堂挂图误导面积认知，从未否定墨卡托海图对远洋直线航向的工程实用性。",
                                    "tfng_overinference",
                                ),
                            ],
                            "剥开第二句名词化（质疑小学课堂盲目沿用航海图）+ 抓住第三句 `stops short of attributing ideological malice... confuses subsequent classroom misuse with original engineering intent`。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir12_s3_d6",
                "tierLabel": "transform",
                "branchTag": "scholarly_hedging",
                "errorTags": ["synonym_paraphrase", "tfng_overinference"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "275 词 Passage 3 深度实战：双语儿童执行功能之争与发表偏倚（指代 + 1:1:1 YNNG）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "For two decades, popular science journalism celebrated a compelling cognitive hypothesis about childhood language learning. "
                                "Juggling two active languages supposedly strengthens children's domain-general executive control, sharpening nonverbal task-switching and attention filtering well beyond linguistic boundaries. "
                                "Early small-sample laboratory studies comparing thirty bilingual pupils with monolingual peers routinely reported brisker reaction times on colour-shape sorting puzzles. "
                                "Parenting magazines soon promoted dual-language nurseries as effortless mental gymnasiums for young brains, and several school districts cited those early trials when funding immersion classes."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "When cognitive psychologists led by Dr Fiona Brooks conducted preregistered replications across four thousand children matched carefully for household income and parental schooling, that celebrated reaction-time gap largely evaporated. "
                                "Follow-up statistical checks across regional state schools confirmed virtually identical inhibitory-control scores between both language groups. "
                                "Subsequent bibliographic audits uncovered a classic file-drawer distortion across cognitive journals. "
                                "Editors had eagerly printed small experiments showing positive bilingual gains while quietly rejecting null findings that found no measurable executive difference."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Crucially, questioning the executive-control claim hardly amounts to diminishing the educational value of growing up bilingual in modern multicultural communities. "
                                "Narrow laboratory reaction timers capture only a tiny fraction of human communication in authentic social settings. "
                                "As developmental psychologist Professor Gareth Evans emphasises, acquiring two heritage languages fosters cross-cultural empathy, family cohesion, and lifelong communicative versatility. "
                                "Those enduring civic rewards need no fragile laboratory speed trophy to justify dual-language schooling."
                            ),
                        },
                    ],
                    "questions": [
                        _make_passage_mcq(
                            "ir12_s3_d6_q1",
                            "Passage 3 指代拆解",
                            "What does 'a classic file-drawer distortion' in Paragraph B refer to?",
                            "Journals publishing studies with positive bilingual gains while rejecting zero-difference trials.",
                            [
                                "School districts archiving early small-sample bilingual reports without checking classroom test scores.",
                                "Dr Fiona Brooks excluding low-income households from her four-thousand-child replication database.",
                                "Popular journalists misquoting monolingual reaction times from nineteenth-century archive folders.",
                            ],
                            "紧盯 B 段后两句解释：`Editors had eagerly printed small experiments showing positive bilingual gains while quietly rejecting null findings`（发表阳性结果而拒掉阴性零差异报告的抽屉偏倚）。",
                        ),
                        {
                            "qId": "ir12_s3_d6_q2",
                            "qType": "tfng",
                            "qTypeLabel": "YNNG 学者立场判断",
                            "prompt": "Controlling carefully for family socioeconomic background in large replication trials eliminated most of the previously reported bilingual reaction-time advantage.",
                            "options": ["YES", "NO", "NOT GIVEN"],
                            "correctIndex": 0,
                            "explanation": "B 段首句回指 A 段反应时差距：`matched carefully for household income and parental schooling, that celebrated reaction-time gap largely evaporated`（差距基本消失），完全吻合（YES）。",
                        },
                        {
                            "qId": "ir12_s3_d6_q3",
                            "qType": "tfng",
                            "qTypeLabel": "YNNG 学者立场判断",
                            "prompt": "The writer concludes that weak executive-function evidence weakens the case for maintaining dual-language education in schools.",
                            "options": ["YES", "NO", "NOT GIVEN"],
                            "correctIndex": 1,
                            "explanation": "C 段首句准否定 `hardly amounts to diminishing the educational value...` 及末句 `need no fragile laboratory reaction-time trophy to justify dual-language schooling` 明确支持双语教育价值无需靠实验室反应时证明，与题干 weakens the case 直接相反（NO）。",
                        },
                        {
                            "qId": "ir12_s3_d6_q4",
                            "qType": "tfng",
                            "qTypeLabel": "YNNG 学者立场判断",
                            "prompt": "Professor Gareth Evans argues that children must begin dual-language schooling before age five to develop cross-cultural empathy.",
                            "options": ["YES", "NO", "NOT GIVEN"],
                            "correctIndex": 2,
                            "explanation": "C 段引述 Professor Evans 肯定掌握两种语言能促进跨文化共情与家庭凝聚力，但全文只字未提“必须在五岁前入学”这一起始年龄门槛（NOT GIVEN）。",
                        },
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir12_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "anaphora_chain",
                "errorTags": ["reading_anchor_miss", "subject_reversal", "synonym_paraphrase"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "Stage 4 迁移实战：265 词 Passage 3 综合攻坚（数字图书馆算法推荐与“学术偶遇”消亡）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Digital university catalogues increasingly deploy collaborative-filtering algorithms that recommend journal articles based on what scholars with similar citation histories recently downloaded. "
                                "Academic publishers promote these automated feeds across graduate portals as indispensable time-saving research assistants. "
                                "Proponents hail predictive ranking for rescuing researchers from bibliographic deluge, allowing specialists to locate directly relevant papers in seconds rather than combing through dusty bound volumes in basement stacks."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Information sociologist Dr Clara Morgan contends, however, that frictionless relevance ranking exacts a subtle intellectual price across modern research departments. "
                                "That hidden cost is the gradual erosion of cross-disciplinary serendipity created when physical shelf browsing exposed readers to adjacent books outside their narrow subfield. "
                                "By feeding investigators an ever-tighter loop of familiar methodologies, personalisation engines foster citation echo chambers that insulate prevailing paradigms from unexpected outside analogies. "
                                "Over time, doctoral candidates cite an increasingly uniform cluster of canonical papers while overlooking inventive studies published in neighbouring journals."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "This epistemic narrowing worries science historians because landmark conceptual leaps often sprang from unplanned encounters across distant library shelves. "
                                "Darwin's reading of political economy and early neural-network pioneers borrowing spin-glass equations from physics both illustrate fruitful cross-border borrowing. "
                                "Even so, Morgan stops short of advocating a nostalgic return to paper card catalogues in university halls. "
                                "Rather, she proposes building deliberate 'controlled-divergence' sliders into search portals so users can dial up unfamiliar neighbouring disciplines on demand."
                            ),
                        },
                    ],
                    "questions": [
                        _make_passage_mcq(
                            "ir12_s4_d1_q1",
                            "名词化剥壳与弊端识别",
                            "According to Dr Clara Morgan in Paragraph B, what hidden cost accompanies frictionless algorithmic article recommendations?",
                            "Scholars lose unplanned encounters with adjacent fields that physical shelf browsing once sparked.",
                            [
                                "University libraries spend excessive budgets digitising dusty bound volumes that nobody downloads.",
                                "Specialists waste hours scrolling through irrelevant physics equations when searching their own subfield.",
                                "Collaborative-filtering portals frequently crash under the weight of modern bibliographic deluge.",
                            ],
                            "剥开 B 段冒号后名词化短语 `the gradual erosion of cross-disciplinary serendipity created when physical shelf browsing exposed readers to adjacent books...`（实体书架浏览偶遇邻近学科灵感的逐渐消蚀）。",
                        ),
                        _make_passage_mcq(
                            "ir12_s4_d1_q2",
                            "跨段外壳指代追踪",
                            "What does 'This epistemic narrowing' at the start of Paragraph C refer back to?",
                            "Personalised search loops locking scholars into familiar methods and echo chambers.",
                            [
                                "Nineteenth-century naturalists restricting their reading exclusively to political economy treatises.",
                                "Physical university libraries narrowing shelf aisles to store more bound periodicals per floor.",
                                "Proponents in Paragraph A refusing to share citation histories across neighbouring departments.",
                            ],
                            "C 段首词 `This epistemic narrowing` 直接回指 B 段末句：`feeding investigators an ever-tighter loop of familiar methodologies... foster citation echo chambers`。",
                        ),
                        _make_passage_mcq(
                            "ir12_s4_d1_q3",
                            "学者保留分寸甄别",
                            "What practical remedy does Dr Morgan endorse in Paragraph C?",
                            "Adding adjustable search controls that intentionally surface work from adjacent academic fields.",
                            [
                                "Dismantling digital recommendation engines in favour of traditional paper card catalogues.",
                                "Requiring every doctoral student to publish papers in both political economy and spin-glass physics.",
                                "Allowing predictive algorithms to hide unfamiliar methodologies whenever researchers face tight deadlines.",
                            ],
                            "紧盯 C 段末句分寸结构：`stops short of advocating a nostalgic return to card catalogues; rather, she proposes building deliberate 'controlled-divergence' sliders...`（排除回归纸质卡片目录极端项，选可调跨学科发散滑块）。",
                        ),
                    ],
                },
            }
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir12_1",
                "cardType": "rule",
                "ruleTitleZh": "Passage 3 外壳指代回溯与高密度名词化剥壳双刀",
                "coreFormula": "见[This/Such+抽象词 | former/latter]必退1-2句绑命题 | 见[the A of B by C]立拆为[C 动词A 了 B]",
                "pitfallSummaryZh": "留在证据句原地死盯 This paradox 永远对不上选项（因为选项写的是前一句的具体内容）；不拆开 of / by 施受介词极易中主客体颠倒陷阱。",
                "remediationRoute": {
                    "unitId": "IR12",
                    "atomId": "atom:ielts:reading_ir12",
                    "stageIndex": 2,
                    "sliceId": "ir12_sl1_anaphora_chain",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR12&stage=2",
                    "labelZh": "回看 IR12 外壳指代链与名词化剥壳切片",
                },
                "variants": [
                    make_variant(
                        "ir12_dep1_v1",
                        "原文写：'Method A measures cortical blood flow, whereas Method B records millisecond electrical spikes. Critics note that the former lags behind rapid neural firing.' 批评者指出哪项技术存在时间滞后？",
                        "Method A：测量大脑皮层血流的机制在时间上滞后于快速神经元放电",
                        [
                            (
                                "Method B：记录毫秒级电脉冲的机制在时间分辨率上严重滞后于血流变化",
                                "把 the former（前者 Method A）与 the latter（后者 Method B）记反，导致评价对象完全张冠李戴。",
                                "subject_reversal",
                            ),
                            (
                                "Method A 与 Method B 两者同样严重滞后，因此批评者呼吁彻底废弃一切脑成像技术",
                                "the former 明确单指排在前面的第一项机制，并未将后者毫秒级电脉冲记录一并否定。",
                                "absolute_modifier",
                            ),
                            (
                                "快速神经元放电本身滞后于大脑皮层血流，导致批评者无法在实验室观察到任何电信号",
                                "主客体颠倒：lags behind 的主语是测量血流的 Method A，而非神经元放电滞后于血流。",
                                "subject_reversal",
                            ),
                        ],
                        "the former = 前半句先出场的 A（皮层血流测量）；the latter = whereas 后出场的 B（毫秒电脉冲），一秒定位绝不混淆。",
                    ),
                    make_variant(
                        "ir12_dep1_v2",
                        "将 Passage 3 抽象名词串 'the premature dismissal of folk botanical remedies by colonial pharmacologists' 拆回主动主谓宾，正确理解是？",
                        "Colonial pharmacologists rejected traditional plant medicines too hastily before testing them properly.",
                        [
                            (
                                "Folk herbalists dismissed colonial pharmacologists because imported medicines expired prematurely.",
                                "把 of（受事宾语：民间草药疗法）与 by（施事主语：殖民时期药理学家）的动作方向彻底颠倒。",
                                "subject_reversal",
                            ),
                            (
                                "Colonial pharmacologists enthusiastically promoted folk botanical remedies across early medical schools.",
                                "dismissal（轻视摒弃）被反义曲解成了 promoted（大力推广），核心动作极性相反。",
                                "synonym_paraphrase",
                            ),
                            (
                                "Traditional plant remedies vanished naturally before colonial pharmacologists arrived in tropical regions.",
                                "抹掉了 by colonial pharmacologists 的人为轻视否决动作，篡改为自然消亡。",
                                "tfng_overinference",
                            ),
                        ],
                        "by 引出施事者（药理学家），dismissal 还原为动词 rejected/dismissed，premature 还原为副词 too hastily，of 引出受事宾语（民间植物疗法）。",
                    ),
                    make_variant(
                        "ir12_dep1_v3",
                        "在四选一题中，题干问 'Why did the 1990s urban-renewal policy fail according to Paragraph D?'，而你在 D 段定位到 'This blind faith in flagship stadium architecture drained neighbourhood housing budgets.'，下一步怎么选答案？",
                        "立即回退一句查清旗舰体育馆政策的具体举措，匹配其掏空住房预算的改写项",
                        [
                            (
                                "只挑选项里原封不动包含 blind faith 和 flagship stadium 四个英文原词、但后面接了 bolstered housing budgets 的那项",
                                "原词拼贴陷阱：bolstered（增强充实）与原文 drained（抽干耗尽）谓语极性直接相反。",
                                "listening_distractor",
                            ),
                            (
                                "因该句未重复印出 1990s 年份，便跳过此句只从前一句描述九十年代场馆兴建规模的背景词里拼凑原因",
                                "前句仅交代九十年代兴建旗舰场馆的政策背景，紧随其后的 This blind faith... drained 才是揭示失败原因的回指结论句。",
                                "reading_anchor_miss",
                            ),
                            (
                                "把 stadium 按个人常识发散联想为“市民热爱周末看球导致交通拥堵”，勾选交通瘫痪选项",
                                "原文明确归因于掏空社区住房预算（drained housing budgets），严禁脱离文本发散交通拥堵常识。",
                                "tfng_overinference",
                            ),
                        ],
                        "This + 情感色彩抽象词（blind faith / misplaced optimism）前半截回指具体政策，后半截动词（drained）定性死穴。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir12_2",
                "cardType": "rule",
                "ruleTitleZh": "Passage 3 学者立场分层与微弱保留词（Hedging）判题铁律",
                "coreFormula": "Proponents claim = 引述靶子 | Yet + [ostensibly / hardly / far from / stops short of] = 作者真实否定或保留边界",
                "pitfallSummaryZh": "切勿把首句被批驳的流行观点当成作者态度；切勿忽略 stops short of doing（止步于、并未赞同/断言该极端结论）的精准否定含义。",
                "remediationRoute": {
                    "unitId": "IR12",
                    "atomId": "atom:ielts:reading_ir12",
                    "stageIndex": 2,
                    "sliceId": "ir12_sl3_scholarly_hedging",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR12&stage=2",
                    "labelZh": "回看 IR12 学者立场分层与保留词切片",
                },
                "variants": [
                    make_variant(
                        "ir12_dep2_v1",
                        "Passage 3 写道：'While Dr Grant acknowledges temporary productivity spikes, she stops short of endorsing permanent four-day schedules across emergency hospital wards.' 据此判断，Dr Grant 是否赞成在急诊病房永久推行四天工作制？",
                        "不赞成：stops short of 明确表达止步于赞同并持保留态度",
                        [
                            (
                                "完全赞成，因为句中明确出现了 endorsing permanent four-day schedules 这一整串核心肯定原词",
                                "只截后半截原词却漏掉前面的否定性短语 stops short of（并未走远到赞同这一步），极性彻底判反。",
                                "synonym_paraphrase",
                            ),
                            (
                                "她彻底否认四天工作制在任何行业曾带来过哪怕短暂的效率提升",
                                "让步从句 While Dr Grant acknowledges temporary productivity spikes 明确承认了短期效率提升。",
                                "absolute_modifier",
                            ),
                            (
                                "原文完全没有透露她对急诊病房长期实行四天工作制是支持还是保留，属于 NOT GIVEN",
                                "stops short of endorsing 本身就是再清晰不过的“拒绝予以背书支持”立场声明，并非未表态。",
                                "tfng_overinference",
                            ),
                        ],
                        "`acknowledge A, yet stop short of endorsing B` 是雅思学术阅读最经典的“局部肯定 A + 明确拒绝推广至 B”句式。",
                    ),
                    make_variant(
                        "ir12_dep2_v2",
                        "阅读 YNNG 题中，原文写：'Popular management books tout open-Door CEO sessions as fearless candour. In practice, such ostensibly egalitarian forums rarely surface uncomfortable dissent from junior staff.' 题干：'Open-Door CEO sessions consistently encourage junior employees to voice honest disagreement.' 应判为？",
                        "NO — ostensibly 配 rarely 直接否定了持续鼓励员工直言异议",
                        [
                            (
                                "YES — 第一句明确用了 fearless candour（无畏坦诚）来定性高管开放日座谈会的效果",
                                "第一句 Popular books tout... 是作者竖起来准备在第二句 In practice 后戳穿的畅销书靶子，并非作者观点。",
                                "listening_distractor",
                            ),
                            (
                                "NOT GIVEN — 作者只描述了基层员工很少提异议，并未评价该座谈会是否持续鼓励坦诚表达",
                                "ostensibly（徒有平等表象）+ rarely surface dissent 已直接否定“持续有效鼓励下属直言异议”的论断。",
                                "tfng_overinference",
                            ),
                            (
                                "YES — egalitarian forums 证明该机制已在企业内部实现了完全彻底的上下级话语平等",
                                "漏读修饰词 ostensibly（表面上号称平等、实则不然），把反讽表象误读成既成事实。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "`Popular books tout X. In practice, such ostensibly... rarely Y` 双重打脸结构，一锤定音判 NO。",
                    ),
                    make_variant(
                        "ir12_dep2_v3",
                        "当 Passage 3 末段出现 'Hardly anyone disputes the ecological urgency, yet the proposed carbon tariff remains a blunt instrument.' 时，作者的核心落脚点在哪里？",
                        "承认生态紧迫性无争议，但批评拟议碳关税过于粗糙生硬",
                        [
                            (
                                "认为几乎没有人相信生态危机真的紧迫，因此根本没必要讨论任何形式的碳关税",
                                "准否定双重结构误读：Hardly anyone disputes = 几乎无人质疑（即全员公认生态紧迫），而非无人相信。",
                                "synonym_paraphrase",
                            ),
                            (
                                "高度赞扬拟议中的碳关税是一把锋利果断、能精准高效化解生态危机的政策利器",
                                "习语 a blunt instrument 指“笨拙粗糙、易误伤的一刀切工具”，并非褒义的锋利利器。",
                                "synonym_paraphrase",
                            ),
                            (
                                "对生态紧迫性与碳关税优劣完全保持中立沉默，把判断权留给读者自行猜测",
                                "yet 后直指 remains a blunt instrument 表达了明确的政策工具批判立场。",
                                "tfng_overinference",
                            ),
                        ],
                        "同时拿下两个高阶密码：`Hardly anyone disputes`（双重否定=公认让步）+ `yet... a blunt instrument`（转折批评工具粗糙）。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# 4. IR13 — Full-Paper 60-Minute Pacing, 90s Stop-Loss & Endgame Triage
# =============================================================================

IR13: Dict[str, Any] = {
    "unitId": "IR13",
    "atomId": "atom:ielts:reading_ir13",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 13,
    "code": "IR13",
    "titleZh": "雅思阅读全卷 60 分钟配速总纲：15-20-25 时间分配、90 秒止损铁律与终局抢分",
    "subtitleZh": "零额外誊写时间红线下的全局控盘：严守三篇阶梯配速里程碑、执行“双锚夹击 90 秒无果即判 NG”止损律，最后 3 分钟按产出比颗粒归仓",
    "estimatedMinutes": 24,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.6"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么平时单篇不限时能拿 8.0 分，一上考场 60 分钟连做三篇却总在最后 8 道题崩盘乱蒙？",
        "scenarioContextZh": "雅思阅读与听力最大的规则鸿沟是：**阅读零额外誊写加时（60 分钟到点直接收卷/锁屏）**，且第 1 题简单填空与第 39 题烧脑哲学单选**同为 1 分原始分**！在 Passage 1 精雕细琢磨蹭 23 分钟、又为一道 NOT GIVEN 翻来覆去死磕 6 分钟，等于主动放弃 Passage 3 后半卷的白送填空分！",
        "contrastivePair": {
            "wrongSentence": "Spend 23m perfecting Passage 1 + 24m fighting one NG trap in Passage 2 -> only 13m left for all 14 items in Passage 3!",
            "wrongNoteZh": "前松后紧加单题恋战，把单价同为 1 分的第三篇局部填空题活活饿死在时间线外。",
            "rightSentence": "Enforce the fifteen-twenty-twenty-five minute milestone clock, trigger a ninety-second stop-loss on bounded missing claims, and enter answers live.",
            "rightNoteZh": "三道刚性里程碑（15:00 / 35:00 / 60:00）+ 即做即录 + 90 秒止损，稳保全局 40 题完整走完。",
        },
        "cognitiveInsightZh": "阅读全局控盘三大铁律：① 阶梯配速 `15m + 20m + 25m = 60m`（做完每篇当场填妥答题卡/机考槽位，绝不攒到第 58 分钟集中誊抄）；② 双锚夹层搜满 `90 秒` 仍无比较/因果证据即果断拍板 `NOT GIVEN` 走人；③ 终局 3 分钟抢分优先级：`硬锚原词填空 > 有界判断 > 全篇主旨单选`，40 格零留白！",
        "entryQuickCheck": make_quick_check(
            "ir13_s1_qc",
            "关于雅思阅读全卷 60 分钟与 40 道题的计分与时间规则，下列哪项认知完全符合真实考场机制？",
            "阅读全程无额外誊写时间且 40 题每题同占 1 分原始分，每篇完结必须即刻录妥答案并严守 15-20-25 配速",
            [
                (
                    "和纸笔听力一样，60 分钟阅读计时结束后考官还会额外再给 10 分钟专门把草稿搬上答题卡",
                    "致命考场事故根源：雅思阅读无论纸笔还是机考均无任何额外誊写加时，60 分钟到点即停笔锁屏。",
                    "slow_reflex",
                ),
                (
                    "Passage 3 的高阶学术单选题每道折算 2 分，而 Passage 1 的基础单词填空每道只算 0.5 分",
                    "阅读 40 道题原始分权重 100% 平等（每题均为 1 分），死磕一道超难单选而丢三道填空血亏。",
                    "tfng_overinference",
                ),
                (
                    "三篇文章难度完全均等，最稳妥的配速是严格按 20-20-20 平分，第一篇做满 22 分钟也无妨",
                    "Passage 3 句长、抽象度与指代密度显著高于 Passage 1，第一篇超支会直接挤爆第三篇容错空间。",
                    "slow_reflex",
                ),
            ],
            "认清“零加时 + 题题等值 1 分 + 三篇难度递增”三条铁律，才会把时间优先投向单位分钟产出最高的题位。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir13_sl1_pacing_15_20_25",
                "branchTag": "pacing_15_20_25",
                "badge": "控盘机制 1",
                "headlineZh": "15-20-25 阶梯里程碑与“即解即录”：严禁第 58 分钟集中抄卡惨案",
                "explanationZh": "考场钟表只盯两个硬路标：**`15:00` 必须结清 Passage 1**（多为具象历史/动植物/工程说明文，靠 `IR01..IR05` 硬锚点填空+TFNG 快速收割）；**`35:00` 必须结清 Passage 2**（靠 `IR11` 平行阅读一遍清掉段落配对+人名+细节）；留足 **`25 分钟`** 给 Passage 3 剥名词化与学者态度（`IR12`）。纸笔考每做完一组题立刻涂卡，绝不攒整卷最后抄！",
                "formulaText": "Clock 15:00 结清 P1(具象定位) -> Clock 35:00 结清 P2(平行双轨) -> 留 25m 攻坚 P3(抽象思辨) + 随做随录",
                "contrastivePair": {
                    "wrongSentence": "把 40 个答案全写在题册空白处，打算第 58 分钟一口气往答题卡上抄 -> 监考喊停笔时只抄了 22 题",
                    "wrongNoteZh": "每年考场最惨痛的零技术含量丢分！阅读没有听力那 10 分钟誊写缓冲期。",
                    "rightSentence": "Transfer each question group onto the answer sheet (or click straight into the computer slot) the moment that passage ends.",
                    "rightNoteZh": "每篇收尾花 30 秒核对题号入卡，既给大脑换篇呼吸缓冲，又彻底杜绝串行漏涂。",
                },
                "microCheck": make_quick_check(
                    "ir13_s2_qc1",
                    "开考第 17 分钟时，你已完成 Passage 1 中 12 道题并填妥答案，仅剩第 9 题（一道 TFNG）在两句之间反复纠结了近两分钟仍难决断。此时最符合全局利益的决策是？",
                    "立即按夹层无据暂填 NOT GIVEN 并做标记，果断切入第二篇保配速",
                    [
                        (
                            "绝不妥协，哪怕再花 8 分钟把 Passage 1 从第一段逐词重译一遍也非要把第 9 题抠出百分百把握",
                            "为 1 分纠结题再烧 8 分钟会令 P1 耗时飙至 25 分钟，直接引发 P2、P3 连锁崩盘雪崩。",
                            "slow_reflex",
                        ),
                        (
                            "把第 9 题答题格彻底留空不填，等做完第三篇如果还有剩余时间再回来填，没时间就交白格",
                            "留白一旦在终局无暇回看就是 100% 零分，而先行填上最高概率的 NG 即使不回看也有极高胜率。",
                            "slow_reflex",
                        ),
                        (
                            "怀疑前面已填妥的 12 道题全都定位错了，擦掉整篇 Passage 1 答案推倒重做",
                            "因单道边界题焦虑而否定已锁死的实证题属于考场心态自毁，平白作废整篇成果。",
                            "tfng_overinference",
                        ),
                    ],
                    "已超时 2 分钟时“暂填最优解 + Flag 标记即刻切篇”是保 7 争 8 的核心纪律：绝不用后两篇的确定分去赌单题执念。",
                ),
            },
            {
                "sliceId": "ir13_sl2_stoploss_90s",
                "branchTag": "stoploss_90s",
                "badge": "控盘机制 2",
                "headlineZh": "90 秒止损铁律：“上下锚已夹死 + 90 秒找不到比较或因果” = 高概率 NOT GIVEN",
                "explanationZh": "考场最大的时间黑洞不是生词，而是考生试图在原文里“证明一句话真的没被提到”！只要正序上一题 `Q(n-1)` 在第 2 句找到、下一题 `Q(n+1)` 在第 5 句找到，中间第 3～4 句你在 **60～90 秒**内扫了两遍都没看见题干要的“成本高低比较 / 唯一主因 / 未来推广承诺”，**立刻停手判 `NOT GIVEN`**——因为不存在的东西你读十遍也不会长出来！",
                "formulaText": "Q(n-1) 与 Q(n+1) 夹死 2-3 句窗口 + 60~90s 核查无目标谓语/比较关系 => 立即止损落子 NOT GIVEN",
                "contrastivePair": {
                    "wrongSentence": "夹层两句话里只提了两种材料的寿命，没提谁更便宜 -> 怀疑藏在 F 段小字里，花 5 分钟翻遍全篇找价格",
                    "wrongNoteZh": "试图用通读全文去证伪一道已被正序上下锚夹死的局部题，是典型的无效时间自杀。",
                    "rightSentence": "Bounded sentences three and four mention both materials' lifespans without comparing price, so mark NOT GIVEN within forty-five seconds.",
                    "rightNoteZh": "信任正序夹层边界，确认两句内无价格比较即刻落子 NG，省下 4 分钟从容攻克第三篇。",
                },
                "microCheck": make_quick_check(
                    "ir13_s2_qc2",
                    "做 Passage 2 正序 YNNG 时，Q20 在 B 段首句解出，备胎 Q22 在 B 段末句命中；夹在中间的 B 段第 2–3 句提到了风洞试验与叶片涂层，但你核查 75 秒仍未找到 Q21 所说的“涂层研发经费主要来自私人航空公司”。此时应如何行动？",
                    "立即在 90 秒红线内止损，直接判定 Q21 为 NOT GIVEN 并顺势推进 Q22，绝不跨段乱翻",
                    [
                        (
                            "既然没提到私人航空公司出资，就断定经费一定百分百来自政府财政拨款，因此直接填 NO",
                            "未提及资金来源不等于“明确与私人航司出资矛盾”，自己脑补政府全额拨款去判 NO 必错。",
                            "tfng_overinference",
                        ),
                        (
                            "打破正序原则，暂停做已命中的 Q22，把 A 段和 C～G 段从头到尾逐行扫读一遍寻找 airline 字样",
                            "上下双锚已将 Q21 物理锁死在 B 段第 2–3 句夹层内，跨段大海捞针只会白烧四五分钟。",
                            "reading_anchor_miss",
                        ),
                        (
                            "因为 B 段提到了叶片涂层（blade coating）原词，不管有没有提经费来源都直接盲填 YES",
                            "局部名词重合不代表整句命题成立，核心谓语“私人航司资助”缺失正是标准 NOT GIVEN 构造。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "“有话题名词、无目标关系、上下锚已封口”是 NOT GIVEN 的三维身份证，90 秒内看穿即止损。",
                ),
            },
            {
                "sliceId": "ir13_sl3_endgame_triage",
                "branchTag": "endgame_triage",
                "badge": "控盘机制 3",
                "headlineZh": "终局 3 分钟残局抢分（Endgame ROI Triage）：先摘硬锚填空，再判极性，零留白收官",
                "explanationZh": "万一考场突发意外，距交卷仅剩 **3 分钟** 却还有 5 道题未做（例如 2 道带年份专名的局部填空 + 2 道 YNNG + 1 道全文主旨单选 what is the writer's main purpose）：按**每分钟得分期望（ROI）**果断排序：① **先花 90 秒拿下 2 道硬锚点填空**（定位到句抄原词/按词性筛 `wordBank`，稳拿 2 分）；② **花 60 秒扫带绝对词的 YNNG**；③ **最后 30 秒把未读完的选择题统一填同一字母兜底**，40 格严禁留空（答错零扣分）！",
                "formulaText": "最后3分钟ROI排序：[1] 具象硬锚填空/图表(30-45s/分) -> [2] 局部YNNG极性排查 -> [3] 全篇主旨单选统一字母保底(0空置)",
                "contrastivePair": {
                    "wrongSentence": "最后 3 分钟死磕第 40 题 'What would be the best title for the whole passage?' -> 纠结到锁屏，前面 2 道简单原词填空全空着",
                    "wrongNoteZh": "为 1 分宏观纠结题放弃 2 分三十秒就能抄到原词的局部填空，终局资源配置完全倒挂！",
                    "rightSentence": "Harvest the two anchored gap-fill items first within eighty seconds, resolve polarity statements next, and ensure all forty answer slots are filled.",
                    "rightNoteZh": "先把唾手可得的局部定位硬分揣进口袋，再用无惩罚保底策略吃尽概率红利。",
                },
                "microCheck": make_quick_check(
                    "ir13_s2_qc3",
                    "距离全卷 60 分钟结束仅剩最后 2 分 30 秒，Passage 3 还剩 Q36–Q37 两道带年份与器物专名的局部句子填空，以及 Q39–Q40 两道长选项抽象主旨单选。此时得分期望最高的操作顺序是？",
                    "先用 90 秒扫硬锚拿下两道填空实分，再快排填满 Q39–Q40 零留空",
                    [
                        (
                            "宁可把来不及细核的 Q36–Q40 留空不填，担心仓促猜错会触发阅读客观题的倒扣分机制",
                            "雅思阅读答错零倒扣分！任何留空都是主动放弃概率得分，更不该放弃 90 秒即可稳拿的填空实分。",
                            "tfng_overinference",
                        ),
                        (
                            "把全部 150 秒砸在 Q40 全文最佳标题四选一上逐字推敲，让 Q36–Q37 两道原词填空直接交白卷",
                            "单题分值完全相等，用 150 秒赌 1 道高难抽象单选而丢弃 2 道极易定位的硬锚填空属于严重决策失误。",
                            "slow_reflex",
                        ),
                        (
                            "先花两分钟通读全文凑 Q39–Q40 主旨，最后十秒不查定位句直接从 Q36–Q37 题干里摘词填入空格",
                            "把高确定性的年份器物硬锚填空拖到最后十秒盲摘题干词，等于白丢 90 秒内即可稳拿的 2 分实分。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "硬锚填空定位半径仅 1～2 句，单位分钟拿分确定性远高于四项长抽象单选；先保实分再兜底全填是终局铁律。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir13_we_geothermal_synthesis",
            "modality": "reading",
            "title": "深层玄武岩闭环地热供暖审计：平行双轨 + 词库词性筛 + 45 秒夹层止损全流程总演练",
            "questionTypeLabel": "Full-Toolkit Synthesis (Word-Bank Summary + 90s Stop-Loss TFNG)",
            "contextPassageOrTranscript": "Across central and northern Europe, winter space heating consumes more municipal energy than street lighting and electric vehicles combined. Even so, millions of urban apartment blocks still burn imported natural gas inside ageing basement boilers. Conventional hydrothermal plants tap naturally porous underground aquifers, yet that approach remains restricted to rare geological fault zones because pumping corrosive mineral brine rapidly clogs heating coils with silica scale. Since 2020, municipal energy utilities in Munich and Reykjavik have trialled closed-loop basalt systems that circulate pure water inside sealed titanium U-tubes drilled four kilometres into hot dry rock. Because circulating fluid never touches subterranean brine, surface turbines and district heating pipes avoid mineral fouling altogether while delivering steady seventy-degree water throughout January cold snaps. Drilling four-kilometre loops through crystalline rock remains capital-intensive, however, accounting for nearly seventy-five percent of upfront project expenditure before any warmth reaches households. To trim borehole costs, engineers led by Dr Victor Lincoln tested high-frequency plasma drill bits in 2023 that fracture hard granite twice as swiftly as mechanical rotary cutters without toxic chemical muds. Even with faster drilling, Lincoln cautions that closed-loop geothermal networks make economic sense primarily in dense urban districts where existing insulated street pipes can distribute warmth to thousands of flats simultaneously.",
            "questionStem": "Task 1 (Ordered statement sandwiched between 'silica scale' and 'four-kilometre titanium U-tubes'): Household heating bills fell more rapidly in Munich than in Reykjavik after 2020. | Task 2 (Word-Bank Summary): Closed-loop pipes prevent mineral [blank] because pure water stays sealed away from deep brine.",
            "options": [
                "A. Statement: FALSE; Summary gap: fractures",
                "B. Statement: NOT GIVEN (45-second sandwich stop-loss); Summary gap: contamination",
                "C. Statement: TRUE; Summary gap: subsidies",
                "D. Statement: NOT GIVEN; Summary gap: insulation",
            ],
            "answerSummaryZh": "正确组合 B：① 正序 Q1（硅垢堵塞）在第 2 句，备胎 Q3（四公里钛合金 U 型管）就在紧邻的第 3 句，夹层仅提慕尼黑与雷克雅未克两城并列试点，只字未提居民采暖账单降速对比，45 秒直接止损判 NOT GIVEN；② Summary 空格受形容词 mineral 修饰需单数/不可数负面名词，对位原文 avoid mineral fouling altogether，锁定词库同义词 contamination。",
            "steps": [
                {
                    "stepId": "ir13_we_st1",
                    "stepBadge": "第 1 步 · 双轨预装锚点，锁定第 2–3 句严密夹层",
                    "instructionZh": "开局 10 秒同时挂上 TFNG 连续锚点（silica scale -> 2020 Munich and Reykjavik -> four-kilometre titanium U-tubes）与 Summary 锚点（circulating fluid never touches subterranean brine）。",
                    "focusHighlights": [
                        {"text": "clogs heating coils with silica scale", "role": "object", "label": "Q1 上界已封"},
                        {"text": "Since 2020, municipal energy utilities in Munich and Reykjavik have trialled closed-loop basalt systems", "role": "signal", "label": "Q2 唯一夹层句"},
                    ],
                },
                {
                    "stepId": "ir13_we_st2",
                    "stepBadge": "第 2 步 · 执行 90 秒止损铁律：双城并列无比较秒判 NG",
                    "instructionZh": "第 3 句后半截已直接撞见 Q3 锚点 sealed titanium U-tubes drilled four kilometres！回看两锚之间仅有 Munich and Reykjavik 并列主语，根本没谈采暖费降幅谁快，45 秒当场落子 NOT GIVEN 绝不往后翻。",
                    "focusHighlights": [
                        {"text": "sealed titanium U-tubes drilled four kilometres into hot dry rock", "role": "object", "label": "Q3 下界护栏触发"},
                    ],
                },
                {
                    "stepId": "ir13_we_st3",
                    "stepBadge": "第 3 步 · 词库 Summary“语法词性初筛 + 同义换血复筛”",
                    "instructionZh": "紧接第 4 句出现 Summary 因果从句锚点 Because circulating fluid never touches subterranean brine，主句 avoid mineral fouling altogether 对位题干 prevent mineral ____：需要“结垢污染/脏污”同义不可数名词。",
                    "focusHighlights": [
                        {"text": "Because circulating fluid never touches subterranean brine", "role": "signal", "label": "Summary 因果锁句"},
                        {"text": "avoid mineral fouling altogether", "role": "verb", "label": "词库同义对位源"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A (FALSE + fractures)", "trapTypeZh": "无比较硬判矛盾 + 跨句词拼贴", "reasonZh": "原文未比较两城账单不能判 FALSE；fractures 来自后文等离子钻头破碎花岗岩，非管道防垢对象。"},
                        {"label": "选项 C (TRUE + subsidies)", "trapTypeZh": "脑补比较 + 无中生有词", "reasonZh": "既无两城账单降速证据，全文也未提及政府财政补贴 subsidies。"},
                        {"label": "选项 D (insulation)", "trapTypeZh": "正负语义极性反装", "reasonZh": "prevent mineral insulation（阻止保温隔热）逻辑荒谬，insulation 来自末句街区保温管网。"},
                    ],
                },
                {
                    "stepId": "ir13_we_st4",
                    "stepBadge": "第 4 步 · 里程碑复盘与整篇冲刺移交",
                    "instructionZh": "整套“双锚夹层止损 + 带词库同义填空”在 2 分钟内零返工拿下 2 分，把充裕时间留给后文 Dr Lincoln 的高阶立场条件句。",
                    "focusHighlights": [
                        {"text": "Lincoln cautions that closed-loop geothermal networks make economic sense primarily in dense urban districts", "role": "modifier", "label": "顺推段末学者条件边界"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir13_we_st4_qc",
                        "复盘刚才第 2 步：为什么我们不需要去段落最后三句（Dr Lincoln 等离子钻头部分）继续搜寻“慕尼黑与雷克雅未克居民采暖账单降幅对比”？",
                        "正序下一题 Q3 已在第 3 句后半截封死下界，越界盲搜只会白烧配速",
                        [
                            (
                                "因为任何阅读文章的后半段永远只讲工程缺点，绝对不可能出现任何关于家庭费用或经济可行性的内容",
                                "段落末句恰恰就在讨论 make economic sense 的经济可行性，不往后翻的真正依据是正序 Q1/Q3 双锚已封口。",
                                "tfng_overinference",
                            ),
                            (
                                "因为凡是题干出现双城市专名搭配 more... than 比较级的题目，无需回查夹层句也必定属于 NOT GIVEN",
                                "切忌迷信“见比较级必判 NG”伪口诀：原文完全可能在夹层句明确比较两城费率降速，必须实查夹层确认无比较后才判 NG。",
                                "absolute_modifier",
                            ),
                            (
                                "因为带年份 2020 的句子在雅思阅读中一律属于不设考点的背景废话，可以直接整句划掉不看",
                                "年份恰恰是一级定位铁锚，正是靠 2020 定位到第 3 句才确认了夹层内缺乏费率对比。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "正序上下锚封口是 90 秒止损律的数理根基：夹层已清点完毕无此比较，往后多看一眼都是纯时间亏损。",
                    ),
                    "takeawayRuleZh": "带词库 Summary 先卡词性与褒贬再找同义词（fouling ⇄ contamination）；夹层搜满无比较立即拍板 NG 保全局配速。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir13_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pacing_15_20_25",
                "errorTags": ["slow_reflex", "tfng_overinference"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "35:00 里程碑危机控盘：拒绝连锁超时雪崩",
                    "passage": (
                        "Exam clock snapshot: thirty-six minutes have elapsed, leaving twenty-four minutes on the timer. "
                        "Passage 1 items one through thirteen are fully entered on your answer sheet. "
                        "In Passage 2, twelve answers are entered, leaving only item fifteen—asking which section mentions an unexpected insurance dispute—unresolved after ninety seconds of scanning. "
                        "Passage 3 contains fourteen items, including five word-bank summary gaps, five writer-stance statements, and four academic multiple-choice questions, and has not yet been opened."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir13_s3_d1_q1",
                            "Which immediate action best protects your overall Band 7.5+ target across the remaining twenty-four minutes?",
                            "Enter your best-informed paragraph guess for item 15 now, flag it on screen, and start Passage 3 immediately to preserve its budget.",
                            [
                                (
                                    "Re-read all seven paragraphs of Passage 2 from start to finish until you locate item 15 with certainty, even if it takes seven more minutes.",
                                    "再烧 7 分钟会把 Passage 3 全部 14 道题压缩到仅剩 17 分钟，为了 1 分赌丢第三篇 4～5 分得不偿失。",
                                    "slow_reflex",
                                ),
                                (
                                    "Leave item 15 completely blank on the answer sheet and promise yourself you will fill it in after the invigilator calls time at sixty minutes.",
                                    "60:00 停笔令响起后继续动笔涂卡属于考场违纪且机考直接锁屏交卷，严禁留白等停笔后补填。",
                                    "slow_reflex",
                                ),
                                (
                                    "Skip the five Word-Bank Summary gaps in Passage 3 altogether and spend all twenty-four minutes reading Passage 3 slowly without checking prompts.",
                                    "裸读抽象长文不挂题干探针且放弃最易定位的 Summary 题组，违背平行阅读与产出比原则。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "36:00 恰处 P2→P3 交接红线（标准 35:00）：第 15 题已触发 90 秒止损阈值，先行填上排除已明确密集出题段后的最优猜测并立刻开拔 P3，才能守住后 14 题基本盘。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir13_s3_d2",
                "tierLabel": "locate",
                "branchTag": "stoploss_90s",
                "errorTags": ["synonym_paraphrase", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "带词库 Summary 双筛速斩：海岸盐沼护路堤生态工程（词性 + 同义换血）",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Along low-lying coastal railways in East Anglia, rising winter storm surges increasingly undercut Victorian masonry seawalls. "
                        "Rather than pouring ever-higher concrete parapets that reflect wave energy downward and scour beach sand away, "
                        "civil engineers restored wide tidal salt marshes seaward of the tracks in 2021. "
                        "Dense mats of marsh reeds and sea grasses trap suspended estuary silt around their tangled roots. "
                        "This natural buffer steadily raises mudflat elevation while dissipating up to sixty percent of incoming wave force before water reaches the railway embankment."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "erosion",
                        "sediment",
                        "barriers",
                        "velocity",
                        "concrete",
                        "impact",
                    ],
                    "template": (
                        "Restoring coastal salt marshes in front of East Anglian rail lines proved more sustainable than raising rigid walls. "
                        "Tangled marsh plants capture drifting river [0] to build up mudflat height and absorb over half of approaching wave [1] ahead of the tracks."
                    ),
                    "answers": [["sediment"], ["impact"]],
                    "explanation": (
                        "带词库 Summary 两步精准锁定："
                        "空 [0] `capture drifting river [0]` 对位原文 `trap suspended estuary silt`（拦截悬浮河口淤泥），词库中 `silt` 的精准上位同义名词为 `sediment`；"
                        "空 [1] `absorb over half of approaching wave [1]` 对位原文 `dissipating up to sixty percent of incoming wave force`（消解六成波浪冲击力），词库中 `wave force` 同义名词为 `impact`。"
                    ),
                },
            },
            {
                "drillId": "ir13_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "stoploss_90s",
                "errorTags": ["tfng_overinference", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "双锚夹层 45 秒止损实操：拒绝为不存在的比较翻遍全篇",
                    "passage": (
                        "[Sentence 1] In 2019, Stockholm's municipal ferry service retrofitted three archipelago passenger boats with lightweight carbon-fibre hulls and fast-charging lithium batteries. "
                        "[Sentence 2] Harbour charging gantries replenish battery banks during twelve-minute passenger turnarounds at central quays. "
                        "[Sentence 3] Winter ice trials in 2021 confirmed that electric ferries required thin steel bow shields to prevent drift ice from scratching carbon-fibre laminates."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir13_s3_d3_q1",
                            "In an ordered statement set, item six matches Sentence 1 ('2019 carbon-fibre hulls') and item eight matches Sentence 3 ('2021 steel bow shields'). Item seven states: 'Charging gantries in central Stockholm run entirely on municipal hydroelectric power.' After checking Sentence 2 for forty seconds, what is the disciplined move?",
                            "Mark item 7 NOT GIVEN at once—Sentence 2 notes charging speed without naming the power source.",
                            [
                                (
                                    "Mark Q7 as TRUE because Sweden generates abundant hydroelectric power according to general geographic knowledge.",
                                    "致命常识脑补：即使现实中瑞典水电丰富，文本夹层未作任何电源声明也严禁凭课外背景判 TRUE。",
                                    "tfng_overinference",
                                ),
                                (
                                    "Mark Q7 as FALSE because lithium ferry batteries cannot be charged using municipal hydroelectric grids.",
                                    "原文只字未提电网电源构成，既未肯定也未否定水电供电，判 FALSE 属于无据反推。",
                                    "tfng_overinference",
                                ),
                                (
                                    "Spend four minutes re-reading later paragraphs after Sentence 3 in hopes of finding a hidden footnote on hydroelectricity.",
                                    "Q6 与 Q8 已把正序 Q7 严丝合缝夹死在第 2 句，越过 Q8 往后大海捞针直接违背 90 秒止损纪律。",
                                    "slow_reflex",
                                ),
                            ],
                            "Q6（第 1 句）与 Q8（第 3 句）构成铁壁夹层：第 2 句只讲 12 分钟快充周转，未提电力来源，40 秒直接锁死 NOT GIVEN。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir13_s3_d4",
                "tierLabel": "transform",
                "branchTag": "endgame_triage",
                "errorTags": ["reading_anchor_miss", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "终局 60 秒硬锚闪电摘分：古罗马火山灰海工混凝土自愈机制（原文原词）",
                    "variant": "note",
                    "source": "reading",
                    "passage": (
                        "Modern Portland-cement breakwaters reinforced with steel bars often crumble within fifty years as saltwater corrodes internal metal. "
                        "By contrast, plain Roman harbour piers cast two millennia ago with volcanic ash and quicklime have grown stronger under relentless Mediterranean waves. "
                        "High-resolution X-ray microscopy in 2023 revealed that hot mixing left tiny white lime pellets embedded throughout the mortar. "
                        "Whenever wave stress opens hairline cracks, infiltrating seawater dissolves these calcium-rich pockets and crystallises fibrous minerals that seal fissures automatically."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "template": (
                        "Roman Marine Concrete Self-Healing Notes:\n"
                        "• Unlike modern concrete piers weakened by corroding internal [0], ancient ash-lime harbours endure for millennia.\n"
                        "• Seawater entering microscopic fractures reacts with trapped lime pockets to grow [1] that plug cracks naturally."
                    ),
                    "answers": [["steel", "metal"], ["minerals"]],
                    "explanation": (
                        "终局抢分示范（双空 <60 秒）："
                        "空 [0] 抓首句对比锚 `corrodes internal...`，语法需不可数名词，直接抽取原词 `metal`（或首句同指的 `steel`）；"
                        "空 [1] 抓末句动作 `crystallises fibrous ____ that seal fissures automatically`，对位 `grow ____ that plug cracks naturally`，精准抽取核心复数名词 `minerals`！"
                    ),
                },
            },
            {
                "drillId": "ir13_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "endgame_triage",
                "errorTags": ["slow_reflex", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "终局 150 秒残局 ROI 排序决策",
                    "passage": (
                        "Two minutes and thirty seconds remain on the computer-delivered IELTS Reading clock, with four items still unanswered in Passage 3. "
                        "Items 35 and 36 are single-word note gaps anchored directly to the 1884 Glasgow cable tunnel in the third paragraph. "
                        "Item 38 is a writer-stance statement containing the absolute phrase 'the sole cause' anchored to Dr Foster in the fifth paragraph. "
                        "Item 40 is a global multiple-choice question asking which option best summarises the writer's overall argument across the entire passage."
                    ),
                    "questions": [
                        make_mcq_question(
                            "ir13_s3_d5_q1",
                            "Which execution sequence maximises your expected raw score before the timer reaches zero?",
                            "Harvest items 35–36 via '1884 Glasgow' first, check item 38 around Dr Foster next, and select item 40 before time expires.",
                            [
                                (
                                    "Read Paragraphs A through G slowly from the top to answer Q40 perfectly, leaving Q35, Q36, and Q38 unanswered when the screen locks.",
                                    "150 秒不可能重新精读完七段抽象长文，拿全部剩余时间赌 1 分全局单选而白丢 3 分局部快题极不划算。",
                                    "slow_reflex",
                                ),
                                (
                                    "Spend two full minutes dissecting every complex clause in Paragraph E first, leaving items 35–36 until the final seconds.",
                                    "先在第五段复杂长难句上耗尽两分钟会导致来不及回第三段提取 1884 Glasgow 铁锚旁的两道单字原词实分。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Leave Q38 and Q40 unselected so the scoring engine calculates accuracy only from questions you deliberately clicked.",
                                    "雅思按答对总题数计原始分（分母恒为 40），不存在“不选就不计入分母”的豁免规则，留空必亏。",
                                    "tfng_overinference",
                                ),
                            ],
                            "按单位秒数拿分确定性排序：一级铁锚原词填空（Q35–Q36，稳拿 2 分）→ 带人名+绝对词的局部 YNNG（Q38，快拿 1 分）→ 全局主旨单选保底落子（Q40，零空置）。",
                        )
                    ],
                },
            },
            {
                "drillId": "ir13_s3_d6",
                "tierLabel": "transform",
                "branchTag": "pacing_15_20_25",
                "errorTags": ["reading_anchor_miss", "tfng_overinference", "synonym_paraphrase"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "285 词全技能综合限时靶场：1714 远洋经度悬赏与哈里森双金属航海钟（1:1:1 TFNG + 立场单选）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "Following a catastrophic naval shipwreck off the rocky coast of Cornwall in 1707, the British Parliament passed the Longitude Act of 1714. "
                                "The statute offered twenty thousand pounds to anyone who could pinpoint a ship's east-west position at sea within half a degree. "
                                "Leading royal astronomers insisted the solution lay in celestial lunar-distance tables rather than workshop machinery. "
                                "They dismissed mechanical clocks because temperature swings and rolling decks caused ordinary pendulum timepieces to gain or lose minutes every day."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Self-taught Yorkshire carpenter John Harrison spent four decades tackling those physical distortions through material ingenuity rather than astronomical calculation. "
                                "His compact fourth sea watch sailed aboard a royal naval frigate on an official trial voyage to Jamaica in 1761. "
                                "Inside the casing, Harrison paired brass and steel strips to form a temperature-compensating bimetallic curb that counteracted spring expansion. "
                                "He also fitted tiny diamond pallet stones to minimise gear friction without liquid lubricants that thickened in chilly Atlantic gales."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Upon reaching Port Royal after eighty-one days at sea, Harrison's pocket-sized chronometer had drifted by barely five seconds, easily beating Parliament's half-degree threshold. "
                                "Even so, commissioners on the Board of Longitude delayed awarding the full monetary prize for years after the voyage. "
                                "They demanded exhaustive strip-down blueprints and independent workshop copies built by rival London watchmakers. "
                                "Only then would the board accept that such accuracy stemmed from reproducible engineering principles rather than an unrepeatable artisan fluke."
                            ),
                        },
                    ],
                    "questions": [
                        {
                            "qId": "ir13_s3_d6_q1",
                            "qType": "tfng",
                            "qTypeLabel": "正序轨 · TFNG 判断",
                            "prompt": "Conventional pendulum clocks proved unreliable aboard ocean vessels partly because ship motion and changing temperatures disrupted their timekeeping.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 0,
                            "explanation": "A 段末句 `temperature swings and rolling decks caused ordinary pendulum timepieces to gain or lose minutes every day` 与题干完全一致（TRUE）。",
                        },
                        {
                            "qId": "ir13_s3_d6_q2",
                            "qType": "tfng",
                            "qTypeLabel": "正序夹层 · 止损判 NG",
                            "prompt": "John Harrison sourced the diamond stones for his fourth sea watch from Amsterdam gem merchants prior to the 1761 voyage.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 2,
                            "explanation": "【夹层 45 秒止损】Q1 在 A 段末句，Q3 在 B 段末分句（油液遇冷变稠）；夹层 B 段虽提到 `used diamond pallet stones`，但只字未提钻石购自阿姆斯特丹宝石商，秒判 NOT GIVEN！",
                        },
                        {
                            "qId": "ir13_s3_d6_q3",
                            "qType": "tfng",
                            "qTypeLabel": "正序轨 · TFNG 判断",
                            "prompt": "Harrison's fourth sea watch relied on heavy applications of liquid oil to keep internal gears running smoothly during cold Atlantic storms.",
                            "options": ["TRUE", "FALSE", "NOT GIVEN"],
                            "correctIndex": 1,
                            "explanation": "B 段末句明确写明 `minimise friction without liquid lubricants that thickened in chilly Atlantic gales`（无需在寒冷大西洋大风中会变稠的液体润滑油），与 relied on heavy applications of liquid oil 直接相反（FALSE）。",
                        },
                        _make_passage_mcq(
                            "ir13_s3_d6_q4",
                            "高阶指代与机构动机单选",
                            "Why did the Board of Longitude hesitate to pay Harrison the full reward immediately after the 1761 Jamaica trial?",
                            "They demanded drawings and replica watches proving his accuracy came from repeatable engineering.",
                            [
                                "His fourth watch missed Parliament's half-degree accuracy requirement by more than five minutes at Port Royal.",
                                "Royal astronomers proved that bimetallic brass-and-steel strips corroded irreversibly during eighty-one days at sea.",
                                "Harrison refused to allow his pocket chronometer aboard the naval frigate for official Caribbean testing.",
                            ],
                            "C 段第二句：`demanding exhaustive strip-down blueprints and independent workshop copies to verify that this remarkable accuracy stemmed from reproducible engineering principles rather than an unrepeatable artisan fluke`。",
                        ),
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir13_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "pacing_15_20_25",
                "errorTags": ["reading_anchor_miss", "synonym_paraphrase", "subject_reversal"],
                "drill": {
                    "kind": "multi_question_passage",
                    "title": "Stage 4 终局总验收（一）：275 词全真多维平行阅读（芬兰地下花岗岩洞跨季储热供暖）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": (
                                "High-latitude Nordic cities experience a stark seasonal mismatch between renewable energy supply and household thermal demand across the calendar year. "
                                "Summer brings nineteen hours of daily sunshine when domestic heating demand drops near zero, whereas dark January freezes strain municipal power grids just as solar output vanishes. "
                                "To bridge this six-month gap without vast chemical battery banks, municipal utilities around Helsinki have repurposed massive unlined caverns blasted deep inside stable Precambrian granite bedrock. "
                                "Originally excavated to store strategic oil reserves during the twentieth century, these vast rock halls now serve clean district heating networks."
                            ),
                        },
                        {
                            "label": "B",
                            "text": (
                                "Throughout bright summer afternoons, surplus wind electricity and industrial waste heat from urban data centres warm millions of cubic metres of water. "
                                "That hot water stays sealed inside pressurized subterranean chambers carved thirty metres below sea level beneath coastal districts. "
                                "Because surrounding crystalline granite conducts heat sluggishly and overlying rock pressure prevents water boiling even at one hundred and forty degrees Celsius, thermal losses over an entire autumn remain below ten percent."
                            ),
                        },
                        {
                            "label": "C",
                            "text": (
                                "Energy economist Dr Sofia Lincoln praises cavern thermal storage for decoupling winter district heating from volatile fossil-fuel imports, yet she stops short of recommending the model universally. "
                                "Subsurface rock conditions vary dramatically across continental capitals outside Scandinavia. "
                                "Cities underlain by fractured limestone or shallow sandy aquifers, she cautions, would face prohibitive concrete-lining bills and groundwater heat leakage, making cavern storage a geologically selective triumph rather than a portable blueprint."
                            ),
                        },
                    ],
                    "questions": [
                        _make_passage_mcq(
                            "ir13_s4_d1_q1",
                            "跨句外壳指代追踪",
                            "What does 'this six-month gap' in the first section refer to?",
                            "The seasonal imbalance between abundant summer solar energy and peak winter heating demand.",
                            [
                                "A half-year construction delay caused when municipal crews blasted unlined caverns beneath Helsinki.",
                                "The six-month lifespan of chemical battery banks exposed to sub-zero Nordic January weather.",
                                "An administrative dispute between regional data centres and Helsinki district-heating boards.",
                            ],
                            "回退一句绑定首段对比命题：夏季日照充沛却无采暖需求 vs 一月严寒急需供暖时太阳能归零的半年错位。",
                        ),
                        _make_passage_mcq(
                            "ir13_s4_d1_q2",
                            "物理机制因果细节",
                            "Why can water stored inside deep granite caverns reach 140 degrees Celsius without turning into steam?",
                            "High pressure from the weight of overlying bedrock suppresses boiling inside sealed chambers.",
                            [
                                "Engineers add anti-boil mineral brines recovered from data-centre cooling towers every summer.",
                                "Thick concrete cavern linings chill outer water layers below one hundred degrees throughout autumn.",
                                "Sluggish granite conductivity releases excess steam safely into shallow sandy aquifers above.",
                            ],
                            "正序定位 B 段末句：`overlying rock pressure prevents water boiling even at one hundred and forty degrees Celsius`。",
                        ),
                        _make_passage_mcq(
                            "ir13_s4_d1_q3",
                            "学者分寸与适用边界",
                            "Why does Dr Sofia Lincoln describe granite cavern thermal storage as 'a geologically selective triumph'?",
                            "It works brilliantly in solid granite but becomes too costly and leaky in porous or cracked ground.",
                            [
                                "It reduces fossil-fuel imports only during mild winters when January temperatures stay above freezing.",
                                "It requires rare volcanic heat sources found exclusively beneath Helsinki and Reykjavik.",
                                "It forces municipal utilities to shut down urban data centres throughout dark winter months.",
                            ],
                            "紧抓 C 段 `stops short of recommending the model universally` 后的解释：破碎石灰岩或浅层含水砂层城市面临高昂混凝土衬砌费与地下水漏热，故仅在特定致密花岗岩地质下成功。",
                        ),
                    ],
                },
            },
            {
                "drillId": "ir13_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "endgame_triage",
                "errorTags": ["synonym_paraphrase", "reading_anchor_miss"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Stage 4 终局总验收（二）：带词库 Summary 精准收官（衔接 20 分钟整篇靶场）",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Urban freight depots increasingly shift overnight parcel sorting from suburban motorway sheds into underused underground car parks beneath central railway stations. "
                        "Electric vans bring consolidated pallets before dawn, while daytime couriers complete final neighbourhood drops on pedal-assisted cargo cycles. "
                        "Transport audits across Paris and Amsterdam confirmed that converting subterranean parking decks cut daytime kerbside lorry congestion by forty-two percent and spared municipalities the ecological cost of paving greenfield farmland on city fringes."
                    ),
                    "wordLimit": "ONE WORD ONLY",
                    "wordBank": [
                        "traffic",
                        "countryside",
                        "timetables",
                        "emissions",
                        "basements",
                        "platforms",
                    ],
                    "template": (
                        "Repurposing underused station [0] as micro-logistics hubs enables electric vans and cargo cycles to share city deliveries. "
                        "Audits in Paris and Amsterdam showed the model reduced daytime lorry [1] along kerbs and protected outer agricultural land from development."
                    ),
                    "answers": [["basements"], ["traffic"]],
                    "explanation": (
                        "全工具箱收官核验："
                        "空 [0] `underused station [0]` 对位首句 `underused underground car parks beneath central railway stations` / `subterranean parking decks`，词库精准复数名词为 `basements`；"
                        "空 [1] `reduced daytime lorry [1] along kerbs` 对位末句 `cut daytime kerbside lorry congestion`，词库中 `congestion` 的同义不可数名词为 `traffic`。"
                    ),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir13_1",
                "cardType": "rule",
                "ruleTitleZh": "全卷 60 分钟 15-20-25 阶梯配速与零誊写加时红线",
                "coreFormula": "Clock 15:00 结清P1 -> Clock 35:00 结清P2 -> 留25m攻坚P3 | 零额外涂卡时间，每篇完结当场录妥答案",
                "pitfallSummaryZh": "阅读 40 题每题同为 1 分且 60:00 到点即收卷锁屏；严禁在 P1 恋战超 18 分钟，严禁把答案全攒在草稿上等最后两分钟抄卡。",
                "remediationRoute": {
                    "unitId": "IR13",
                    "atomId": "atom:ielts:reading_ir13",
                    "stageIndex": 2,
                    "sliceId": "ir13_sl1_pacing_15_20_25",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR13&stage=2",
                    "labelZh": "回看 IR13 15-20-25 阶梯配速与止损总纲切片",
                },
                "variants": [
                    make_variant(
                        "ir13_dep1_v1",
                        "为什么雅思阅读全卷绝不能采用 20-20-20 平均分配，而必须执行 15-20-25 阶梯递增配速？",
                        "P1 具象定位可快斩，而 P3 满布指代、名词化与学者保留态度，需留足 25 分钟攻坚",
                        [
                            (
                                "因为 Passage 3 一共有 20 道题，题量是 Passage 1 的两倍以上，所以必须多分配 10 分钟",
                                "三篇题量基本均衡（通常为 13+13+14=40 题），多留时间是因为 P3 语义抽象度与逻辑链复杂度更高。",
                                "tfng_overinference",
                            ),
                            (
                                "因为 Passage 3 每道题原始分值高达 2 分，而 Passage 1 每道题只算 0.5 分，前篇做错不心疼",
                                "阅读全卷 40 题原始分完全等值（1 题 = 1 分），P1 快斩是为了在不丢基础分前提下给 P3 腾空间。",
                                "tfng_overinference",
                            ),
                            (
                                "因为留出最后 5 分钟是为了在 60 分钟考试结束铃响后从容把整卷答案誊写到纸质答题卡上",
                                "考试结束铃响后严禁继续涂卡，每篇的时间预算内部本身就已包含当场录妥答案的 30 秒。",
                                "slow_reflex",
                            ),
                        ],
                        "15m 拿下具象 P1、20m 平行清掉 P2，才能在 35:00 准时带着充沛脑力与 25m 预算从容拆解 P3。",
                    ),
                    make_variant(
                        "ir13_dep1_v2",
                        "纸笔与机考雅思阅读中，关于答案录入时机最安全的考场操作规范是？",
                        "每完结一组或一篇当场录妥答案并核题号，绝不拖到最后两分钟集中搬运",
                        [
                            (
                                "把 40 道题答案先全部用铅笔轻轻记在阅读题册封面上，等 60 分钟计时结束后的 10 分钟加时再涂卡",
                                "混淆了听力与阅读规则：阅读零额外誊写时间，留在题册上的答案一律零分。",
                                "slow_reflex",
                            ),
                            (
                                "遇到吃不准的题先在答题卡上彻底空出那一行不涂，导致后面题号顺延往上顶格填涂",
                                "跳空不占位极易引发毁灭性的整列题号错位串行（15 题以后全错），纠结题必须先填暂定解占位。",
                                "slow_reflex",
                            ),
                            (
                                "每选出一个字母就停下来反复擦改三次以上，直到确信卷面没有任何橡皮痕迹才看下一题",
                                "单题过度擦改内耗会严重拖慢推进节奏，暂定解配题册星号标记即可。",
                                "slow_reflex",
                            ),
                        ],
                        "“当组落袋 + 纠结题先填最优解占位并做标记”既防终局来不及涂卡，又彻底杜绝答题卡错行灾难。",
                    ),
                    make_variant(
                        "ir13_dep1_v3",
                        "开考钟走到 16:30 时，Passage 1 仅剩第 13 题找不到头绪，此时最理性的止损切篇动作是？",
                        "在 30 秒内依据已锁定区间填上最高胜率选项（机考打 Flag），确保 17:00 前正式进入 Passage 2",
                        [
                            (
                                "不惜耗到第 25 分钟也要把第 13 题翻个底朝天，认为第一篇拿不到满分后面两篇做再好也没用",
                                "满分执念是考场头号杀手：多烧 8 分钟只争最多 1 分，却会让 P3 损失 4～6 分保底分。",
                                "slow_reflex",
                            ),
                            (
                                "直接把 Passage 2 整篇 13 道题跳过不做，先去啃最抽象的 Passage 3 来追回刚才超支的 90 秒",
                                "超支仅 90 秒完全在可控缓冲内，慌乱跳过中等难度的 P2 反而自乱阵脚。",
                                "slow_reflex",
                            ),
                            (
                                "将第 13 题留空，同时把已做完的 Q1–Q12 重新逐题核对一遍以平复紧张情绪",
                                "已实证锁定的题目无需重复内耗核对，且绝不可留空白格。",
                                "slow_reflex",
                            ),
                        ],
                        "单篇超时 1～2 分钟立刻拉响止损铃：填最优解切篇，绝不让小误差滚成跨篇时间雪崩。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir13_2",
                "cardType": "rule",
                "ruleTitleZh": "双锚夹层 90 秒止损判 NG 与终局 3 分钟 ROI 抢分铁律",
                "coreFormula": "上下锚已封口 + 60~90s无比较/因果 = 果断落子NG | 终局3m：具象硬锚填空 > 有界判断 > 全局单选(40格0空置)",
                "pitfallSummaryZh": "试图通读全文去“证明一句话没被提过”是考场最大时间黑洞；最后 3 分钟死磕 1 道全局标题单选而空着 2 道硬锚原词填空是典型资源倒挂。",
                "remediationRoute": {
                    "unitId": "IR13",
                    "atomId": "atom:ielts:reading_ir13",
                    "stageIndex": 2,
                    "sliceId": "ir13_sl2_stoploss_90s",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR13&stage=2",
                    "labelZh": "回看 IR13 90 秒止损铁律与终局抢分切片",
                },
                "variants": [
                    make_variant(
                        "ir13_dep2_v1",
                        "正序判断题中，Q31 在 C 段第 1 句解出，Q33 在 C 段第 4 句解出；夹在中间的第 2–3 句提到了两种疫苗冷藏盒的保温时长，而 Q32 断言“甲盒生产成本低于乙盒”。核查第 2–3 句 60 秒确认无价格信息后，标准操作是？",
                        "立即拍板 NOT GIVEN 转向 Q34，绝不为缺失的成本对比跨段重读",
                        [
                            (
                                "既然保温时长更久通常意味着材料更贵，凭工业常识推断甲盒成本一定更高，于是填 FALSE",
                                "把保温时长自行脑补换算成制造成本高低，踩中了最经典的比较级过度推理陷阱。",
                                "tfng_overinference",
                            ),
                            (
                                "暂时跳过 Q32 不填，花 5 分钟把全文所有带数字的句子重新排查一遍确认有没有隐藏价格",
                                "正序 Q31 与 Q33 已将 Q32 物理封死在 C 段第 2–3 句内，跨段重搜纯属浪费 5 分钟。",
                                "slow_reflex",
                            ),
                            (
                                "只要第 2–3 句同时出现了甲盒与乙盒两个专有名词，不用看有没有提成本就直接填 TRUE",
                                "两比较对象同场出现但比较维度（成本 vs 保温时长）被偷换，正是标准 NOT GIVEN 设题模板。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "双锚封口 + 对象出场但比较维度缺失 = 教科书级 NOT GIVEN，60 秒果断止损即是高手直觉。",
                    ),
                    make_variant(
                        "ir13_dep2_v2",
                        "距全卷收卷仅剩最后 2 分钟，你还剩 2 道带人名年份的局部填空（Q37–Q38）和 2 道长选项全文观点单选（Q39–Q40）未完成。如何操作能使最终得分期望最大化？",
                        "前 80 秒扫人名年份抽原词拿下两道填空，后 40 秒填满单选零留空",
                        [
                            (
                                "把 120 秒全用来精读 Q39 的四个四十词长选项，让 Q37、Q38 和 Q40 三道题空着交卷",
                                "单题分值相同，用全部残余时间去博 1 道低胜率长单选而放弃 2 道高确定性原词填空严重亏本。",
                                "slow_reflex",
                            ),
                            (
                                "四道题全部留空不填，认为空着比猜错更能体现严谨学术态度且不会拉低卷面印象分",
                                "阅读完全按客观答对题数计分，既无卷面印象分也无猜错倒扣分，留白等于白扔保底概率分。",
                                "tfng_overinference",
                            ),
                            (
                                "定位到人名年份句后匆忙把前置形容词与核心名词两词一并抄入 Q37–Q38，忽略题头 ONE WORD ONLY 上限",
                                "终局抢分时最易漏看 ONE WORD ONLY 字数上限而多抄前置修饰词，超字数在判分中会直接归零。",
                                "listening_wordlimit",
                            ),
                        ],
                        "残局先摘低垂硬果（硬锚填空 40 秒 1 分），再吃无扣分保底红利，绝不把格子空着带出考场。",
                    ),
                    make_variant(
                        "ir13_dep2_v3",
                        "做带词库的 Summary Completion（A–H 选词填空，非原文原词直抄）时，避免在近似词间纠结超时的最快双筛顺序是？",
                        "先按空格语法槽位筛出合乎词性褒贬的候选词，再回定位句做同义二选一",
                        [
                            (
                                "不看 Summary 空格前后的语法词性，把 A–H 八个词依次塞进原文定位句里看哪个长得最像原词",
                                "带词库 Summary 专考同义词或上下义替换，死找长得像原词的词反而容易撞上跨句拼贴毒饵。",
                                "reading_anchor_miss",
                            ),
                            (
                                "把整个 Passage 3 从第一句翻译到最后一句，做完全部八百词精译笔记后再回来看词库 A–H",
                                "Summary 通常只浓缩连续 1～2 个自然段，全文逐句精译会直接击穿 25 分钟单篇时间上限。",
                                "slow_reflex",
                            ),
                            (
                                "只看词根词义与原文接近就不顾空格冠词槽位选入错词性同根词，或未按指令填写词库字母代号",
                                "词库常同时埋伏同根名词与形容词，不卡语法词性或不看清填字母指令极易白丢分。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "词性褒贬初筛（砍掉 70% 词库项）+ 定位句谓语同义对位，把烧脑八选一秒降为清爽二选一。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(_SOURCE),
}

UNITS: List[Dict[str, Any]] = [IR10, IR11, IR12, IR13]

__all__ = [
    "SHARD_ID",
    "TARGET_PACK_KEY",
    "IR10",
    "IR11",
    "IR12",
    "IR13",
    "UNITS",
]
