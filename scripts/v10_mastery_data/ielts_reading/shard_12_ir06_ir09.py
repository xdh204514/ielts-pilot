# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Reading Mastery Shard (`shard_12_ir06_ir09.py`)
==================================================================================

Covers 4 canonical IELTS Reading strategy units (`IR06`–`IR09`):
  - IR06: List of Headings (`matching_headings` + diagnostic `mcq_single`)
  - IR07: Which paragraph contains... (`matching` with `preserveOptionOrder=True` + diagnostic `mcq_single`)
  - IR08: Researcher opinions & feature classification (`matching` + diagnostic `mcq_single`)
  - IR09: Single MCQ distractor moulds & global attitude/purpose (`100%` `mcq_single`)
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

ROOT = Path(__file__).resolve().parent.parent.parent.parent
SCRIPTS_DIR = ROOT / "scripts"
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from v10_mastery_data._shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_variant,
)

SHARD_ID = "shard_12_ir06_ir09"
TARGET_PACK_KEY = "ielts_reading_course"

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "前往雅思阅读整篇双栏靶场检验配对与单选排雷",
    "descriptionZh": "在多题型组合阅读篇章中实战检验乱序配对顺扫与单选干扰项剥离效率。",
    "targetHash": "#/benchmark/ielts/reading?sub=arena",
    "estimatedMinutes": 20,
}


