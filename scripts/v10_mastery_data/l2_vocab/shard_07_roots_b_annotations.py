# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II Shard 07: L2 Root Families 21–45 & Corpus Annotations
===================================================================================

Target pack: `l2_morphology_paraphrase_course`
Contents:
  - `UNITS = []`
  - `ROOT_FAMILIES`: 25 legacy root families (`[20:45]`, #21 `log` .. #45 `stat`)
    upgraded to `V10RootFamilyPracticeSchema` (specific `affixMatrixNoteZh`,
    6 interleaved `tieredDrills` across `morpheme_logic` / `sibling_contrast` /
    `contextual_derivation`, and 3-variant `fsrsDeposit`).
  - `CHUNK_PITFALL_ANNOTATIONS`: 42 high-frequency Chinese-interference collocation
    pitfalls bound to verbatim `(chunkId, phrase)` pairs in `general_chunks.json`.
  - `IMMERSION_GRAMMAR_ANCHORS`: 36 long-sentence syntactic anchors covering all
    18 articles in `immersion_library.json` (2 per article) across `G01`..`G14`.
"""

from __future__ import annotations

import copy
from typing import Any, Dict, List, Sequence, Tuple

from v10_mastery_data._shard_helpers import (
    default_v10_source,
    interleave_stage3_drills,
    load_general_chunks_sample,
    load_immersion_articles_summary,
    load_legacy_root_families_slice,
    make_mcq_question,
    make_variant,
)

SHARD_ID = "shard_07_roots_b_annotations"
TARGET_PACK_KEY = "l2_morphology_paraphrase_course"
UNITS: List[Dict[str, Any]] = []

DistractorTuple = Tuple[str, str, str]

_ROOT_SPECS: Dict[str, Dict[str, Any]] = {}


def _mcq_entry(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tag: str,
    title: str,
    prompt: str,
    correct_option: str,
    distractors: Sequence[DistractorTuple],
    explanation_zh: str,
) -> Dict[str, Any]:
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": [error_tag],
        "drill": {
            "kind": "mcq_single",
            "title": title,
            "questions": [
                make_mcq_question(
                    f"{drill_id}_q1",
                    prompt,
                    correct_option,
                    distractors,
                    explanation_zh,
                )
            ],
        },
    }


def _gap_entry(
    drill_id: str,
    tier_label: str,
    error_tag: str,
    title: str,
    template: str,
    answer_word: str,
    explanation_zh: str,
) -> Dict[str, Any]:
    ans = answer_word.strip()
    clean_tmpl = template.strip()
    clean_title = title.strip()
    for tok in (f" {ans}", ans):
        if tok.lower() in clean_title.lower():
            idx = clean_title.lower().find(tok.lower())
            clean_title = (clean_title[:idx] + clean_title[idx + len(tok) :]).strip()
    if ans.lower() in clean_title.lower() or ans.lower() in clean_tmpl.lower():
        raise ValueError(f"{drill_id}: gap_completion leaks answer {ans!r} in title or template")
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": "contextual_derivation",
        "errorTags": [error_tag],
        "drill": {
            "kind": "gap_completion",
            "title": clean_title,
            "variant": "sentence",
            "source": "reading",
            "wordLimit": "ONE WORD ONLY",
            "template": clean_tmpl,
            "answers": [[ans]],
            "explanation": explanation_zh.strip(),
        },
    }


def _register_root(
    root_id: str,
    *,
    affix_matrix_note_zh: str,
    drills: List[Dict[str, Any]],
    rule_title_zh: str,
    core_formula: str,
    pitfall_summary_zh: str,
    variants: List[Dict[str, Any]],
) -> None:
    if root_id in _ROOT_SPECS:
        raise ValueError(f"Duplicate root spec registration for {root_id!r}")
    _ROOT_SPECS[root_id] = {
        "affixMatrixNoteZh": affix_matrix_note_zh,
        "tieredDrills": interleave_stage3_drills(drills),
        "ruleTitleZh": rule_title_zh,
        "coreFormula": core_formula,
        "pitfallSummaryZh": pitfall_summary_zh,
        "variants": variants,
    }


# =============================================================================
# 1. Root Families 21–29 (`log`, `graph`, `gen`, `grad`, `cred`, `flu`, `plic`, `pend`, `tend`)
# =============================================================================

# [21] log — 言辞、逻辑、学科
_register_root(
    "log",
    affix_matrix_note_zh=(
        "希腊词根 log（言辞、推理、学科）：配空间/数量前缀 dia-（对穿双向交谈=对话 dialogue）、"
        "mono-（单一发声=独白 monologue）、cata-（逐条向下清点=目录 catalogue）、"
        "ana-（并列对照推理=类比 analogy）；配学科前缀与后缀 -logy 转学科名词（ecology 生态学、"
        "psychology 心理学、sociology 社会学），再加 -ical 转学术形容词（logical / ecological）。"
    ),
    drills=[
        _mcq_entry(
            "root_log_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀数量对比 + 词根推导（dia- vs mono- + log）",
            "许多学习者误以为前缀 dia- 来自 di-（二），其实 dia- 表“穿过、在双方之间往返”。据此推断 dialogue 与 monologue 的核心区别是？",
            "前者是双向或多方往返交谈，后者是一人独自长篇陈述",
            [
                ("前者是严格的只有两人私密耳语，后者是多人公开辩论", "把 dia-（跨主体双向交流，不限两人）误当成仅限两人的数词前缀，且说反了 mono-。", "core:vocab_morphology"),
                ("前者是按字母顺序编排的馆藏目录，后者是课堂推理练习", "馆藏清点目录对应前缀 cata-（向下逐条记录 -> catalogue），与 dia-/mono- 无关。", "core:vocab_morphology"),
                ("前者是研究群体互动的社会学科，后者是研究心智的学科", "研究社会与心智的学科分别带学科后缀 -logy（sociology / psychology），而非 -logue 言语体裁。", "core:vocab_morphology"),
            ],
            "dia-（对穿往返）+ log（言辞）= 多方交互对话 dialogue；mono-（单一）+ log = 单人独白 monologue。",
        ),
        _mcq_entry(
            "root_log_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "对照前缀 + 词根推导（ana- + log + -y -> analogy）",
            "希腊前缀 ana- 表“沿着同等比例并列对照”，短语 'draw an analogy between brain networks and city roads' 中 analogy 的准确词义是？",
            "两类不同事物之间的结构类比",
            [
                ("针对实验异常现象做出的单人长篇独白解释", "单人长篇独讲对应 mono- + log（monologue），并非 ana- 并列对照推理。", "core:vocab_morphology"),
                ("按年代先后逐条登记的图书馆藏书检索目录", "逐条向下编排的目录是 cata- + log（catalogue），不含跨领域比拟义。", "core:vocab_morphology"),
                ("专门探讨海洋生物与栖息地关系的生态学分支", "海洋生态学科含词素 eco-（栖息环境）+ -logy（ecology），而非 ana- 对照类比。", "core:vocab_morphology"),
            ],
            "ana-（按比例并列对照）+ log（推理关系）+ -y = 抽取深层相似性的“类比、比喻（analogy）”。",
        ),
        _mcq_entry(
            "root_log_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根学术名词辨析（analogy vs dialogue vs catalogue vs ecology）",
            "句子 'To explain voltage clearly, the physics tutor used a helpful ____ comparing electric circuits to water pipes.' 应填入哪个同根词？",
            "analogy",
            [
                ("monologue", "monologue 指戏剧或谈话中“一人的长篇独白”，不能接 comparing A to B 表跨事物打比方。", "synonym_paraphrase"),
                ("catalogue", "catalogue 指博物馆或图书馆的“目录册、商品清单”，无法表示电路与水管的类比解释。", "synonym_paraphrase"),
                ("sociology", "sociology 是不可数学科名词“社会学”，既不能接不定冠词 a，也与物理电路教学无关。", "core:grammar_pos"),
            ],
            "把电路比作水管来解释电压，正是通过相似机理做“类比” -> a helpful analogy。",
        ),
        _mcq_entry(
            "root_log_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根学科与形容词辨析（sociology vs ecological vs logical）",
            "句子 'Draining coastal marshes triggered severe ____ damage across three migratory bird reserves.' 横线处应选？",
            "ecological",
            [
                ("sociology", "sociology 是学科名词“社会学”，修饰不可数名词 damage 作前置定语须用形容词，且词义与湿地生态受损不符。", "core:grammar_pos"),
                ("logical", "logical 意为“符合推理逻辑的”，“合乎逻辑的破坏”与湿地排水危及候鸟的语境完全冲突。", "synonym_paraphrase"),
                ("psychology", "psychology 是名词“心理学”，既不能直接充当形容词修饰湿地损害，词义也偏离自然栖息地。", "core:grammar_pos"),
            ],
            "名词 damage 前需填入表环境生态属性的形容词 -> ecological damage（生态破坏）。",
        ),
        _gap_entry(
            "root_log_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（logic -> 形容词）",
            "A persuasive research paper must guide readers through a ____ sequence of evidence rather than disconnected anecdotes. (derive from: logic)",
            "logical",
            "不定冠词 a 与单数名词 sequence 之间需填形容词作前置定语：logic + -al -> logical（合乎逻辑的）。",
        ),
        _gap_entry(
            "root_log_d6",
            "transfer",
            "core:vocab_morphology",
            "学术语境同根词产出（双向对话 dialogue）",
            "Constructive ____ between municipal planners and local residents helped resolve the tramway routing dispute. (root: log)",
            "dialogue",
            "表达城市规划者与当地居民之间的建设性“双向对话协商”，填入英式拼写同根名词 dialogue。",
        ),
    ],
    rule_title_zh="词根 log = 言辞、推理、学科（言语交互体裁与 -logy 学科矩阵）",
    core_formula="dia-(往返)->dialogue 对话 | mono-(单)->monologue 独白 | ana-(对照)->analogy 类比 | eco-/psych-/soci- + -logy 学科",
    pitfall_summary_zh="注意英式拼写保留词尾 -ue（dialogue / catalogue / monologue）；修饰名词作定语时须把 ecology / logic 转为 -ical 形容词。",
    variants=[
        make_variant(
            "root_log_v1",
            "下列哪组同根词的前缀构词逻辑与学术词义完全匹配？",
            "analogy 由 ana- 并列对照推理表类比；catalogue 由 cata- 逐项清点表目录",
            [
                ("analogy 由 ana- 单人自语表长篇独白；catalogue 由 cata- 跨方交锋表对话", "把 analogy（类比）与 monologue（独白）、catalogue（目录）与 dialogue（对话）交叉混淆。", "core:vocab_morphology"),
                ("ecology 由 eco- 人类心智表心理学；psychology 由 psych- 栖息家园表生态学", "eco- 源自希腊语“栖息家园”（ecology 生态学），psych- 才表“心智灵魂”（psychology 心理学）。", "core:vocab_morphology"),
                ("logical 由后缀 -ical 表社会学理论；sociology 由后缀 -logy 表严密逻辑推理", "logical 是形容词“合乎逻辑的”，sociology 才是研究社会结构与群体的“社会学”。", "core:vocab_morphology"),
            ],
            "ana- 表按比例对照（analogy 类比），cata- 表自上而下逐项清点（catalogue 目录），词素拆解严丝合缝。",
            example_sentence="The lecturer drew a vivid analogy after checking the archive catalogue.",
            example_zh="讲师查阅档案馆目录后，打了一个生动的类比。",
        ),
        make_variant(
            "root_log_v2",
            "句子 'The museum published an illustrated ____ listing every bronze vessel excavated at the harbour.' 最恰当的同根词是？",
            "catalogue",
            [
                ("monologue", "monologue 指戏剧或演讲中的“单人独白”，无法列举出土青铜器清单。", "synonym_paraphrase"),
                ("analogy", "analogy 指“类比关系”，不是按条目汇编文物图文信息的图录手册。", "synonym_paraphrase"),
                ("ecological", "ecological 是形容词“生态的”，不能在冠词与形容词 illustrated 后充当单数可数名词宾语。", "core:grammar_pos"),
            ],
            "博物馆出版的逐件列举出土青铜器的图文清册即“目录、图录” -> catalogue。",
            example_sentence="The museum published an illustrated catalogue of the harbour artefacts.",
            example_zh="博物馆出版了一本收录海港出土文物的图文目录。",
        ),
        make_variant(
            "root_log_v3",
            "句子 'Sustained diplomatic ____ prevented a minor customs disagreement from escalating.' 横线处应选？",
            "dialogue",
            [
                ("psychology", "psychology 指“心理学或心理状态”，与外交双方展开持续磋商的搭配不符。", "synonym_paraphrase"),
                ("logical", "logical 为形容词，形容词 sustained diplomatic 后缺少核心名词主语，词性不合。", "core:grammar_pos"),
                ("catalogue", "catalogue 指“图书或展品目录”，外交目录无法阻止关税分歧升级。", "synonym_paraphrase"),
            ],
            "diplomatic dialogue 意为“外交对话与磋商”，可作不可数或可数名词充当句子主语。",
            example_sentence="Sustained diplomatic dialogue helped resolve the border tariff dispute.",
            example_zh="持续的外交对话帮助化解了边境关税争端。",
        ),
    ],
)

# [22] graph — 写、画、图表
_register_root(
    "graph",
    affix_matrix_note_zh=(
        "希腊词根 graph / gram（写、画、记录）：graph 侧重“书写行为、设备或专著体裁”——para-（在旁划节号=段落 paragraph）、"
        "mono-（单一专题=学术专著 monograph）、tele-（远距传输=电报 telegraph）、photo-（光影记录=照片 photograph / 摄影术 photography）；"
        "gram 侧重“写定成型的图式或规则”——dia-（交叉勾勒=示意图 diagram）、gram + -ar（语言书写规范=语法 grammar）；"
        "dem(o)-（民众人口）+ graph + -ic -> demographic（人口统计结构的）。"
    ),
    drills=[
        _mcq_entry(
            "root_graph_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "词素组合推导（dem(o)- + graph + -ic -> demographic）",
            "希腊词根 dem(o)- 表“民众、人口”，结合词根 graph（描绘记录）与后缀 -ic，学术高频词 demographic shifts 指的是？",
            "人口年龄、规模或分布结构的统计变化",
            [
                ("利用光影成像技术拍摄的历史档案照片集", "光影成像记录对应词素 photo-（光）+ graph（photograph / photography），不含人口义。", "core:vocab_morphology"),
                ("跨越海洋远距离收发文字信号的电报系统", "远距离传输文字对应前缀 tele-（远）+ graph（telegraph），并非 dem(o)-。", "core:vocab_morphology"),
                ("把机械运转流程可视化的横截面几何示意图", "交叉线条勾勒的示意图是 dia- + gram（diagram），不专指人口结构统计。", "core:vocab_morphology"),
            ],
            "dem(o)-（人口民众）+ graph（统计记录）+ -ic = 人口统计学的、人口结构的（demographic）。",
        ),
        _mcq_entry(
            "root_graph_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀 + 词根体裁辨析（mono- + graph vs para- + graph）",
            "在大学科研文献中，学者耗时数年完成的 'a scholarly monograph on medieval timber bridges' 指什么？",
            "围绕单一课题深入撰写的学术专著",
            [
                ("实验报告里仅有三四句话的简短过渡自然段", "文章内部的单个自然段是 para-（在旁标注分节符）+ graph -> paragraph。", "core:vocab_morphology"),
                ("教材附图里用箭头标示水流方向的单线流程图", "用线条跨区域示意结构的图表是 dia- + gram -> diagram，不是文字专著。", "core:vocab_morphology"),
                ("归纳外语词形屈折与句法规则的基础语法手册", "语言书写与句法规则体系是 gram + -ar -> grammar，而非 monograph。", "core:vocab_morphology"),
            ],
            "mono-（单一主题）+ graph（系统著述）= 聚焦专门议题的“学术专著、专题论文集（monograph）”。",
        ),
        _mcq_entry(
            "root_graph_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根易混名词辨析（photograph vs photography vs diagram）",
            "句子 'Aerial ____ has transformed how archaeologists map sunken harbour walls beneath shallow coastal waters.' 应选？",
            "photography",
            [
                ("photograph", "photograph 是可数个体名词“一张照片”，单数作主语前必须带冠词（an aerial photograph），此处零冠词配单数谓语 has 只能用不可数技术名词。", "core:grammar_pos"),
                ("paragraph", "paragraph 是可数名词“文章段落”，既缺冠词也与空中航拍测绘沉没港墙毫无关系。", "synonym_paraphrase"),
                ("demographic", "demographic 作形容词或个体群体名词，不能与 Aerial 搭配充当单数遥感测绘技术主语。", "core:grammar_pos"),
            ],
            "零冠词搭配单数助动词 has transformed，表示“航空摄影技术”这一学科/技术领域 -> Aerial photography。",
        ),
        _mcq_entry(
            "root_graph_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根图表与文本词辨析（diagram vs monograph vs telegraph）",
            "句子 'Figure 2 provides a labelled cross-sectional ____ showing how groundwater filters through porous limestone.' 应选？",
            "diagram",
            [
                ("monograph", "monograph 指整部“学术专著”，不可能作为论文中的 Figure 2 插图展示地下水渗流剖面。", "synonym_paraphrase"),
                ("telegraph", "telegraph 指十九世纪兴起的“电报机或电报通讯”，并非展示岩层渗流原理的剖面示意图。", "synonym_paraphrase"),
                ("grammar", "grammar 指语言的“语法体系”，不能作带标注的地质横截面示意图。", "synonym_paraphrase"),
            ],
            "论文 Figure 2 中带标签、直观图解地下水如何穿过石灰岩的横截面图即 labelled cross-sectional diagram。",
        ),
        _gap_entry(
            "root_graph_d5",
            "transform",
            "core:vocab_morphology",
            "学术语境同根形容词产出（人口结构的 demographic）",
            "Falling fertility rates and longer life expectancy are reshaping the ____ profile of many European cities. (root: graph)",
            "demographic",
            "由出生率下降与预期寿命延长重塑的城市“人口结构特征”，修饰名词 profile 填形容词 demographic。",
        ),
        _gap_entry(
            "root_graph_d6",
            "transfer",
            "core:vocab_morphology",
            "学术写作结构同根词产出（段落 paragraph）",
            "Each body ____ in an analytical essay should develop one clear central claim supported by concrete evidence. (root: graph)",
            "paragraph",
            "议论文写作中展开单一核心分论点的正文“段落” -> body paragraph（单数名词匹配 Each）。",
        ),
    ],
    rule_title_zh="词根 graph / gram = 写、画、记录（著述体裁、视觉图表与人口统计矩阵）",
    core_formula="para- + graph->paragraph 段落 | mono- + graph->monograph 专著 | dia- + gram->diagram 示意图 | dem(o)- + graph + -ic->demographic 人口结构的",
    pitfall_summary_zh="严格区分可数单张照片 a photograph 与不可数摄影术 photography；专著 monograph 别误认成单人独白 monologue。",
    variants=[
        make_variant(
            "root_graph_v1",
            "阅读学术书评时遇到 'Professor Patel authored a definitive monograph on estuarine sediments'，monograph 指？",
            "针对河口沉积物这一专门课题撰写的学术专著",
            [
                ("仅包含一张河口水位折线图的单页课堂讲义图表", "示意图或流程图对应 diagram，monograph 是成体系的文字学术专著。", "core:vocab_morphology"),
                ("研讨会上不许听众插话的二十分钟单人即兴独白", "单人长篇口头独白是 monologue（词根 log 言辞），切勿与 monograph（词根 graph 著述）混淆。", "core:vocab_morphology"),
                ("供大一新生背诵专业术语拼写规则的语法附录段", "段落为 paragraph、语法为 grammar，均非深入单一领域的权威专著。", "core:vocab_morphology"),
            ],
            "mono-（单一专题）+ graph（书写成书）= 学术专著 monograph；注意与词根 log 的独白 monologue 区分。",
            example_sentence="Her monograph examines nineteenth-century telegraph networks across Britain.",
            example_zh="她的学术专著考察了十九世纪遍布英国的电报网络。",
        ),
        make_variant(
            "root_graph_v2",
            "句子 'Healthcare planners closely monitor ____ trends such as rural ageing and youth migration.' 应填入哪个同根词？",
            "demographic",
            [
                ("photography", "photography 是名词“摄影术”，既非形容词也与农村老龄化和青年迁徙统计无关。", "core:grammar_pos"),
                ("telegraph", "telegraph 指“电报通讯”，不能概括老龄化与人口迁移这类人口统计学趋势。", "synonym_paraphrase"),
                ("paragraph", "paragraph 指“文章段落”，与医疗规划部门追踪的人口结构趋势搭配荒谬。", "synonym_paraphrase"),
            ],
            "农村老龄化与青年迁徙均属于典型的人口结构趋势 -> demographic trends。",
            example_sentence="Healthcare planners closely monitor demographic trends such as rural ageing.",
            example_zh="医疗规划人员密切追踪农村老龄化等人口结构趋势。",
        ),
        make_variant(
            "root_graph_v3",
            "句子 'A simplified circuit ____ helps beginners trace how current flows from the battery to the lamp.' 应选？",
            "diagram",
            [
                ("photograph", "普通实物照片（photograph）看不见电流内部走向，电路原理图固定用 circuit diagram。", "synonym_paraphrase"),
                ("grammar", "grammar 指语言“语法”，与电子电路导通路径图毫无关联。", "synonym_paraphrase"),
                ("monograph", "monograph 指厚重的“学术专著”，新手看电路走线使用的是简化电路示意图。", "synonym_paraphrase"),
            ],
            "circuit diagram 为标准理工科搭配，指用符号与线条标示电流路径的“电路示意图”。",
            example_sentence="A simplified circuit diagram helps beginners trace electric current.",
            example_zh="简化的电路示意图能帮助初学者追踪电流走向。",
        ),
    ],
)

# [23] gen — 产生、出生、族类
_register_root(
    "gen",
    affix_matrix_note_zh=(
        "拉丁词根 gen（产生、出生、族类）：配动词后缀 -ate 得 generate（产生/发电），再转名词 generation（一代人/发电）"
        "与指物器物名词 generator（发电机）；生物遗传分支派生 gene（基因）-> genetic（遗传的）；"
        "族类与天性分支派生 general（全族共有的=普遍的）、generous（出身气度宽宏的=慷慨的）、"
        "genuine（天生原产的=真正的/真品的）、gender（社会性别）；加古前缀 indi-（在内部土生）+ gen + -ous -> indigenous（本土土著的）。"
    ),
    drills=[
        _mcq_entry(
            "root_gen_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "内部原生前缀 + 词根推导（indi-/in- + gen + -ous -> indigenous）",
            "词素 indi-（源自古拉丁语“在当地内部”）+ gen（出生、生长）+ -ous 构成的形容词 indigenous（如 indigenous flora）准确含义是？",
            "当地土生土长的、本土固有的",
            [
                ("出手阔绰、乐于向慈善机构捐赠巨资的", "表“慷慨大方的”是同根词 generous，不含 indi-（当地原生）前缀。", "core:vocab_morphology"),
                ("经过实验室人工转基因改造培育出来的", "表“基因的、遗传学的”是 genetic，人工改造与当地天然原生语义相反。", "core:vocab_morphology"),
                ("笼统概括、不涉及任何具体细节的普遍性的", "表“普遍的、总体的”是 general（gen + -al），并非本土特有物种。", "core:vocab_morphology"),
            ],
            "indi-（在内部当地）+ gen（出生繁衍）+ -ous = 某地区天然原产的、本土的、土著的（indigenous）。",
        ),
        _mcq_entry(
            "root_gen_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同根后缀语义分化（genuine vs generous vs general）",
            "同源词根 gen 下，后缀 -ine 保留“未经掺假、保持天生本源面貌”之义。据此推断 'genuine public concern' 与 'a genuine seventeenth-century manuscript' 中 genuine 指？",
            "真诚不虚伪的；真品非伪造的",
            [
                ("在社会各个阶层中普遍存在的一般性的", "“一般的、普遍的”对应后缀 -al -> general，不强调真伪鉴别与诚意。", "core:vocab_morphology"),
                ("在金钱或时间上慷慨大方、不计回报的", "“慷慨大方的”对应后缀 -ous -> generous，不能鉴定十七世纪手稿真伪。", "core:vocab_morphology"),
                ("由家族遗传基因决定、代代相传的先天性的", "“遗传基因的”对应后缀 -ic -> genetic，不用于修饰手稿文物真品。", "core:vocab_morphology"),
            ],
            "gen（天生本源）+ -ine -> genuine：修饰情感表“真挚非假装”，修饰文物手稿表“真品非赝品”。",
        ),
        _mcq_entry(
            "root_gen_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根形容词精准辨析（indigenous vs genuine vs generous vs genetic）",
            "生态报告 'Replanting ____ trees along dry riverbanks supports far more local insects than imported ornamental species.' 应选？",
            "indigenous",
            [
                ("generous", "generous 意为“慷慨大方的”，主要描写人的性格或捐赠数额，不能与 imported（外来引进物种）构成生态反义对照。", "synonym_paraphrase"),
                ("genuine", "genuine 意为“非伪造的真树”，此处对比的是“本土原生树种”与“外来引进观赏树种（imported species）”，而非真树假树。", "synonym_paraphrase"),
                ("generation", "generation 是名词“一代人或发电过程”，不能直接修饰复数可数名词 trees 表示原生树种属性。", "core:grammar_pos"),
            ],
            "句末 than imported ornamental species（比起外来引进观赏树种）锁死反义对照项为“本土原生树种” -> indigenous trees。",
        ),
        _mcq_entry(
            "root_gen_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词器物与抽象概念辨析（generator vs generation vs gene）",
            "应急工程句 'When winter gales knocked down overhead power lines, the hospital's backup diesel ____ kept intensive-care equipment running.' 应选？",
            "generator",
            [
                ("generation", "generation 作不可数名词指“发电这一过程”，作可数名词指“一代人”；由柴油驱动的具体备用发电机器必须用指物后缀 -or。", "core:vocab_morphology"),
                ("genetic", "genetic 是形容词“基因遗传的”，在名词定语 backup diesel 后缺少核心单数可数器物名词。", "core:grammar_pos"),
                ("gender", "gender 指“性别或社会性别”，与暴风吹断电线后医院启动柴油备用供电设备毫无逻辑关联。", "synonym_paraphrase"),
            ],
            "backup diesel generator 指医院断电时启动的“备用柴油发电机”（-or 表执行发电功能的机器设备）。",
        ),
        _gap_entry(
            "root_gen_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（gene -> 形容词）",
            "Isolated island bird populations often display low ____ diversity, making them vulnerable to novel pathogens. (derive from: gene)",
            "genetic",
            "形容词 low 与不可数名词 diversity 之间需填入表“遗传学层面的”形容词：gene -> genetic（genetic diversity 遗传多样性）。",
        ),
        _gap_entry(
            "root_gen_d6",
            "transfer",
            "core:vocab_morphology",
            "语境同根动词产出（产生/发电 generate）",
            "Tidal lagoons along the Severn estuary could ____ predictable low-carbon electricity twice every day. (root: gen)",
            "generate",
            "情态动词 could 后接动词原形，搭配宾语 low-carbon electricity 表“发电、产生电力” -> generate。",
        ),
    ],
    rule_title_zh="词根 gen = 产生、出生、族类（发电产出、基因遗传与本土原生矩阵）",
    core_formula="generate 产生 -> generation 一代/发电 | generator 发电机 | gene -> genetic 遗传的 | genuine 真正的 | indigenous 本土原生的",
    pitfall_summary_zh="切勿混淆机器设备 generator（发电机）与抽象过程/人群 generation（发电/一代人）；与外来引进物种 imported 对照必用 indigenous。",
    variants=[
        make_variant(
            "root_gen_v1",
            "下列哪组 gen 家族易混词在学术写作中的分工完全准确？",
            "indigenous 表当地本土原生的；genuine 表真挚的或非伪造真品的；generous 表慷慨大方的",
            [
                ("indigenous 表慷慨解囊的；genuine 表本土特有的；generous 表未经伪造的真品", "三词义项全部错位：indi-（当地内部）锁死 indigenous 为本土原生，genuine 才是真品。", "core:vocab_morphology"),
                ("generation 表柴油发电机；generator 表年轻一代人；genetic 表总体普遍趋势", "器物后缀 -or（generator）指发电机，抽象后缀 -ation（generation）才指一代人或发电行为。", "core:vocab_morphology"),
                ("general 表基因突变的；genetic 表笼统普遍的；gender 表天然矿产资源", "general 是一般的/普遍的，genetic 是遗传基因的，gender 是社会或生理性别。", "core:vocab_morphology"),
            ],
            "抓住词缀锚点：indi-（内部原生 -> indigenous）、-ine（本源真品 -> genuine）、-ous（宽宏慷慨 -> generous）。",
            example_sentence="Indigenous elders shared genuine insights into native woodland plants.",
            example_zh="原住民长者分享了对本土林地植物的真知灼见。",
        ),
        make_variant(
            "root_gen_v2",
            "句子 'Radiocarbon dating confirmed that the ivory chessman was a ____ twelfth-century artefact rather than a Victorian copy.' 应选？",
            "genuine",
            [
                ("generous", "generous 意为“慷慨的”，不能用来对比“维多利亚时期的仿制品（copy）”鉴定文物真伪。", "synonym_paraphrase"),
                ("general", "general 意为“普遍的、笼统的”，无法与 rather than a Victorian copy 形成真品与赝品的对立。", "synonym_paraphrase"),
                ("genetic", "genetic 意为“基因遗传的”，放射性碳定年鉴定的是文物年代真伪而非遗传序列。", "synonym_paraphrase"),
            ],
            "与仿制品（a Victorian copy）相对，经碳定年证实的十二世纪“真品文物”用 genuine artefact。",
            example_sentence="Radiocarbon dating confirmed that the manuscript was completely genuine.",
            example_zh="放射性碳定年法证实这份手稿完全是真品。",
        ),
        make_variant(
            "root_gen_v3",
            "句子 'Investing in solar power grids today protects the energy security of the next ____.' 最贴切的同根词是？",
            "generation",
            [
                ("generator", "generator 指具体的“发电机机器”，the next generator 不能表达“下一代人”的能源安全福祉。", "synonym_paraphrase"),
                ("indigenous", "indigenous 是形容词“本土的”，定冠词与形容词 the next 后缺少核心单数名词宾语。", "core:grammar_pos"),
                ("generate", "generate 是及物动词原形，不能直接放在介词 of 与修饰语 the next 后充当名词宾语。", "core:grammar_pos"),
            ],
            "the next generation 为高频可持续发展词伙，指“下一代人、后代”。",
            example_sentence="Protecting wetlands today safeguards clean water for the next generation.",
            example_zh="今天保护湿地能为下一代守护清洁水源。",
        ),
    ],
)

# [24] grad — 迈步、走向、等级
_register_root(
    "grad",
    affix_matrix_note_zh=(
        "拉丁词根 grad / gress（迈步、走向、台阶等级）：grad 保留“逐级台阶”感——grade（等级）-> gradual（一步步逐渐的）、"
        "graduate（走完学业台阶=毕业生）、upgrade（向上提级=升级）、de-（向下走）+ grad -> degrade（降解/退化/恶化）-> degradation；"
        "变体 gress 侧重“迈步趋向”——pro-（向前迈步）-> progress（进步）-> progressive（渐进先进的）、"
        "ad-/ag-（朝向他人逼近迈步）-> aggressive（挑衅好斗的/激进的）、con-（走到一起开会）-> congress（代表大会）。"
    ),
    drills=[
        _mcq_entry(
            "root_grad_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀空间方向 + 词根推导（de- + grad vs pro- + gress）",
            "词根 grad/gress 表“迈步、走台阶”，对比向下前缀 de- 与向前前缀 pro-，下列哪项准确揭示了 degradation 与 progress 的相反方向？",
            "degradation 是向下走导致品质退化或降解，progress 是向前走取得进展",
            [
                ("degradation 是跨越国界召开代表大会，progress 是主动向对手发起挑衅", "走到一起开代表大会是 con- + gress（congress），逼近挑衅是 ag- + gress + -ive（aggressive）。", "core:vocab_morphology"),
                ("degradation 是完成大学学业获得学位，progress 是把旧软件提升到新版本", "完成学业阶梯是 graduate，向上提级更新设备或软件是 up + grade -> upgrade。", "core:vocab_morphology"),
                ("degradation 是稳步向前推行先进改革，progress 是塑料在海水中缓慢分解", "把向下退化分解（degrade / degradation）与向前进步革新（progress / progressive）彻底记反。", "core:vocab_morphology"),
            ],
            "de-（向下）+ grad + -ation = 土壤退化、环境恶化或材料降解；pro-（向前）+ gress = 进展与进步。",
        ),
        _mcq_entry(
            "root_grad_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "易混同根形容词拆解（progressive vs aggressive vs gradual）",
            "前缀 ad- 在 g 前同化为 ag-（朝目标逼近冲击），据此辨析 'aggressive price cuts' 与 'a gradual transition' 中两词的核心差异？",
            "aggressive 表攻势凌厉、激进好斗的；gradual 表循序渐进、平缓过渡的",
            [
                ("aggressive 表按部就班缓慢推进的；gradual 表充满敌意、咄咄逼人的", "把 ag-（逼近进攻 -> aggressive 激进/好斗）与 grad + -ual（逐级平缓 -> gradual 逐渐的）完全颠倒。", "core:vocab_morphology"),
                ("aggressive 表思想开明、先进的；gradual 表代表大会正式投票表决通过的", "表政策开明先进的是 pro- + gress + -ive（progressive），代表大会是名词 congress。", "core:vocab_morphology"),
                ("aggressive 表生态系统严重退化的；gradual 表刚刚从工程学院毕业入职的", "生态退化对应动词/名词 degrade / degradation，大学毕业生对应 graduate。", "core:vocab_morphology"),
            ],
            "ag-（逼近冲击）+ gress + -ive = 好斗的或商业/医疗上大刀阔斧激进的；grad + -ual = 逐级缓慢发生的。",
        ),
        _mcq_entry(
            "root_grad_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根环境学术词辨析（degradation vs congress vs graduate vs progress）",
            "环境科学句 'Overgrazing on steep hillsides accelerated soil ____ and left rural valleys prone to flash floods.' 应选？",
            "degradation",
            [
                ("progression", "progression / progress 指积极的“推进或进步”，过度放牧引发山坡易发山洪显然是土壤恶化而非进步。", "synonym_paraphrase"),
                ("congress", "congress 指“学术或立法代表大会”，soil congress 无法与引发山洪的生态破坏过程搭配。", "synonym_paraphrase"),
                ("aggressive", "aggressive 是形容词“好斗的、激进的”，名词定语 soil 后缺少核心不可数抽象名词充当 accelerated 的宾语。", "core:grammar_pos"),
            ],
            "soil degradation 为环境类阅读与写作核心词伙，意为“土壤退化、土质恶化”。",
        ),
        _mcq_entry(
            "root_grad_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根形容词辨析（gradual vs aggressive vs degrade）",
            "句子 'Rather than imposing an overnight ban, councillors favoured a ____ phase-out of diesel buses over five years.' 应选？",
            "gradual",
            [
                ("aggressive", "句首 Rather than imposing an overnight ban（而非一夜之间强行禁令）表明改革节奏温和分步推进，排斥表“激进凌厉”的 aggressive。", "synonym_paraphrase"),
                ("degrade", "degrade 是动词原形“降解、使恶化”，不能置于冠词 a 与复合名词 phase-out 之间作前置形容词定语。", "core:grammar_pos"),
                ("graduate", "graduate 指“大学毕业生”，与五年内分阶段淘汰柴油公交车的交通政策毫无关联。", "synonym_paraphrase"),
            ],
            "与 overnight ban（一夜骤禁）相对，分五年循序渐进淘汰柴油车 -> a gradual phase-out。",
        ),
        _gap_entry(
            "root_grad_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（degrade -> 名词）",
            "Satellite imagery tracks the long-term ____ of permafrost across northern river basins. (derive from: degrade)",
            "degradation",
            "定冠词 the 与形容词 long-term 后、介词 of 前锁定抽象名词：degrade 去 e 加 -ation -> degradation（退化）。",
        ),
        _gap_entry(
            "root_grad_d6",
            "transfer",
            "core:vocab_morphology",
            "语境同根动词产出（升级改造 upgrade）",
            "Regional rail operators plan to ____ outdated signalling equipment before launching faster commuter services. (root: grad)",
            "upgrade",
            "plan to 后接动词原形，搭配 outdated signalling equipment（老旧信号设备）表“升级改造” -> upgrade。",
        ),
    ],
    rule_title_zh="词根 grad / gress = 迈步、走向、等级（升降级与进退方向矩阵）",
    core_formula="gradual 逐渐的 | upgrade 升级 <-> degrade/degradation 退化降解 | pro- -> progress/progressive 进步 | ag- -> aggressive 激进好斗",
    pitfall_summary_zh="progress 作名词时不可数（make steady progress，禁加冠词 a）；注意 degrade 变动词，名词去 e 拼作 degradation。",
    variants=[
        make_variant(
            "root_grad_v1",
            "下列关于 grad / gress 同根词的方向拆解，哪一项完全正确？",
            "upgrade 向上提级表设备升级；degrade 向下走表材料降解或环境恶化；congress 走到一起表代表大会",
            [
                ("upgrade 向下走表水质恶化；degrade 向上走表硬件升级；congress 向前冲表好斗挑衅", "把 up-（向上升级）与 de-（向下退化降解）搞反，且把 con-（聚拢开会）误当成 ag-（进攻好斗）。", "core:vocab_morphology"),
                ("gradual 表一夜之间激进突变；aggressive 表长年累月平缓过渡；progress 表原地倒退", "gradual 才是一步步平缓渐进，aggressive 是激进或具攻击性，progress 是向前进步。", "core:vocab_morphology"),
                ("graduate 表土壤养分流失；degradation 表顺利修满学分毕业；progressive 表保守僵化", "graduate 指毕业生或毕业，degradation 指退化恶化，progressive 指渐进或开明先进的。", "core:vocab_morphology"),
            ],
            "紧扣前缀空间感：up-（向上提级）、de-（向下退化）、con-（共同聚会）、pro-（向前迈进）。",
            example_sentence="Upgrading sewage plants halted the degradation of the coastal lagoon.",
            example_zh="升级污水处理厂遏制了沿海泻湖的生态退化。",
        ),
        make_variant(
            "root_grad_v2",
            "动物行为学句 'Nesting swans only become ____ when intruders approach too closely to their cygnets.' 应填入哪个同根词？",
            "aggressive",
            [
                ("gradual", "gradual 意为“逐渐的”，不能作 become 的表语形容天鹅遇到入侵者逼近幼鸟时的护雏攻击状态。", "synonym_paraphrase"),
                ("progressive", "progressive 意为“进步开明的或病情/过程逐步发展的”，不表示动物护巢时表现出的攻击性。", "synonym_paraphrase"),
                ("degradation", "degradation 是抽象名词“退化”，系动词 become 后描述天鹅防御反应须用形容词表语。", "core:grammar_pos"),
            ],
            "入侵者靠幼鸟太近时，筑巢天鹅才会变得“有攻击性、好斗的” -> become aggressive。",
            example_sentence="Nesting swans only become aggressive when intruders approach their cygnets.",
            example_zh="筑巢的天鹅只有在入侵者过于靠近幼鸟时才会变得有攻击性。",
        ),
        make_variant(
            "root_grad_v3",
            "教育政策句 'The municipality introduced a ____ subsidy scheme that charges lower fees to low-income households.' 应选？",
            "progressive",
            [
                ("degradation", "degradation 是抽象名词“退化、恶化”，不能在冠词 a 后修饰名词词组 subsidy scheme 作褒义形容词定语。", "core:grammar_pos"),
                ("congress", "congress 指“代表大会”，不能形容按收入阶梯倾斜扶持低收入家庭的递进/进步政策。", "synonym_paraphrase"),
                ("aggressive", "aggressive 带有“咄咄逼人、挑衅激进”色彩，描述惠及低收入家庭的开明阶梯补贴方案应选褒义词 progressive。", "synonym_paraphrase"),
            ],
            "progressive 既可指“开明进步的社会政策”，也可指经济学中按收入分级递进调节的方案。",
            example_sentence="The council adopted a progressive tariff to support low-income households.",
            example_zh="市政议会采用了向低收入家庭倾斜的阶梯收费方案。",
        ),
    ],
)

# [25] cred — 相信、信任、信用
_register_root(
    "cred",
    affix_matrix_note_zh=(
        "拉丁词根 cred（相信、信任、托付）：核心名词 credit（信用/学分/功劳）加否定前缀 dis- 得 discredit（使丧失信誉/驳倒），"
        "加朝向前缀 ad-/ac-（官方赋予信任）得 accredit（官方认证合格）；加形容词后缀 -ible 得 credible（可信可靠的）"
        "-> credibility（公信力/可信度）及否定式 incredible（难以置信的/惊人的）；"
        "加复合后缀 -ent + -ial 得 credential（常作复数 credentials 资历凭证），古老变体 creed 指核心信条纲领。"
    ),
    drills=[
        _mcq_entry(
            "root_cred_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同根词义分化推导（credible vs incredible vs accredit）",
            "虽然 incredible 字面构词是 in-（不）+ cred（相信）+ -ible（能……的），但在当代英语中 credible witness 与 incredible resilience 的准确分工是？",
            "credible 表证人或证据真实可信；incredible 常转指程度惊人、好得难以置信",
            [
                ("credible 表程度极佳令人惊叹；incredible 专指学术论文数据造假、毫无公信力", "在严谨学术评价中批评“证据不可靠、丧失公信力”通常用 implausible / unreliable 或动词 discredit，而 credible 恒表可靠可信。", "core:vocab_morphology"),
                ("credible 表大学官方授予认证资质；incredible 表毕业生求职时递交的学历证书", "官方认证资质是动词 accredit，学历资历凭证是名词 credentials，均非 -ible 形容词。", "core:vocab_morphology"),
                ("credible 表选修课程获得的毕业学分；incredible 表宗教或行业恪守的基本信条", "毕业学分与赞扬功劳是名词 credit，核心信条纲领是名词 creed。", "core:vocab_morphology"),
            ],
            "学术语境中 credible 专指“论据/证人可靠可信（-> credibility 公信力）”，而 incredible 多用于赞叹“极其惊人的”。",
        ),
        _mcq_entry(
            "root_cred_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀正反操作推导（ac- + credit vs dis- + credit）",
            "对比前缀 ac-（ad- 朝向、正式赋予）与 dis-（剥夺、拆毁），动词 accredit 与 discredit 在机构评估语境中的对立含义是？",
            "accredit 是官方审核后正式认证合格；discredit 是揭穿谬误使其丧失信誉",
            [
                ("accredit 是公开质疑并推翻旧学说；discredit 是向合格实验室颁发官方资质证书", "把正向赋予资质的 ac-（accredit 官方认证）与负向剥夺信誉的 dis-（discredit 败坏信誉/驳倒）彻底颠倒。", "core:vocab_morphology"),
                ("accredit 是选修大学跨学科课程攒学分；discredit 是把项目功劳归功于年轻助手", "“修学分”与“把功劳归于（give credit to）”均直接用基础词 credit，无需加 ac- 或 dis-。", "core:vocab_morphology"),
                ("accredit 是恪守古老的职业道德信条；discredit 是核验求职者的学位资历证明文件", "职业信条对应 creed，核验资历证明文件对应 check one's credentials。", "core:vocab_morphology"),
            ],
            "ac- + credit -> accredit（官方认可、鉴定合格）；dis- + credit -> discredit（证伪驳倒、使失去公信力）。",
        ),
        _mcq_entry(
            "root_cred_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根学术名词辨析（credibility vs credential vs creed vs credit）",
            "科研伦理句 'Failing to disclose corporate sponsorship severely damaged the ____ of the nutrition study.' 应填入哪个同根词？",
            "credibility",
            [
                ("credential", "credential（常作复数 credentials）指个人的“学历证书、资格凭证”，营养学研究论文受损的是“学术公信力”而非个人文凭。", "synonym_paraphrase"),
                ("creed", "creed 指宗教或团体的“信仰纲领、信条”，不与 study 搭配表示隐瞒赞助带来的可信度危机。", "synonym_paraphrase"),
                ("incredible", "incredible 是形容词“难以置信的”，定冠词 the 与介词 of 之间必须填抽象名词。", "core:grammar_pos"),
            ],
            "隐瞒企业赞助会严重损害该营养学研究的“可信度与公信力” -> damaged the credibility of the study。",
        ),
        _mcq_entry(
            "root_cred_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（discredit vs accredit vs credible）",
            "科学史句 'Subsequent ice-core measurements helped ____ the early theory that volcanic ash had caused the drought.' 应选？",
            "discredit",
            [
                ("accredit", "accredit 意为“官方授予机构认证资质（如认证医院或大学课程）”，不能宾接 early theory 表用冰芯数据推翻旧假说。", "synonym_paraphrase"),
                ("credible", "credible 是形容词“可信的”，helped (to) 后接宾语 the early theory 必须填入及物动词原形。", "core:grammar_pos"),
                ("creed", "creed 是名词“信条”，无法在 helped 后充当谓语补足动词处理宾语 the early theory。", "core:grammar_pos"),
            ],
            "后续冰芯测量数据“证伪、驳倒了（使丧失可信度）”早期火山灰致旱假说 -> helped discredit the early theory。",
        ),
        _gap_entry(
            "root_cred_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（credibility -> 形容词）",
            "Courts require ____ eyewitness testimony corroborated by physical records before reaching a verdict. (derive from: credibility)",
            "credible",
            "修饰名词词组 eyewitness testimony（目击证词）需将抽象名词 credibility 还原为形容词 credible（可信的、可靠的）。",
        ),
        _gap_entry(
            "root_cred_d6",
            "transfer",
            "core:vocab_morphology",
            "语境同根名词产出（功劳/赞誉 credit）",
            "Junior technicians rarely receive sufficient public ____ for maintaining complex laboratory instruments. (root: cred)",
            "credit",
            "receive credit for doing sth 为地道搭配，意为“因做某事而获得应有的赞誉与功劳认可”，不可数名词填 credit。",
        ),
    ],
    rule_title_zh="词根 cred = 相信、信任、信用（学术公信力、官方认证与资历矩阵）",
    core_formula="credit 信用/学分/功劳 | credible 可信的 -> credibility 公信力 | accredit 官方认证 <-> discredit 驳倒/败坏信誉 | credentials 资历凭证",
    pitfall_summary_zh="学术写作表达“某说法不可信”慎用 incredible（常表“好得惊人”），应写 lacks credibility 或 implausible；资历证书常用复数 credentials。",
    variants=[
        make_variant(
            "root_cred_v1",
            "在求职与学术评审语境中，credentials、credibility 与 credit 三词如何精准区分？",
            "credentials 指资历证书与资格证明；credibility 指言论或研究的公信力；credit 指功劳、信用或学分",
            [
                ("credentials 指论文数据的可信度；credibility 指大学选修课学分；credit 指行业道德信条", "三词义项错位：可信度是 credibility，学分是 credit，行业信条是 creed。", "core:vocab_morphology"),
                ("credentials 指推翻荒谬谣言；credibility 指极其惊人的自然奇观；credit 指官方认证实验室", "推翻谣言是动词 discredit，惊人奇观用形容词 incredible，官方认证是动词 accredit。", "core:vocab_morphology"),
                ("credentials 指银行透支额度；credibility 指求职者提交的学位原件；credit 指证人证词可靠度", "银行信用额度是 credit，学位资格证明才是 credentials，证词可靠度是 credibility。", "core:vocab_morphology"),
            ],
            "记住后缀分工：-ent+-ial 表证明身份的文件（credentials），-ibility 表可被信任的性质（credibility）。",
            example_sentence="Impressive academic credentials alone do not guarantee media credibility.",
            example_zh="光有亮眼的学术资历本身并不能保证媒体公信力。",
        ),
        make_variant(
            "root_cred_v2",
            "高校评估句 'The national health council voted to ____ the new nursing programme after inspecting its teaching wards.' 应选？",
            "accredit",
            [
                ("discredit", "discredit 意为“揭穿、使名誉扫地”，国家卫生委员会正式批准招生的护理专业应当是授予官方认证资质。", "synonym_paraphrase"),
                ("credible", "credible 是形容词“可信的”，不定式符号 voted to 后必须接及物动词原形。", "core:grammar_pos"),
                ("credential", "credential 作名词指“资历凭证”，正式对高校专业或检测机构“予以官方认证合格”规范动词用 accredit。", "synonym_paraphrase"),
            ],
            "高校专业、实验室或医院经主管部门审核“正式认证合格”固定用及物动词 accredit。",
            example_sentence="The national council voted to accredit the new marine engineering programme.",
            example_zh="国家委员会投票批准对这一新海洋工程专业予以官方认证。",
        ),
        make_variant(
            "root_cred_v3",
            "句子 'Independent climate scientists offered a ____ explanation supported by thirty years of buoy records.' 应选？",
            "credible",
            [
                ("credibility", "credibility 是抽象名词“可信度”，不能直接放在冠词 a 与名词 explanation 之间作定语。", "core:grammar_pos"),
                ("discredit", "discredit 是动词或失信名词，与后半句“有30年浮标观测记录支撑”的正向证据完全矛盾。", "synonym_paraphrase"),
                ("creed", "creed 是名词“宗教或政治信条”，不能作形容词修饰科学解释 explanation。", "core:grammar_pos"),
            ],
            "有30年实测浮标数据支撑的科学解释是“可信的、站得住脚的” -> a credible explanation。",
            example_sentence="Independent researchers offered a credible explanation backed by buoy records.",
            example_zh="独立研究人员提出了有浮标记录支撑的可信解释。",
        ),
    ],
)

# [26] flu — 流动、流向
_register_root(
    "flu",
    affix_matrix_note_zh=(
        "拉丁词根 flu / flux（流动、流向）：语言动作顺畅流淌 -> fluent（流利的）-> fluency（流畅度），"
        "物理可流动介质 -> fluid（流体/液体；灵活可变的）；配前缀 in-（无形流入他人心智=影响 influence -> influential 有影响力的；"
        "人或资金大量涌入=汇集涌入 influx）；配前缀 ad-/af-（财富源源流向某处）-> affluent（富裕富足的）；"
        "波浪般上下流动起伏 -> fluctuate（波动起伏）-> fluctuation（涨落波动）。"
    ),
    drills=[
        _mcq_entry(
            "root_flu_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀方向 + 词根推导（af- + flu + -ent vs in- + flux）",
            "前缀 ad- 在 f 前同化为 af-（不断朝某处汇聚流去），结合词根 flu（流动），社会学高频词 affluent neighbourhoods 与 a sudden influx of tourists 分别指？",
            "财富汇聚的富裕社区；游客在短时间内的大量涌入",
            [
                ("口语表达极其流利的双语社区；游客出行意愿的剧烈上下波动", "口语流利对应无前缀的 fluent / fluency，上下起伏波动对应 fluctuate / fluctuation。", "core:vocab_morphology"),
                ("工业管道内减少摩擦的润滑液体；对当地生态产生深远影响的学者", "润滑流体对应 fluid，有深远影响力的对应 influential（in- + flu + -ential）。", "core:vocab_morphology"),
                ("人口大量外流导致衰败的旧街区；严格限制每日访客数量的封闭景区", "af- 表财富流入汇聚（富裕）而非人口外流衰败，in- + flux 表向内涌入而非封闭限流。", "core:vocab_morphology"),
            ],
            "af-（流向聚集）+ flu + -ent = 财富充裕的、富裕的（affluent）；in-（向内）+ flux（流）= 大量涌入（influx）。",
        ),
        _mcq_entry(
            "root_flu_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "动态曲线词素推导（fluctuate / fluctuation）",
            "在雅思图表写作（Task 1）中，描述大宗商品价格 'fluctuated wildly between £40 and £75' 是利用词根 flu 的哪层引申意象？",
            "像波浪一样在区间内反复上下起伏波动",
            [
                ("始终保持一条水平直线、十年间没有任何涨跌", "保持静止不变对应词根 stat 的 static，与波浪起伏的 fluctuate 完全相反。", "core:vocab_morphology"),
                ("一次性垂直暴跌到底部后再也没有任何回升迹象", "fluctuate 必须包含“有升有降的往复摆动”，单向一路跌到底不能叫波动。", "core:vocab_morphology"),
                ("外语学习者毫无停顿地用第二语言发表即兴演讲", "语言表达顺畅无阻是 fluency / fluent，不是图表数值的上下波动。", "core:vocab_morphology"),
            ],
            "fluctuate 源自拉丁语波浪起伏意象，在数据图表中专指“围绕某区间上下波动、涨落不定”。",
        ),
        _mcq_entry(
            "root_flu_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根易混形容词辨析（affluent vs influential vs fluent）",
            "公共卫生句 '____ suburbs often enjoy greener parks and cleaner air than densely built industrial districts.' 应填入哪个同根词？",
            "Affluent",
            [
                ("Fluent", "Fluent 专指人“说话、阅读或演奏流利娴熟”，不能修饰城市郊区 suburbs 并与工业区做贫富环境对比。", "synonym_paraphrase"),
                ("Fluctuation", "Fluctuation 是名词“波动”，句首修饰复数名词 suburbs 需要形容词定语，且“波动郊区”语义不通。", "core:grammar_pos"),
                ("Fluency", "Fluency 是不可数名词“流利度”，不能作前置形容词定语修饰城市郊区 suburbs 并与工业区做环境对比。", "core:grammar_pos"),
            ],
            "与密集工业街区对比、拥有更多绿地公园的是“富裕的郊区社区” -> Affluent suburbs。",
        ),
        _mcq_entry(
            "root_flu_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精准辨析（influx vs fluency vs fluid vs influence）",
            "城市交通句 'The summer music festival brought a massive ____ of visitors, overwhelming the town's single railway station.' 应选？",
            "influx",
            [
                ("fluency", "fluency 指语言或技能的“流利度”，不可能与 of visitors 搭配并挤爆小镇火车站。", "synonym_paraphrase"),
                ("fluid", "fluid 指物理上的“液体、流体（如制动液、体液）”，不能修饰可数复数指人名词 visitors。", "synonym_paraphrase"),
                ("influential", "influential 是形容词“有影响力的”，冠词加形容词 a massive 后、介词 of 前必须填单数可数名词。", "core:grammar_pos"),
            ],
            "an influx of visitors / capital / migrants 为高频学术搭配，指人或资金的“大量涌入”。",
        ),
        _gap_entry(
            "root_flu_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（influence -> 形容词）",
            "Rachel Carson's book Silent Spring became deeply ____ in shaping modern environmental legislation. (derive from: influence)",
            "influential",
            "系动词 became 后搭配程度副词 deeply，需将名词/动词 influence 转为形容词表语 influential（深具影响力的）。",
        ),
        _gap_entry(
            "root_flu_d6",
            "transfer",
            "core:grammar_pos",
            "图表学术语境派生词产出（fluctuate -> 名词）",
            "Seasonal temperature ____ inside shallow tidal pools forces crabs to tolerate rapid shifts in salinity. (derive from: fluctuate)",
            "fluctuation",
            "名词定语 Seasonal temperature 后搭配第三人称单数谓语 forces，填入单数/不可数抽象名词 fluctuation（波动起伏）。",
        ),
    ],
    rule_title_zh="词根 flu / flux = 流动、流向（流利度、财富汇聚、人流涌入与数据波动矩阵）",
    core_formula="fluent/fluency 流利 | fluid 流体 | influence -> influential 有影响力的 | affluent 富裕的 | influx 大量涌入 | fluctuate/fluctuation 波动",
    pitfall_summary_zh="极易看混三兄弟：fluent（语言流利的）、affluent（经济富裕的）、influential（有影响力的）；图表题“波动”只有有涨有跌才能用 fluctuate。",
    variants=[
        make_variant(
            "root_flu_v1",
            "极易拼混的三组形容词 fluent、affluent、influential 分别描述什么对象？",
            "fluent 描述语言或演奏流畅；affluent 描述家庭或地区富裕；influential 描述人物或著作有影响力",
            [
                ("fluent 描述家庭资产丰厚；affluent 描述外语听说流利；influential 描述液体在管道内流动", "把无前缀的 fluent（语言流利）与带 af- 汇聚前缀的 affluent（财富充裕）对调，管道流体是 fluid。", "core:vocab_morphology"),
                ("fluent 描述价格剧烈涨跌；affluent 描述极具学术权威；influential 描述游客短时大量涌入", "价格涨跌是动词 fluctuate，学术权威有影响力是 influential，游客涌入是名词 influx。", "core:vocab_morphology"),
                ("fluent 描述局势变幻莫测；affluent 描述制动润滑油液；influential 描述社区生活贫困拮据", "三项全错：制动油液与可变局势用 fluid，affluent 表富裕而非贫困。", "core:vocab_morphology"),
            ],
            "无前缀 fluent 管口才流利，af- 聚财 affluent 管富裕，in- 深入人心 influential 管影响力。",
            example_sentence="An influential economist surveyed both affluent and deprived districts.",
            example_zh="一位有影响力的经济学家调查了富裕街区与贫困街区。",
        ),
        make_variant(
            "root_flu_v2",
            "语言教育句 'Achieving oral ____ in a second language requires regular interaction rather than silent memorisation.' 应选？",
            "fluency",
            [
                ("influx", "influx 指“人或事物的大量涌入”，oral influx 搭配不通。", "synonym_paraphrase"),
                ("fluctuation", "fluctuation 指“波动起伏”，语言学习追求的是口语流利度而非口语波动。", "synonym_paraphrase"),
                ("affluent", "affluent 是形容词“富裕的”，及物动词 Achieving 与形容词 oral 后必须接抽象名词宾语。", "core:grammar_pos"),
            ],
            "oral fluency 指第二语言习得中的“口语流利度、表达流畅性”。",
            example_sentence="Regular conversation practice steadily builds oral fluency.",
            example_zh="规律的对话练习能稳步培养口语流利度。",
        ),
        make_variant(
            "root_flu_v3",
            "经济报道 'Battery makers signed long-term mining contracts to shield factories from sudden lithium price ____.' 应选？",
            "fluctuation",
            [
                ("fluency", "fluency 指语言表达流利度，锂矿原材料价格不存在流利度问题。", "synonym_paraphrase"),
                ("fluctuate", "fluctuate 是不及物动词原形，名词定语 sudden lithium price 后必须接核心名词作介词 from 的宾语。", "core:grammar_pos"),
                ("influential", "influential 是形容词“有影响力的”，语法词性与“防范锂价波动”语义均不匹配。", "core:grammar_pos"),
            ],
            "price fluctuation 指原材料市场的“价格上下波动”，签长期合同正是为了对冲价格波动风险。",
            example_sentence="Long-term supply contracts shield manufacturers from raw-material price fluctuation.",
            example_zh="长期供应合同能保护制造商免受原材料价格波动的冲击。",
        ),
    ],
)

# [27] plic — 折叠、交织、倍增
_register_root(
    "plic",
    affix_matrix_note_zh=(
        "拉丁词根 plic / plex（折叠、交织、层叠）：com-（多层折在一起）-> complicate（使复杂化）、complex（复杂的）-> complexity（复杂性）；"
        "ex-（向外摊开折层）-> explicit（明确直白的）<-> im-（折在里面不露）-> implicit（含蓄隐含的）-> implication（言外之意/深远影响）；"
        "re-（按原样再折一层=复现）-> replicate（科学重复验证/复制），du-（二倍折）-> duplicate（一式两份副本/重复），"
        "multi-（多倍折）-> multiply（成倍繁殖/相乘），ad-/ap-（把材料贴折到具体场景）-> application（应用/申请）。"
    ),
    drills=[
        _mcq_entry(
            "root_plic_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "正反折叠前缀推导（ex- + plic vs im- + plic）",
            "词根 plic 表“折叠”：把折页完全向外摊开是 explicit，把意思折在夹层里不直接挑明是 implicit。据此判断 'explicit safety rules' 与 'implicit bias' 的含义？",
            "前者是条文写得清楚直白的安全规定；后者是未公开言明的内隐偏见",
            [
                ("前者是晦涩难懂、层层嵌套的规定；后者是写在醒目告示牌上的公开禁令", "把向外摊开说清的 ex-（explicit 明确直白）与折在内部隐含的 im-（implicit 含蓄内隐）完全记反。", "core:vocab_morphology"),
                ("前者是一式两份备份存档的安全手册；后者是细菌在潮湿环境下的成倍繁殖", "一式两份副本对应 du- + plic（duplicate），成倍增加繁殖对应 multi- + plic（multiply）。", "core:vocab_morphology"),
                ("前者是其他实验室成功复现的检测流程；后者是提交给伦理委员会的书面申请", "科研复现实验结果对应 re- + plic（replicate），书面申请或实际应用对应 application。", "core:vocab_morphology"),
            ],
            "ex-（向外展开）+ plic -> explicit（明确的、毫不含糊的）；im-（折入内部）+ plic -> implicit（含蓄的、内隐的）。",
        ),
        _mcq_entry(
            "root_plic_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "科研高频词推导（replicate vs implication）",
            "在科研方法论与政策评估中，动词 'replicate a clinical trial' 与名词 'policy implications' 分别指什么？",
            "独立重复实验以验证结果能否复现；某项政策可能引发的深远影响或潜在推论",
            [
                ("故意把实验审批手续搞得极其繁琐；向资助机构递交经费使用申请表", "使流程繁琐复杂化是动词 complicate，递交申请表是名词 application。", "core:vocab_morphology"),
                ("把两份完全相同的纸质档案装订成册；用乘法公式快速估算样本总规模", "日常复印一式两份多用 duplicate，用乘法或成倍增长是动词 multiply。", "core:vocab_morphology"),
                ("公开颁布措辞严厉的实验室操作细则；衡量城市轨道交通路网的错综复杂程度", "公开明确细则用形容词 explicit，衡量错综复杂程度用抽象名词 complexity。", "core:vocab_morphology"),
            ],
            "re- + plic + -ate -> replicate（按原条件重复验证实验）；im- + plic + -ation -> implication（隐含推论、潜在深远影响）。",
        ),
        _mcq_entry(
            "root_plic_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根反义对立辨析（explicit vs implicit vs complex）",
            "合同法语境句 'To avoid ambiguity, tenancy contracts must obtain ____ written permission before subletting any room.' 应选？",
            "explicit",
            [
                ("implicit", "句首 To avoid ambiguity（为彻底消除歧义）且搭配 written permission（书面许可），要求条款必须明确直白，绝不能是含糊默许的 implicit。", "synonym_paraphrase"),
                ("complexity", "complexity 是抽象名词“复杂性”，不能置于及物动词 obtain 与名词词组 written permission 之间充当形容词定语。", "core:grammar_pos"),
                ("replicate", "replicate 是及物动词“复现、复制”，语法词性无法修饰名词词组 written permission。", "core:grammar_pos"),
            ],
            "为杜绝歧义而要求明文写清的许可是“明确直白的书面许可” -> explicit written permission。",
        ),
        _mcq_entry(
            "root_plic_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词辨析（implication vs application vs complexity vs duplicate）",
            "学术综述句 'Beyond medicine, gene-editing breakthroughs carry a profound ethical ____ for agricultural biodiversity.' 应填？",
            "implication",
            [
                ("duplicate", "duplicate 指“一式两份的复印件或完全雷同的副本”，伦理复印件与基因编辑对农业生物多样性的影响完全不搭。", "synonym_paraphrase"),
                ("application", "application 指具体技术的“实际用途或申请书”，搭配 ethical ____ for... 探讨深层伦理后果与涟漪效应，学术英语地道用词是 ethical implication。", "synonym_paraphrase"),
                ("complicate", "complicate 是及物动词“使复杂化”，不定冠词与形容词 a profound ethical 后必须填单数可数名词。", "core:grammar_pos"),
            ],
            "carry a profound ethical implication (for...) 意为“（对……）具有深远的伦理影响与潜台词”。",
        ),
        _gap_entry(
            "root_plic_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（complex -> 名词）",
            "Modern supply chains have grown in ____, making single-point port closures disruptive worldwide. (derive from: complex)",
            "complexity",
            "介词 in 后需接抽象名词作宾语（grow in complexity 变得日益复杂）：complex + -ity -> complexity。",
        ),
        _gap_entry(
            "root_plic_d6",
            "transfer",
            "core:vocab_morphology",
            "科研语境同根动词产出（复现验证 replicate）",
            "Three independent physics teams managed to ____ the room-temperature sensor readings using identical alloys. (root: plic)",
            "replicate",
            "managed to 后接动词原形，独立科研团队用相同合金成功“复现、重复验证”原测量结果 -> replicate。",
        ),
    ],
    rule_title_zh="词根 plic / plex = 折叠、交织、倍增（显隐对立、科研复现与复杂性矩阵）",
    core_formula="explicit 明确的 <-> implicit 隐含的 -> implication 深远影响/含义 | complex -> complexity 复杂性 | replicate 科研复现 | multiply 成倍繁殖",
    pitfall_summary_zh="阅读题高频考点：implicit 对应作者未明说但可推导的态度（-> implication 推论/潜在后果），explicit 对应原文白纸黑字写明的事实。",
    variants=[
        make_variant(
            "root_plic_v1",
            "阅读理解题干常考 'What is an implicit assumption of the author?'，其中 implicit 与同根词 explicit 如何对比记忆？",
            "implicit 是折在字里行间未明说的隐含前提；explicit 是向外摊开白纸黑字写明的直接表述",
            [
                ("implicit 是作者直截了当列出的书面定义；explicit 是需要读者自行猜测的弦外之音", "把 im-（向内折起隐藏 -> implicit）与 ex-（向外摊开挑明 -> explicit）的前缀方向记反。", "core:vocab_morphology"),
                ("implicit 是成倍放大的数据误差；explicit 是把原实验一模一样重做一遍的过程", "成倍增加是 multiply，重做复现实验是 replicate，均与显性/隐性表达无关。", "core:vocab_morphology"),
                ("implicit 是软件系统的实际商业应用；explicit 是令审批流程停滞的繁文缛节", "实际应用是 application，使流程复杂化是动词 complicate。", "core:vocab_morphology"),
            ],
            "抓住 plic（折叠）：im- 折在里面=含蓄隐含（implicit），ex- 摊到外面=直白明确（explicit）。",
            example_sentence="Although no explicit rule banned phones, silence remained an implicit norm.",
            example_zh="尽管没有明文规定禁用手机，保持安静仍是心照不宣的准则。",
        ),
        make_variant(
            "root_plic_v2",
            "句子 'Practical ____ of satellite radar now ranges from glacier monitoring to early flood warnings.' 应填入哪个同根名词？",
            "application",
            [
                ("implication", "implication 指“言外之意或潜在不良/深远后果”，句后 ranges from glacier monitoring to... 列举的是卫星雷达的具体“实际应用领域”。", "synonym_paraphrase"),
                ("duplicate", "duplicate 指“完全一样的副本文件”，不能搭配 ranges from A to B 列举技术用途。", "synonym_paraphrase"),
                ("implicit", "implicit 是形容词“隐含的”，形容词 Practical 后、介词 of 前必须填核心名词主语。", "core:grammar_pos"),
            ],
            "practical application of... 意为某项科学技术的“实际应用”，后接具体应用场景冰川监测与洪水预警。",
            example_sentence="Practical application of satellite radar improves early flood warnings.",
            example_zh="卫星雷达的实际应用改进了早期洪水预警。",
        ),
        make_variant(
            "root_plic_v3",
            "微生物学句 'Without refrigeration, airborne mould spores ____ rapidly on damp bread crusts.' 应填入哪个同根动词？",
            "multiply",
            [
                ("complicate", "complicate 是及物动词“使……复杂化”，后面必须接宾语，不能作不及物动词表示霉菌孢子迅速繁殖增生。", "core:grammar_pos"),
                ("explicit", "explicit 是形容词“明确的”，主语 airborne mould spores 与副词 rapidly 之间缺少谓语动词。", "core:grammar_pos"),
                ("replicate", "虽然细胞/病毒可自我复制（replicate itself），但描述细菌、孢子在温湿环境中“数量成倍激增繁殖”最地道的同根不及物动词是 multiply rapidly。", "synonym_paraphrase"),
            ],
            "multiply（multi- 多倍 + plic 折叠倍增）作不及物动词指微生物或数量“成倍增加、迅速繁殖”。",
            example_sentence="Bacteria multiply rapidly inside warm, poorly ventilated food containers.",
            example_zh="细菌在温暖且通风不良的食品容器内会迅速大量繁殖。",
        ),
    ],
)

# [28] pend — 悬挂、称重、支付
_register_root(
    "pend",
    affix_matrix_note_zh=(
        "拉丁词根 pend / pens（悬挂、把金银挂上天平称重 -> 支付衡量）：古时付款须用天平悬挂称银两，"
        "故既走“悬挂依附”线——de-（向下挂在某物上）-> depend（依赖/取决于）-> dependent / independent / independence，"
        "sub-/sus-（挂在半空不落地）-> suspend（暂停/停职/悬浮）-> suspension；"
        "又走“称重支出”线——ex-（称出银两付出去）-> expense（费用代价）-> expensive（昂贵的），"
        "com-（放到天平另一端配平）-> compensate（补偿/赔偿/弥补）-> compensation。"
    ),
    drills=[
        _mcq_entry(
            "root_pend_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "天平配平词源推导（com- + pens + -ate -> compensate）",
            "词根 pens 源自“挂在天平上称重”，前缀 com- 表“共同配平”。据此推断 'compensate for heat loss' 与 'compensate injured workers' 的共同核心逻辑是？",
            "在天平另一端补足差额：弥补损失或向受损者支付赔偿",
            [
                ("把正在进行的户外赛事挂在半空无限期暂停中止", "挂在半空暂停中止对应前缀 sub-/sus- + pend -> suspend / suspension。", "core:vocab_morphology"),
                ("完全摆脱外部资金挂靠、实现财务上的独立自主", "摆脱向下依附对应否定前缀 in- + de- + pend -> independent / independence。", "core:vocab_morphology"),
                ("不计成本地向外大笔支出现金采购极其昂贵的器材", "向外称出钱款开销对应前缀 ex- + pens -> expense / expensive，不含配平弥补义。", "core:vocab_morphology"),
            ],
            "com-（共同配平天平两端）+ pens（称重支付）+ -ate -> compensate（弥补缺陷；赔偿经济损失）。",
        ),
        _mcq_entry(
            "root_pend_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "半空悬挂意象推导（sus- + pend -> suspend / suspension）",
            "前缀 sus-（sub- 在下方悬着不着地）+ pend（悬挂）构成的动词 suspend，在 'fine dust particles suspended in the air' 与 'suspend ferry services' 中分别表示？",
            "微粒悬浮在空气中；渡轮航班暂时停运中止",
            [
                ("微粒彻底溶解消失在水中；永久扩建并延长渡轮航线", "溶解消失对应词根 solv 的 dissolve，延长扩建航线对应词根 tend 的 extend。", "core:vocab_morphology"),
                ("微粒高度依赖湿度变化；按高昂票价向乘客收取额外费用", "依赖取决于对应 depend，高昂费用开销对应 expense / expensive。", "core:vocab_morphology"),
                ("微粒由独立第三方机构检测；向晚点旅客发放全额退票赔偿金", "独立第三方用 independent，向晚点旅客发放赔偿金用 compensation。", "core:vocab_morphology"),
            ],
            "挂在半空既不落下也不往前走：物理上指“悬浮、悬挂”，制度与交通上指“暂停、中止、停职（suspend）”。",
        ),
        _mcq_entry(
            "root_pend_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精准辨析（suspension vs compensation vs expense vs independence）",
            "交通公告句 'Thick coastal fog forced port authorities to announce a temporary ____ of all overnight cargo sailings.' 应选？",
            "suspension",
            [
                ("compensation", "compensation 指“赔偿金或弥补措施”，浓雾迫使港务局宣布的是通宵货运航班的“暂时停航中止”，而非赔偿所有航次。", "synonym_paraphrase"),
                ("independence", "independence 指“独立自主”，temporary independence of cargo sailings 逻辑完全不通。", "synonym_paraphrase"),
                ("expensive", "expensive 是形容词“昂贵的”，冠词与形容词 a temporary 后、介词 of 前必须填单数名词。", "core:grammar_pos"),
            ],
            "a temporary suspension of... 意为因恶劣天气或安全排查对某项服务做出的“临时暂停、停运”。",
        ),
        _mcq_entry(
            "root_pend_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根正反形容词与介词配价辨析（independent vs dependent vs expensive）",
            "科研评审句 'To prevent conflicts of interest, drug safety data must be audited by an ____ committee with no ties to the manufacturer.' 应选？",
            "independent",
            [
                ("dependent", "dependent 意为“依赖附庸的”，常接介词 on；与后置条件 with no ties to the manufacturer（与药企无任何利益瓜葛）语义完全相反。", "synonym_paraphrase"),
                ("expensive", "expensive 意为“收费昂贵的”，昂贵的委员会并不能防止利益冲突，且前接不定冠词 an 要求首音素为元音（expensive 虽以元音开头但语义偏离公正审计）。", "synonym_paraphrase"),
                ("suspend", "suspend 是动词“暂停”，不能放在不定冠词 an 与单数名词 committee 之间作形容词定语。", "core:grammar_pos"),
            ],
            "与生产商无任何利益关联、可杜绝利益冲突的审计机构是“独立委员会” -> an independent committee。",
        ),
        _gap_entry(
            "root_pend_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（compensate -> 名词）",
            "Orchard growers claimed statutory ____ after burst reservoir pipes flooded thirty hectares of fruit trees. (derive from: compensate)",
            "compensation",
            "形容词 statutory（法定的）后作及物动词 claimed 的宾语，需将动词 compensate 转为不可数名词 compensation（赔偿金）。",
        ),
        _gap_entry(
            "root_pend_d6",
            "transfer",
            "core:vocab_morphology",
            "学术语境固定词伙产出（以……为代价 at the expense of）",
            "Rapid industrial expansion should never proceed at the ____ of clean drinking water and wetland habitats. (root: pend)",
            "expense",
            "at the expense of... 为雅思写作与阅读黄金词伙，意为“以牺牲……为代价”，填入同根名词 expense。",
        ),
    ],
    rule_title_zh="词根 pend / pens = 悬挂、天平称重、支付（依附独立、悬停中止与代价补偿矩阵）",
    core_formula="depend -> dependent/independent 依赖/独立 | suspend/suspension 悬浮/暂停 | expense/expensive 费用/昂贵 | compensate/compensation 弥补/赔偿",
    pitfall_summary_zh="注意介词分工：dependent on（依赖于）对立于 independent of（独立于……之外）；注意拼写拼成 -pend- 还是变体 -pens-（suspension / expense / compensate）。",
    variants=[
        make_variant(
            "root_pend_v1",
            "为什么表示“悬挂”的词根 pend / pens 会同时派生出 expense（费用）与 compensate（赔偿）？",
            "古代交易把金属货币挂上天平称重：向外称出支付即 expense，把天平另一头配平弥补即 compensate",
            [
                ("因为昂贵商品都必须悬挂在商店橱窗高处展示，暂停营业时再取下来统一销毁", "属于望文生义的民间臆测，pens 的经济义源自拉丁语 pēnsāre（用天平称量银钱重量）。", "core:vocab_morphology"),
                ("因为 expense 原义是向父母申请经济独立，compensate 原义是把债务无限期挂起停付", "经济独立是 financial independence，把事项挂起暂停是 suspend，均非称重支付线。", "core:vocab_morphology"),
                ("因为凡是依赖进口的物资都叫 expense，凡是本地自给自足的免费的物资都叫 compensate", "依赖进口用 dependent on imports，与词根“称重支付（ex- 付出 / com- 配平）”构词机理无关。", "core:vocab_morphology"),
            ],
            "天平悬挂称重打通了“空间悬挂（depend/suspend）”与“衡量支付（expense/compensate）”两条派生支线。",
            example_sentence="Generous overtime pay failed to compensate for the loss of weekend rest.",
            example_zh="丰厚的加班费也无法弥补周末休息时间的丧失。",
        ),
        make_variant(
            "root_pend_v2",
            "生态农业句 'Remote island communities remain heavily ____ on imported diesel unless they invest in local wind power.' 应选？",
            "dependent",
            [
                ("independent", "句后介词为 on（independent 规范搭配为 independent of），且 unless 从句“除非投资本地风电”说明目前仍高度“依赖”进口柴油。", "core:vocab_collocation"),
                ("suspension", "suspension 是名词“暂停或悬浮”，副词 heavily 后作系动词 remain 的表语并接 on，必须用形容词。", "core:grammar_pos"),
                ("compensate", "compensate 是动词原形，不能置于系动词 remain 与程度副词 heavily 后作形容词表语。", "core:grammar_pos"),
            ],
            "remain heavily dependent on... 意为“仍然高度依赖……”，与后文开发本地风电摆脱依赖形成转折逻辑。",
            example_sentence="Remote islands remain heavily dependent on seasonal ferry deliveries.",
            example_zh="偏远岛屿仍然高度依赖季节性的渡轮物资补给。",
        ),
        make_variant(
            "root_pend_v3",
            "句子 'Safety regulators ordered the immediate ____ of crane operations when wind gusts exceeded sixty knots.' 应选？",
            "suspension",
            [
                ("expense", "expense 指“经费开销”，阵风超过60节时监管部门下令的显然是立即“暂停塔吊作业”而非开销。", "synonym_paraphrase"),
                ("independence", "independence 指“独立自主”，塔吊作业独立与狂风天气停工令毫无关系。", "synonym_paraphrase"),
                ("compensation", "compensation 指“事后赔偿金”，狂风吹袭当下下达的紧急安全指令是停工中止（suspension of operations）。", "synonym_paraphrase"),
            ],
            "order the immediate suspension of... 意为监管机构因安全隐患责令“立即暂停某项作业”。",
            example_sentence="Regulators ordered the immediate suspension of offshore crane operations.",
            example_zh="监管部门下令立即暂停海上起重机作业。",
        ),
    ],
)

# [29] tend — 伸展、拉紧、趋向
_register_root(
    "tend",
    affix_matrix_note_zh=(
        "拉丁词根 tend / tens（伸展、拉紧弓弦、把心思投向）：ex-（向外延展）-> extend（延长/扩建）-> extension（延期/扩建部分）"
        "-> extensive（覆盖面广博大量的）；in-（把心念投向某目标）-> intend（打算意欲）-> intention（意图目的）；"
        "ad-/at-（把注意力伸向现场）-> attend（出席参加；照料看护）-> attention（注意力）；"
        "pre-（在面前撑开假象帷幕）-> pretend（假装）；con-（双方对拉较劲）-> contend（极力主张/竞争抗衡）；"
        "拉紧的弦本身 -> tension（紧张局势/物理张力）。"
    ),
    drills=[
        _mcq_entry(
            "root_tend_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同前缀派生形容词与名词辨析（extend -> extension vs extensive）",
            "同由 ex-（向外伸展）+ tend/tens 派生，'apply for a deadline extension' 与 'extensive archival research' 的核心语义分工是？",
            "extension 指时间期限的顺延或建筑扩建部分；extensive 指研究覆盖范围广、规模浩大的",
            [
                ("extension 指剑拔弩张的边境紧张局势；extensive 指心怀隐秘企图故意假装不知情", "紧张局势是无前缀的 tension，故意假装是 pre- + tend（pretend），怀有企图是 intention。", "core:vocab_morphology"),
                ("extension 指亲自出席国际学术峰会；extensive 指学者在辩论中极力主张某种对立观点", "出席峰会是 at- + tend（attend），在争论中声称主张是 con- + tend（contend）。", "core:vocab_morphology"),
                ("extension 指范围极其狭窄的局部抽样；extensive 指把截止日期提前缩短到本周五", "ex- 恒表向外延展扩大，绝无“狭窄”或“提前缩短期限”之义。", "core:vocab_morphology"),
            ],
            "名词 extension 侧重单点向外拉长（截止期延长、房屋扩建、电话分机）；形容词 extensive 侧重铺开面积广博（广泛的、大量的）。",
        ),
        _mcq_entry(
            "root_tend_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "对拉较劲前缀推导（con- + tend -> contend）",
            "词根 tend 表“拉紧发力”，前缀 con- 表“双方共同对抗较劲”。在学术阅读 'Several palaeontologists contend that warm shallow seas accelerated the evolutionary burst' 中，contend that... 的意思是？",
            "在学术争鸣中据理声称、极力主张",
            [
                ("在没有证据的情况下假装自己发现了古生物化石", "表“假装、伪装”对应前缀 pre-（在前面搭幌子 -> pretend），而非学术论证中的 contend。", "core:vocab_morphology"),
                ("报名出席在沿海城市举办的古生物学年度研讨会", "表“出席参加会议”对应前缀 at-（把人投向现场 -> attend），且不直接接 that 宾语从句表观点。", "core:vocab_morphology"),
                ("把实验室租期向后顺延六个月以便整理海洋标本", "表“延长期限或扩建”对应前缀 ex-（向外拉长 -> extend），不引导学术论点从句。", "core:vocab_morphology"),
            ],
            "阅读判断与观点配对高频词 contend that...：双方各执一端发力 -> 在辩论中“主张、声称、认为（后接观点从句）”。",
        ),
        _mcq_entry(
            "root_tend_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根易混名词辨析（intention vs tension vs extension vs attention）",
            "国际关系句 'Shared water-management treaties significantly eased diplomatic ____ between upstream and downstream nations.' 应选？",
            "tension",
            [
                ("intention", "intention 指个人的“意图、打算”，ease diplomatic intention（缓解外交打算）搭配不通。", "synonym_paraphrase"),
                ("extension", "extension 指“延期或扩建”，缓解上下游国家之间的“外交延期”不符合共享水资源条约化解矛盾的语境。", "synonym_paraphrase"),
                ("attention", "attention 指“注意力、关注”，共享治水条约是为了缓和紧绷关系而非减少外交关注。", "synonym_paraphrase"),
            ],
            "ease / reduce diplomatic tension 为地道搭配，利用“弓弦拉紧”意象指缓和上下游国家间的“外交紧张局势”。",
        ),
        _mcq_entry(
            "root_tend_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（extend vs intend vs attend vs pretend）",
            "城市交通句 'Municipal engineers plan to ____ the tramway three kilometres eastwards so commuters can reach the hospital directly.' 应选？",
            "extend",
            [
                ("intend", "intend 意为“打算做某事（intend to do）”，不能直接接具体实物宾语 the tramway 再配方向状语 three kilometres eastwards。", "core:grammar_pos"),
                ("attend", "attend 意为“出席会议、上学或照料病人”，不能表示把有轨电车线路向东延伸三公里。", "synonym_paraphrase"),
                ("pretend", "pretend 意为“假装”，与市政工程师延伸电车轨道直达医院的基建规划毫无关系。", "synonym_paraphrase"),
            ],
            "把有轨电车线路向东“延伸、延长”三公里 -> extend the tramway three kilometres eastwards。",
        ),
        _gap_entry(
            "root_tend_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（extend -> 形容词）",
            "Restoring the fire-damaged cathedral roof required ____ structural repairs lasting nearly four years. (derive from: extend)",
            "extensive",
            "及物动词 required 后修饰名词词组 structural repairs（结构修缮工程），表“大规模的、大范围的”填形容词 extensive。",
        ),
        _gap_entry(
            "root_tend_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生词形转换（intend -> 名词）",
            "The council announced its ____ to convert disused railway arches into affordable craft studios. (derive from: intend)",
            "intention",
            "物主代词 its 后、不定式定语 to convert... 前需填单数名词：intend -> intention（意图、打算）。",
        ),
    ],
    rule_title_zh="词根 tend / tens = 伸展、拉紧、趋向（延伸广度、心念意图与紧张张力矩阵）",
    core_formula="extend -> extension 延长/扩建, extensive 广泛的 | intend -> intention 打算/意图 | attend/attention 出席/注意 | contend 声称抗衡 | tension 紧张局势",
    pitfall_summary_zh="别把 extensive（覆盖广泛的，如 extensive reading 泛读）与 expensive（昂贵的，词根 pend）看串行；阅读中 contend that... 常引出学者核心论点。",
    variants=[
        make_variant(
            "root_tend_v1",
            "许多考生容易把长相接近的 extensive 与同卷出现的 extension、intention 混淆，三者的精准边界是？",
            "extensive 是形容词“广泛大量的”；extension 是名词“延期或扩建部分”；intention 是名词“主观意图打算”",
            [
                ("extensive 是形容词“价格高昂的”；extension 是名词“边境紧张对峙”；intention 是名词“专注倾听”", "价格高昂是 expensive（词根 pens），紧张对峙是 tension，专注倾听是 attention。", "core:vocab_morphology"),
                ("extensive 是动词“公开声称主张”；extension 是动词“假装毫不知情”；intention 是名词“医院扩建大楼”", "声称主张是动词 contend，假装是动词 pretend，扩建大楼是 extension 而非 intention。", "core:vocab_morphology"),
                ("extensive 是名词“电话分机号码”；extension 是形容词“粗心大意的”；intention 是形容词“高强度集训的”", "电话分机号正是名词 extension，extensive 为形容词“广泛的”，高强度集训的常用 intensive。", "core:vocab_morphology"),
            ],
            "盯紧前缀与词尾：ex- + tens + -ive（铺开面广 -> 广泛的），ex- + tens + -ion（向外拉长一段 -> 延期/扩建/分机），in- + tens + -ion（心之所向 -> 意图）。",
            example_sentence="After extensive consultation, planners dropped their original intention.",
            example_zh="经过广泛征询意见后，规划人员放弃了最初的打算。",
        ),
        make_variant(
            "root_tend_v2",
            "学术阅读句 'Critics of standardised testing ____ that narrow exam drills crowd out creative inquiry.' 横线处应选？",
            "contend",
            [
                ("attend", "attend 作及物动词表示“出席、参加”，不能直接引导 that 宾语从句表达批评者的学术主张。", "core:grammar_pos"),
                ("extend", "extend 意为“延长、扩展”，不接 that 从句引出反方学者的论证立场。", "synonym_paraphrase"),
                ("tension", "tension 是名词“紧张状态”，复数主语 Critics 与 that 从句之间缺少带时态的谓语动词。", "core:grammar_pos"),
            ],
            "Critics contend that... 为雅思阅读高频观点句式，意为“批评者极力主张/认为……”。",
            example_sentence="Some economists contend that carbon taxes spur cleaner manufacturing.",
            example_zh="部分经济学家主张碳税能刺激更清洁的制造业发展。",
        ),
        make_variant(
            "root_tend_v3",
            "高校教务句 'Doctoral candidates recovering from surgery may apply for a six-month submission ____.' 应填入哪个同根词？",
            "extension",
            [
                ("intention", "intention 指“主观打算”，术后博士生向学院正式申请的六个月宽限是“提交期限顺延”而非六个月打算。", "synonym_paraphrase"),
                ("extensive", "extensive 是形容词“广泛的”，不定冠词加定语 a six-month submission 后必须以单数可数名词收尾。", "core:grammar_pos"),
                ("attention", "attention 指“注意力”，submission attention 不构成教务延期专有搭配。", "synonym_paraphrase"),
            ],
            "apply for a submission / deadline extension 意为“申请论文提交或截止日期顺延”。",
            example_sentence="She received a brief deadline extension following hospital treatment.",
            example_zh="接受医院治疗后，她获得了简短的截止期顺延。",
        ),
    ],
)


# =============================================================================
# 2. Root Families 30–38 (`voc`, `solv`, `cap`, `ced`, `clud`, `cur`, `fac`, `fin`, `flect`)
# =============================================================================

# [30] voc — 声音、呼唤
_register_root(
    "voc",
    affix_matrix_note_zh=(
        "拉丁词根 voc / vok（声音、呼喊、召唤）：基础派生 vocal（发声的/直言不讳的）、vocabulary（词汇表）、"
        "vocation（内心的使命召唤=天职职业）-> vocational（职业技术教育的）；"
        "四大高频“前缀+vok”动词矩阵——ad-（站在某立场发声支持）-> advocate（提倡主张/拥护者），"
        "pro-（向前喊阵挑动）-> provoke（激起愤怒或争议）-> provocative（挑衅的/发人深省的），"
        "e-（从心底唤出记忆情感）-> evoke（唤起勾起），in-（把法规权威请进场）-> invoke（援引法律条款），"
        "re-（把发出的许可喊回作废）-> revoke（吊销撤销执照）。"
    ),
    drills=[
        _mcq_entry(
            "root_voc_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "四组 -voke 前缀方向拆解（evoke vs invoke vs revoke vs provoke）",
            "同由词根 vok（呼唤）构成，前缀 e-（向外唤出情感）、in-（请入法规作证）、re-（收回作废）分别赋予 evoke、invoke、revoke 什么精准词义？",
            "evoke 唤起回忆或共鸣；invoke 援引条款或先例；revoke 吊销撤回执照或许可",
            [
                ("evoke 吊销违章驾驶执照；invoke 勾起童年乡村回忆；revoke 援引国际海洋公约", "把 e-（由内向外唤出记忆 -> evoke）与 re-（撤回取消 -> revoke）、in-（请入法条 -> invoke）顺序完全颠倒。", "core:vocab_morphology"),
                ("evoke 报名就读职业技校；invoke 扩充专业学术词汇量；revoke 公开提倡绿色出行", "职业技术教育是 vocational，专业词汇量是 vocabulary，提倡主张是 advocate。", "core:vocab_morphology"),
                ("evoke 故意发表挑衅言论；invoke 训练声带发声技巧；revoke 激起公众强烈抗议", "发表挑衅言论与激起抗议对应 pro- + vok（provoke / provocative），声带发声对应 vocal。", "core:vocab_morphology"),
            ],
            "抓住呼唤方向：e- 唤出心底情感=evoke；in- 请进权威法条=invoke；re- 喊回已发许可=revoke。",
        ),
        _mcq_entry(
            "root_voc_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "使命召唤词源推导（voc + -ation + -al -> vocational）",
            "拉丁语将“内心听到的事业召唤”称为 vocation（职业、天职）。在英国教育体系中，'vocational qualifications in carpentry and nursing' 指的是？",
            "面向木工、护理等实操岗位的职业技术资格培训",
            [
                ("专门训练歌剧演员高音共鸣与吐字技巧的声乐课程", "描述嗓音与声带发声直接用形容词 vocal（如 vocal cords / vocal training），而非 vocational。", "core:vocab_morphology"),
                ("旨在激起双方激烈争吵、极具挑衅意味的辩论题目", "带挑衅或刺激思考意味的形容词是 provocative（pro- + voc + -ative），与职业教育无关。", "core:vocab_morphology"),
                ("按学科主题分类汇编的双语高频学术词汇记忆手册", "词汇表与词汇量对应名词 vocabulary，并非形容词 vocational。", "core:vocab_morphology"),
            ],
            "vocational education / training / qualifications 是雅思教育类核心词伙，专指“职业技术教育与资格认证”。",
        ),
        _mcq_entry(
            "root_voc_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（revoke vs evoke vs invoke vs advocate）",
            "交通执法句 'Magistrates voted to ____ the haulage company's operating licence after repeated brake-safety violations.' 应选？",
            "revoke",
            [
                ("evoke", "evoke 意为“唤起回忆、引起情感共鸣”，不能宾接 operating licence（运营牌照）表示因违规而予以吊销。", "synonym_paraphrase"),
                ("advocate", "advocate 意为“提倡、主张”，多次违反刹车安全规定后治安法官显然是吊销牌照而非提倡该公司的牌照。", "synonym_paraphrase"),
                ("provocative", "provocative 是形容词“挑衅的”，不定式符号 voted to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "revoke a licence / permit / visa 为固定法律行政搭配，指因违规正式“吊销、撤销执照或许可证”。",
        ),
        _mcq_entry(
            "root_voc_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词情感与法条语境辨析（evoke vs invoke vs provoke）",
            "艺术评论句 'The painter's misty harbour scenes effortlessly ____ nostalgia for nineteenth-century Cornish fishing villages.' 应选？",
            "evoke",
            [
                ("invoke", "invoke 意为“在法庭或论证中援引（法律条文、紧急权力、历史先例）”，搭配 nostalgia（怀旧之情）属于典型同根词误用。", "synonym_paraphrase"),
                ("revoke", "revoke 意为“吊销、废除（法令或执照）”，油画雾港景色不可能废除十九世纪渔村的怀旧感。", "synonym_paraphrase"),
                ("vocational", "vocational 是形容词“职业技术的”，主语 scenes 与宾语 nostalgia 之间缺少及物谓语动词。", "core:grammar_pos"),
            ],
            "evoke nostalgia / memories / sympathy 为高频人文阅读词伙，指艺术作品或气味“唤起、勾起（怀旧或回忆）”。",
        ),
        _gap_entry(
            "root_voc_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（vocation -> 形容词）",
            "Expanding ____ colleges alongside traditional universities helps school-leavers master practical engineering skills. (derive from: vocation)",
            "vocational",
            "修饰复数名词 colleges 并与 traditional universities（传统学术型大学）对照，填入形容词 vocational（职业技术的）。",
        ),
        _gap_entry(
            "root_voc_d6",
            "transfer",
            "core:vocab_morphology",
            "学术语境同根动词产出（提倡主张 advocate）",
            "Public-health specialists consistently ____ stricter limits on sugar advertising aimed at primary schoolchildren. (root: voc)",
            "advocate",
            "复数主语 specialists 配一般现在时动词原形，后接名词宾语 stricter limits 表“公开提倡、主张” -> advocate（注意勿加多余介词 for）。",
        ),
    ],
    rule_title_zh="词根 voc / vok = 声音、呼唤（发声主张、职业使命与四组 -voke 动词矩阵）",
    core_formula="advocate 提倡主张 | vocation -> vocational 职业教育的 | evoke 唤起情感 | invoke 援引法条 | revoke 吊销执照 | provoke 激起争议",
    pitfall_summary_zh="高频易混三兄弟：evoke memories（唤起回忆）、invoke a clause（援引条款）、revoke a licence（吊销执照）；advocate 作及物动词直接接名词或 doing（勿写 advocate to do）。",
    variants=[
        make_variant(
            "root_voc_v1",
            "法律与人文阅读中极易看混的 invoke 与 evoke，如何用一句口诀彻底分清？",
            "in- 请权威进场 -> invoke 援引法律条款或先例；e- 把感受唤出来 -> evoke 唤起回忆或共鸣",
            [
                ("in- 把感受藏在心里 -> invoke 唤起思乡之情；e- 把法条念出来 -> evoke 援引宪法条款", "把两个词的宾语搭配彻底搞反：nostalgia/memories 只能配 evoke，law/clause 只能配 invoke。", "core:vocab_morphology"),
                ("in- 吊销违规证件 -> invoke 撤销营业执照；e- 报名技工学校 -> evoke 参加职业技术培训", "撤销吊销执照是 revoke（re- 收回），职业技术培训是 vocational training。", "core:vocab_morphology"),
                ("in- 故意挑起争端 -> invoke 激怒现场观众；e- 统计生僻单词 -> evoke 扩充阅读词汇量", "激怒挑起争端是 provoke，词汇量是名词 vocabulary。", "core:vocab_morphology"),
            ],
            "记住宾语铁律：evoke + 记忆/情感/画面；invoke + 法律/条款/紧急权限；revoke + 执照/许可/法令。",
            example_sentence="Ministers rarely invoke emergency powers unless storms threaten vital grids.",
            example_zh="除非暴风雨威胁核心电网，否则部长们极少援引紧急权限。",
        ),
        make_variant(
            "root_voc_v2",
            "句子 'The documentary's ____ title sparked heated debate among transport economists before anyone had watched it.' 应选？",
            "provocative",
            [
                ("vocational", "vocational 意为“职业技术教育的”，“职业教育的片名在没看前就引爆激烈争论”因果逻辑乏力，此处指故意发人深省或带挑衅锋芒的标题。", "synonym_paraphrase"),
                ("vocabulary", "vocabulary 是名词“词汇”，所有格 documentary's 与名词 title 之间需要形容词修饰标题特质。", "core:grammar_pos"),
                ("revoke", "revoke 是及物动词“撤销、吊销”，不能作前置定语修饰名词 title。", "core:grammar_pos"),
            ],
            "句后 sparked heated debate（引爆激烈争论）呼应 pro- + voc + -ative -> provocative（富于挑战性的、引发争论的）。",
            example_sentence="Her provocative lecture challenged conventional assumptions about urban rent controls.",
            example_zh="她发人深省且锋芒鲜明的讲座挑战了关于城市房租管制的传统假设。",
        ),
        make_variant(
            "root_voc_v3",
            "句子 'During the border hearing, defence lawyers sought to ____ an obscure maritime treaty signed in 1894.' 应选？",
            "invoke",
            [
                ("evoke", "evoke 指“唤起情绪或画面”，辩护律师在听证会上搬出1894年海事条约作为抗辩依据必须用“援引（invoke）”。", "synonym_paraphrase"),
                ("revoke", "辩护律师（defence lawyers）无权单方面废除（revoke）国际海事条约，他们只能援引条约替当事人辩护。", "synonym_paraphrase"),
                ("vocal", "vocal 是形容词“直言不讳的、嗓音的”，sought to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "在法庭听证会上“援引某项历史条约或法律条款”固定用 invoke a treaty / clause。",
            example_sentence="Defence lawyers sought to invoke an obscure maritime treaty during the hearing.",
            example_zh="辩护律师在听证会上试图援引一项冷门的海事条约。",
        ),
    ],
)

# [31] solv — 解开、溶解、松开
_register_root(
    "solv",
    affix_matrix_note_zh=(
        "拉丁词根 solv / solut（解开绳结、融化松开）：直接解开难题 -> solve（解决）-> solution（解决方案；化学溶液）；"
        "re-（彻底反复解开症结）-> resolve（化解冲突争端；下定决心）-> resolution（正式决议；坚定决心；屏幕图像分辨率）；"
        "dis-（四散解离化开）-> dissolve（固体溶解于液体；议会或组织解散）；"
        "能把溶质解离化开的液体介质 -> solvent（化学溶剂；有偿付能力的）；"
        "ab-（脱离一切束缚松绑）+ solut -> absolute（绝对的、毫无保留的）。"
    ),
    drills=[
        _mcq_entry(
            "root_solv_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "四散解离前缀推导（dis- + solv -> dissolve & solvent）",
            "词根 solv 表“松开、解开”，前缀 dis- 表“向四面八方散开”。据此判断化学与制度双栖高频词 dissolve 及同根名词 solvent 的准确含义？",
            "dissolve 指固体在液体中溶解或机构正式解散；solvent 指溶解他物的化学溶剂",
            [
                ("dissolve 指委员会表决通过正式环保决议；solvent 指毫无条件的绝对精确度", "正式决议对应 re- + solut + -ion（resolution），绝对精确对应 ab- + solut（absolute）。", "core:vocab_morphology"),
                ("dissolve 指调解员成功化解边境领土争端；solvent 指针对干旱地区提出的淡化水方案", "化解争端更常用 resolve a dispute，具体解决方案或配制好的溶液整体叫 solution。", "core:vocab_morphology"),
                ("dissolve 指把液体冷冻凝结成坚硬晶体；solvent 指既无法融化也无法拆解的金属固体", "solv 核心义是“松开化开”，与冷冻凝结成坚硬固体的方向完全相反。", "core:vocab_morphology"),
            ],
            "dis-（分散化开）+ solv -> dissolve（晶体溶解；议会/合伙关系解散）；solv + -ent -> solvent（起溶解作用的溶剂）。",
        ),
        _mcq_entry(
            "root_solv_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "脱离束缚前缀推导（ab- + solut -> absolute）与多义词 resolution",
            "前缀 ab- 表“脱离、免除一切限制”，结合词根 solut（松开束缚）构成 absolute；而同根词 high-resolution satellite imagery 中的 resolution 引申指？",
            "把模糊光点清晰拆解区分开来的图像分辨率与清晰度",
            [
                ("用来清洗光学望远镜镜片油污的有机化学溶剂", "有机化学溶剂是指物名词 solvent（solv + -ent），不能构成复合定语 high-solvent imagery。", "core:vocab_morphology"),
                ("把固态海盐倒入温水搅拌后形成的均匀盐水溶液", "溶解后得到的均匀溶液是 solution（如 saline solution），不是卫星遥感图像的分辨率。", "core:vocab_morphology"),
                ("不受任何外部温度干扰的绝对零度实验室环境", "“绝对的、完全无条件的”是形容词 absolute，并非名词 resolution。", "core:vocab_morphology"),
            ],
            "resolution 除“正式决议、坚定决心”外，在科技阅读中高频指“把相邻细节解开分辨清楚的能力 = 分辨率、清晰度”。",
        ),
        _mcq_entry(
            "root_solv_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根化学实验名词辨析（solvent vs solution vs resolution）",
            "生物化学句 'Acetone serves as an effective organic ____ capable of removing stubborn resin from laboratory glassware.' 应选？",
            "solvent",
            [
                ("resolution", "resolution 指“决议、决心或图像分辨率”，丙酮（Acetone）是一种能溶解树胶的液态“有机溶剂”而非决议。", "synonym_paraphrase"),
                ("absolute", "absolute 是形容词“绝对的”，冠词加双形容词 an effective organic 后必须接单数可数名词。", "core:grammar_pos"),
                ("dissolve", "dissolve 是动词“溶解”，不能放在形容词 organic 后充当介词 as 的名词宾语。", "core:grammar_pos"),
            ],
            "organic solvent 指丙酮、乙醇等能将树脂油污溶解洗去的“有机溶剂”（区别于溶质已混入后的混合溶液 solution）。",
        ),
        _mcq_entry(
            "root_solv_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词搭配辨析（dissolve vs resolve vs absolute）",
            "海洋酸化句 'Rising atmospheric carbon dioxide causes seawater to become more acidic, making chalky coral skeletons ____ faster.' 应选？",
            "dissolve",
            [
                ("resolve", "resolve 是及物动词“解决争端或下定决心”，不能作不及物动词描述白垩质珊瑚骨骼在酸化海水中被“溶解侵蚀”。", "synonym_paraphrase"),
                ("solve", "solve 是及物动词“解答数学题或解决实际问题（solve a problem）”，绝不能表示碳酸钙骨骼在酸液中融化溶解。", "synonym_paraphrase"),
                ("solvent", "solvent 是名词或形容词“溶剂；有偿债能力的”，使役结构 making skeletons ____ faster 横线处须用动词原形。", "core:grammar_pos"),
            ],
            "珊瑚碳酸钙骨骼在酸化海水中加快“溶解、消融”是不及物物理化学过程 -> making coral skeletons dissolve faster。",
        ),
        _gap_entry(
            "root_solv_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（resolve -> 名词）",
            "Following weeks of arbitration, the dockworkers' union passed a formal ____ to resume container unloading. (derive from: resolve)",
            "resolution",
            "不定冠词 a 与形容词定语 formal（正式的）后需填单数可数名词：resolve -> resolution（正式决议）。",
        ),
        _gap_entry(
            "root_solv_d6",
            "transfer",
            "core:vocab_morphology",
            "学术语境同根形容词产出（绝对的 absolute）",
            "In complex ecological forecasting, researchers deal in probabilities rather than ____ certainty. (root: solv)",
            "absolute",
            "与 probabilities（概率估算）对比，修饰不可数名词 certainty 表“百分之百绝对的确定性” -> absolute certainty。",
        ),
    ],
    rule_title_zh="词根 solv / solut = 解开、溶解、松开（化解争端、溶液溶剂与绝对无束矩阵）",
    core_formula="solve -> solution 方案/溶液 | resolve -> resolution 化解争端/决议/分辨率 | dissolve 溶解/解散 | solvent 溶剂 | absolute 绝对的",
    pitfall_summary_zh="化学阅读必分清：solvent 是去融化别人的“纯溶剂（如水、丙酮）”，solution 是溶质化开后的“混合溶液（如盐水溶液）”；resolve 常配 dispute / conflict。",
    variants=[
        make_variant(
            "root_solv_v1",
            "理工科阅读中同时出现 solvent、solution 与 resolution 时，应如何精准定位各自含义？",
            "solvent 是起溶解作用的液体溶剂；solution 是溶质融化后的溶液或问题对策；resolution 是决议或图像分辨率",
            [
                ("solvent 是最终调配好的含盐溶液；solution 是单指纯丙酮溶剂；resolution 是固体粉末结块沉淀", "把纯溶剂介质（solvent）与溶解完成后的混合溶液（solution）搞反，resolution 也无沉淀义。", "core:vocab_morphology"),
                ("solvent 是毫无限制的绝对真理；solution 是正式解散议会；resolution 是把食盐晶体搅化在温水里", "绝对的用形容词 absolute，解散议会与搅化食盐晶体均用动词 dissolve。", "core:vocab_morphology"),
                ("solvent 是坚忍不拔的个人决心；solution 是高清卫星镜头清晰度；resolution 是日常算术题的标准答案", "个人决心与镜头分辨率均属 resolution，算术题答案与解决对策才是 solution。", "core:vocab_morphology"),
            ],
            "-ent 表施动介质（solvent 溶剂），-tion 表结果产物（solution 溶液/对策），re- + solut + -ion 表再拆解精度或定案（分辨率/决议）。",
            example_sentence="Stirring speeds up how quickly the powder dissolves in a warm solvent.",
            example_zh="搅拌会加快粉末在温热溶剂中溶解的速度。",
        ),
        make_variant(
            "root_solv_v2",
            "国际法语境句 'Independent mediation enabled the two coastal states to ____ their fifty-year fishing-zone dispute peacefully.' 应选？",
            "resolve",
            [
                ("dissolve", "dissolve 搭配组织机构表“解散（dissolve parliament）”，若说 dissolve a dispute 不符合地道国际法惯用法（化解分歧争端固定配 resolve）。", "core:vocab_collocation"),
                ("solvent", "solvent 是名词“溶剂”或形容词“有偿付能力的”，不定式符号 enabled states to 后必须接及物动词原形。", "core:grammar_pos"),
                ("absolute", "absolute 是形容词“绝对的”，不能跟在不定式符号 to 后充当谓语补足动词。", "core:grammar_pos"),
            ],
            "resolve a dispute / conflict / crisis 是最地道的正式学术搭配，指通过调解彻底“化解、解决长期争端”。",
            example_sentence="Independent mediation helped both states resolve their fishing-zone dispute.",
            example_zh="独立调解帮助两国化解了渔业区争端。",
        ),
        make_variant(
            "root_solv_v3",
            "光学遥感句 'Modern drone cameras offer sufficient spatial ____ to count individual seabird nests along sheer cliffs.' 应选？",
            "resolution",
            [
                ("solution", "solution 指“解决办法或化学溶液”，spatial solution 不能表示无人机相机足以数清海鸟巢穴的“空间分辨率”。", "synonym_paraphrase"),
                ("solvent", "solvent 指“化学溶剂”，与无人机航拍镜头的清晰度参数毫无关系。", "synonym_paraphrase"),
                ("dissolve", "dissolve 是动词原形，形容词词组 sufficient spatial 后必须接核心不可数名词作 offer 的宾语。", "core:grammar_pos"),
            ],
            "spatial resolution 为遥感与摄影核心术语，意为足以看清单个鸟巢的“空间分辨率”。",
            example_sentence="High spatial resolution allows drones to count individual seabird nests.",
            example_zh="高空间分辨率使无人机能够清点单个海鸟巢穴。",
        ),
    ],
)

# [32] cap — 抓取、容纳、接受
_register_root(
    "cap",
    affix_matrix_note_zh=(
        "拉丁词根 cap / cept（伸手抓取、容纳装下、接纳）：词干 cap 保留“抓取与装盛”本义——capture（捕获/镜头捕捉）、"
        "capable（有能力胜任的）-> capability（执行某任务的实际技术能力/战斗力），对比 capacity（容器或场馆的最大容量/承载上限/产能）；"
        "词干在前缀后弱化为 cept——ad-/ac-（伸手接过来）-> accept -> acceptable（可接受的），"
        "con-（把零散感知拢进脑海）-> concept / conception（概念构想），ex-（从整体里抓出来拿掉）-> except（除……之外）-> exception（例外）。"
    ),
    drills=[
        _mcq_entry(
            "root_cap_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同根双名词精微辨析（capability vs capacity）",
            "同由词根 cap（抓取、容纳）加后缀 -ity 派生，工程与管理阅读中 'seating capacity of 5,000' 与 'night-vision capability' 的核心区别是？",
            "capacity 侧重空间容器能装多少的最大容量或产能上限；capability 侧重能完成特定复杂任务的本领与性能",
            [
                ("capacity 侧重机器具备夜视探测的专项技术本领；capability 侧重水库蓄水或体育馆座位的物理容积上限", "把侧重“最大容纳量/承载上限”的 capacity 与侧重“能够胜任某功能（来自 capable）”的 capability 彻底说反。", "core:vocab_morphology"),
                ("capacity 指从常规规则中被剔除出去的罕见例外；capability 指物理学中对时空本质的抽象哲学观念", "被抓出来排除在外的例外是 exception（ex- + cept），抽象观念构想是 conception（con- + cept）。", "core:vocab_morphology"),
                ("capacity 指高速摄像机抓拍蜂鸟振翅的快门动作；capability 指安全督察划定的学校周边噪音允许阈值", "镜头抓拍记录对应动词 capture，安全允许的合格标准对应形容词 acceptable。", "core:vocab_morphology"),
            ],
            "记住锚点词：capacity = 装得下多少（容量、座位上限、发电总装机量）；capability <- capable of doing = 做得到什么技术功能（能力、性能）。",
        ),
        _mcq_entry(
            "root_cap_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀空间操作推导（con- + cept vs ex- + cept）",
            "词根 cept 表“抓取、拿取”：前缀 con- 表“共同汇拢”，前缀 ex- 表“向外拿出来剔除”。据此解释 concept 与 exception 的构词机理？",
            "把共同特征拢进头脑形成抽象概念；把特殊个案从通则里拿出来即破例例外",
            [
                ("把礼物欣然收下即抽象概念；把猎物关进笼子捕获即不受约束的破例例外", "伸手收下接纳对应 ac- + cept（accept），关进笼子捕获对应无前缀的 capture。", "core:vocab_morphology"),
                ("把场馆座位扩建翻倍即抽象概念；能够胜任阴天发电即不受约束的破例例外", "场馆承载容量是 capacity，能够胜任做某事是形容词短语 capable of doing。", "core:vocab_morphology"),
                ("把不合格样品剔除在外即抽象概念；把多方意见汇总融合即破例特殊例外", "将 con-（汇拢概括 -> concept）与 ex-（剔除在外 -> exception）的方向完全颠倒。", "core:vocab_morphology"),
            ],
            "con-（拢到一起）+ cept = 抽象概括出的“概念（concept）”；ex-（拿出去）+ cept + -ion = 不受通则约束的“例外（exception）”。",
        ),
        _mcq_entry(
            "root_cap_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根易混名词辨析（capacity vs capability vs conception vs exception）",
            "基础设施句 'Upgrading the desalination plant doubled its daily freshwater ____ to eighty thousand cubic metres.' 应选？",
            "capacity",
            [
                ("conception", "conception 指“思想观念、构想或受孕”，后接具体体积上限 eighty thousand cubic metres（八万立方米/日）只能是日产水“产能/容量”。", "synonym_paraphrase"),
                ("exception", "exception 指“例外情况”，翻倍至每日八万立方米显然是海水淡化厂的产水容量而非例外。", "synonym_paraphrase"),
                ("capable", "capable 是形容词“有能力的”，物主代词加形容词定语 its daily freshwater 后必须填单数核心名词。", "core:grammar_pos"),
            ],
            "后文量化上限 to eighty thousand cubic metres 明确指向工厂的日均最大产出量/容量 -> daily freshwater capacity。",
        ),
        _mcq_entry(
            "root_cap_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根近义名词辨析（exception vs concept vs capture）",
            "严谨学术限定句 'Almost all mammals give birth to live young, with the notable ____ of egg-laying species such as the platypus.' 应选？",
            "exception",
            [
                ("conception", "conception 指“观念构想”，鸭嘴兽等产卵单孔目动物是哺乳动物胎生通则之外的“著名例外”，而非观念。", "synonym_paraphrase"),
                ("capacity", "capacity 指“物理容量或承载力”，with the notable capacity of... 无法构成对前半句 Almost all... 的破例补充。", "synonym_paraphrase"),
                ("acceptable", "acceptable 是形容词“可接受的”，定冠词与形容词 the notable 后、介词 of 前必须填单数名词。", "core:grammar_pos"),
            ],
            "with the notable exception of... 是雅思阅读与写作满分句型，意为“但有一个显著的例外是……”。",
        ),
        _gap_entry(
            "root_cap_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（accept -> 形容词）",
            "Drinking-water safety guidelines specify the maximum ____ concentration of lead in municipal tap water. (derive from: accept)",
            "acceptable",
            "形容词 maximum 与名词 concentration 之间需填形容词定语：accept + -able -> acceptable（可接受的、允许范围内的）。",
        ),
        _gap_entry(
            "root_cap_d6",
            "transfer",
            "core:vocab_morphology",
            "语境同根动词产出（捕捉记录 capture）",
            "Thermal infrared sensors mounted on research aircraft ____ subtle heat leaks across thousands of city rooftops. (root: cap)",
            "capture",
            "复数主语 sensors（后置过去分词短语 mounted on... 修饰）缺一般现在时及物谓语动词，表达传感器“捕捉、记录”热量泄漏 -> capture。",
        ),
    ],
    rule_title_zh="词根 cap / cept = 抓取、容纳、接纳（容量上限、技术性能与概念例外矩阵）",
    core_formula="capture 捕捉 | capable -> capability 技术本领 vs capacity 容量/产能上限 | accept -> acceptable | concept/conception 概念 | except -> exception 例外",
    pitfall_summary_zh="配价铁律：be capable of doing sth（切勿写 capable to do！对比 be able to do）；表场馆座位数、电池储电量、工厂日产能一律用 capacity。",
    variants=[
        make_variant(
            "root_cap_v1",
            "写作修改时，哪一处对 capable、capacity、capability 的搭配用法完全地道规范？",
            "The stadium has a seating capacity of 60,000, and its retractable roof is capable of closing in twelve minutes.",
            [
                ("The stadium has a seating capability of 60,000, and its roof is capable to close in twelve minutes.", "两处全错：座位容量上限应用 seating capacity，且 capable 后必须接介词 of + doing（严禁 capable to do）。", "core:vocab_collocation"),
                ("The stadium has a seating exception of 60,000, and its roof is acceptable of closing in twelve minutes.", "exception 表例外，acceptable 表可接受的（不接 of closing 表机器具备某种能力）。", "core:vocab_morphology"),
                ("The stadium has a seating conception of 60,000, and its roof is capture of closing in twelve minutes.", "conception 表抽象观念，capture 是动词或名词“捕获”，语法与词义均不通。", "core:vocab_morphology"),
            ],
            "锁死黄金对子：seating/storage capacity（容量上限）+ be capable of doing sth（有能力做到某事）。",
            example_sentence="New battery packs double storage capacity while remaining light and compact.",
            example_zh="新型电池组在保持轻巧紧凑的同时将储电容量提高了一倍。",
        ),
        make_variant(
            "root_cap_v2",
            "科技阅读句 'Autonomous submersibles have expanded oceanographers' ____ to sample hydrothermal vents beneath Arctic ice.' 应选？",
            "capability",
            [
                ("exception", "exception 意为“例外”，自主潜水器拓展的是海洋学家在北极冰层下采样热液喷口的“科研作业能力”。", "synonym_paraphrase"),
                ("conception", "conception 意为“思想观念”，后接不定式 to sample hydrothermal vents 表完成高难度深海采样的实际本领，不用 conception。", "synonym_paraphrase"),
                ("except", "except 是介词或连词“除……之外”，名词所有格 oceanographers' 后必须填核心名词宾语。", "core:grammar_pos"),
            ],
            "expand sb's capability to do sth 指技术装备拓展了某群体执行高难度任务的“实际能力与本领”。",
            example_sentence="Autonomous submersibles expand researchers' capability to map deep ocean trenches.",
            example_zh="自主潜水器拓展了研究人员测绘深海海沟的能力。",
        ),
        make_variant(
            "root_cap_v3",
            "历史哲学句 'Copernican astronomy fundamentally altered humanity's ____ of Earth's place within the cosmos.' 应选？",
            "conception",
            [
                ("capacity", "capacity 指“容器容量或工厂产能”，哥白尼天文学从根本上改变的是人类对地球宇宙位置的“观念与认知构想”。", "synonym_paraphrase"),
                ("exception", "exception 指“破例个案”，humanity's exception of Earth's place 语义完全不通。", "synonym_paraphrase"),
                ("acceptable", "acceptable 是形容词“可接受的”，名词所有格 humanity's 后、介词 of 前必须填名词。", "core:grammar_pos"),
            ],
            "one's conception of... 指人们对宏观世界或抽象事物的“整体观念、理解与构想”。",
            example_sentence="Modern ecology altered our conception of how forests share nutrients underground.",
            example_zh="现代生态学改变了我们对森林如何在地下共享养分的认知观念。",
        ),
    ],
)

# [33] ced — 行走、推进、让步
_register_root(
    "ced",
    affix_matrix_note_zh=(
        "拉丁词根 ced / ceed / cess（迈步、行走、退让）：注意英语拼写演化的三大分支——"
        "三个双 e 动词：pro-（向前继续走）-> proceed（继续进行，注意名词去一 e 变 procedure 程序步骤！）、"
        "ex-（走出界限之外）-> exceed（超过超出）-> excess（过量的）/ excessive（过度过分的）、"
        "sub-/suc-（紧跟在后接替走上去）-> succeed（成功；接替继任）-> success / successful；"
        "两个 -cede 动词：pre-（走在前面）-> precede（先于……发生）、re-（往后退着走）-> recede（潮水/冰川/记忆退去消退）。"
    ),
    drills=[
        _mcq_entry(
            "root_ced_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "极易拼混前缀对比（pre- + cede vs pro- + ceed vs re- + cede）",
            "同样表示“走”，前缀 pre-（在时间或顺序之先）、pro-（向前继续推进）、re-（向后退回）分别造出 precede、proceed、recede。下列配对完全准确的是？",
            "precede 先于某事发生；proceed 着手继续推进；recede 潮水或冰川向后消退",
            [
                ("precede 沿着既定计划继续施工；proceed 在暴雨来临前率先出现；recede 超出法定噪音上限", "把 pre-（在……之前发生 -> precede）与 pro-（继续向前进行 -> proceed）弄混，超出上限是 exceed。", "core:vocab_morphology"),
                ("precede 冰川逐年向高海拔退缩；proceed 严格遵守实验室挂号手续；recede 顺利接替前任院长职务", "冰川向后退缩是 recede，手续步骤是名词 procedure，接替职务或取得成功是 succeed。", "core:vocab_morphology"),
                ("precede 包装材料严重过量浪费；proceed 创业团队在竞争中大获成功；recede 在正文前先写摘要", "过量多余是 excess / excessive，大获成功是 succeed，在某部分之前出现才是 precede。", "core:vocab_morphology"),
            ],
            "三大高频阅读动词：pre-（在先）-> precede（先于）；pro-（向前）-> proceed（继续进行）；re-（向后）-> recede（退去）。",
        ),
        _mcq_entry(
            "root_ced_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "拼写突变与词义辨析（proceed -> procedure & excess vs excessive）",
            "观察 ced 家族的拼写与词性规则：(1) 动词 proceed 派生名词“程序步骤”时怎么拼？(2) 定语 excess baggage 与 excessive noise 有何细微语感差异？",
            "名词去双 e 拼作 procedure；excess 中性表超出规定额度的余量，excessive 贬义表过度过分的",
            [
                ("名词保留双 e 拼作 proceedure；excess 专指极度恶劣的噪音污染，excessive 专指免费托运行李额度", "proceedure 是雅思听力与写作重灾错拼（正确必须单 e：procedure），且说反了 excess 与 excessive 的感情色彩。", "core:vocab_morphology"),
                ("名词改前缀拼作 precedure；excess 是及物动词表突破世界纪录，excessive 是名词表财政盈余", "pre- 开头不存在 precedure，表“超过”的及物动词是 exceed，excessive 是 -ive 形容词而非名词。", "core:vocab_morphology"),
                ("名词加后缀拼作 procession；excess 表潮水向海岸线以外退去，excessive 表紧跟前任继承王位", "潮水退去是动词 recede，继承王位或紧随其后是动词 succeed (to)。", "core:vocab_morphology"),
            ],
            "必记拼写陷阱：proceed（双 e）-> procedure（单 e）！且 excess 常作中性定量超额（excess water/baggage），excessive 表贬义“过度的、过分的”。",
        ),
        _mcq_entry(
            "root_ced_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（precede vs proceed vs recede vs exceed）",
            "地质灾害句 'Subtle changes in groundwater chemistry often ____ volcanic eruptions by several weeks, offering early warning clues.' 应选？",
            "precede",
            [
                ("proceed", "proceed 是不及物动词“继续进行（常接 with）”，不能直接带名词宾语 volcanic eruptions 表“在火山喷发前数周预先发生”。", "core:grammar_pos"),
                ("recede", "recede 是不及物动词“退去、远去”，不能及物接 volcanic eruptions，也与后半句“提供早期预警线索”矛盾。", "core:grammar_pos"),
                ("excessive", "excessive 是形容词“过度的”，主语 Subtle changes 与宾语 volcanic eruptions 之间缺少带时态的及物谓语动词。", "core:grammar_pos"),
            ],
            "A precedes B by several weeks 意为“A 比 B 提前数周发生（先于火山喷发出现）”，故能充当早期预警信号。",
        ),
        _mcq_entry(
            "root_ced_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词自然地理语境辨析（recede vs exceed vs succeed）",
            "气候观察句 'Aerial surveys taken fifty years apart reveal how rapidly alpine glaciers have begun to ____ uphill.' 应选？",
            "recede",
            [
                ("exceed", "exceed 是及物动词“超过（某个数值或限额）”，后面必须接宾语，不能直接配方向副词 upslope（向山坡高处退缩）。", "core:grammar_pos"),
                ("succeed", "succeed 意为“成功或接替”，高山冰川向山坡上方“消退、退缩”不能用 succeed。", "synonym_paraphrase"),
                ("procedure", "procedure 是可数名词“程序、手续”，不定式符号 begun to 后必须接动词原形。", "core:grammar_pos"),
            ],
            "glaciers / floodwaters recede 为经典自然地理搭配，指冰川融化后冰舌向山坡高处“后退、消退”。",
        ),
        _gap_entry(
            "root_ced_d5",
            "transform",
            "core:grammar_pos",
            "真句拼写与派生转换（proceed -> 名词“程序步骤”）",
            "Laboratory technicians must follow a strict decontamination ____ before entering the sterile chamber. (derive from: proceed)",
            "procedure",
            "不定冠词 a 与定语 strict decontamination 后需填单数名词：注意 proceed 转名词必须把双 ee 还原为单 e -> procedure！",
        ),
        _gap_entry(
            "root_ced_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生词形转换（exceed / excess -> 贬义形容词“过度的”）",
            "Prolonged exposure to ____ artificial lighting at night disrupts migratory songbirds navigating over cities. (derive from: excess)",
            "excessive",
            "介词 to 后修饰名词词组 artificial lighting，表危及候鸟导航的“过度的、过强的”夜间人造光 -> excessive。",
        ),
    ],
    rule_title_zh="词根 ced / ceed / cess = 行走、推进、退让（先后次序、超限过度与拼写变形矩阵）",
    core_formula="precede 先于 <-> proceed 继续进行 (-> procedure 程序!) | recede 消退退去 | exceed 超过 -> excess/excessive 过量/过度 | succeed 成功/接替",
    pitfall_summary_zh="头号拼写地雷：proceed 是双 e，但名词 procedure 只有一个 e！阅读判断常考 A precedes B（A 先发生，B 后发生）的时间先后推理。",
    variants=[
        make_variant(
            "root_ced_v1",
            "阅读判断题原文写 'A brief seismic tremor preceded the landslide'，意味着地震微颤与山体滑坡谁先发生？",
            "地震微颤先发生，山体滑坡紧随其后发生",
            [
                ("山体滑坡先发生，随后才引发了轻微的地震微颤", "搞反了主宾时间顺序：A preceded B（pre- 在前）恒表主语 A 走在宾语 B 之前，即微颤先于滑坡。", "core:vocab_morphology"),
                ("地震微颤使山体滑坡的破坏威力超出了历史最高纪录", "表“超过、超出历史纪录”是前缀 ex- 的动词 exceeded，不是 preceded。", "core:vocab_morphology"),
                ("地震微颤随着暴雨停歇迅速向海岸线以外消退减弱", "表“消退、向后退去”是不及物动词 receded，不能带宾语 the landslide。", "core:vocab_morphology"),
            ],
            "pre- = before：A precedes B 永远等于 A happens before B（A 先于 B 发生）。",
            example_sentence="Intensive public consultation must precede any motorway construction.",
            example_zh="任何高速公路建设之前都必须先开展深入的公众意见征询。",
        ),
        make_variant(
            "root_ced_v2",
            "航空货运句 'Passengers whose cabin bags ____ ten kilograms must check those items into the aircraft hold.' 应选？",
            "exceed",
            [
                ("proceed", "proceed 是不及物动词“继续前进”，不能直接接重量宾语 ten kilograms 表随身行李超重。", "core:grammar_pos"),
                ("recede", "recede 是不及物动词“退去”，与随身行李重量超过十公斤须办托运毫无关联。", "core:grammar_pos"),
                ("excessive", "excessive 是形容词“过度的”，定语从句 whose cabin bags ____ ten kilograms 缺少及物谓语动词。", "core:grammar_pos"),
            ],
            "exceed + 数值/限额（exceed ten kilograms）意为“超过十公斤限重”（注意勿画蛇添足写 *exceed than）。",
            example_sentence="Fine particulate levels in the tunnel must never exceed safety limits.",
            example_zh="隧道内的细颗粒物浓度绝不能超过安全限值。",
        ),
        make_variant(
            "root_ced_v3",
            "手术规范句 'Once the patient's blood pressure stabilised, the surgical team decided to ____ with the valve repair.' 应选？",
            "proceed",
            [
                ("precede", "precede 是及物动词“在……之前发生”，不与介词 with 搭配表“继续开展某项手术操作”。", "core:vocab_collocation"),
                ("procedure", "procedure 是名词“手术或程序”，decided to 后必须接动词原形而非名词。", "core:grammar_pos"),
                ("recede", "recede 指“退缩、消退”，血压稳定后外科团队决定“着手继续进行”瓣膜修复手术，方向向前而非后退。", "synonym_paraphrase"),
            ],
            "proceed with sth 为固定搭配，指条件具备后“继续推进、着手进行某项工作”。",
            example_sentence="Once safety checks finished, engineers decided to proceed with tunnel boring.",
            example_zh="安全检查一结束，工程师们便决定继续推进隧道掘进作业。",
        ),
    ],
)

# [34] clud — 关闭、圈入、排除
_register_root(
    "clud",
    affix_matrix_note_zh=(
        "拉丁词根 clud / clus（关门、插上门闩圈定边界）：in-（关进圈子里面）-> include（包含列入）-> inclusion（纳入/社会包容）"
        "-> inclusive（包容广泛的；含首尾两端的）；ex-（关在门外不让进）-> exclude（排除在外）-> exclusion -> exclusive（排他独享的/专用的）；"
        "con-（把整场讨论彻底关门收尾）-> conclude（结束；推断得出结论）-> conclusion；"
        "pre-（提前把门关死封住）-> preclude（从根本上妨碍、杜绝某种可能性发生）。"
    ),
    drills=[
        _mcq_entry(
            "root_clud_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "提前关门前缀推导（pre- + clud -> preclude vs exclude）",
            "同样含词根 clud（关门排除），高阶学术动词 preclude（如 'Bad weather precluded any rescue attempt'）比普通 exclude 多出哪层前缀含义？",
            "pre- 表“提前关死大门”，指客观条件预先阻碍、彻底使某事无法发生",
            [
                ("pre- 表“在结尾总结陈词”，指研究人员根据三组对照实验最终得出科学结论", "在讨论末尾收束得出结论对应前缀 con- + clud -> conclude / conclusion。", "core:vocab_morphology"),
                ("pre- 表“敞开大门全部接纳”，指学费报价单里已把住宿费和教材费统统包含在内", "把项目关进圈内包含进来对应前缀 in- + clud -> include / inclusive。", "core:vocab_morphology"),
                ("pre- 表“会员高价独享”，指某项专利授权仅归一家跨国制药企业独家专用", "排他独享的、独家专用的对应形容词 exclusive（ex- + clus + -ive）。", "core:vocab_morphology"),
            ],
            "exclude 多指人为从名单或样本中“剔除某项”；preclude（pre- 预先封门）则指某因素“从源头阻碍、使……变得绝无可能”。",
        ),
        _mcq_entry(
            "root_clud_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同根反义形容词辨析（inclusive vs exclusive）",
            "在听力报名与阅读政策文本中，'from 4 May to 9 May inclusive' 与 'exclusive broadcasting rights' 中的两个 -ive 形容词分别指？",
            "inclusive 表首尾两天均包含在内；exclusive 表排除他人的独家专享权",
            [
                ("inclusive 表把首尾两天剔除在统计之外；exclusive 表向所有公众免费开放共享", "把 in-（圈入在内、广为吸纳 -> inclusive）与 ex-（把外人关在门外 -> exclusive）完全颠倒。", "core:vocab_morphology"),
                ("inclusive 表在实验结束前仓促下定论；exclusive 表因资金短缺被迫放弃实地考察", "下结论对应 conclude / conclusion，迫使某事无法开展对应动词 preclude。", "core:vocab_morphology"),
                ("inclusive 表弱势群体遭受社会排斥孤立；exclusive 表残障学生融入普通主流课堂", "遭受社会排斥是名词 social exclusion，融入包容主流课堂正是 social inclusion / inclusive education！", "core:vocab_morphology"),
            ],
            "听力日期陷阱必背：inclusive 放在起止日期/页码后表“含首尾当天（4日至9日共6天）”；exclusive 表“独家的、排他的（或不含某费用的 exclusive of）”。",
        ),
        _mcq_entry(
            "root_clud_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根高阶动词精准辨析（preclude vs include vs conclude）",
            "医学科研句 'Accepting part-time clinical duties does not ____ doctors from pursuing doctoral research simultaneously.' 应选？",
            "preclude",
            [
                ("include", "include 意为“包含”，不与介词结构 sb from doing sth 搭配（include sb from doing 语法错误）。", "core:vocab_collocation"),
                ("conclude", "conclude 意为“推断或结束”，同样不能构成 conclude sb from doing sth 的阻碍配价句式。", "core:vocab_collocation"),
                ("inclusive", "inclusive 是形容词“包容的”，助动词 does not 后必须接及物动词原形充当谓语。", "core:grammar_pos"),
            ],
            "preclude sb from doing sth 为正式学术高频句式，意为“阻止/妨碍某人同时做某事；使某人无法做某事”。",
        ),
        _mcq_entry(
            "root_clud_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根形容词辨析（exclusive vs inclusive vs conclusion）",
            "城市设计句 'Truly ____ playgrounds install wheelchair ramps and tactile sensory panels so children of all abilities can play together.' 应选？",
            "inclusive",
            [
                ("exclusive", "exclusive 意为“排他的、高级会所独享的”，与后半句 so children of all abilities can play together（让不同能力状况的孩子都能一起玩耍）语义截然相反。", "synonym_paraphrase"),
                ("exclusion", "exclusion 是抽象名词“排斥、排除在外”，副词 Truly 后修饰名词 playgrounds 需要形容词，且词义相反。", "core:grammar_pos"),
                ("conclude", "conclude 是动词“结束、得出结论”，不能受副词 Truly 修饰作名词 playgrounds 的前置定语。", "core:grammar_pos"),
            ],
            "为轮椅与视障儿童配置无障碍设施、接纳所有孩子共同参与的设计即“包容性设计” -> Truly inclusive playgrounds。",
        ),
        _gap_entry(
            "root_clud_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（exclude -> 名词）",
            "Deliberate ____ of negative trial results distorts meta-analyses in pharmaceutical research. (derive from: exclude)",
            "exclusion",
            "形容词 Deliberate 后、介词 of 前需填抽象名词充当句子主语：exclude（d 变 s）+ -ion -> exclusion（排除、剔除）。",
        ),
        _gap_entry(
            "root_clud_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生词形转换（conclude -> 名词）",
            "Given the small sample size, it would be premature to draw any definitive ____ about long-term efficacy. (derive from: conclude)",
            "conclusion",
            "draw a definitive conclusion (about...) 为学术写作经典收束搭配，d 变 s 加 -ion -> conclusion（结论）。",
        ),
    ],
    rule_title_zh="词根 clud / clus = 关闭、圈入、排除（包容排他、收尾定论与预先杜绝矩阵）",
    core_formula="include -> inclusion/inclusive 包含/包容的 <-> exclude -> exclusion/exclusive 排除/独享的 | conclude -> conclusion 结论 | preclude 预先妨碍杜绝",
    pitfall_summary_zh="变形铁律：所有 -clude 动词转名词/形容词时 d 一律变 s（inclusion / exclusion / exclusive / conclusion）；注意 mutually exclusive（互斥的）。",
    variants=[
        make_variant(
            "root_clud_v1",
            "学术议论文中常出现短语 'economic growth and environmental stewardship are not mutually exclusive'，其中 mutually exclusive 意为？",
            "彼此排斥、非此即彼，一方成立就会把另一方关在门外",
            [
                ("彼此完全等同、首尾全部包含在同一统计区间内", "首尾包含在内或兼容并包对应 inclusive，而非带 ex-（向外排斥）的 exclusive。", "core:vocab_morphology"),
                ("经过漫长辩论后已经盖棺定论、无需继续做实验检验", "盖棺定论对应 conclude / conclusive，不含双方互相排斥义。", "core:vocab_morphology"),
                ("提前封死所有备选通道、从源头阻止任何技术革新", "提前封死阻止发生对应及物动词 preclude，不是形容词词组 mutually exclusive。", "core:vocab_morphology"),
            ],
            "mutually（相互地）+ exclusive（把对方关在门外排斥的）= 相互排斥的、非此即彼不可兼得的。",
            example_sentence="Economic vitality and wetland protection are not mutually exclusive goals.",
            example_zh="经济活力与湿地保护并不是彼此排斥的目标。",
        ),
        make_variant(
            "root_clud_v2",
            "考古年代学句 'Extreme soil temperatures often ____ reliable DNA extraction from cremated Bronze Age bones.' 应选？",
            "preclude",
            [
                ("include", "高温污染不可能“包含（include）”从火化古骨中可靠提取 DNA，逻辑刚好相反——高温使提取无法实现。", "synonym_paraphrase"),
                ("conclude", "conclude 意为“推断结论或结束会议”，不能以 High temperatures 作主语宾接 DNA extraction 表阻碍。", "synonym_paraphrase"),
                ("exclusive", "exclusive 是形容词“独有的”，主语 High temperatures 与名词宾语 DNA extraction 之间缺少及物谓语动词。", "core:grammar_pos"),
            ],
            "高温污染从物理源头封死了提取可靠古 DNA 的可能性 -> High temperatures preclude reliable DNA extraction。",
            example_sentence="Severe soil acidity can preclude reliable pollen preservation at ancient sites.",
            example_zh="严重的土壤酸性可能会使古遗址无法可靠保存花粉样本。",
        ),
        make_variant(
            "root_clud_v3",
            "听力票务句 'The conference registration fee is £180, ____ of buffet lunches and digital proceedings.' 表达“已包含自助午餐与电子论文集”应选？",
            "inclusive",
            [
                ("inclusion", "inclusion 是名词，逗号后作后置形容词补足说明 £180 费用构成且直接搭配介词 of，须用形容词 inclusive of / exclusive of。", "core:grammar_pos"),
                ("conclude", "conclude 是动词原形，不能构成 ____ of buffet lunches 的后置介词修饰结构。", "core:grammar_pos"),
                ("preclude", "preclude 是及物动词“妨碍”，语法结构与“注册费已含午餐”的句意均不符。", "core:grammar_pos"),
            ],
            "inclusive of sth 为英式商务与听力票务高频结构，意为“（报价中）已包含……在内”（反义为 exclusive of 不含……）。",
            example_sentence="The hostel rate is thirty pounds per night, inclusive of breakfast.",
            example_zh="青年旅舍房价为每晚三十英镑，包含早餐在内。",
        ),
    ],
)

# [35] cur — 奔跑、流通、发生
_register_root(
    "cur",
    affix_matrix_note_zh=(
        "拉丁词根 cur / curr（奔跑、流逝、跑来碰头）：正在流淌的江水/电流/当下时段 -> current（水流/电流；当前的）"
        "-> currency（在市场上流通的通货=货币）；学生需要跑完全程的学业跑道 -> curriculum（学校全部课程体系）；"
        "三大事件发生/招致动词（注意重读闭音节过去式与名词须双写 rr！）——ob-/oc-（迎面跑来撞上）-> occur（发生/浮现）-> occurrence（发生/事件），"
        "re-（再跑回来发生一次）-> recur（复发/重现），in-（自己跑进去撞上麻烦或账单）-> incur（招致损失/产生债务费用）。"
    ),
    drills=[
        _mcq_entry(
            "root_cur_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "三大 -cur 前缀事件方向推导（occur vs recur vs incur）",
            "词根 cur 表“奔跑”，对比前缀 oc-（迎面出现）、re-（再次返回）、in-（跑进损失圈内），occur、recur、incur 三词的精准语法与语义分工是？",
            "occur 与 recur 均为不及物动词，表发生或复发且绝无被动；incur 为及物动词，专表招致罚款或亏损",
            [
                ("occur 与 recur 常用于被动语态 was occurred；incur 是不及物动词表流通货币升值", "语法红线：occur 与 recur 属于纯不及物动词，严禁使用被动语态 *be occurred；流通货币是名词 currency。", "core:grammar_pos"),
                ("occur 表学校开设选修课程；recur 表大洋暖流向北流动；incur 表当前现行的环保法规", "全部课程体系是 curriculum，洋流与当前的均是 current，三者都不是 -cur 结尾动词。", "core:vocab_morphology"),
                ("occur 表主动承担高额违约金；recur 表首次偶然出现罕见日食；incur 表季节性流感的周期重现", "承担招致违约金是及物动词 incur penalties，周期性再次出现才是 recur（re- 再次）。", "core:vocab_morphology"),
            ],
            "写作语法铁律：occur / recur 不及物（禁被动！）；incur 及物，专接负面代价宾语（incur heavy costs / debts / wrath）。",
        ),
        _mcq_entry(
            "root_cur_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "赛马跑道词源与双写拼写规律（curriculum & occurrence）",
            "拉丁语 curriculum 原指“赛马战车跑完的一整圈赛道”，引申为学校课程体系；同时观察 occur 转名词 occurrence 的拼写，下列哪项完全正确？",
            "curriculum 指学校或专业的整套课程设置；occurrence 必须双写 rr 且词尾为 -ence",
            [
                ("curriculum 仅指某一天下午的一节四十五分钟自习课；occurence 只需保留单 r 接 -ence", "单节课叫 a lesson / class，curriculum 指整个培养方案的“全部课程体系”；且单 r 的 *occurence 是高频拼写错误！", "core:vocab_morphology"),
                ("curriculum 指外汇市场自由兑换的流通纸币；occurrance 双写 rr 但词尾拼成 -ance", "流通货币是 currency；且 occurrence 词尾必须是 -ence 而非 *-ance。", "core:vocab_morphology"),
                ("curriculum 指沿海海底湍急的冷水洋流；ocurrence 首尾均不双写任何辅音字母", "海底洋流是名词 ocean current，*ocurrence 漏了 oc- 与双 rr 两处辅音。", "core:vocab_morphology"),
            ],
            "拼写双地雷：oc + curr + ence -> occurrence（双 c 双 r 加 -ence）；学校全套课程体系 -> curriculum。",
        ),
        _mcq_entry(
            "root_cur_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（incur vs occur vs recur）",
            "合同财务句 'Contractors who miss the October handover date will ____ daily late-completion penalties.' 应填入哪个同根词？",
            "incur",
            [
                ("occur", "occur 是不及物动词“发生”，后面绝对不能直接带名词宾语 daily late-completion penalties（逾期罚金）。", "core:grammar_pos"),
                ("recur", "recur 同样是不及物动词“再次发生、复发”，无法以违约承包商为主语及物接“招致罚金”宾语。", "core:grammar_pos"),
                ("currency", "currency 是名词“货币”，助动词 will 后必须接动词原形充当句子谓语。", "core:grammar_pos"),
            ],
            "incur penalties / fines / expenses / debts 为正式商务与学术黄金词伙，意为“招致、蒙受（罚款/费用/损失）”。",
        ),
        _mcq_entry(
            "root_cur_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词周期复发辨析（recur vs incur vs current）",
            "医学随访句 'Without adequate wetland drainage, seasonal malaria outbreaks are likely to ____ every monsoon autumn.' 应选？",
            "recur",
            [
                ("incur", "incur 是及物动词“招致（损失/费用）”，主语 outbreaks（疫情暴发）后接时间状语 every monsoon autumn，表达周期性“重现、复发”须用不及物动词 recur。", "synonym_paraphrase"),
                ("curriculum", "curriculum 是名词“课程体系”，be likely to 后必须接动词原形，且与疟疾周期复发毫无关系。", "core:grammar_pos"),
                ("occurrence", "occurrence 是名词“发生、事件”，不能直接跟在不定式符号 to 后作动词使用。", "core:grammar_pos"),
            ],
            "句末 every monsoon autumn（每个雨季秋季）提示疫情周而复始“再次发生、复发” -> likely to recur。",
        ),
        _gap_entry(
            "root_cur_d5",
            "transform",
            "core:grammar_pos",
            "真句双写拼写派生填空（occur -> 名词）",
            "Prolonged summer heatwaves, once an unusual ____ in northern Scotland, have grown markedly more frequent. (derive from: occur)",
            "occurrence",
            "不定冠词加形容词 an unusual 后需填单数可数名词“事件、发生的事”：occur 双写 r 加 -ence -> occurrence。",
        ),
        _gap_entry(
            "root_cur_d6",
            "transfer",
            "core:vocab_morphology",
            "教育学术语境同根名词产出（课程体系 curriculum）",
            "Integrating data literacy across the secondary-school ____ prepares teenagers to evaluate online claims critically. (root: cur)",
            "curriculum",
            "secondary-school curriculum 指中学阶段的“整体课程体系”。",
        ),
    ],
    rule_title_zh="词根 cur / curr = 奔跑、流通、发生（当下水流、通货课程与发生招致矩阵）",
    core_formula="current 当前的/水流/电流 -> currency 流通货币 | curriculum 课程体系 | occur -> occurrence 发生(禁被动!) | recur 复发 | incur 招致损失",
    pitfall_summary_zh="牢记两大红线：(1) occur 与 recur 严禁写被动语态；(2) occur 变过去式 occurred 与名词 occurrence 必须双写 rr，且名词词尾是 -ence。",
    variants=[
        make_variant(
            "root_cur_v1",
            "审校学术论文草稿时，下列哪一句对 occur、recur、incur 的语法与配价完全正确？",
            "Firms that delay safety upgrades often incur heavy fines whenever equipment failures recur.",
            [
                ("Equipment failures were occurred twice last winter, and heavy fines were recurred in March.", "致命语法错误：occur 与 recur 都是纯不及物动词，英语中绝不存在 *were occurred 或 *were recurred 被动式！", "core:grammar_pos"),
                ("Minor tremors frequently incur along fault lines, whereas late borrowers occur bank interest.", "把及物动词 incur（招致利息费用）与不及物动词 occur（地震沿断层带发生）彻底用反。", "core:vocab_collocation"),
                ("Sudden voltage drops were an unusual ocurrance across the national currancy network.", "连错两处拼写：应为双 c 双 r 的 occurrence，以及流通货币 currency。", "core:vocab_morphology"),
            ],
            "incur 及物接 heavy fines（招致重罚），recur 不及物用主动语态表故障重现，语法与语义双双精准。",
            example_sentence="Delaying routine maintenance may incur far higher repair costs later.",
            example_zh="推迟日常维护日后可能会招致高得多的维修成本。",
        ),
        make_variant(
            "root_cur_v2",
            "国际贸易句 'Exporters prefer invoicing in a stable ____ so exchange-rate swings do not erode narrow profit margins.' 应选？",
            "currency",
            [
                ("curriculum", "curriculum 指学校“全部课程”，后文 exchange-rate swings（汇率波动）明确指向结账使用的稳定“货币、通货”。", "synonym_paraphrase"),
                ("occurrence", "occurrence 指“发生的事件”，invoicing in a stable occurrence（用稳定的事件开具发票）完全讲不通。", "synonym_paraphrase"),
                ("current", "current 作名词指“水流、气流、电流或思潮”，法定流通货币必须用派生名词 currency。", "synonym_paraphrase"),
            ],
            "a stable currency 意为汇率不易剧烈贬值的“稳定流通货币”，呼应后半句 exchange-rate swings。",
            example_sentence="A stable national currency helps attract long-term industrial investment.",
            example_zh="稳定的国家货币有助于吸引长期工业投资。",
        ),
        make_variant(
            "root_cur_v3",
            "海洋气象句 'A cold deep-water ____ carries vital dissolved nutrients northwards along the western coast of South America.' 应选？",
            "current",
            [
                ("currency", "currency 指金融市场流通的“货币”，在大洋中向北输送营养盐的只能是“寒流、洋流（ocean current）”。", "synonym_paraphrase"),
                ("curriculum", "curriculum 指教育“课程体系”，与海洋营养盐输运毫无关系。", "synonym_paraphrase"),
                ("recur", "recur 是不及物动词“再次发生”，冠词加定语 A cold ocean 后必须填单数核心名词主语。", "core:grammar_pos"),
            ],
            "ocean current 指海洋中的“洋流、海流”（同根一词多义：形容词“当前的”，名词“水流/气流/电流”）。",
            example_sentence="A cold ocean current carries rich nutrients along the western coastline.",
            example_zh="一股海洋寒流沿着西海岸输送丰富的营养物质。",
        ),
    ],
)

# [36] fac — 制作、做、促成
_register_root(
    "fac",
    affix_matrix_note_zh=(
        "拉丁词根 fac / fact / fect（动手做、制造、起作用）：直接制造场所与要素——factory（工厂）、factor（促成结果的因素）、"
        "manu-（手）+ fact + -ure -> manufacture（批量制造）、art + fact -> artifact/artefact（手工文物）；"
        "让事情做起来轻松顺手 -> facility（便利设施/场所）-> facilitate（促进、使便利顺畅，注意主语常为物/政策而非人！）；"
        "元音音变 fect 三剑客——ad-/af-（作用到某物上）-> affect（v. 影响波及）、ex-/ef-（做出来的最终结果）-> effect（n. 效果影响）-> effective（有效的）、"
        "de-（没做好留下的残缺）-> defect（n. 缺陷瑕疵）。"
    ),
    drills=[
        _mcq_entry(
            "root_fac_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "元音音变三兄弟拆解（affect vs effect vs defect）",
            "词根 fact 在前缀后元音弱化为 fect：af-（把作用施加过去）、ef-（做出来呈现出的结果）、de-（做得不完整有残缺）。据此判断 affect、effect、defect 在常规学术写作中的词性与分工？",
            "affect 常作及物动词“影响”；effect 常作名词“效果、影响”；defect 作名词“结构缺陷、瑕疵”",
            [
                ("affect 常作可数名词“显著成效”；effect 常作不及物动词“彻底坏掉”；defect 作形容词“完美无瑕”", "把最核心的名动分工（affect 动词 vs effect 名词）说反，且 de- + fect 是残缺瑕疵而非完美无瑕。", "core:vocab_morphology"),
                ("affect 表手工打磨青铜文物；effect 表扩建室内体育场馆；defect 表用自动化流水线大批量制造", "手工文物是 artifact/artefact，体育场所设施是 facility，大批量生产制造是 manufacture。", "core:vocab_morphology"),
                ("affect 表使跨区贸易变得便利；effect 表决定幼苗存活的关键要素；defect 表有立竿见影成效的", "使过程便利顺畅是动词 facilitate，关键因素是 factor，有成效的是形容词 effective。", "core:vocab_morphology"),
            ],
            "黄金铁律：affect = 动词“影响（A affects B）”；effect = 名词“影响效果（have a profound effect on B）”；defect = 名词“缺陷故障”。",
        ),
        _mcq_entry(
            "root_fac_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "高频学术动词配价推导（facilitate vs facility）",
            "同源词素 fac（使好做、顺手）派生出名词 facility（设施场所）与及物动词 facilitate（促进、使便利）。在严谨英语写作中，facilitate 的宾语配价有何铁律？",
            "宾语只接过程、交流或贸易等事态名词，严禁接 sb to do 结构",
            [
                ("后面专门接指人宾语加不定式 to do，例如直接驱动乘客登船或学生学习", "中国考生头号中式英语陷阱！facilitate 只能接事态/活动名词（如 facilitate boarding / facilitate language learning），严禁接 sb to do。", "core:vocab_collocation"),
                ("只能用作不及物动词，后面必须先加介词 with 才能接机器设备或体育场馆名称", "facilitate 是直接及物动词，无需加介词 with，且其宾语是抽象进程而非建一座体育馆。", "core:grammar_pos"),
                ("专门用来指代质检员在出厂批次中查出的微小金属裂纹或设计缺陷", "微小裂纹或产品结构缺陷是同根名词 defect，与使进程顺畅便利的 facilitate 完全无关。", "core:vocab_morphology"),
            ],
            "高分写作防错：用 Digital archives facilitate historical research（宾接活动/过程名词），绝不写 *facilitate researchers to study！",
        ),
        _mcq_entry(
            "root_fac_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名动双雄语境辨析（affect vs effect vs defect vs factor）",
            "海洋气候句 'Shifts in North Atlantic salinity directly ____ winter storm tracks across the British Isles.' 应填入哪个同根词？",
            "affect",
            [
                ("effect", "此处主语为复数名词 Shifts，副词 directly 后缺及物谓语动词“影响”；effect 在常规用法中是名词（若作罕见正式动词则意为“实现/促成某项变革 effect a change”，不能接 storm tracks 表影响风暴路径）。", "core:grammar_pos"),
                ("defect", "defect 多作名词“缺陷”（或作不及物动词“叛逃”），既不能及物接冬季风暴路径，语义也完全不符。", "synonym_paraphrase"),
                ("effective", "effective 是形容词“有效的”，副词 directly 与名词宾语 winter storm tracks 之间缺少谓语动词。", "core:grammar_pos"),
            ],
            "主语 Shifts 与宾语 winter storm tracks 之间需填及物谓语动词“影响、波及” -> directly affect。",
        ),
        _mcq_entry(
            "root_fac_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精准辨析（defect vs factor vs facility vs effect）",
            "航空质检句 'Ultrasonic scans detected a microscopic welding ____ inside the turbine blade before the engine left the plant.' 应选？",
            "defect",
            [
                ("facility", "facility 指“大型场所或便利设施（如运动场馆、研究中心）”，涡轮叶片焊缝内部不可能藏着一座微型设施。", "synonym_paraphrase"),
                ("effect", "effect 指“效果或影响”，超声波探伤在出厂前揪出的是焊缝内部的“微小焊接瑕疵/缺陷”而非焊接效果。", "synonym_paraphrase"),
                ("facilitate", "facilitate 是及物动词“促进、使便利”，冠词加定语 a microscopic welding 后必须填单数可数名词。", "core:grammar_pos"),
            ],
            "a microscopic welding defect 指超声波无损探伤检出的“微小焊接缺陷/瑕疵”。",
        ),
        _gap_entry(
            "root_fac_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（facility -> 动词“促进、使顺畅”）",
            "Standardised shipping containers ____ rapid cargo transfer between ocean vessels, freight trains, and lorries. (derive from: facility)",
            "facilitate",
            "复数主语 containers 搭配名词宾语 rapid cargo transfer（货物快速转运），填一般现在时及物动词 facilitate（使便利、促进）。",
        ),
        _gap_entry(
            "root_fac_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生词形转换（effect -> 形容词“行之有效的”）",
            "Combining congestion pricing with frequent electric buses proved highly ____ in cutting city-centre particulate pollution. (derive from: effect)",
            "effective",
            "系动词 proved 后受程度副词 highly 修饰，需将名词 effect 转为形容词表语 effective（行之有效的）。",
        ),
    ],
    rule_title_zh="词根 fac / fact / fect = 制作、做、促成（影响效果、便利促进与缺陷文物矩阵）",
    core_formula="factor 因素 | manufacture 制造 | facility 设施 -> facilitate 促进(接过程!) | affect(v.影响) vs effect(n.效果)->effective | defect 缺陷",
    pitfall_summary_zh="写作必查两处：(1) affect 作动词 vs have an effect on 作名词结构；(2) facilitate 后面只能接过程/活动名词（如 facilitate communication），严禁写 facilitate sb to do！",
    variants=[
        make_variant(
            "root_fac_v1",
            "下列四个句子中，哪一句对 affect、effect、facilitate 的语法使用完全地道无误？",
            "Shared cycle lanes facilitate daily commuting and have a lasting positive effect on air quality.",
            [
                ("Shared cycle lanes facilitate commuters to ride safely and effect urban air quality positively.", "连踩两大雷：facilitate 严禁接 sb to do；且表“影响空气质量”的及物动词应拼作 affect 而非 effect。", "core:vocab_collocation"),
                ("Noise levels in open-plan offices had a noticeable affect on how accurately staff proofread reports.", "不定冠词与形容词 a noticeable 后、介词 on 前必须用名词 effect（have an effect on），affect 一般不作普通名词“影响”。", "core:grammar_pos"),
                ("High humidity was severely effective the wooden soundboard inside the antique piano.", "effective 是形容词“有效的”，不能在助动词 was 后加宾语充当及物动词（应为 affected）。", "core:grammar_pos"),
            ],
            "facilitate + 动名词/活动名词（daily commuting），搭配 have a ... effect on（产生……影响），完全符合学术英语规范。",
            example_sentence="Clear signposting at interchange stations facilitates smoother passenger transfers.",
            example_zh="换乘站清晰的导向标识有助于乘客更顺畅地换乘。",
        ),
        make_variant(
            "root_fac_v2",
            "医学冷链句 'The university opened a specialised cold-storage ____ to preserve fragile Arctic ice cores at minus fifty degrees.' 应选？",
            "facility",
            [
                ("defect", "defect 指“缺陷、毛病”，大学专门启用零下50度保存北极冰芯的显然是“冷库设施/专门场所”而非缺陷。", "synonym_paraphrase"),
                ("factory", "factory 指工业生产的“制造工厂”，大学专门启用零下50度保存北极冰芯的是科研冷藏设施而非商业制造厂。", "synonym_paraphrase"),
                ("manufacture", "manufacture 指“批量工业制造”，不能在冠词 a 与定语 specialised cold-storage 后指代科研冷库场馆。", "synonym_paraphrase"),
            ],
            "a specialised cold-storage facility 指配备专门温控设备的“专用冷藏设施/实验场馆”。",
            example_sentence="The campus opened a new recycling facility for laboratory plastics.",
            example_zh="校区启用了一处专门回收实验室塑料的新设施。",
        ),
        make_variant(
            "root_fac_v3",
            "农业生态句 'Winter frost duration remains the single most decisive ____ governing where olive groves can thrive.' 应选？",
            "factor",
            [
                ("factory", "factory 指“制造工厂”，冬季霜冻持续时长是决定橄榄林分布的“最关键自然因素（decisive factor）”，切勿看走眼选成工厂！", "synonym_paraphrase"),
                ("defect", "defect 指“产品瑕疵或生理缺陷”，与 governing where olive groves can thrive 的生态决定要素不搭。", "synonym_paraphrase"),
                ("effective", "effective 是形容词“有效的”，最高级形容词词组 the single most decisive 后缺少核心单数名词表语。", "core:grammar_pos"),
            ],
            "decisive / key / limiting factor 为学术写作高频词伙，指决定事物成败或分布边界的“决定性因素”。",
            example_sentence="Reliable spring rainfall remains a decisive factor in highland barley yields.",
            example_zh="稳定的春季降雨仍是决定高地大麦产量的关键因素。",
        ),
    ],
)

# [37] fin — 边界、终点、限定
_register_root(
    "fin",
    affix_matrix_note_zh=(
        "拉丁词根 fin（划定边界、终点、结清了结）：时间走到终点 -> final / finish；在债务终点结清款项 -> finance（金融财政）；"
        "有明确数量或空间边界的 -> finite（有限的、会耗尽的）<-> infinite（无限无穷的）；"
        "de-（把概念的四周边界彻底划清）-> define（下定义/界定）-> definition（定义/清晰度）& definite（明确肯定的，注意别与 finite 混！）；"
        "con-（关在四面边界之内不许越界）-> confine（把范围/篇幅限制在……内，常配 confine A to B）；"
        "re-（反复去除杂质直达纯粹终点）-> refine（提炼石油/精炼改进理论方法）。"
    ),
    drills=[
        _mcq_entry(
            "root_fin_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "边界词根高频易混对辨析（finite vs definite & confine vs refine）",
            "同含词根 fin（边界、终点），许多学习者混淆 finite resources 与 a definite date，以及 confine 与 refine。哪组拆解完全准确？",
            "finite 指总量有限终会枯竭的；definite 指边界划清确凿无疑的；confine 表限制范围，refine 表提炼完善",
            [
                ("finite 指时间已经最终敲定；definite 指储量极其稀少有限；confine 表提纯原油，refine 表把囚犯关押在牢房", "两组全反：总量有限可耗尽是 finite（反义 infinite），敲定明确无误才是 de- 划清边界的 definite；限制关押是 confine，提纯完善是 refine。", "core:vocab_morphology"),
                ("finite 指金融银行业务；definite 指给学术术语下定义的过程；confine 表正式结束比赛，refine 表无穷无尽的宇宙", "金融财政是名词 finance，下定义过程是名词 definition，结束是 finish，无穷无尽是 infinite。", "core:vocab_morphology"),
                ("finite 指模糊不清的图像；definite 指毫无边界约束的自由状态；confine 表跨国筹集资金，refine 表公布最终裁决", "图像清晰度是 definition（如 high definition），最终裁决用形容词 final decision。", "core:vocab_morphology"),
            ],
            "死死钉住对比：finite <-> infinite（有限的 vs 无限的，谈资源总量）；definite <-> indefinite（明确确定的 vs 不确定的，谈日期/答复）。",
        ),
        _mcq_entry(
            "root_fin_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "前缀空间边界推导（con- + fin -> confine A to B）",
            "前缀 con- 表“全部圈拢在界线内”，结合词根 fin（边界），学术写作句 'We confine our analysis to coastal cities' 与 'be confined to a wheelchair' 的核心结构与词义是？",
            "接介词 to 构成 confine A to B，把范围严格限制在边界内",
            [
                ("接不定式符号 to do，意为精益求精地改进沿海城市的排污管网算法", "精益求精地改进算法或提纯物质是 re- + fin -> refine an algorithm，且 confine to 中的 to 是介词而非不定式。", "core:vocab_collocation"),
                ("接介词 from，意为给沿海城市的地理边界下一个放之四海皆准的教科书定义", "下定义、界定概念是 de- + fin -> define，且 confine 不与 from 搭配表限制在某范围内。", "core:vocab_morphology"),
                ("接名词宾语，意为为沿海基础设施项目提供长期低息的国际财政金融贷款", "提供资金或管理财政金融对应动词/名词 finance，而非限制边界的 confine。", "core:vocab_morphology"),
            ],
            "confine A to B（或被动 be confined to B，注意 to 是介词！）是高分学术范围界定句式，意为“仅限于……范围之内”。",
        ),
        _mcq_entry(
            "root_fin_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根形容词黄金辨析（finite vs definite vs infinite vs final）",
            "可持续发展句 'Fresh groundwater in arid basins is a ____ resource that cannot sustain unrestricted agricultural pumping forever.' 应选？",
            "finite",
            [
                ("definite", "definite 意为“明确的、肯定的（如 a definite answer）”，后半句 that cannot sustain... forever（无法永远支撑无节制抽取）强调干旱盆地地下水储量“总量有限、终会耗竭”，必须用 finite！", "synonym_paraphrase"),
                ("infinite", "infinite 意为“无穷无尽的”，与后文“无法永久支撑无节制抽水”的枯竭警告完全矛盾。", "synonym_paraphrase"),
                ("finance", "finance 是名词或动词“金融、资助”，不能作形容词表示不可持续开采的有限自然资源。", "core:grammar_pos"),
            ],
            "a finite resource 为环保与能源话题头号核心词伙，指地球上储量“有限的、非无穷尽的资源”。",
        ),
        _mcq_entry(
            "root_fin_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（refine vs confine vs define）",
            "科研方法句 'Using ten years of fresh buoy data, oceanographers were able to ____ their tsunami-warning model and halve false alarms.' 应选？",
            "refine",
            [
                ("confine", "confine 意为“把……局限于狭窄范围（常配 to）”，利用十年新浮标数据并将误报率减半，显然是“精细改进、优化完善”海啸预警模型而非限制模型。", "synonym_paraphrase"),
                ("finite", "finite 是形容词“有限的”，were able to 后必须接及物动词原形。", "core:grammar_pos"),
                ("definition", "definition 是名词“定义或清晰度”，不能跟在不定式符号 to 后充当谓语补足动词。", "core:grammar_pos"),
            ],
            "refine a model / theory / technique 指在原有基础上利用新数据“优化改进、使更加精准完善”（原义为提纯精炼）。",
        ),
        _gap_entry(
            "root_fin_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（define -> 名词）",
            "Legal scholars still debate the precise ____ of autonomous decision-making in self-driving vehicles. (derive from: define)",
            "definition",
            "定冠词加形容词 the precise 后、介词 of 前锁定单数名词：define 去 e 加 -ition -> definition（定义、界定）。",
        ),
        _gap_entry(
            "root_fin_d6",
            "transfer",
            "core:vocab_morphology",
            "学术范围限定同根动词产出（限制于 confine）",
            "To keep the variable count manageable, the researchers chose to ____ their survey to first-year engineering undergraduates. (root: fin)",
            "confine",
            "chose to ____ their survey to...（把调查范围严格限定在大一工科本科生之内），配介词 to 填动词原形 confine。",
        ),
    ],
    rule_title_zh="词根 fin = 边界、终点、限定（有限无限、明确界定与范围收束矩阵）",
    core_formula="finite 有限的 <-> infinite 无限的 | define -> definition 定义 & definite 明确肯定的 | confine A to B 限定范围 | refine 提炼/优化改进 | finance 金融",
    pitfall_summary_zh="千万别把 finite（有限的，反义词 infinite）和 definite（明确的、肯定的，反义词 indefinite）混为一谈！另外 definite 中间两个 i（de-fi-nite），绝无字母 a！",
    variants=[
        make_variant(
            "root_fin_v1",
            "写作拼写与选词双重检查：表达“明确的证据表明化石燃料是有限的资源”，正确的英文组合是？",
            "Definite evidence indicates that fossil fuels are a finite resource.",
            [
                ("Definate evidence indicates that fossil fuels are a definite resource.", "两处全错：拼写不存在 *definate（词根 fin 只有字母 i，绝无 a！）；且“储量有限的资源”必须用 finite resource。", "core:vocab_morphology"),
                ("Finite evidence indicates that fossil fuels are an infinite resource.", "句意全反：把“确凿明确的证据”误写成有限证据，又把化石燃料写成取之不尽的无限资源（infinite）。", "synonym_paraphrase"),
                ("Refined evidence confines that fossil fuels are a financial resource.", "confine 不能接 that 宾语从句表“证明表明”，financial resource 指财政资金而非地质不可再生矿产。", "core:grammar_pos"),
            ],
            "词根 fin 自带拼写护身符：de + fin + ite -> definite（零字母 a！表明确确凿）；fin + ite -> finite（表总量有限）。",
            example_sentence="Freshwater aquifers remain a finite resource requiring careful stewardship.",
            example_zh="淡水含水层仍然是有限的资源，需要精心管护。",
        ),
        make_variant(
            "root_fin_v2",
            "科研范围句 'To maintain strict variable control, the research team chose to ____ its scope to coastal wetlands.' 应选？",
            "confine",
            [
                ("refine", "refine 意为“提纯或改进”，不与介词 to 构成 ____ its scope to coastal wetlands（把研究范围限定在滨海湿地）。", "core:vocab_collocation"),
                ("define", "虽然可说 define its scope as...（把范围界定为），但后接方向终点介词 to（把范围收束限制在某边界内）固定配 confine A to B。", "core:vocab_collocation"),
                ("finite", "finite 是形容词“有限的”，chose to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "confine its scope / remarks / analysis to... 是学术论文界定研究边界的标准句式。",
            example_sentence="The authors chose to confine their scope to postwar residential architecture.",
            example_zh="作者选择将研究范围限定在战后住宅建筑。",
        ),
        make_variant(
            "root_fin_v3",
            "化工与学术双关句 'Early steam engines burned raw coal inefficiently until engineers learned to ____ crude petroleum into cleaner fuels.' 应选？",
            "refine",
            [
                ("confine", "confine 意为“限制、关押”，不能搭配 into cleaner fuels 表示把原油“提炼精制”成更清洁的燃料。", "synonym_paraphrase"),
                ("define", "define 意为“下定义”，工程师不可能把原油“下定义”成清洁燃料。", "synonym_paraphrase"),
                ("infinite", "infinite 是形容词“无限的”，learned to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "refine crude petroleum into... 为 refine 的本义用法：去除原油杂质将其“提炼、精炼”为成品燃料。",
            example_sentence="Coastal plants refine crude oil into aviation fuel and industrial lubricants.",
            example_zh="沿海炼油厂将原油提炼成航空燃料和工业润滑油。",
        ),
    ],
)

# [38] flect — 弯曲、折返
_register_root(
    "flect",
    affix_matrix_note_zh=(
        "拉丁词根 flect / flex（弯曲、折转光线或肢体）：re-（光线/思绪折返回来）-> reflect（反射/倒映；客观反映；深思反省）"
        "-> reflection（倒影/反思）-> reflective（反光材质的；沉思自省的），对比短促本能折回 -> reflex（生理条件反射/本能反应）；"
        "de-（把飞来的物体或批评折向一旁）-> deflect（使偏斜弹开；转移指责视线）；in-（嗓音或词尾发生升降曲折）-> inflection（语调升降/词尾屈折变化）；"
        "词干 flex + -ible（能自由弯曲不断裂的）-> flexible（柔韧的/时间制度灵活的）-> flexibility <-> inflexible（僵化死板的）。"
    ),
    drills=[
        _mcq_entry(
            "root_flect_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "折向一旁前缀推导（de- + flect -> deflect vs reflect）",
            "光线或物体撞击表面后，re-（原路折回）造出 reflect，de-（偏离原方向折向旁边）造出 deflect。在物理与公关语境中，'deflect asteroids' 与 'deflect criticism' 分别指？",
            "使小行星偏离原有撞击轨道；巧妙岔开话题以转移外界指责",
            [
                ("在平静湖面上映出小行星的清晰倒影；静下心来深刻反思外界批评", "映出倒影与深刻自我反省（reflect on criticism）均属于 re- + flect（reflect），而非偏转避开的 deflect。", "core:vocab_morphology"),
                ("测试宇航服关节材料的弯曲柔韧度；强制实行毫无弹性的朝九晚五考勤制", "弯曲柔韧弹性是 flexibility / flexible，死板无弹性的制度是 inflexible。", "core:vocab_morphology"),
                ("测量小锤敲击膝盖引发的神经本能反射；记录演讲者句末的升降语调变化", "膝跳等生理条件反射是名词 reflex，嗓音语调升降或语法屈折是名词 inflection。", "core:vocab_morphology"),
            ],
            "de-（偏离正轨撇向一边）+ flect（折转）-> deflect：物理上“使偏斜、挡开”，言语上“避重就轻转移批评或追问”。",
        ),
        _mcq_entry(
            "root_flect_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同前缀双分支辨析（reflection / reflective vs reflex）",
            "虽然 reflection 与 reflex 都源于 re- + flect/flex（折回），但在心理学与日常描写中 'careful reflection' 与 'an automatic blink reflex' 的根本区别是？",
            "reflection 指深思熟虑的理性反思（或光学倒影）；reflex 指未经大脑思考的生理本能条件反射",
            [
                ("reflection 指手指碰到滚烫茶壶瞬间缩回的本能动作；reflex 指撰写长达万字的学期读书反思报告", "把瞬间无意识生理反射（reflex）与需要时间沉淀的审慎理性思考（reflection）彻底对调。", "core:vocab_morphology"),
                ("reflection 指英语动词加 -ed 的词尾屈折变化；reflex 指夜间骑行背心上的高亮反光条材质", "词尾语法屈折或语调变化是 inflection，反光背心材质是形容词 reflective（a reflective vest）。", "core:vocab_morphology"),
                ("reflection 指固执己见、绝不妥协的谈判立场；reflex 指允许员工错峰上下班的弹性工作制度", "固执僵化是 inflexible，弹性工作制是 flexible working hours。", "core:vocab_morphology"),
            ],
            "一慢一快：reflection 是沉下心反复折回审视（审慎反思；水面倒影）；reflex 是神经回路瞬间折返（眨眼、缩手等本能反射）。",
        ),
        _mcq_entry(
            "root_flect_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（deflect vs reflect vs flexible）",
            "建筑防风工程句 'Curved seawalls are engineered to ____ incoming storm waves upwards and back towards the open sea rather than absorbing the full impact.' 应选？",
            "deflect",
            [
                ("flexible", "flexible 是形容词“柔韧灵活的”，are engineered to 后必须接及物动词原形处理宾语 incoming storm waves。", "core:grammar_pos"),
                ("inflection", "inflection 是名词“语调升降或词形屈折”，语法词性与弧形海堤偏转风暴海浪的工程原理均无关。", "core:grammar_pos"),
                ("reflex", "reflex 是名词/形容词“生理本能反射”，不能充当及物动词原形引导海浪改变冲击方向。", "core:grammar_pos"),
            ],
            "弧形海堤通过曲面把袭来的风暴巨浪“偏转、导流卸力”向高处与外海 -> engineered to deflect incoming storm waves。",
        ),
        _mcq_entry(
            "root_flect_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根语音与行为名词辨析（inflection vs reflection vs flexibility vs reflex）",
            "语言学听辨句 'Even when vocabulary remains identical, a subtle upward ____ at the end of an English clause can turn a statement into a question.' 应选？",
            "inflection",
            [
                ("reflection", "reflection 指“水面倒影或理性反思”，英语句尾把陈述句变成疑问句的不是上扬倒影，而是嗓音的“上扬语调变化（upward inflection）”。", "synonym_paraphrase"),
                ("flexibility", "flexibility 指身体柔韧性或制度“灵活性”，an upward flexibility 不表示语音学中的句尾升调。", "synonym_paraphrase"),
                ("inflexible", "inflexible 是形容词“死板僵化的”，冠词与双形容词 a subtle upward 后必须填单数可数名词。", "core:grammar_pos"),
            ],
            "upward / rising inflection 指口语发音中句末音高弯曲上扬的“语调升降变化”。",
        ),
        _gap_entry(
            "root_flect_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（flexible -> 名词）",
            "Battery storage gives national power grids far greater operational ____ when wind speeds drop unexpectedly. (derive from: flexible)",
            "flexibility",
            "比较级形容词词组 far greater operational 后作 gives 的直接宾语，将形容词 flexible 转为抽象名词 flexibility（调度灵活性、弹性）。",
        ),
        _gap_entry(
            "root_flect_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生安全材质形容词产出（reflect -> 形容词）",
            "Cyclists riding along unlit country lanes after dusk should wear high-visibility ____ strips on ankles and jackets. (derive from: reflect)",
            "reflective",
            "修饰复数名词 strips（条带），表示能把车灯折返回司机眼中的“反光的”安全条带 -> reflective strips。",
        ),
    ],
    rule_title_zh="词根 flect / flex = 弯曲、折返（倒影反思、偏转卸力、本能反射与弹性矩阵）",
    core_formula="reflect -> reflection 倒影/反思 & reflective 反光的/自省的 | deflect 偏转/转移指责 | reflex 本能反射 | inflection 语调变化 | flexible <-> inflexible -> flexibility",
    pitfall_summary_zh="注意 reflect 作“认真反思”时常配介词 on/upon（reflect on past mistakes），作及物动词直接接宾语时表“客观反映出（reflect shifting attitudes）或反射光线”。",
    variants=[
        make_variant(
            "root_flect_v1",
            "媒体采访分析句 'Rather than answering the audit question directly, the spokesperson tried to deflect blame onto overseas suppliers' 中 deflect blame 意为？",
            "避开正面追问，把过失责任转嫁推卸到海外供应商头上",
            [
                ("诚恳反思自身管理漏洞，主动替海外供应商承担全部审计责任", "诚恳自我反思是 reflect on one's own failings，而非把责任撇向一旁的 deflect blame onto others。", "core:vocab_morphology"),
                ("灵活调整海外采购合同条款，大幅提高供应链抗风险弹性", "灵活调整与供应链弹性对应 flexible / flexibility，不含转嫁推卸指责义。", "core:vocab_morphology"),
                ("出于条件反射当场愣住，用颤抖的升调重复记者的审计提问", "条件反射是 reflex，说话升调是 upward inflection。", "core:vocab_morphology"),
            ],
            "deflect blame / criticism / attention (away from... onto...) 是高频新闻与阅读词伙，指“转移视线、推卸转嫁责任”。",
            example_sentence="Earth's magnetic field helps deflect charged solar particles away from the atmosphere.",
            example_zh="地球磁场有助于将带电太阳粒子偏转挡在大气层之外。",
        ),
        make_variant(
            "root_flect_v2",
            "管理学批评句 'An overly ____ ticketing policy that refuses medical refunds even during severe blizzards alienates loyal rail passengers.' 应选？",
            "inflexible",
            [
                ("flexible", "后置定语从句 that refuses medical refunds even during severe blizzards（连暴风雪期间因病退票都一律拒绝）说明票务规定极其“死板僵化、不通人情”，必须带否定前缀 in-！", "synonym_paraphrase"),
                ("reflective", "reflective 意为“反光的或深思的”，不能形容暴风雪天拒不退票的僵化票务制度。", "synonym_paraphrase"),
                ("reflection", "reflection 是名词“倒影或反思”，副词 overly 与名词词组 ticketing policy 之间必须用形容词定语。", "core:grammar_pos"),
            ],
            "overly inflexible policy 指不知变通、缺乏人情弹性的“过度僵化政策”。",
            example_sentence="Rigid, inflexible zoning rules delayed the conversion of empty offices into flats.",
            example_zh="死板僵化的分区规划条例延误了空置写字楼改建为公寓的进程。",
        ),
        make_variant(
            "root_flect_v3",
            "生理学句 'Pulling your hand back from a hot stove occurs via a spinal ____ before pain signals even reach the conscious brain.' 应选？",
            "reflex",
            [
                ("reflection", "痛觉信号尚未传到意识大脑（before pain signals even reach the conscious brain）就瞬间缩手，属于脊髓“本能条件反射（spinal reflex）”，绝非深思熟虑的 reflection！", "synonym_paraphrase"),
                ("inflection", "inflection 指语言学“语调升降或词尾屈折”，与脊髓神经缩手反射毫无关联。", "synonym_paraphrase"),
                ("deflect", "deflect 是及物动词“使偏转”，冠词加形容词 a spinal 后必须填单数可数名词。", "core:grammar_pos"),
            ],
            "a spinal / conditioned reflex 为生物学标准术语，指不经大脑意识加工的“脊髓反射/条件反射”。",
            example_sentence="Newborn infants possess a natural grasping reflex when a finger touches their palm.",
            example_zh="新生婴儿在手指触碰其掌心时具有天然的抓握反射。",
        ),
    ],
)


# =============================================================================
# 3. Root Families 39–45 (`man`, `mot`, `pel`, `pos`, `sect`, `sens`, `stat`)
# =============================================================================

# [39] man — 手、手工、操控
_register_root(
    "man",
    affix_matrix_note_zh=(
        "拉丁词根 man / manu（手、亲手操持、交到手中托付）：亲手操作指南或体力活 -> manual（使用手册；手工体力的）；"
        "用巧手精密摆弄器械（或贬义暗中做手脚篡改数据）-> manipulate -> manipulation；"
        "牵缰绳把控全局 -> manage -> management / manager；"
        "in manus dare（正式交到某人手中托付权力）-> mandate（官方授权指令/任期委托）-> mandatory（强制性的、法定必做的）；"
        "仿佛伸手就能摸到般清楚呈现 -> manifest（v. 显现表明；adj. 显而易见的）。"
    ),
    drills=[
        _mcq_entry(
            "root_man_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "手授职权与手可触及词源推导（mandate -> mandatory & manifest）",
            "拉丁语将“把权力交到官员手中责令执行”造出 mandate（授权/强制令），将“近在手边一摸便知”造出 manifest。据此判断 mandatory helmet laws 与 manifest symptoms 分别指？",
            "法定强制必须佩戴头盔的法规；已经明显外露表现出来的临床症状",
            [
                ("完全自愿选择是否佩戴头盔的倡议；极其隐蔽难以察觉的潜伏期隐患", "mandatory 表法定强制必做（反义词 voluntary/optional），manifest 表清晰显现外露而非隐蔽潜伏。", "core:vocab_morphology"),
                ("组装电动自行车时翻阅的纸质说明书；酒店大堂经理向旅客致歉的管理流程", "纸质说明书是名词 user manual，酒店经理与管理流程对应 manager / management。", "core:vocab_morphology"),
                ("外科医生在显微镜下灵巧操控微创镊子；不良商家暗中篡改消费者评分数据", "熟练操控器械与暗中做手脚篡改数据均对应 manipulate / manipulation。", "core:vocab_morphology"),
            ],
            "听力选课与法规阅读高频词：mandatory = compulsory（强制性的、必修必做的）；manifest 作形容词表“显然的”，作动词表“显现、表露（manifest itself in...）”。",
        ),
        _mcq_entry(
            "root_man_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "双色彩高频动词辨析（manipulate / manipulation 的中性与贬义）",
            "同由 man（手）派生，对比理工阅读句 'Robots manipulate fragile silicon wafers' 与社科阅读句 'voter manipulation via targeted rumours'，manipulate 的两层核心语义是？",
            "中性技术义为“熟练灵巧地操作精密器具”；贬义社会义为“暗中摆布他人或篡改操纵数据”",
            [
                ("中性技术义为“编印厚达百页的维修手册”；贬义社会义为“政府颁布全国强制禁烟令”", "维修手册是 manual，政府颁布强制授权令是 mandate / mandatory。", "core:vocab_morphology"),
                ("中性技术义为“自然保护区日常巡护管理”；贬义社会义为“疲劳症状在体检中清晰显现”", "日常运营管理是 manage / management，症状显现出来是动词 manifest。", "core:vocab_morphology"),
                ("中性技术义为“彻底免除手工操作实现全自动”；贬义社会义为“任命新任部门经理接管账目”", "manipulate 本义正是“用手精细摆弄控制”，并非免除操作或任命经理（manager）。", "core:vocab_morphology"),
            ],
            "阅读态度题必辨：工程医学中 manipulate instruments/genes 是中性“精密操控”；传媒金融中 price/data manipulation 是贬义“人为操纵、篡改”。",
        ),
        _mcq_entry(
            "root_man_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根制度形容词与名词辨析（mandatory vs manual vs manifest）",
            "航空安全句 'Wearing life jackets during muster drills is ____ for every passenger aboard the Arctic research vessel.' 应选？",
            "mandatory",
            [
                ("manual", "manual 作形容词指“手动的、体力的（如 manual gearbox 手动挡）”，救生演习穿救生衣是对全员的“强制性规定”而非体力演习。", "synonym_paraphrase"),
                ("mandate", "mandate 是名词“授权令”或及物动词“强制要求”，系动词 is 后搭配 for every passenger 需用形容词表语 mandatory。", "core:grammar_pos"),
                ("manipulation", "manipulation 是抽象名词“操纵或篡改”，不能作系动词 is 的形容词表语规定乘客安全义务。", "core:grammar_pos"),
            ],
            "be mandatory for sb 意为“对某人而言是强制性的、必须遵守的”（同义替换 compulsory / obligatory）。",
        ),
        _mcq_entry(
            "root_man_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（manifest vs manipulate vs manage）",
            "医学心理句 'Chronic workplace burnout can ____ itself first as persistent insomnia and irritability rather than sudden collapse.' 应选？",
            "manifest",
            [
                ("manipulate", "manipulate 意为“操纵或摆弄器械”，慢性压力在身体上“外显、表现为持续失眠”固定用 manifest itself as/in...，不用 manipulate itself。", "core:vocab_collocation"),
                ("mandate", "mandate 意为“官方授权或强制命令”，慢性压力不是行政机构，不能对自身下达行政授权令。", "synonym_paraphrase"),
                ("manual", "manual 是名词或形容词“手册；手动的”，情态动词 can 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "manifest itself as / in... 是雅思阅读与写作地道高分表达，意为“（抽象疾病、矛盾或趋势）以……形式显现/表现出来”。",
        ),
        _gap_entry(
            "root_man_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（manipulate -> 名词）",
            "Independent auditors introduced encrypted timestamps to prevent retrospective ____ of clinical trial spreadsheets. (derive from: manipulate)",
            "manipulation",
            "形容词 retrospective（事后回溯性的）后、介词 of 前需填不可数抽象名词：manipulate 去 e 加 -ion -> manipulation（篡改、人为操纵）。",
        ),
        _gap_entry(
            "root_man_d6",
            "transfer",
            "core:vocab_morphology",
            "日常与技术语境同根名词产出（使用手册 manual）",
            "Before recalibrating the spectrometer, consult chapter four of the manufacturer's instruction ____. (root: man)",
            "manual",
            "instruction / user manual 指仪器设备随附的“操作指南、使用说明书”。",
        ),
    ],
    rule_title_zh="词根 man / manu = 手、手工、操控（精密操作、强制授权与外显管理矩阵）",
    core_formula="manual 手册/手动的 | manipulate -> manipulation 精密操作/暗中篡改 | manage -> management | mandate -> mandatory 强制性的 | manifest 显现",
    pitfall_summary_zh="听力校园与安全场景高频同义替换：mandatory = compulsory = required（必修的、强制的，反义 optional）；注意 manual 既可作形容词“手动体力的”也可作可数名词“说明书”。",
    variants=[
        make_variant(
            "root_man_v1",
            "大学选课指南写着 'Research Methods is mandatory, whereas Marine Photography is optional'，其中 mandatory 的准确含义及同源逻辑是？",
            "必修的、强制要求的——源自 mandate 交付职权并责令执行",
            [
                ("全程纯手工冲洗胶片的——源自 manual 亲手从事体力劳作", "手工操作的英文是 manual，不能与后半句 whereas... is optional（选修的）构成选课制度反义对照。", "core:vocab_morphology"),
                ("允许随意篡改实验数据的——源自 manipulation 人为操纵", "数据篡改是贬义名词 data manipulation，科研方法课绝不可能鼓励篡改数据。", "core:vocab_morphology"),
                ("一眼便知无需老师讲解的——源自 manifest 显而易见外露", "显而易见的是形容词 manifest，不与 optional 构成“必修 vs 选修”对立。", "core:vocab_morphology"),
            ],
            "选课听力核心对子：mandatory / compulsory（必修的）<-> optional / elective（选修的）。",
            example_sentence="Fire-safety training is mandatory for all newly hired laboratory staff.",
            example_zh="消防安全培训对所有新录用的实验室人员都是强制必修的。",
        ),
        make_variant(
            "root_man_v2",
            "经济史句 'Mechanised looms gradually replaced ____ weaving in nineteenth-century Yorkshire textile mills.' 应选？",
            "manual",
            [
                ("mandatory", "mandatory 意为“强制法定的”，句首 Mechanised looms（机械化织布机）取代的显然是传统“手工织布（manual weaving）”而非强制织布。", "synonym_paraphrase"),
                ("manifest", "manifest 意为“显而易见的”，与机械织布机替代人工手工劳作的工业革命语境不符。", "synonym_paraphrase"),
                ("manager", "manager 是指人名词“经理”，不能作形容词修饰动名词 weaving 与 Mechanised 构成自动化与手工的对立。", "core:grammar_pos"),
            ],
            "与 Mechanised（机械化的）相对，依靠人手操作的传统工艺用形容词 manual（手工的、体力的）。",
            example_sentence="Automated sorting lines reduced repetitive manual labour inside postal depots.",
            example_zh="自动化分拣线减少了邮政仓库内重复性的体力劳动。",
        ),
        make_variant(
            "root_man_v3",
            "生态治理句 'Sustainable watershed ____ balances upstream timber harvesting with downstream drinking-water quality.' 应选？",
            "management",
            [
                ("manipulation", "manipulation 带有“暗中做手脚操纵”色彩，统筹平衡上游伐木与下游饮用水质的可持续流域治理固定用中性词 watershed management。", "synonym_paraphrase"),
                ("mandatory", "mandatory 是形容词“强制的”，形容词加名词定语 Sustainable watershed 后缺少核心不可数名词主语。", "core:grammar_pos"),
                ("manager", "manager 是单数可数指人名词“经理”，零冠词直接作主语语法不成立（须加冠词或用复数），且可持续发展学科概念指“流域管理”。", "core:grammar_pos"),
            ],
            "watershed / resource / waste management 为环境治理高频词伙，指系统性的“流域/资源管理”。",
            example_sentence="Integrated coastal management protects dunes while supporting local fisheries.",
            example_zh="综合海岸带管理在支持当地渔业的同时保护了沙丘生态。",
        ),
    ],
)

# [40] mot — 移动、推动、触动
_register_root(
    "mot",
    affix_matrix_note_zh=(
        "拉丁词根 mob / mot / mov（移动、驱动运转、触动内心）：词干 mob 侧重“可自由移动性”——mobile（可移动的）"
        "-> mobility（空间出行流动性；社会阶层流动 social mobility）、automobile（汽车）；"
        "词干 mot 既走“物理运动动力”线——motion（运动轨迹；议会动议）、motor（电动机/马达），"
        "又走“内心驱动力”线——motive（促人行动的深层动机/作案动机，名词）vs motivate（激励激发）-> motivation（学习或工作积极性动力）；"
        "加向前前缀 pro-（向前推动提升）-> promote（促进健康/推广产品/职位晋升）-> promotion。"
    ),
    drills=[
        _mcq_entry(
            "root_mot_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同根心理双名词精微辨析（motive vs motivation）",
            "同表“内心的推动力”，motive 与 motivation 在法律侦查、心理学与教育写作中绝不能混用。两者的精准分工是？",
            "motive 指具体行为背后的作案或逐利企图；motivation 指持续投入某事的积极性与干劲",
            [
                ("motive 专指外语课堂上学生高涨的学习热情；motivation 专指盗窃博物馆文物背后的犯罪企图", "把两者固定语境彻底颠倒：课堂学习积极性与干劲一律用 student motivation，具体犯罪或商业企图才用 motive（如 ulterior/profit motive）。", "core:vocab_morphology"),
                ("motive 专指驱动渡轮横渡海港的电动马达；motivation 专指低收入家庭子女向上跨越的社会阶层流动性", "电动马达是指物名词 electric motor，社会阶层或交通流动性是抽象名词 social / urban mobility。", "core:vocab_morphology"),
                ("motive 专指在市政议会上正式提交表决的动议；motivation 专指把助理研究员提拔为实验室主任的晋升令", "议会正式动议或物理运动是名词 motion，职位晋升或市场推广是名词 promotion。", "core:vocab_morphology"),
            ],
            "写作选词分水岭：boost learners' motivation（提升学习动力与积极性，不可数）；question sb's underlying motive（质疑某人行为背后的真实动机/企图，可数）。",
        ),
        _mcq_entry(
            "root_mot_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "社会学高频词与一词三义推导（social mobility & promote）",
            "在社会政策阅读中，(1) 'expand social mobility' 指什么？(2) 动词 promote（pro- 向前推动）涵盖哪三个核心高频义项？",
            "social mobility 指个人跨越出身阶层向上流动的机会；promote 兼表“促进发展、推广宣传、职位晋升”",
            [
                ("social mobility 指市民周末开私家车去郊外兜风；promote 仅表“强迫员工退回原岗位降职”", "开车出游属汽车交通（automobile），social mobility 特指社会经济阶层流动；且 pro- 恒表向前提升晋升（降职是 demote）。", "core:vocab_morphology"),
                ("social mobility 指桥梁在重载卡车驶过时的微小震动；promote 仅表“查明博物馆失窃案的作案动机”", "桥梁微小位移运动是名词 slight motion，查明作案动机是 establish a motive。", "core:vocab_morphology"),
                ("social mobility 指智能手机信号的跨国漫游覆盖；promote 仅表“给电动轮椅更换大功率直流电机”", "手机通信虽借用 mobile，但 social mobility 是社会学术语“社会阶层流动性”；更换电机与 motor 相关。", "core:vocab_morphology"),
            ],
            "一箭双雕掌握两个写作高分点：social mobility（社会阶层流动性）+ promote biodiversity / cycling / staff（促进；推广；晋升）。",
        ),
        _mcq_entry(
            "root_mot_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精准辨析（motive vs motivation vs motion vs motor）",
            "历史悬案句 'Because no valuables were taken from the archive, investigators struggled to establish a plausible ____ for the break-in.' 应选？",
            "motive",
            [
                ("mobility", "mobility 指“空间移动能力或社会阶层流动性”，档案馆分文未丢令调查人员难以查明的是闯入者的“作案动机”。", "synonym_paraphrase"),
                ("promotion", "promotion 指“职位晋升或促销推广”，a plausible promotion for the break-in 逻辑荒谬。", "synonym_paraphrase"),
                ("motor", "motor 指具体的“发动机、马达”，与刑事案件调查闯入企图毫无关系。", "synonym_paraphrase"),
            ],
            "establish a plausible / clear motive for... 为法律与历史考证经典搭配，指查明某行为背后合理的“动机、缘由”。",
        ),
        _mcq_entry(
            "root_mot_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根社会与交通名词辨析（mobility vs motion vs motive）",
            "老龄化城市句 'Step-free station lifts and low-floor trams preserve independent ____ for older residents who no longer drive.' 应选？",
            "mobility",
            [
                ("motive", "motive 指“行为动机或企图”，无障碍电梯和低地板电车保障的是不再开车的老年居民独立出行的“行动能力/出行便利性”。", "synonym_paraphrase"),
                ("promotion", "promotion 指“晋升或广告促销”，independent promotion 不能表达老年人的日常无障碍出行能力。", "synonym_paraphrase"),
                ("motivate", "motivate 是及物动词“激励”，形容词 independent 后、介词 for 前必须填核心不可数名词作 preserve 的宾语。", "core:grammar_pos"),
            ],
            "independent mobility 指老年人或行动不便群体无需他人搀扶即可自由走动出行的“独立行动能力/流动性”。",
        ),
        _gap_entry(
            "root_mot_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（motivate -> 名词）",
            "Setting achievable weekly milestones sustains learner ____ far better than vague New Year promises. (derive from: motivate)",
            "motivation",
            "名词定语 learner 后作及物动词 sustains 的宾语，表示持续的学习“动力与积极性” -> learner motivation。",
        ),
        _gap_entry(
            "root_mot_d6",
            "transfer",
            "core:vocab_morphology",
            "公共政策语境同根动词产出（促进推广 promote）",
            "Many Scandinavian municipalities ____ active commuting by clearing snow from cycle tracks before main roads. (root: mot)",
            "promote",
            "复数主语 municipalities 后缺一般现在时及物谓语动词，优先清扫自行车道积雪是为了“鼓励、促进、推广”绿色通勤 -> promote active commuting。",
        ),
    ],
    rule_title_zh="词根 mob / mot / mov = 移动、推动、触动（出行与阶层流动、动机动力及促进推广矩阵）",
    core_formula="mobile -> mobility 行动能力/社会流动性 | motion 运动/动议 | motor 马达 | motive 具体行为动机 vs motivate -> motivation 积极性动力 | promote/promotion 促进/推广/晋升",
    pitfall_summary_zh="教育类大作文谈激发学生学习热情必写 boost students' motivation（勿写 motive）；社会公平类大作文谈阶层跃迁必写 upward social mobility。",
    variants=[
        make_variant(
            "root_mot_v1",
            "在雅思大作文中，表达“普惠高等教育有助于提升社会阶层流动性，而纯粹的逐利动机可能损害科研诚信”，对应词伙是？",
            "improve social mobility ... whereas a pure profit motive may undermine research integrity",
            [
                ("improve social motion ... whereas a pure profit motor may undermine research integrity", "social motion 与 profit motor 均属生造词：阶层流动性是 social mobility，逐利动机是 profit motive。", "core:vocab_morphology"),
                ("improve social motive ... whereas a pure profit mobility may undermine research integrity", "把表示阶层流动能力的 mobility 与表示逐利企图的 profit motive 位置彻底装反。", "core:vocab_morphology"),
                ("improve social automobile ... whereas a pure profit promotion may undermine research integrity", "automobile 指美式正式语“汽车”，profit promotion 指利润促销，均偏离阶层流动与逐利动机。", "core:vocab_morphology"),
            ],
            "两个地道固定搭配：social mobility（社会阶层流动）+ the profit motive（逐利动机）。",
            example_sentence="Widening university access remains vital for upward social mobility.",
            example_zh="扩大大学入学机会对于向上的社会阶层流动至关重要。",
        ),
        make_variant(
            "root_mot_v2",
            "海洋工程句 'Wave-energy buoys convert the vertical ____ of ocean swells directly into clean electrical power.' 应选？",
            "motion",
            [
                ("motivation", "motivation 专指人的“心理积极性与动力”，海浪涌动不具备人类心理积极性，其上下的物理往复运动只能用 vertical motion。", "synonym_paraphrase"),
                ("motive", "motive 指人做事的“动机企图”，海浪波涛没有主观作案或行事企图。", "synonym_paraphrase"),
                ("mobile", "mobile 作名词在英式口语指“手机或风铃吊饰”，不能搭配 vertical ____ of ocean swells 表海浪垂直运动。", "synonym_paraphrase"),
            ],
            "the vertical / orbital motion of... 指物理机械或自然流体的“垂直运动、位移”。",
            example_sentence="Tidal turbines harness the steady motion of coastal currents.",
            example_zh="潮汐涡轮机利用河口水流的稳定运动发电。",
        ),
        make_variant(
            "root_mot_v3",
            "职场管理句 'Transparent criteria for pay rises and career ____ reduce staff turnover in regional hospitals.' 应选？",
            "promotion",
            [
                ("motion", "motion 指“物理运动或议会表决动议”，与加薪（pay rises）并列降低医护离职率的只能是清晰的“职位晋升（career promotion）”。", "synonym_paraphrase"),
                ("automobile", "automobile 指“汽车”，career automobile 搭配荒谬，与医护加薪晋升机制无关。", "synonym_paraphrase"),
                ("motivate", "motivate 是及物动词原形，名词定语 career 后作介词 for 的并列宾语必须用名词。", "core:grammar_pos"),
            ],
            "career promotion 与 pay rises 并列，指清晰的“职业晋升”机制。",
            example_sentence="Fair opportunities for career promotion helped retain experienced nurses.",
            example_zh="公平的职业晋升机会帮助留住了经验丰富的护士。",
        ),
    ],
)

# [41] pel — 推动、驱赶
_register_root(
    "pel",
    affix_matrix_note_zh=(
        "拉丁词根 pel / puls（发力推击、驱赶搏动）：注意动词词干多为 -pel（过去式双写 ll），名词/形容词词干多变为 -puls-！"
        "com-（合力逼推）-> compel（强迫迫使）-> compulsory（强制必修的，教育高频词！）；"
        "ex-（向外推出去赶走）-> expel（开除学籍/驱逐出境；排出气体）-> expulsion（开除/驱逐）；"
        "pro-（向前推进驱动）-> propel（螺旋桨推进；驱使迈向成功）；re-（往回推挡击退）-> repel（排斥同极磁铁/驱赶蚊虫/防水抗污）；"
        "血管搏动 -> pulse（脉搏/脉冲），im-（内心突然涌起一股推力）-> impulse（一时冲动；神经电脉冲）。"
    ),
    drills=[
        _mcq_entry(
            "root_pel_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "四大 -pel 前缀推力方向拆解（propel vs repel vs expel vs compel）",
            "词根 pel 表“推、驱赶”，结合四个方向前缀 pro-（向前）、re-（向后顶回）、ex-（赶出门外）、com-（强力逼迫），下列配对完全准确的是？",
            "propel 向前推进驱动；repel 击退驱虫或同极相斥；expel 开除驱逐或排出；compel 强迫迫使",
            [
                ("propel 把违规学生开除出校；repel 螺旋桨推动船只前行；expel 测量运动员静息脉搏；compel 涂蜡防水抗污", "全部错位：开除出校是 ex- + pel（expel），推动船只前行是 pro- + pel（propel），静息脉搏是名词 pulse，防水驱虫是 repel。", "core:vocab_morphology"),
                ("propel 抑制超市购物冲动；repel 强迫证人出庭作证；expel 设为中小学义务必修课；compel 向外排出废气", "购物冲动是名词 impulse，强迫出庭是 compel，义务必修的是形容词 compulsory，排出废气是 expel。", "core:vocab_morphology"),
                ("propel 同极磁铁互相排斥；repel 好奇心驱使科学家探索；expel 激励团队主动创新；compel 血管有规律跳动", "同极相斥是 repel，驱使科学家向前探索才是 propel。", "core:vocab_morphology"),
            ],
            "空间推力四象限：pro- 往前推=propel；re- 顶回去=repel；ex- 赶出去=expel；com- 逼着做=compel。",
        ),
        _mcq_entry(
            "root_pel_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "词干音变 pel -> puls 派生链（compel -> compulsory & expel -> expulsion）",
            "词根 pel 转形容词与抽象名词时词干变为 puls。在教育与消费行为阅读中，'compulsory schooling' 与 'impulse buying' 分别指？",
            "法律规定适龄儿童必须接受的义务教育；未经计划、受一时念头驱使的冲动消费",
            [
                ("学生根据兴趣自由退选的课外社团；测量长跑选手赛后每分钟心跳脉搏", "自由选修是 optional/elective（compulsory 的反义词！），心跳脉搏是无前缀的 resting pulse。", "core:vocab_morphology"),
                ("把作弊考生正式开除学籍的处分通知；荷叶表面把雨水弹开的超疏水涂层", "开除学籍处分是名词 expulsion（来自 expel），把水弹开排斥对应动词 repel water。", "core:vocab_morphology"),
                ("依靠喷气发动机高速向前推进的飞行器；经过数月货比三家才下单的理性采购", "向前推进是动词 propel，而 impulse buying 正好与深思熟虑的理性采购相反。", "core:vocab_morphology"),
            ],
            "教育大作文必背：compulsory education / subjects（义务教育/必修科目）；消费话题高频词：impulse buying（冲动购物）。",
        ),
        _mcq_entry(
            "root_pel_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根物理与仿生动词辨析（repel vs propel vs compel vs expel）",
            "仿生材料句 'Microscopic ridges on lotus leaves naturally ____ water droplets, allowing rain to roll off and carry dust away.' 应选？",
            "repel",
            [
                ("compel", "compel 意为“强迫某人做某事（compel sb to do）”，荷叶微脊结构对水滴产生的是物理疏水“排斥、弹开”作用，而非强迫水滴。", "synonym_paraphrase"),
                ("propel", "propel 意为“作为动力向前推进（如推进船只或火箭）”，荷叶表面不给水滴提供喷射推进动力，而是疏水排斥（repel water）。", "synonym_paraphrase"),
                ("expulsion", "expulsion 是抽象名词“驱逐、开除”，复数主语 ridges 与宾语 water droplets 之间缺少及物谓语动词。", "core:grammar_pos"),
            ],
            "repel water / insects / like magnetic poles 为理工科阅读标准搭配，指“排斥水分（疏水）、驱虫、同极相斥”。",
        ),
        _mcq_entry(
            "root_pel_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词与名词语境辨析（expel vs propel vs impulse）",
            "生理呼吸句 'During vigorous exercise, human lungs ____ carbon dioxide at nearly four times their resting rate.' 应选？",
            "expel",
            [
                ("repel", "repel 指把外部靠近的东西“挡在外面击退（如驱蚊、防水）”，而二氧化碳原本在肺泡内部，由内向外“呼出、排出体外”必须用 ex-（向外）+ pel -> expel！", "synonym_paraphrase"),
                ("compulsory", "compulsory 是形容词“强制必修的”，主语 human lungs 与宾语 carbon dioxide 之间缺少谓语动词。", "core:grammar_pos"),
                ("impulse", "impulse 是名词“冲动或神经脉冲”，不能充当及物谓语动词表示肺部排出二氧化碳。", "core:grammar_pos"),
            ],
            "精准区分方向：挡住外物不让近身用 repel；把体内/校内/境内的东西向外“排出、开除、驱逐出去”用 expel！",
        ),
        _gap_entry(
            "root_pel_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（compel -> 形容词“必修的/强制的”）",
            "Mathematics remains a ____ subject for all pupils in England until the age of sixteen. (derive from: compel)",
            "compulsory",
            "不定冠词 a 与名词 subject 之间表“必修科目、义务修读课程”，将动词 compel 转为 puls 词干形容词 compulsory。",
        ),
        _gap_entry(
            "root_pel_d6",
            "transfer",
            "core:grammar_pos",
            "真句派生词形转换（expel -> 名词“开除/驱逐”）",
            "Plagiarising an entire dissertation chapter can result in immediate ____ from the university. (derive from: expel)",
            "expulsion",
            "形容词 immediate 后作 result in 的宾语并配介词 from the university，将动词 expel 转为名词 expulsion（开除学籍）。",
        ),
    ],
    rule_title_zh="词根 pel / puls = 推动、驱赶（四向推力动词与必修冲动脉冲矩阵）",
    core_formula="compel 强迫 -> compulsory 必修强制的 | expel 开除/排出 -> expulsion | propel 推进驱使 | repel 排斥/防水驱虫 | pulse 脉搏 | impulse 冲动/脉冲",
    pitfall_summary_zh="注意动词过去式重读闭音节双写 l（compelled / expelled / propelled / repelled），但转名词/形容词换词干 puls 时单 l（compulsory / expulsion）！",
    variants=[
        make_variant(
            "root_pel_v1",
            "拼写与构词双重检验：为什么 expel 的过去式双写 ll（expelled），而其派生名词却拼作 expulsion？",
            "动词尾音节重读加 -ed 须双写 l；派生名词改用词干 puls 加 -ion 故单写 l",
            [
                ("因为英语规定凡是名词都必须删掉一个字母，所以形容词也拼成 compullsorry", "胡乱杜撰规则且拼写错误：形容词同样基于 puls 词干加 -ory 拼作单 l 的 compulsory。", "core:vocab_morphology"),
                ("因为 expelled 源自表示悬挂的词根 pend，而 expulsion 源自表示放置的词根 pos", "两者百分之百同源，均来自拉丁动词 expellere（ex- 向外 + pellere/pulsus 推赶）。", "core:vocab_morphology"),
                ("因为 expelled 只指肺部呼出空气，而 expulsion 只指超市收银台前的冲动消费", "expel / expulsion 均可指“排出、驱逐或开除”；收银台冲动消费是 impulse buying。", "core:vocab_morphology"),
            ],
            "掌握 pel / puls 双词干交替：动词四兄弟（compel/expel/propel/repel）+ed 双写 ll；转 puls（compulsory / expulsion / impulse）全单 l。",
            example_sentence="Severe drought compelled nomadic herders to seek northern pastures.",
            example_zh="严重的干旱迫使游牧牧民寻找北方牧场。",
        ),
        make_variant(
            "root_pel_v2",
            "商店陈列心理学句 'Supermarkets place chocolates beside checkout queues to trigger last-minute ____ purchases among waiting shoppers.' 应选？",
            "impulse",
            [
                ("pulse", "pulse 指手腕或心脏的“脉搏跳动”，结账排队时临时起意买巧克力的消费行为固定叫 impulse purchases（冲动购买）。", "synonym_paraphrase"),
                ("expulsion", "expulsion 指“开除或驱逐”，last-minute expulsion purchases 语义完全不通。", "synonym_paraphrase"),
                ("compulsory", "compulsory 意为“法律或制度强制必须做的”，超市在收银台旁摆巧克力是诱发顾客临时“冲动购买”，并非强制逼迫顾客购买。", "synonym_paraphrase"),
            ],
            "impulse purchases / impulse buying 为商业与心理学高频词伙，指未经事先规划的“冲动消费”。",
            example_sentence="Placing sweets near tills encourages last-minute impulse purchases.",
            example_zh="把糖果摆在收银台旁会助长临结账时的一时冲动消费。",
        ),
        make_variant(
            "root_pel_v3",
            "航天工程句 'Ion thrusters use streams of charged xenon atoms to ____ deep-space probes steadily across vast distances.' 应选？",
            "propel",
            [
                ("expel", "宾语是 deep-space probes（深空探测器整机）：离子推力器喷射氙离子束的目的是向前“推进驱动（propel）”探测器飞越深空，而非把探测器开除排出。", "synonym_paraphrase"),
                ("repel", "repel 意为“排斥击退”，不能表达发动机为航天器持续提供向前推进动力。", "synonym_paraphrase"),
                ("compulsory", "compulsory 是形容词“强制必修的”，目的状语不定式 to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "propel a probe / vessel / career forward 指提供持续推力将其“向前推进、驱动”。",
            example_sentence="Twin electric motors propel the research catamaran quietly across shallow reefs.",
            example_zh="双电动机安静地推动科研双体船驶过浅水珊瑚礁。",
        ),
    ],
)

# [42] pos — 放置、摆放
_register_root(
    "pos",
    affix_matrix_note_zh=(
        "拉丁词根 pon / pos（放置、摆放到位）：词干 pon 三高频词——post-（往后放时间）-> postpone（推迟延期，后接 doing！），"
        "com-（合放在一起构成整体）-> component（核心零部件/组成要素），ob-/op-（摆到对面唱反调的人）-> opponent（反对者/比赛对手）；"
        "词干 pos 七高频词——com- + pos -> compose（由……组成/创作作曲）-> composition（化学成分构成/作品），"
        "pro-（摆到台前供大家审议）-> propose（提议建议）-> proposal（方案建议书），"
        "ob-/op- + pos -> oppose（反对抵制，动词！）& opposite（相反的/对面的），ex-（摆到露天无遮挡处）-> expose（暴露/揭露/使接触熏陶）。"
    ),
    drills=[
        _mcq_entry(
            "root_pos_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同词根对立前缀推导（com- + pon -> component vs op- + pon -> opponent）",
            "同由词干 pon（放置）加后缀 -ent 构成，仅前缀相差 com-（共同合放）与 op-（ob- 迎面相对摆放），component 与 opponent 的词义差别是？",
            "component 指拼合构成整体的“组成部分、核心零件”；opponent 指站在对立面的“反对者、竞技对手”",
            [
                ("component 指激烈反对修建机场的抗议者；opponent 指锂电池内部不可或缺的电极零件", "把 com-（共同组成整体 -> component 零部件/要素）与 op-（站在对面抗衡 -> opponent 反对者/对手）彻底记反。", "core:vocab_morphology"),
                ("component 指把户外音乐会推迟到下周六；opponent 指提交给市政议会审议的步行街方案书", "往后推迟时间是 post- + pon（postpone），摆到台前的方案建议书是 pro- + pos + -al（proposal）。", "core:vocab_morphology"),
                ("component 指土壤样本的化学元素百分比构成；opponent 指海浪侵蚀后裸露在悬崖外的古生物化石", "化学成分构成整体抽象名词是 composition，使埋藏物裸露在外是动词 expose。", "core:vocab_morphology"),
            ],
            "com-（凑在一起）+ pon + -ent = 组成部分/组件（component）；op-（摆在对立面）+ pon + -ent = 对手/反对者（opponent）。",
        ),
        _mcq_entry(
            "root_pos_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "中国考生重灾语法陷阱（oppose vs opposite vs be opposed to）",
            "在大作文表达“许多当地居民强烈反对扩建跑道”时，oppose 一族是中式语法错误最高发的雷区。下列哪组句法结构完全规范？",
            "Many residents strongly oppose expanding the runway.",
            [
                ("Many residents are strongly oppose to expand the runway.", "双料语法车祸：oppose 是实义动词原形，绝不能直接跟在系动词 are 后面（*are oppose）；且 be opposed to 的 to 是介词，后接名词或 doing！", "core:grammar_pos"),
                ("Many residents strongly opposite expanding the runway.", "opposite 主要是形容词/介词/名词“相反的、在对面”，不能充当及物谓语动词表示“抵制反对某计划”。", "core:grammar_pos"),
                ("Many residents strongly postpone to expand the runway.", "postpone 意为“推迟延期”而非反对，且 postpone 后面必须接动名词 doing（严禁 *postpone to do）。", "core:vocab_collocation"),
            ],
            "写作救命公式：主动直接写 oppose sth / oppose doing sth；系表结构写 be opposed to sth / be opposed to doing sth（to 是介词！）。",
        ),
        _mcq_entry(
            "root_pos_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（expose vs compose vs propose vs postpone）",
            "儿童语言发展句 'Immersion nurseries ____ young children to rhythmic songs in two languages long before formal grammar lessons begin.' 应选？",
            "expose",
            [
                ("postpone", "postpone 意为“推迟”，不构成 postpone children to songs 结构，也与浸入式双语幼儿园及早让幼儿接触双语儿歌的句意相反。", "synonym_paraphrase"),
                ("oppose", "oppose 意为“反对抵制”，不用于 ____ sb to sth 表示“使某人接触、体验并受……熏陶”。", "core:vocab_collocation"),
                ("proposal", "proposal 是可数名词“提议、方案书”，复数主语 nurseries 与宾语 young children 之间缺少及物谓语动词。", "core:grammar_pos"),
            ],
            "expose sb to sth 除表“使暴露于危险/阳光”外，在教育文化话题中是满分高频搭配，意为“使某人接触、领略、受……熏陶”！",
        ),
        _mcq_entry(
            "root_pos_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精准辨析（composition vs opponents vs proposals vs postpone）",
            "行星地质句 'Spectrometers aboard the lander analysed the overall mineral ____ of basalt pebbles scattered across the crater floor.' 应选？",
            "composition",
            [
                ("opponents", "opponents 是指人名词复数“反对者们”，着陆器光谱仪分析玄武岩砾石的不可能是矿物反对者。", "synonym_paraphrase"),
                ("proposals", "proposals 指书面“提议方案”，mineral proposals 不能表示岩石内部的化学矿物“成分构成”。", "synonym_paraphrase"),
                ("postpone", "postpone 是及物动词“推迟”，名词定语 the overall mineral 后、介词 of 前必须填核心名词。", "core:grammar_pos"),
            ],
            "chemical / mineral composition 指岩石、大气或土壤的整体“化学/矿物成分构成”。",
        ),
        _gap_entry(
            "root_pos_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（propose -> 名词）",
            "Transport councillors approved a revised ____ to replace diesel harbour ferries with battery-electric vessels. (derive from: propose)",
            "proposal",
            "不定冠词与分词定语 a revised 后、不定式定语 to replace... 前需填单数可数名词：propose 去 e 加 -al -> proposal（提议、方案）。",
        ),
        _gap_entry(
            "root_pos_d6",
            "transfer",
            "core:vocab_morphology",
            "工程与健康语境同根名词产出（组成部分/核心要素 component）",
            "Trustworthy public data is an indispensable ____ of effective epidemic preparedness. (root: pos)",
            "component",
            "an indispensable / essential component of... 意为“……不可或缺的组成部分/核心要素”。",
        ),
    ],
    rule_title_zh="词根 pon / pos = 放置、摆放（延期推迟、组成要素、提议反对与暴露熏陶矩阵）",
    core_formula="postpone(+doing) 推迟 | component 组成部分 <-> opponent 反对者/对手 | compose -> composition 构成/作品 | propose -> proposal 方案 | oppose 反对 vs opposite 相反的 | expose sb to 使接触/暴露",
    pitfall_summary_zh="三大配价铁律：(1) postpone doing sth（禁 to do）；(2) oppose doing sth 或 be opposed to doing sth（禁 *be oppose to）；(3) expose children to art/music（正面义：让孩子接触熏陶）。",
    variants=[
        make_variant(
            "root_pos_v1",
            "阅读科技文章看到 'Early exposure to diverse microbes trains the infant immune system'（名词 exposure 来自动词 expose），此处正向语境含义是？",
            "生命早期接触多样化的外部微生物环境并接受自然锻炼",
            [
                ("在媒体上公开揭发婴儿食品厂的微生物超标丑闻", "虽然 expose scandal 表“揭露丑闻”，但搭配 early exposure to microbes trains the immune system 显然是“接触外部微生物环境”的中性/正面科学义。", "synonym_paraphrase"),
                ("把婴儿疫苗接种时间无限期向后推迟到学龄阶段", "向后推迟时间对应动词 postpone，而非 ex- + pos（摆到外部接触）的 expose / exposure。", "core:vocab_morphology"),
                ("强烈反对将多种益生菌成分混合在同一个培养皿中", "强烈反对是 oppose，混合组成成分是 compose / composition。", "core:vocab_morphology"),
            ],
            "突破单一负向词义偏见：expose A to B / exposure to B 在医学教育阅读中极常作中性或褒义“接触、体验（多语言/艺术/有益微生物）”。",
            example_sentence="Studying abroad exposes undergraduates to diverse research traditions.",
            example_zh="出国留学让本科生得以接触多元的学术研究传统。",
        ),
        make_variant(
            "root_pos_v2",
            "项目管理句 'Gale-force crosswinds forced engineers to ____ lifting the steel bridge span until Saturday morning.' 应选？",
            "postpone",
            [
                ("propose", "虽然 propose doing 语法上可表“提议吊装”，但主语是 Gale-force crosswinds forced engineers to... until Saturday morning（狂风迫使工程师把吊装作业……到周六早晨），显然是被迫“推迟延期”！", "synonym_paraphrase"),
                ("compose", "compose 意为“创作乐曲或由……组成”，后不接动名词 lifting... until Saturday 表因狂风推迟工期。", "synonym_paraphrase"),
                ("opposite", "opposite 是形容词/介词/名词，forced engineers to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "postpone doing sth until... 意为“把做某事推迟顺延至……”，注意其后严接动名词 lifting！",
            example_sentence="Heavy sleet forced organisers to postpone paving the cycle track.",
            example_zh="大雨夹雪迫使组织方推迟铺设自行车道。",
        ),
        make_variant(
            "root_pos_v3",
            "辩论立场句 'Every ____ of the tidal barrage argued that turbines would block salmon migrating upriver.' 应选？",
            "opponent",
            [
                ("component", "component 指机器或系统的“零部件”，机器零件不会开口争辩（argued that...）涡轮机会阻挡鲑鱼洄游，发表反对论点的只能是指人名词“反对者（opponent）”。", "synonym_paraphrase"),
                ("proposal", "proposal 指书面“提议方案”，与 Every ____ of the tidal barrage argued that... 指代持反对意见的人不符。", "synonym_paraphrase"),
                ("oppose", "oppose 是及物动词原形，限定词 Every 后、介词 of 前必须填单数可数指人名词。", "core:grammar_pos"),
            ],
            "an opponent of sth 指某项工程或法案的“反对者”（反义词为 proponent 支持者，同样出自 pon 家族！）。",
            example_sentence="Every opponent of the dam cited risks to migrating Atlantic salmon.",
            example_zh="该大坝的每一位反对者都援引了对洄游大西洋鲑鱼的风险。",
        ),
    ],
)

# [43] sect — 切割、划分
_register_root(
    "sect",
    affix_matrix_note_zh=(
        "拉丁词根 sect（用刀切开、分割区块）：切出来的一小段章节或横截面 -> section（部分/章节/剖面）；"
        "国家经济大饼切分出的行业大块 -> sector（经济部门/产业领域，如 public sector / renewable energy sector）；"
        "inter-（两条线在中间互相切过）-> intersect（相交横切）-> intersection（十字交叉路口；学科交汇点）；"
        "dis-（逐层切开分开）-> dissect（解剖动植物；条分缕析地深入剖析论点）；"
        "bi-（切成相等两半）-> bisect（二等分/把区域一分为二）；in-（身体像被切出一节节刻痕的节肢动物）-> insect（昆虫）。"
    ),
    drills=[
        _mcq_entry(
            "root_sect_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "昆虫词源与几何切割前缀推导（in- + sect / bi- + sect / dis- + sect）",
            "为什么英语把“昆虫”叫作 insect（in- 向内 + sect 切刻），而 bisect 与 dissect 又分别怎样体现“切割”？",
            "昆虫身体呈分节切刻状故名 insect；bisect 指一分为二平分，dissect 指解剖或深入剖析",
            [
                ("因为昆虫专吃切碎的树叶；bisect 指两条主干道十字交叉，dissect 指服务业等宏观经济部门", "两条道路相互交叉是 inter- + sect（intersect -> intersection 交叉路口），宏观经济产业部门是 sector。", "core:vocab_morphology"),
                ("因为昆虫必须切成两半才能入药；bisect 指报告的最后一个章节，dissect 指把两个部分合并成整体", "报告章节是 section，且 dis- + sect 是拆解剖析而非合并成整体。", "core:vocab_morphology"),
                ("因为昆虫只在夜间飞越十字路口；bisect 指精密解剖青蛙标本，dissect 指把线段精准二等分", "把 bi-（二 -> bisect 平分二等分）与 dis-（拆散分开 -> dissect 解剖/深度剖析）的前缀义完全搞反。", "core:vocab_morphology"),
            ],
            "词根画像清晰难忘：in-sect（身体有分节切痕 -> 昆虫）、bi-sect（一刀切两半 -> 平分/横贯一分为二）、dis-sect（切开探查内部 -> 解剖/深度剖析）。",
        ),
        _mcq_entry(
            "root_sect_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "经济与文本高频双名词辨析（sector vs section）",
            "在雅思小作文与社会经济大作文中，极易用混 section 与 sector。对比 'the manufacturing sector' 与 'the methods section of a paper'，两者的分工是？",
            "sector 专指国民经济按产业或所有制划分的“部门、行业领域”；section 指文章章节、建筑分段或局部区域",
            [
                ("sector 专指学术论文的第三小节或橙子的一瓣；section 专指国家公立医疗与私营金融两大经济门类", "刚好说反：国家经济中的公立部门（the public sector）、私营部门（the private sector）、制造业领域均须用 sector；文章小节用 section。", "core:vocab_morphology"),
                ("sector 专指装有红绿灯的繁忙十字路口；section 专指为果园授粉的野生蜜蜂等传粉昆虫", "十字交叉路口是 intersection（英式亦常说 junction/crossroads），传粉昆虫是 pollinating insect。", "core:vocab_morphology"),
                ("sector 专指用手术刀解剖海洋鱼类标本；section 专指一条运河把古镇南北对称平分成两半", "解剖标本是及物动词 dissect，把区域平分成两半是及物动词 bisect。", "core:vocab_morphology"),
            ],
            "大作文地道词汇升级：谈医疗、旅游、可再生能源等“行业/经济部门”一律写 the healthcare / tourism / renewable-energy sector！",
        ),
        _mcq_entry(
            "root_sect_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根经济与空间名词辨析（sector vs intersection vs insect）",
            "就业经济句 'Rapid electrification of heating and transport has created tens of thousands of apprenticeships across the clean-tech ____.' 应选？",
            "sector",
            [
                ("intersection", "intersection 指“道路交叉口或两条曲线的交点”，the clean-tech intersection 不能涵盖成千上万学徒岗位的“清洁技术产业部门”。", "synonym_paraphrase"),
                ("insect", "insect 指“昆虫”，与供暖和交通电气化创造学徒岗位的清洁技术产业毫无关联。", "synonym_paraphrase"),
                ("dissect", "dissect 是及物动词“解剖、剖析”，定冠词与复合定语 the clean-tech 后必须填单数核心名词。", "core:grammar_pos"),
            ],
            "the clean-tech / service / agricultural sector 为标准经济学搭配，指整个“清洁技术产业领域/经济部门”。",
        ),
        _mcq_entry(
            "root_sect_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根动词精准辨析（dissect vs bisect vs intersect）",
            "学术书评句 'In chapter three, the historian proceeds to ____ each wartime rumour, exposing how minor clerical errors snowballed into panic.' 应选？",
            "dissect",
            [
                ("bisect", "bisect 意为“把几何图形或地理区域一分为二平分”，历史学家逐层拆穿战时谣言如何由小笔误滚雪球引发恐慌，是深入“剖析（dissect）”而非几何二等分。", "synonym_paraphrase"),
                ("intersect", "intersect 多指线条、道路或主题“相互交叉重叠”，不能接 each wartime rumour 表示像解剖标本一样条分缕析地拆解谣言成因。", "synonym_paraphrase"),
                ("sector", "sector 是名词“行业部门”，不定式符号 proceeds to 后必须接及物动词原形。", "core:grammar_pos"),
            ],
            "dissect an argument / rumour / policy 是极具画面感的高阶阅读引申用法，意为“条分缕析地深入剖析”。",
        ),
        _gap_entry(
            "root_sect_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（intersect -> 名词“交叉口/交汇处”）",
            "Smart traffic signals at the ____ of Park Avenue and Station Road prioritise trams and emergency ambulances. (derive from: intersect)",
            "intersection",
            "定冠词 the 后、介词 of（两条道路名）前需填单数名词：intersect + -ion -> intersection（道路交叉口、交汇处）。",
        ),
        _gap_entry(
            "root_sect_d6",
            "transfer",
            "core:vocab_morphology",
            "地图题与地理语境同根动词产出（横贯平分）",
            "On the campus map, two tree-lined pedestrian paths ____ the rectangular quadrangle into equal northern and southern halves. (root: sect)",
            "bisect",
            "听力地图题与小作文方位利器：复数主语 two tree-lined pedestrian paths 后接 into equal northern and southern halves（分成南北相等两半），一般现在时填原形 bisect。",
        ),
    ],
    rule_title_zh="词根 sect = 切割、划分（章节与产业部门、道路交汇、二等分与深度剖析矩阵）",
    core_formula="section 章节/部分 vs sector 经济产业部门 | intersect -> intersection 交叉/交汇处 | bisect 平分一分为二 | dissect 解剖/深度剖析 | insect 昆虫",
    pitfall_summary_zh="地图题方位描写神词：A river bisects the town from west to east（一条河流自西向东将小镇一分为二）；经济大作文用 the private/public sector 替代口语化的 business/government jobs。",
    variants=[
        make_variant(
            "root_sect_v1",
            "跨学科研究综述里常写 'innovations emerging at the intersection of marine biology and robotics'，其中 at the intersection of A and B 意为？",
            "在海洋生物学与机器人学两大学科的交叉交汇点上",
            [
                ("在把海洋生物标本切成相等两半的解剖实验台上", "切成相等两半对应 bisect，解剖生物标本对应 dissect，均非跨学科交汇点 intersection。", "core:vocab_morphology"),
                ("在完全剔除了传统制造业部门的单一文献章节里", "制造业经济部门是 manufacturing sector，文献章节是 section。", "core:vocab_morphology"),
                ("在专门观察传粉昆虫复眼结构的野外饲养网箱内", "昆虫是 insect，与 inter-（在两者之间交叉重叠）+ sect + -ion 无关。", "core:vocab_morphology"),
            ],
            "at the intersection of A and B 既可指实体马路的“十字交叉口”，也可在学术写作中优雅表达“在 A 与 B 两个领域的交叉交汇处”。",
            example_sentence="Breakthroughs often arise at the intersection of linguistics and computer science.",
            example_zh="重大突破往往诞生于语言学与计算机科学的交叉交汇处。",
        ),
        make_variant(
            "root_sect_v2",
            "阅读文章定位句 'Turn to the methodology ____ on page twelve to check how soil acidity was measured.' 应选？",
            "section",
            [
                ("sector", "sector 指国家宏观经济“产业部门（如农业部门）”，论文第12页介绍实验方法的那一小节固定叫 the methodology section。", "synonym_paraphrase"),
                ("intersection", "intersection 指“交叉路口或交集”，翻到第12页查看方法论部分不用 intersection。", "synonym_paraphrase"),
                ("bisect", "bisect 是及物动词“二等分”，名词定语 the methodology 后需要单数可数名词作 Turn to 的宾语。", "core:grammar_pos"),
            ],
            "论文、报告或问卷中的某一“章节、板块、部分”用 section（如 the results / methodology section）。",
            example_sentence="Details of sample selection appear in the third section of the report.",
            example_zh="样本选取的细节载于报告的第三部分。",
        ),
        make_variant(
            "root_sect_v3",
            "农业生态句 'Declining wild ____ populations threaten orchard yields because apple blossoms rely heavily on bee pollination.' 应选？",
            "insect",
            [
                ("sector", "后半句 because apple blossoms rely heavily on bee pollination（苹果花高度依赖蜜蜂授粉）指明数量下降危及果园产量的是野生“传粉昆虫（wild insect populations）”。", "synonym_paraphrase"),
                ("section", "wild section populations 搭配不通，章节部分没有野生种群。", "synonym_paraphrase"),
                ("intersect", "intersect 是动词“相交”，形容词 wild 与复数名词 populations 之间需填名词定语构成“野生昆虫种群”。", "core:grammar_pos"),
            ],
            "wild insect populations 指包括蜜蜂在内的“野生昆虫种群”。",
            example_sentence="Hedgerows along field margins provide vital winter shelter for beneficial insects.",
            example_zh="田埂边缘的树篱为益虫提供了至关重要的越冬庇护所。",
        ),
    ],
)

# [44] sens — 感觉、感知、意见
_register_root(
    "sens",
    affix_matrix_note_zh=(
        "拉丁词根 sens / sent（感官知觉、感受、心里怎么看->意见判断）：基础名词 sense（感觉/意义/判断力）与 sensation（生理知觉感受；轰动事件）；"
        "三大必辨形容词——sensitive（对外界刺激敏感易受影响的；体贴的 -> sensitivity 灵敏度/敏感性）、"
        "sensible（合乎情理的、明智务实的，绝非“敏感”！）、sensory（视觉听觉触觉等生理感官的 -> sensor 传感器探头）；"
        "前缀 con-（大家心里的感受与看法达成一致）——consensus（群体广泛共识，不可加多余泛指！）vs consent（当事人正式同意/知情准许书）。"
    ),
    drills=[
        _mcq_entry(
            "root_sens_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "头号易混三形容词拆解（sensitive vs sensible vs sensory）",
            "全部派生自词根 sens（感觉、理智判断），sensitive、sensible、sensory 是英语考试最经典的辨析铁三角。下列配对完全准确的是？",
            "sensitive 表对温度或他人情绪“敏感的”；sensible 表做法“明智务实、合情合理的”；sensory 表“生理五官感官的”",
            [
                ("sensitive 表穿着防滑雨靴非常明智实用；sensible 表珊瑚礁对海水升温极其脆弱敏感；sensory 表引发全国轰动的新闻", "头号常见错位：珊瑚对升温敏感必须用 sensitive (to)，穿防滑靴明智合理必须用 sensible！引发轰动是名词 sensation。", "core:vocab_morphology"),
                ("sensitive 表红外线探测传感器元件；sensible 表猫头鹰夜间的听觉与视觉神经通路；sensory 表与会专家达成的学术共识", "传感器元件是名词 sensor，夜视听觉感官通路才用形容词 sensory，专家共识是名词 consensus。", "core:vocab_morphology"),
                ("sensitive 表受试者签署的书面知情同意书；sensible 表冰块触碰皮肤时的刺痛冷感；sensory 表感情脆弱容易流泪的", "书面知情同意是 consent，皮肤刺痛知觉感受是 sensation，易受触动的是 sensitive。", "core:vocab_morphology"),
            ],
            "一口气钉死三兄弟：sensitive to temperature（对温度敏感的）；a sensible precaution（明智合理的预防措施）；sensory organs/input（感官器官/感官输入）。",
        ),
        _mcq_entry(
            "root_sens_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "同前缀学术名词精微辨析（consensus vs consent）",
            "同带前缀 con-（共同一致）+ sens/sent（看法意见），科研伦理与政策阅读中的 'scientific consensus' 与 'informed written consent' 有何本质不同？",
            "consensus 指多方群体经讨论达成的“普遍共识、一致看法”；consent 指个人或机构对某行为给予的“准许、知情同意”",
            [
                ("consensus 指病人手术前在医院签字的知情同意单；consent 指全球气候学家经数十年论证达成的广泛学术共识", "把个人授权准许（informed consent）与群体广泛一致意见（broad consensus）彻底颠倒。", "core:vocab_morphology"),
                ("consensus 指精密光学探头的测温灵敏度参数；consent 指小说出版后在文坛引起的巨大轰动效应", "探头灵敏度参数是 sensitivity，引起文坛轰动是 cause a literary sensation。", "core:vocab_morphology"),
                ("consensus 后面必须重复写 consensus of opinion 才算完整；consent 只能作形容词修饰防寒登山靴", "注意语病提示：consensus 本身已含“共同意见”，学术写作提倡简洁写 reach a broad consensus；且修饰登山靴“明智实用”的是 sensible。", "core:vocab_morphology"),
            ],
            "搭配铁律：reach a broad consensus (on/regarding...) = 达成广泛共识；obtain written / informed consent (from participants) = 获取受试者书面知情同意。",
        ),
        _mcq_entry(
            "root_sens_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根三形容词真句辨析（sensible vs sensitive vs sensory）",
            "财务规划句 'Keeping three months of living expenses in an accessible savings account is a ____ safeguard against sudden unemployment.' 应选？",
            "sensible",
            [
                ("sensitive", "sensitive 意为“敏感易受刺激的”，留足三个月生活费备用金以防突然失业是一项“明智合理的（sensible）”保障措施，绝非“敏感的保障措施”！", "synonym_paraphrase"),
                ("sensory", "sensory 专指“视听嗅味触等生理感官神经的（如 sensory cortex）”，与家庭应急储蓄理财毫无关系。", "synonym_paraphrase"),
                ("sensation", "sensation 是名词“知觉感受或轰动事件”，冠词 a 与单数名词 safeguard 之间需要形容词修饰该举措的合理性。", "core:grammar_pos"),
            ],
            "a sensible safeguard / precaution / compromise 指务实稳妥、“明智合理的”做法。",
        ),
        _mcq_entry(
            "root_sens_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根伦理与群体名词辨析（consent vs consensus vs sensor vs sensitivity）",
            "医学伦理句 'No clinical blood sample may be repurposed for genetic screening without the donor's explicit ____.' 应选？",
            "consent",
            [
                ("consensus", "句中限定词是单数个体所有格 the donor's（该名献血者本人的）：动用个人血样必须取得当事人本人的明确“准许、知情同意（explicit consent）”，而一个人自己内部不存在“群体多方共识（consensus）”！", "synonym_paraphrase"),
                ("sensor", "sensor 指机器上的“物理传感器”，献血者的明确传感器语义荒谬。", "synonym_paraphrase"),
                ("sensible", "sensible 是形容词“明智的”，所有格加形容词 the donor's explicit 后必须填核心不可数名词作 without 的宾语。", "core:grammar_pos"),
            ],
            "单数个体 the donor's / parent's / patient's explicit consent 锁定“当事人的明确同意/准许”。",
        ),
        _gap_entry(
            "root_sens_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（sense -> 生理学形容词“感官的”）",
            "Blind cave fish compensate for the loss of sight through heightened ____ organs along their lateral line that detect tiny water vibrations. (derive from: sense)",
            "sensory",
            "修饰复数解剖学名词 organs（器官），表达探测水流振动的“生理感官器官” -> sensory organs。",
        ),
        _gap_entry(
            "root_sens_d6",
            "transfer",
            "core:vocab_morphology",
            "学术写作高频同根名词产出（共识 consensus）",
            "After reviewing forty longitudinal studies, paediatricians reached a clear ____ that daily outdoor play reduces childhood myopia. (root: sens)",
            "consensus",
            "reach a clear / broad consensus that... 为大作文综述学者一致观点的黄金词伙，意为“达成明确共识”。",
        ),
    ],
    rule_title_zh="词根 sens / sent = 感觉、感知、意见（敏感/明智/感官铁三角与共识准许矩阵）",
    core_formula="sensitive 敏感的(->sensitivity 灵敏度) vs sensible 明智合理的 vs sensory 生理感官的(->sensor 传感器) | consensus 群体共识 vs consent 知情同意",
    pitfall_summary_zh="考场两大防混哨兵：(1) 夸某种做法“明智靠谱、切合实际”永远用 sensible，别误写成 sensitive；(2) 单人签字准许用 consent，学界多方达成一致看法用 consensus。",
    variants=[
        make_variant(
            "root_sens_v1",
            "神经科学句子 'The infant environment should provide rich sensory stimulation without overwhelming sensitive ears, which is a sensible parenting rule' 中三个同根形容词依次表示？",
            "生理感官的刺激 -> 敏感娇嫩的双耳 -> 明智合理的育儿原则",
            [
                ("明智务实的刺激 -> 生理五官的双耳 -> 脆弱易怒的育儿原则", "把 sensory（生理感官的）、sensitive（娇嫩敏感的）、sensible（明智合理的）三个词位彻底搅乱。", "core:vocab_morphology"),
                ("达成广泛共识的刺激 -> 签署同意书的双耳 -> 引起轰动的原则", "达成共识是名词 consensus，签署同意是 consent，引起轰动是名词 sensation。", "core:vocab_morphology"),
                ("装有电子探头的刺激 -> 麻木无知觉的双耳 -> 不切实际的原则", "电子传感器是名词 sensor，且 sensitive 与 sensible 均非麻木迟钝或不切实际。", "core:vocab_morphology"),
            ],
            "一个例句串起铁三角：sensory stimulation（感官刺激）、sensitive ears（敏感双耳）、a sensible rule（明智原则）。",
            example_sentence="Wearing ear defenders near aircraft engines is a sensible safety habit.",
            example_zh="在飞机引擎旁佩戴护耳器是一种明智的安全习惯。",
        ),
        make_variant(
            "root_sens_v2",
            "环境监测句 'An optical ____ embedded inside the buoy transmits dissolved-oxygen readings every fifteen minutes.' 应选？",
            "sensor",
            [
                ("sensation", "sensation 指人的主观“身体知觉感受或社会轰动”，嵌在浮标内部每15分钟发送溶解氧读数的元件只能是“光学传感器（optical sensor）”。", "synonym_paraphrase"),
                ("consensus", "consensus 指“群体共识”，浮标里不可能嵌入一个光学共识。", "synonym_paraphrase"),
                ("sensory", "sensory 是形容词“感官的”，冠词加形容词 An optical 后缺少单数可数器物名词主语。", "core:grammar_pos"),
            ],
            "-or 表执行探测功能的仪器元件：an optical / infrared / motion sensor（传感器）。",
            example_sentence="An infrared sensor switches off corridor lights whenever rooms stand empty.",
            example_zh="每当房间空无一人时，红外传感器就会自动关闭走廊灯光。",
        ),
        make_variant(
            "root_sens_v3",
            "生态脆弱性句 'Amphibian skin is permeable and therefore exceptionally ____ to trace herbicide runoff in farm ponds.' 应选？",
            "sensitive",
            [
                ("sensible", "sensible 意为“明智讲道理的（不接介词 to 表易受化学物质伤害）”，两栖动物皮肤具渗透性因此对池塘微量除草剂径流极其“敏感脆弱”，必须用 sensitive to！", "core:vocab_collocation"),
                ("sensory", "sensory 仅作前置定语表“感官系统的（sensory nerves）”，不作表语接介词 to 表对除草剂污染易受损。", "core:grammar_pos"),
                ("sensitivity", "sensitivity 是抽象名词“敏感度”，系动词 is 与副词 exceptionally 后作并列表语须用形容词。", "core:grammar_pos"),
            ],
            "be sensitive to... 意为“对（污染、温度波动、光照变化）高度敏感、易受影响”。",
            example_sentence="Lichens are highly sensitive to sulphur dioxide in urban air.",
            example_zh="地衣对城市空气中的二氧化硫高度敏感。",
        ),
    ],
)

# [45] stat — 站立、稳固、坚持
_register_root(
    "stat",
    affix_matrix_note_zh=(
        "拉丁词根 stat / sist（双脚站立、站稳不动、立定位置）：词干 stat 走“状态、地位与数值”线——state（状态/国家/陈述）、"
        "status（社会法律地位/保护级别状态）、static（静止不变的/停滞的）、station（驻扎站点）、statistic（单条统计数值；复数 statistics 统计数据或统计学）；"
        "重复强化词干 sist 走“站在某处表态或构成”线——ad-/as-（站到某人身旁帮一把）-> assist -> assistance（协助援助），"
        "con-（共同站在一起组成整体）-> consist（由……组成 consist of，绝无被动！）-> consistent（前后一致的/持续稳定的），"
        "in-（站在立场上寸步不让）-> insist（坚决要求/坚持认为，配 insist on）。"
    ),
    drills=[
        _mcq_entry(
            "root_stat_d1",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "站在一起构词与零被动红线（con- + sist -> consist of & consistent）",
            "词根 sist 表“站立”，前缀 con- 表“共同汇合”。在英语语法铁律中，动词短语 consist of（由……组成）与同根形容词 consistent 各有什么核心考点？",
            "consist of 永远只有主动形式且禁用被动；consistent 表前后一致的或持续稳定的",
            [
                ("consist of 必须写成被动语态 is consisted of 才地道；consistent 表长期静止不动、毫无变化的", "中国考生写作前三大语法顽疾之一！consist of 本身就是不及物短语表“由……构成”，绝对禁止被动式 *is consisted of（被动须改用 is composed of）；静止不变是 static。", "core:grammar_pos"),
                ("consist of 专指站在老人身旁提供轮椅协助；consistent 专指固执站在原地坚决要求退票", "站在身旁协助对应 as- + sist（assist / assistance），站在立场上坚决要求对应 in- + sist（insist on）。", "core:vocab_morphology"),
                ("consist of 专指濒危海龟受法律保护的物种地位；consistent 专指抽样调查得出的单条人口统计数字", "物种或社会地位是名词 status，单条统计数字是名词 a statistic。", "core:vocab_morphology"),
            ],
            "写作语法红线刻进DNA：The panel consists of five experts（主动！）= is composed of / is made up of（绝无 *is consisted of！）。",
        ),
        _mcq_entry(
            "root_stat_d2",
            "locate",
            "morpheme_logic",
            "core:vocab_morphology",
            "图表与社科三词辨析（static vs status vs statistic）",
            "在小作文（Task 1）与社会学阅读中，经常遇到长相酷似的三兄弟 static、status、statistic。下列哪组区分完全准确？",
            "static 是形容词“静止不变、停滞平稳的”；status 是名词“社会法律地位或当前状态”；statistic 是名词“一项统计数值”",
            [
                ("static 是名词“统计学这门学科”；status 是形容词“数据十年间保持水平不变”；statistic 是名词“濒危保护级别”", "三词词性与词义全错：数值保持平稳不变用形容词 static（remained static），濒危保护地位用 status，统计学学科用复数形式 statistics。", "core:vocab_morphology"),
                ("static 是动词“坚决主张彻底排查”；status 是名词“火车站无障碍援助服务”；statistic 是形容词“前后逻辑自洽的”", "坚决主张是动词 insist，无障碍援助是名词 assistance，前后一致自洽是形容词 consistent。", "core:vocab_morphology"),
                ("static 是名词“主权国家政府”；status 是动词“由三层金属薄膜构成”；statistic 是形容词“急需维修的破旧状态”", "国家或完好/破旧状态多用名词 state（in a poor state），由……构成是动词短语 consist of。", "core:vocab_morphology"),
            ],
            "小作文平稳段高分替换词：Sales remained largely static between May and August（销量基本持平静止不变）。",
        ),
        _mcq_entry(
            "root_stat_d3",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根图表与科研形容词辨析（static vs consistent vs assistance）",
            "实验验证句 'The newly discovered fossil dates are fully ____ with geological age estimates obtained from volcanic ash layers above the site.' 应选？",
            "consistent",
            [
                ("static", "static 意为“静止不动的、停滞不变的”，不与介词 with 搭配表示两组独立测年证据“相互吻合、前后一致（be consistent with）”。", "core:vocab_collocation"),
                ("assistance", "assistance 是不可数名词“协助、援助”，副词 fully 后作系动词 are 的表语并配介词 with，必须填形容词而非名词。", "core:grammar_pos"),
                ("statistic", "statistic 是单数可数名词“一项统计数据”，不能受副词 fully 修饰充当形容词表语。", "core:grammar_pos"),
            ],
            "be consistent with... 为学术阅读与写作最高频逻辑吻合结构，意为“与（另一组证据/假说）完全吻合、一致”。",
        ),
        _mcq_entry(
            "root_stat_d4",
            "discriminate",
            "sibling_contrast",
            "synonym_paraphrase",
            "同根名词精微辨析（status vs state vs statistic vs station）",
            "遗产保护句 'Granting UNESCO World Heritage ____ to the ancient salt mines helped attract international conservation funding.' 应选？",
            "status",
            [
                ("statistic", "statistic 指“统计数字”，授予古盐场联合国教科文组织世界遗产的显然是正式“法定地位/认证身份（World Heritage status）”，而非统计数字。", "synonym_paraphrase"),
                ("static", "static 作形容词表“静止的”、作不可数名词表“静电干扰”，不能搭配 World Heritage 表示官方遗产保护级别与地位。", "synonym_paraphrase"),
                ("assistance", "assistance 指“帮助、援助”，granting World Heritage assistance 偏离了“正式授予世界遗产称号/地位”的固定惯用法。", "synonym_paraphrase"),
            ],
            "World Heritage / endangered / legal / socioeconomic status 均指官方认定或社会分层中的“地位、身份级别”。",
        ),
        _gap_entry(
            "root_stat_d5",
            "transform",
            "core:grammar_pos",
            "真句派生词形转换（assist -> 名词）",
            " Stranded motorists on highland passes can summon emergency roadside ____ using solar-powered call boxes. (derive from: assist)",
            "assistance",
            "形容词加名词定语 emergency roadside 后作及物动词 summon 的宾语，将动词 assist 转为不可数名词 assistance（救援、协助）。",
        ),
        _gap_entry(
            "root_stat_d6",
            "transfer",
            "core:vocab_morphology",
            "小作文图表趋势同根形容词产出（保持平稳静止不变 static）",
            "While wind-power output surged threefold, domestic coal consumption remained ____ at roughly twelve million tonnes throughout the period. (root: stat)",
            "static",
            "While 对比风电激增三倍，国内煤炭消费量在整个时期维持在约1200万吨“静止不变、持平稳定” -> remained static。",
        ),
    ],
    rule_title_zh="词根 stat / sist = 站立、稳固、坚持（地位状态、图表静止与构成一致矩阵）",
    core_formula="state 状态/国家 vs status 地位级别 | static 静止持平的 | statistic(s) 统计数据 | assist -> assistance 协助 | consist of 由…组成(禁被动!) -> consistent 一致稳定的 | insist on 坚持",
    pitfall_summary_zh="考前必查两处介词与语态：(1) consist of 绝不用被动；(2) insist on doing sth（坚持要求做），be consistent with sth（与……一致吻合），remained static（图表数据保持持平不变）。",
    variants=[
        make_variant(
            "root_stat_v1",
            "批改图表作文（Task 1）草稿时，下列哪一句对 consist、static、consistent 的语法使用百分之百规范？",
            "The sample consists of three coastal towns where winter ferry fares remained static for five years.",
            [
                ("The sample is consisted of three coastal towns where ferry fares remained consistent at £12.", "经典语法硬伤：consist of 绝无被动语态 *is consisted of！且数值纹丝不动钉死在 £12 用 remained static / constant 比 consistent 更地道。", "core:grammar_pos"),
                ("The sample assists of three coastal towns where winter ferry fares insisted static for five years.", "assist 是及物动词“帮助”（不接 of 表组成），insist 是“坚持要求”（不能充当系动词接形容词表语 static）。", "core:grammar_pos"),
                ("The sample status of three coastal towns where winter ferry fares remained statistic for five years.", "status 是名词（句中缺主句谓语动词），statistic 也是名词（不能作 remained 的形容词表语表持平不变）。", "core:grammar_pos"),
            ],
            "主动语态 consists of（由……组成）+ 系表搭配 remained static（价格五年维持不变），句法滴水不漏。",
            example_sentence="Traditional mortar consists of lime, sharp sand, and clean water.",
            example_zh="传统砂浆由石灰、粗砂和清水组成。",
        ),
        make_variant(
            "root_stat_v2",
            "房屋勘验句 'Despite standing empty for twenty winters, the stone lighthouse remained in a remarkably sound structural ____.' 应选？",
            "state",
            [
                ("status", "status 指法律、社会或分类体系中的“地位、身份等级（如 marital/protected status）”；描述建筑、身体健康或物体维修保养得好不好（完好或破损的物理状况）地道搭配固定用 in a good/sound/poor state！", "core:vocab_collocation"),
                ("statistic", "statistic 指“统计数字”，灯塔处于极其完好的结构统计数字语义不通。", "synonym_paraphrase"),
                ("static", "static 作形容词表“静止的”，不定冠词 a 与形容词串 remarkably sound structural 后必须以单数可数名词收尾。", "core:grammar_pos"),
            ],
            "in a sound / good / poor state (of repair) 特指建筑物或物品当前的“物理保存状况/完好状态”（区别于社会法律地位 status）。",
            example_sentence="Careful timber treatment kept the medieval barn in an excellent state.",
            example_zh="精心的木材防腐处理使这座中世纪谷仓保持着极佳的保存状态。",
        ),
        make_variant(
            "root_stat_v3",
            "安全监理句 'Aviation regulators ____ on inspecting every repaired rotor blade with X-ray scanners before the helicopter returns to service.' 应选？",
            "insist",
            [
                ("consist", "consist 固定配介词 of（由……组成），不配介词 on + doing，航空监管机构也不可能由检查旋翼桨叶组成。", "core:vocab_collocation"),
                ("assist", "assist 配介词 in/with（协助做某事），而航空监管机构对复飞前每片修复桨叶做 X 光探伤是“坚决要求、坚持规定（insist on doing）”。", "synonym_paraphrase"),
                ("consistent", "consistent 是形容词“一致的”，主语 Aviation regulators 与介词短语 on inspecting... 之间缺少谓语动词。", "core:grammar_pos"),
            ],
            "insist on doing sth 意为监管方或当事人“坚决要求、坚持必须执行某步骤”。",
            example_sentence="Clinical editors insist on verifying raw trial figures before publication.",
            example_zh="临床期刊编辑坚持在发表前核实原始试验数据。",
        ),
    ],
)


# =============================================================================
# 4. Deterministic Assembly of `ROOT_FAMILIES` (`[20:45]`, 25 Families)
# =============================================================================

_HARPER_LEGACY_MEMBER_PATCHES: Dict[Tuple[str, str], str] = {
    (
        "log",
        "psychology",
    ): "Cognitive psychology examines the ways people perceive, remember, and solve problems.",
    (
        "cap",
        "capability",
    ): "Automated drones expand maritime capability to monitor remote coastlines.",
}


def _build_root_families() -> List[Dict[str, Any]]:
    base_families = load_legacy_root_families_slice(20, 45)
    if len(base_families) != 25:
        raise AssertionError(f"Expected 25 legacy root families in [20:45], got {len(base_families)}")

    expected_ids = [fam["rootId"] for fam in base_families]
    missing_specs = [rid for rid in expected_ids if rid not in _ROOT_SPECS]
    extra_specs = [rid for rid in _ROOT_SPECS if rid not in set(expected_ids)]
    if missing_specs or extra_specs:
        raise AssertionError(
            f"Root spec mismatch: missing={missing_specs}, extra={extra_specs}"
        )

    enriched: List[Dict[str, Any]] = []
    for fam in base_families:
        rid = fam["rootId"]
        spec = _ROOT_SPECS[rid]
        members_copy = copy.deepcopy(fam["members"])
        for mem in members_copy:
            patch_ex = _HARPER_LEGACY_MEMBER_PATCHES.get((rid, mem["word"]))
            if patch_ex:
                mem["exampleEn"] = patch_ex

        enriched.append(
            {
                "rootId": rid,
                "atomId": fam["atomId"],
                "root": fam["root"],
                "originLang": fam["originLang"],
                "coreMeaningZh": fam["coreMeaningZh"],
                "affixMatrixNoteZh": spec["affixMatrixNoteZh"],
                "members": members_copy,
                "tieredDrills": spec["tieredDrills"],
                "fsrsDeposit": {
                    "cardId": f"root:v10:{rid}",
                    "cardType": "root",
                    "ruleTitleZh": spec["ruleTitleZh"],
                    "coreFormula": spec["coreFormula"],
                    "pitfallSummaryZh": spec["pitfallSummaryZh"],
                    "remediationRoute": {
                        "unitId": "M00",
                        "atomId": fam["atomId"],
                        "stageIndex": 2,
                        "targetHash": "#/foundation/vocab?sub=roots",
                        "labelZh": f"回到 {rid} 词根族拆解工坊",
                    },
                    "variants": spec["variants"],
                },
                "passThresholdPct": fam["passThresholdPct"],
                "source": copy.deepcopy(fam["source"]),
            }
        )
    return enriched


ROOT_FAMILIES: List[Dict[str, Any]] = _build_root_families()


# =============================================================================
# 5. `CHUNK_PITFALL_ANNOTATIONS` (42 High-Frequency Chinese-Interference Pitfalls)
# =============================================================================

_RAW_CHUNK_PITFALLS: Tuple[Tuple[str, str, str, str], ...] = (
    (
        "pv_28",
        "look forward to",
        "look forward to hear your feedback soon",
        "短语末尾的 to 是介词而非不定式符号，后接动作必须用动名词（look forward to hearing your feedback）。",
    ),
    (
        "cv_04",
        "make progress",
        "make a rapid progress in academic writing",
        "progress 是不可数抽象名词，绝不可加不定冠词 a 或变复数，正确表达为 make rapid progress。",
    ),
    (
        "cv_10",
        "take place",
        "The climate summit was taken place in Bristol",
        "take place 属于纯不及物短语动词，绝不能使用被动语态，正确写法为 The climate summit took place in Bristol。",
    ),
    (
        "pv_07",
        "break down",
        "The station lift was broken down twice last week",
        "break down 表示机器“出故障抛锚”时是不及物短语，严禁用被动语态，应写 The station lift broke down。",
    ),
    (
        "pv_14",
        "run out of",
        "Our research grant was run out of in November",
        "run out of sth 须以“人或机构”作主动主语（We ran out of grant funds）；若以物资作主语只能用主动式 ran out。",
    ),
    (
        "pv_20",
        "deal with",
        "Scientists discussed what to deal with plastic waste",
        "deal with 语义完整，疑问词搭配“如何处理”必须用 how（how to deal with...）；只有 do with 才配 what。",
    ),
    (
        "vp_01",
        "avoid doing",
        "avoid to repeat the same grammatical mistake",
        "avoid 后接动词作宾语时强制锁定动名词 -ing（avoid repeating...），英语中绝不存在 *avoid to do。",
    ),
    (
        "vp_04",
        "be worth doing",
        "This maritime museum is well worth being visited",
        "be worth doing 采用“主动形式表达被动含义”，绝不可写成被动 *worth being visited 或不定式 *worth to visit。",
    ),
    (
        "vp_05",
        "have trouble doing",
        "have trouble to follow rapid native conversations",
        "have trouble (in) doing sth 中隐含介词 in，后面必须接动名词（have trouble following...），禁接 to do。",
    ),
    (
        "vp_06",
        "prevent sb from doing",
        "prevent heavy lorries to enter the historic square",
        "表示“阻止某人/某物做某事”必须用 prevent... from entering（主动句中 from 虽偶可省，但严禁改成不定式 to do！）。",
    ),
    (
        "vp_07",
        "can't help doing",
        "couldn't help to laugh during the rehearsal",
        "表“情不自禁、忍不住做某事”固定接动名词（couldn't help laughing）；若接 (to) do 则变成“没法帮忙做”。",
    ),
    (
        "vp_10",
        "be used to doing",
        "be used to commute by bicycle in winter",
        "表“习惯于做某事”时 to 是介词，后接名词或动名词 commuting；若写 be used to do 则变成“被用来做某事”！",
    ),
    (
        "vp_11",
        "used to do",
        "I am used to play the violin in primary school",
        "表“过去常常做（现已不再做）”直接用助动词性 used to play，切勿在前面误加系动词 am/was！",
    ),
    (
        "vp_21",
        "suggest doing",
        "suggest university freshers to join a sports club",
        "中国考生头号中式配价错误：英语严禁 *suggest sb to do！应写 suggest joining... 或 suggest that freshers (should) join...。",
    ),
    (
        "vp_22",
        "admit doing",
        "admit to overlook two safety valves during checks",
        "admit（或 admit to）表“承认做过某事”时，其中的 to 是介词，必须接动名词 overlooking 而非动词原形。",
    ),
    (
        "vp_23",
        "consider doing",
        "consider to relocate the archive to drier premises",
        "consider 作“考虑做某事”讲时只能接动名词（consider relocating...），严禁受中文直译影响写 *consider to do。",
    ),
    (
        "vp_24",
        "delay doing",
        "delay to publish the environmental audit report",
        "delay 后接动作宾语只能用动名词（delay publishing...），不可接不定式 to publish。",
    ),
    (
        "vp_25",
        "risk doing",
        "risk to damage fragile coral reefs with anchors",
        "risk 后接动作宾语必须用动名词（risk damaging...），切勿写成 *risk to damage。",
    ),
    (
        "vp_27",
        "spend time doing",
        "spend three hours to proofread the final manuscript",
        "spend time/money (in) doing sth 固定搭配动名词 proofreading，严禁受“花时间去做”母语干扰写成 to proofread！",
    ),
    (
        "vp_28",
        "have difficulty doing",
        "have a great difficulty to locate primary sources",
        "连踩两雷：该句式中 difficulty 作不可数名词不加冠词 a，且后面省去介词 in 须接动名词 locating（禁接 to do）。",
    ),
    (
        "vp_30",
        "be supposed to do",
        "All laboratory visitors suppose to wear protective goggles",
        "表“按规定应当做某事”必须使用被动结构 are supposed to wear，绝不可漏掉系动词写成主动 suppose to do。",
    ),
    (
        "cv_01",
        "make sense",
        "Your experimental hypothesis is totally make sense",
        "make sense 本身已是完整动词短语（Your hypothesis makes sense），绝不可在前面多套系动词 is，也不可加冠词 make a sense。",
    ),
    (
        "cv_03",
        "make a difference",
        "do a real difference to neighbourhood recycling rates",
        "“产生重要影响、带来改变”固定用动词 make（make a real difference to...），切勿中式直译成 do a difference。",
    ),
    (
        "cv_05",
        "make up one's mind",
        "She made up her minds to pursue marine biology",
        "所有格为单数个人（her）时 mind 必须用单数（made up her mind）；仅当主语为复数多人各自下决心时才用 minds。",
    ),
    (
        "cv_07",
        "take ... for granted",
        "take reliable municipal tap water as granted",
        "固定介词是 for 而非 as（take... for granted）；若宾语是 that 从句，须补形式宾语 take it for granted that...。",
    ),
    (
        "cv_08",
        "take advantage of",
        "make full advantage of the university library archives",
        "切勿把 take advantage of 与 make full use of 杂糅拼成错词伙 *make advantage of！规范写法是 take full advantage of。",
    ),
    (
        "cv_09",
        "take part in",
        "Over sixty volunteers took part the coastal clean-up",
        "后接活动宾语时末尾介词 in 绝对不能漏掉（took part in the coastal clean-up）；仅句尾无宾语时才省略 in。",
    ),
    (
        "cv_12",
        "take responsibility for",
        "take the responsibility to the software outage",
        "固定搭配零冠词与原因介词 for（take responsibility for the outage / for fixing...），不能把介词误写成 to。",
    ),
    (
        "cv_13",
        "take ... into account",
        "take seasonal wind variations into accounts",
        "习语中的 account 为不可数固定单数形式（take... into account），绝不能画蛇添足加复数 -s。",
    ),
    (
        "cv_14",
        "get used to",
        "get used to drive on the left-hand side",
        "get used to 表“逐渐适应/习惯于”时 to 是介词，后接名词或动名词 driving，不可接动词原形 drive。",
    ),
    (
        "cv_15",
        "get in touch with",
        "get in touch to the accommodation office directly",
        "表示“与某人/某部门取得联系”末尾介词必须用 with（get in touch with...），不可受 contact sb 或 write to 干扰写成 to。",
    ),
    (
        "cv_19",
        "keep in mind",
        "Please keep in your mind that lab samples expire fast",
        "固定习语 keep in mind (that)... / bear in mind 中，in 与 mind 之间习惯零限定词，切勿按中文“记在你的脑海里”硬塞 your。",
    ),
    (
        "cv_21",
        "keep in touch",
        "keep touch with former dissertation supervisors",
        "表“保持联系”中间的介词 in 不可省略（必须写 keep in touch with...，对比逆向断联 lose touch with 不带 in！）。",
    ),
    (
        "cv_23",
        "keep ... from doing",
        "Double glazing keeps traffic noise disturb sleepers",
        "keep A from doing B（阻止 A 做 B）中的介词 from 一旦漏掉写成 keep A doing B，句意会瞬间反转成“让噪音一直吵人”！",
    ),
    (
        "cv_29",
        "set a goal",
        "establish and build a realistic weekly study goal",
        "中文常说“树立/建立小目标”，但英语地道动词固定搭配 set a realistic goal（实现目标配 achieve / reach a goal）。",
    ),
    (
        "cv_30",
        "set an example",
        "Senior researchers should make a good example for interns",
        "中文说“做个好榜样”，英语不用 make/do an example，必须用动词 set（set a good example for/to interns）。",
    ),
    (
        "wd_04",
        "reach an agreement",
        "Both delegations arrived an agreement at midnight",
        "arrive 是不及物动词，英语没有 *arrive an agreement；表达“达成协议”须用及物搭配 reach an agreement（或 come to an agreement）。",
    ),
    (
        "wd_05",
        "in charge of",
        "This robotics project is in charge of Professor Lin",
        "主宾关系极易颠倒：人作主语是 Prof Lin is in charge of the project（林教授主管项目）；项目作主语须加 the -> in the charge of Prof Lin！",
    ),
    (
        "wd_19",
        "out of the question",
        "Postponing turbine maintenance is completely out of question",
        "冠词生死线：带 the 的 out of the question 意为“绝无可能、免谈”；漏掉 the 变成 out of question（毫无疑问），意思彻底相反！",
    ),
    (
        "wd_24",
        "with regard to",
        "With regards to your scholarship inquiry, please see attached",
        "引导话题表“关于、至于”必须用单数 with regard to（或 in regard to）；复数 regards 仅用于信尾问候致意（Kind regards）。",
    ),
    (
        "wd_25",
        "in advance",
        "Visitors must reserve archive reading desks in advanced",
        "高频拼写听觉误区：介词 in 后必须接名词 advance（in advance 提前预先），绝不存在加 -d 形容词化的 *in advanced！",
    ),
    (
        "wd_26",
        "on purpose",
        "Nobody left the cold-room door ajar in purpose",
        "表“故意地”必须搭配介词 on（on purpose），切勿受中文“有目的地”或反义词 by accident 干扰误写为 *in purpose 或 *by purpose。",
    ),
)


def _build_chunk_pitfall_annotations() -> List[Dict[str, Any]]:
    disk_chunks = {c["chunkId"]: c["phrase"] for c in load_general_chunks_sample()}
    seen_cids: set[str] = set()
    out: List[Dict[str, Any]] = []
    for cid, expected_phrase, pitfall_wrong, pitfall_tip_zh in _RAW_CHUNK_PITFALLS:
        if cid in seen_cids:
            raise AssertionError(f"Duplicate chunkId in CHUNK_PITFALL_ANNOTATIONS: {cid!r}")
        seen_cids.add(cid)
        real_phrase = disk_chunks.get(cid)
        if real_phrase is None:
            raise AssertionError(f"Unknown chunkId {cid!r} not in general_chunks.json")
        if real_phrase != expected_phrase:
            raise AssertionError(
                f"Chunk phrase mismatch for {cid!r}: expected {expected_phrase!r}, disk has {real_phrase!r}"
            )
        if len(pitfall_tip_zh.strip()) < 15:
            raise AssertionError(f"{cid}: pitfallTipZh must be >= 15 chars")
        out.append(
            {
                "chunkId": cid,
                "phrase": real_phrase,
                "pitfallWrong": pitfall_wrong.strip(),
                "pitfallTipZh": pitfall_tip_zh.strip(),
                "source": default_v10_source("English Pilot V10 Collocation Pitfall Annotations"),
            }
        )
    return out


CHUNK_PITFALL_ANNOTATIONS: List[Dict[str, Any]] = _build_chunk_pitfall_annotations()


# =============================================================================
# 6. `IMMERSION_GRAMMAR_ANCHORS` (36 Anchors Across All 18 Articles -> `G01..G14`)
# =============================================================================

_RAW_IMMERSION_ANCHORS: Tuple[Tuple[str, int, str, str, str], ...] = (
    # [1] imm_work_a2
    (
        "imm_work_a2",
        0,
        "Many office workers spend over two hours",
        "G01",
        "标准 SVO 单谓语骨架（workers spend over two hours），句尾 reading and writing 降级为非谓语伴随动作，严守单句单谓语铁律。",
    ),
    (
        "imm_work_a2",
        7,
        "If you need a colleague to check a file,",
        "G10",
        "If 条件从句后接祈使主句动词 write，统领三项平行宾语：名词短语 the file name 以及由 what 与 when 引导的两个名词性宾语从句。",
    ),
    # [2] imm_work_b1
    (
        "imm_work_b1",
        2,
        "While you sleep, your brain sorts new information",
        "G09",
        "While 时间状语从句后，主句主语 your brain 并列双谓语 sorts... and strengthens...，末段 that 引导限制性定语从句修饰先行词 pathways。",
    ),
    (
        "imm_work_b1",
        5,
        "Because tired people often underestimate",
        "G11",
        "Because 原因状语从句内嵌 how much 程度宾语从句；主句含 continue working 及 while achieving 连词+分词浓缩状语，末接 than they would 比较省略。",
    ),
    # [3] imm_work_b2
    (
        "imm_work_b2",
        0,
        "Across modern organizations, few workplace complaints",
        "G12",
        "准否定主语 few workplace complaints 搭配 as universal as 同级比较结构，以否定词配原级比较实现“几乎没有抱怨比日程疲劳更普遍”的最高级表达。",
    ),
    (
        "imm_work_b2",
        2,
        "The root cause is rarely a lack of goodwill;",
        "G13",
        "分号加逻辑副词 rather 合法衔接并列转折分句；句末定语从句内采用情态完成被动 could have been read 表达“原本三分钟就能读完却开了会”的虚拟反思语气。",
    ),
    # [4] imm_work_c1
    (
        "imm_work_c1",
        1,
        "In practice, high-stakes errors just as frequently arise",
        "G07",
        "冒号后解释分句中，现在分词短语 examining identical figures 作后置定语主动修饰 teams，句末分词介词结构 depending on 引导 which 宾语从句。",
    ),
    (
        "imm_work_c1",
        4,
        "When a team records not only what it chose,",
        "G10",
        "When 时间从句内由 not only... but also... 对称并列两个 what 引导的名词性宾语从句充当 records 的宾语，主句以 rather than judging 排除结果论偏见。",
    ),
    # [5] imm_work_email_b1
    (
        "imm_work_email_b1",
        5,
        "In your opening sentence, state the exact deliverable",
        "G09",
        "祈使主句含并列双谓语 state... and explain...：前者内嵌省略关系代词 that 的接触定语从句 you are waiting for（介词 for 保留句尾），后者接 how 宾语从句。",
    ),
    (
        "imm_work_email_b1",
        8,
        "Giving two clear options lowers the mental effort",
        "G03",
        "动名词短语 Giving two clear options 整体作单数抽象主语，跳过邻近复数名词 options 锁死单三谓语 lowers；句尾过去分词 required to reply 后置修饰 effort。",
    ),
    # [6] imm_work_comm_b2
    (
        "imm_work_comm_b2",
        2,
        "Because written remarks lack vocal warmth",
        "G12",
        "Because 原因从句交代书面评审缺乏语调温度，主句感官系动词 sound 后接形容词比较级表语 harsher... than the reviewer intended 构成跨时空预期对比。",
    ),
    (
        "imm_work_comm_b2",
        7,
        "When minor wording preferences are mixed together",
        "G06",
        "When 从句采用一般现在时客观被动语态 are mixed together with 呈现两类问题被混杂的文档状态；主句 struggle 后接不定式 to see 与 what 主语/宾语从句。",
    ),
    # [7] imm_sci_a2
    (
        "imm_sci_a2",
        1,
        "Under the plants, builders place thin layers of soil,",
        "G04",
        "方位介词短语置首不触发倒装（主语为代词/普通施事名词 builders place...），句尾 that 定语从句严守阻止类配价铁律 keeps rain from leaking（介词 from + doing）。",
    ),
    (
        "imm_sci_a2",
        12,
        "Intensive roofs have deeper soil that can support",
        "G07",
        "主句 have deeper soil 后接 that 定语从句说明土层承载力，逗号后使用现在分词短语 turning unused rooftops into... 作自然顺承结果状语浓缩句尾。",
    ),
    # [8] imm_sci_b1
    (
        "imm_sci_b1",
        1,
        "Most land plants quickly die when seawater covers",
        "G05",
        "前半句用一般现在时 die / covers 陈述陆生植物遇海水的客观常态，yet 转折后切换现在完成时 have evolved 锚定红树林长期演化积累至今的生存本领。",
    ),
    (
        "imm_sci_b1",
        9,
        "Despite these benefits, many mangrove areas",
        "G06",
        "让步介词短语 Despite these benefits 开篇（后接名词短语而非从句），主句采用现在完成时被动 have been cleared 凸显红树林已被砍伐并持续至今的生态后果。",
    ),
    # [9] imm_sci_b2
    (
        "imm_sci_b2",
        0,
        "Scientists may have identified the exact mineral",
        "G13",
        "情态动词加完成式 may have identified 体现科学报道对新近研究成果的谨慎推测梯度（可能已经锁定）；后置形容词短语 responsible for giving... 修饰 mineral。",
    ),
    (
        "imm_sci_b2",
        5,
        "An international research group led by scientists",
        "G03",
        "单数核心主语 group 与过去时谓语 published 之间被过去分词及双重介词短语 led by scientists at... 隔开，运用括号剥离法即可直连 group published these findings。",
    ),
    # [10] imm_sci_c1
    (
        "imm_sci_c1",
        2,
        "What feels like smooth multitasking is usually",
        "G10",
        "What 引导主语从句 What feels like smooth multitasking 充当单数主语配系动词 is；逗号后由“介词 + 关系代词” in which 引导非限制性定语从句拆解任务切换实质。",
    ),
    (
        "imm_sci_c1",
        4,
        "Working memory, the mental workspace that temporarily",
        "G02",
        "不可数心理学专有名词 Working memory 作主语，双逗号间嵌入特指同位语 the mental workspace（含 that 定语从句），主句谓语用单三 has 接单数可数属性名词 a... capacity。",
    ),
    # [11] imm_spch_a2
    (
        "imm_spch_a2",
        4,
        "I used to believe that too, until I noticed",
        "G04",
        "used to believe 精准锚定“过去曾以为但现已改变”的过去习惯配价；until 引导时间转折从句，复合不定代词 something 强制将形容词 simple 后置，冒号引出比喻同位句。",
    ),
    (
        "imm_spch_a2",
        6,
        "If your study plan depends on feeling inspired,",
        "G11",
        "典型真实条件句“主将从现”时间轴：If 条件从句用一般现在时 depends on feeling，主句用一般将来时 will break，句尾名词短语 every time 直接充当时间连词接从句。",
    ),
    # [12] imm_spch_b1
    (
        "imm_spch_b1",
        2,
        "For decades, planners assumed that wider roads",
        "G08",
        "两套完整独立主谓句由“逗号 + FANBOYS 并列连词 yet”合法连接（杜绝逗号粘连句）；前半句过去时 assumed 统领过去将来时宾语从句 would solve，后半句切回现在时揭示通律。",
    ),
    (
        "imm_spch_b1",
        9,
        "Drivers pass shop windows at fifty kilometers",
        "G11",
        "从属连词 whereas 引导强对比状语从句，把机动车高速掠过橱窗的单谓语分句与行人放慢脚步的三连并列谓语 slow down, notice..., and meet... 形成紧凑节奏对比。",
    ),
    # [13] imm_spch_b2
    (
        "imm_spch_b2",
        4,
        "There is no strife, no prejudice, no national conflict",
        "G01",
        "There be 存现句型严守就近主谓一致：系动词 is 与紧邻的首个不可数抽象名词 no strife 保持单数一致，三组 no 名词短语渐进排比强化演说感染力。",
    ),
    (
        "imm_spch_b2",
        10,
        "We choose to go to the moon in this decade",
        "G14",
        "多重嵌套经典演说长句：主句 choose to go... and do... 后先立 not because... but because... 对称归因，再叠两层 because 推进原因，末层以三个代词 one 同位统领三组定语从句。",
    ),
    # [14] imm_spch_c1
    (
        "imm_spch_c1",
        3,
        "There is no more unhealthy being, no man less worthy",
        "G12",
        "否定存现比较级结构 There is no more... than he who... 用“否定 + 比较级”达成最高级批判力度；从句内嵌套 either...or 共宾语结构及含 even if 让步插入语的 which 定语从句。",
    ),
    (
        "imm_spch_c1",
        5,
        "It is not the critic who counts; not the man",
        "G14",
        "It is not... who counts 分裂强调句型精准聚焦并否定主语 the critic；分号后承前省略 It is 并列否定第二类旁观者，内部再套 how 与 where 两个方式/地点宾语从句。",
    ),
    # [15] imm_stor_a2
    (
        "imm_stor_a2",
        5,
        "On the bench lay a tight bundle of twelve thin willow",
        "G14",
        "方位介词短语 On the bench 置于句首触发全部倒装：不及物过去时谓语 lay（lie 的过去式）移至长主语 a tight bundle... 之前，句末过去分词短语 tied together... 后置修饰 willow sticks。",
    ),
    (
        "imm_stor_a2",
        7,
        "The eldest son pressed the bundle against his knee",
        "G08",
        "前半句单一主语共享 and 连接的双过去时及物/不及物谓语 pressed... and pulled...，逗号后必须借助 FANBOYS 转折并列连词 but 才能合法引入新主语分句 the sticks did not even bend。",
    ),
    # [16] imm_stor_b1
    (
        "imm_stor_b1",
        0,
        "Della counted her savings three times on the afternoon",
        "G02",
        "复数形态名词 savings 固定指代“积蓄存款”，现在分词伴随状语 hoping... 中可数复数 coins 指具体硬币，句末金额 two dollars 视为整体度量总额故配不可数级比较词 less than。",
    ),
    (
        "imm_stor_b1",
        13,
        "Neither gift could be used right away, yet both",
        "G05",
        "双者全否限定词 Neither 强制搭配单数可数名词 gift；yet 转折后过去时主句谓语 realized 统领过去完成时宾语从句 had proved，清晰标定“割爱牺牲发生在相见领悟之前”的时间先后。",
    ),
    # [17] imm_stor_b2
    (
        "imm_stor_b2",
        0,
        "High above the city, on a tall column, stood",
        "G14",
        "双层空间方位状语 High above the city, on a tall column 置首触发文学全部倒装：单字不及物谓语 stood 提前至主语 the statue of the Happy Prince 之前，营造由远及近的仰视镜头感。",
    ),
    (
        "imm_stor_b2",
        8,
        "His friends had gone away to Egypt six weeks before,",
        "G05",
        "以燕子飞临城市当夜（One night there flew...）为过去叙事基准点，两分句对称使用过去完成时 had gone away... six weeks before 与 had stayed behind 回溯基准夜六周前的既往动作。",
    ),
    # [18] imm_stor_c1
    (
        "imm_stor_c1",
        4,
        "It was a clear day, and yet there seemed an intangible",
        "G09",
        "并列转折 and yet 后采用 there seemed 存现系表结构引出核心名词 an intangible pall，紧接概括同位语 a subtle gloom，并由两个并列 that 定语从句分别交代其致暗效果与缺日成因。",
    ),
    (
        "imm_stor_c1",
        12,
        "But all this, the mysterious, far-reaching hairline trail,",
        "G03",
        "单数概括主语 all this 与远距过去时谓语 made no impression 之间插入四项长同位语列举（长达21词），借助双逗号括号剥离法即可瞬间跳过修饰洪流锁定主干 all this made no impression。",
    ),
)


def _build_immersion_grammar_anchors() -> List[Dict[str, Any]]:
    articles = load_immersion_articles_summary()
    if len(articles) != 18:
        raise AssertionError(f"Expected 18 immersion articles, got {len(articles)}")

    sentence_lookup: Dict[Tuple[str, int], str] = {}
    all_article_ids = set()
    for art in articles:
        aid = art["articleId"]
        all_article_ids.add(aid)
        for s_obj in art["indexedSentences"]:
            sentence_lookup[(aid, int(s_obj["sentenceIndex"]))] = s_obj["sentenceExcerpt"]

    valid_g_units = {f"G{i:02d}" for i in range(1, 15)}
    covered_articles: Dict[str, int] = {}
    covered_g_units: set[str] = set()
    seen_pairs: set[Tuple[str, int]] = set()
    out: List[Dict[str, Any]] = []

    for aid, s_idx, expected_prefix, g_uid, note_zh in _RAW_IMMERSION_ANCHORS:
        if (aid, s_idx) in seen_pairs:
            raise AssertionError(f"Duplicate immersion anchor ({aid!r}, {s_idx})")
        seen_pairs.add((aid, s_idx))

        excerpt = sentence_lookup.get((aid, s_idx))
        if excerpt is None:
            raise AssertionError(f"Missing immersion sentence ({aid!r}, sentenceIndex={s_idx})")
        if not excerpt.startswith(expected_prefix):
            raise AssertionError(
                f"Excerpt prefix mismatch for ({aid!r}, {s_idx}): "
                f"expected prefix {expected_prefix!r}, got {excerpt[:60]!r}"
            )
        if g_uid not in valid_g_units:
            raise AssertionError(f"Invalid grammarUnitId {g_uid!r}")
        if len(note_zh.strip()) < 18:
            raise AssertionError(f"({aid}, {s_idx}): anchorNoteZh must be >= 18 chars")

        covered_articles[aid] = covered_articles.get(aid, 0) + 1
        covered_g_units.add(g_uid)
        out.append(
            {
                "articleId": aid,
                "sentenceIndex": s_idx,
                "sentenceExcerpt": excerpt,
                "grammarUnitId": g_uid,
                "anchorNoteZh": note_zh.strip(),
            }
        )

    missing_articles = sorted(all_article_ids - set(covered_articles))
    under_two = [aid for aid, cnt in covered_articles.items() if cnt < 2]
    missing_g = sorted(valid_g_units - covered_g_units)
    if missing_articles or under_two or missing_g:
        raise AssertionError(
            f"Immersion anchor coverage incomplete: missing_articles={missing_articles}, "
            f"under_two={under_two}, missing_g={missing_g}"
        )
    return out


IMMERSION_GRAMMAR_ANCHORS: List[Dict[str, Any]] = _build_immersion_grammar_anchors()