# =============================================================================
# IR06 — List of Headings (matching_headings + diagnostic mcq_single)
# =============================================================================
UNIT_IR06: Dict[str, Any] = {
    "unitId": "IR06",
    "atomId": "atom:ielts:reading_ir06",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 6,
    "code": "IR06",
    "titleZh": "段落标题配对（List of Headings）：段核转折锁重心与局部细节诱饵剥离",
    "subtitleZh": "破除“只读首句定主旨”的机械套路：抓二句转折重心、砍单句举例诱饵、划除已选防连环塌方",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.6"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么死背“首尾句定主旨”口诀，遇到 List of Headings 还是会连错三段？",
        "scenarioContextZh": "学术段落极爱在首句先摆出传统观念当靶子，第二句立刻用 However 推翻；或者在段中用 For instance 举一个吸睛的城市案例——只盯首句或被专名例子吸引，就会精准踩进出题人埋好的两个冗余假标题！",
        "contrastivePair": {
            "wrongSentence": "只看首句 Traditionally planners widened motorways -> 秒选含 motorway expansion 的背景靶子标题",
            "wrongNoteZh": "忽略了紧接第二句 Yet longitudinal congestion audits reveal，把作者要批驳的旧背景误当成全段主旨。",
            "rightSentence": "Check whether sentence two introduces a contrast signal before matching the paragraph core to an abstract heading.",
            "rightNoteZh": "首句之后必扫二三句转折词；有转折锁转折后新论断，无转折再核对后文是并列支撑还是单句举例。",
        },
        "cognitiveInsightZh": "做 List of Headings 先在标题清单划掉例子词、圈出各标题的【差异核心名词与褒贬极性】；进段落永远执行“首句定话题 -> 二句查转折 -> 段中砍举例 -> 段尾验结论”四步筛查。",
        "entryQuickCheck": make_quick_check(
            "ir06_s1_qc",
            "某段首句写 'For decades, forestry officials believed clear-cutting dead pines prevented wildfires.'，第二句写 'However, field surveys now show standing deadwood retains moisture and slows flame spread.'，该段主旨标题应聚焦？",
            "新实地调查推翻了“皆伐枯松可防火”的传统林业认知",
            [
                (
                    "数十年来林业部门坚持皆伐枯死松树以遏制森林野火的历史原因",
                    "把首句用来欲扬先抑的旧观念靶子当成了全段主旨，完全无视第二句 However 的重心翻转。",
                    "ielts:reading_headings_trap",
                ),
                (
                    "松树树皮在夏季高温干旱期流失水分的具体植物生理化学过程",
                    "原文仅探讨保留枯木能锁水阻火，并未展开松树树皮夏季失水的微观生理化学机理。",
                    "tfng_overinference",
                ),
                (
                    "各国林业管理机构全面禁止商业木材采伐的最新环保立法进程",
                    "将保留枯木的生态发现凭空夸大为全面立法禁止商业伐木，属于无中生有的极端外推。",
                    "absolute_modifier",
                ),
            ],
            "首句 For decades... believed 是典型的欲扬先抑旧背景，第二句 However, field surveys now show 才是统摄全段的真正重心。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir06_sl1_pivot_override",
                "branchTag": "pivot_override",
                "badge": "阅读机制 1",
                "headlineZh": "二句转折夺权律：However / Yet / Nevertheless 直接接管全段重心",
                "explanationZh": "当首句出现 Traditionally / Early engineers assumed / At first glance 等旧背景标志，且第二或第三句出现 However / Yet / Nevertheless 时，首句即沦为铺垫靶子，真标题必须概括转折后的新论断及后文证据。",
                "formulaText": "首句旧观念铺垫 + 二句 However/Yet/Nevertheless 新发现 => 砍首句靶子项，锁转折后核心主张",
                "contrastivePair": {
                    "wrongSentence": "首句 'At first glance, desalinating seawater seems endlessly abundant.' -> 错选 'The limitless potential of ocean desalination'",
                    "wrongNoteZh": "At first glance 已暗示表象假象，抢选首句原词直接掉进反面靶子陷阱。",
                    "rightSentence": "Locate the second-sentence pivot and summarise the ecological cost argument that governs the rest of the paragraph.",
                    "rightNoteZh": "紧盯第二句 Yet concentrated brine discharge suffocates seabed life，全段都在讲高盐卤水排放的生态代价。",
                },
                "microCheck": make_quick_check(
                    "ir06_s2_qc1",
                    "段落前两句为：'Early museum conservators sealed oil paintings inside airtight glass cases to block dust. Nevertheless, trapped moisture inside unventilated frames accelerated canvas rot.' 最匹配的标题是？",
                    "An unintended flaw in an early method of protecting artworks",
                    [
                        (
                            "How museum conservators eliminated airborne dust across gallery halls",
                            "只截取了首句防尘初衷且篡改为彻底消除展厅粉尘，漏掉了 Nevertheless 后的画布腐烂核心。",
                            "ielts:reading_headings_trap",
                        ),
                        (
                            "Why modern art galleries have replaced oil paintings with digital displays",
                            "数位屏幕替代油画在段落中毫无依据，属于脱离文本话题的凭空编造。",
                            "tfng_overinference",
                        ),
                        (
                            "Financial penalties imposed on museums with damp storage basements",
                            "把画框内湿气致腐偷换为地下库房受潮罚款，偏离了密封玻璃罩保护法的缺陷主旨。",
                            "reading_anchor_miss",
                        ),
                    ],
                    "首句介绍早期密封防尘做法，第二句 Nevertheless 揭示湿气滞留反而加速画布腐烂，对应“早期艺术品保护法的意外缺陷”。",
                ),
            },
            {
                "sliceId": "ir06_sl2_abstract_vs_detail",
                "branchTag": "abstract_vs_detail",
                "badge": "阅读机制 2",
                "headlineZh": "上位统摄 vs 单句举例毒饵：带 For instance 专名数字的标题十有八九是局部陷阱",
                "explanationZh": "出题人最爱把段落中后部 For example / In one Bristol trial 里的醒目地名、百分比或具体物种写成一个极好认的假标题；真标题往往用抽象上位名词（financial hurdles / seasonal adaptation）统摄全段。",
                "formulaText": "单句例子专名复现 = 局部细节诱饵（果断排除） | 抽象上位范畴词统摄全段 = 真标题",
                "contrastivePair": {
                    "wrongSentence": "段中一句 'For example, ferries in Oslo cut harbour noise by forty percent.' -> 错选 'How Oslo ferries reduced harbour noise'",
                    "wrongNoteZh": "奥斯陆渡轮只是支撑“电动船舶生态收益”的单一论据，不能代表整段其他港口与海洋哺乳动物的内容。",
                    "rightSentence": "Discard headings built around a single illustrative city and select the broader category covering the whole paragraph.",
                    "rightNoteZh": "剥离 For example 单句专名，选择统摄全段的上位概括标题 Wider acoustic benefits of electric shipping。",
                },
                "microCheck": make_quick_check(
                    "ir06_s2_qc2",
                    "某段用四句话论述“古罗马引水渠凭精密坡度无需水泵长途输水”，仅末句举例 'In southern France, one stone channel dropped just seventeen centimetres per kilometre.'，正确标题应选？",
                    "Engineering precise gradients to transport water through gravity alone",
                    [
                        (
                            "Repairing damaged stone channels across rural southern France today",
                            "抓着末句举例地名 southern France 编造当代维修工程，犯了以偏概全兼偷换时态的双重错误。",
                            "ielts:reading_detail_decoy",
                        ),
                        (
                            "Why Roman engineers abandoned stone channels in favour of iron pumps",
                            "与全段“无需水泵仅靠精密重力坡度输水”的核心事实完全相反。",
                            "subject_reversal",
                        ),
                        (
                            "A statistical comparison of rainfall levels across French river valleys",
                            "把末句每公里下降十七厘米的坡度数据曲解为法国河谷降雨量统计对比。",
                            "listening_distractor",
                        ),
                    ],
                    "末句法国南部的十七厘米坡度只是印证前文精密重力输水原理的单句实例，真标题必须概括全段工程机制。",
                ),
            },
            {
                "sliceId": "ir06_sl3_extra_heading_prune",
                "branchTag": "extra_heading_prune",
                "badge": "阅读机制 3",
                "headlineZh": "冗余标题预划差异词与即时划除：切断 `i..vii` 配 4 段时的连环错选",
                "explanationZh": "List of Headings 永远多给 2～3 个冗余干扰项（要么拼贴首句旧靶子，要么截取单句例子，要么篡改褒贬极性如 obstacles vs breakthroughs）。读文前先圈出相似标题间的核心差异词，每确定一段立即划除该项。",
                "formulaText": "读前圈标题差异词（原因/代价/突破/方案） -> 逐段匹配核销 -> 严防两个相似标题因极性看反连错两题",
                "contrastivePair": {
                    "wrongSentence": "不划标题差异词直接通读全文，最后凭模糊印象把所有标题一口气填完",
                    "wrongNoteZh": "读完四段后记忆混杂，极易把讲“推广阻力”的段落错配给讲“技术突破”的近义话题标题。",
                    "rightSentence": "Underline contrasting nouns such as obstacles versus breakthroughs across the heading list before reading Paragraph A.",
                    "rightNoteZh": "先锁标题极性差异词，每读完一段立刻趁记忆最鲜活时二选一核定并划掉已用标题。",
                },
                "microCheck": make_quick_check(
                    "ir06_s2_qc3",
                    "标题库同时出现 'i. Technical breakthroughs in wave power' 与 'iv. Economic obstacles slowing wave power adoption'。若某段通篇分析海上电缆维护昂贵与保险费高企，应如何判别？",
                    "锁极性差异词 Economic obstacles，选 iv 并顺手认清 i 是反向冗余诱饵",
                    [
                        (
                            "看到段中出现海底电缆等工程专业名词，不核对高昂成本的负面语境就直接归入 Technical breakthroughs 选 i",
                            "只看海底电缆等工程名词而忽略维护昂贵与高额保费的负面极性，极易把经济阻力误选为技术突破。",
                            "ielts:reading_headings_trap",
                        ),
                        (
                            "先不选该段，等把整篇文章八百词全部默译完再回头凭整体感觉二选一",
                            "拖延到全文读完再选会让各段细节互相串味，大幅增加回读返工的时间损耗。",
                            "slow_reflex",
                        ),
                        (
                            "因为段落里没出现 Economic 原词而直接同时排除 i 和 iv 两个标题",
                            "电缆维护昂贵与高额保费正是 Economic obstacles 的下义具象展开，找原词会错失同义统摄。",
                            "synonym_paraphrase",
                        ),
                    ],
                    "同话题成对标题靠核心评价词决胜：高昂海缆维护费与保费精准归入上位词 Economic obstacles，故选 iv。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir06_we_tidal_energy",
            "modality": "reading",
            "title": "河口潮汐拦河坝与模块化水下涡轮段落主旨慢镜头剥离",
            "questionTypeLabel": "List of Headings (Paragraph Core & Decoy Stripping)",
            "contextPassageOrTranscript": "For much of the late twentieth century, coastal planners regarded massive concrete tidal barrages stretched across entire estuaries as the most dependable way to harvest predictable marine power. However, decades of river-flow monitoring and capital cost audits have forced energy ministries to reconsider this grand engineering model. Blocking an estuary mouth alters tidal flushing cycles, trapping fine silt behind the dam wall and submerging coastal mudflats that feed migrating wading birds. Concrete sluice walls also block upstream salmon migration routes and reduce natural oxygen mixing across sheltered inner bays. Equally troubling for treasury officials, constructing a full-span concrete barrage demands up to twelve years of upfront capital expenditure before a single megawatt reaches the national grid. For example, feasibility reviews along the Severn Estuary repeatedly stalled once independent economists calculated the multi-billion-pound debt interest accrued during construction. Private utility funds likewise withdrew support when salt-spray maintenance estimates doubled the projected lifetime cost per unit of electricity. Consequently, marine engineers have shifted investment towards modular underwater turbines anchored to narrow seabed channels, which generate steady tidal electricity while leaving shipping lanes and estuary wildlife corridors largely undisturbed. Individual turbine units can furthermore be winched to the surface for routine servicing within hours without halting power generation across neighbouring seabed frames.",
            "questionStem": "Choose the most accurate heading for this paragraph from the five headings below.",
            "options": [
                "i. Long-standing engineering confidence in full-estuary concrete barrages",
                "ii. How migrating wading birds adapt their diet along the Severn Estuary",
                "iii. Ecological and financial drawbacks prompting a shift towards modular turbines",
                "iv. A government ban on all marine renewable energy trials in coastal waters",
                "v. Calculating daily megawatt output across narrow European shipping lanes",
            ],
            "answerSummaryZh": "正确标题为 iii：首句旧观念被第二句 However 推翻，段中并列阐述淤泥毁湿地（生态弊端）与十二年巨额建设债息（财务弊端），段尾 Consequently 引出转向模块化水下涡轮的结论。",
            "steps": [
                {
                    "stepId": "ir06_we_st1",
                    "stepBadge": "第 1 步 · 查二句转折砍旧靶子",
                    "instructionZh": "首句 For much of the late twentieth century 铺垫传统大坝观，第二句 However... forced energy ministries to reconsider 瞬间夺过全段重心，先砍首句靶子标题 i。",
                    "focusHighlights": [
                        {"text": "However, decades of river-flow monitoring and capital cost audits have forced energy ministries to reconsider", "role": "signal", "label": "二句转折夺权"},
                        {"text": "Blocking an estuary mouth alters tidal flushing cycles", "role": "verb", "label": "生态弊端分论点"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "标题 i", "trapTypeZh": "首句旧背景靶子", "reasonZh": "仅复述二十世纪末对混凝土拦河坝的传统信心，正是第二句 However 否定重审的对象。"},
                    ],
                },
                {
                    "stepId": "ir06_we_st2",
                    "stepBadge": "第 2 步 · 剥除 For example 局部细节毒饵",
                    "instructionZh": "识别段后部 For example 引出的 Severn Estuary 只是用来佐证“十二年前期资本与债息高昂”的单句例子，连同无中生有的禁令项一并排除。",
                    "focusHighlights": [
                        {"text": "Equally troubling for treasury officials", "role": "signal", "label": "并列财务弊端"},
                        {"text": "For example, feasibility reviews along the Severn Estuary repeatedly stalled", "role": "modifier", "label": "单句举例论据"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "标题 ii", "trapTypeZh": "单句专名细节诱饵", "reasonZh": "借 Severn Estuary 与前句涉禽拼贴出“涉禽调整食谱”，既属局部细节又篡改了湿地被淹的语境。"},
                        {"label": "标题 iv", "trapTypeZh": "极端禁令无中生有", "reasonZh": "原文是转向更灵活的水下模块化涡轮，绝非政府全面禁止海洋可再生能源试验。"},
                        {"label": "标题 v", "trapTypeZh": "局部词汇错位拼贴", "reasonZh": "把 megawatt 与末句 shipping lanes 强行拼成“计算航道日发电量”，全段根本未做该测算。"},
                    ],
                },
                {
                    "stepId": "ir06_we_st3",
                    "stepBadge": "第 3 步 · 统合双弊端与段尾 Consequently 收束",
                    "instructionZh": "把段中“生态淤积 + 财务重负”与段尾 Consequently 转向 modular underwater turbines 合并对位，锁定上位统摄标题 iii。",
                    "focusHighlights": [
                        {"text": "Consequently, marine engineers have shifted investment towards modular underwater turbines", "role": "verb", "label": "段尾结论收束"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir06_we_st3_qc",
                        "在该段中，'Equally troubling for treasury officials' 与段尾 'Consequently' 构成的段落推进逻辑是？",
                        "并列补齐生态与财政双重缺陷后，顺势导出转向模块化涡轮的工程新方向",
                        [
                            (
                                "彻底推翻前一句关于泥滩涉禽的生态担忧，证明财务收益远大于环境代价",
                                "Equally troubling 表示“同样令人担忧”的递进并列关系，而非推翻前一句生态弊端。",
                                "ielts:reading_headings_trap",
                            ),
                            (
                                "说明财政部官员决定追加巨额预算在塞文河口修建全跨度混凝土大坝",
                                "塞文河口可行性评估因巨额债务利息一再搁浅，并非追加预算强行兴建混凝土大坝。",
                                "subject_reversal",
                            ),
                            (
                                "证明模块化水下涡轮在航运与野生动物保护方面存在与拦河坝完全相同的弊病",
                                "末句明确指出模块化涡轮几乎不干扰航道与河口野生动物走廊，与大坝弊病截然相反。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "Equally troubling 将生态弊端与财政弊端并列合并，Consequently 总结工程界因此转向模块化涡轮，完整对应标题 iii。",
                    ),
                    "takeawayRuleZh": "首句有旧年代词必盯第二句转折；段中有 For example 必跳过专名看前句论点；段尾有 Consequently 必核对标题是否涵盖最终走向。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir06_s3_d1",
                "tierLabel": "locate",
                "branchTag": "pivot_override",
                "errorTags": ["ielts:reading_headings_trap", "synonym_paraphrase"],
                "drill": {
                    "kind": "matching_headings",
                    "title": "三段主旨配对：二句转折夺权与段尾结论收束（高层交错层压木结构建筑）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Building safety regulators in the twentieth century routinely restricted timber frames to low-rise suburban houses out of fear that wood would burn unpredictably. However, controlled furnace tests on thick cross-laminated timber panels have overturned those longstanding fire assumptions. When exposed to intense heat, the outer layer of compressed spruce forms a dense carbonised char barrier that insulates the structural core and maintains load-bearing strength for over two hours.",
                        },
                        {
                            "label": "B",
                            "text": "Manufacturing engineered timber beams in automated factories also transforms inner-city construction logistics. Because wall and floor panels arrive pre-cut with millimetre precision, small crane crews can assemble an eight-storey apartment block in half the schedule required for poured concrete. Noise complaints and heavy lorry deliveries drop sharply across surrounding residential streets.",
                        },
                        {
                            "label": "C",
                            "text": "At first glance, harvesting millions of spruce trees for urban towers might appear to accelerate forest depletion. Yet lifecycle carbon audits stipulate that timber skyscrapers only deliver genuine climate benefits when logs come from certified plantations where felled plots are replanted immediately. Without strict forestry oversight, surging urban demand could degrade fragile northern ecosystems.",
                        },
                    ],
                    "items": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                    ],
                    "options": [
                        "Faster and quieter urban assembly enabled by prefabricated wood panels",
                        "Why twentieth-century fire codes permanently banned suburban wooden houses",
                        "Laboratory evidence disproving traditional fears about timber fire resistance",
                        "Strict sustainable forestry conditions required for genuine carbon gains",
                        "How heavy concrete lorries damaged historic streets across northern cities",
                    ],
                    "answer": [2, 0, 3],
                    "explanation": "Paragraph A 首句旧限令被第二句 However... overturned those longstanding fire assumptions 推翻，全段聚焦炭化层耐火实验证据，配索引 2；Paragraph B 首句总领工厂预制木板改造市区施工物流（工期减半、噪音与重卡锐减），配索引 0；Paragraph C 由 At first glance + Yet 转折指出唯有严格认证补植的林场才能兑现碳减排效益，配索引 3。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
                },
            },
            {
                "drillId": "ir06_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "abstract_vs_detail",
                "errorTags": ["ielts:reading_detail_decoy", "ielts:reading_headings_trap"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "剥离单句专名举例诱饵与上位抽象标题辨析",
                    "passage": "Urban acoustic ecologists have discovered that high-frequency noise from compressed-air braking systems on commuter trains masks the echolocation calls of insect-eating bats along railway corridors. Deprived of clear sonar feedback, several bat species avoid hunting near busy tracks even where railway hedges teem with moths. For instance, summer detector surveys beside a suburban rail line in Bristol recorded seventy percent fewer brown bat feeding buzzes within fifty metres of braking zones than along quiet canal towpaths nearby.",
                    "questions": [
                        make_mcq_question(
                            "ir06_s3_d2_q1",
                            "Which heading best captures the main idea of this paragraph rather than a local supporting detail?",
                            "How industrial railway sounds disrupt nocturnal bat foraging behaviour",
                            [
                                (
                                    "Why canal towpaths in Bristol attract larger moth populations than hedges",
                                    "不仅抓取末句举例地名 Bristol 以偏概全，还捏造了“运河边飞蛾比铁道树篱更多”的虚假对比。",
                                    "ielts:reading_detail_decoy",
                                ),
                                (
                                    "A successful acoustic barrier trial along Bristol suburban commuter lines",
                                    "死盯末句专名 Bristol 编造隔音屏试验成功，而原文仅用布里斯托尔监测数据佐证蝙蝠觅食受阻。",
                                    "ielts:reading_detail_decoy",
                                ),
                                (
                                    "Replacing compressed-air train brakes to protect endangered urban insects",
                                    "把铁路高频刹车声干扰食虫蝙蝠回声定位，歪曲为“更换列车刹车以保护濒危城市昆虫”。",
                                    "subject_reversal",
                                ),
                            ],
                            "首二句点明全段核心机制：通勤列车压缩空气刹车的高频噪音掩盖回声定位、阻碍蝙蝠夜间觅食；末句 Bristol 70% 数据仅为 For instance 单句例证。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
                },
            },
            {
                "drillId": "ir06_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "extra_heading_prune",
                "errorTags": ["ielts:reading_headings_trap", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "成对近义冗余标题极性与范围核销",
                    "passage": "Marine biologists once assumed that reef-building corals could thrive only in sunlit tropical lagoons warmed by equatorial currents. Over the past two decades, however, remotely operated submersibles have mapped sprawling cold-water coral mounds at depths exceeding four hundred metres off the outer Scottish islands. Lacking photosynthetic algae, these deep-sea polyps capture drifting organic particles carried by brisk North Atlantic bottom currents, creating complex limestone habitats for juvenile cod and deep-water sponges.",
                    "questions": [
                        make_mcq_question(
                            "ir06_s3_d3_q1",
                            "Which heading accurately summarises this paragraph while avoiding opening-hook and extreme-claim decoys?",
                            "Thriving deep-water coral ecosystems discovered far beyond tropical seas",
                            [
                                (
                                    "Why reef-building corals depend exclusively on warm sunlit tropical lagoons",
                                    "直接照抄首句 once assumed 的过时旧假设当主旨，被第二句 however 深海测绘事实彻底推翻。",
                                    "ielts:reading_headings_trap",
                                ),
                                (
                                    "Commercial cod fishing restrictions around the outer Scottish islands",
                                    "抓住末句 juvenile cod 局部名词虚构商业捕鳕禁令，段落完全未涉及渔业管制政策。",
                                    "tfng_overinference",
                                ),
                                (
                                    "How photosynthetic algae adapted to survive four hundred metres underwater",
                                    "末句明确写明 Lacking photosynthetic algae（不含光合藻类），该项与原文事实正面相悖。",
                                    "subject_reversal",
                                ),
                            ],
                            "首句旧观念（仅限热带浅海）被第二句 however 推翻，后文阐述苏格兰外海四百米深处冷水珊瑚群落及其捕食成礁机制。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
                },
            },
            {
                "drillId": "ir06_s3_d4",
                "tierLabel": "transform",
                "branchTag": "abstract_vs_detail",
                "errorTags": ["ielts:reading_detail_decoy", "ielts:reading_headings_trap"],
                "drill": {
                    "kind": "matching_headings",
                    "title": "6 选 3 冗余标题剥离实战（天然冰贸易、机械制冷车厢与生鲜供应链重塑）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Before mechanical refrigeration existed, nineteenth-century ports relied on vast winter ice harvests cut from frozen lakes in Norway and New England. Packed in pine sawdust inside double-hulled sailing ships, blocks of natural ice travelled thousands of kilometres to cool breweries and fish markets in London, Singapore, and Havana.",
                        },
                        {
                            "label": "B",
                            "text": "Early railway engineers tried cooling meat wagons with melting ice chests, yet uneven airflow still caused frequent spoilage on long summer journeys. The decisive breakthrough arrived in the 1880s when compact ammonia-compression chillers maintained uniform subzero temperatures across insulated rail carriages regardless of outside heat.",
                        },
                        {
                            "label": "C",
                            "text": "Reliable chilled transport reshaped agricultural geography across entire continents. Livestock slaughterhouses no longer needed to sit beside crowded metropolitan markets; instead, processing plants relocated hundreds of kilometres inland to cattle pastures. For instance, ranching towns in Argentina and regional hubs in Queensland expanded rapidly once chilled beef shipments reached European dining tables intact.",
                        },
                    ],
                    "items": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                    ],
                    "options": [
                        "An engineering advance that overcame early rail cooling limitations",
                        "Why pine sawdust failed to prevent ice blocks melting at sea",
                        "A long-distance maritime trade built around harvested winter ice",
                        "How Argentine ranching towns funded European railway companies",
                        "Geographical shifts in food processing driven by dependable cold transport",
                        "Health regulations closing nineteenth-century inner-city fish markets",
                    ],
                    "answer": [2, 0, 4],
                    "explanation": "Paragraph A 概述十九世纪挪威与新英格兰天然冬冰跨洋海运贸易，配索引 2（排除曲解松木锯末失效的索引 1）；Paragraph B 先提早期冰厢气流不均致腐，再点明 1880 年代氨压缩制冷突破，配索引 0；Paragraph C 首二句点明可靠冷链重塑农业与屠宰加工地理布局（末句阿根廷与昆士兰仅为 For instance 举例，排除索引 3 细节捏造项），配索引 4。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir06_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "extra_heading_prune",
                "errorTags": ["ielts:reading_headings_trap", "ielts:reading_detail_decoy"],
                "drill": {
                    "kind": "matching_headings",
                    "title": "7 选 4 综合迁移实战：室内垂直农业光谱调控、能耗瓶颈与废热协同",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Stacked indoor vertical farms were initially hailed by venture investors as an effortless answer to global grain shortages. Yet agronomic audits soon demonstrated that growing staple crops such as wheat or rice indoors under artificial lighting consumes far too much electricity to compete economically with open-field agriculture.",
                        },
                        {
                            "label": "B",
                            "text": "Within controlled chambers, plant scientists can fine-tune red and blue LED wavelengths to steer leaf thickness, vitamin content, and harvest timing with remarkable accuracy. Closed hydroponic loops recirculate nutrient water directly to exposed roots, cutting freshwater consumption by over ninety percent compared with conventional irrigated fields.",
                        },
                        {
                            "label": "C",
                            "text": "To offset high electricity bills, viable commercial operators focus on perishable high-margin crops whose consistent purity commands premium prices. For example, a facility in Edinburgh supplies sterile medicinal herbs with guaranteed active-compound levels to pharmaceutical laboratories throughout the year.",
                        },
                        {
                            "label": "D",
                            "text": "The next frontier lies in coupling urban vertical farms with neighbouring municipal infrastructure rather than running them as isolated warehouses. Pilot greenhouses in Stockholm now capture low-grade waste heat vented by underground data centres to warm germination trays while feeding excess humidity back into district heating networks.",
                        },
                    ],
                    "items": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                        "Paragraph D",
                    ],
                    "options": [
                        "Precision control over plant traits and water use in indoor chambers",
                        "Why pharmaceutical laboratories in Edinburgh stopped importing outdoor herbs",
                        "Energy costs that rule out indoor farming for basic staple grains",
                        "Integrating indoor farms with urban waste-heat systems for mutual efficiency",
                        "An effortless indoor solution that has ended global wheat shortages",
                        "Targeting high-value specialist crops to make indoor facilities profitable",
                        "Government subsidies lowering electricity tariffs for Stockholm data centres",
                    ],
                    "answer": [2, 0, 5, 3],
                    "explanation": "Paragraph A 首句风投吹捧被第二句 Yet 推翻，核心指出高昂电耗令小麦水稻等主粮无法在室内经济种植（配索引 2，排除首句假靶子索引 4）；Paragraph B 并列阐述红蓝 LED 光谱精准调控作物性状与闭环水培节水超九成（配索引 0）；Paragraph C 首句总领聚焦高利润高纯度特种作物对冲电费，末句爱丁堡药草只是单句例证（配索引 5，排除细节诱饵索引 1）；Paragraph D 论述垂直农场与城市数据中心余热基础设施耦合协同（配索引 3，排除捏造电价补贴的索引 6）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir06_1",
                "cardType": "rule",
                "ruleTitleZh": "List of Headings 段核定位铁律：首句查旧背景靶子，二句抓转折夺权，段尾验结论收束",
                "coreFormula": "Traditionally/Once assumed + 二句 However/Yet/Nevertheless => 必砍首句项，锁转折后新主张",
                "pitfallSummaryZh": "严禁读完第一句看到原词重合就草率秒选；学术段落最常用“首句立旧靶 + 二句转折立真核”诱捕急性子考生。",
                "remediationRoute": {
                    "unitId": "IR06",
                    "atomId": "atom:ielts:reading_ir06",
                    "stageIndex": 2,
                    "sliceId": "ir06_sl1_pivot_override",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR06&stage=2",
                    "labelZh": "回看 IR06 二句转折夺权与潮汐工程慢镜头切片",
                },
                "variants": [
                    make_variant(
                        "ir06_dep1_v1",
                        "段落首句写 'Conventional pavements are engineered to shed rainwater into storm drains as rapidly as possible.'，第二句写 'Yet impermeable tarmac overwhelms Victorian sewers and starves urban aquifers.'，选标题应锁？",
                        "传统快排铺装引发的排涝与地下水枯竭弊端",
                        [
                            (
                                "市政工程师如何通过常规沥青路面实现雨水极速排空的技术优势",
                                "将首句铺垫的常规路面做法误作全段褒义主旨，忽略了第二句 Yet 揭示的压垮下水道与断绝地下水补给弊端。",
                                "ielts:reading_headings_trap",
                            ),
                            (
                                "维多利亚时代地下砖石排水管道的建筑美学与历史文物保护价值",
                                "抓住第二句局部定语 Victorian sewers 无端发散到建筑美学与文物保护，彻底偏离路面水文主旨。",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "政府立法要求全国所有新建住宅小区彻底拆除地下雨水排放管网",
                                "段落在反思不透水路面的弊端，从未提及立法拆除全部地下雨水管网的极端举措。",
                                "absolute_modifier",
                            ),
                        ],
                        "首句陈述常规快排路面设计，第二句 Yet 点明不透水柏油路压垮老旧管网并使地下含水层断水，重心完全落在转折后的负面后果。",
                        example_sentence="Yet impermeable tarmac overwhelms old sewers and starves urban aquifers during heavy storms.",
                        example_zh="然而在暴雨期间，不透水柏油路会令老旧下水道超负荷，并切断城市地下含水层的补给。",
                    ),
                    make_variant(
                        "ir06_dep1_v2",
                        "做 List of Headings 时，若某段无任何转折词，首句提出抽象论点，第二至四句分别列举两项实验数据，末句以 Consequently 重申技术应用价值，标题应如何匹配？",
                        "首尾呼应合并提取抽象核心，忽略段中具体实验百分比细节",
                        [
                            (
                                "专门挑选包含第三句具体实验百分比数字与测试城市名的标题项",
                                "段中实验百分比与城市名仅服务于支撑首尾论点，含单句具体数字的标题属于典型局部细节诱饵。",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "机械套用“首句必是假靶子”口诀直接划掉首句总论点，仅凭段中某项实验器材名词去配标题",
                                "无转折词的顺承段首句恰恰是真总起句，盲目套用转折段口诀砍掉首句会误入段中局部细节陷阱。",
                                "ielts:reading_headings_trap",
                            ),
                            (
                                "只看第四句末尾最后一个名词短语去标题库里寻找一模一样的原词",
                                "只盯局部原词极易错选拼贴干扰项，必须对首句总论点与 Consequently 结论做上位同义统摄。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "无转折顺承段遵循“首句立论 + 论据支撑 + Consequently 收束”，首尾合并即可精准锁定上位概括标题。",
                    ),
                    make_variant(
                        "ir06_dep1_v3",
                        "面对 7 个备选标题配 4 个段落（含 3 个冗余干扰项），最高效的读前预处理动作是？",
                        "先划掉标题中的虚词，圈出各标题核心差异名词与正负评价极性词",
                        [
                            (
                                "先把 7 个英文标题逐字工整默译成中文写在草稿纸上再开始看第一段",
                                "逐字笔译标题会白白耗费宝贵审题时间，只需圈出 obstacles / breakthroughs 等核心差异词即可。",
                                "slow_reflex",
                            ),
                            (
                                "只圈出每个标题里共同重复的全文大主题词，忽略各标题间真正的范围与极性差异限定词",
                                "全文共享的大主题词在多数标题与段落中均会复现，毫无区分度，不圈差异限定词极易混淆近义标题。",
                                "reading_anchor_miss",
                            ),
                            (
                                "优先把字数最长、带有具体年代和城市专有名词的标题提前内定为必选真解",
                                "带具体城市或单一年代的具象长标题往往是截取段中某一句例子的局部诱饵，而非全段统摄主旨。",
                                "ielts:reading_detail_decoy",
                            ),
                        ],
                        "预先圈出各标题的差异重心词与褒贬极性（如风险 vs 突破），每读完一段即可快速做二选一排除并划销已选项。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir06_2",
                "cardType": "rule",
                "ruleTitleZh": "List of Headings 局部诱饵剥离律：单句举例专名必弃，上位范畴统摄必留",
                "coreFormula": "For instance/One case in [City] 专名复现标题 = 局部毒饵 | 抽象上位词统摄多句 = 真解",
                "pitfallSummaryZh": "标题里越是出现段落中某一句好找的大写城市名、年份或单一物种，越要核查它是否只占全段四分之一篇幅；局部论据绝不能篡位当全段标题。",
                "remediationRoute": {
                    "unitId": "IR06",
                    "atomId": "atom:ielts:reading_ir06",
                    "stageIndex": 2,
                    "sliceId": "ir06_sl2_abstract_vs_detail",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR06&stage=2",
                    "labelZh": "回看 IR06 上位统摄标题 vs 单句举例诱饵切片",
                },
                "variants": [
                    make_variant(
                        "ir06_dep2_v1",
                        "某段共五句：前三句讲“医院病房引入自然采光与静音地板可缩短术后康复周期”，后两句写 'In Glasgow, one refurbished surgical wing cut patient stays by two days.'，应排除哪类假标题？",
                        "排除专讲格拉斯哥外科病房翻修工程的局部案例标题",
                        [
                            (
                                "排除概括“物理病房环境优化促进患者术后恢复”的抽象上位标题",
                                "该抽象上位标题恰恰统摄了全段采光、静音与格拉斯哥实证，正是标准正确答案而非干扰项。",
                                "synonym_paraphrase",
                            ),
                            (
                                "只保留同时包含 Glasgow 与 two days 两个原文精准信息的标题",
                                "格拉斯哥与缩短两天仅属后两句单点例证，选它就掉进了“只见树木不见森林”的局部细节陷阱。",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "排除所有未出现 hospital floors 原词的标题，只认原词重合项",
                                "静音地板只是环境改造的并列要素之一，真标题常以 interior design improvements 等上位词概括。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "Glasgow 翻修案例仅用于实证前三句的“医院声光环境改善加速康复”总论点，带单一城市专名的标题属典型局部诱饵。",
                    ),
                    make_variant(
                        "ir06_dep2_v2",
                        "当你在 Paragraph B 已经无比确信选定了标题 iv，接下来进 Paragraph C 前必须立刻做的防错动作是？",
                        "在备选清单中清晰划除标题 iv，避免后续段落受其二次干扰",
                        [
                            (
                                "保留标题 iv 不做任何标记，因为 List of Headings 经常允许同一标题重复配两段",
                                "混淆了题型规则：List of Headings 每一段主旨唯一，绝不会两段共用同一标题（不同于段落细节配对的 NB）。",
                                "ielts:reading_headings_trap",
                            ),
                            (
                                "顺手把与标题 iv 含有相同主题名词的其他未读标题也全部一并划掉",
                                "同主题不同极性的标题（如第 B 段讲技术优势、第 D 段讲推广成本阻力）很可能归属后文其他段落，不可盲目连坐划除。",
                                "ielts:reading_headings_trap",
                            ),
                            (
                                "立刻停下来回头把 Paragraph A 和 Paragraph B 重新逐词精译核对三遍",
                                "毫无必要的反复回读会打断阅读节奏并耗尽后续细节题与单选题的作答时间。",
                                "slow_reflex",
                            ),
                        ],
                        "List of Headings 每段对应唯一标题，确认一段即划掉一项能令剩余候选池逐段缩小，显著降低后半程认知负荷。",
                    ),
                    make_variant(
                        "ir06_dep2_v3",
                        "原文段落同时提到了①冷库电费、②港口冷藏集装箱租金、③冷链卡车司机短缺，最契合的上位主旨标题用词是？",
                        "Supply-chain expenses and logistical bottlenecks in cold storage",
                        [
                            (
                                "Recruiting long-distance lorry drivers across European container ports",
                                "仅截取第三个并列分项“卡车司机短缺”以偏概全，遗漏了冷库电费与集装箱租金两大成本要素。",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "How solar panels eliminated electricity bills for harbour warehouses",
                                "不仅只盯电费单点，还捏造了“太阳能板彻底免除港口仓库电费”的虚假内容。",
                                "tfng_overinference",
                            ),
                            (
                                "Standardising shipping container dimensions during the twentieth century",
                                "把冷藏集装箱租金偷换为二十世纪集装箱尺寸标准化历史，完全背离冷链成本与瓶颈主题。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "电费与集装箱租金归入上位词 expenses，司机短缺归入 logistical bottlenecks，并列分项必须由高一层的范畴词统摄。",
                        example_sentence="Rising cold-storage expenses and driver shortages continue to strain perishable food logistics.",
                        example_zh="不断攀升的冷库成本与司机短缺持续给生鲜食品物流带来压力。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Reading IR06"),
}


# =============================================================================
# IR07 — Which paragraph contains... (matching with preserveOptionOrder=True)
# =============================================================================
UNIT_IR07: Dict[str, Any] = {
    "unitId": "IR07",
    "atomId": "atom:ielts:reading_ir07",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 7,
    "code": "IR07",
    "titleZh": "乱序段落细节信息配对（Which paragraph contains...）：抽象题干逆向还原与后置顺扫",
    "subtitleZh": "戒掉拿抽象词满篇乱跳：先把外壳元名词拆成具象线索，再排到同篇最后借“段为单位”一次清盘",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.7"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么遇到 Which paragraph contains... 第一题就去全文找 explanation 原词，结果把整篇文章重读四遍还超时？",
        "scenarioContextZh": "这类题彻底乱序、专考段中某一句被高度抽象包装的细节（如 an unexpected limitation），还常带 NB 允许同一段落连中两题！如果把它排在第一顺位逐题扫全文，20 分钟配速当场崩盘。",
        "contrastivePair": {
            "wrongSentence": "看见第 14 题 'an account of an accidental discovery' 就从 A 段到 G 段逐行找 accidental 和 discovery 原词",
            "wrongNoteZh": "原文写的是 by sheer chance noticed fungus dissolving plastic，抽象外壳词在原文根本不会原样出现！",
            "rightSentence": "Unpack abstract meta-nouns into concrete signals first, defer the set until ordered questions finish, and sweep remaining paragraphs once.",
            "rightNoteZh": "先拆具象画面（偶然撞见/意外副产物），先做同篇填空判断摸清段落地图，最后按段核对剩余题干一次收网。",
        },
        "cognitiveInsightZh": "破解段落细节配对三把钥匙：①【脱壳还原】把 `a reference to / a comparison / a drawback` 还原成原文会写的数字、对比连词或失败后果；②【后置顺扫】同篇永远最后做它；③【破除均摊】见 `NB` 敢于一段双选、过渡段零选。",
        "entryQuickCheck": make_quick_check(
            "ir07_s1_qc",
            "当一篇阅读同时配有“第 14–17 题 Which paragraph contains...”与“第 18–22 题 Summary 填空 + 第 23–26 题 TFNG 判断”时，最省时的实战做题顺序是？",
            "先拆 14–17 题核心词留印象，优先做完顺序排列的填空与判断，最后回扫段落配对",
            [
                (
                    "严格按试卷题号从第 14 题开始，每看一道段落细节题就把全文 A 至 G 段从头通读一遍",
                    "4 道乱序题逐道通读全文等于把八百词长文重复刷 4 遍，是阅读做不完题的头号时间黑洞。",
                    "slow_reflex",
                ),
                (
                    "只看每段第一句主旨句就给第 14–17 题秒选答案，绝不阅读段落中间的具体细节句",
                    "把段落细节配对误当成了 List of Headings！细节配对恰恰常藏在段落中后部的转折句或实验补充句里。",
                    "ielts:reading_paragraph_match",
                ),
                (
                    "看到题干提示 NB You may use any letter more than once 时，依然强制保证 A/B/C/D 每段各选一次",
                    "强行一比一均摊选项违背 NB 命题铁律——带 NB 时几乎必有一段命中两题且至少有一段零命中。",
                    "ielts:reading_paragraph_match",
                ),
            ],
            "顺序题（填空/判断）会自然帮你读透大半文章并建立段落地图，最后顺扫未读角落核对 14–17 题可将回读量压缩七成。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir07_sl1_meta_unpack",
                "branchTag": "meta_noun_unpack",
                "badge": "阅读机制 1",
                "headlineZh": "抽象外壳名词逆向具象化（Meta-Noun Unpacking）：找“画面信号”不找外壳词",
                "explanationZh": "题干开头的 `an explanation of / a comparison between / an unexpected limitation / examples of` 属于出题人套上去的元语言外壳：explanation 对应原文 `because / due to / trigger`；comparison 对应 `whereas / twice as... as`；examples (复数！) 对应至少两个具体并列实例。",
                "formulaText": "a comparison -> 扫对比词与双对象 | examples (复数) -> 扫 ≥2 个具体专名/物种 | limitation -> 扫转折负向词",
                "contrastivePair": {
                    "wrongSentence": "题干 'examples of industries damaged by river silt' -> 选只提到单一水电站受损的段落",
                    "wrongNoteZh": "漏看了复数 examples of industries！原文必须列举至少两个不同行业（如内河航运与鲑鱼养殖场）才算命中。",
                    "rightSentence": "Translate plural meta-nouns such as examples or figures into concrete multi-item cues before scanning each paragraph.",
                    "rightNoteZh": "复数元名词强制要求原文出现两个及以上下义具体实例，单点提及段往往是干扰项。",
                },
                "microCheck": make_quick_check(
                    "ir07_s2_qc1",
                    "题干要求定位 'a comparison between traditional kiln bricks and compressed earth blocks in humid weather'，原文哪句构成真正命中？",
                    "Whereas kiln-fired bricks resisted monsoon rain, unstabilised earth blocks softened along exposed walls.",
                    [
                        (
                            "Local masons have produced compressed earth blocks across river valleys for over three centuries.",
                            "仅单独介绍压缩土砖的历史渊源，既无传统烧结砖对照，也未涉及潮湿气候表现。",
                            "ielts:reading_paragraph_match",
                        ),
                        (
                            "Firing clay bricks inside coal kilns consumes substantial thermal energy during winter months.",
                            "只谈烧结砖冬季耗煤量大，缺少与压缩土砖的横向比较及潮湿天气维度。",
                            "reading_anchor_miss",
                        ),
                        (
                            "Builders plan to test waterproof lime coatings on compressed earth walls next humid season.",
                            "仅提未来打算在潮湿季测试石灰防水涂层，完全没有与传统窑烧砖做性能对比。",
                            "tfng_overinference",
                        ),
                    ],
                    "Whereas 构成显性双对象对比（kiln-fired bricks vs earth blocks），monsoon rain 对位 humid weather，精准还原 a comparison between。",
                ),
            },
            {
                "sliceId": "ir07_sl2_nb_multihit",
                "branchTag": "nb_multihit",
                "badge": "阅读机制 2",
                "headlineZh": "NB 复选信号与“一段双功能”识别：打破每段平分一题的强迫症",
                "explanationZh": "只要指令印有 `NB You may use any letter more than once`，十有八九存在某个信息高密度段同时承担两个不同功能（例如前半段算经济账对应 financial cost，后半段转折讲零件腐蚀对应 technical drawback），而铺垫过渡段则一题不中。",
                "formulaText": "见 NB 必警觉复选 => 同一段落前半句[历史/对比] + 后半句[局限/原因] = 合规双命中（切忌硬凑冷门空段）",
                "contrastivePair": {
                    "wrongSentence": "已经选过一次 Paragraph C，看到另一题证据也在 C 段却不敢再选 C，硬改选没选过的 Paragraph A",
                    "wrongNoteZh": "掉进“雨露均沾”心理陷阱，把本已答对的一题硬生生改成凑数错选。",
                    "rightSentence": "Verify each statement strictly against textual evidence and assign the same paragraph letter twice whenever NB appears.",
                    "rightNoteZh": "有 NB 时只认文本铁证：哪段同时具备两项独立证据链，就坦然填两次该段字母。",
                },
                "microCheck": make_quick_check(
                    "ir07_s2_qc2",
                    "指令带 NB。Paragraph B 前两句对比如今与 1990 年代海带养殖产量，末句指出暖流导致海带叶片在盛夏提前腐烂。该段可同时命中哪两道题干？",
                    "“近三十年养殖产量的今昔对比”与“海洋温度变化引发的季节性减产隐患”",
                    [
                        (
                            "因每段只能承担单一考点，只能任选其中一题填 B，另一题必须填尚未用过的 A 段",
                            "带 NB 时同一段落前半段做历史产量对比、末句点明暖流致腐隐患，正是典型的一段双命中设计。",
                            "ielts:reading_paragraph_match",
                        ),
                        (
                            "“海带提取物在医药胶囊制造中的商业利润”与“渔民申请政府海洋补贴的审批流程”",
                            "医药胶囊利润与政府补贴审批在 Paragraph B 的产量对比和盛夏腐烂描述中只字未提。",
                            "tfng_overinference",
                        ),
                        (
                            "“全球所有海域海带物种彻底灭绝的时间预测”与“1990 年代全面禁止近海养殖的法规”",
                            "盛夏叶片提前腐烂绝非全球海带彻底灭绝，1990 年代有产量数据也直接否定了全面禁养。",
                            "absolute_modifier",
                        ),
                    ],
                    "前半段今昔产量数据对应 comparison of output over time，末句暖流致夏季腐烂对应 seasonal vulnerability linked to warmer currents。",
                ),
            },
            {
                "sliceId": "ir07_sl3_last_batch_sweep",
                "branchTag": "deferred_sweep",
                "badge": "阅读机制 3",
                "headlineZh": "以段为纲逆向勾销法：读一段清一段，绝不拿单题满篇大海捞针",
                "explanationZh": "做完同篇顺序题后，把段落细节配对的 4 道题干浓缩成 4 个中文短标签列在旁侧（如：①偶然发现 ②造价对比 ③潮湿缺陷 ④未来扩建）。接着精读尚未摸透的段落，每读完一段就扫一眼这 4 个标签——有就勾销填字母，没有直接进下一段！",
                "formulaText": "Step 1 题干浓缩 4 个具象短标签 -> Step 2 后置按段顺读 -> Step 3 每读完一段对照 4 标签批量勾销",
                "contrastivePair": {
                    "wrongSentence": "按题号推进：拿着标签①扫完 A-E 五段，再拿标签②从 A 段重扫一遍 A-E 五段",
                    "wrongNoteZh": "以题为纲会导致每段被碎片化重扫四五次，不仅眼花漏看改写，还彻底打碎上下文理解。",
                    "rightSentence": "Condense all target statements into brief cue tags, then read each remaining paragraph once and check off every matching tag.",
                    "rightNoteZh": "以段为纲（Paragraph-by-Paragraph Sweep）保证每段最多只精读一次就能把藏在该段的一或两道题全部揪出。",
                },
                "microCheck": make_quick_check(
                    "ir07_s2_qc3",
                    "采用“以段为纲逆向勾销法”处理 5 个段落（A–E）配 4 道乱序细节题时，最规范的执行节奏是？",
                    "先把 4 道题脱壳记下 4 个核心特征词，再逐段阅读并每读完一段同时核对全部待选题干",
                    [
                        (
                            "不拆解 4 道题的抽象外壳词，直接拿着 a reference to 或 an explanation 等字面原词逐段扫读",
                            "元语言抽象外壳词几乎不会在原文原样重现，不预先还原为具象因果或数字信号必导致扫读脱靶。",
                            "synonym_paraphrase",
                        ),
                        (
                            "只要在某段看到与题干一模一样的单个实词，不读整句谓语逻辑就立刻填上该段字母",
                            "出题人常在非答案段埋入单个话题原词（如谈及 cost 却是讲成本已下降而非题干要求的成本阻碍），必须核实整句谓语。",
                            "reading_anchor_miss",
                        ),
                        (
                            "坚持以题为纲按第 1 题至第 4 题顺序推进，每找完一题都重新从 Paragraph A 首句扫到 Paragraph E",
                            "以题为纲逐道通扫五段会导致同一段落被碎片化重读四遍，大幅拉高漏看同义改写与超时的风险。",
                            "slow_reflex",
                        ),
                    ],
                    "先提炼 4 个具象特征标签建立检索雷达，再按段推进、读完一段批量比对 4 个标签，兼顾零回读与高准确率。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir07_we_fungal_panels",
            "modality": "reading",
            "title": "真菌菌丝隔音板四段乱序细节脱壳与 NB 双命中慢镜头",
            "questionTypeLabel": "Matching Information to Paragraphs (Preserve A–D Order)",
            "contextPassageOrTranscript": "Paragraph A: Acoustic engineers searching for low-carbon alternatives to petrochemical foam have turned to agricultural waste bound together by fungal root networks. Chopped hemp stalks are mixed with spores inside shallow moulds, where branching threads weave a lightweight slab within six days before low-temperature baking halts further growth. No synthetic glues or high-heat furnaces are required during this rapid biological moulding stage. Paragraph B: Laboratory reverberation tests in Cardiff showed that pressed fungal tiles absorbed mid-frequency office chatter more effectively than standard mineral-fibre ceiling boards of equal thickness, while costing thirty percent less to manufacture from local farm straw. However, early warehouse trials revealed an unexpected drawback when stacked pallets sat inside poorly ventilated coastal depots during damp autumn weeks: unpainted boards absorbed ambient moisture and sagged slightly along their edges. Paragraph C: Packaging designers first noticed the structural potential of dense fungal mats by sheer accident in 2009, when a forgotten tub of sawdust inoculated for mushroom cultivation dried into a rigid brick that survived being dropped onto a concrete floor. Paragraph D: Coating finished acoustic tiles with a thin breath-permeable beeswax emulsion now prevents edge sagging without blocking microscopic surface pores. Treated ceiling tiles have since passed three-year humidity trials in municipal swimming halls and busy railway ticket lobbies across western Britain.",
            "questionStem": "Which paragraph contains a reference to an unforeseen storage problem encountered under humid conditions?",
            "options": [
                "Paragraph A",
                "Paragraph B",
                "Paragraph C",
                "Paragraph D",
            ],
            "answerSummaryZh": "正确答案为 Paragraph B：题干抽象壳 an unforeseen storage problem... under humid conditions 精准还原为 B 段后半句 'early warehouse trials revealed an unexpected drawback... during damp autumn weeks: unpainted boards absorbed ambient moisture and sagged'。",
            "steps": [
                {
                    "stepId": "ir07_we_st1",
                    "stepBadge": "第 1 步 · 脱去题干抽象元名词外壳",
                    "instructionZh": "把 unforeseen storage problem（意外仓储问题）与 humid conditions（潮湿环境）拆解为原文具象画面：仓库/存放 + 潮湿空气/水汽 + 变形/损坏。",
                    "focusHighlights": [
                        {"text": "unforeseen storage problem encountered under humid conditions", "role": "object", "label": "题干抽象外壳"},
                        {"text": "early warehouse trials revealed an unexpected drawback", "role": "signal", "label": "B 段转折定位点"},
                    ],
                },
                {
                    "stepId": "ir07_we_st2",
                    "stepBadge": "第 2 步 · 排除偶然起源段与后续修补方案段",
                    "instructionZh": "核对其他段落核心功能：A 段讲六天制作工序，C 段讲 2009 年偶然摔不碎的意外发现（正向起源而非潮湿仓储缺陷！），D 段讲蜂蜡涂层解决方案。",
                    "focusHighlights": [
                        {"text": "by sheer accident in 2009", "role": "modifier", "label": "C 段偶然发现（非仓储缺陷）"},
                        {"text": "prevents edge sagging without blocking microscopic surface pores", "role": "verb", "label": "D 段修补方案（非发现问题）"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "Paragraph A", "trapTypeZh": "制作工序段", "reasonZh": "仅陈述麻秆混孢子六天成型及低温烘烤定型工艺，未提仓储受潮。"},
                        {"label": "Paragraph C", "trapTypeZh": "正向意外起源诱饵", "reasonZh": "by sheer accident 看似贴近 unforeseen，但讲的是偶然发现坚固砖块，与潮湿仓储缺陷无关。"},
                        {"label": "Paragraph D", "trapTypeZh": "事后改良对策诱饵", "reasonZh": "出现原词 edge sagging，但重心是涂蜂蜡“防止”下垂的改良手段，而非首次遭遇潮湿仓储问题。"},
                    ],
                },
                {
                    "stepId": "ir07_we_st3",
                    "stepBadge": "第 3 步 · 核验同义对位与 NB 双功能意识",
                    "instructionZh": "锁定 B 段后半部 damp autumn weeks ⇄ humid conditions，unventilated coastal depots / warehouse ⇄ storage，sagged slightly ⇄ problem；同时注意 B 段前半部还含“与矿棉板吸音及成本对比”（典型一段双考点）！",
                    "focusHighlights": [
                        {"text": "during damp autumn weeks: unpainted boards absorbed ambient moisture and sagged slightly", "role": "verb", "label": "完整受潮下垂证据"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir07_we_st3_qc",
                        "若本篇另一道题问 'a performance and cost comparison between fungal tiles and a conventional building material'（指令带 NB），应选哪一段？",
                        "同样选 Paragraph B，因为 B 段前半句刚对比完矿棉吸音天花板的性能与低三成造价",
                        [
                            (
                                "必须改选尚未用过的 Paragraph A，因为 Paragraph B 已经被仓储受潮题占用过了",
                                "带 NB 时严禁机械避开已选段落！A 段只讲制作流程，根本没有与传统建材做吸音及成本对比。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "选 Paragraph C，因为 C 段把干燥后的木屑菌块与混凝土地板做了硬度对比",
                                "C 段只是菌块掉在水泥地上没摔碎的偶然故事，并非与传统吸音建材做隔音性能及制造成本对比。",
                                "reading_anchor_miss",
                            ),
                            (
                                "选 Paragraph D，因为蜂蜡乳液涂层属于传统天然建筑防水材料",
                                "D 段讲蜂蜡涂层兼顾防潮与透气微孔，并未将真菌板与传统吸音建材做性能和成本比较。",
                                "tfng_overinference",
                            ),
                        ],
                        "B 段前半句 more effectively than standard mineral-fibre ceiling boards... while costing thirty percent less 精准命中性能与成本双对比，体现 NB 一段双中。",
                    ),
                    "takeawayRuleZh": "看到“问题 vs 解决方案”同现（如 B 段暴露边缘受潮下垂、D 段涂蜂蜡防下垂），务必严查题干问的是 problem 还是 remedy！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir07_s3_d1",
                "tierLabel": "locate",
                "branchTag": "meta_noun_unpack",
                "errorTags": ["ielts:reading_paragraph_match", "synonym_paraphrase"],
                "drill": {
                    "kind": "matching",
                    "preserveOptionOrder": True,
                    "title": "抽象外壳脱壳配对：海水淡化浓盐水提锂（固定段落序 A–D）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Coastal desalination plants supply clean drinking water to arid cities, yet every litre of freshwater leaves behind a dense stream of salty brine. Piped directly back into shallow bays, this warm discharge sinks to the seabed and depletes dissolved oxygen around sea grass beds.",
                        },
                        {
                            "label": "B",
                            "text": "Chemical engineers in Manchester recently tested ceramic membranes coated with selective ion channels that filter trace metals out of waste brine. Whereas conventional solar evaporation ponds require eighteen months and vast tracts of desert land to concentrate lithium salts, the membrane rig extracted battery-grade lithium carbonate within six hours.",
                        },
                        {
                            "label": "C",
                            "text": "Despite impressive laboratory speed, plant operators remain hesitant to retrofit commercial desalination facilities. High-pressure titanium pumps needed to drive corrosive brine through ceramic filters currently cost almost twice as much as the annual revenue gained from selling recovered minerals.",
                        },
                        {
                            "label": "D",
                            "text": "Researchers stumbled upon the durable membrane coating unexpectedly while investigating fouling-resistant paints for North Sea oil pipelines, noticing that one experimental polymer selectively trapped lithium ions while letting sodium pass straight through.",
                        },
                    ],
                    "items": [
                        "a comparison of the time and space required by two mineral extraction methods",
                        "an economic obstacle currently deterring commercial adoption of membrane recovery",
                        "an account of how a key filtering material was discovered by chance in another industry",
                    ],
                    "options": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                        "Paragraph D",
                    ],
                    "answer": [1, 2, 3],
                    "explanation": "第 1 题 time and space comparison 对位 Paragraph B 中传统晒盐池需 18 个月与大片沙漠用地 vs 陶瓷膜仅需 6 小时（索引 1 -> Paragraph B）；第 2 题 economic obstacle 对位 Paragraph C 中耐腐蚀高压钛泵造价几乎是售矿年收入的两倍（索引 2 -> Paragraph C）；第 3 题 discovered by chance in another industry 对位 Paragraph D 研发北海输油管防污涂料时意外发现该聚合物能选择性截留锂离子（索引 3 -> Paragraph D）。Paragraph A 为浓盐水排海危害冗余段。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
                },
            },
            {
                "drillId": "ir07_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "deferred_sweep",
                "errorTags": ["ielts:reading_paragraph_match", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "区分“问题暴露段”与“原词复现解决段”及复数元名词核查",
                    "passage": "[Paragraph C] Medieval tidal mills trapped incoming estuary water behind stone embankments at high tide and released it through wooden paddles once the sea ebbed. Although reliable regardless of windless weather, millers could grind grain for only four hours per tidal cycle, and winter storm surges periodically smashed oak sluice gates alongside neighbouring oyster beds and salt pans. [Paragraph D] Nineteenth-century coastal engineers resolved the erratic operating schedule by linking twin basins at different elevations, allowing water to flow continuously across iron turbines even while the outer harbour tide turned.",
                    "questions": [
                        make_mcq_question(
                            "ir07_s3_d2_q1",
                            "Why does the statement 'examples of coastal facilities damaged alongside mill gates during severe weather' match Paragraph C rather than Paragraph D?",
                            "Paragraph C names multiple damaged neighbours like oyster beds and salt pans, while D describes a later fix",
                            [
                                (
                                    "Paragraph D repeats coastal engineers and turbines, which automatically proves severe weather damage",
                                    "D 段虽含海岸工程词，但核心是十九世纪双水池解决间歇运转时间表，只字未提暴风潮损毁邻近设施。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Paragraph C is the opening paragraph of the excerpt, and detail items always follow strict passage order",
                                    "Which paragraph contains 属于彻底乱序题型，绝不存在按题号先后顺序对应段落的规律。",
                                    "ielts:reading_paragraph_match",
                                ),
                                (
                                    "Paragraph D focuses solely on windless summer droughts that dried up medieval oyster beds",
                                    "无风天气是 C 段水磨对比风车的优势背景，D 段也从未提及夏季干旱令牡蛎床干涸。",
                                    "tfng_overinference",
                                ),
                            ],
                            "复数元名词 examples of coastal facilities 精准对应 C 段暴风潮冲毁木闸门的同时波及的 oyster beds 与 salt pans 两个具体设施。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
                },
            },
            {
                "drillId": "ir07_s3_d3",
                "tierLabel": "transform",
                "branchTag": "nb_multihit",
                "errorTags": ["ielts:reading_paragraph_match", "synonym_paraphrase"],
                "drill": {
                    "kind": "matching",
                    "preserveOptionOrder": True,
                    "title": "NB 复选实战（同一段落双命中）：阿塔卡马与摩洛哥高山捕雾网（A–D 锁序）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Along arid coastal ridges in northern Chile, dense ocean fog rolls inland almost daily even though annual rainfall measures less than two millimetres. Desert shrubs survive solely by combing microscopic water droplets out of passing cloud banks with their spiny needles.",
                        },
                        {
                            "label": "B",
                            "text": "Inspired by those plants, hydrologists erected vertical polypropylene meshes across ridge saddles above fishing villages in the 1990s, piping up to ten thousand litres of clean water per day down to communal storage tanks. Yet violent winter gusts tore loose nearly half of the first-generation rigid nets within three seasons whenever villagers lacked spare cables to adjust tension.",
                        },
                        {
                            "label": "C",
                            "text": "In the Anti-Atlas mountains of Morocco, engineers redesigned fog collectors with flexible diamond-weave panels mounted on pivoting frames that yield slightly during gale-force winds, extending mesh lifespan beyond a decade.",
                        },
                        {
                            "label": "D",
                            "text": "Reliable fog water has reshaped household routines across participating Moroccan hamlets: women and girls who previously spent four hours a day leading donkeys to distant valley wells now tend irrigated vegetable plots beside their homes.",
                        },
                    ],
                    "items": [
                        "a figure illustrating the daily volume of water supplied by early artificial fog nets",
                        "a social change in daily village life resulting from accessible fog-harvested water",
                        "a structural vulnerability that damaged early fog-catching installations during storms",
                    ],
                    "options": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                        "Paragraph D",
                    ],
                    "answer": [1, 3, 1],
                    "explanation": "注意 NB 一段双命中：第 1 题 daily volume figure 对位 Paragraph B 前半句每日输送高达 ten thousand litres（索引 1 -> Paragraph B）；第 2 题 social change in daily village life 对位 Paragraph D 妇女与女孩免去每日四小时赶驴下谷挑水、改为在家旁照料菜园（索引 3 -> Paragraph D）；第 3 题 structural vulnerability during storms 对位 Paragraph B 后半句 Yet violent winter gusts tore loose nearly half of the first-generation rigid nets（再次命中索引 1 -> Paragraph B！C 段是摩洛哥柔性改良对策而非早期损毁隐患）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
                },
            },
            {
                "drillId": "ir07_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "nb_multihit",
                "errorTags": ["ielts:reading_paragraph_match", "reading_anchor_miss"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "NB 复选心理排雷：识别一段双功能 vs 话题原词空转段",
                    "passage": "[Paragraph A] Municipal libraries across Britain are converting quiet basement archives into shared maker spaces stocked with sewing machines and 3D printers. [Paragraph B] An independent audit of twelve Yorkshire libraries found that evening footfall rose by forty-two percent within a year of opening tool-lending workshops, attracting retired technicians alongside teenage apprentices. Nevertheless, noise bleeding up stairwells into quiet reading rooms triggered complaints from exam candidates until acoustic glass partitions were installed.",
                    "questions": [
                        make_mcq_question(
                            "ir07_s3_d4_q1",
                            "In an NB paragraph-matching task containing both 'statistical evidence of higher visitor numbers' and 'friction between different groups of library users', which assignment is correct?",
                            "Both statements match Paragraph B because it supplies the 42% footfall rise and the noise complaints",
                            [
                                (
                                    "Assign visitor statistics to Paragraph A and user friction to Paragraph B so every letter gets used once",
                                    "A 段仅用一句话概述地下档案室改创客空间的趋势，没有任何访客增长统计数据，强行均摊必错一题。",
                                    "ielts:reading_paragraph_match",
                                ),
                                (
                                    "Assign both statements to Paragraph A because it introduces 3D printers and sewing machines first",
                                    "首先提到设备名称不等于包含统计增幅与读者冲突，必须核对具体数字与 complaints 谓语事实。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Leave the second statement blank whenever two items point towards the same paragraph letter",
                                    "雅思阅读配对绝无留空选项，带 NB 时两道题指向同一高密度转折段恰恰是标准命题常态。",
                                    "ielts:reading_paragraph_match",
                                ),
                            ],
                            "Paragraph B 前半句 42% 晚间客流增长命中统计证据，后半句创客噪音干扰备考读者投诉命中不同用户群体摩擦，两题均归 B。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir07_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "meta_noun_unpack",
                "errorTags": ["ielts:reading_paragraph_match", "synonym_paraphrase"],
                "drill": {
                    "kind": "matching",
                    "preserveOptionOrder": True,
                    "title": "五段乱序细节迁移实战（含 NB 复选与空段干扰）：废弃淹水煤矿地热储能（A–E 锁序）",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Beneath former industrial towns across northern England and central Scotland lie tens of thousands of kilometres of abandoned coal tunnels that filled naturally with groundwater once pumping stopped decades ago. Warmed by deep surrounding rock strata, this subterranean water sits at a steady fourteen to twenty degrees Celsius all year round.",
                        },
                        {
                            "label": "B",
                            "text": "District heating engineers tap this thermal reservoir by drilling twin boreholes into flooded shafts. Surface heat pumps extract warmth from raised mine water to heat social housing blocks in winter, and cooled water then returns deeper underground so the reservoir temperature stays balanced.",
                        },
                        {
                            "label": "C",
                            "text": "In a pioneering municipal scheme in Newcastle, mine-water heat networks cut household heating carbon emissions by over sixty percent compared with individual gas boilers. However, engineers encountered recurring mineral deposits inside heat-exchanger pipes whenever iron-rich mine water came into contact with atmospheric oxygen, requiring airtight pressure loops.",
                        },
                        {
                            "label": "D",
                            "text": "Archive cartographers play an unexpected role before any drilling rig arrives on site. Hundred-year-old hand-drawn pit maps stored in county record offices must be digitised to verify pillar stability, because hitting an unrecorded collapsed chamber by just a few metres can stall borehole drilling altogether.",
                        },
                        {
                            "label": "E",
                            "text": "During summer heatwaves, the same closed borehole circuit can operate in reverse, absorbing excess warmth from hospital wards and supermarkets and storing that thermal energy inside flooded rock galleries until autumn.",
                        },
                    ],
                    "items": [
                        "a chemical maintenance issue triggered when pumped mine water meets air",
                        "the importance of consulting historical documents prior to sinking boreholes",
                        "how a flooded-mine network can provide cooling as well as winter heating",
                        "a quantified reduction in emissions achieved against conventional domestic heating",
                    ],
                    "options": [
                        "Paragraph A",
                        "Paragraph B",
                        "Paragraph C",
                        "Paragraph D",
                        "Paragraph E",
                    ],
                    "answer": [2, 3, 4, 2],
                    "explanation": "第 1 题 chemical maintenance issue when mine water meets air 对位 Paragraph C 后半句含铁矿井水接触空气氧气在换热管内结垢（索引 2 -> Paragraph C）；第 2 题 consulting historical documents prior to drilling 对位 Paragraph D 钻探前数字化百年前手绘矿井老地图核实矿柱稳定性（索引 3 -> Paragraph D）；第 3 题 provide cooling as well as heating 对位 Paragraph E 夏季反向运行吸收医院超市余热降温并跨季储热（索引 4 -> Paragraph E）；第 4 题 quantified emissions reduction against conventional heating 对位 Paragraph C 前半句相比家用燃气锅炉减排超 60%（再次命中索引 2 -> Paragraph C！A/B 两段为零命中背景与原理干扰段）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir07_1",
                "cardType": "rule",
                "ruleTitleZh": "Which paragraph contains 逆向脱壳律：不扫抽象元名词，专扫下义具象画面与复数并列",
                "coreFormula": "comparison -> 双对象对比词 | examples (复数) -> ≥2具体实例 | limitation/drawback -> 转折后负向故障",
                "pitfallSummaryZh": "绝不可拿着题干里的 explanation / reference / account / limitation 去正文找原词；必须先翻译成原文必然出现的因果连词、数字专名或具体故障描写，并看清问题段与解决段的分野。",
                "remediationRoute": {
                    "unitId": "IR07",
                    "atomId": "atom:ielts:reading_ir07",
                    "stageIndex": 2,
                    "sliceId": "ir07_sl1_meta_unpack",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR07&stage=2",
                    "labelZh": "回看 IR07 抽象外壳元名词脱壳与真菌板慢镜头切片",
                },
                "variants": [
                    make_variant(
                        "ir07_dep1_v1",
                        "题干写 'a reference to two distinct hazards faced by underwater cable repair crews'，扫读段落时必须满足什么证据标准才能判定命中？",
                        "同一段内明确点出修复人员面临的两种不同水下具体危险",
                        [
                            (
                                "只要段落里出现了 underwater cable repair crews 原词，哪怕只谈铺设船只造价也可立刻勾选",
                                "局部主语原词复现但谓语在谈船只造价而非水下危险，属于段落配对最常见的“有锚无核”陷阱。",
                                "reading_anchor_miss",
                            ),
                            (
                                "找到仅详细描写深海低温冻伤这一种单一水下作业危险的段落即可直接勾选",
                                "忽略了题干明确限定的复数数量词 two distinct hazards，单一危险段落不满足双项并列条件。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "在整篇文章里直接按肉眼逐行扫读寻找抽象单词 hazard 一字不差的英文拼写",
                                "hazard 属于题干抽象概括词，原文几乎必用 landslides / tangled cables / crushing pressure 等具体险情表达。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "two distinct hazards 要求该段必须具象列举两项彼此独立的风险事实，缺一不可。",
                    ),
                    make_variant(
                        "ir07_dep1_v2",
                        "Paragraph C 写“早期竹制脚手架在雨季接口易松动”，Paragraph E 写“工程师改用尼龙绑带彻底消除了雨季接口松动”。题干问 'a seasonal weakness in early bamboo scaffolding' 应选？",
                        "选 Paragraph C，因为题干锁定早期结构的季节性弱点而非后期的尼龙改良方案",
                        [
                            (
                                "选 Paragraph E，因为 E 段不仅原词重现了接口松动，还给出了最终技术定论",
                                "E 段复现“接口松动”只是为了引出尼龙绑带如何解决它，重心是 solution 而非 early weakness。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "C 段与 E 段任选其一都能得分，只要段落涉及雨季接口松动话题即可",
                                "雅思段落信息配对每题有且仅有一个唯一正确段落字母，把解决段当成缺陷段会直接判错。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "两段都不选，去寻找专门介绍竹子在热带森林生长周期的植物学段落",
                                "竹子森林生长周期与“早期脚手架雨季接口弱点”风马牛不相及。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "当“旧缺陷段”与“新对策段”共享同一话题词时，紧盯题干元名词是 weakness/drawback 还是 solution/remedy。",
                        example_sentence="Nylon straps eliminated the seasonal joint loosening that had plagued early scaffolding.",
                        example_zh="尼龙绑带消除了曾长期困扰早期脚手架的季节性接口松动问题。",
                    ),
                    make_variant(
                        "ir07_dep1_v3",
                        "题干 'an explanation of why nocturnal insects gather around blue-rich streetlamps' 在原文中最可能对应哪种句法结构？",
                        "用因果连词或动词阐明短波蓝光触发夜行昆虫趋光机制的句子",
                        [
                            (
                                "仅统计某市将三万盏钠灯更换为蓝白光 LED 路灯的年度市政开支账单句",
                                "市政换灯开支账单属于工程规模与成本数据，完全没有解释夜行昆虫为何聚集于蓝光路灯的机理。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "某位昆虫学家呼吁市民夜间拉上窗帘以减少室内光线外溢的环保倡议句",
                                "拉窗帘倡议属于缓解光污染的日常建议，并未提供昆虫聚集于富蓝光路灯的因果解释。",
                                "reading_anchor_miss",
                            ),
                            (
                                "必须包含短语 an explanation of why 一字不差原词重现的段落首句",
                                "an explanation of why 是典型的题干抽象元语言包装，原文只会直接陈述因果机理。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "元名词 explanation of why 剥壳后即要求原文给出明确的因果机理链（短波紫外/蓝光如何误导昆虫导航或趋光）。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir07_2",
                "cardType": "rule",
                "ruleTitleZh": "Which paragraph contains 同篇后置与 NB 铁律：永远排最后按段清盘，见 NB 破除均摊强迫症",
                "coreFormula": "同篇先做[填空/判断/单选]绘地图 -> 最后按段核对剩余标签 | 见 NB = 必有1段双中 + ≥1段轮空",
                "pitfallSummaryZh": "切忌一上来先死磕乱序段落配对把全文翻四遍；遇到 NB 指令时，绝不要因为某个高密度转折段已选过一次就不敢第二次填它。",
                "remediationRoute": {
                    "unitId": "IR07",
                    "atomId": "atom:ielts:reading_ir07",
                    "stageIndex": 2,
                    "sliceId": "ir07_sl2_nb_multihit",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR07&stage=2",
                    "labelZh": "回看 IR07 NB 一段双命中与后置顺扫策略切片",
                },
                "variants": [
                    make_variant(
                        "ir07_dep2_v1",
                        "某篇阅读含 A–F 六段，第 27–30 题为带 NB 的段落细节配对。当你凭铁证锁定 27 选 B、28 选 D、29 选 B、30 选 F（A/C/E 三段未用）时，应如何处理？",
                        "核实 B 段确实包含两处独立证据后坚定交卷，接受 B 双中与三段轮空的正常分布",
                        [
                            (
                                "立刻把第 29 题从 B 改成尚未用过的 C 段，以免同一字母出现两次显得可疑",
                                "试卷专门印出 NB 就是因为标准答案里存在重复字母！因心虚把有铁证的第二个 B 改掉纯属自毁得分。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "把 A、C、E 三个没选过的段落全部强行塞进答案，凑齐一题一字母的不重复排列",
                                "6 段配 4 题本身就必然轮空至少 2 段，带 NB 复选时轮空 3 段完全符合考场真实答案分布。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "推翻已做完的全部顺序判断题答案，从第一段开始重新逐词翻译整篇文章",
                                "毫无根据的恐慌返工会浪费最后宝贵的填涂检查时间。",
                                "slow_reflex",
                            ),
                        ],
                        "6 段配 4 题且带 NB 时，1 个高密度段命中 2 题、另有 3 段作为背景/其他题型考区零命中，是完全标准的命题结构。",
                    ),
                    make_variant(
                        "ir07_dep2_v2",
                        "为什么“先做同篇的 Summary 填空和 TFNG 判断，最后再收网做 Which paragraph contains...”能节省近一半定位时间？",
                        "顺序题已按文章先后带你精读了大部分段落，大脑已建立各段核心内容的位置地图",
                        [
                            (
                                "因为雅思官方规定 Which paragraph contains 的答案永远不允许出现在考过填空题的段落里",
                                "严重误区！虽然部分未考段常藏细节答案，但考过填空的某段完全可能在另一半未挖空句里再出一道段落配对题。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "因为做完顺序填空与判断后，剩下的段落细节题答案必然按从 A 到 G 的正序自动落在剩余空段里",
                                "即使剔除了部分已熟知段落，Which paragraph contains 本身依然彻底乱序且可与顺序题共用高密度段落。",
                                "reading_anchor_miss",
                            ),
                            (
                                "因为排在试卷靠后题号的题目单题分值比排在前面的段落配对题高出一倍",
                                "雅思阅读 40 道题每题严格等值 1 分，调整做题顺序纯粹是为了消灭乱序重复通读的时间损耗。",
                                "ielts:reading_paragraph_match",
                            ),
                        ],
                        "借顺序题顺水推舟建立全文段落内容索引后，多半细节题可直接凭印象回定位句核实，只需补扫未覆盖段落即可清盘。",
                    ),
                    make_variant(
                        "ir07_dep2_v3",
                        "在作答段落信息配对界面或涂卡时，关于选项字母与段落编号（Paragraph A..G）的对应关系，必须严守哪条核对习惯？",
                        "逐题核准所选键帽字母与目标原文段落首字母标签严格一致",
                        [
                            (
                                "当正文未显式印出 A–G 字母时自行按视觉跨页分栏计数，不从首段起按真实自然段顺标字母",
                                "双栏或跨页排版中长段跨栏极易被误算成两段，未印字母标号时必须按真实自然段首缩进准确计数。",
                                "ielts:reading_paragraph_match",
                            ),
                            (
                                "只凭证据在左栏或右栏的大致视觉位置印象填涂 C 或 D，不回看该自然段开头的印刷大写字母标签",
                                "长短段交错排版时视觉中段可能是 B 段也可能是 D 段，落笔前不核准段首印刷字母极易串位错一格。",
                                "reading_anchor_miss",
                            ),
                            (
                                "把专属于标题配对的罗马数字 i..vii 当成段落信息配对答案填进答题框",
                                "混淆了题型格式：罗马数字专属于 List of Headings，而 Which paragraph contains 必须填段落大写字母 A–G。",
                                "ielts:reading_headings_trap",
                            ),
                        ],
                        "段落细节配对固定以原文段落大写字母 A–G 作答（与 List of Headings 的罗马数字严格区分），务必核准段首标签防错行。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Reading IR07"),
}


# =============================================================================
# IR08 — Researcher Opinions & Feature Classification (matching + mcq_single)
# =============================================================================
UNIT_IR08: Dict[str, Any] = {
    "unitId": "IR08",
    "atomId": "atom:ielts:reading_ir08",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 8,
    "code": "IR08",
    "titleZh": "人名观点与特征分类配对：全文锚点先圈定与“赞同 vs 批驳”极性甄别",
    "subtitleZh": "读题前先圈尽全篇姓氏（严防末段单姓复现漏网），精查引述动词极性切莫把“所批靶子”塞给批驳者",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.8"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么人名最容易定位，做起“人名配观点”却老是把学者痛批的错误观点配给了学者本人？",
        "scenarioContextZh": "人名观点配对有两大暗礁：第一，学者在 A 段全名出场只交代实验背景，真正可考的核心论断藏在 E 段单写姓氏的第二处复现；第二，句中写 'Dr Foster dismisses the notion that...'，粗心扫读只看到 Foster 和后面从句原词，直接把她驳斥的靶子当成了她的主张！",
        "contrastivePair": {
            "wrongSentence": "在 A 段看到 Dr Rachel Foster 就只读 A 段，且看到 Foster dismisses the claim that dams warm rivers 就选“Foster 认为大坝使河水升温”",
            "wrongNoteZh": "既漏掉了后文单姓 Foster 的二次出场，又把否定引述动词 dismisses 看反成赞同主张。",
            "rightSentence": "Circle every full name and bare surname across the whole passage first, then check whether the reporting verb endorses or rejects the clause.",
            "rightNoteZh": "先通篇圈齐所有姓氏出场点（含单姓与代词接力），再盯引述动词极性，严分“学者主张”与“学者批驳的旧说”。",
        },
        "cognitiveInsightZh": "人名/机构/年代分类配对标准三步：①【全篇圈锚】不读正文先从头到尾把名单里所有专名及单姓全部画圈；②【先易后难】从只出现 1 次的人名下手；③【极性验印】圈出引述动词是正向背书（`contends / demonstrates`）还是负向驳斥（`disputes / questions`）。",
        "entryQuickCheck": make_quick_check(
            "ir08_s1_qc",
            "原文写：'Professor Martin Reid challenges the widespread assumption that urban foxes compete directly with stray cats for food.' 下列哪项正确表述了 Reid 的观点？",
            "他质疑“城市狐狸与流浪猫直接争抢食物”这一普遍假设",
            [
                (
                    "他通过实地观察证实城市狐狸与流浪猫在夜间直接争夺食物资源",
                    "看漏了引述动词 challenges（质疑/挑战），把 Reid 批驳的大众旧假设反向安到了他自己头上。",
                    "ielts:reading_opinion_polarity",
                ),
                (
                    "他呼吁市政动物管理部门全面捕杀居民区周边的城市狐狸与流浪猫",
                    "捕杀狐狸与流浪猫在原句中毫无踪影，属于脱离引述内容的凭空捏造。",
                    "tfng_overinference",
                ),
                (
                    "他认为城市狐狸之所以数量激增完全是因为居民随意丢弃厨余垃圾",
                    "原句仅聚焦狐狸与流浪猫是否直接争食，并未涉及狐狸数量激增或厨余垃圾成因。",
                    "reading_anchor_miss",
                ),
            ],
            "引述结构 challenges the widespread assumption that... 表明从句是 Reid 质疑反驳的对象，而非他赞同的结论。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir08_sl1_full_scan_surnames",
                "branchTag": "surname_full_scan",
                "badge": "阅读机制 1",
                "headlineZh": "全篇姓氏穷尽圈定法：警惕首次全名铺垫、末段单姓亮剑",
                "explanationZh": "英文学术写作遵循“首次出场写头衔+全名（`Dr Helen Clarke`），后文复现只写单姓（`Clarke`）或紧邻句代词（`She / Her team`）”的规范。只圈第一处而不扫到文章末尾，就会漏掉真正的考点句！",
                "formulaText": "开做前扫完 A~F 全段圈尽[全名 + 单姓] -> 优先做仅出现 1 次的学者 -> 多处出场者合并比对",
                "contrastivePair": {
                    "wrongSentence": "看到题干名单有 Dr Helen Clarke，在第一段找到她名字后读完第一段发现没匹配项就开始瞎猜",
                    "wrongNoteZh": "漏掉了第四段段中以单姓 Clarke argues that... 出现的真正核心论点句。",
                    "rightSentence": "Scan every paragraph to the very end for bare surnames before matching any researcher to a statement.",
                    "rightNoteZh": "动笔配对前先把名单所有姓氏从首段扫到末段全部画圈编号，确保二次单姓复现零遗漏。",
                },
                "microCheck": make_quick_check(
                    "ir08_s2_qc1",
                    "名单中有 'Dr Simon Turner'。第一段写 'Dr Simon Turner collected sediment cores from three Welsh lakes.'，第四段写 'Turner warns, however, that fertiliser runoff masks natural climate signals in shallow basins.'，考点落在哪处？",
                    "落在第四段单姓 Turner warns 处，第一段仅交代采样动作不含学术观点",
                    [
                        (
                            "落在第一段全名出场处，因为只有带头衔 Dr 的完整姓名才算正式学术观点句",
                            "学术文章首次全名常只介绍学者身份或采样背景，后文单姓复现加引述动词才是核心观点所在。",
                            "ielts:reading_opinion_polarity",
                        ),
                        (
                            "两处都不是考点，因为同一学者只要在文中出现两次就必定属于干扰冗余人名",
                            "一人两现恰恰是高频设题套路：一处虚写履历背景、一处实写核心论断，绝非自动作废。",
                            "reading_anchor_miss",
                        ),
                        (
                            "无需看第四段，直接从第一段 three Welsh lakes 推导出他主张关闭威尔士湖泊农场",
                            "对第一段采样背景做无根据的政策脑补，同时漏读了第四段真正的化肥径流警告。",
                            "tfng_overinference",
                        ),
                    ],
                    "第一段仅客观陈述采集湖泊沉积岩芯的科研动作；第四段单姓 Turner warns that... 才给出了可被同义改写配对的警示观点。",
                ),
            },
            {
                "sliceId": "ir08_sl2_endorse_vs_reject",
                "branchTag": "polarity_attribution",
                "badge": "阅读机制 2",
                "headlineZh": "引述动词极性光谱：一秒看穿“正向主张”与“负向驳斥靶子”",
                "explanationZh": "锁定人名句后必须先圈出紧接的引述谓语：属于【背书阵营】（`maintains / contends / demonstrates / points out / lends support to`）还是【批驳阵营】（`questions / disputes / dismisses / casts doubt on / refutes the notion that`）。出题人最爱把 that 从句原封不动抄成选项诱你错配！",
                "formulaText": "Scholar + [maintains/contends] + X => 主张 X | Scholar + [dismisses/disputes the view] + X => 主张“非 X”",
                "contrastivePair": {
                    "wrongSentence": "原文: 'Bennett casts doubt on claims that vertical gardens cool whole street canyons.' -> 错配 'Vertical gardens reduce temperatures across entire street canyons'",
                    "wrongNoteZh": "完全忽略了 casts doubt on claims that（对……的说法表示怀疑），把批驳靶子当成了学者结论。",
                    "rightSentence": "Verify reporting verb polarity so a view dismissed by a scholar is never attributed to that scholar as an endorsed claim.",
                    "rightNoteZh": "看清负向引述短语 casts doubt on，对应题干必须是“质疑垂直花园能否为整条街道峡谷降温”。",
                },
                "microCheck": make_quick_check(
                    "ir08_s2_qc2",
                    "原文写：'Dr Laura Mitchell dismisses the popular claim that medieval guilds stifled mechanical innovation, pointing instead to mill patents granted across Yorkshire.'，Mitchell 的真实立场是？",
                    "中世纪行会并未扼杀机械创新，约克郡获批的水磨专利便是明证",
                    [
                        (
                            "中世纪手工业行会通过严苛行规严重阻碍了约克郡的机械技术革新",
                            "掉进极性反转陷阱：把 dismisses the popular claim that 后面被她驳斥的俗见当成了她的主张。",
                            "ielts:reading_opinion_polarity",
                        ),
                        (
                            "约克郡的水磨作坊主在十九世纪工业革命后彻底解散了所有传统行会",
                            "原文谈论中世纪行会与水磨专利，既未提及十九世纪工业革命，也未说作坊主解散行会。",
                            "tfng_overinference",
                        ),
                        (
                            "中世纪机械专利制度只在约克郡一地短暂实行过，在其他地区均遭禁止",
                            "约克郡水磨专利只是她用来反驳俗见的正面论据，并未加“仅此一地、余者皆禁”的绝对限制。",
                            "absolute_modifier",
                        ),
                    ],
                    "dismisses the popular claim that... 先否定“行会扼杀创新”的流行说法，pointing instead to... 再摆出水磨专利实证。",
                ),
            },
            {
                "sliceId": "ir08_sl3_dual_mention_filter",
                "branchTag": "dual_mention_filter",
                "badge": "阅读机制 3",
                "headlineZh": "特征分类与一人两现排虚留实：剥离生平背景，锁死唯一评价/条件句",
                "explanationZh": "无论是匹配学者还是匹配历史阶段/建筑流派（Feature Classification），文中常先有一句纯事实背景（如任职大学、建造年代），隔几句或隔两段才给出带评价词、转折条件（only if / provided that）或因果归因的实质特征——永远只给实质论断句配对！",
                "formulaText": "两处提及 = [头衔/年代/采样客观背景（虚，跳过）] + [条件/评价/因果核心论断（实，锁定改写）]",
                "contrastivePair": {
                    "wrongSentence": "在首处提及 'Dr Owen Hughes, head of marine acoustics at Aberdeen...' 反复琢磨 Aberdeen 对应哪个观点",
                    "wrongNoteZh": "机构头衔同位语只是人物出场名片，根本不包含可考的学术主张。",
                    "rightSentence": "Skip introductory biographical credentials and match the evaluative or conditional claim delivered in the substantive mention.",
                    "rightNoteZh": "快速跳过头衔履历，直奔带条件、因果或态度评价词的实质论断句做同义换血比对。",
                },
                "microCheck": make_quick_check(
                    "ir08_s2_qc3",
                    "特征分类题需将三代海底光缆配对特征。原文对第一代光缆先写 'Laid across the Channel in 1891 by state postal engineers'，后段又写 'Signal clarity faded sharply beyond forty kilometres without repeater coils'。其可考特征更可能是？",
                    "长距离传输时若缺乏中继线圈辅助，信号清晰度会急剧衰减",
                    [
                        (
                            "在超过四十公里的深海远距离通信中始终保持完好稳定的信号清晰度",
                            "删掉了 without repeater coils 并把 faded sharply（急剧衰减）彻底说反为完好稳定。",
                            "subject_reversal",
                        ),
                        (
                            "直到二十世纪末才首次由私营电信公司在英吉利海峡海底铺设成功",
                            "与首处背景 1891 年由国家邮政工程师铺设的年代和主体双重冲突。",
                            "reading_anchor_miss",
                        ),
                        (
                            "因中继线圈造价过于昂贵而在铺设次年被全部打捞拆除并改用无线电",
                            "次年全部打捞拆除改用无线电纯属脱离原文文本证据的虚构情节。",
                            "tfng_overinference",
                        ),
                    ],
                    "首处 1891 年铺设属出场背景，后段“超四十公里无中继线圈则信号骤降”才是典型的技术局限特征考点。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir08_we_beaver_flood",
            "modality": "reading",
            "title": "河狸生态重引入与防洪争议三人观点极性甄别慢镜头",
            "questionTypeLabel": "Matching Researchers to Claims (Full-Scan & Polarity Check)",
            "contextPassageOrTranscript": "Reintroducing Eurasian beavers to upland British catchments has sparked lively catchment debate over how effectively their timber dams soften downstream flooding. In 2019, Dr Helen Clarke and her Oxford fieldwork team installed water-level gauges along four wooded streams in Devon to track storm runoff over thirty-six consecutive months. Automated pressure sensors logged stream depth every fifteen minutes before and after heavy Atlantic rainstorms crossed the moorland plateau. Analysing those storm flow records, Professor Gareth Brooks contends that cascading beaver ponds delay peak flood surges by up to three hours during autumn cloudbursts, giving lowland towns crucial warning time. However, lowland crop farmers represented by the River Valley Drainage Board complain that raised water tables beside dammed ditches flood winter wheat roots on flat floodplain soils. Addressing agricultural concerns in a follow-up catchment review, Clarke dismisses fears that upland beaver ponds silt up drinking-water reservoirs downstream, demonstrating instead that woven willow dams trap fine eroded topsoil before it ever reaches municipal water intakes. Meanwhile, environmental economist Dr Rachel Foster maintains that upstream beaver restoration cuts peak flood velocity reliably only when paired with wide grassy riverbank buffer zones that absorb lateral overflow during extreme winter storms. She therefore recommends compensating hillside landowners who convert narrow riverside pastures into permanent native woodland meadows.",
            "questionStem": "Which researcher or organisation claims that beaver dams slow severe floodwaters dependably only if combined with broad waterside buffer strips?",
            "options": [
                "A. Dr Helen Clarke",
                "B. Professor Gareth Brooks",
                "C. River Valley Drainage Board",
                "D. Dr Rachel Foster",
            ],
            "answerSummaryZh": "正确答案为 D（Dr Rachel Foster）：全篇圈定四方锚点后，排除 Clarke 的两次出场（首次仅装水文计、二次驳斥水库淤积担忧）及 Brooks 的延缓洪峰三小时主张，Foster maintains... only when paired with wide grassy riverbank buffer zones 精准同义匹配题干。",
            "steps": [
                {
                    "stepId": "ir08_we_st1",
                    "stepBadge": "第 1 步 · 全篇圈尽专名与单姓二次复现",
                    "instructionZh": "先在全段圈出 4 个主体：注意 Dr Helen Clarke 出现两次（首处装水文计为纯方法背景，中后段以单姓 Clarke 复现才是观点），其余三方各出现一次。",
                    "focusHighlights": [
                        {"text": "Dr Helen Clarke and her Oxford fieldwork team installed water-level gauges", "role": "object", "label": "Clarke 首现（方法背景）"},
                        {"text": "Clarke dismisses fears that upland beaver ponds silt up drinking-water reservoirs", "role": "signal", "label": "Clarke 二现（单姓驳斥）"},
                    ],
                },
                {
                    "stepId": "ir08_we_st2",
                    "stepBadge": "第 2 步 · 核查引述极性剥离错位干扰",
                    "instructionZh": "逐一核对 Brooks、Drainage Board 与 Clarke 二现的谓语内容：均未提出“必须搭配宽阔河岸缓冲带”的附加前提条件。",
                    "focusHighlights": [
                        {"text": "Professor Gareth Brooks contends that cascading beaver ponds delay peak flood surges", "role": "verb", "label": "Brooks：延缓洪峰三小时"},
                        {"text": "River Valley Drainage Board complain that raised water tables beside dammed ditches flood winter wheat", "role": "verb", "label": "农会：抱怨淹没冬小麦根系"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A (Dr Helen Clarke)", "trapTypeZh": "一人两现+驳斥靶子", "reasonZh": "首现仅安装监测仪，二现单姓 Clarke 是驳斥水库泥沙淤积担忧并指出柳枝坝拦截表土，未提河岸缓冲带条件。"},
                        {"label": "选项 B (Professor Gareth Brooks)", "trapTypeZh": "同话题无条件近似项", "reasonZh": "虽谈及延缓秋季暴雨洪峰三小时，但并未限定“唯有配合宽阔河岸缓冲带才可靠”。"},
                        {"label": "选项 C (River Valley Drainage Board)", "trapTypeZh": "负面抱怨主体错位", "reasonZh": "低地农会仅抱怨地下水位抬高浸泡冬小麦根部，并未提出上游重引入加缓冲带的防洪条件。"},
                    ],
                },
                {
                    "stepId": "ir08_we_st3",
                    "stepBadge": "第 3 步 · 锁定条件状语与正向引述词 maintains",
                    "instructionZh": "核对末句 Dr Rachel Foster maintains that... cuts peak flood velocity reliably only when paired with wide grassy riverbank buffer zones，完成精准对位。",
                    "focusHighlights": [
                        {"text": "Dr Rachel Foster maintains that upstream beaver restoration cuts peak flood velocity reliably only when paired with wide grassy riverbank buffer zones", "role": "signal", "label": "Foster 正向条件主张"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir08_we_st3_qc",
                        "若另一道配对题题干写 'Upstream beaver dams cause harmful sediment build-up inside municipal drinking-water reservoirs'，能否配给 Dr Helen Clarke？",
                        "绝不能配给 Clarke，因为原文写 Clarke dismisses fears that...，这正是她明确驳斥的错误担忧",
                        [
                            (
                                "应该立刻配给 Clarke，因为全段只有她那一句话同时出现了 beaver ponds 与 drinking-water reservoirs",
                                "只看名词重现不看引述动词极性的经典死法！dismisses fears that 表明她彻底否定了水库淤积的担忧。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "应该改配给 Dr Rachel Foster，因为经济学家一定会关心市政饮用水水库的清淤成本",
                                "脱离文本证据主观臆测人物职业关心点，Foster 句中完全未提及饮用水水库淤积。",
                                "tfng_overinference",
                            ),
                            (
                                "应该配给 Professor Gareth Brooks，因为他在前文分析了长达三十六个月的风暴径流数据",
                                "三十六个月监测仪由 Clarke 团队安装，且 Brooks 仅论述延缓洪峰三小时，未提水库淤积。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "Clarke dismisses fears that... proving instead that dams trap topsoil before it reaches intakes 证明她的真实结论是“河狸坝防止而非造成水库淤积”。",
                    ),
                    "takeawayRuleZh": "人名观点配对铁律：先扫到底圈全单姓，再看引述动词是 maintains（赞同）还是 dismisses（驳斥），最后核对 only when 等限定尾巴。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir08_s3_d1",
                "tierLabel": "locate",
                "branchTag": "polarity_attribution",
                "errorTags": ["ielts:reading_opinion_polarity", "synonym_paraphrase"],
                "drill": {
                    "kind": "matching",
                    "title": "学者观点极性配对：太平洋古代波利尼西亚航海家远洋定向之谜",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Mid-twentieth-century historian Arthur Bennett argued that ancient Polynesian settlement across distant Pacific islands resulted largely from accidental drift voyages when fishing canoes were blown off course by tropical squalls.",
                        },
                        {
                            "label": "B",
                            "text": "Oceanographer Dr Claire Gibson disputes the accidental-drift hypothesis, demonstrating through computer wind-current simulations that canoes drifting passively never could have crossed prevailing easterlies to reach Hawaii or New Zealand.",
                        },
                        {
                            "label": "C",
                            "text": "Anthropologist Dr Patrick Walsh spent three years sailing aboard reconstructed double-hulled canoes in Micronesia. In his concluding monograph, Walsh contends that master navigators combined horizon star paths at night with subtle daytime ocean-swell refraction bouncing off unseen atolls fifty kilometres away.",
                        },
                    ],
                    "items": [
                        "Prevailing wind and current patterns rule out the idea that remote islands were settled purely by chance drift",
                        "Navigators detected distant islands out of sight by reading reflected wave patterns alongside night stars",
                        "Early Pacific island colonisation occurred mainly when storms pushed vessels unintentionally off their routes",
                    ],
                    "options": [
                        "Arthur Bennett",
                        "Dr Claire Gibson",
                        "Dr Patrick Walsh",
                        "Micronesian Harbour Authority",
                    ],
                    "answer": [1, 2, 0],
                    "explanation": "第 1 题 rule out chance drift via wind-current patterns 对位 Paragraph B 中 Dr Claire Gibson disputes the accidental-drift hypothesis + 计算机风流模拟证明被动漂流不可能逆东风抵达（索引 1）；第 2 题 reading reflected wave patterns alongside night stars 对位 Paragraph C 单姓二现 Walsh contends... ocean-swell refractions bouncing off unseen atolls（索引 2）；第 3 题 storms pushed vessels unintentionally 对位 Paragraph A 中 Arthur Bennett 的偶然漂流假说（索引 0）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
                },
            },
            {
                "drillId": "ir08_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "polarity_attribution",
                "errorTags": ["ielts:reading_opinion_polarity", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "负向引述动词（questions / refutes）靶子剥离精练",
                    "passage": "For years, retail psychologists assumed that playing upbeat background music inside supermarkets encourages shoppers to buy impulse snacks. However, consumer behaviour researcher Dr Hannah Ellis questions the belief that musical tempo itself drives unplanned spending. When Ellis tracked four thousand basket receipts across Manchester stores, she found that impulse purchases rose only in aisles where warm bakery aromas slowed walking speed, regardless of whether fast, slow, or zero music played overhead.",
                    "questions": [
                        make_mcq_question(
                            "ir08_s3_d2_q1",
                            "Which statement accurately reflects Dr Hannah Ellis's conclusion in this passage?",
                            "Pleasant food scents that slow shoppers down trigger extra purchases rather than music speed",
                            [
                                (
                                    "Fast-paced supermarket music directly stimulates shoppers to buy more unplanned snack items",
                                    "把 Ellis questions the belief that... 后面被她质疑推翻的传统零售心理学旧假设当成了她的结论。",
                                    "ielts:reading_opinion_polarity",
                                ),
                                (
                                    "Supermarkets in Manchester should ban in-store bakeries to stop customers blocking busy aisles",
                                    "原文仅客观记录烘焙香气放慢步速促发冲动消费，从未建议曼彻斯特超市取缔店内烘焙坊。",
                                    "tfng_overinference",
                                ),
                                (
                                    "Silence overhead causes supermarket basket spending to drop sharply across all grocery departments",
                                    "末句明确指出 regardless of whether fast, slow, or zero music played（无论快慢还是无音乐结果一致），与“静音致消费骤降”矛盾。",
                                    "subject_reversal",
                                ),
                            ],
                            "Ellis 先用 questions 否定音乐节奏促消费旧说，再凭四千张小票实证：唯有烘焙香气放慢步行速度才提升冲动购买，与音乐快慢或有无无关。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
                },
            },
            {
                "drillId": "ir08_s3_d3",
                "tierLabel": "transform",
                "branchTag": "surname_full_scan",
                "errorTags": ["reading_anchor_miss", "ielts:reading_opinion_polarity"],
                "drill": {
                    "kind": "matching",
                    "title": "一人两现单姓追踪与时代特征分类：博物馆恒湿展柜被动调湿技术演进",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "During the 1970s, regional museums relied heavily on electric air-conditioning units to protect fragile wooden musical instruments. Preventive conservator Dr Owen Hughes began cataloguing harpsichord cracks across twelve British collections in 2014 to test whether mechanical climate systems actually prevented timber splitting.",
                        },
                        {
                            "label": "B",
                            "text": "Materials chemist Dr Laura Mitchell advocates lining sealed display cases with conditioned silica-gel cassettes, demonstrating that porous mineral beads absorb excess dampness silently during rainy weekends without drawing a single watt of mains electricity.",
                        },
                        {
                            "label": "C",
                            "text": "Reviewing five years of gallery sensor logs, Hughes warns that ageing electric humidifiers frequently cause worse wood damage than unheated historic rooms whenever sudden weekend power cuts trigger abrupt thirty-percent swings in relative humidity.",
                        },
                    ],
                    "items": [
                        "Mechanical climate equipment can harm delicate wooden artefacts severely when power interruptions cause sudden humidity jumps",
                        "Mineral-based passive liners regulate moisture inside sealed cases without requiring continuous electrical power",
                        "Early museum galleries depended primarily on powered air-conditioning machinery to safeguard wooden collections",
                    ],
                    "options": [
                        "1970s museum practice",
                        "Dr Owen Hughes",
                        "Dr Laura Mitchell",
                        "Harpsichord Makers Guild",
                    ],
                    "answer": [1, 2, 0],
                    "explanation": "注意 Dr Owen Hughes 跨段两次出场：A 段仅交代 2014 年建立裂缝档案（虚背景），真正的观点在 C 段单姓 Hughes warns that... 断电引发湿度剧震比老房间更伤木器（第 1 题配索引 1）；第 2 题 mineral-based passive liners without electrical power 对位 B 段 Dr Laura Mitchell 倡导硅胶盒零耗电被动吸湿（配索引 2）；第 3 题 1970 年代依赖电动空调设备对位 A 段首句（配索引 0）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
                },
            },
            {
                "drillId": "ir08_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "dual_mention_filter",
                "errorTags": ["reading_anchor_miss", "ielts:reading_opinion_polarity"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "一人两现排虚留实与代词接力句识别",
                    "passage": "In paragraph one, urban sociologist Professor Martin Reid is introduced as the coordinator of a ten-city cycling census funded by European transport ministries. Three paragraphs later, the passage contrasts him with municipal politicians who boast about narrow white cycle lanes painted beside fast lorry traffic. Reid argues that commuter cycling grows among families with young children only after concrete kerbs physically separate bikes from motor vehicles.",
                    "questions": [
                        make_mcq_question(
                            "ir08_s3_d4_q1",
                            "When completing a researcher-matching question on Professor Martin Reid, how should a test-taker handle his two mentions?",
                            "Bypass his paragraph-one census role and match his later claim requiring physical kerb separation",
                            [
                                (
                                    "Match Reid to an option praising narrow painted white cycle lanes beside fast lorry traffic",
                                    "把 While 让步从句里市政政客自夸的白线车道安到了 Reid 头上，忽略了主句 Reid argues 的真实对立主张。",
                                    "ielts:reading_opinion_polarity",
                                ),
                                (
                                    "Stop scanning after paragraph one and guess an option mentioning European transport funding",
                                    "首段仅介绍他担任十城自行车普查协调员的身份履历，停止往下扫读会彻底漏掉后文单姓 Reid 的核心论点。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Eliminate Reid automatically because researchers cited twice never match any single test statement",
                                    "学者在首段亮身份、在后段单姓亮观点是雅思阅读人名配对的经典结构，绝不可盲目排除。",
                                    "reading_anchor_miss",
                                ),
                            ],
                            "首段仅交代普查协调员履历；后段 While 铺垫政客吹嘘画白线车道后，单姓 Reid argues 才亮出“必须靠混凝土路缘物理隔离才能带动家庭骑行”的核心主张。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir08_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "surname_full_scan",
                "errorTags": ["ielts:reading_opinion_polarity", "reading_anchor_miss"],
                "drill": {
                    "kind": "matching",
                    "title": "综合迁移实战（跨段单姓复现 + 赞同/批驳极性双重排雷）：土壤生态声学监测",
                    "paragraphs": [
                        {
                            "label": "A",
                            "text": "Measuring underground biodiversity traditionally forces agronomists to dig up soil pits and count earthworms by hand. In 2021, acoustic biologist Dr Simon Turner buried waterproof microphones across forty pasture plots in Yorkshire to record faint subterranean clicks and burrowing vibrations.",
                        },
                        {
                            "label": "B",
                            "text": "Soil physicist Professor Arthur Bennett cautions against relying on raw underground noise volume alone, pointing out that dry cracking clay during summer droughts generates loud snapping sounds that automated software easily confuses with active insect life.",
                        },
                        {
                            "label": "C",
                            "text": "Meanwhile, agricultural data scientist Dr Claire Gibson rejects claims that acoustic soil probes remain too expensive for ordinary family farms, noting that mass-produced smartphone microphone chips have cut sensor hardware costs below twenty pounds per hectare. Analysing his two-year Yorkshire recordings, Turner demonstrates that healthy no-till pastures exhibit a distinct dawn peak in root-zone invertebrate activity that vanishes within days whenever heavy chemical pesticides are sprayed.",
                        },
                    ],
                    "items": [
                        "Low-cost consumer electronics have made underground acoustic sensors affordable for everyday farm use",
                        "Non-biological soil sounds during dry weather can mislead automated acoustic counting programmes",
                        "Thriving undisturbed pastures show a morning surge in underground creature sounds that disappears rapidly after pesticide use",
                    ],
                    "options": [
                        "Dr Simon Turner",
                        "Professor Arthur Bennett",
                        "Dr Claire Gibson",
                        "Yorkshire Pasture Union",
                    ],
                    "answer": [2, 1, 0],
                    "explanation": "第 1 题 low-cost consumer electronics made sensors affordable 对位 C 段前半句 Dr Claire Gibson rejects claims that probes remain too expensive + 智能手机麦克风芯片把成本压到每公顷二十英镑以下（配索引 2，严防把 rejects claims 看反！）；第 2 题 non-biological dry clay sounds mislead software 对位 B 段 Professor Arthur Bennett 警告干旱黏土开裂声易被软件误判为活跃昆虫（配索引 1）；第 3 题 morning surge in creature sounds vanishes after pesticide use 对位 A 段出场后在 C 段末尾单姓复现的 Turner demonstrates... dawn peak... vanishes within days whenever heavy chemical pesticides are sprayed（配索引 0）。",
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir08_1",
                "cardType": "rule",
                "ruleTitleZh": "人名配对全篇穷尽圈锚律：先扫到底圈齐单姓，先做一现再攻多现",
                "coreFormula": "Step 1 全篇从头到尾圈尽[全名+单姓] -> Step 2 跳过首现头衔背景 -> Step 3 锁单姓实质论断句",
                "pitfallSummaryZh": "最忌讳边看题边找人、在第一段看到全名读完没答案就慌乱瞎蒙；英文学术篇极爱在首段全名亮头衔，隔三段只写单姓亮真观点。",
                "remediationRoute": {
                    "unitId": "IR08",
                    "atomId": "atom:ielts:reading_ir08",
                    "stageIndex": 2,
                    "sliceId": "ir08_sl1_full_scan_surnames",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR08&stage=2",
                    "labelZh": "回看 IR08 全篇单姓穷尽圈定与河狸防洪慢镜头切片",
                },
                "variants": [
                    make_variant(
                        "ir08_dep1_v1",
                        "拿到一组含 4 位学者（A–D）的人名观点配对题时，正式读题比对前的第一步标准动作是什么？",
                        "快速扫视全文首段至末段，把 4 位学者的全名与后文单姓复现位置全部画圈标记",
                        [
                            (
                                "只读每段第一句主题句，默认学者观点绝对不会出现在段落中间或段尾",
                                "学者引述句恰恰最常作为论据或反方声音出现在段落中部及末尾，只看首句会漏掉大半人名。",
                                "reading_anchor_miss",
                            ),
                            (
                                "按题干第 1 题到第 4 题的顺序，默认第 1 题一定在第一段、第 4 题一定在最后一段",
                                "人名配观点题的题干列表通常是故意打乱顺序编排的，绝不可按顺序题思维硬套段落位置。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "在第一段找到某位学者的头衔和全名后立即停止往下扫读该学者的姓氏",
                                "漏掉后文单姓二次出场会直接错失该学者真正发表核心评价或转折警告的考点句。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "人名大写字母视觉辨识度极高，花 20 秒通篇圈齐所有全名和单姓坐标，能彻底杜绝“漏看末段单姓复现”的低级失分。",
                    ),
                    make_variant(
                        "ir08_dep1_v2",
                        "全篇圈完人名后发现：学者 A 出现 3 次，学者 B 出现 1 次，学者 C 出现 2 次，学者 D 出现 1 次。最优切入顺序是？",
                        "优先精读仅出现 1 次的 B 和 D 锁死两题，缩小选项池后再攻 C 和 A",
                        [
                            (
                                "偏要最先死磕出现 3 次的学者 A，把三处长难句全部逐词翻译完再看别人",
                                "先啃出现次数最多的人名耗时最长且干扰最多，不如先收割一现人名缩小待匹配观点池。",
                                "slow_reflex",
                            ),
                            (
                                "直接认定出现 3 次的学者 A 一定是文章作者本人，把所有正面观点全填 A",
                                "被多次引述的受访学者不等于文章作者，更不能不看引述句内容盲目包揽正面题干。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "默认只出现 1 次的学者 B 和 D 属于次要背景龙套，直接排除不予考虑",
                                "仅出现 1 次的学者往往句句干货、一击即中，是最稳拿分的黄金突破口。",
                                "reading_anchor_miss",
                            ),
                        ],
                        "一现学者定位范围最小、零跨段干扰，先锁定 B 和 D 能直接划掉两个题干，让后续多现学者的比对效率翻倍。",
                    ),
                    make_variant(
                        "ir08_dep1_v3",
                        "若某段先写 'Dr Rachel Foster surveyed twelve coastal marshes in Norfolk.'，紧接着下一句没再写姓氏而是写 'She concluded that oyster reefs halve wave erosion.'，定位时应注意什么？",
                        "圈定人名句后必须顺带扫一眼紧邻下一句的代词（She / He / Their team）接力结论",
                        [
                            (
                                "只要下一句没有再次印刷 Foster 字母拼写，就绝不把 She concluded 算作她的观点",
                                "英文为避免重复常在首句点名动作、次句用人称代词 She/He 引出核心结论，割裂上下句必丢答案。",
                                "reading_anchor_miss",
                            ),
                            (
                                "直接拿第一句里的 twelve coastal marshes in Norfolk 去选含“诺福克旅游业”的干扰项",
                                "第一句只是调研地点背景，抓取地名原词去配无中生有的旅游业选项属于典型原词拼贴错配。",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "把紧邻下一句的 She 自动理解成另一位在前一段出场过的女性学者",
                                "代词默认指代本段紧邻前一句刚确立的主语 Dr Rachel Foster，跨段乱指代会张冠李戴。",
                                "subject_reversal",
                            ),
                        ],
                        "“首句姓名+调研动作，次句代词 She/He/They + concluded/found 核心观点”是高频双句结构，定位人名后必读紧邻代词句。",
                        example_sentence="She concluded that restored oyster reefs halve wave erosion along low-lying marshes.",
                        example_zh="她得出结论：修复后的牡蛎礁能将低洼盐沼沿岸的海浪侵蚀减半。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir08_2",
                "cardType": "rule",
                "ruleTitleZh": "人名配对引述极性铁律：严分“学者主张（maintains）”与“所批靶子（dismisses）”",
                "coreFormula": "contends/demonstrates/advocates = 正向本人观点 | disputes/dismisses/casts doubt on = 负向反驳靶子",
                "pitfallSummaryZh": "看到人名句与题干出现大片同义词重合时切勿狂喜秒选——先看中间那个引述动词！若是 dismisses the notion that，学者真实观点恰恰与后面从句相反。",
                "remediationRoute": {
                    "unitId": "IR08",
                    "atomId": "atom:ielts:reading_ir08",
                    "stageIndex": 2,
                    "sliceId": "ir08_sl2_endorse_vs_reject",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR08&stage=2",
                    "labelZh": "回看 IR08 引述动词赞同 vs 批驳极性光谱切片",
                },
                "variants": [
                    make_variant(
                        "ir08_dep2_v1",
                        "原文写：'Dr Patrick Walsh refutes earlier claims that bronze tools reached northern Scotland solely through armed invasion.' 哪项可配给 Walsh？",
                        "青铜工具传入苏格兰北部并非单纯依靠武装入侵，还存在其他非武力传播途径",
                        [
                            (
                                "青铜器冶炼技术完全是伴随外来部落的武装军事入侵才首次传入苏格兰北部的",
                                "把 refutes earlier claims that（驳斥了早先关于……的说法）彻底看反，错把被驳斥的靶子配给 Walsh。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "苏格兰北部各地遗址在青铜时代从未出土过任何一件青铜农具或金属武器",
                                "Walsh 驳斥的是“仅靠武装入侵传入”这一单一传播途径，并未否认当地存在青铜工具。",
                                "absolute_modifier",
                            ),
                            (
                                "青铜工具最初完全依靠和平海上贸易传入苏格兰北部，期间从未发生过任何部落武装冲突",
                                "过度反推陷阱：否定“唯靠武装入侵单一途径（solely）”仅说明尚有其他传播渠道，绝不等于断言零武装冲突。",
                                "tfng_overinference",
                            ),
                        ],
                        "refutes earlier claims that... solely through armed invasion 否定了“唯武力入侵传播论”，即主张传入途径不限于武装入侵。",
                    ),
                    make_variant(
                        "ir08_dep2_v2",
                        "下列哪组学术引述表达全部属于学者对该从句观点持“怀疑或否定批驳”态度？",
                        "casts doubt on / calls into question / dismisses the assumption that",
                        [
                            (
                                "contends that / lends fresh weight to / demonstrates convincingly that",
                                "这三组全部属于强力正向支持与实证背书表达，没有任何怀疑或批驳含义。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "maintains that / advocates / underscores the vital role of",
                                "maintains（坚持主张）、advocates（倡导）与 underscores（强调）均为正向肯定立场词。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "concurs with / corroborates / echoes the findings of",
                                "concurs with（赞同）、corroborates（证实）与 echoes（呼应支持）全部表示一致认同。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "casts doubt on、calls into question 与 dismisses the assumption that 是雅思阅读三大经典负向批驳信号，见之必做极性翻转。",
                        example_sentence="Recent isotope data casts doubt on the assumption that ancient tin came from a single mine.",
                        example_zh="最新的同位素数据对“古代锡矿全部来自单一矿区”的假设提出了质疑。",
                    ),
                    make_variant(
                        "ir08_dep2_v3",
                        "原文写：'While critics allege that offshore wind turbines disrupt crab migration, Dr Claire Gibson points out that rock armour piled around turbine bases acts as an artificial reef shelter for young crabs.' Gibson 的观点是？",
                        "风机基座周围的护底岩石能充当人工礁石庇护幼蟹",
                        [
                            (
                                "海上风力发电机组严重干扰了成年螃蟹的季节性迁徙路线",
                                "张冠李戴：干扰螃蟹迁徙是 While 从句里 critics（批评者）的指控，而非主句 Gibson 的观点。",
                                "ielts:reading_opinion_polarity",
                            ),
                            (
                                "工程团队必须拆除风机底部的所有护底岩石以恢复平坦海床",
                                "Gibson 正是在肯定护底乱石充当人工鱼礁庇护幼蟹的生态益处，绝非要求拆除岩石。",
                                "subject_reversal",
                            ),
                            (
                                "海上风电场周边的螃蟹捕捞产量将在三年内彻底归零",
                                "与护底岩石庇护幼蟹的正向生态结论完全相悖，且“三年归零”纯属凭空臆造。",
                                "absolute_modifier",
                            ),
                        ],
                        "While 让步从句引出反方 critics 的指责做铺垫，主句 Dr Claire Gibson points out that... 才是归属于她本人的核心论断。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Reading IR08"),
}


# =============================================================================
# IR09 — Single MCQ: Four Distractor Moulds & Global Attitude/Purpose (100% mcq_single)
# =============================================================================
UNIT_IR09: Dict[str, Any] = {
    "unitId": "IR09",
    "atomId": "atom:ielts:reading_ir09",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 9,
    "code": "IR09",
    "titleZh": "阅读四选一单选（Single MCQ）：四大干扰项模具解剖与态度/主旨题破局",
    "subtitleZh": "审题只读题干不看选项防先入为主：用“原词拼贴、因果/伪比较、绝对词/时态、全局态度”四把手术刀排雷",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L3.9"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么单选题早已定位到了正确的那两句话，最后二选一却总能精准挑中出题人挖的坑？",
        "scenarioContextZh": "因为大多数考生一上来先把 A/B/C/D 四个长选项全读一遍——3 个精心编造的假故事瞬间污染大脑工作记忆，回原文一看到某个选项里有 4 个熟悉的原文长单词，就开心地跳进了“跨句原词拼贴”模具！",
        "contrastivePair": {
            "wrongSentence": "先把 A/B/C/D 四个长选项默译一遍带着四个剧本去原文对号入座 -> 秒选原词重现最多的干扰项",
            "wrongNoteZh": "75% 的选项内容都是污染视线的假剧本，先读选项极易被高密度原词剪贴项洗脑。",
            "rightSentence": "Read only the question stem first to locate the evidence sentence, predict its core meaning, and then dissect the four options.",
            "rightNoteZh": "阅读单选严格遵守“遮住选项只拿题干定位 -> 读懂原文证据句主谓逻辑 -> 再开选项逐一排雷核对同义改写”。",
        },
        "cognitiveInsightZh": "雅思阅读单选严格按文章顺序出题！前几道细节题专拆三大假模具（①原词拼贴改条件/主谓 ②因果倒置与伪比较 ③`all/completely/will soon` 极端量化与时态偷换）；最后一道全文主旨/态度题专防“末段细节以偏概全”与“极端褒贬词”。",
        "entryQuickCheck": make_quick_check(
            "ir09_s1_qc",
            "作答阅读四选一单选题（第 31–35 题）时，最能防止被错误选项带偏的标准操作顺序是？",
            "只读题干画锚点回文定位，先吃透原文证据句意思，最后再看 A–D 剥离三大干扰模具",
            [
                (
                    "定位前先把第 31 到 35 题共二十个长选项逐句通读翻译，带着全部选项印象去原文找眼熟的原词",
                    "二十个选项中有十五个是蓄意扭曲逻辑的假信息，提前精读只会造成严重的记忆串味与先入为主偏差。",
                    "ielts:reading_mcq_distractor",
                ),
                (
                    "默认单选题和段落细节配对一样是彻底乱序的，每做一题都重新从第一段第一句扫起",
                    "阅读 Single MCQ 严格遵循顺序原则（除末题偶考全文主旨外），上一题定位点以下顺藤摸瓜即可锁下一题。",
                    "slow_reflex",
                ),
                (
                    "定位到段落后不读完整句法关系，哪个选项跟原文一模一样的实词个数最多就直接选哪个",
                    "高密度原词照搬恰恰是“原词拼贴模具”的典型特征，真答案几乎必对核心谓语和名词做同义换血。",
                    "ielts:reading_mcq_distractor",
                ),
            ],
            "先只读题干定位并自主理解原文证据句，胸中有标尺后再审视 A–D，所有篡改因果、条件和程度的伪装都会瞬间现形。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "ir09_sl1_verbatim_collage",
                "branchTag": "verbatim_collage_trap",
                "badge": "阅读机制 1",
                "headlineZh": "干扰模具一：跨句原词拼贴（Verbatim Word-Collage）——词全是原文的，主谓或条件全改了",
                "explanationZh": "出题人从定位句前半句剪两个专名，再从下一句剪两个醒目名词，中间悄悄把 `although` 换成 `because`，或把施事者与受事者颠倒。凡见连抄 3 个以上原文亮眼长词的选项，第一反应不是勾选，而是严查连词与主谓宾方向！",
                "formulaText": "相邻两句醒目原词大拼盘 + 偷换[主宾方向 / although->only if / 否定词遗漏] = 一号高危假选项",
                "contrastivePair": {
                    "wrongSentence": "原文: 'Kelp forests shelter juvenile cod, though coastal dredging buries rocky holdfasts.' -> 错选 'Coastal dredging helps juvenile cod shelter inside rocky holdfasts'",
                    "wrongNoteZh": "选项里的每个实词都在原文同一句里，却把疏浚掩埋固着器的破坏关系拼成了帮助幼鳕栖息！",
                    "rightSentence": "Distrust options stitching verbatim phrases across clauses and verify that agent, verb, and condition match the source sentence.",
                    "rightNoteZh": "越见原词扎堆越要核查“谁对谁做了什么、条件是否反了”，真解往往写成 Seabed excavation smothers the anchors that seaweed beds rely on。",
                },
                "microCheck": make_quick_check(
                    "ir09_s2_qc1",
                    "原文写：'While recycled brick aggregate lowers roadbed carbon footprints, frost heave cracks pavements unless engineers blend in porous lime mortar.' 正确选项是？",
                    "Crushed waste brick requires breathable lime binder to prevent freezing damage in road bases.",
                    [
                        (
                            "Porous lime mortar causes frost heave cracks whenever recycled brick aggregate lowers carbon footprints.",
                            "典型原词拼贴陷阱：集齐全部原词，却把“掺石灰砂浆防冻胀开裂”颠倒成“石灰砂浆导致冻胀开裂”。",
                            "ielts:reading_mcq_distractor",
                        ),
                        (
                            "Engineers have stopped using recycled brick aggregate because it doubles roadbed carbon footprints.",
                            "把 lowers roadbed carbon footprints（降低碳足迹）直接篡改为 doubles（翻倍）并捏造停用。",
                            "subject_reversal",
                        ),
                        (
                            "Pavements built with porous lime mortar never require winter maintenance in any climate.",
                            "滥用绝对化限定词 never... in any climate，超出了掺石灰砂浆预防冻胀开裂的文本边界。",
                            "absolute_modifier",
                        ),
                    ],
                    "recycled brick aggregate -> crushed waste brick，porous lime mortar -> breathable lime binder，unless... frost heave cracks -> requires... to prevent freezing damage。",
                ),
            },
            {
                "sliceId": "ir09_sl2_causality_quantifier",
                "branchTag": "causality_quantifier_trap",
                "badge": "阅读机制 2",
                "headlineZh": "干扰模具二与三：因果倒置/伪比较 + 极端量化词与时态偷换",
                "explanationZh": "模具二把原文伴随或结果反说成原因，或凭空捏造 `more reliable than X` 伪比较；模具三把原文温和词 `some / partially / used to / may soon` 悄悄升级为 `all / completely / currently / permanently`。核对选项时务必圈出比较级、数量词与时态助动词！",
                "formulaText": "核查三红线：①因果箭头反没反/有无伪造比较级 ②some/partially 是否被吹成 all/entirely ③used to/may 是否被改成 now/will",
                "contrastivePair": {
                    "wrongSentence": "原文: 'Some Alpine glaciers used to recover mass during snowy springs.' -> 错选 'All Alpine glaciers will soon regain their full winter mass'",
                    "wrongNoteZh": "同时踩中量化词膨胀（Some -> All）与时态偷换（used to 过去曾 -> will soon 即将）两颗地雷！",
                    "rightSentence": "Audit quantifiers, comparatives, and tense markers against the source text before accepting any plausible-sounding option.",
                    "rightNoteZh": "做最后二选一时专门拿放大镜对齐三个维度：数量范围、比较关系、过去/现在/将来时态。",
                },
                "microCheck": make_quick_check(
                    "ir09_s2_qc2",
                    "原文写：'In the nineteenth century, oyster beds partially filtered murky Thames water, and river turbidity rose sharply after overharvesting wiped out those reefs.' 哪项无陷阱？",
                    "Depleting historic oyster reefs contributed to cloudier water conditions in the Thames.",
                    [
                        (
                            "Murky Thames water wiped out nineteenth-century oyster beds more rapidly than commercial overharvesting.",
                            "同时犯下因果倒置（原是过度捕捞毁礁导致水变浑，反说成浑水毁礁）与伪造比较级（more rapidly than）两重错误。",
                            "ielts:reading_mcq_distractor",
                        ),
                        (
                            "Oyster beds completely purified all industrial pollutants across the Thames throughout the nineteenth century.",
                            "极端量化膨胀：把原文克制的 partially filtered murky water 夸大成 completely purified all industrial pollutants。",
                            "absolute_modifier",
                        ),
                        (
                            "Newly planted oyster reefs will soon restore crystal-clear water across the modern Thames.",
                            "时态偷换加无中生有：原文全句均为十九世纪历史事实，完全未提及当代新种牡蛎礁即将恢复清澈河水。",
                            "ielts:reading_mcq_distractor",
                        ),
                    ],
                    "overharvesting wiped out those reefs -> depleting historic oyster reefs，river turbidity rose sharply -> contributed to cloudier water conditions。",
                ),
            },
            {
                "sliceId": "ir09_sl3_global_purpose_tone",
                "branchTag": "global_purpose_tone",
                "badge": "阅读机制 3",
                "headlineZh": "末题全文主旨与作者态度破局：砍末段局部诱饵，选“有保留的审慎客观”",
                "explanationZh": "阅读单选最后一题常问 `What is the writer's main purpose / attitude?`。学术篇章作者极少极端狂热（`unreserved enthusiasm`）或彻底绝望痛骂（`outraged dismissal`），真解多为审慎乐观/客观权衡（`qualified optimism / cautious evaluation`）；同时严防把仅出现在最后一段的展望细节误选为全文总目的！",
                "formulaText": "全文主旨 = 首段议题 + 各段主干合集（砍仅占末段的细节项） | 学术态度 = 审慎/有前提肯定（砍极端狂热或全盘否定）",
                "contrastivePair": {
                    "wrongSentence": "文章前三段讲新技术原理与优势、第四段讲成本瓶颈、末段提了一句波兰试点，主旨题错选 'To promote a recent Polish pilot scheme'",
                    "wrongNoteZh": "刚读完最后一段对波兰印象最深（近因效应），误把末段三行字的收尾例子当成了统摄全文的写作目的！",
                    "rightSentence": "Synthesise the overarching argument across all paragraphs and favour measured academic tones such as cautious optimism over extreme stances.",
                    "rightNoteZh": "克服末段近因效应，回看全篇“潜力+瓶颈”双面结构，锁定 To assess both the promise and practical hurdles of a technology。",
                },
                "microCheck": make_quick_check(
                    "ir09_s2_qc3",
                    "一篇文章用三段肯定“钠离子电池原料廉价且低温性能优异”，第四段指出“能量密度偏低暂不适合远程重卡，但在电网储能领域前景广阔”。作者的整体态度是？",
                    "Qualified optimism regarding its suitability for stationary energy storage",
                    [
                        (
                            "Unconditional certainty that sodium batteries will immediately replace all lithium vehicle packs",
                            "极端狂热态度陷阱：无视第四段能量密度偏低不适合远程重卡的明确限制，滥用 Unconditional 与 all。",
                            "absolute_modifier",
                        ),
                        (
                            "Bitter scepticism towards any further public funding for battery chemistry research",
                            "极端敌视否定陷阱：作者高度肯定其原料廉价、耐低温及电网储能前景，绝非辛辣质疑一切电池研发拨款。",
                            "ielts:reading_global_purpose",
                        ),
                        (
                            "Indifferent neutrality that avoids drawing any practical conclusions about battery uses",
                            "末段明确得出了“暂不适重卡、极适电网储能”的实用分野结论，并非不置可否的冷漠中立。",
                            "ielts:reading_global_purpose",
                        ),
                    ],
                    "既肯定原料与低温优势及储能前景，又客观点出重卡局限，“有保留的审慎乐观（Qualified optimism）”最契合学术语调。",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "ir09_we_seagrass_meadows",
            "modality": "reading",
            "title": "威尔士海湾海草床麻袋播撒修复四选一三大假模具逐层解剖",
            "questionTypeLabel": "Reading Single MCQ (4-Option Distractor Mould Dissection)",
            "contextPassageOrTranscript": "Sheltered sea grass meadows around the British coastline capture carbon rapidly and provide vital nurseries for young Atlantic cod, yet over eighty percent of historical beds vanished during the twentieth century owing to port dredging and harbour sewage discharge. Early marine restoration teams attempted to replant bare Welsh bays by broadcasting loose sea grass seeds directly from small boats during calm spring tides. Although millions of healthy seeds settled onto the sandy seabed, winter storm swells washed away most germinating shoots before their fragile root hairs could anchor firmly into shifting sediment, while foraging green crabs consumed much of what remained. Less than four percent of those unprotected seeds survived their first winter to establish mature underwater meadows. In 2020, conservationists from Swansea tested a simple biodegradable alternative: packing seeds mixed with coastal mud inside weighted hessian sacking bags strung along seabed ropes. Because rough burlap fibres shielded seeds from hungry crabs and heavy damp mud held the bags steady against winter currents, shoot survival climbed sixfold compared with loose broadcasting. Researchers caution, however, that hessian-bag planting alone will fail in estuaries where untreated agricultural runoff still clouds shallow water and blocks sunlight. Long-term coastal recovery must therefore pair seabed seed bags with stricter farm-waste controls across upstream river valleys.",
            "questionStem": "According to the passage, why did early sea grass replanting trials in Welsh bays suffer heavy losses?",
            "options": [
                "A. Port dredging vessels and harbour sewage destroyed the weighted hessian sacking bags during calm spring tides.",
                "B. Young shoots failed to take root in mobile sand during rough weather and were eaten by marine predators.",
                "C. Green crabs multiplied more rapidly in Welsh bays than in any other coastal waters around Britain.",
                "D. Loose seeds broadcast from small boats were completely sterile and incapable of germinating on sandy seabeds.",
            ],
            "answerSummaryZh": "正确选项为 B：只读题干锁 early seagrass replanting trials in Welsh bays，原文明确归因为①冬季风暴浪涌在幼苗纤弱根毛扎稳流沙前将其冲走 + ②觅食青蟹吃掉剩余部分，完整同义重构为选项 B（排除 A 跨句原词拼贴、C 伪比较级、D 极端否定反转）。",
            "steps": [
                {
                    "stepId": "ir09_we_st1",
                    "stepBadge": "第 1 步 · 遮选项读题干，锁早期试验病因句",
                    "instructionZh": "不看选项先拿题干锚点 early seagrass replanting trials / Welsh bays 定位到第二、三句，读懂自主答案：风暴冲走未扎根幼苗 + 青蟹啃食。",
                    "focusHighlights": [
                        {"text": "Early marine restoration teams attempted to replant bare Welsh bays", "role": "signal", "label": "题干锚点对位"},
                        {"text": "winter storm swells washed away most germinating shoots before their fragile root hairs could anchor firmly into shifting sediment", "role": "verb", "label": "病因一：浪涌冲走未扎根幼苗"},
                        {"text": "foraging green crabs consumed much of what remained", "role": "verb", "label": "病因二：青蟹觅食啃噬"},
                    ],
                },
                {
                    "stepId": "ir09_we_st2",
                    "stepBadge": "第 2 步 · 手术切除“原词拼贴”与“伪比较级”模具",
                    "instructionZh": "打开选项比对：A 把首句二十世纪历史消失原因（疏浚排污）与后文 2020 年麻袋方案强行跨时空剪贴；C 看见青蟹原词却凭空捏造最高级/比较级！",
                    "focusHighlights": [
                        {"text": "vanished during the twentieth century owing to port dredging and harbour sewage discharge", "role": "modifier", "label": "首句历史成因（A 项剪贴源）"},
                        {"text": "weighted hessian sacking bags", "role": "object", "label": "2020 改良物（A 项错位受体）"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 A", "trapTypeZh": "跨句原词大拼贴", "reasonZh": "将首句历史退化成因（port dredging / sewage）、第二句 calm spring tides 与第四句 2020 年 hessian bags 跨时空乱炖成假句。"},
                        {"label": "选项 C", "trapTypeZh": "无中生有伪比较", "reasonZh": "原文仅提青蟹吃掉剩余种子幼苗，从未比较威尔士海湾与英国其他海域的青蟹繁殖速度。"},
                    ],
                },
                {
                    "stepId": "ir09_we_st3",
                    "stepBadge": "第 3 步 · 切除“极端否定”并核准零原词同义真解",
                    "instructionZh": "识别 D 项 completely sterile（完全不育无法发芽）与原文 healthy seeds / germinating shoots 正面冲突；确认 B 项完成双病因同义换血。",
                    "focusHighlights": [
                        {"text": "Although millions of healthy seeds settled onto the sandy seabed", "role": "modifier", "label": "排除 D 项依据"},
                    ],
                    "eliminatedDistractors": [
                        {"label": "选项 D", "trapTypeZh": "极端词+事实反转", "reasonZh": "原文明确写 healthy seeds 与 germinating shoots（正在发芽的新芽），D 项“完全不育无法发芽”彻底说反。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "ir09_we_st3_qc",
                        "若在本段末尾追问一道态度/结论单选：'What is the researchers' view on using weighted hessian bags for seagrass restoration?'，最准确的是？",
                        "The technique boosts seedling survival markedly but still depends on clean, clear estuary water.",
                        [
                            (
                                "Weighted hessian bags guarantee full seagrass recovery even in heavily polluted agricultural estuaries.",
                                "与末句 Researchers caution... will fail in estuaries where untreated agricultural runoff still clouds shallow water 直接相反。",
                                "absolute_modifier",
                            ),
                            (
                                "Hessian sacking should be abandoned immediately because burlap fibres block sunlight from reaching shoots.",
                                "遮挡阳光的是未经处理的农业径流浑水，而粗麻纤维恰恰保护种子免遭青蟹啃食并使存活率翻六倍。",
                                "subject_reversal",
                            ),
                            (
                                "Loose seed broadcasting from small boats remains six times cheaper and more reliable than hessian bags.",
                                "伪造省钱比较级且把“麻袋法存活率高六倍”反向篡改成了“散播法更可靠”。",
                                "ielts:reading_mcq_distractor",
                            ),
                        ],
                        "倒数第二句肯定存活率提升六倍，末句 Researchers caution 补充农业径流浑水遮光时单靠麻袋仍会失败，属典型“肯定成效+限定前提”。",
                    ),
                    "takeawayRuleZh": "单选真答案极少连抄三个以上原文原词（如 shifting sediment -> mobile sand, green crabs -> marine predators）；越眼熟的原词串越要查时空和主谓！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "ir09_s3_d1",
                "tierLabel": "locate",
                "branchTag": "verbatim_collage_trap",
                "errorTags": ["ielts:reading_mcq_distractor", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单选排雷 1：识破跨句原词剪贴篡改条件与施受关系（古罗马海港火山灰混凝土）",
                    "passage": "Modern steel-reinforced concrete piers often corrode within five decades because seawater seeps through hairline cracks and rusts internal iron bars. By contrast, two-thousand-year-old Roman harbour breakwaters built without steel reinforcement have grown stronger under constant wave impact. Electron microscopy reveals that builders mixed volcanic ash with quicklime pellets; whenever seawater percolates into a newly formed fissure, those trapped lime pockets dissolve and recrystallise into interlocking calcium-aluminium minerals that seal the gap before waves can widen it.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s3_d1_q1",
                            "How do ancient Roman harbour breakwaters repair internal cracks when exposed to seawater?",
                            "Reactive lime particles inside the mortar dissolve upon contact with water and form gap-filling crystals.",
                            [
                                (
                                    "Internal iron bars mixed with volcanic ash prevent seawater from seeping into hairline cracks.",
                                    "跨句原词拼贴陷阱：把首句现代码头锈蚀的 internal iron bars 强行嫁接到明确写着 built without steel reinforcement 的古罗马防波堤上。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Constant wave impact crushes interlocking calcium-aluminium minerals until quicklime pellets wash out to sea.",
                                    "施受与因果彻底写反：原文是生石灰颗粒遇海水溶解再结晶为钙铝矿物封堵裂缝，而非海浪击碎矿物冲走石灰。",
                                    "subject_reversal",
                                ),
                                (
                                    "Roman builders coated breakwater surfaces every five decades with fresh quicklime and molten steel.",
                                    "把首句现代混凝土五十年的寿命上限 five decades 剪贴成古罗马工匠每五十年刷一次石灰与钢水。",
                                    "ielts:reading_mcq_distractor",
                                ),
                            ],
                            "trapped lime pockets dissolve and recrystallise into interlocking... minerals that seal the gap 完整同义改写为活性石灰颗粒遇水溶解生成填缝晶体。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
            {
                "drillId": "ir09_s3_d2",
                "tierLabel": "locate",
                "branchTag": "causality_quantifier_trap",
                "errorTags": ["ielts:reading_mcq_distractor", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单选排雷 2：解剖因果倒置/伪比较与量化词时态偷换（医院病房昼夜节律采光）",
                    "passage": "Windowless intensive-care cubicles used to keep overhead fluorescent tubes burning at uniform brightness twenty-four hours a day so nurses could check monitors easily. Clinical sleep audits in Edinburgh later showed that unchanging glare disrupted melatonin cycles and prolonged recovery among elderly surgical patients. When one refurbished ward installed programmable skylights paired with warm amber night strips, some recovering patients slept nearly ninety minutes longer per night and requested fewer sedative tablets, although severely feverish patients showed only modest sleep gains.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s3_d2_q1",
                            "Why did older intensive-care cubicles maintain constant bright lighting throughout the night?",
                            "It allowed nursing staff to read bedside medical displays without difficulty at any hour.",
                            [
                                (
                                    "Elderly surgical patients requested constant fluorescent light because sedative tablets disrupted their eyesight.",
                                    "因果与主体双重错位：常亮荧光灯是为了方便护士随时查看监护仪，而非老年患者因镇静剂影响视力主动要求开灯。",
                                    "subject_reversal",
                                ),
                                (
                                    "Fluorescent tubes stabilised patient melatonin cycles more reliably than programmable skylights.",
                                    "伪造比较级兼黑白颠倒：恒定刺眼强光恰恰扰乱了褪黑素节律（disrupted melatonin cycles），绝非比可调天窗更能稳定节律。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Edinburgh building regulations still require all surgical wards to stay windowless twenty-four hours a day.",
                                    "时态偷换（used to 过去曾 -> still require 至今仍强制）加无中生有的法规编造。",
                                    "ielts:reading_mcq_distractor",
                                ),
                            ],
                            "首句 used to keep... so nurses could check monitors easily 点明早期昼夜恒亮照明的初衷是方便护理人员随时看清监护屏幕。",
                        ),
                        make_mcq_question(
                            "ir09_s3_d2_q2",
                            "What did the refurbished Edinburgh ward trial show about programmable daylight and amber night lighting?",
                            "Certain patients enjoyed longer nightly sleep and relied less on sleeping medication, though benefits varied.",
                            [
                                (
                                    "Every surgical patient including those with severe fevers eliminated sedative tablets completely within days.",
                                    "极端量化膨胀：把原文克制的 some... fewer sedative tablets 及高烧患者仅微弱改善，夸大为 Every patient... eliminated completely。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Warm amber night strips caused mild fevers among patients who slept ninety minutes longer than usual.",
                                    "恶意因果拼贴：高烧患者（severely feverish patients）是原有重症亚群，并非琥珀色夜灯与多睡九十分钟导致发烧。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Hospitals across Scotland will soon demolish all older wards that lack natural roof skylights.",
                                    "将来时态凭空外推（will soon demolish all older wards），原文仅报道爱丁堡单个翻修病区的临床对照结果。",
                                    "tfng_overinference",
                                ),
                            ],
                            "some recovering patients -> certain patients，requested fewer sedative tablets -> relied less on sleeping medication，although... modest gains -> benefits varied。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
            {
                "drillId": "ir09_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "global_purpose_tone",
                "errorTags": ["ielts:reading_global_purpose", "absolute_modifier"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单选排雷 3：作者态度与立场温度计判别（历史城区动态拥堵收费算法）",
                    "passage": "Dynamic road-pricing algorithms that raise toll rates automatically whenever city-centre traffic slows look appealingly neat on transport economists' spreadsheets. Early trials in two European capitals undeniably trimmed rush-hour car entries by eighteen percent and funded cleaner electric shuttle buses. Yet municipal enthusiasm ought to be tempered by equity audits showing that variable tolls hit night-shift hospital cleaners and delivery drivers hardest—workers who cannot simply reschedule shifts or work from home when surge tariffs kick in. Without targeted rebates or reliable late-night rail alternatives, algorithmic tolls risk pricing essential workers out of the very cities they keep running.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s3_d3_q1",
                            "What is the writer's overall attitude towards algorithmic road-pricing schemes in city centres?",
                            "Measured acknowledgement of traffic cuts tempered by concern for shift workers",
                            [
                                (
                                    "Unreserved enthusiasm for expanding surge tolls immediately across all European metropolitan areas",
                                    "极端赞美陷阱：完全无视第三、四句 Yet municipal enthusiasm ought to be tempered 对夜班基层劳动者公平性风险的严正警告。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Outright dismissal of road pricing on the grounds that trials failed to reduce rush-hour car traffic",
                                    "极端全盘否定且违背事实：第二句明确承认 undeniably trimmed rush-hour car entries by eighteen percent。",
                                    "ielts:reading_global_purpose",
                                ),
                                (
                                    "Detached indifference towards how transport tariffs affect either bus funding or night-shift commuters",
                                    "作者明确使用 ought to be tempered 与 risk pricing essential workers out 表达政策关切，绝非莫不关心的冷漠中立。",
                                    "ielts:reading_global_purpose",
                                ),
                            ],
                            "第二句 undeniably 肯定减拥堵 18% 实效，第三四句 Yet... ought to be tempered 警示若无退税或夜班公交配套会伤害刚性通勤工人，属审慎权衡态度。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
            {
                "drillId": "ir09_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "verbatim_collage_trap",
                "errorTags": ["ielts:reading_mcq_distractor", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单选排雷 4：零原词高度同义重构 vs 原词扎堆陷阱（安第斯高寒冻干马铃薯）",
                    "passage": "High on the Andean plateau above three thousand eight hundred metres, bitter frosts ruin fresh tubers left outdoors, yet indigenous farmers turned extreme diurnal temperature swings into a natural food-preservation engine centuries ago. Harvested potatoes are spread across straw mats overnight to freeze solid under clear mountain skies, then trampled barefoot under intense midday sun to squeeze out cellular moisture. Repeated over five days, this freeze-drying cycle yields feather-light tubers that resist fungal rot inside stone granaries for up to a decade without salt or smoke.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s3_d4_q1",
                            "What enables traditional Andean farmers to preserve harvested potatoes for many years?",
                            "Alternating night freezing with daytime pressing expels moisture to prevent decay.",
                            [
                                (
                                    "Packing fresh tubers in salt and wood smoke inside heated stone granaries prevents bitter frost damage.",
                                    "原词反义拼贴：末句明确写明 without salt or smoke（无需盐腌或烟熏），该项直接把否定介词改成肯定手段。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Growing frost-proof potato varieties that never freeze even above three thousand eight hundred metres.",
                                    "事实颠倒加绝对词：块茎在夜间晴空下恰恰会冻实（freeze solid），农户正是利用结冰再踩压脱水而非种植永不结冰品种。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Burning dry straw mats at midday to shield fragile cellular moisture from intense mountain sunlight.",
                                    "恶意拼贴 straw mats / midday / cellular moisture 原词，却把“铺草席冻干并踩出细胞水分”编成“烧草席留住细胞水分”。",
                                    "ielts:reading_mcq_distractor",
                                ),
                            ],
                            "零原词同构改写：overnight freeze + trampled under midday sun -> alternating night freezing with daytime pressing；squeeze out moisture + resist fungal rot -> expels moisture to prevent decay。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
            {
                "drillId": "ir09_s3_d5",
                "tierLabel": "transform",
                "branchTag": "global_purpose_tone",
                "errorTags": ["ielts:reading_global_purpose", "ielts:reading_mcq_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单选排雷 5：细节因果题 + 末题全文写作目的（克服末段近因效应：古树年轮氧同位素）",
                    "passage": "Tree-ring widths have helped climate historians reconstruct past droughts across temperate oak forests for nearly a century, because wide rings reliably reflect wet growing seasons while narrow rings signal dry years. In humid tropical rainforests, however, many evergreen species grow continuously year-round without forming visible annual ring boundaries, leaving huge blank spots on historical monsoon maps. Over the past decade, climate chemists have bridged that gap by measuring subtle shifts in oxygen isotopes locked inside wood cellulose: heavy monsoon downpours leave a distinct chemical signature even in tropical trunks that look uniform to the naked eye. Last month, a laboratory in Oxford began training visiting graduate students from Brazil to run laser isotope scans on salvaged mahogany beams from seventeenth-century colonial churches.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s3_d5_q1",
                            "Why did conventional tree-ring width analysis fail to map historical rainfall across many tropical rainforests?",
                            "Numerous tropical trees add wood steadily throughout the year without producing clear seasonal ring lines.",
                            [
                                (
                                    "Heavy monsoon downpours washed away oxygen isotopes from temperate oak forests every wet season.",
                                    "跨句原词杂交：把温带橡树林（temperate oak forests）与热带季风暴雨氧同位素混为一谈，且雨水留下而非冲走化学印记。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Seventeenth-century builders cut down all old mahogany trees before climate historians could measure them.",
                                    "抓取末句旧教堂桃花心木梁例子编造“十七世纪砍光全部古树”的极端因果，完全偏离热带树木不长清晰年轮的植物学原因。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Naked-eye ring counting proved far more accurate than laser isotope scans in humid evergreen forests.",
                                    "伪比较级且颠倒是非：热带树干肉眼看似均匀无轮，恰恰要靠氧同位素测量弥补传统肉眼量年轮的空白。",
                                    "subject_reversal",
                                ),
                            ],
                            "第二句明确解释：湿润热带雨林中许多常绿树种全年连续生长，不形成肉眼可见的年度年轮分界线。",
                        ),
                        make_mcq_question(
                            "ir09_s3_d5_q2",
                            "What is the writer's main purpose in this passage as a whole?",
                            "To show how chemical wood analysis fills a regional gap in traditional ring dating",
                            [
                                (
                                    "To advertise a new Oxford postgraduate training course for Brazilian forestry students",
                                    "典型“末段近因局部陷阱”：牛津培训巴西研究生仅占全文最后一句例证，绝非统摄全篇的写作总目的。",
                                    "ielts:reading_global_purpose",
                                ),
                                (
                                    "To argue that traditional ring-width measurements in temperate oak forests were fundamentally flawed",
                                    "首句明确肯定传统年轮宽度在温带橡树林可靠有效（reliably reflect），作者只是指出其在热带无年轮树种上的地域盲区。",
                                    "ielts:reading_global_purpose",
                                ),
                                (
                                    "To campaign for stricter legal protection of seventeenth-century colonial churches in South America",
                                    "拿最后三个词 colonial churches 发散出文物保护运动，与全篇古气候季风重建的科学主题无关。",
                                    "tfng_overinference",
                                ),
                            ],
                            "统合全篇结构：首句肯定传统年轮法在温带的作用 -> 二句指出热带雨林无清晰年轮的局限 -> 三四句阐述木材纤维素氧同位素分析如何突破该瓶颈。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "ir09_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "global_purpose_tone",
                "errorTags": ["ielts:reading_mcq_distractor", "ielts:reading_global_purpose"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "长篇单选三连问综合迁移实战（细节条件 + 因果量化 + 全文主旨态度）：北欧防冻发泡废玻璃路基",
                    "passage": "Across northern Scandinavia, seasonal freeze-thaw cycles inflict costly damage on rural highways whenever groundwater trapped beneath asphalt expands into ice lenses during bitter winters and collapses into muddy ruts each spring. Traditionally, road engineers excavated deep trenches and filled them with thick layers of polystyrene plastic boards to insulate underlying soil, or hauled crushed quarry rock hundreds of kilometres by diesel lorry. Over the past fifteen years, Norwegian municipal engineers have increasingly replaced petrochemical foam boards with lightweight gravel-sized nuggets of foam glass manufactured from dirty mixed-colour bottle waste that conventional glass factories cannot easily remelt into clear jars. Inside electric kilns heated to nine hundred degrees Celsius with a pinch of mineral foaming agent, powdered waste glass puffs up into sealed honeycomb pellets. These pellets weigh barely a fifth as much as natural crushed stone while trapping insulating air pockets that block winter frost penetration. Because these rough angular nuggets interlock tightly under roller compaction, steep mountain embankments require thinner foundation trenches than stone aggregate demands. Nevertheless, materials researchers note that kiln firing still draws significant electricity, meaning foam-glass roadbeds cut lifecycle carbon emissions substantially only in regions powered largely by hydroelectric or wind generation rather than coal-fired grids.",
                    "questions": [
                        make_mcq_question(
                            "ir09_s4_d1_q1",
                            "What type of raw material is used to produce the foam-glass pellets described in the passage?",
                            "Soiled mixed-colour waste glass unsuitable for remelting into clear containers",
                            [
                                (
                                    "Pure transparent glass jars crushed alongside polystyrene plastic boards inside diesel lorries",
                                    "原词拼贴陷阱：把传统路基用的聚苯乙烯塑料板、柴油卡车与新玻璃罐强行杂交，与替换石化泡沫板及使用混色脏废玻璃完全相反。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Natural volcanic honeycomb stone quarried from steep mountain embankments across northern Norway",
                                    "偷换材质概念：honeycomb pellets 是废玻璃粉在九百度电窑中发泡制成的人造颗粒，并非开采自挪威陡坡的天然火山石。",
                                    "reading_anchor_miss",
                                ),
                                (
                                    "Groundwater ice lenses mixed with mineral foaming agents at sub-zero winter temperatures",
                                    "荒诞原词拼贴：把首句危害公路的地下冰透镜体与第四句高温电窑发泡剂拼凑在一起。",
                                    "ielts:reading_mcq_distractor",
                                ),
                            ],
                            "第三句 dirty mixed-colour bottle waste that conventional glassworks cannot easily remelt into clear jars 同义重构为因混色污染难以重熔制透明容器的废玻璃。",
                        ),
                        make_mcq_question(
                            "ir09_s4_d1_q2",
                            "According to materials researchers, under what condition do foam-glass roadbeds achieve major lifecycle carbon savings?",
                            "When the electric kilns used to bake the pellets draw power mainly from low-carbon renewable grids",
                            [
                                (
                                    "Foam-glass kilns eliminate electricity consumption completely regardless of whether local grids burn coal.",
                                    "同时踩中极端词（eliminate completely）与条件反转（末句明确指出电窑耗电不菲，燃煤电网下无法大幅减碳）。",
                                    "absolute_modifier",
                                ),
                                (
                                    "Foam-glass pellets weigh five times more than natural quarry rock, reducing diesel lorry journeys.",
                                    "数量倍数颠倒：第四句写 weighing barely a fifth as much as natural crushed stone（仅重五分之一），而非重五倍。",
                                    "ielts:reading_mcq_distractor",
                                ),
                                (
                                    "Polystyrene plastic boards insulate steep mountain embankments more sustainably than hydroelectric kilns.",
                                    "伪比较级陷阱：文中从未得出石化聚苯乙烯泡沫板比水电烧制的发泡玻璃更环保可持续的结论。",
                                    "ielts:reading_mcq_distractor",
                                ),
                            ],
                            "末句明确限定条件：电窑烧制耗电量可观，唯有在主要由水电或风电（而非燃煤电网）供电的地区才能大幅削减全生命周期碳排放。",
                        ),
                        make_mcq_question(
                            "ir09_s4_d1_q3",
                            "Which statement best summarises the writer's overall assessment of foam-glass highway foundations?",
                            "They bring solid engineering and recycling gains in cold regions when made with clean power.",
                            [
                                (
                                    "They represent a flawless miracle material that will soon replace every asphalt surface across Europe.",
                                    "极端赞美与偷换对象：既无视末句电网清洁度前提，又把路基隔热骨料偷换成替代全欧洲所有表层沥青路面。",
                                    "absolute_modifier",
                                ),
                                (
                                    "They have proven inferior to crushed quarry rock because angular pellets collapse into muddy ruts each spring.",
                                    "张冠李戴：春季塌陷成泥泞车辙的是首句未做隔热防护的冻融受损老路，而带棱角发泡玻璃颗粒压实后咬合紧密。",
                                    "subject_reversal",
                                ),
                                (
                                    "They should be restricted strictly to coal-powered industrial regions where glassworks have closed down.",
                                    "把末句 rather than coal-fired grids 的排除范围彻底说反成仅限燃煤工业区使用。",
                                    "ielts:reading_global_purpose",
                                ),
                            ],
                            "通篇客观展现发泡废玻璃消纳难回收混色玻璃、质轻隔热防冻胀及减薄基槽的多重工程优势，并在末句补上清洁电力这一关键环保前提。",
                        ),
                    ],
                    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:ir09_1",
                "cardType": "rule",
                "ruleTitleZh": "阅读单选先干后项与三大假模具解剖律：原词扎堆查篡改，比较量化查时态",
                "coreFormula": "先读题干定位自拟答案 -> 砍[跨句原词拼贴] + 砍[因果倒置/伪比较] + 砍[all/completely/时态偷换]",
                "pitfallSummaryZh": "严禁先通读四个长选项被假故事洗脑；看到连抄 3–4 个原文亮眼词的选项必须拉响警报，逐一核验主谓方向、条件连词、比较级和程度词。",
                "remediationRoute": {
                    "unitId": "IR09",
                    "atomId": "atom:ielts:reading_ir09",
                    "stageIndex": 2,
                    "sliceId": "ir09_sl1_verbatim_collage",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR09&stage=2",
                    "labelZh": "回看 IR09 三大单选干扰模具与威尔士海草床慢镜头切片",
                },
                "variants": [
                    make_variant(
                        "ir09_dep1_v1",
                        "原文写：'Although copper mesh cages deter predatory sea lice, offshore salmon pens still experience oxygen drops during calm late-summer tides.' 下列哪项属于典型“原词拼贴模具”干扰项？",
                        "Copper mesh cages cause severe oxygen drops whenever predatory sea lice attack during calm tides.",
                        [
                            (
                                "Water oxygen levels inside fish enclosures can still fall in calm late-summer weather despite pest-proof copper netting.",
                                "该项是对原文让步转折关系与核心词汇的完整精准同义改写，属于标准正确答案而非原词拼贴干扰模具。",
                                "synonym_paraphrase",
                            ),
                            (
                                "Offshore fish farms must replace all marine enclosures permanently because winter blizzards freeze surface seawater.",
                                "该项属于“极端量化词加无关季节无中生有”干扰项，并未采用照搬原句核心实词的原词拼贴模具。",
                                "absolute_modifier",
                            ),
                            (
                                "Salmon farmers in Norway spend twice as much money on coastal feed barges as terrestrial poultry producers spend.",
                                "该项属于“凭空捏造跨行业造价伪比较”干扰项，同样不属于句内原词错位拼贴模具。",
                                "ielts:reading_mcq_distractor",
                            ),
                        ],
                        "该干扰项照搬了 copper mesh cages / oxygen drops / predatory sea lice / calm tides 全部原词，却把防海虱的铜网篡改成了导致缺氧的罪魁祸首。",
                    ),
                    make_variant(
                        "ir09_dep1_v2",
                        "二选一卡壳时，发现候选 A 含 'more economical than timber frames'，而原文定位段只字未提木材造价，仅说新材料比十年前便宜了三成。应如何裁决？",
                        "果断排除捏造“伪比较对象”的候选 A，原文仅做自身今昔对比并未与木结构比造价",
                        [
                            (
                                "保留并勾选候选 A，因为既然新材料便宜了三成，按常理推断它自然比传统木结构更省钱",
                                "典型过度脑补陷阱！自身纵向降价 30% 绝不等于横向比木结构更便宜，无据比较级必排除。",
                                "tfng_overinference",
                            ),
                            (
                                "只要后文其他段落提及过 timber 一词讨论木梁寿命，即可跨段拼合认定该造价比较成立",
                                "后文谈木梁耐火寿命与定位段的新材料降价分属不同维度，跨段强拼不同属性正是伪比较干扰项的诱捕机制。",
                                "reading_anchor_miss",
                            ),
                            (
                                "只要选项里出现了数字或比较级，不论比的是谁都优先当作精准细节答案勾选",
                                "出题人最爱在假选项里塞入看似严谨的比较级（more... than），不核对比较双方是谁必掉坑。",
                                "ielts:reading_mcq_distractor",
                            ),
                        ],
                        "“伪比较（False Comparison）”是单选高频杀手：凡选项出现 more/less... than Y，必须在原文核实 X 与 Y 是否真的同台比过该指标。",
                        example_sentence="Production costs fell by thirty percent over a decade, though no timber comparison was made.",
                        example_zh="生产成本在十年间下降了三成，但文中并未与木结构做过对比。",
                    ),
                    make_variant(
                        "ir09_dep1_v3",
                        "原文写 'Early tidal sensors partially corroded within two winters, prompting engineers to switch to ceramic housings.'，选项写 'Tidal sensors will soon corrode completely unless ceramic housings are banned.' 犯了哪几重模具错误？",
                        "同时踩中过去改将来时态偷换、局部改彻底程度夸大与条件极性颠倒",
                        [
                            (
                                "仅存在微小的同义词替换差异，整体意思与原文高度吻合，可以作为备选正确答案",
                                "过去时变将来时、局部变彻底、换用陶瓷壳变禁止陶瓷壳，三处核心逻辑全反，绝非同义替换。",
                                "ielts:reading_mcq_distractor",
                            ),
                            (
                                "唯一的问题只是没有照抄 two winters 这个具体时间数字，其余因果完全正确",
                                "漏看时态、程度与 banned 极性反转三大致命篡改，只盯无关紧要的数字有无。",
                                "reading_anchor_miss",
                            ),
                            (
                                "只犯了主语拼写错误，因为 tidal sensors 绝对不能直接作 corrode 的语法主语",
                                "corrode 作不及物动词（发生腐蚀）完全合乎标准英语语法，真正错误在于时态、程度和条件全反。",
                                "synonym_paraphrase",
                            ),
                        ],
                        "出题人常把时态偷换、极端量化词和条件极性反转叠在同一个原词重现句里，逐一核对助动词与限定副词即可秒排。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:ir09_2",
                "cardType": "rule",
                "ruleTitleZh": "单选末题全局主旨与作者态度破局律：克服末段近因效应，锁定审慎权衡语调",
                "coreFormula": "全文主旨 = 统摄全篇核心议题（秒排仅占末段的收尾例子） | 学术态度 = 审慎/有条件肯定（秒排狂热或痛骂）",
                "pitfallSummaryZh": "做完第 39 题紧接做第 40 题全文主旨时，大脑最容易被刚读完的最后一段带偏；必须退后一步鸟瞰首段立论与中段转折，拒绝极端情绪词。",
                "remediationRoute": {
                    "unitId": "IR09",
                    "atomId": "atom:ielts:reading_ir09",
                    "stageIndex": 2,
                    "sliceId": "ir09_sl3_global_purpose_tone",
                    "targetHash": "#/benchmark/ielts/reading?unit=IR09&stage=2",
                    "labelZh": "回看 IR09 末题全文写作目的与审慎学术态度切片",
                },
                "variants": [
                    make_variant(
                        "ir09_dep2_v1",
                        "第 40 题问 'What is the writer's main purpose in this article?'。文章前四段系统剖析“海底电缆故障预警光纤传感技术的原理与误报挑战”，第五段末两句提到“里斯本港下月将启动首条示范线”。应警惕哪项诱饵？",
                        "警惕专讲“宣传里斯本港下月示范线工程”的末段近因局部诱饵",
                        [
                            (
                                "优先必选含 Lisbon harbour 原词的选项，因为它是全篇最后出现、记忆最清晰的确凿事实",
                                "这正是出题人利用“近因效应”设下的末段局部细节陷阱！两句收尾展望绝不能代表五段全文的总目的。",
                                "ielts:reading_global_purpose",
                            ),
                            (
                                "排除所有同时提及“技术潜力与误报挑战”的平衡概括项，因为主旨题只能选单向表扬项",
                                "全面涵盖前四段“原理潜力 + 误报挑战”双翼的平衡概括项恰恰是标准全文主旨真解。",
                                "ielts:reading_global_purpose",
                            ),
                            (
                                "遇到第 40 题主旨题时必须把五段八百词从头到尾重新逐句精读默译一遍才能作答",
                                "做完前几道顺序题早已摸清各段大意，只需花 10 秒串联首段议题与中段转折即可定调，无需重读全文。",
                                "slow_reflex",
                            ),
                        ],
                        "全文主旨题必砍“仅对应最后一段收尾案例”的窄幅选项，选择能统摄前四段核心技术机制与现实挑战的上位表述。",
                    ),
                    make_variant(
                        "ir09_dep2_v2",
                        "在评估新技术或新政策的雅思学术阅读篇章中，若作者既列举了实证成效又指出了推广前提，下列哪类态度词最可能是正确答案？",
                        "Cautious optimism / Measured support subject to specific conditions",
                        [
                            (
                                "Wholehearted endorsement dismissing all remaining technical or financial doubts",
                                "“全盘背书并无视一切技术财务疑虑”违背了作者明确指出推广前提的审慎平衡立场。",
                                "absolute_modifier",
                            ),
                            (
                                "Hostile condemnation urging governments to outlaw further field trials immediately",
                                "“敌视谴责并呼吁立即立法取缔试验”与作者列举实证成效的客观肯定态度截然相反。",
                                "ielts:reading_global_purpose",
                            ),
                            (
                                "Uninterested detachment suggesting that the outcome holds little practical relevance",
                                "“冷淡疏离、认为缺乏现实应用价值”与作者专门梳理实证成效并剖析推广条件的研究取向严重不符。",
                                "absolute_modifier",
                            ),
                        ],
                        "学术议论极少走极端狂热或极端敌视路线，带限定前提的审慎支持（cautious optimism / measured support）最贴合双面论证文本。",
                        example_sentence="Researchers express cautious optimism, provided that clean grid power supplies the kilns.",
                        example_zh="研究人员表达了审慎的乐观态度，前提是由清洁电网为窑炉供电。",
                    ),
                    make_variant(
                        "ir09_dep2_v3",
                        "当单选题题干问 'In the third paragraph, why does the writer mention nineteenth-century lighthouse lenses?'（修辞目的题）时，正确定位视角是？",
                        "回看紧邻前句或段核，查举灯塔透镜是为了支撑哪个论点",
                        [
                            (
                                "专门在选项里找深入讲解十九世纪灯塔玻璃制造工艺史的选项",
                                "修辞目的题问的是“作者为什么要提这个例子”，例子本身不是目的，服务本段主论点才是目的！",
                                "ielts:reading_detail_decoy",
                            ),
                            (
                                "忽略第三段本身的局部分论点，直接套用首段或末段的全文总主题去解释该单段例子的用途",
                                "修辞目的题已明确限定 In the third paragraph，例证直接服务于本段分论点，套用全文宽泛大主旨易失之过宽。",
                                "reading_anchor_miss",
                            ),
                            (
                                "优先勾选对 nineteenth-century lighthouse lenses 表面光学特征复述最详尽的字面事实选项",
                                "仅复述例子字面特征而不揭示其支撑本段哪条抽象论点的选项，正是修辞目的题最典型的字面诱饵。",
                                "ielts:reading_mcq_distractor",
                            ),
                        ],
                        "“Why does the writer mention X?” 考查例子的修辞论证作用——永远回看紧邻前一句的抽象论点（如说明轻薄折射结构如何聚光节能）。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Reading IR09"),
}


UNITS: List[Dict[str, Any]] = [
    UNIT_IR06,
    UNIT_IR07,
    UNIT_IR08,
    UNIT_IR09,
]
