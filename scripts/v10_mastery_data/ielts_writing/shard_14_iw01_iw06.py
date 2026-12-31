# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Writing Mastery Shard (`shard_14_iw01_iw06.py`)
==================================================================================

Target Pack: `ielts_writing_course`
Units Covered (6):
  - IW01 (`L5.1`): Task 1 Intro Clause/Phrase Restructuring & Band 7.0+ Macroscopic Overall
  - IW02 (`L5.2`): Task 1 Dynamic Trend Charts (Dual Syntax, Trajectory Grouping, Preposition Math)
  - IW03 (`L5.3`): Task 1 Static Proportion Charts & Mixed Dual-Chart Architecture (`P1-04`)
  - IW04 (`L5.4`): Task 1 Historical & Planned Comparison Maps (`P1-04`)
  - IW05 (`L5.5`): Task 1 Industrial Manufacturing & Natural Cycle Process Diagrams (`P1-04`)
  - IW06 (`L5.6`): Task 2 Prompt Qualifier Locking, Clear TR Position & Academic Hedging
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

SHARD_DIR = Path(__file__).resolve().parent
MASTERY_ROOT = SHARD_DIR.parent
if str(MASTERY_ROOT) not in sys.path:
    sys.path.insert(0, str(MASTERY_ROOT))

from _shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_surgery_point,
    make_variant,
)

SHARD_ID: str = "shard_14_iw01_iw06"
TARGET_PACK_KEY: str = "ielts_writing_course"

SRC: Dict[str, str] = default_v10_source("self_generated")

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "前往雅思写作实战工坊进行限时成文精批",
    "descriptionZh": "衔接完整图表/大作文真题级题库与在线四维评分精批闭环。",
    "targetHash": "#/benchmark/ielts/writing",
    "estimatedMinutes": 20,
}


def _build_dictogloss_paragraph(
    para_id: str,
    role: str,
    zh_summary: str,
    text: str,
    blank_specs: Sequence[Tuple[str, str, str]],
) -> Dict[str, Any]:
    """
    Deterministically computes 0-based `[start, end)` character offsets for
    `dictogloss.paragraph.blanks` in left-to-right non-overlapping order.
    """
    if not (8 <= len(blank_specs) <= 12):
        raise ValueError(f"{para_id}: dictogloss requires 8..12 blanks, got {len(blank_specs)}")
    blanks: List[Dict[str, Any]] = []
    cursor = 0
    for idx, (answer, kind, zh_gloss) in enumerate(blank_specs):
        pos = text.find(answer, cursor)
        if pos == -1:
            raise ValueError(
                f"{para_id}: blank #{idx} answer {answer!r} not found in text after offset {cursor}"
            )
        end = pos + len(answer)
        if text[pos:end] != answer:
            raise ValueError(f"{para_id}: substring mismatch for {answer!r}")
        blanks.append(
            {
                "start": pos,
                "end": end,
                "answer": answer,
                "kind": kind,
                "zh": zh_gloss,
            }
        )
        cursor = end
    return {
        "paraId": para_id,
        "role": role,
        "zhSummary": zh_summary,
        "text": text,
        "blanks": blanks,
    }


# =============================================================================
# 1. IW01 — Task 1 Intro Restructuring & Macroscopic Overall Formula
# =============================================================================
_IW01_BEFORE = (
    "The graph below shows the percent of commuters used three transport tools in the UK "
    "between 2000 to 2020. In my opinion, rail and metro commuters rose from 14.2% to 38.6%, "
    "and private cars dropped to 41.5% because fuel prices became too high."
)
_IW01_AFTER = (
    "The line graph compares the proportion of UK commuters travelling by three modes of "
    "transport over a twenty-year period between 2000 and 2020. Overall, ridership on rail "
    "and metro lines grew markedly over the two decades, whereas private car use declined "
    "steadily despite remaining the single most common commuting mode."
)

IW01: Dict[str, Any] = {
    "unitId": "IW01",
    "atomId": "atom:ielts:writing_iw01",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 1,
    "code": "IW01",
    "titleZh": "Task 1 破局首段改写与高分宏观综述（Overall 铁律：抓极值拐点、禁列孤立数字）",
    "subtitleZh": "戒掉生硬逐词替换导致的中式英语：用从句/名词化重构首段，用零数字零臆测双核公式锁定 TA 7+ 起评线",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么首段把每个词都换了近义词、Overall 抄满了精确百分比，Task Achievement 却死活卡在 5.5？",
        "scenarioContextZh": "两大典型死穴：① 首段机械一对一查词典换词（把 below 换成 beneath、people 换成口语词 folks），既滑稽又常引发双谓语；② Overall 堆砌孤立小数或脑补场外原因，被考官直接判定为 no clear overview（TA 封顶 5 分）。",
        "contrastivePair": {
            "wrongSentence": (
                "The chart beneath demonstrates the percent of folks used solar energy, and overall "
                "it rose from 4.2% to 21.8% because of green subsidies."
            ),
            "wrongNoteZh": "生硬拼凑 beneath / folks 口语怪词，percent of folks used 触发双谓语，且在 Overall 报精确小数并虚构政策补贴原因。",
            "rightSentence": (
                "The line graph compares the proportion of households utilising solar power between 2005 "
                "and 2020. Overall, solar adoption grew substantially, narrowing the gap with conventional fuels."
            ),
            "rightNoteZh": "删去方位词，用名词短语 + 分词后置定语完成句法级改写；Overall 零具体数字、零场外脑补，精准提炼主趋势与差距收敛。",
        },
        "cognitiveInsightZh": "高分首段改写靠“句法降级/升级”（从句变名词短语或分词定语），绝不靠生僻词硬替；高分 Overall 坚守“双核三零”——抓 2 个宏观特征（总走势分化 + 极值/交点），零孤立数字、零场外原因、零主观评论词。",
        "entryQuickCheck": make_quick_check(
            "iw01_s1_qc",
            "根据雅思写作 Task 1 官方 TA 评分标准，下列哪项是 Band 7.0+ Overall 段必须严格遵守的准则？",
            "提炼全图最显著的 2 个宏观走势分化或极值反超特征，全程不堆砌具体数字与图表外成因",
            [
                (
                    "把图表起点年与终点年的全部精确小数依次罗列一遍，确保考官看到数据精确度",
                    "把细节段才该呈现的孤立小数塞进 Overall，会抹杀宏观概括与细节支撑的段落边界。",
                    "ielts:task1_overview",
                ),
                (
                    "结合常识深入剖析数据暴涨背后的国家补贴政策、通货膨胀或疫情冲击等社会成因",
                    "Task 1 属于纯客观图表报告，任何图面未标注的外部政治经济原因一律按跑题冗余扣分。",
                    "ielts:task1_speculation",
                ),
                (
                    "把题干每个单词逐一替换成冷门大词，并用 In my personal view 隆重引出总体结论",
                    "逐词硬替极易产出中式怪句，且客观图表报告严禁使用 In my personal view 等主观表态语。",
                    "ielts:task1_intro_paraphrase",
                ),
            ],
            "Band 7+ Overview 的核心使命是脱离局部数字，呈现全图最高维度的趋势对比、主导极值或交点反超，且严守客观边界。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw01_sl1_intro_restructure",
                "branchTag": "intro_restructure",
                "badge": "写作机制 1 · 首段句法重构",
                "headlineZh": "拒绝生硬一对一换词：用“疑问从句 ⇄ 名词化短语 + 分词后置定语”重构首段",
                "explanationZh": "遇到 'The graph below shows how much money people spent on...'，千万别逐词硬替成 '*The chart beneath displays how many coins folks consumed...'！正确做法是删掉试卷方位词 below，将动词从句整体名词化为 expenditure on...，或将定语从句 who commuted 降级为分词短语 commuting by...，严守全句单一限定谓语。",
                "formulaText": "The [chart] compares [noun phrase + V-ed/V-ing modifier] across [scope] over a [N]-year period between [Y1] and [Y2].",
                "contrastivePair": {
                    "wrongSentence": "The bar chart beneath displays how many cash kids consumed on video games between 2010 to 2020.",
                    "wrongNoteZh": "beneath / kids 语域失当，consumed cash 搭配荒谬，且 between...to 介词杂交错误。",
                    "rightSentence": "The bar chart compares average annual expenditure by school-aged children on electronic games over a ten-year period between 2010 and 2020.",
                    "rightNoteZh": "删去 below，how much money was spent 整体升格为 average annual expenditure，介词配对 between...and 严丝合缝。",
                },
                "microCheck": make_quick_check(
                    "iw01_s2_qc1",
                    "原题干：'The line graph below shows the percentage of electricity that was generated from renewable sources in four countries from 2005 to 2020.' 哪句首段改写最地道？",
                    "The line graph compares the proportion of electricity produced from renewable sources across four nations between 2005 and 2020.",
                    [
                        (
                            "The line graph beneath demonstrates the percent of power was created from green origins in four lands from 2005 to 2020.",
                            "beneath / green origins / lands 属于机械查词典产出的怪异搭配，且 demonstrates... was created 构成双谓语。",
                            "ielts:task1_intro_paraphrase",
                        ),
                        (
                            "The line graph below compares the number of renewable electricity produced across four European nations between 2005 to 2020.",
                            "保留了试卷方位词 below，对不可数名词 electricity 误用 the number of，且 between...to 搭配错误。",
                            "core:articles_uncountable",
                        ),
                        (
                            "From the line graph, we can clearly see how renewable electricity developed across four countries over fifteen years.",
                            "套用口语化主语 we can clearly see，且笼统写 how renewable electricity developed 丢失了“发电量占比（proportion）”这一核心计量维度。",
                            "ielts:task1_intro_paraphrase",
                        ),
                    ],
                    "删掉方位词 below，把定语从句 that was generated 降级为过去分词 produced 作后置定语，并用 the proportion of 精准替代 the percentage of。",
                ),
            },
            {
                "sliceId": "iw01_sl2_overall_extremes",
                "branchTag": "overall_extremes",
                "badge": "写作机制 2 · Overall 双核极值拐点",
                "headlineZh": "Band 7+ Overall 双核公式：宏观走势极性分化 + 主导极值或反超拐点（零孤立数字）",
                "explanationZh": "只写一句“有的升有的降”过于单薄；把 14.2%、38.6% 塞进 Overall 又退化成细节流水账。高分双核公式要求：前半句按趋势方向切出阵营分化（A 与 B 攀升，而 C 萎缩），后半句锁定王座归属（谁始终霸榜第一，或谁在中途完成反超跃居首位）。",
                "formulaText": "Overall, [Group A] followed an upward trajectory, whereas [Group B] contracted; notably, [X] overtook [Y] to become the dominant category.",
                "contrastivePair": {
                    "wrongSentence": "Overall, rail freight was 19% in 2000, rose to 28% in 2010, and reached 44% in 2020, while road freight was 39%.",
                    "wrongNoteZh": "连续报出四个年份与精确百分比，把宏观综述写成了机械报数员的流水账。",
                    "rightSentence": "Overall, rail freight volume expanded substantially over the two decades, eventually overtaking road haulage as the primary freight mode.",
                    "rightNoteZh": "全程零阿拉伯数字，一句话浓缩“铁路货运大幅扩张 + 期末反超公路登顶”两大核心图景。",
                },
                "microCheck": make_quick_check(
                    "iw01_s2_qc2",
                    "某动态折线图显示 2000–2020 年间：线上购物占比持续飙升并在 2016 年反超实体百货跃居第一，邮购目录则一路萎缩垫底。哪句 Overall 最稳拿 7.5 分？",
                    "Overall, online retail surged to overtake department stores as the top channel, whereas mail-order sales declined steadily to last place.",
                    [
                        (
                            "Overall, online retail rose from 8.5% in 2000 to 46.2% in 2016 and 58.9% in 2020, whereas mail-order catalogues fell sharply from 19.4% to 3.1%.",
                            "在 Overall 段密集堆砌五个精确小数点，把细节支撑与宏观概括混为一谈，违反 TA 7 分准则。",
                            "ielts:task1_overview",
                        ),
                        (
                            "Overall, the line graph clearly illustrates three distinct retail shopping channels over a twenty-year period from 2000 to 2020 in detail.",
                            "只复述了图上有三条线和年份跨度，未提炼任何升降走势或高低排位，属于零信息量的空洞模板句。",
                            "ielts:task1_overview",
                        ),
                        (
                            "Overall, all three retail channels fluctuated wildly throughout the twenty-year period before reaching a dramatic peak at the end.",
                            "套用空泛模板词 fluctuated wildly 却与图面“一升两降”的清晰单向走势严重不符，直接触发数据失真扣分。",
                            "ielts:task1_overview",
                        ),
                    ],
                    "零数字同时锁定“线上飙升反超百货夺冠”与“邮购持续下滑垫底”一正一反双重宏观格局，信息密度与抽象度俱佳。",
                ),
            },
            {
                "sliceId": "iw01_sl3_overall_objectivity",
                "branchTag": "overall_objectivity",
                "badge": "写作机制 3 · 客观语域禁区",
                "headlineZh": "严守 Task 1 客观报告红线：零场外成因脑补、零主观表态词、零预测外推",
                "explanationZh": "Task 1 考的是“精准转译图面事实”，绝非议论文！凡是图表中未印出的政策、科技、环保意识原因（because smartphones are convenient / due to carbon taxes），以及 In my opinion / Personally / We should 等主观词，写上一句就会破坏学术报告客观性并拉低 TA。",
                "formulaText": "严禁：In my opinion / because of [external cause] | 必用：Overall, / It is noticeable that [purely visual pattern].",
                "contrastivePair": {
                    "wrongSentence": "In conclusion, people abandoned coal because environmental laws became strict, so renewable power will reach 100% soon.",
                    "wrongNoteZh": "误用议论文结尾词 In conclusion，捏造“环保法变严”场外原因，还擅自对未来做 100% 的主观外推预测。",
                    "rightSentence": "Overall, it is evident that energy production shifted decisively away from coal towards renewable sources over the period shown.",
                    "rightNoteZh": "严格限定在 over the period shown 图面时间范围内，客观刻画能源结构由煤向可再生能源的结构性转移。",
                },
                "microCheck": make_quick_check(
                    "iw01_s2_qc3",
                    "审阅以下四句 Task 1 Overall 草稿，哪一句完全守住了“零场外臆测、零主观评论”的学术客观红线？",
                    "Overall, municipal waste recycling expanded across all four cities, with Stockholm consistently recording the highest proportion.",
                    [
                        (
                            "Overall, municipal waste recycling expanded across all four cities because northern European citizens possess stronger green awareness.",
                            "凭空脑补图表中根本不存在的“北欧公民环保意识更强”因果解释，违反 Task 1 客观事实边界。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "In my personal opinion, Stockholm performed impressively in waste recycling, and other cities ought to learn from its success.",
                            "夹杂 In my personal opinion 主观评价与 ought to 政策建议，把客观数据报告写成了社论倡议书。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "Overall, recycling rates climbed steadily until 2020, suggesting that municipal landfill waste will continue falling over the next decade.",
                            "脱离图表给定终点 2020 年，擅自对未来十年作出趋势延续预测，违背了仅限图面统计周期的客观边界。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "仅陈述“四城回收率普遍上升 + 斯德哥尔摩始终居首”两项纯视觉可验证的宏观事实，不越雷池半步。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw01_bac_commuter_overview",
            "title": "英国通勤方式二十年变迁图：首段 + Overall 从 5.5 到 7.5 逐刀手术",
            "promptContextZh": "图表题干：The graph below shows the percentage of commuters using three modes of transport in the UK from 2000 to 2020.（地铁铁路大幅上升；私家车持续下滑但期末仍居第一。）",
            "beforeLabel": "Band 5.5 照抄方位词 + 双谓语 + 数字原因混杂原稿",
            "draftBefore": _IW01_BEFORE,
            "afterLabel": "Band 7.5 句法重构 + 双核零数字综述稿",
            "draftAfter": _IW01_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw01_sp1",
                    _IW01_BEFORE,
                    _IW01_AFTER,
                    "The graph below shows the percent of commuters used",
                    "The line graph compares the proportion of UK commuters travelling",
                    "LR + GRA 首段重构与双谓语消除",
                    "照抄试卷词 below，误用 the percent of + 名词，且 shows ... commuters used 构成无连词双谓语硬伤。",
                    "删去方位词，明确图表类型 line graph，用 compares the proportion of + 现在分词 travelling 后置修饰消除双谓语。",
                ),
                make_surgery_point(
                    "iw01_sp2",
                    _IW01_BEFORE,
                    _IW01_AFTER,
                    "three transport tools in the UK between 2000 to 2020.",
                    "by three modes of transport over a twenty-year period between 2000 and 2020.",
                    "LR 学术搭配与时间介词配对",
                    "transport tools 属于中式直译词汇，且 between 2000 to 2020 犯了常见的时间介词杂交错误。",
                    "升级为学术固定搭配 by three modes of transport，并补全 over a twenty-year period between 2000 and 2020。",
                ),
                make_surgery_point(
                    "iw01_sp3",
                    _IW01_BEFORE,
                    _IW01_AFTER,
                    "In my opinion, rail and metro commuters rose from 14.2% to 38.6%,",
                    "Overall, ridership on rail and metro lines grew markedly over the two decades,",
                    "TA 综述禁主观与孤立小数",
                    "违规使用议论文短语 In my opinion，并在 Overall 段直接罗列 14.2% 到 38.6% 的局部精确小数。",
                    "用标准路标词 Overall, 领起，剥离具体数字，以 ridership on rail and metro lines 概括二十年显著增长趋势。",
                ),
                make_surgery_point(
                    "iw01_sp4",
                    _IW01_BEFORE,
                    _IW01_AFTER,
                    "and private cars dropped to 41.5% because fuel prices became too high.",
                    "whereas private car use declined steadily despite remaining the single most common commuting mode.",
                    "TA 禁脑补成因 + 补极值洞察",
                    "再次报出孤立数字 41.5%，凭空捏造“燃油涨价”场外原因，却漏掉了“私家车虽降仍居首位”的关键极值。",
                    "删去油价臆测与小数，用 whereas + despite remaining... 同时点明“持续下滑但首要地位未变”。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "compares the proportion of",
                    "zh": "对比了……所占的比例（搭配分词后置定语）",
                    "exampleEn": "The line graph compares the proportion of urban commuters travelling by rail across four European capitals.",
                    "exampleZh": "该折线图对比了四座欧洲首都乘坐轨道交通出行的城市通勤者比例。",
                },
                {
                    "phrase": "over a twenty-year period between ... and ...",
                    "zh": "在……至……这二十年期间（连字符复合定语用单数 year）",
                    "exampleEn": "Household spending on digital subscriptions grew steadily over a twenty-year period between 2002 and 2022.",
                    "exampleZh": "在 2002 至 2022 年这二十年期间，家庭在数字订阅服务上的支出稳步增长。",
                },
                {
                    "phrase": "despite remaining the single most common ...",
                    "zh": "尽管仍是占比最高/最普遍的单一……（极值让步神句）",
                    "exampleEn": "Coal generation contracted noticeably over the decade despite remaining the single most common electricity source.",
                    "exampleZh": "尽管煤炭仍是占比最高的单一电力来源，但煤电产量在这十年间明显萎缩。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw01_s3_d1",
                "tierLabel": "locate",
                "branchTag": "intro_restructure",
                "errorTags": ["ielts:task1_intro_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "首段句法级改写 vs 词典逐词硬替识别",
                    "questions": [
                        make_mcq_question(
                            "iw01_s3_d1_q1",
                            "题干：'The table below gives information about how much water was used by three sectors in five countries in 2020.' 哪句首段改写既自然准确又避免了生硬换词？",
                            "The table compares freshwater consumption across agricultural, industrial, and domestic sectors in five nations in 2020.",
                            [
                                (
                                    "The chart underneath provides details concerning how much liquid was consumed by three departments in five nations in 2020.",
                                    "underneath / liquid / departments 属于机械查词典产出的失当替换，偏离了淡水消耗（freshwater consumption）与经济部门（sectors）的学术搭配。",
                                    "ielts:task1_intro_paraphrase",
                                ),
                                (
                                    "The table below compares the number of water was consumed across three sectors in five countries during 2020.",
                                    "未删试卷词 below，对不可数名词 water 误用 the number of，且 compares... was consumed 构成双谓语。",
                                    "core:double_verb",
                                ),
                                (
                                    "According to the table below, five countries wasted an enormous quantity of precious water across three sectors in 2020.",
                                    "保留了 below，且擅自把中立的“用水量（used）”歪曲为带有贬义主观评判的“浪费巨量水（wasted）”。",
                                    "ielts:task1_speculation",
                                ),
                            ],
                            "将 how much water was used 句法名词化为 freshwater consumption，并删去 below、用 compares 统领全局，简洁地道。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw01_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "overall_extremes",
                "errorTags": ["ielts:task1_overview"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Overall 宏观极值与反超拐点双题辨析",
                    "questions": [
                        make_mcq_question(
                            "iw01_s3_d2_q1",
                            "某折线图展示 1995–2020 年三国毕业生起薪变化：甲国起步最低但一路猛涨并在 2012 年反超乙丙跃居第一；乙丙两国仅温和微升。最佳 Overall 是？",
                            "Overall, graduate salaries rose in all three nations, yet Country A grew fastest to overtake the others as the top market.",
                            [
                                (
                                    "Overall, Country A started at 18,400 pounds in 1995, passed 29,500 pounds in 2012, and reached 38,200 pounds at the end of 2020.",
                                    "在 Overall 中连续堆砌三个年份与精确英镑金额，沦为细节报账，且完全漏掉了乙丙两国的参照走势。",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "Overall, graduate salaries fluctuated unpredictably across the three nations because tech industries boomed in Country A.",
                                    "既违背“三国均上升”的事实胡乱套用 fluctuated，又违规编造了“科技业繁荣”的图表外原因。",
                                    "ielts:task1_speculation",
                                ),
                                (
                                    "Overall, we can clearly see three separate lines showing starting salaries for university graduates from 1995 to 2020.",
                                    "只描述图面有三条折线及统计起止年份，完全没有提炼“普遍上涨”或“甲国反超居首”的实质数据特征。",
                                    "ielts:task1_overview",
                                ),
                            ],
                            "先抓共性大势（三国均升），再用 yet 切出最大亮点（甲国增速最快并完成反超登顶），零数字却画面感极强。",
                        ),
                        make_mcq_question(
                            "iw01_s3_d2_q2",
                            "为什么官方评分标准将“在 Overall 段罗列一串具体百分比”视为阻断 TA 7 分的高危病灶？",
                            "因为具体数字会淹没宏观走势与极值关系，使考官无法看到作者从局部细节中提炼全局规律的抽象概括能力。",
                            [
                                (
                                    "因为雅思小作文整篇文章从头到尾都绝对禁止出现任何阿拉伯数字或百分比符号，必须全部改写成文字分数",
                                    "错把 Overall 的“禁数字铁律”扩大到了全文——主体细节段（Body 1/2）恰恰必须引用精确数字来支撑趋势！",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "因为只要在 Overall 段写出任何数字，字数统计时这些数字所在句子就会被考官直接从总词数中扣除",
                                    "评分规则中并不存在“含数字句子扣除字数”的规定，真正扣分点在于缺少清晰的宏观综述（clear overview）。",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "因为 Overall 段必须专门用来探讨数据变化背后的历史成因与政策建议，写数字会挤占议论空间",
                                    "Task 1 全文严禁探讨历史成因或提出政策建议，Overall 的唯一职责是概括图面宏观趋势与极值。",
                                    "ielts:task1_speculation",
                                ),
                            ],
                            "Overview 考察宏观归纳（macroscopic synthesis），细节段考察数据支撑（data support）；分工混淆会导致 TA 卡在 5–6 分。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw01_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "intro_restructure",
                "errorTags": ["core:double_verb", "ielts:task1_intro_paraphrase"],
                "drill": make_spot_and_fix_choice(
                    "iw01_s3_d3_spot",
                    "该柱状图对比了 2010 年至 2020 年间四个欧洲港口处理的集装箱货运量。",
                    [
                        "The bar chart",
                        "compares the volume of",
                        "container cargo was handled",
                        "at four European ports",
                        "between 2010 and 2020.",
                    ],
                    2,
                    "container cargo handled",
                    [
                        (
                            "container cargo handling",
                            "货物是“被港口处理”的承受者，误用主动现在分词颠倒了被动语义逻辑。",
                            "core:passive_voice",
                        ),
                        (
                            "container cargo handles",
                            "一般现在时三单动词与句首谓语依然形成无连词双谓语冲突，且主被动颠倒。",
                            "core:double_verb",
                        ),
                        (
                            "the number of cargo was handled",
                            "既未消除助动词造成的双谓语硬伤，又对不可数名词误用了修饰可数复数的量词。",
                            "core:articles_uncountable",
                        ),
                    ],
                    "The bar chart compares the volume of container cargo handled at four European ports between 2010 and 2020.",
                    "句首已有唯一限定谓语 compares，后方应删去助动词 was，仅保留过去分词作后置定语表被动。",
                    grammar_hint="主句谓语动词已经出现，请检查介词宾语后方是否多写了系动词导致双谓语冲突。",
                    error_tag="core:double_verb",
                ),
            },
            {
                "drillId": "iw01_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "overall_objectivity",
                "errorTags": ["ielts:task1_speculation"],
                "drill": make_spot_and_fix_choice(
                    "iw01_s3_d4_spot",
                    "总体而言，远程办公比例在十年间显著上升，而传统全职坐班比例则稳步缩减。",
                    [
                        "Overall,",
                        "remote working proportions climbed markedly,",
                        "whereas full-time office attendance",
                        "contracted steadily",
                        "because companies wanted to save office rent.",
                    ],
                    4,
                    "over the ten-year period.",
                    [
                        (
                            "due to the high cost of downtown buildings.",
                            "换汤不换药地继续捏造图面未提供的写字楼租金成因，依旧触发场外臆测扣分。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "which in my view improved staff happiness.",
                            "在客观图表综述末尾违规塞入个人主观评价与幸福感猜测，严重偏离学术报告语域。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "dropping from 78.4% in 2012 to 51.9% in 2022.",
                            "虽然消除了原因臆测，却在宏观综述句尾倾倒精确到小数点后的孤立数字细节。",
                            "ielts:task1_overview",
                        ),
                    ],
                    "Overall, remote working proportions climbed markedly, whereas full-time office attendance contracted steadily over the ten-year period.",
                    "删去凭空编造的“省房租”原因状语从句，换回纯客观的时间范围状语收束全句。",
                    grammar_hint="检查句末是否违规添加了图表中并未标注的企业动机与商业原因解释。",
                    error_tag="ielts:task1_speculation",
                ),
            },
            {
                "drillId": "iw01_s3_d5",
                "tierLabel": "transform",
                "branchTag": "overall_extremes",
                "errorTags": ["ielts:task1_overview"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "数据对比/工序衔接组装",
                    "theme": "Task 1 动态图双核 Overall（趋势分化 + 期末反超）组装",
                    "zhChain": [
                        "宏观路标：总体而言，移动支付普及率大幅攀升",
                        "极性对比：而现金交易占比持续萎缩",
                        "拐点定调：并在统计期末被电子钱包正式反超",
                    ],
                    "sentenceTemplate": (
                        "____, mobile payment adoption climbed sharply, ____ cash transactions "
                        "declined steadily and were ____ by digital wallets before the end of the period."
                    ),
                    "wordBank": ["Overall", "whereas", "overtaken", "Personally", "because", "fluctuated"],
                    "expectedSlots": ["Overall", "whereas", "overtaken"],
                    "fullModelSentence": (
                        "Overall, mobile payment adoption climbed sharply, whereas cash transactions "
                        "declined steadily and were overtaken by digital wallets before the end of the period."
                    ),
                },
            },
            {
                "drillId": "iw01_s3_d6",
                "tierLabel": "transform",
                "branchTag": "overall_objectivity",
                "errorTags": ["ielts:task1_overview", "ielts:task1_intro_paraphrase"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "首段与零数字 Overall 核心学术骨架选词补全",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Analyst Briefing: A strong Task 1 opening compares the proportion of public transport "
                        "journeys across cities without copying exam directions. Its overview highlights an upward "
                        "trajectory in rail ridership while noting that bus travel remained the dominant mode."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "wordBank": [
                        "proportion",
                        "upward trajectory",
                        "dominant",
                        "personally",
                        "subsidies",
                    ],
                    "template": (
                        "The chart compares the ____ of public transport journeys across three cities. "
                        "Overall, rail ridership followed an ____, even though bus travel remained the ____ mode throughout."
                    ),
                    "answers": [["proportion"], ["upward trajectory"], ["dominant"]],
                    "explanation": "首段用 compares the proportion of 替代 shows the percentage of；Overall 用 upward trajectory（上升轨迹）与 dominant（占主导地位的）提炼趋势和极值，零数字零臆测。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw01_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "overall_objectivity",
                "errorTags": ["ielts:task1_overview", "ielts:task1_speculation"],
                "drill": make_spot_and_fix_choice(
                    "iw01_s4_d1_spot",
                    "总体而言，高铁客运量显著攀升，并在统计期末取代国内航班成为最主要的城际出行方式。",
                    [
                        "Overall,",
                        "high-speed rail ridership climbed substantially,",
                        "overtaking domestic flights",
                        "as the primary intercity travel mode",
                        "thanks to generous state ticket subsidies.",
                    ],
                    4,
                    "by the end of the surveyed period.",
                    [
                        (
                            "because passengers disliked airport security delays.",
                            "同样属于离开图面数据、主观揣测旅客心理与安检延误的违规原因脑补。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "reaching exactly 47.8% compared with 31.2% in 2020.",
                            "把属于细节段的两个精确小数塞进宏观综述收尾，破坏了 Overview 的抽象概括层级。",
                            "ielts:task1_overview",
                        ),
                        (
                            "and this trend will likely continue over the next decade.",
                            "脱离图表统计终点对未来十年作出无依据的主观外推预测，违背 Task 1 仅陈述图面周期事实的客观准则。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "Overall, high-speed rail ridership climbed substantially, overtaking domestic flights as the primary intercity travel mode by the end of the surveyed period.",
                    "剔除“政府票价补贴”场外原因臆测，改用客观图表时间边界状语收束反超节点。",
                    grammar_hint="综述段句尾误入了图面未提供的财政原因解释，请替换为纯客观的时间节点状语。",
                    error_tag="ielts:task1_speculation",
                ),
            },
            {
                "drillId": "iw01_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "intro_restructure",
                "errorTags": ["ielts:task1_intro_paraphrase", "ielts:task1_overview"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 1 句法重构首段 + 零数字双核 Overall 实战产出",
                    "taskType": "task1_overview",
                    "prompt": (
                        "The line graph below shows the percentage of household electricity generated from four "
                        "sources (coal, natural gas, wind, and solar) in a European country from 2000 to 2020. "
                        "Write a cohesive Introduction and a Band 7.0+ Overall paragraph (80–120 words; include "
                        "ZERO specific percentages and ZERO external causes in your Overall)."
                    ),
                    "chartSpec": {
                        "chartType": "line",
                        "title": "Household Electricity Generation by Source (2000–2020, %)",
                        "xLabels": ["2000", "2005", "2010", "2015", "2020"],
                        "series": [
                            {"name": "Coal", "values": [54, 46, 35, 24, 14]},
                            {"name": "Natural Gas", "values": [34, 36, 37, 35, 32]},
                            {"name": "Wind", "values": [9, 14, 21, 30, 39]},
                            {"name": "Solar", "values": [3, 4, 7, 11, 15]},
                        ],
                    },
                    "mustUse": ["proportion", "Overall", "whereas"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": (
                        "The line graph compares the proportion of residential electricity produced from four "
                        "distinct energy sources in a European nation over a twenty-year period between 2000 "
                        "and 2020. Overall, power generation shifted markedly away from fossil fuels towards "
                        "renewables throughout the two decades. Wind and solar output both followed a sustained "
                        "upward trajectory, whereas coal-fired electricity experienced a steep contraction and "
                        "natural gas remained relatively stable. Notably, wind power overtook both coal and gas "
                        "to become the single largest source of household electricity by the end of the period."
                    ),
                    "checklist": [
                        "首段已删去试卷词 below，并用 compares the proportion of... produced from... 完成无双谓语的句法重构",
                        "Overall 独立以路标词领起，全程零具体百分比数字、零环保法案或补贴等场外原因脑补",
                        "完整覆盖两大宏观洞察：可再生升 vs 煤电骤降天然气平稳的走势分化，以及风电期末反超登顶的拐点",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw01_1",
                "cardType": "rule",
                "ruleTitleZh": "Task 1 首段句法重构铁律（禁逐词硬替、删 below、分词消双谓语）",
                "coreFormula": "The [chart] compares [the proportion/volume of + N + V-ed/V-ing] across [scope] between [Y1] and [Y2].",
                "pitfallSummaryZh": "三大雷区：① 照抄试卷方位词 below 或硬替为 beneath；② shows the percent of people used 双谓语；③ between 2000 to 2020 介词杂交。",
                "remediationRoute": {
                    "unitId": "IW01",
                    "atomId": "atom:ielts:writing_iw01",
                    "stageIndex": 2,
                    "sliceId": "iw01_sl1_intro_restructure",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW01&stage=2",
                    "labelZh": "回看 IW01 首段句法重构与双谓语消除切片",
                },
                "variants": [
                    make_variant(
                        "iw01_dep1_v1",
                        "改写题干 'The chart below shows how much freight was transported by rail in three countries from 2000 to 2015.' 最规范的是？",
                        "The chart compares rail freight volume transported across three nations between 2000 and 2015.",
                        [
                            (
                                "The chart beneath demonstrates how many goods were carried by trains in three lands between 2000 to 2015.",
                                "beneath / lands 属生硬查词典错配，且 between...to 违反了固定介词配对规则。",
                                "ielts:task1_intro_paraphrase",
                            ),
                            (
                                "The chart below compares the volume of freight was transported by rail across three nations from 2000 to 2015.",
                                "未删掉试卷词 below，且 compares... was transported 在同一简单句内造成了双谓语错误。",
                                "core:double_verb",
                            ),
                            (
                                "The chart compares the number of rail freight transported across three countries from 2000 and 2015.",
                                "freight 为不可数名词，不能用 the number of 修饰，且后半句出现了 from...and 介词错配。",
                                "core:articles_uncountable",
                            ),
                        ],
                        "删去 below，将 how much freight 名词化为 rail freight volume，过去分词 transported 作后置定语，between...and 严谨配对。",
                        example_sentence="The chart compares rail freight volume transported across three nations between 2000 and 2015.",
                        example_zh="该图对比了 2000 至 2015 年间三国通过铁路运输的货运量。",
                    ),
                    make_variant(
                        "iw01_dep1_v2",
                        "面对题干中的 'the percentage of university graduates who worked in engineering'，下列哪种短语降级改写既精炼又零语法硬伤？",
                        "the proportion of university graduates employed in the engineering sector",
                        [
                            (
                                "the percent of college finishers were working inside engineering positions",
                                "percent 不能直接替代名词 proportion 加 of，且 were working 会与主句谓语撞成双谓语。",
                                "core:double_verb",
                            ),
                            (
                                "the number of university graduates who working in engineering fields",
                                "把原题“百分比（percentage）”偷换成了“绝对人数（the number of）”，且定语从句 who working 缺助动词。",
                                "ielts:task1_intro_paraphrase",
                            ),
                            (
                                "how many percentage of scholars laboured at engineering departments",
                                "how many percentage 语法不通，且 scholars / laboured 属于严重偏离原意的生硬词典替换。",
                                "ielts:task1_intro_paraphrase",
                            ),
                        ],
                        "用 the proportion of 对应 the percentage of，并将定语从句 who worked 降级为过去分词短语 employed in...，杜绝双谓语。",
                        example_sentence="The bar chart compares the proportion of university graduates employed in the engineering sector.",
                        example_zh="该柱状图对比了受雇于工程行业的大学毕业生比例。",
                    ),
                    make_variant(
                        "iw01_dep1_v3",
                        "下列关于 Task 1 首段时间跨度状语的表达，哪一项在连字符单复数与介词搭配上 100% 无懈可击？",
                        "over a twenty-five-year period between 1995 and 2020",
                        [
                            (
                                "over a twenty-five-years period between 1995 to 2020",
                                "连字符前置复合定语中 year 必须用单数形式，且 between 后面严禁接介词 to。",
                                "core:verb_valency",
                            ),
                            (
                                "across twenty-five years starting from 1995 and ending and 2020",
                                "介词结构混乱，starting from 需配 to 而非重复叠加连词 and。",
                                "core:verb_valency",
                            ),
                            (
                                "during a twenty-five-years span from 1995 until to 2020",
                                "复合定语误加复数 -s，且 until 与 to 双时间介词叠床架屋造成语法错误。",
                                "core:verb_valency",
                            ),
                        ],
                        "前置连字符复合名词短语 a twenty-five-year period 严守单数 year，且 between 1995 and 2020 介词呼应规范。",
                        example_sentence="Urban tram ridership doubled over a twenty-five-year period between 1995 and 2020.",
                        example_zh="在 1995 至 2020 年这二十五年间，城市有轨电车客流量翻了一番。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw01_2",
                "cardType": "rule",
                "ruleTitleZh": "Band 7+ Overall 双核三零铁律（趋势极值双核 · 零数字零脑补零主观）",
                "coreFormula": "Overall, [阵营趋势分化], whereas [极值霸主 / 反超交点] (0 数字 + 0 because 场外原因 + 0 In my opinion).",
                "pitfallSummaryZh": "写具体百分比=沦为细节复读；写 because 政策/习惯原因=场外臆测扣分；只写图有几条线=无效空话模板。",
                "remediationRoute": {
                    "unitId": "IW01",
                    "atomId": "atom:ielts:writing_iw01",
                    "stageIndex": 2,
                    "sliceId": "iw01_sl2_overall_extremes",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW01&stage=2",
                    "labelZh": "回看 IW01 Band 7+ Overall 双核公式与手术对比卡",
                },
                "variants": [
                    make_variant(
                        "iw01_dep2_v1",
                        "某动态图统计四国十年间纸质报刊与数字新闻订阅率（数字端全面暴涨并全部反超纸媒，纸媒持续下滑）。哪句 Overall 最稳拿 Band 7.5？",
                        "Overall, digital news subscriptions surged in all four nations, overtaking print newspapers as they declined.",
                        [
                            (
                                "Overall, digital news rose from 12.4% to 67.8% in the UK and 15.1% to 71.3% in Sweden, while print dropped to 18.5%.",
                                "在宏观综述段堆砌五个精确百分比小数，丧失了从局部数值中提炼全局规律的概括功能。",
                                "ielts:task1_overview",
                            ),
                            (
                                "Overall, digital news overtook print newspapers because young readers prefer free smartphone apps over expensive paper.",
                                "擅自编造图表未提供的“年轻人偏爱免费手机应用”场外原因，触犯 Task 1 客观性红线。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "In my personal opinion, the chart clearly shows four countries changing their newspaper reading habits over ten years.",
                                "既违规使用了议论文主观短语 In my personal opinion，又未交代谁升谁降或谁反超谁的核心走向。",
                                "ielts:task1_overview",
                            ),
                        ],
                        "零数字、零原因臆测，一句话锁定“四国数字订阅普涨 + 全面反超持续衰退的纸媒”双核宏观洞察。",
                        example_sentence="Overall, digital news subscriptions surged across all four nations to overtake print newspapers.",
                        example_zh="总体而言，四国数字新闻订阅量全线激增，反超了纸质报刊。",
                    ),
                    make_variant(
                        "iw01_dep2_v2",
                        "若图表中某类别（如私家车通勤）虽然二十年间一路下滑，但到期末依然排在所有方式的第一名，Overall 最精准的高分表达是？",
                        "declined steadily over the two decades despite remaining the single most prevalent mode throughout",
                        [
                            (
                                "dropped from 61.3% in 2000 to 52.7% in 2010 and 44.1% in 2020 because of congestion charges",
                                "同时犯下“在 Overall 报三个精确小数”与“虚构拥堵费政策原因”两项致命失分错误。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "collapsed completely to become an unimportant minority choice by the end of the twenty-year period",
                                "忽视“期末仍居榜首”的极值事实，把温和下滑夸大为“彻底崩盘沦为少数”，造成严重数据失真。",
                                "ielts:task1_overview",
                            ),
                            (
                                "fluctuated wildly up and down every five years as drivers changed their personal commuting preferences",
                                "把清晰持续的单向下滑胡乱套用波动模板 fluctuated wildly，并揣测驾驶者个人偏好。",
                                "ielts:task1_overview",
                            ),
                        ],
                        "用 declined steadily 交代趋势方向，配合 despite remaining the single most prevalent mode 点破“虽降仍居首”的极值张力。",
                        example_sentence="Private car usage declined steadily despite remaining the single most prevalent mode throughout.",
                        example_zh="尽管私家车始终是最普遍的单一出行方式，但其使用率稳步下降。",
                    ),
                    make_variant(
                        "iw01_dep2_v3",
                        "审稿时发现同学在 Task 1 结尾段写了：'In conclusion, governments must invest more in solar power to protect our planet.' 应如何修正？",
                        "彻底删除整条主观倡议尾句；若首段后已写独立 Overall 段，则细节段写完即止，无需再加议论文式结尾。",
                        [
                            (
                                "保留政策建议内容不变，只需把句首的 In conclusion 替换成 To sum up 即可符合图表报告规范",
                                "问题根源不在于连接词，而在于 Task 1 绝对禁止出现 governments must... 等主观政策呼吁。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "在 must invest 后面补上图表最后一年的太阳能发电精确百分比，使主观倡议拥有数据支撑",
                                "无论是否附带数字，向政府提环保建议都属于大作文 Task 2 语域，写在小作文中必判跑题冗余。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "把 governments must 改成 I strongly believe citizens should，让呼吁对象更贴近日常生活体验",
                                "第一人称主观信念 I strongly believe... 更是 Task 1 的一级禁区，会直接拉低 TA 与语域得分。",
                                "ielts:task1_speculation",
                            ),
                        ],
                        "Task 1 只需“首段 + Overall + 2 个细节段”四段（或将 Overall 置于文末作纯客观总结），严禁写任何主观倡议型结尾。",
                        example_sentence="Overall, solar generation expanded fastest among all four energy sources over the surveyed period.",
                        example_zh="总体而言，在调查期内，太阳能发电在四种能源中扩张最快。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 2. IW02 — Task 1 Dynamic Trend Charts (Line / Bar / Time-Series Table)
# =============================================================================
_IW02_BEFORE = (
    "In 2005, fibre broadband was 12%. In 2010, it increased to 24%. In 2015, it increased "
    "dramatically and rose by 58%, and overtook DSL to become the biggest type. By contrast, "
    "dial-up internet experienced a sharply drop from 46% to 3%."
)
_IW02_AFTER = (
    "Starting at just 12% in 2005, fibre broadband doubled to 24% in 2010 before surging by "
    "34 percentage points to reach 58% in 2015, thereby overtaking DSL as the leading connection "
    "type. By contrast, dial-up access experienced a steep drop from 46% to a negligible 3%."
)

IW02: Dict[str, Any] = {
    "unitId": "IW02",
    "atomId": "atom:ielts:writing_iw02",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 2,
    "code": "IW02",
    "titleZh": "Task 1 动态趋势图（线图/柱图/时间表）：趋势梯度句型、超越拐点与按轨迹分组",
    "subtitleZh": "戒掉 In 2005... In 2010... 逐年报账：双轨句型切换、按走势阵营聚类分段与 to / by / at 介词精确算术",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.2"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么动态图每个拐点都写到了，GRA 和 TA 却双双卡在 5.5 分？",
        "scenarioContextZh": "阅卷官最怕看到两类“机械流水账”：① 连写六个 'In 2000... In 2005... In 2010...' 简单句，既不按上升/下降轨迹聚类，也毫无主从衔接；② 把“从 30% 涨到 45%”错写成 'rose by 45%'（净增成了 45%，期末变成 75%！），造成致命算术失真。",
        "contrastivePair": {
            "wrongSentence": (
                "In 2010 electric cars were 5%. In 2015 they rose to 14%. In 2020 they rose by 36%."
            ),
            "wrongNoteZh": "三个机械排比的年份短句毫无句式层次，且若 2020 年终点值为 36%，写成 rose by 36% 就把“终点（to）”错算成了“净增差值（by）”！",
            "rightSentence": (
                "Standing at merely 5% in 2010, electric vehicle sales nearly tripled to 14% by 2015 "
                "before surging by a further 22 percentage points to reach 36% in 2020."
            ),
            "rightNoteZh": "分词状语锚定起点，before + V-ing 串联加速段，严格区分终点 to 14% / reach 36% 与净增幅 by 22 percentage points。",
        },
        "cognitiveInsightZh": "动态图高分三支柱：① 句式双轨切换（主语 + 动词 + 副词 ⇄ 主语/时间 + experienced + 形容词 + 名词）；② 介词精确算术（stood at 起点/极值、rose to 终点、rose by 净增差额、an increase of 名词差额）；③ 分段按“轨迹阵营”（上升反超组 vs 下滑平稳组）而非按年份横切！",
        "entryQuickCheck": make_quick_check(
            "iw02_s1_qc",
            "图表显示某国风电占比在 2010 年为 15%，2020 年升至 40%。下列哪句的数据介词算术与句法完全正确？",
            "Wind power stood at 15% in 2010 before climbing by 25 percentage points to reach 40% in 2020.",
            [
                (
                    "Wind power stood by 15% in 2010 and then increased by 40% at the end of 2020.",
                    "静态锚点不能用 stood by，且从 15% 到 40% 净增幅是 25 个百分点，写 increased by 40% 会使终点误算为 55%。",
                    "ielts:task1_preposition_math",
                ),
                (
                    "Wind power experienced a dramatic rose from 15% until to 40% across the entire ten-year period.",
                    "形容词 dramatic 后必须接名词 rise（rose 是动词过去式），且 until to 双介词叠加错误。",
                    "ielts:task1_trend_syntax",
                ),
                (
                    "In 2010 wind power was 15%, in 2020 wind power was 40%, it grew very fast.",
                    "三个独立主句仅靠逗号硬拼成典型 Comma Splice（逗号粘连句），且词汇贫乏松散。",
                    "core:double_verb",
                ),
            ],
            "stood at 15% 锁起点，climbing by 25 percentage points 表精确差值（40 - 15 = 25），to reach 40% 锁终点，零算术歧义。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw02_sl1_dual_patterns",
                "branchTag": "trend_dual_syntax",
                "badge": "写作机制 1 · 双轨趋势句型与幅度梯度",
                "headlineZh": "告别全文 rose / fell 复读机：动词+副词轨 ⇄ experienced + 形容词+名词轨交替输出",
                "explanationZh": "连写三句 'X increased steadily. Y decreased sharply.' 无法突破 GRA 6 分。高分段落交替使用两套引擎：轨道 A 用动态谓语配程度副词（surged dramatically / dipped slightly）；轨道 B 将趋势名词化（witnessed / experienced a pronounced contraction / a modest rebound），并严格守住“副词修动词、形容词修名词”词性铁律！",
                "formulaText": "轨 A: [Subject] + [climbed / contracted] + [markedly / modestly] | 轨 B: [Subject / Period] + experienced a + [pronounced / gradual] + [surge / decline].",
                "contrastivePair": {
                    "wrongSentence": "Export earnings saw a dramatically growth in 2012, and then imports modestly decline.",
                    "wrongNoteZh": "副词 dramatically 误修饰名词 growth，后半句主语过去时语境下 decline 漏了过去式词尾 -d。",
                    "rightSentence": "Export earnings experienced a dramatic surge in 2012, after which import volumes declined modestly.",
                    "rightNoteZh": "前半句走“形容词 dramatic + 名词 surge”名词化轨道，后半句切回“动词 declined + 副词 modestly”定语从句衔接。",
                },
                "microCheck": make_quick_check(
                    "iw02_s2_qc1",
                    "将低分句 'Cinema attendance fell sharply between 2010 and 2020.' 升级为“名词化趋势轨道（轨道 B）”，哪句词性与搭配完全正确？",
                    "Cinema attendance experienced a sharp contraction between 2010 and 2020.",
                    [
                        (
                            "Cinema attendance experienced a sharply contraction between 2010 and 2020.",
                            "contraction 是名词，前面必须由形容词 sharp 修饰，误用副词 sharply 属于高频词性混用硬伤。",
                            "ielts:task1_trend_syntax",
                        ),
                        (
                            "Cinema attendance witnessed a sharp shrank over the ten-year period from 2010.",
                            "不定冠词与形容词 a sharp 后必须接名词，而 shrank 是动词过去式，不能充当名词宾语。",
                            "ielts:task1_trend_syntax",
                        ),
                        (
                            "There was happened a dramatic decrease in cinema attendance between 2010 and 2020.",
                            "There be 句型中系动词 was 与过去式 happened 撞成严重双谓语错误。",
                            "core:double_verb",
                        ),
                    ],
                    "experienced a + 形容词 sharp + 名词 contraction（萎缩/下降），词性严密且学术感远胜简单动词 fell。",
                ),
            },
            {
                "sliceId": "iw02_sl2_preposition_math",
                "branchTag": "preposition_math",
                "badge": "写作机制 2 · 介词算术四件套",
                "headlineZh": "一字之差谬以千里：at（定点/峰值）、to（终点）、by（动词差值）、of（名词差值）",
                "explanationZh": "假设数据从 30% 升至 45%：① 定点状态用 at（stood at 30% / peaked at 45% / plateaued at 45%）；② 变化终点用 to（rose from 30% to 45%）；③ 动词接净增差额用 by（rose by 15% / 15 percentage points）；④ 名词接净增差额必须用 of（recorded an increase of 15%，绝不是 *an increase by 15%！）。",
                "formulaText": "stood/peaked AT [点值] | rose FROM [起点] TO [终点] | rose BY [差值] | saw an increase OF [差值].",
                "contrastivePair": {
                    "wrongSentence": "Youth unemployment stood to 18% in 2010, before recording an increase by 29% in 2015.",
                    "wrongNoteZh": "静态定点误用 stood to，且名词 an increase 后误配介词 by（若 2015 年是 29%，差值应为 11% 而非 29%）。",
                    "rightSentence": "Youth unemployment stood at 18% in 2010, before recording an increase of 11 percentage points to peak at 29% in 2015.",
                    "rightNoteZh": "stood at 18%（起点）、an increase of 11 percentage points（名词配 of 表差额）、peak at 29%（极值定点）三处介词分毫不差。",
                },
                "microCheck": make_quick_check(
                    "iw02_s2_qc2",
                    "某港口年吞吐量 2000 年为 20 万吨，2010 年升至 35 万吨并维持该水平至 2015 年。哪句介词算术完全准确？",
                    "Cargo throughput climbed from 200,000 to 350,000 tonnes by 2010, after which it plateaued at that level until 2015.",
                    [
                        (
                            "Cargo throughput climbed by 350,000 tonnes in 2010, after which it plateaued to that level until 2015.",
                            "从 20 万升到 35 万的净增幅是 by 150,000（而非 350,000），且平稳维持某数值应搭配 plateaued at 而非 to。",
                            "ielts:task1_preposition_math",
                        ),
                        (
                            "Cargo throughput recorded a growth by 150,000 tonnes between 2000 and 2010 before staying by 350,000 tonnes until 2015.",
                            "趋势名词 a growth 后表净增幅度应搭配介词 of 而非 by，且维持在某水平不能用 staying by。",
                            "ielts:task1_preposition_math",
                        ),
                        (
                            "Standing on 200,000 tonnes in 2000, cargo throughput peaked by 350,000 tonnes from 2010 to 2015.",
                            "数值起点与峰值极点均须使用介词 at（Standing at / peaked at），误用 on 与 by 违背数据介词规范。",
                            "ielts:task1_preposition_math",
                        ),
                    ],
                    "climbed from A to B 锁起止值，plateaued at 锁平台期水平值，算术与介词全部零误差。",
                ),
            },
            {
                "sliceId": "iw02_sl3_trajectory_grouping",
                "branchTag": "trajectory_grouping",
                "badge": "写作机制 3 · 按轨迹聚类与反超拐点",
                "headlineZh": "严禁按年份横切报账：按“上升/反超阵营（Body 1）vs 下滑/平稳阵营（Body 2）”分段！",
                "explanationZh": "面对 4–5 条曲线或多年份柱图，如果第一段写 2000 年所有类别、第二段写 2010 年所有类别，文章会碎成无对比的电话号码簿（CC 封顶 5.5）。正确布局是按走势极性聚类：Body 1 聚焦一路攀升或中途完成反超（overtaking X in 2014）的增长组；Body 2 用 By contrast 转入萎缩或横盘的对照组。",
                "formulaText": "Body 1 (Upward / Crossover Group): [A] & [B], with [A] overtaking [C] in [Year] | Body 2 (Downward / Stable Group): By contrast, [C] & [D]...",
                "contrastivePair": {
                    "wrongSentence": "In 2000, car was 55%, bus was 25%, metro was 15%, bike was 5%. Next, in 2010, car was 48%, bus was 22%, metro was 21%, bike was 9%.",
                    "wrongNoteZh": "按时间截面机械横切报数，没有任何单条轨迹的连续演进感，也看不到谁反超了谁。",
                    "rightSentence": "Turning to the expanding modes, metro ridership more than doubled from 15% to 34%, overtaking bus travel in 2010, while cycling also climbed steadily from 5% to 14%.",
                    "rightNoteZh": "将同属上升阵营的地铁与单车聚为一簇，并在句内用分词短语 overtaking bus travel in 2010 钉死关键交点。",
                },
                "microCheck": make_quick_check(
                    "iw02_s2_qc3",
                    "一张动态表格给出 2005–2020 年五类家庭娱乐支出：流媒体与电子游戏大幅上涨，纸质书与DVD剧减，剧场演出基本持平在 8% 左右。最佳主体段（Body 1 + Body 2）分组策略是？",
                    "Body 1 聚合流媒体与电子游戏两条上升轨迹；Body 2 用 By contrast 转入纸质书与 DVD 的萎缩，并顺带点出剧场演出的横盘。",
                    [
                        (
                            "严格按时间顺序切分四个主体自然段：第一段写 2005 年五项数字，第二段写 2010 年五项数字，第三段写 2015 年，第四段写 2020 年。",
                            "按年份横切会把每类支出的纵向趋势彻底割裂成四段碎片，考官判定为缺乏逻辑组织与特征整合（CC/TA 双降）。",
                            "ielts:task1_grouping",
                        ),
                        (
                            "为五种娱乐方式各开一个独立自然段，每段连续用四个年份简单句如 In 2005 X was N% 逐一汇报该类别在四个节点的全部具体百分比数值。",
                            "七段式碎片化分段导致每段仅一两句话、毫无横向跨类别比较，严重违反段落内聚与对比要求。",
                            "ielts:task1_grouping",
                        ),
                        (
                            "只挑选涨幅最大的流媒体和跌幅最大的 DVD 写两个主体段，完全省略电子游戏、纸质书与剧场演出的任何数据特征。",
                            "遗漏图表中五分之三的核心分类属于严重漏报关键特征（key features omitted），TA 项最高只能得 5 分。",
                            "ielts:task1_grouping",
                        ),
                    ],
                    "按“扩张阵营 vs 收缩+横盘阵营”两段式聚类，既覆盖全部五个类别无遗漏，又天然制造段内同向对比与段间反向张力。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw02_bac_broadband_trends",
            "title": "家庭宽带接入方式动态变迁：从逐年报账 + 介词错算升格为 Band 7.5 轨迹流",
            "promptContextZh": "图表数据（2005–2015）：光纤宽带（Fibre）从 12% 翻倍至 2010 年 24%，2015 年飙至 58% 并反超 DSL；拨号上网（Dial-up）从 46% 暴跌至 3%。",
            "beforeLabel": "Band 5.5 逐年短句排比 + by 算术硬伤稿",
            "draftBefore": _IW02_BEFORE,
            "afterLabel": "Band 7.5 分词锚定 + 精确差额 + 词性严密稿",
            "draftAfter": _IW02_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw02_sp1",
                    _IW02_BEFORE,
                    _IW02_AFTER,
                    "In 2005, fibre broadband was 12%. In 2010, it increased to 24%.",
                    "Starting at just 12% in 2005, fibre broadband doubled to 24% in 2010",
                    "CC + LR 消除逐年报账短句",
                    "连续用 In 2005... In 2010... 开头的两个零衔接短句机械报数，且未识别出 12% 到 24% 恰好是翻倍关系。",
                    "用分词状语 Starting at just 12% 锚定起点，主句用倍数动词 doubled to 24% 压缩两句为一气呵成的轨迹。",
                ),
                make_surgery_point(
                    "iw02_sp2",
                    _IW02_BEFORE,
                    _IW02_AFTER,
                    "In 2015, it increased dramatically and rose by 58%,",
                    "before surging by 34 percentage points to reach 58% in 2015,",
                    "TA 致命介词算术纠偏",
                    "第三个 In 2015 重复开头，increased 与 rose 语义冗余，更把终点 58% 错写成 rose by 58%（算术上变成了 24%+58%=82%！）。",
                    "用 before surging 衔接后半程加速，精确写出净增差额 by 34 percentage points（58-24=34）及终点 to reach 58%。",
                ),
                make_surgery_point(
                    "iw02_sp3",
                    _IW02_BEFORE,
                    _IW02_AFTER,
                    "and overtook DSL to become the biggest type.",
                    "thereby overtaking DSL as the leading connection type.",
                    "CC + LR 结果分词衔接与极值定性",
                    "用并列连词 and 机械续尾，且 the biggest type 用尺寸形容词修饰接入类别，语域不够地道精准。",
                    "改用结果分词短语 thereby overtaking DSL as the leading connection type，紧凑点明反超后的主导地位。",
                ),
                make_surgery_point(
                    "iw02_sp4",
                    _IW02_BEFORE,
                    _IW02_AFTER,
                    "experienced a sharply drop from 46% to 3%.",
                    "experienced a steep drop from 46% to a negligible 3%.",
                    "GRA + LR 名词化词性与极小值修饰",
                    "不定冠词 a 与名词 drop 之间误塞入副词 sharply，犯下经典词性错配硬伤。",
                    "将副词改为自然贴切的形容词 steep（大幅的），并在 3% 前加 a negligible 凸显期末极小占比。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "Starting at just [X]% in [Y1], [S] doubled to [2X]%",
                    "zh": "起点分词锚定 + 倍数翻番句型",
                    "exampleEn": "Starting at just 9% in 2008, solar electricity generation doubled to 18% within five years.",
                    "exampleZh": "太阳能发电占比在 2008 年仅从 9% 起步，五年内便翻倍至 18%。",
                },
                {
                    "phrase": "surging by [N] percentage points to reach [End]%",
                    "zh": "净增 N 个百分点并抵达终点值（零算术歧义黄金结构）",
                    "exampleEn": "Heat-pump adoption accelerated sharply, surging by 22 percentage points to reach 41% in 2022.",
                    "exampleZh": "热泵普及率急剧加速，净增 22 个百分点，于 2022 年达到 41%。",
                },
                {
                    "phrase": "experienced a steep drop from ... to a negligible ...",
                    "zh": "经历了从……到微乎其微的……的大幅下跌",
                    "exampleEn": "Printed directory sales experienced a steep drop from 38% to a negligible 2% by 2020.",
                    "exampleZh": "到 2020 年，纸质黄页销量经历了从 38% 跌至微乎其微的 2% 的大幅下滑。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw02_s3_d1",
                "tierLabel": "locate",
                "branchTag": "preposition_math",
                "errorTags": ["ielts:task1_preposition_math"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "动态数据介词（to / by / of / at）精确算术双连测",
                    "questions": [
                        make_mcq_question(
                            "iw02_s3_d1_q1",
                            "图表显示：某城市骑行通勤占比 2010 年为 14%，2020 年升至 31%。下列哪句话的数据算术完全准确？",
                            "Cycling commuting share climbed by 17 percentage points from 14% in 2010 to 31% in 2020.",
                            [
                                (
                                    "Cycling commuting share climbed by 31% from 14% in 2010 until reaching the peak in 2020.",
                                    "从 14% 涨到 31% 的净增差额是 17 个百分点，写 climbed by 31% 会把期末值误算为 45%。",
                                    "ielts:task1_preposition_math",
                                ),
                                (
                                    "Cycling commuting share stood to 14% in 2010 and recorded an increase by 17% by 2020.",
                                    "起点状态应为 stood at 而非 stood to，且名词 an increase 后表净增差额必须接介词 of 而非 by。",
                                    "ielts:task1_preposition_math",
                                ),
                                (
                                    "Cycling commuting share peaked by 31% in 2020 after rising at 17 percentage points over ten years.",
                                    "达到峰值点必须用 peaked at 31%，动词 rising 后接净增幅度必须用 by 而非 at，两处介词全反。",
                                    "ielts:task1_preposition_math",
                                ),
                            ],
                            "31 - 14 = 17，因此动词 climbed 后用 by 17 percentage points 表净增，搭配 from 14% ... to 31% 锁起止端点。",
                        ),
                        make_mcq_question(
                            "iw02_s3_d1_q2",
                            "当趋势句采用名词化结构 'The decade witnessed a substantial decline ____ 19% in coal consumption'（指净减幅为 19%）时，空格处唯一合法的介词是？",
                            "of —— 趋势名词 decline 或 increase 后接具体净变化差值一律配 of",
                            [
                                (
                                    "by —— 只要中文译为下降了多少，无论前面是趋势动词还是趋势名词都一律照搬介词 by",
                                    "by 只能修饰趋势动词（declined by 19%）；前面一旦变成趋势名词 a decline，接差值必须改用 of。",
                                    "ielts:task1_preposition_math",
                                ),
                                (
                                    "at —— 因为后面跟着精确的百分比数字，凡是遇到具体百分比都应当优先使用静态介词 at",
                                    "at 用于静态驻留点或极值点（stood at / peaked at），不能接在变化名词 decline 后表示增减幅度。",
                                    "ielts:task1_preposition_math",
                                ),
                                (
                                    "with —— 用伴随介词引出百分比数字，能够同时兼容终点数值与净减少差额两种统计含义",
                                    "a decline with 19% 不符合英语惯用搭配，且含糊其辞无法区分差值与终点。",
                                    "ielts:task1_preposition_math",
                                ),
                            ],
                            "牢记词性配对铁律：动词 + by + 差值（declined by 19%）⇄ 名词 + of + 差值（a decline of 19%）。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw02_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "trend_dual_syntax",
                "errorTags": ["ielts:task1_trend_syntax"],
                "drill": make_spot_and_fix_choice(
                    "iw02_s3_d2_spot",
                    "国际游客人数在随后五年间经历了显著的回升，于 2019 年达到峰值。",
                    [
                        "International tourist arrivals",
                        "witnessed a noticeably rebound",
                        "over the subsequent five years,",
                        "peaking at 4.8 million",
                        "in 2019.",
                    ],
                    1,
                    "witnessed a noticeable rebound",
                    [
                        (
                            "witnessed a noticeably rebounded",
                            "不定冠词 a 后面必须落脚在名词核心词上，过去分词不能单独在此充当宾语名词。",
                            "ielts:task1_trend_syntax",
                        ),
                        (
                            "rebounded noticeable",
                            "切换成动词轨道后，修饰动词过去式必须使用副词形式而非形容词原形。",
                            "ielts:task1_trend_syntax",
                        ),
                        (
                            "was witnessed a noticeable rebound",
                            "主语游客人数在此是经历变化的主体，改成被动语态后还会造成双宾语结构坍塌。",
                            "core:passive_voice",
                        ),
                    ],
                    "International tourist arrivals witnessed a noticeable rebound over the subsequent five years, peaking at 4.8 million in 2019.",
                    "名词化趋势结构 a + Adj + Noun 中，修饰名词 rebound 必须使用形容词而非 -ly 副词。",
                    grammar_hint="检查不定冠词与趋势名词之间的修饰词词性：修饰名词应当用形容词还是副词？",
                    error_tag="ielts:task1_trend_syntax",
                ),
            },
            {
                "drillId": "iw02_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "trajectory_grouping",
                "errorTags": ["ielts:task1_grouping"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "多曲线跨年份拐点与按轨迹聚类诊断",
                    "questions": [
                        make_mcq_question(
                            "iw02_s3_d3_q1",
                            "在一段高分动态细节段中，要把“太阳能从 4% 涨到 29%”与“2017 年反超水电（水电稳定在 20% 上下）”紧凑融为一句，哪种写法衔接最老练？",
                            "Starting at 4%, solar output surged sevenfold to 29% by 2020, surpassing hydropower—which hovered near 20%—in 2017.",
                            [
                                (
                                    "In 2005 solar was 4% and hydro was 20%. In 2017 solar was 21% and hydro was 20%. In 2020 solar was 29% and hydro was 20%.",
                                    "退化回三个机械重复的年份流水账短句，没有提炼出“七倍跃升”“横盘徘徊”与“反超动作”。",
                                    "ielts:task1_grouping",
                                ),
                                (
                                    "Solar output surged by 29% in 2020 because sunny weather helped it beat hydropower at 20% in 2017.",
                                    "既犯了从 4% 到 29% 错写成 surged by 29% 的算术错，又脑补了“天气晴朗”的场外原因与口语词 beat。",
                                    "ielts:task1_preposition_math",
                                ),
                                (
                                    "Although hydropower fluctuated dramatically between 19% and 21%, solar energy was overtaking by it in 2017.",
                                    "19% 到 21% 的微小起伏应写 hovered around 而非剧烈波动，且 was overtaking by 语态语法全错、主客颠倒。",
                                    "core:passive_voice",
                                ),
                            ],
                            "用 Beginning at 锁起点，sevenfold to 29% 锁倍数与终点，surpassing + 破折号定语从句优雅嵌入水电横盘与 2017 反超交点。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw02_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "preposition_math",
                "errorTags": ["ielts:task1_preposition_math"],
                "drill": make_spot_and_fix_choice(
                    "iw02_s3_d4_spot",
                    "研发经费从 2010 年的 300 亿英镑攀升至 2020 年的 480 亿英镑（净增 180 亿），随后三年稳定在该水平。",
                    [
                        "Research funding climbed",
                        "from 30 billion pounds in 2010",
                        "by 48 billion pounds in 2020,",
                        "before stabilising at that figure",
                        "for the next three years.",
                    ],
                    2,
                    "to 48 billion pounds in 2020,",
                    [
                        (
                            "at 48 billion pounds in 2020,",
                            "前半句已经有起点介词 from 30 billion，终点呼应介词不能用静态点介词取代方向介词。",
                            "ielts:task1_preposition_math",
                        ),
                        (
                            "of 48 billion pounds in 2020,",
                            "动词 climbed 后面既不能接 of 引出终点，也会破坏 from...to 的固定起止搭配。",
                            "ielts:task1_preposition_math",
                        ),
                        (
                            "by 78 billion pounds in 2020,",
                            "把起点与终点相加纯属算术臆造，净增差额应为 180 亿而非 780 亿。",
                            "ielts:task1_preposition_math",
                        ),
                    ],
                    "Research funding climbed from 30 billion pounds in 2010 to 48 billion pounds in 2020, before stabilising at that figure for the next three years.",
                    "前有起点 from 30 billion，后接 2020 年终点值 48 billion 必须配介词 to（若用 by 则后接差额 18 billion）。",
                    grammar_hint="前面已经给出了起点数值，请核查后方 480 亿究竟是净增差值还是终点数值，修正对应介词。",
                    error_tag="ielts:task1_preposition_math",
                ),
            },
            {
                "drillId": "iw02_s3_d5",
                "tierLabel": "transform",
                "branchTag": "trajectory_grouping",
                "errorTags": ["ielts:task1_grouping", "ielts:task1_preposition_math"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "数据对比/工序衔接组装",
                    "theme": "单句串联“起点锚定 -> 中途反超 -> 期末平台期”三阶段动态轨迹",
                    "zhChain": [
                        "起点定点：电动公交占比在 2012 年仅为 8%",
                        "加速反超：随后大幅跃升并在 2018 年反超柴油客车",
                        "平台收尾：最终在最后两年稳定在 52% 的高位",
                    ],
                    "sentenceTemplate": (
                        "Standing ____ merely 8% in 2012, electric bus share surged rapidly, ____ diesel coaches "
                        "in 2018 before ____ at 52% during the final two years."
                    ),
                    "wordBank": ["at", "surpassing", "plateauing", "by", "because", "fluctuated"],
                    "expectedSlots": ["at", "surpassing", "plateauing"],
                    "fullModelSentence": (
                        "Standing at merely 8% in 2012, electric bus share surged rapidly, surpassing diesel coaches "
                        "in 2018 before plateauing at 52% during the final two years."
                    ),
                },
            },
            {
                "drillId": "iw02_s3_d6",
                "tierLabel": "transform",
                "branchTag": "trend_dual_syntax",
                "errorTags": ["ielts:task1_trend_syntax", "ielts:task1_preposition_math"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "动词轨转名词化趋势轨与差额介词精准填空",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Data Note: Between 2010 and 2020, rail passenger numbers experienced a pronounced surge "
                        "of 18 million journeys, peaking at 62 million in 2019 before a modest dip."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "wordBank": ["pronounced surge", "of", "peaking at", "by", "sharply"],
                    "template": (
                        "Between 2010 and 2020, rail passenger numbers experienced a ____ ____ 18 million "
                        "journeys, ____ 62 million in 2019 before dipping modestly."
                    ),
                    "answers": [["pronounced surge"], ["of"], ["peaking at"]],
                    "explanation": "experienced a 后接“形容词 + 名词”短语 pronounced surge；趋势名词 surge 后接净增幅度 18 million 必配介词 of；达到峰值点 62 million 用分词短语 peaking at。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw02_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "preposition_math",
                "errorTags": ["ielts:task1_preposition_math", "ielts:task1_trend_syntax"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "动态反超与精确差额造句迁移",
                    "zhPrompt": "风力发电占比从 2010 年的 12% 稳步攀升至 2020 年的 38%，在 2016 年正式反超核电。（请使用 climbed / rose from...to... 并搭配 overtaking 分词结构）",
                    "scene": "Task 1 动态能源折线图细节段",
                    "keySkeleton": "Wind power share climbed steadily from 12% in 2010 to 38% in 2020, overtaking nuclear...",
                    "hintKeywords": ["climbed steadily", "from 12%", "to 38%", "overtaking"],
                    "requiredPatterns": ["12%", "38%", "overtaking"],
                    "acceptableAnswers": [
                        "Wind power share climbed steadily from 12% in 2010 to 38% in 2020, overtaking nuclear energy in 2016.",
                        "The proportion of wind power rose steadily from 12% in 2010 to 38% in 2020, overtaking nuclear power in 2016.",
                    ],
                    "naturalRef": "Wind power share climbed steadily from 12% in 2010 to 38% in 2020, overtaking nuclear energy in 2016.",
                    "formalRef": "Standing at 12% in 2010, wind generation climbed by 26 percentage points to reach 38% in 2020, overtaking nuclear power in 2016.",
                    "pitfallTip": "切勿把“涨至 38%”错写成 climbed by 38%（若用 by 必须写差值 26 percentage points），且 overtaking 用现在分词衔接避免逗号粘连双主句。",
                    "errorTag": "ielts:task1_preposition_math",
                    "source": dict(SRC),
                },
            },
            {
                "drillId": "iw02_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "trajectory_grouping",
                "errorTags": ["ielts:task1_grouping", "ielts:task1_trend_syntax"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 1 动态柱状图按轨迹分组核心细节段实战产出",
                    "taskType": "task1_detail",
                    "prompt": (
                        "The bar chart shows the percentage of total research expenditure allocated to four sectors "
                        "(Clean Energy, Biotechnology, Traditional Automotive, and Textiles) in an industrialised "
                        "country in 2005, 2012, and 2020. Write ONE cohesive detail comparison paragraph (80–120 words) "
                        "grouping the upward trajectories against the contracting trajectories, highlighting the crossover "
                        "and using accurate to / by / at prepositions."
                    ),
                    "chartSpec": {
                        "chartType": "bar",
                        "title": "Share of National Research Expenditure by Sector (2005–2020, %)",
                        "xLabels": ["2005", "2012", "2020"],
                        "series": [
                            {"name": "Clean Energy", "values": [14, 27, 42]},
                            {"name": "Biotechnology", "values": [18, 24, 31]},
                            {"name": "Traditional Automotive", "values": [46, 34, 19]},
                            {"name": "Textiles", "values": [22, 15, 8]},
                        ],
                    },
                    "mustUse": ["overtaking", "By contrast", "experienced"],
                    "minWords": 80,
                    "maxWords": 120,
                    "modelParagraph": (
                        "Turning to the expanding sectors, clean energy research started at just 14% in 2005 "
                        "before tripling to 42% by 2020, overtaking the traditional car sector after 2012 "
                        "to claim the largest budget share. Biotechnology funding followed a steadier upward "
                        "path, climbing by 13 percentage points from 18% to 31% over the fifteen-year period. "
                        "By contrast, research into traditional cars experienced a marked decline from its "
                        "2005 peak of 46% to 19% in 2020, while the textiles share shrank steadily from "
                        "22% to a modest 8%."
                    ),
                    "checklist": [
                        "严格按“扩张双行业（清洁能源+生物科技）vs 萎缩双行业（传统汽车+纺织）”轨迹聚类，彻底摒弃按 2005/2012/2020 年份横切报账",
                        "同时包含动词+副词/倍数结构（tripling to 42% / climbing by 13 percentage points）与名词化结构（experienced a marked decline）",
                        "to（终点）、by（差值 31-18=13）、of/at（极值起点）全部算术自洽，并用 overtaking 点出清洁能源反超登顶",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw02_1",
                "cardType": "rule",
                "ruleTitleZh": "动态图数据介词精确算术四铁律（at 定点 · to 终点 · 动词 by 差值 · 名词 of 差值）",
                "coreFormula": "stood/peaked/plateaued AT [点] | rose FROM [A] TO [B] | rose BY [B-A] | an increase OF [B-A]",
                "pitfallSummaryZh": "最大失分源：从 20% 涨到 35% 却写成 rose by 35%（把终点当差值）；或把名词结构写成 *an increase by 15%。",
                "remediationRoute": {
                    "unitId": "IW02",
                    "atomId": "atom:ielts:writing_iw02",
                    "stageIndex": 2,
                    "sliceId": "iw02_sl2_preposition_math",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW02&stage=2",
                    "labelZh": "回看 IW02 动态数据介词算术四件套切片",
                },
                "variants": [
                    make_variant(
                        "iw02_dep1_v1",
                        "某国太阳能占比 2012 年为 11%，2022 年升至 29%。下列哪句表达在介词与算术上 100% 严丝合缝？",
                        "Solar share stood at 11% in 2012 before recording a rise of 18 percentage points to reach 29% in 2022.",
                        [
                            (
                                "Solar share stood by 11% in 2012 before recording a substantial rise by 29% at the end of the period in 2022.",
                                "静态起点必须用 stood at，趋势名词 a rise 后接差值必须用 of，且净增幅是 18 而非终点值 29。",
                                "ielts:task1_preposition_math",
                            ),
                            (
                                "Solar share climbed by 29 percentage points from 11% in 2012 until peaking to 29% in 2022.",
                                "climbed by 29 会使期末值变成 40%（算术错误），且达到峰值应搭配 peaking at 而非 to。",
                                "ielts:task1_preposition_math",
                            ),
                            (
                                "Solar share experienced a substantially rise of 29% between 2012 to 2022.",
                                "副词 substantially 不能修饰名词 rise，差额错写成终点 29%，且 between...to 介词杂交错误。",
                                "ielts:task1_trend_syntax",
                            ),
                        ],
                        "stood at 11%（起点）+ a rise of 18 percentage points（名词配 of 表 29-11 差额）+ to reach 29%（终点）三重精准。",
                        example_sentence="Solar share stood at 11% in 2012 before recording a rise of 18 percentage points.",
                        example_zh="太阳能占比在 2012 年为 11%，随后录得 18 个百分点的增长。",
                    ),
                    make_variant(
                        "iw02_dep1_v2",
                        "当曲线在 2016 年触及最高点 64% 后，在 2017–2020 年间一直平稳维持在 50% 左右，哪组介词搭配最地道？",
                        "peaked at 64% in 2016 before levelling off at roughly 50% over the final four years",
                        [
                            (
                                "peaked by 64% in 2016 before levelling off to roughly 50% over the final four years",
                                "触及极值点与进入平台稳定期都属于静态水平锚点，必须用 peaked at 与 levelling off at。",
                                "ielts:task1_preposition_math",
                            ),
                            (
                                "reached at a peak of 64% in 2016 before plateauing by roughly 50% until 2020",
                                "及物动词 reached 后面直接跟宾语不能加介词 at，且 plateauing 后接平台数值只能用 at 不能用 by。",
                                "core:verb_valency",
                            ),
                            (
                                "stood to 64% peak in 2016 and remained by approximately 50% during the final years",
                                "stood to 与 remained by 均属非法介词搭配，remained 后可直接跟数值或 at a level of。",
                                "ielts:task1_preposition_math",
                            ),
                        ],
                        "peaked at [最高点] 与 levelled off / plateaued at [平台值] 是刻画冲高回落横盘轨迹的黄金介词组合。",
                        example_sentence="Rail freight peaked at 64% in 2016 before levelling off at roughly 50%.",
                        example_zh="铁路货运在 2016 年达到 64% 的峰值，随后回落并稳定在约 50% 的水平。",
                    ),
                    make_variant(
                        "iw02_dep1_v3",
                        "检查病句：'Export volume experienced a dramatically increase by 14 million tonnes.' 句中共隐藏了几处语法与介词硬伤？",
                        "两处硬伤：副词 dramatically 误修名词 increase 应改形容词；趋势名词后接净增差额误用 by 应改 of。",
                        [
                            (
                                "零处硬伤：experienced 后跟副词加名词完全符合学术惯例，且凡表示净增长幅度均可无条件使用介词 by 或 into。",
                                "名词 increase 绝不能被 -ly 副词修饰，且 by 表差额仅限修饰动词，修饰趋势名词必须换成 of。",
                                "ielts:task1_trend_syntax",
                            ),
                            (
                                "一处硬伤：只需把谓语 experienced 改成被动语态 was experienced，其余副词与介词 by 均无需改动。",
                                "改成 was experienced 会让句子彻底失去主谓宾语法结构，真正病灶在于词性错配与名词差额介词。",
                                "core:passive_voice",
                            ),
                            (
                                "两处硬伤：应当把 million 改成复数 millions，并把 by 改成方向介词 into 才能表达净增吨数。",
                                "具体数词 14 后面的单位词 million 必须保持单数不加 -s，且 increase into 并不能表达净增差额。",
                                "core:articles_uncountable",
                            ),
                        ],
                        "正确形式为 experienced a dramatic increase of 14 million tonnes——词性与差额介词缺一不可。",
                        example_sentence="Export volume experienced a dramatic increase of 14 million tonnes.",
                        example_zh="出口量经历了 1400 万吨的大幅增长。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw02_2",
                "cardType": "rule",
                "ruleTitleZh": "动态多线图分段与句式切换法则（按轨迹极性聚类 · 嵌套反超拐点）",
                "coreFormula": "Body 1 聚合上升/反超组（Starting at..., S surged..., overtaking X in Year）| Body 2 By contrast 聚合下降/横盘组",
                "pitfallSummaryZh": "严禁按年份（In 2000... In 2005...）横切写电话簿流水账；严禁为每条线单开两句碎片自然段。",
                "remediationRoute": {
                    "unitId": "IW02",
                    "atomId": "atom:ielts:writing_iw02",
                    "stageIndex": 2,
                    "sliceId": "iw02_sl3_trajectory_grouping",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW02&stage=2",
                    "labelZh": "回看 IW02 轨迹聚类分段与手术升格对比卡",
                },
                "variants": [
                    make_variant(
                        "iw02_dep2_v1",
                        "面对包含 4 条曲线、横跨 1990–2020 四十年的折线图，哪种段落组织方式最符合 Band 7.5 Coherence & Cohesion 标准？",
                        "分为两个主体段：Body 1 整合两条增长曲线并标出反超交点，Body 2 用 By contrast 对比两条下滑或平稳曲线。",
                        [
                            (
                                "按四个时间节点写四个主体段：分别罗列 1990、2000、2010、2020 年四条曲线在当年的静态截面数值。",
                                "按年份截面罗列会把动态演进趋势拆得支离破碎，使读者无法追踪任何一条曲线的起落脉络。",
                                "ielts:task1_grouping",
                            ),
                            (
                                "按图例从上到下的印刷顺序拆成四个迷你主体段，每段连续使用四个 In [Year], X was [N]% 的排比短句逐年报账。",
                                "碎片化四段加单一排比简单句既缺乏跨类别横向参照，又会把 GRA 句式多样性压制在 5.5 分。",
                                "ielts:task1_grouping",
                            ),
                            (
                                "把所有年份的数据全部塞进一个长达 160 词的巨型细节段，不作任何升降阵营划分或转折过渡。",
                                "整篇不分段的巨型文字块违反段落逻辑推进原则（paragraphing is not always logical），CC 必受重罚。",
                                "ielts:task1_grouping",
                            ),
                        ],
                        "双主体段按“同向聚合、反向对比”组织，既减少段落冗余，又能自然嵌合 overtaking / whereas 等高分衔接手段。",
                        example_sentence="By contrast, traditional print media and radio both followed a sustained downward trajectory.",
                        example_zh="相比之下，传统纸媒与广播均呈现出持续下滑的轨迹。",
                    ),
                    make_variant(
                        "iw02_dep2_v2",
                        "如何把 'In 2010 A was 15%. In 2016 A passed B. In 2020 A reached 44%.' 三句碎片流水账融合成一句 Band 7.5 复合句？",
                        "Standing at 15% in 2010, Category A nearly tripled to 44% by 2020, overtaking Category B in 2016.",
                        [
                            (
                                "Category A was 15% in 2010, it passed Category B in 2016, it reached 44% in 2020.",
                                "在没有并列连词或从属结构的情况下用逗号硬连三个独立主谓句，属于严重 Comma Splice 语法错误。",
                                "core:double_verb",
                            ),
                            (
                                "Standing at 15% in 2010, Category A surged by 44% in 2020 and was overtaken Category B during 2016.",
                                "surged by 44% 犯下把终点当差值的算术错，且 was overtaken Category B 被动语态颠倒了谁反超谁。",
                                "core:passive_voice",
                            ),
                            (
                                "Although Category A was 15% in 2010, because of rapid growth it became 44% and beat B in 2016.",
                                "because of rapid growth 语义循环空洞，且 became 44% 与口语词 beat 不符合学术图表语域。",
                                "ielts:task1_trend_syntax",
                            ),
                        ],
                        "句首现在分词 Standing at 压缩起点，主句用倍数动词 nearly tripled to 44% 树主干，句尾分词 overtaking 嵌交点，紧凑流畅。",
                        example_sentence="Standing at 15% in 2010, Category A nearly tripled to 44% by 2020, overtaking Category B in 2016.",
                        example_zh="类别 A 在 2010 年为 15%，到 2020 年增长近两倍至 44%，并于 2016 年反超类别 B。",
                    ),
                    make_variant(
                        "iw02_dep2_v3",
                        "若某条曲线在二十年间始终在 24% 至 26% 的极窄区间内小幅波动，下列哪种描述最客观精准？",
                        "remained broadly stable, hovering within a narrow band between 24% and 26% throughout the period",
                        [
                            (
                                "fluctuated noticeably between a peak of 26% and a low of 24% over the twenty-year period",
                                "把仅 2 个百分点的窄幅微调误判为明显波动（fluctuated noticeably）并冠以峰值低谷，夸大了微弱变化。",
                                "ielts:task1_trend_syntax",
                            ),
                            (
                                "remained static at a fixed figure of 25% without recording any annual variation across the two decades",
                                "既然图面存在 24% 至 26% 的细微浮动，写成固定在 25% 零变化（without any annual variation）便违背了数据精度。",
                                "ielts:task1_trend_syntax",
                            ),
                            (
                                "experienced a steady decline from 26% to 24% before recovering sharply to 25% at the end",
                                "把 1–2 个百分点的横盘微幅起伏拆解成“稳步下跌再急剧反弹”的阶段趋势，丧失了宏观平稳判断。",
                                "ielts:task1_trend_syntax",
                            ),
                        ],
                        "用 remained broadly stable 定基调，搭配 hovering within a narrow band between...and... 兼顾宏观平稳与微观精度。",
                        example_sentence="Natural gas share remained broadly stable, hovering within a narrow band between 24% and 26%.",
                        example_zh="天然气占比总体保持稳定，始终在 24% 至 26% 的窄幅区间内徘徊。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 3. IW03 — Task 1 Static Proportion Charts & Mixed Dual-Chart Architecture
# =============================================================================
_IW03_BEFORE = (
    "In the 2022 pie chart, agricultural water use rose dramatically to 68%, while domestic "
    "water fell to 11%. Therefore, in the bar chart, the water-recycling rate in Country A "
    "(44%) was twice higher than Country B (23%)."
)
_IW03_AFTER = (
    "In the 2022 pie chart, agriculture accounted for the lion's share of freshwater use "
    "at 68%, whereas domestic use represented just over a tenth at 11%. Turning to the "
    "bar chart, water-recycling investment in Country A stood at 44%, nearly twice "
    "the proportion recorded in Country B (23%)."
)

IW03: Dict[str, Any] = {
    "unitId": "IW03",
    "atomId": "atom:ielts:writing_iw03",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 3,
    "code": "IW03",
    "titleZh": "Task 1 静态占比图与混合双图（Pie / Table + Mixed Dual Charts）：静态比较与双图切分",
    "subtitleZh": "根治无时间轴图表乱套涨跌动词的 5.5 分硬伤，掌握占比分数倍数句型与混合双图零强行因果切分架构",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么一张只有 2023 单一年份的饼图 + 柱图组合题，刚写两句就被考官直接锁死在 TA 5.0 分？",
        "scenarioContextZh": "静态图与混合双图有两大致命雷区：① 明明全图只有一个年份（或无年份），考生却习惯性背诵 rose / fell / fluctuated 动态涨跌词，造成时间幻觉；② 遇到“饼图 + 表格/柱图”混合双图时，用 Therefore / As a result 强行编造两张图之间的因果链，落入逻辑臆造陷阱！",
        "contrastivePair": {
            "wrongSentence": (
                "In 2023, housing expenditure climbed sharply to 42% in the pie chart, so transport "
                "in the second table dropped to 18%."
            ),
            "wrongNoteZh": "2023 单年静态图根本不存在时间变化，误用 climbed / dropped 属严重逻辑硬伤；且用 so 强行给两张独立图表捏造因果关系！",
            "rightSentence": (
                "In 2023, housing accounted for the lion's share of household expenditure at 42%, "
                "while the accompanying table indicates that transport represented just under a fifth at 18%."
            ),
            "rightNoteZh": "用 accounted for the lion's share 与 represented just under a fifth 精准刻画静态占比，并用中立过渡衔接第二张图，零强行因果。",
        },
        "cognitiveInsightZh": "单年份静态图严禁出现任何“涨跌波动”动词，必须切换为“占比系（accounted for / constituted）+ 分数近似值（just under a fifth）+ 倍数差值（nearly twice the proportion of）”；混合双图遵循“双核分述 Overall + 一图一主体段”，绝不强行牵线编因果！",
        "entryQuickCheck": make_quick_check(
            "iw03_s1_qc",
            "面对“图 A（2022 年全球森林退化原因饼图）+ 图 B（2022 年三大洲受影响林地占比表格）”混合双图题，下列哪种策略符合 Band 7.5 要求？",
            "Overall 两句分提图 A 最大主因与图 B 受损最重大洲；Body 1 写饼图占比倍数，Body 2 用 Turning to 独立对比表格。",
            [
                (
                    "在两张单年静态图表中全程大量使用 surged、plummeted 与 fluctuated，增强静态截面数据的动态画面感与词汇张力。",
                    "单年份 2022 静态图表不存在时间推进，任何涨跌波动动词都会被判定为与图面事实严重冲突。",
                    "ielts:task1_static_dynamic_mix",
                ),
                (
                    "在 Body 2 开头写 'As a direct consequence of the pie chart, Europe lost more forest...'，强行打通两张图的因果闭环。",
                    "图 A 是全球总体原因占比，图 B 是分大洲受损明细，强行把图 A 说成导致图 B 某洲差异的直接原因属于无据因果臆测。",
                    "ielts:task1_dual_chart_causality",
                ),
                (
                    "为了追求句间穿插，每一句话前半截抄一个饼图百分比，后半截硬拼一个表格数字，把两张图揉成一团不分段。",
                    "强行逐句交叉两张不同维度的图表会导致指代混乱与结构破碎，远不如“一图一段”清晰稳健。",
                    "ielts:task1_dual_chart_causality",
                ),
            ],
            "混合双图黄金架构：双核 Overall（图 A 一极值 + 图 B 一极值，中立并列）+ Body 1（图 A 静态比较）+ Body 2（图 B 静态比较），零强行因果。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw03_sl1_static_proportions",
                "branchTag": "static_proportions",
                "badge": "写作机制 1 · 静态占比与分数近似转换",
                "headlineZh": "彻底封印动态涨跌词：静态四大占比动词 + 英式分数近似表达（42% / 19% / 33%）",
                "explanationZh": "没有时间轴的饼图/单年表，把 rose/fell 全部踢出词库！改用四大静态支柱动词：accounted for / constituted / represented / made up。同时拒绝句句干巴巴罗列 '% '，把百分比优雅转译为分数近似搭配：42% -> accounted for the lion's share at 42%；19% -> represented just under a fifth (19%)；34% -> constituted slightly over a third (34%)。",
                "formulaText": "[Category] + accounted for / constituted / represented + [the lion's share / just under a fifth / roughly a third] + at [N]%.",
                "contrastivePair": {
                    "wrongSentence": "In the 2021 survey, online groceries increased to 32%, while local markets declined to 19%.",
                    "wrongNoteZh": "2021 单次截面调查根本没有前后时间对比，误写 increased / declined 直接暴露静态动态概念不分。",
                    "rightSentence": "In the 2021 survey, online groceries constituted nearly a third of total food sales (32%), whereas local markets represented just under a fifth at 19%.",
                    "rightNoteZh": "constituted nearly a third 与 represented just under a fifth 配合括号/at 锚定精确值，地道展现静态格局。",
                },
                "microCheck": make_quick_check(
                    "iw03_s2_qc1",
                    "某 2023 单年度城市能源结构饼图中：天然气占 46%（最大头），水电占 19%，生物质能占 9%。哪句静态描述无懈可击？",
                    "Natural gas accounted for the lion's share of power supply at 46%, while hydropower represented just under a fifth (19%).",
                    [
                        (
                            "Natural gas surged rapidly to a dramatic peak of 46% in 2023, whereas hydropower plummeted gradually down to 19% by year end.",
                            "对单年度饼图误用 surged / peak / fell 等纵向时间涨跌词汇，违背静态截面图的基本逻辑。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "Natural gas was consisted of 46% of total municipal power supply, and hydropower was occupied 19%.",
                            "consist of 无被动语态且主客颠倒（整体由部分组成），occupy 表示空间占据而不能直接接百分比宾语。",
                            "core:passive_voice",
                        ),
                        (
                            "Natural gas accounted 46% of municipal power supply, while hydropower represented just over half at 19%.",
                            "不及物动词 account 漏掉了必配介词 for，且把 19% 写成 just over half（超过一半）造成严重分数换算错误。",
                            "core:verb_valency",
                        ),
                    ],
                    "accounted for the lion's share at 46%（占最大份额）+ represented just under a fifth (19%)（略低于五分之一）精准地道。",
                ),
            },
            {
                "sliceId": "iw03_sl2_static_multipliers",
                "branchTag": "static_multipliers",
                "badge": "写作机制 2 · 静态倍数与指示代词对齐",
                "headlineZh": "横向比大小：倍数结构（nearly twice the proportion of）与比较对象 that of 严密对齐",
                "explanationZh": "静态图拿高分靠横向算倍数和排位！最致命的中式语法病是把“A 国比例是 B 国的两倍”写成 '*The proportion in Country A was twice higher than Country B'（拿“比例”去和“国家”比，比较对象错位，且 twice higher than 不规范）。规范写法是：nearly twice the proportion recorded in B，或 nearly twice as high as that in B（用 that 指代 the proportion）！",
                "formulaText": "[Figure A] stood at [42]%, nearly twice the proportion of [B] ([22]%) / more than double that recorded in [B].",
                "contrastivePair": {
                    "wrongSentence": "The percentage of female postgraduates in medicine (58%) was twice higher than engineering (28%).",
                    "wrongNoteZh": "主语是 percentage，比较对象却直接写学科名词 engineering，犯下同类比较指代错位，且 twice higher than 搭配生硬。",
                    "rightSentence": "The proportion of female postgraduates in medicine stood at 58%, more than double that recorded in engineering (28%).",
                    "rightNoteZh": "用代词 that 严谨指代前文的 the proportion，搭配 more than double... 与括号精确数据，语法与数据双满分。",
                },
                "microCheck": make_quick_check(
                    "iw03_s2_qc2",
                    "静态表格显示 2022 年挪威电动车新车占比为 79%，而邻国丹麦为 38%。下列哪句横向倍数对比语法最严密？",
                    "Electric vehicles accounted for 79% of new cars in Norway, slightly over twice the proportion recorded in Denmark (38%).",
                    [
                        (
                            "The percentage of electric vehicles registered in Norway (79%) was more than two times higher than neighbouring Denmark (38%).",
                            "主语是 percentage，than 后面却直接跟国家名 Denmark 而漏了代词 that in，造成“百分比与国家相比”的逻辑错位。",
                            "core:comparative_referent",
                        ),
                        (
                            "Norway's electric vehicle share rose steadily from Denmark's 38% to a peak of 79% during 2022.",
                            "把同一年份两国之间的横向静态比例差距误写成“从丹麦的 38% 一路攀升至 79%”的时间动态过程（rose / peak）。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "Norway occupied 79% electric vehicles, which doubled Denmark by 41% during the surveyed single year.",
                            "Norway occupied 79% 主谓宾搭配不通，且 doubled Denmark 语义变成“使丹麦翻倍”，表达完全失真。",
                            "ielts:task1_multiplier_comparison",
                        ),
                    ],
                    "用 slightly more than twice the proportion recorded in Denmark (38%) 同位语结构，一举规避 than 比较错位并嵌入精确参照值。",
                ),
            },
            {
                "sliceId": "iw03_sl3_mixed_dual_split",
                "branchTag": "mixed_dual_split",
                "badge": "写作机制 3 · 混合双图（Mixed Charts）切分铁律",
                "headlineZh": "混合双图（Pie + Bar/Table）零强行因果架构：双核并列 Overall + 一图一主体段",
                "explanationZh": "当题目同时给出两张不同维度的图表（例如：饼图展示成年人继续教育的总体动机占比，柱图展示不同年龄段学费分摊比例），两张图只是同一主题的两个观测切面，并非“图 1 导致了图 2”！切记：① Overall 写两句（图 1 最突出极值 + Meanwhile/Turning to..., 图 2 最突出对比）；② Body 1 独立写透图 1，Body 2 用 Turning to the bar chart, 独立写透图 2，严禁用 Therefore / Consequently 强行串联！",
                "formulaText": "Overall: [Chart A key feature]; meanwhile, [Chart B key feature]. | Body 1: Chart A | Body 2: Turning to the [second chart], Chart B.",
                "contrastivePair": {
                    "wrongSentence": "Career advancement was 54% in the pie chart; consequently, employers refused to pay tuition fees for older workers in the bar chart.",
                    "wrongNoteZh": "consequently 强行捏造“因为求职晋升占 54%，所以雇主拒绝给年长员工出学费”的荒谬因果链！",
                    "rightSentence": "Overall, career advancement represented the primary motivation for adult study, while the bar chart reveals that younger learners received far greater employer funding than older cohorts.",
                    "rightNoteZh": "用并列对比连词 while 平稳拼接图 A 极值与图 B 核心差异，不编造任何虚假的跨图因果。",
                },
                "microCheck": make_quick_check(
                    "iw03_s2_qc3",
                    "混合双图题：图 1（饼图）为某博物馆访客满意度分布；图 2（柱图）为各展厅日均停留分钟数。Body 2 开篇从图 1 切入图 2 时，最得体的过渡句首是？",
                    "Turning to the accompanying bar chart, average visitor dwell time varied considerably across the four exhibition halls.",
                    [
                        (
                            "As an inevitable result of the high overall satisfaction shown in the pie chart, visitors stayed 48 minutes inside Hall A.",
                            "把总体满意度直接武断定性为某单一展厅停留 48 分钟的“必然因果（inevitable result）”，触犯跨图强行因果禁令。",
                            "ielts:task1_dual_chart_causality",
                        ),
                        (
                            "Because visitor satisfaction varied across the pie chart, dwell times rose steadily from Hall D to Hall A in the bar chart.",
                            "既用 Because 强行捏造了两张独立图表间的因果关系，又把静态展厅横向对比错写成随时间稳步上升（rose steadily）。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "In my personal opinion, the bar chart below is much more informative and reliable than the first pie chart.",
                            "主观评判哪张图“更有价值更可靠”并照抄方位词 below，彻底偏离了客观图表转述的任务要求。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "Turning to the accompanying bar chart, ... 是混合双图从 Body 1 切换至 Body 2 最清晰、最中立的学术分界路标。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw03_bac_mixed_water",
            "title": "2022 淡水取用饼图 + 三国再生水投资柱图：根治假动态与跨图强行因果",
            "promptContextZh": "混合双图（2022 单年）：饼图展示全球淡水取用占比（农业 68%、工业 21%、生活 11%）；柱图对比三国市政水循环投资占比（A 国 44%、B 国 23%、C 国 15%）。",
            "beforeLabel": "Band 5.5 乱写涨跌 + 强行因果 + 倍数错位稿",
            "draftBefore": _IW03_BEFORE,
            "afterLabel": "Band 7.5 静态份额 + 中立切图 + 严谨倍数稿",
            "draftAfter": _IW03_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw03_sp1",
                    _IW03_BEFORE,
                    _IW03_AFTER,
                    "agricultural water use rose dramatically to 68%,",
                    "agriculture accounted for the lion's share of freshwater use at 68%,",
                    "TA 根治静态图假动态硬伤",
                    "2022 单年饼图根本没有时间变化，写 rose dramatically to 68% 属于把静态大头误写成动态暴涨。",
                    "换用静态主导份额核心表达 accounted for the lion's share of ... at 68%。",
                ),
                make_surgery_point(
                    "iw03_sp2",
                    _IW03_BEFORE,
                    _IW03_AFTER,
                    "while domestic water fell to 11%.",
                    "whereas domestic use represented just over a tenth at 11%.",
                    "TA + LR 静态分数近似替换",
                    "再次对单年静态占比误用下跌动词 fell，且仅报 11% 缺乏分数近似概括。",
                    "改用静态动词 represented 搭配分数近似短语 just over a tenth at 11%（略高于十分之一）。",
                ),
                make_surgery_point(
                    "iw03_sp3",
                    _IW03_BEFORE,
                    _IW03_AFTER,
                    "Therefore, in the bar chart,",
                    "Turning to the bar chart,",
                    "CC + TA 斩断跨图虚假因果",
                    "全球农业用水占比高与 A 国水循环投资比例之间并无图面因果，滥用 Therefore 属强行逻辑臆造。",
                    "替换为零因果暗示的中立切图过渡短语 Turning to the bar chart,。",
                ),
                make_surgery_point(
                    "iw03_sp4",
                    _IW03_BEFORE,
                    _IW03_AFTER,
                    "the water-recycling rate in Country A (44%) was twice higher than Country B (23%).",
                    "water-recycling investment in Country A stood at 44%, nearly twice the proportion recorded in Country B (23%).",
                    "GRA + TA 倍数比较对象对齐",
                    "拿主语 rate（比例）直接与国家名 Country B 比较造成指代错位，且 twice higher than 属于中式倍数杂交。",
                    "先用 stood at 44% 锚定主值，再用同位语 nearly twice the proportion recorded in Country B (23%) 完成同类比例严密对照。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "accounted for the lion's share of ... at [N]%",
                    "zh": "以 N% 占据了……的最大份额（静态图第一极值必备）",
                    "exampleEn": "Housing costs accounted for the lion's share of average monthly household expenditure at 43%.",
                    "exampleZh": "住房开支以 43% 占据了家庭月均总支出的最大份额。",
                },
                {
                    "phrase": "represented just under a fifth ([18–19]%)",
                    "zh": "占略低于五分之一（精准转译 18%–19% 区间静态比例）",
                    "exampleEn": "Transport expenses represented just under a fifth of total outgoings among urban residents at 19%.",
                    "exampleZh": "在城市居民中，交通费用占总支出的略低于五分之一（19%）。",
                },
                {
                    "phrase": "nearly twice the proportion recorded in [X] ([N]%)",
                    "zh": "几乎是 X 所录得比例（N%）的两倍（零指代错位倍数同位语）",
                    "exampleEn": "Renewable share in Sweden stood at 56%, nearly twice the proportion recorded in neighbouring Poland (29%).",
                    "exampleZh": "瑞典的可再生能源占比达 56%，几乎是邻国波兰所录得比例（29%）的两倍。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw03_s3_d1",
                "tierLabel": "locate",
                "branchTag": "static_proportions",
                "errorTags": ["ielts:task1_static_dynamic_mix"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "单年份静态图表“假动态涨跌词”排雷",
                    "questions": [
                        make_mcq_question(
                            "iw03_s3_d1_q1",
                            "某表格仅统计 2023 年四个年龄段人群在健身房会员中的占比（25–34 岁占 41%，60 岁以上占 9%）。下列哪句完全符合静态图语域？",
                            "Adults aged 25 to 34 constituted the largest segment at 41%, whereas seniors over 60 accounted for slightly under a tenth (9%).",
                            [
                                (
                                    "Gym membership climbed rapidly to a dramatic peak of 41% among 25-to-34-year-olds before plummeting sharply to 9% among older seniors.",
                                    "单年份不同年龄段的人口构成属于静态截面分布，绝不是“先爬升到峰值再暴跌”的时间序列过程。",
                                    "ielts:task1_static_dynamic_mix",
                                ),
                                (
                                    "As people grew older in 2023, their enthusiasm for fitness experienced a dramatic downward trend from 41% to 9%.",
                                    "既把静态会员构成偷换成了“对健身的热情”，又滥用 experienced a downward trend 动态趋势套话。",
                                    "ielts:task1_static_dynamic_mix",
                                ),
                                (
                                    "The proportion of gym members fluctuated between 9% and 41% across the four age brackets during 2023.",
                                    "fluctuated 专指同一变量随时间上下震荡，不能用来描述不同年龄组之间的静态高低差异（应写 ranged from...to...）。",
                                    "ielts:task1_static_dynamic_mix",
                                ),
                            ],
                            "constituted the largest segment 与 accounted for slightly under a tenth 纯粹刻画静态截面份额，零时间错觉。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw03_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "mixed_dual_split",
                "errorTags": ["ielts:task1_dual_chart_causality", "ielts:task1_overview"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "混合双图（Pie + Bar）宏观综述与段落切分双连测",
                    "questions": [
                        make_mcq_question(
                            "iw03_s3_d2_q1",
                            "混合双图题：图 1（饼图）展示全球食物浪费发生的四个环节占比（家庭餐桌占 53% 最高）；图 2（柱图）对比四国人均每年食物浪费公斤数（澳美最高，日韩最低）。最佳 Band 7.5 Overall 是？",
                            "Overall, households generate over half of global food waste, while the bar chart shows Australia and the US wasting far more per person than Japan and South Korea.",
                            [
                                (
                                    "Overall, because households waste 53.4% of global food in the first pie chart, Australia wastes 102 kg per person every year whereas Japan only wastes 64 kg per person.",
                                    "同时犯下两项大忌：既在 Overall 堆砌三个精确数字，又用 because 强行捏造“全球家庭占比高导致澳大利亚比日本浪费多”的荒唐因果。",
                                    "ielts:task1_dual_chart_causality",
                                ),
                                (
                                    "Overall, household food waste accounted for the largest share in the global pie chart, so governments ought to urge families to cherish precious food supplies.",
                                    "只概括了第一张饼图，完全漏掉了第二张柱图的核心特征（丢失半壁江山 TA 封顶 5–6 分），且违规加入主观道德呼吁。",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "Overall, there is one circular pie chart illustrating four waste stages and one vertical bar chart comparing four industrialised nations.",
                                    "只复述了两张图表的几何形状与图题，未提炼任何“谁占大头、哪国最高”的数据实质特征。",
                                    "ielts:task1_overview",
                                ),
                            ],
                            "一句双核并列（while 连接）：前半句锁定图 1 过半极值（over half，不写精确小数），后半句锁定图 2 国家间悬殊差距，零强行因果。",
                        ),
                        make_mcq_question(
                            "iw03_s3_d2_q2",
                            "撰写上述“全球食物浪费环节饼图 + 四国人均浪费量柱图”的两个主体细节段时，最清晰稳妥的段落分工是？",
                            "Body 1 集中对比饼图四个环节的占比与倍数；Body 2 用 Turning to the bar chart 独立对比四国的公斤数梯队。",
                            [
                                (
                                    "把饼图的全球百分比与柱图的人均公斤数直接相加求平均值，合并在同一个大段里推算各国每个环节损耗的精确克数与总吨数。",
                                    "全球占比与特定国家人均公斤数属于不同统计口径，擅自相乘或相加求值属于伪造图面不存在的数据！",
                                    "ielts:task1_dual_chart_causality",
                                ),
                                (
                                    "第一段只抄写两张图里数值最大的两个点，第二段专门探讨为什么西方发达国家居民普遍喜欢在大型超市过度囤积生鲜食品。",
                                    "既遗漏了其余六个关键比较类别，又用整段篇幅脱离图表脑补“超市囤货”社会原因。",
                                    "ielts:task1_speculation",
                                ),
                                (
                                    "在四个自然段首连续用 Therefore 与 Consequently 把两张图的每组数据逐句捆绑，证明饼图直接决定了柱图。",
                                    "碎片化四段叠加无根据的跨图因果链，会同时重创 CC（段落组织）与 TA（数据准确性）。",
                                    "ielts:task1_dual_chart_causality",
                                ),
                            ],
                            "一图一段（Chart A -> Body 1; Chart B -> Body 2）让不同量纲（% vs kg）互不干扰，阅卷官一眼看清信息层次。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw03_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "static_proportions",
                "errorTags": ["ielts:task1_static_dynamic_mix"],
                "drill": make_spot_and_fix_choice(
                    "iw03_s3_d3_spot",
                    "在 2023 年市政预算饼图中，公共交通占最大份额（41%），而文化场馆仅占略低于十分之一（9%）。",
                    [
                        "In the 2023 municipal budget pie chart,",
                        "public transit surged sharply to 41%,",
                        "whereas cultural venues",
                        "represented slightly under a tenth",
                        "at 9%.",
                    ],
                    1,
                    "public transit accounted for the largest share at 41%,",
                    [
                        (
                            "public transit experienced a dramatic upward climb to 41%,",
                            "换成名词化 climb 依然是描述时间纵向涨跌的动态表达，用于 2023 单年度饼图照样犯时态逻辑硬伤。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "public transit fluctuated up to a peak of 41%,",
                            "fluctuated 与 peak 均预设了跨时间周期的起伏过程，严禁出现在单年静态截面饼图中。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "public transit was consisted of the largest 41%,",
                            "虽然避开了涨跌词，但 consist of 不能使用被动语态，且“部分组成整体”的主宾方向完全写反。",
                            "core:passive_voice",
                        ),
                    ],
                    "In the 2023 municipal budget pie chart, public transit accounted for the largest share at 41%, whereas cultural venues represented slightly under a tenth at 9%.",
                    "2023 单年静态饼图必须删去动态飙升词 surged sharply to，改用静态极值占比结构。",
                    grammar_hint="这是一张没有年份跨度的单年度预算构成饼图，请排查并替换掉误用的时间动态涨跌谓语。",
                    error_tag="ielts:task1_static_dynamic_mix",
                ),
            },
            {
                "drillId": "iw03_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "static_multipliers",
                "errorTags": ["core:comparative_referent", "ielts:task1_multiplier_comparison"],
                "drill": make_spot_and_fix_choice(
                    "iw03_s3_d4_spot",
                    "城市家庭在宽带订阅上的支出占比（18%）几乎是农村家庭所录得比例（9.5%）的两倍。",
                    [
                        "The proportion of budget spent on broadband",
                        "among urban households stood at 18%,",
                        "which was nearly twice higher than",
                        "rural households (9.5%).",
                    ],
                    2,
                    "nearly twice the share recorded among",
                    [
                        (
                            "which increased more than double compared to",
                            "单年度静态家庭预算对比不存在“增长（increased）”的时间推进维度，且仍把支出占比直接拿去与“农村家庭”做跨类比较。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "which was nearly two times bigger than",
                            "未补出指代比例的代词或名词，导致拿“18% 的比例”直接与“农村家庭”做大小比较，指代错位未消。",
                            "core:comparative_referent",
                        ),
                        (
                            "doubling rural households rapidly at",
                            "动态分词 doubling 隐含随时间翻番的歧义，且“使农村家庭翻倍”在字面语法上荒谬不通。",
                            "ielts:task1_multiplier_comparison",
                        ),
                    ],
                    "The proportion of budget spent on broadband among urban households stood at 18%, nearly twice the share recorded among rural households (9.5%).",
                    "用同位语倍数结构 nearly twice the proportion recorded among... 确保“比例对比例”严密对齐，消除 twice higher than + 人群的错位硬伤。",
                    grammar_hint="主语核心词是“支出占比”，请检查比较结构后方是否直接与“农村家庭”发生了比较对象错位及中式倍数杂交。",
                    error_tag="core:comparative_referent",
                ),
            },
            {
                "drillId": "iw03_s3_d5",
                "tierLabel": "transform",
                "branchTag": "mixed_dual_split",
                "errorTags": ["ielts:task1_dual_chart_causality", "ielts:task1_static_dynamic_mix"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "数据对比/工序衔接组装",
                    "theme": "混合双图（饼图 + 柱图）零强行因果转场与倍数衔接组装",
                    "zhChain": [
                        "饼图极值：在饼图中，重工业占据了碳排放的最大份额（47%）",
                        "中立切图：转向随附的柱状图（绝不编造因果）",
                        "横向倍数：甲国工业减排投入比例几乎是乙国的两倍",
                    ],
                    "sentenceTemplate": (
                        "In the pie chart, heavy industry accounted for the ____ of carbon emissions at 47%. "
                        "____ the accompanying bar chart, industrial abatement investment in Country A was nearly ____ "
                        "recorded in Country B."
                    ),
                    "wordBank": [
                        "lion's share",
                        "Turning to",
                        "twice the proportion",
                        "Therefore",
                        "plummeted",
                        "because",
                    ],
                    "expectedSlots": ["lion's share", "Turning to", "twice the proportion"],
                    "fullModelSentence": (
                        "In the pie chart, heavy industry accounted for the lion's share of carbon emissions at 47%. "
                        "Turning to the accompanying bar chart, industrial abatement investment in Country A was nearly "
                        "twice the proportion recorded in Country B."
                    ),
                },
            },
            {
                "drillId": "iw03_s3_d6",
                "tierLabel": "transform",
                "branchTag": "static_multipliers",
                "errorTags": ["ielts:task1_multiplier_comparison", "ielts:task1_static_dynamic_mix"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "静态分数近似值与比较指代代词精准选填",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Static Chart Note: Dairy products constituted slightly over a third of farm revenue at 35%, "
                        "whereas orchard fruit represented just under a fifth (19%). Meanwhile, grain revenue share "
                        "in Region North was double that of Region South."
                    ),
                    "wordLimit": "NO MORE THAN THREE WORDS",
                    "wordBank": [
                        "constituted",
                        "under a fifth",
                        "that of",
                        "fluctuated",
                        "consequently",
                    ],
                    "template": (
                        "Dairy products ____ slightly over a third of farm revenue at 35%, whereas orchard fruit "
                        "represented just ____ (19%). Meanwhile, grain revenue share in Region North was double ____ Region South."
                    ),
                    "answers": [["constituted"], ["under a fifth"], ["that of"]],
                    "explanation": "constituted（构成/占）替代动态词；19% 对应 just under a fifth（略低于五分之一）；比较两侧均为 revenue share，后方必须用代词结构 that of 对齐比较对象。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw03_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "mixed_dual_split",
                "errorTags": ["ielts:task1_dual_chart_causality"],
                "drill": make_spot_and_fix_choice(
                    "iw03_s4_d1_spot",
                    "转向随附的表格，三个大洲在农业退化耕地占比上呈现出显著的地区差异。",
                    [
                        "As a direct consequence of the pie chart,",
                        "the accompanying table reveals",
                        "marked regional disparities",
                        "in the proportion of degraded farmland",
                        "across the three continents.",
                    ],
                    0,
                    "Turning to the data presented in the table,",
                    [
                        (
                            "Therefore, caused by the first pie chart,",
                            "双重强加因果（Therefore + caused by），把两张并列统计图表扭曲为荒谬的图际因果关系。",
                            "ielts:task1_dual_chart_causality",
                        ),
                        (
                            "Because global deforestation fluctuated wildly,",
                            "既犯了无据因果连接错误，又对单年份静态饼图胡乱套用 fluctuated wildly 动态震荡套话。",
                            "ielts:task1_static_dynamic_mix",
                        ),
                        (
                            "In my opinion, looking at below table,",
                            "同时踩中个人主观词 In my opinion、试卷方位词 below 前置错序以及悬垂分词三大雷区。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "Turning to the data presented in the table, the accompanying table reveals marked regional disparities in the proportion of degraded farmland across the three continents.",
                    "剔除强加给两张图表的虚假因果短语 As a direct consequence of...，改用中立客观的分图转场结构。",
                    grammar_hint="混合双图的第二主体段开头误把第一张饼图当成了原因，请替换为零因果暗示的中立转场路标。",
                    error_tag="ielts:task1_dual_chart_causality",
                ),
            },
            {
                "drillId": "iw03_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "static_proportions",
                "errorTags": ["ielts:task1_static_dynamic_mix", "ielts:task1_dual_chart_causality"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 1 混合双图（Pie + Bar）双核综述与零强行因果对比产出",
                    "taskType": "task1_detail",
                    "prompt": (
                        "The pie chart shows the global causes of farmland degradation in 2023 (% of total degraded land), "
                        "and the bar chart compares the percentage of total agricultural land degraded across three regions "
                        "in the same year. Write a 2-part Overall plus a concise Dual-Chart comparison (85–120 words; use "
                        "ZERO dynamic rise/fall verbs and ZERO spurious causal links between the two charts)."
                    ),
                    "chartSpec": {
                        "chartType": "mixed",
                        "title": "Chart A (Pie): Global Causes of Farmland Degradation (2023, %)",
                        "xLabels": ["Overgrazing", "Deforestation", "Over-cultivation", "Other"],
                        "series": [
                            {"name": "Global Share (%)", "values": [36, 30, 27, 7]},
                        ],
                    },
                    "secondChartSpec": {
                        "chartType": "bar",
                        "title": "Chart B (Bar): Degraded Share of Regional Farmland (2023, %)",
                        "xLabels": ["Region Europe", "Region Oceania", "Region North America"],
                        "series": [
                            {"name": "Degraded Farmland (%)", "values": [23, 13, 5]},
                        ],
                    },
                    "mustUse": ["Overall", "accounted for", "Turning to"],
                    "minWords": 85,
                    "maxWords": 120,
                    "modelParagraph": (
                        "Overall, overgrazing, deforestation, and over-cultivation together constituted the vast "
                        "majority of global farmland degradation in 2023, while the bar chart indicates that Region "
                        "Europe had a markedly higher proportion of degraded agricultural land than the other two "
                        "regions. In the pie chart, overgrazing accounted for the largest single share at 36%, "
                        "followed closely by deforestation (30%) and over-cultivation (27%), whereas minor factors "
                        "represented just 7%. Turning to the bar chart, degraded land made up nearly a quarter of "
                        "farmland in Region Europe (23%), almost double that of Region Oceania (13%) and over four "
                        "times the figure for Region North America (5%)."
                    ),
                    "checklist": [
                        "双核 Overall 一句覆盖两张图：前半句概括图 A 三大主因占绝大多数，后半句用 while 点出图 B 欧洲受损比例居首",
                        "全文零动态涨跌词（无 rose / fell / fluctuated / peaked），全部使用 constituted / accounted for / represented / made up 等静态占比结构",
                        "两图切换使用 Turning to the bar chart, 严守零强行因果铁律，并准确运用 almost double that of... 横向倍数比较",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw03_1",
                "cardType": "rule",
                "ruleTitleZh": "单年份静态图词汇禁令与分数倍数公式（禁涨跌词 · 分数近似 · that of 对齐）",
                "coreFormula": "accounted for the lion's share at [N]% | represented just under a fifth | nearly twice the proportion of / double that of [B]",
                "pitfallSummaryZh": "两大死罪：① 单年份饼图/表格写 rose / plummeted / fluctuated；② *The proportion of A was twice higher than B（漏掉 that of 指代）。",
                "remediationRoute": {
                    "unitId": "IW03",
                    "atomId": "atom:ielts:writing_iw03",
                    "stageIndex": 2,
                    "sliceId": "iw03_sl1_static_proportions",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW03&stage=2",
                    "labelZh": "回看 IW03 静态占比分数与倍数指代对齐切片",
                },
                "variants": [
                    make_variant(
                        "iw03_dep1_v1",
                        "某饼图展示 2023 年单一年度某大学科研经费来源（企业赞助 48%、政府拨款 33%、校友捐赠 19%）。哪句描述完全零硬伤？",
                        "Corporate sponsorship made up nearly half of funding at 48%, while alumni gifts represented just under a fifth (19%).",
                        [
                            (
                                "Corporate sponsorship climbed sharply to a dramatic peak of 48% in 2023, before falling down to 19% for alumni donations.",
                                "在单年度静态构成饼图中误用 climbed / peak / falling 等时间涨跌词，把并列构成写成了时间先后涨落。",
                                "ielts:task1_static_dynamic_mix",
                            ),
                            (
                                "Research funding fluctuated between 19% and 48% across the three funding channels throughout the single year.",
                                "fluctuated 只能描述随时间发生的上下震荡，横向描述不同类别数值跨度应使用 ranged from 19% to 48%。",
                                "ielts:task1_static_dynamic_mix",
                            ),
                            (
                                "The proportion of corporate sponsorship (48%) was more than double alumni donations (19%) across the entire 2023 university budget.",
                                "主语核心词是 proportion（占比），直接与名词短语 alumni donations 对接比较而漏掉指代词 that of，造成“比例与捐款本体相比”的指代错位。",
                                "core:comparative_referent",
                            ),
                        ],
                        "accounted for nearly half at 48% + represented just under a fifth (19%) 纯静态占比加分数近似转换，自然精准。",
                        example_sentence="Corporate sponsorship accounted for nearly half of research funding at 48%.",
                        example_zh="企业赞助以 48% 占据了科研经费的近一半。",
                    ),
                    make_variant(
                        "iw03_dep1_v2",
                        "在静态表格中，甲市公共交通通勤率为 52%，乙市为 25%。下列哪种倍数写法既语法严密又极具 Band 7.5 质感？",
                        "Public transit share in City A stood at 52%, slightly more than double that recorded in City B (25%).",
                        [
                            (
                                "Public transit commuting share in City A (52%) was more than two times larger than neighbouring City B (25%).",
                                "拿“通勤率（share）”与“乙市（City B）”跨维度直接做比较，遗漏了指代词 that in City B。",
                                "core:comparative_referent",
                            ),
                            (
                                "City A's public transit share surged to twice as fast as City B from 25% up to 52%.",
                                "静态两市横向对比不存在 surged（飙升）与 fast（速度），纯属把空间对比错写成时间增速。",
                                "ielts:task1_static_dynamic_mix",
                            ),
                            (
                                "City A occupied 52% public transit commuters, doubling City B's population in the table.",
                                "occupied 搭配错误，且把“通勤占比是两倍”荒谬篡改成了“使乙市总人口翻倍”。",
                                "ielts:task1_multiplier_comparison",
                            ),
                        ],
                        "stood at 52% 锚定主值，后接 slightly more than double that recorded in City B (25%)，代词 that 精确回指 share。",
                        example_sentence="Public transit share in City A stood at 52%, more than double that recorded in City B.",
                        example_zh="甲市公共交通占比为 52%，是乙市所录得比例的两倍多。",
                    ),
                    make_variant(
                        "iw03_dep1_v3",
                        "将孤立百分比 '31% / 24% / 9%' 转换为学术分数近似短语，下列哪组对应关系完全准确？",
                        "31% -> just under a third | 24% -> roughly a quarter | 9% -> slightly below a tenth",
                        [
                            (
                                "31% -> over a half | 24% -> nearly a third | 9% -> approximately a fifth",
                                "三个分数换算全部严重失真（31% 远未过半，24% 是四分之一而非三分之一，9% 是十分之一而非五分之一）。",
                                "ielts:task1_multiplier_comparison",
                            ),
                            (
                                "31% -> just over a third | 24% -> more than a quarter | 9% -> slightly above a tenth",
                                "上下方向全部写反：31% 低于 33.3%（应为 under），24% 低于 25%，9% 低于 10%（均不能用 over / above）。",
                                "ielts:task1_multiplier_comparison",
                            ),
                            (
                                "31% -> a majority share | 24% -> the lion's share | 9% -> an overwhelming bulk",
                                "majority（过半数 >50%）与 lion's share / bulk（最大头）均不能乱套在 31%、24%、9% 这类非过半数值上。",
                                "ielts:task1_multiplier_comparison",
                            ),
                        ],
                        "分数近似值既要分母找得准（1/3=33.3%, 1/4=25%, 1/10=10%），更要严守 over/above 与 under/below 的正负方向！",
                        example_sentence="Solar power constituted just under a third of regional generation at 31%.",
                        example_zh="太阳能发电占该地区发电总量的略低于三分之一（31%）。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw03_2",
                "cardType": "rule",
                "ruleTitleZh": "混合双图（Mixed Dual Charts）双核综述与一图一段零因果铁律",
                "coreFormula": "Overall: [图A极值], while [图B核心格局] | Body 1: 图A | Body 2: Turning to the [second chart], 图B (禁 Therefore!)",
                "pitfallSummaryZh": "混合双图三大扣分点：① Overall 漏写其中一张图（TA 封顶 5 分）；② 用 Therefore 强行编造跨图因果；③ 把不同单位强行加减相乘。",
                "remediationRoute": {
                    "unitId": "IW03",
                    "atomId": "atom:ielts:writing_iw03",
                    "stageIndex": 2,
                    "sliceId": "iw03_sl3_mixed_dual_split",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW03&stage=2",
                    "labelZh": "回看 IW03 混合双图零强行因果架构与手术卡",
                },
                "variants": [
                    make_variant(
                        "iw03_dep2_v1",
                        "混合双图题给出“图 A：2010–2020 某国医院门诊量折线图（动态上升）”与“图 B：2020 年各科室就诊占比饼图（静态截面）”。写作时应当如何调配语态与动词？",
                        "一图一策：Body 1 写折线图用 climbed 动态趋势词；Body 2 用 Turning to 切入单年饼图后立即切换为 accounted for 静态占比词。",
                        [
                            (
                                "既然图 A 具有十年时间跨度，为保持全文用词高度统一，在描写图 B 的 2020 单年饼图时也一律沿用 climbed 与 plummeted 动态涨跌词。",
                                "图 B 只是 2020 单一年的科室静态分布，把图 A 的动态词惯性带入图 B 会立刻造成单年静态图假动态硬伤。",
                                "ielts:task1_static_dynamic_mix",
                            ),
                            (
                                "在 Body 2 开头写 'Because outpatient visits rose in the line graph, dental care dropped to 12% in the pie chart.'",
                                "既用 Because 捏造了门诊总量上升导致牙科占比低的虚假跨图因果，又对饼图误用了动态词 dropped。",
                                "ielts:task1_dual_chart_causality",
                            ),
                            (
                                "在 Overall 段只概括折线图的十年上涨趋势，把饼图的极值留到文章最后一句再顺带提一个精确百分比。",
                                "Overall 漏掉两张图中任意一张的核心宏观特征都会导致综述不完整（incomplete overview），压低 TA 得分。",
                                "ielts:task1_overview",
                            ),
                        ],
                        "动静混合双图最考验“语域瞬时切换力”——动态图用趋势词，切入单年饼图瞬间锁定静态占比词，且 Overall 双图并举。",
                        example_sentence="Turning to the 2020 pie chart, general medicine accounted for the largest share of visits at 39%.",
                        example_zh="转向 2020 年饼图，全科门诊以 39% 占据了就诊量的最大份额。",
                    ),
                    make_variant(
                        "iw03_dep2_v2",
                        "为什么在混合双图中，考官极度反感考生在 Body 2 开头写 'Consequently, / Therefore, / As a result of Chart 1,'？",
                        "因为两张图表通常分别展示不同统计维度（如总量构成 vs 地区/人群细分），图面并未证明因果机制，强加因果属于主观臆测。",
                        [
                            (
                                "因为雅思学术小作文严禁使用任何超过三个音节的副词作句首逻辑过渡词，全文只能依次使用 First、Second 和 Finally。",
                                "学术小作文完全鼓励使用 Meanwhile / By contrast / Notably 等多音节过渡副词，禁用 Consequently 是因为逻辑失真而非音节数。",
                                "ielts:task1_dual_chart_causality",
                            ),
                            (
                                "因为混合双图必须合并在同一个自然段里交叉书写，根本不允许开启第二个主体细节段。",
                                "混合双图最推荐的标准布局恰恰是两个独立主体段（一图一段），只是段首应使用 Turning to... 中立过渡。",
                                "ielts:task1_grouping",
                            ),
                            (
                                "因为只有在大作文 Task 2 的结尾段才允许出现因果连接词，其余任何段落使用因果词都会扣语法分。",
                                "大作文主体段论证因果完全合法；仅在 Task 1 图面未标明因果关系时才严禁强行捏造跨图因果。",
                                "ielts:task1_dual_chart_causality",
                            ),
                        ],
                        "用 Turning to / With regard to / Meanwhile 等中立视角转换词替代强因果连词，是守住混合双图 TA 7+ 的护身符。",
                        example_sentence="Meanwhile, the accompanying table reveals substantial differences in average personal spending across age groups.",
                        example_zh="与此同时，随附表格揭示了各年龄段在人均开支上的显著差异。",
                    ),
                    make_variant(
                        "iw03_dep2_v3",
                        "若混合双图在 Overall 段只有两句话预算，哪一种信息配比最符合 Band 7.5 评分准则？",
                        "1:1 对称配比——首句提炼图 A 最显著趋势或极值，次句用 Meanwhile 提炼图 B 核心极值差距，全程零具体数字。",
                        [
                            (
                                "4:0 偏科配比——用两句长难句把图 A 的四个扇区精确百分比全部报完，对图 B 绝口不提以节省字数。",
                                "只概括一张图而完全遗漏另一张图，会被阅卷官直接判定为未能覆盖全部图表的宏观信息（TA <= 6）。",
                                "ielts:task1_overview",
                            ),
                            (
                                "数字拼盘配比——首句抄写图 A 最高与最低的两个精确小数，次句抄写图 B 最高与最低的两个精确小数，并深入剖析背后的国家经济政策成因。",
                                "同时踩中“Overall 堆砌孤立精确数字”与“脑补场外经济政策原因”两颗高危地雷。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "题干复读配比——第一句再次说图 A 是个饼图，第二句再次说图 B 是张表格，不透露任何高低与趋势。",
                                "与首段 Intro 完全同质化重复，没有提炼出任何数据高低或走势洞察，等同于没有写 Overview。",
                                "ielts:task1_overview",
                            ),
                        ],
                        "混合双图 Overall = 图 A 核心特征（1 句）+ 图 B 核心特征（1 句），两碗水端平且零具体数字。",
                        example_sentence="Overall, rail dominated freight volume in the pie chart, whereas the table highlights steep regional cost gaps.",
                        example_zh="总体而言，饼图中铁路主导了货运量，而表格突显了陡峭的地区成本差距。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 4. IW04 — Task 1 Historical & Planned Comparison Maps
# =============================================================================
_IW04_BEFORE = (
    "In the up-left corner of the map, the old pine trees were demolished to build a car park. "
    "Under the river, the shoe factory remained same. Also, in the 2035 future plan, workers "
    "constructed a new pedestrian bridge across the harbour."
)
_IW04_AFTER = (
    "In the north-western corner of the site, the dense pine woodland has been cleared to make "
    "way for an expanded car park. Along the southern bank of the river, the historic shoe "
    "factory has remained intact. Furthermore, under the 2035 redevelopment plan, a new "
    "pedestrian bridge is scheduled to be erected across the harbour."
)

IW04: Dict[str, Any] = {
    "unitId": "IW04",
    "atomId": "atom:ielts:writing_iw04",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 4,
    "code": "IW04",
    "titleZh": "Task 1 今昔与规划对比地图题（Maps）：方位坐标系、六大变迁动词与双时间轴时态",
    "subtitleZh": "戒掉左上右下看图说话与“拆除树林”中式搭配：建立罗盘相对坐标、六族空间变迁被动链与今昔/规划双时态体系",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.4"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么地图题明明把每一栋楼的变化都点到了，LR 和 GRA 却双双跌破 6 分？",
        "scenarioContextZh": "地图题三大高频重灾区：① 把地理平面图当成手机屏幕，满篇写 on the top-left / under the road（把南方写成“在马路底下”！）；② 乱用建筑拆除词 demolished 去拆森林树木（*the trees were demolished）；③ 遇到“现状 vs 2035 规划图”还机械套用过去时 was built！",
        "contrastivePair": {
            "wrongSentence": (
                "On the left-top side, the forest was demolished, and in the 2035 plan a sports centre "
                "was built near the river."
            ),
            "wrongNoteZh": "left-top 属非正式口语看图方位；demolished 只能拆建筑物绝不能拆树林；2035 未来规划图误用一般过去时 was built 造成严重时态崩塌！",
            "rightSentence": (
                "In the north-western sector, the woodland is scheduled to be cleared to make way for a "
                "sports centre adjacent to the river under the 2035 redevelopment plan."
            ),
            "rightNoteZh": "罗盘方位 north-western + 砍伐清林专属搭配 cleared to make way for + 相对锚点 adjacent to + 未来规划被动式 is scheduled to be... 四维满分。",
        },
        "cognitiveInsightZh": "高分地图题靠三套精密坐标：① 空间轴用“八向罗盘词（north-western）+ 相对几何关系（adjacent to / running parallel to）”；② 动作轴严分六大变迁动词家族（拆建、清林、扩建、改建、搬迁、原封未动）；③ 时间轴严锁双轨时态（过去→现在用现在完成被动 has been converted；现在→未来规划用 is scheduled / projected to be converted）！",
        "entryQuickCheck": make_quick_check(
            "iw04_s1_qc",
            "某地图对比“城镇中心现状（Present）”与“2035 年改造规划（Proposed 2035 Plan）”：东北角的一片树林将被砍伐改建为图书馆。哪句表达完全正确？",
            "In the north-eastern corner, the existing woodland is scheduled to be cleared to make way for a public library.",
            [
                (
                    "In the right-up corner of the paper, the existing trees were demolished to construct a public library.",
                    "连踩三雷：right-up 口语屏幕方位、trees were demolished（树不能用 demolish 拆毁）、2035 未来规划误用过去时 were。",
                    "ielts:task1_map_collocation",
                ),
                (
                    "Above the town centre on the right hand, workers have already demolished the forest into a public library building.",
                    "above / right hand 空间参照失准，现在完成时 have already... 与 2035 尚未发生的未来规划时间轴直接冲突，且拆树林用词错误。",
                    "ielts:task1_map_tense",
                ),
                (
                    "To the north-east outside, the forest will vanish itself because citizens need a modern library to read books.",
                    "to the north-east 表示镇界外部（应在内部用 in），forest will vanish itself 拟人怪异，且违规脑补“市民需要读书”原因。",
                    "ielts:task1_map_spatial",
                ),
            ],
            "in the north-eastern corner（界内罗盘方位）+ is scheduled to be cleared（未来规划被动 + 清林专属词）+ to make way for（腾出空间改建），严丝合缝。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw04_sl1_spatial_anchors",
                "branchTag": "spatial_anchors",
                "badge": "写作机制 1 · 罗盘与相对几何坐标",
                "headlineZh": "扔掉 top / bottom / left / right：用八向罗盘词 + 拓扑相对关系词精准定位",
                "explanationZh": "凡带指南针（默认上北下南左西右东）的室外地图，一律禁用 top/under/left/right！① 区域内部方位用 in the north-western corner / in the southern sector（注意连字符形容词 north-western）；② 紧邻与相对位置用 adjacent to（毗邻）、directly opposite（正对）、running parallel to（与……平行延伸）、bisecting the site from west to east（由西向东横穿场地）、along the eastern bank of the river（沿河东岸）。",
                "formulaText": "In the [north-western] corner / Along the [eastern] bank / running parallel to [X] / situated adjacent to [Y].",
                "contrastivePair": {
                    "wrongSentence": "Under the main street and on the left of the park, a new cycle path goes same direction as the railway.",
                    "wrongNoteZh": "under the street 会让人误以为是地下隧道！on the left of 与 goes same direction as 极其口语粗糙。",
                    "rightSentence": "To the south of the main avenue and immediately west of the park, a new cycle lane runs parallel to the railway line.",
                    "rightNoteZh": "to the south of / immediately west of 方位精准无歧义，runs parallel to 几何关系优雅地道。",
                },
                "microCheck": make_quick_check(
                    "iw04_s2_qc1",
                    "地图显示：一条新建步行街位于医院正对面，且与海岸线平行延伸。下列哪句空间坐标描写最地道？",
                    "A newly pedestrianised promenade runs parallel to the coastline, directly opposite the municipal hospital.",
                    [
                        (
                            "Underneath the municipal hospital, a new walking street lies in the bottom part beside the southern sea line.",
                            "underneath 与 bottom 把平面地图上的南侧错写成了“医院地底下”与纸张底部，空间语域严重失格。",
                            "ielts:task1_map_spatial",
                        ),
                        (
                            "On the left-hand side from the hospital face, a pedestrian road walks along same line with the beach.",
                            "left-hand side 取决于观察者站位极易引发歧义，且 a road walks 拟人搭配荒谬不通。",
                            "ielts:task1_map_spatial",
                        ),
                        (
                            "In the south of the hospital external boundary, a footpath is parallel with coast on my right view.",
                            "位于医院外部南侧应用 to the south of（in 表示在医院内部南区），且 on my right view 主观视角违规。",
                            "ielts:task1_map_spatial",
                        ),
                    ],
                    "stretches parallel to the coastline（与海岸线平行延伸）+ situated directly opposite...（正对……）构成零歧义专业测绘级描写。",
                ),
            },
            {
                "sliceId": "iw04_sl2_transformation_verbs",
                "branchTag": "transformation_verbs",
                "badge": "写作机制 2 · 六大空间变迁动词家族",
                "headlineZh": "建筑拆建 vs 绿植清除各归其位：掌握地图题六大变迁家族与零施事被动语态",
                "explanationZh": "地图题严禁通篇写 people built / workers removed！全部改用客观无施事被动语态，并严守六大家族边界：① 拆除清理：建筑用 demolished / knocked down，**树木农田必须用 chopped down / cut down / cleared（绝不可写 *trees were demolished！）**；② 新建铺设：立体建筑用 erected / constructed，道路公园用 laid out / installed；③ 扩建延伸：expanded / extended / widened；④ 改造易途：converted into / repurposed as；⑤ 迁移挪位：relocated to；⑥ 原封未动（主动语态！）：remained intact / stayed unchanged。",
                "formulaText": "Buildings: demolished / erected / converted into / expanded / relocated | Trees: cleared / chopped down | Unchanged: remained intact.",
                "contrastivePair": {
                    "wrongSentence": "The oak trees were demolished, the old warehouse was remained intact, and people built a wider road.",
                    "wrongNoteZh": "树木误配 demolished；不及物系表结构 remained intact 被错误加上助动词 was 写成被动；people built 口语化。",
                    "rightSentence": "The oak woodland was cleared, the historic warehouse remained intact, and the access road was substantially widened.",
                    "rightNoteZh": "林地配 was cleared，未变建筑配主动语态 remained intact，道路拓宽配 was substantially widened，三处搭配零瑕疵。",
                },
                "microCheck": make_quick_check(
                    "iw04_s2_qc2",
                    "对比 2000 年与今日校园地图：① 南侧果园被砍掉腾地；② 旧体育馆改造成了艺术中心；③ 钟楼原封未动。哪句变迁动词搭配 100% 准确？",
                    "The southern orchard has been cleared, the old gym has been converted into an arts centre, and the clock tower has remained intact.",
                    [
                        (
                            "The southern orchard has been demolished, the former gymnasium has changed an arts centre, while the clock tower was remained intact.",
                            "果园树木严禁用 demolished 拆毁；changed 漏了介词 into 且宜用被动；remained intact 严禁加 was 变被动。",
                            "ielts:task1_map_collocation",
                        ),
                        (
                            "Workers chopped down the former gymnasium, erected away the southern orchard, and kept the clock tower relocate.",
                            "把砍树词 chopped down 错安在体育馆建筑上，erected（竖立建造）与 away 语义矛盾，kept...relocate 语法混乱。",
                            "ielts:task1_map_collocation",
                        ),
                        (
                            "The southern orchard was disappeared, the old gym was expanded into an arts centre, and the clock tower was kept intact.",
                            "不及物动词 disappear 无被动语态（不能写 was disappeared），旧馆改作他用应写 converted into 而非原地扩建 expanded，且保留原貌宜用主动 remained intact。",
                            "core:passive_voice",
                        ),
                    ],
                    "果园配 cleared、建筑转型配 converted into、保留原貌配主动语态 has remained intact，六大家族分工井然。",
                ),
            },
            {
                "sliceId": "iw04_sl3_map_tense_axes",
                "branchTag": "map_tense_axes",
                "badge": "写作机制 3 · 今昔 vs 规划双时间轴时态",
                "headlineZh": "看清图题年份再下笔：Past→Present（现在完成被动）vs Present→Future Plan（规划将来被动）",
                "explanationZh": "地图题有三大标准时间轴组合：① 双过去年（1990 vs 2010）：全用一般过去时（stood -> was converted）；② 过去 vs 现在（2000 vs Present/Today）：过去状态用一般过去时（occupied），延续至今的改造结果用**现在完成时被动（has been demolished / has been pedestrianised）**；③ 现在 vs 未来规划（Current Layout vs Proposed 2035 Plan）：现状用一般现在时（currently stands），规划动作严禁用过去时，也别满篇单调写 will be，升级为 **is scheduled / projected / set / proposed to be converted into...**！",
                "formulaText": "2000→Present: [X] stood... but has since been converted into... | Present→2035 Plan: [X] currently occupies..., yet is scheduled to be relocated to...",
                "contrastivePair": {
                    "wrongSentence": "In the 2030 future redevelopment plan, the bus station was relocated to the east and a tram line has been built.",
                    "wrongNoteZh": "2030 年规划尚未发生，混用一般过去时 was relocated 与现在完成时 has been built 造成严重时间轴错乱！",
                    "rightSentence": "Under the 2030 redevelopment proposal, the bus terminus is scheduled to be relocated eastwards, while a new tramway is projected to be constructed.",
                    "rightNoteZh": "is scheduled to be relocated 与 is projected to be constructed 精准传递“规划拟建”属性，句法庄重高级。",
                },
                "microCheck": make_quick_check(
                    "iw04_s2_qc3",
                    "图题为：'The maps show Meadowbrook Harbour in 1995 and its current layout today.' 描述“当年西岸的鱼市如今已被改建为海鲜餐厅排档”时，最准确的时态是？",
                    "The fish market that stood on the western quay in 1995 has since been converted into a row of seafood restaurants.",
                    [
                        (
                            "The fish market standing on the western quay in 1995 is scheduled to be converted into seafood restaurants in the future.",
                            "图题对比的是 1995 与 today（现状），改造已经完成，误用未来规划句型 is scheduled to be 颠倒了已成事实与未来计划。",
                            "ielts:task1_map_tense",
                        ),
                        (
                            "The fish market on the western quay currently stands there in 1995 and converts into seafood restaurants today.",
                            "1995 过去时间点不能配一般现在时 currently stands，且市场“被改建”漏用了被动语态。",
                            "ielts:task1_map_tense",
                        ),
                        (
                            "The fish market on the western quay had been converted into seafood restaurants before 1995 even started.",
                            "过去完成时 had been converted 意为“在 1995 年之前就已改完”，与 1995 年图上仍是鱼市的事实完全相悖。",
                            "ielts:task1_map_tense",
                        ),
                    ],
                    "定语从句一般过去时 that stood ... in 1995 锚定昔日原貌，主句现在完成被动 has since been converted into 连通今日现状。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw04_bac_harbour_redevelopment",
            "title": "港口综合体今昔与 2035 规划图：方位、拆树搭配与规划时态四刀根治",
            "promptContextZh": "地图对比：松树林（西北角）被清除扩建停车场；河南岸历史鞋厂保留原貌；2035 规划拟在海港上架设步行桥。",
            "beforeLabel": "Band 5.5 屏幕方位 + 拆毁树木 + 规划过去时错乱稿",
            "draftBefore": _IW04_BEFORE,
            "afterLabel": "Band 7.5 罗盘测绘坐标 + 精准变迁被动 + 规划时态稿",
            "draftAfter": _IW04_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw04_sp1",
                    _IW04_BEFORE,
                    _IW04_AFTER,
                    "In the up-left corner of the map, the old pine trees were demolished to build a car park.",
                    "In the north-western corner of the site, the dense pine woodland has been cleared to make way for an expanded car park.",
                    "LR 方位语域 + 绿植清除搭配",
                    "up-left corner 属于看纸张的非正式口语，且把建筑拆除词 demolished 错用在 pine trees 上。",
                    "升级为罗盘坐标 In the north-western corner of the site，树木改用 woodland has been cleared to make way for...。",
                ),
                make_surgery_point(
                    "iw04_sp2",
                    _IW04_BEFORE,
                    _IW04_AFTER,
                    "Under the river,",
                    "Along the southern bank of the river,",
                    "TA + LR 消除“河底下”空间歧义",
                    "Under the river 字面意思是“在河水正下方/河床底下”，把平面图南岸写成了水下建筑。",
                    "改用精准水岸拓扑介词短语 Along the southern bank of the river,（沿河南岸）。",
                ),
                make_surgery_point(
                    "iw04_sp3",
                    _IW04_BEFORE,
                    _IW04_AFTER,
                    "the shoe factory remained same.",
                    "the historic shoe factory has remained intact.",
                    "GRA + LR 原封未动学术表达",
                    "remained same 漏了定冠词 the 且口语化，未能与今昔时间轴建立完成时连接。",
                    "升级为地图题保留原貌标准主动完成时结构 has remained intact（完好保留/原封未动）。",
                ),
                make_surgery_point(
                    "iw04_sp4",
                    _IW04_BEFORE,
                    _IW04_AFTER,
                    "in the 2035 future plan, workers constructed a new pedestrian bridge across the harbour.",
                    "under the 2035 redevelopment plan, a new pedestrian bridge is scheduled to be erected across the harbour.",
                    "GRA 未来规划被动时态纠偏",
                    "2035 年属于尚未实施的未来规划，误用一般过去时 constructed 构成严重时态硬伤，且 workers 施事冗余。",
                    "改为 under the 2035 redevelopment plan + 规划将来被动式 is scheduled to be erected。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "has been cleared to make way for ...",
                    "zh": "（树林/农田）已被清除，为……腾出空间",
                    "exampleEn": "A stretch of coastal woodland has been cleared to make way for a solar desalination facility.",
                    "exampleZh": "一片沿海灌木林地已被清除，为太阳能海水淡化设施腾出建设空间。",
                },
                {
                    "phrase": "Along the southern bank of the river, ... has remained intact",
                    "zh": "沿河南岸，……原封未动/完好保留（注意 remain 永不用被动！）",
                    "exampleEn": "Along the southern bank of the river, the nineteenth-century lighthouse has remained intact throughout the redevelopment.",
                    "exampleZh": "沿河南岸，这座十九世纪的灯塔在整个改造过程中完好保留、原封未动。",
                },
                {
                    "phrase": "is scheduled to be erected / converted into ...",
                    "zh": "按规划拟新建 / 拟改建为……（未来规划地图黄金句型）",
                    "exampleEn": "Under the municipal master plan, the disused tram depot is scheduled to be converted into a community gallery.",
                    "exampleZh": "根据市政总体规划，这座废弃的有轨电车车库拟被改建为社区美术馆。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw04_s3_d1",
                "tierLabel": "locate",
                "branchTag": "transformation_verbs",
                "errorTags": ["ielts:task1_map_collocation"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "地图题六大变迁动词家族搭配精准辨析",
                    "questions": [
                        make_mcq_question(
                            "iw04_s3_d1_q1",
                            "地图显示某大学东侧的一片桦树林（birch trees）被移除以修建研究生宿舍。下列哪句动词搭配完全符合母语学术规范？",
                            "The birch trees on the eastern fringe were chopped down and cleared to make way for postgraduate halls of residence.",
                            [
                                (
                                    "The birch trees on the eastern fringe were demolished and knocked down to build new postgraduate halls of residence.",
                                    "demolished 与 knocked down 专指推倒砖石混凝土人工建筑物，绝对不能用于自然树木或森林！",
                                    "ielts:task1_map_collocation",
                                ),
                                (
                                    "The birch trees on the eastern fringe were relocated into postgraduate halls of residence by university builders.",
                                    "relocated 意为“搬迁至另一地点保留”，而原址建宿舍说明树林已被清除改建而非搬进宿舍。",
                                    "ielts:task1_map_collocation",
                                ),
                                (
                                    "The birch trees on the eastern fringe were remained disappeared so postgraduate halls could rise rapidly.",
                                    "remain 是系动词无被动语态，disappear 也是不及物动词，were remained disappeared 属于双重语法坍塌。",
                                    "core:passive_voice",
                                ),
                            ],
                            "树木移除专属搭配为 chopped down / cut down / cleared，接结果状语 to make way for... 最地道。",
                        ),
                        make_mcq_question(
                            "iw04_s3_d1_q2",
                            "旧图中的小型邮局在西侧路口，新图中西侧路口变成了咖啡馆，而邮局出现在了东侧市政厅旁边。描述邮局变化最精准的动词是？",
                            "The post office has been relocated from the western junction to a new site adjacent to the town hall in the east.",
                            [
                                (
                                    "The post office has been expanded continuously from the western junction all the way across town to the eastern hall.",
                                    "expanded 指原地面积扩大，写成从西路口一直扩张横跨全镇变成巨型邮局与图意完全不符。",
                                    "ielts:task1_map_collocation",
                                ),
                                (
                                    "The post office has remained completely intact at the western junction while cloning another branch in the east.",
                                    "西侧原址已变成咖啡馆，说明原邮局并未保留在原位（remained intact 错误），而是整体迁址。",
                                    "ielts:task1_map_collocation",
                                ),
                                (
                                    "The western post office was demolished completely, leaving the redeveloped town centre without any postal facility.",
                                    "只看到西侧原址被咖啡馆取代，却漏看了东侧市政厅旁重新标出的邮局图例，误判为全镇彻底取消了邮政设施。",
                                    "ielts:task1_overview",
                                ),
                            ],
                            "原址改作他用、同功能设施在另一方位重现，对应六大家族中的“迁移挪位”：has been relocated from A to B。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw04_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "spatial_anchors",
                "errorTags": ["ielts:task1_map_spatial"],
                "drill": make_spot_and_fix_choice(
                    "iw04_s3_d2_spot",
                    "在工业园区的东南角，新建了一座与货运铁路平行延伸的物流仓库。",
                    [
                        "On the right-bottom corner of the drawing,",
                        "a modern logistics warehouse",
                        "has been constructed,",
                        "running parallel to",
                        "the freight railway line.",
                    ],
                    0,
                    "In the south-eastern corner of the industrial estate,",
                    [
                        (
                            "Underneath the right-hand side of the paper,",
                            "继续把平面图纸当成竖立屏幕，underneath 与 paper 彻底破坏了地理空间报告的真实感与学术语域。",
                            "ielts:task1_map_spatial",
                        ),
                        (
                            "To the south-eastern outside of the industrial estate,",
                            "介词 to 表示脱离边界位于园区外部，与“园区内部东南角”矛盾，且 to the 后应接名词 south-east。",
                            "ielts:task1_map_spatial",
                        ),
                        (
                            "At my personal right-down view of the estate,",
                            "引入第一人称主观视角 my personal... 与中式英语拼凑词 right-down，违反客观空间描写准则。",
                            "ielts:task1_map_spatial",
                        ),
                    ],
                    "In the south-eastern corner of the industrial estate, a modern logistics warehouse has been constructed, running parallel to the freight railway line.",
                    "内部角落一律采用“In the + 连字符复合罗盘形容词（south-eastern）+ corner of + 场地名词”，彻底摒弃 right-bottom。",
                    grammar_hint="地图方位严禁使用针对图纸上下左右的口语词，请替换为园区边界内部的规范罗盘复合方位短语。",
                    error_tag="ielts:task1_map_spatial",
                ),
            },
            {
                "drillId": "iw04_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "map_tense_axes",
                "errorTags": ["ielts:task1_map_tense"],
                "drill": make_spot_and_fix_choice(
                    "iw04_s3_d3_spot",
                    "根据 2032 年校园扩建规划，现有的露天网球场拟被改建为一座三层实验大楼。",
                    [
                        "Under the 2032 campus expansion proposal,",
                        "the existing outdoor tennis courts",
                        "were converted into",
                        "a three-storey laboratory complex.",
                    ],
                    2,
                    "are scheduled to be converted into",
                    [
                        (
                            "had already been fully converted into",
                            "过去完成时表示“过去的过去早已完工”，与 2032 年尚未动工的远期规划时间轴完全颠倒。",
                            "ielts:task1_map_tense",
                        ),
                        (
                            "are scheduled converting straight into",
                            "省略了被动不定式助词，变成主语网球场主动去“转换某物”的语法错句。",
                            "core:passive_voice",
                        ),
                        (
                            "have been remained permanently as",
                            "既犯了 remain 系动词滥用被动的语法错，又把“改建为实验楼”篡改成了“维持原状”。",
                            "core:passive_voice",
                        ),
                    ],
                    "Under the 2032 campus expansion proposal, the existing outdoor tennis courts are scheduled to be converted into a three-storey laboratory complex.",
                    "2032 年规划图描述尚未发生的拟议改造，复数主语 tennis courts 应搭配将来规划被动结构 are scheduled to be converted into。",
                    grammar_hint="句首明确点出这是 2032 年的未来扩建提案，请将误用的一般过去时被动修正为复数主语对应的未来规划被动式。",
                    error_tag="ielts:task1_map_tense",
                ),
            },
            {
                "drillId": "iw04_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "spatial_anchors",
                "errorTags": ["ielts:task1_map_spatial"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "方位介词 in / on / to 的边界拓扑辨析",
                    "questions": [
                        make_mcq_question(
                            "iw04_s3_d4_q1",
                            "在雅思地图题的空间方位介词体系中，考生极易混淆 'in the north of' 与 'on the northern edge of' 以及 'to the north of' 这三种表达，它们各自对应的地理边界拓扑关系究竟是什么？",
                            "in 表示位于城镇边界内部的北区；on 表示紧贴城镇北侧边界线/外沿；to 表示脱离城镇边界、在城外北面某处。",
                            [
                                (
                                    "三个介词在雅思地图题中完全等价，只需为了词汇多样性在第一句写 in、第二句写 on、第三句随机换成 to 即可。",
                                    "胡乱交替 in / to 会把“镇内北区的商店”写到“镇外荒野”，造成严重的空间位置失真扣分！",
                                    "ielts:task1_map_spatial",
                                ),
                                (
                                    "in 只能用于室内房间平面图，to 只能用于室外城市地图，而 on 只能用于有河流经过的桥梁上方。",
                                    "in / on / to 的分工取决于“包含 vs 接壤 vs 分离”的拓扑边界关系，与室内外场景并无机械绑定。",
                                    "ielts:task1_map_spatial",
                                ),
                                (
                                    "to the north of 表示正上方天空或高架桥，in the north of 表示地下通道，on 表示地面平层建筑。",
                                    "把平面罗盘方位介词曲解成了垂直高空与地下三维高度，完全违背英语方位介词本义。",
                                    "ielts:task1_map_spatial",
                                ),
                            ],
                            "牢记“in 内、on 边、to 外”三字拓扑口诀，写城区内部改造一律用 in the northern sector，写城外农田才用 to the north of the town。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw04_s3_d5",
                "tierLabel": "transform",
                "branchTag": "transformation_verbs",
                "errorTags": ["ielts:task1_map_collocation", "ielts:task1_map_spatial"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "数据对比/工序衔接组装",
                    "theme": "地图空间坐标锚定 + 清林腾地 + 原貌保留复合句组装",
                    "zhChain": [
                        "相对坐标：紧邻中央车站东侧的农田",
                        "清林腾地：已被清除，为新建环形公交枢纽腾出空间",
                        "原貌对比：而车站北面的市政公园则完好保留、原封未动",
                    ],
                    "sentenceTemplate": (
                        "The farmland situated ____ the eastern side of the central station has been ____ "
                        "a new bus interchange, whereas the municipal park to the north has ____."
                    ),
                    "wordBank": [
                        "adjacent to",
                        "cleared to make way for",
                        "remained intact",
                        "demolished",
                        "was remained",
                        "because",
                    ],
                    "expectedSlots": ["adjacent to", "cleared to make way for", "remained intact"],
                    "fullModelSentence": (
                        "The farmland situated adjacent to the eastern side of the central station has been "
                        "cleared to make way for a new bus interchange, whereas the municipal park to the north "
                        "has remained intact."
                    ),
                },
            },
            {
                "drillId": "iw04_s3_d6",
                "tierLabel": "transform",
                "branchTag": "map_tense_axes",
                "errorTags": ["ielts:task1_map_tense", "ielts:task1_map_spatial"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "今昔与规划双时间轴地图题核心谓语及坐标选填",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Site Survey: Since 2005, the ferry pier has been extended eastwards along the coast. "
                        "Meanwhile, under the 2035 master plan, the gravel car park running parallel to the beach "
                        "is projected to be pedestrianised."
                    ),
                    "wordLimit": "NO MORE THAN THREE WORDS",
                    "wordBank": [
                        "has been extended",
                        "parallel to",
                        "projected to",
                        "demolished",
                        "under the map",
                    ],
                    "template": (
                        "Since 2005, the ferry pier ____ eastwards along the coast. Meanwhile, under the 2035 "
                        "master plan, the gravel car park running ____ the beach is ____ be pedestrianised."
                    ),
                    "answers": [["has been extended"], ["parallel to"], ["projected to"]],
                    "explanation": "Since 2005 连通今日用现在完成被动 has been extended；与海滩平行延伸用 running parallel to；2035 规划拟步行化用 is projected to be pedestrianised。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw04_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "transformation_verbs",
                "errorTags": ["ielts:task1_map_collocation", "ielts:task1_map_spatial"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "地图空间坐标与被动改造造句迁移",
                    "zhPrompt": "位于河岸东侧的旧仓库已被拆除，并改建成了与主干道平行的河滨步道。（请使用 demolished 或 converted into，搭配 parallel to，严禁用 left/right）",
                    "scene": "Task 1 城镇河滨今昔对比地图细节段",
                    "keySkeleton": "The old warehouse on the eastern bank ... has been demolished and converted into ... parallel to ...",
                    "hintKeywords": ["eastern bank", "has been demolished", "converted into", "parallel to"],
                    "requiredPatterns": ["eastern", "parallel to"],
                    "acceptableAnswers": [
                        "The old warehouse on the eastern bank of the river has been demolished and converted into a riverside walkway running parallel to the main road.",
                        "Along the eastern bank of the river, the former warehouse has been demolished to make way for a riverside promenade parallel to the main road.",
                    ],
                    "naturalRef": "The old warehouse on the eastern bank of the river has been demolished and converted into a riverside walkway running parallel to the main road.",
                    "formalRef": "Situated along the eastern riverbank, the disused warehouse has been demolished and redeveloped into a landscaped promenade running parallel to the main thoroughfare.",
                    "pitfallTip": "建筑物拆除可用 demolished（树木才禁用），今昔对比（已发生且持续至今）优先用现在完成被动 has been demolished，切勿写 on the right of the river。",
                    "errorTag": "ielts:task1_map_spatial",
                    "source": dict(SRC),
                },
            },
            {
                "drillId": "iw04_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "map_tense_axes",
                "errorTags": ["ielts:task1_map_spatial", "ielts:task1_map_tense", "ielts:task1_map_collocation"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 1 今昔对比地图（2000 vs Present）方位分段实战产出",
                    "taskType": "task1_detail",
                    "prompt": (
                        "The two maps illustrate the layout of a British coastal village in 2000 and its "
                        "redeveloped state at present. Write a concise Overall plus ONE cohesive spatial detail "
                        "paragraph (85–120 words) using compass/relative spatial anchors, accurate passive "
                        "transformation verbs (remember: trees are cleared, NOT demolished!), and Present Perfect tense."
                    ),
                    "chartSpec": {
                        "chartType": "map",
                        "title": "Coastal Village Redevelopment (2000 vs Present)",
                    },
                    "mapComparisonSpec": {
                        "beforeLabel": "Coastal Village in 2000",
                        "afterLabel": "Coastal Village at Present",
                        "beforeFeatures": [
                            "North-west: dense pine woodland adjacent to narrow country lane",
                            "North-east: small primary school and post office",
                            "South-west (along coast): fishing docks and fish market",
                            "South-east: farmland and historic stone lighthouse",
                        ],
                        "afterFeatures": [
                            "North-west: woodland cleared -> seaside hotel & widened dual-carriageway road",
                            "North-east: primary school expanded; post office remained intact",
                            "South-west (along coast): docks demolished -> yacht marina & seafood cafés parallel to beach",
                            "South-east: farmland converted into public golf course; historic lighthouse remained intact",
                        ],
                    },
                    "mustUse": ["Overall", "cleared", "remained intact"],
                    "minWords": 85,
                    "maxWords": 120,
                    "modelParagraph": (
                        "Overall, the coastal village has undergone extensive modernisation from a quiet fishing "
                        "and farming settlement into a tourism-oriented resort, although several civic landmarks "
                        "have been preserved. In the north-western sector, the pine woodland has been cleared to "
                        "make way for a seaside hotel served by a newly widened road. In the north-east, the primary "
                        "school has been expanded, whereas the adjacent post office has remained intact. Along "
                        "the south-western coastline, the old fishing docks and market have been demolished and "
                        "replaced by a yacht marina and cafés running parallel to the beach. Meanwhile, the "
                        "south-eastern farmland has been converted into a golf course beside the untouched "
                        "historic lighthouse."
                    ),
                    "checklist": [
                        "Overall 一句话点破定性蜕变（从传统渔农聚落升级为海滨旅游度假地 + 部分历史地标得以保留）",
                        "全程零 left / right / top / bottom 口语词，纯用 north-western / along the south-western coastline / parallel to / adjacent 罗盘相对坐标",
                        "树林用 has been cleared（未误用 demolished）、保留建筑用主动语态 has remained intact，且 2000→Present 全程严守现在完成时体系",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw04_1",
                "cardType": "rule",
                "ruleTitleZh": "地图题空间坐标与六大变迁动词铁律（罗盘替代上下左右 · 清林用 cleared · 保留用主动）",
                "coreFormula": "In the [north-western] corner / parallel to / adjacent to | Trees: cleared/chopped down | Buildings: demolished/erected/converted | Unchanged: remained intact",
                "pitfallSummaryZh": "三大硬伤：① 写 top-left / under the river；② *trees were demolished（拆楼词拆树）；③ *was remained intact（系动词错加被动）。",
                "remediationRoute": {
                    "unitId": "IW04",
                    "atomId": "atom:ielts:writing_iw04",
                    "stageIndex": 2,
                    "sliceId": "iw04_sl2_transformation_verbs",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW04&stage=2",
                    "labelZh": "回看 IW04 空间坐标与六大变迁动词家族切片",
                },
                "variants": [
                    make_variant(
                        "iw04_dep1_v1",
                        "地图题中要表达“公园西南角的一片果树被砍除，原址新建了露天剧场”，下列哪句完全零搭配硬伤？",
                        "In the south-western corner, the fruit trees were chopped down to make way for an open-air amphitheatre.",
                        [
                            (
                                "On the bottom-left corner of the park, the fruit trees were demolished to build an open-air amphitheatre.",
                                "bottom-left 属非正式图纸方位词，且树木植物严禁搭配建筑物爆破拆除词 demolished。",
                                "ielts:task1_map_collocation",
                            ),
                            (
                                "To the south-west outside the park, the fruit trees were relocated away into an open-air amphitheatre.",
                                "to the south-west 把公园内部西南角错推到了公园围墙外部，且 relocated into（把树搬进剧场变成剧场）不通。",
                                "ielts:task1_map_spatial",
                            ),
                            (
                                "Below the western path of the park, the fruit trees were disappeared to construct an open-air amphitheatre.",
                                "below 易产生高低海拔或图纸下方歧义，且不及物动词 disappear 绝对不能使用被动语态 were disappeared。",
                                "core:passive_voice",
                            ),
                        ],
                        "In the south-western corner（内部角落）+ chopped down to make way for（砍树腾地专属短语）精准地道。",
                        example_sentence="In the south-western corner, the fruit trees were chopped down to make way for an amphitheatre.",
                        example_zh="在西南角，果树被砍除以腾出空间修建露天剧场。",
                    ),
                    make_variant(
                        "iw04_dep1_v2",
                        "地图显示中央火车站经历了大规模现代化扩建，而紧邻其北侧的古钟楼没有任何改动。哪句主被动搭配完全正确？",
                        "The railway station was extensively expanded, whereas the historic clock tower immediately to the north remained intact.",
                        [
                            (
                                "The central railway station expanded itself largely, whereas the historic clock tower on the top side was remained intact.",
                                "车站不会自己扩建自己（应为被动），on the top 口语化，更致命的是系动词 remained 严禁写成被动 was remained。",
                                "core:passive_voice",
                            ),
                            (
                                "Workers made the central railway station bigger, and the historic clock tower above the station kept no change.",
                                "workers made...bigger 与 kept no change 词汇极度幼稚口语化，且 above the station 会被误解为悬在车站屋顶上方。",
                                "ielts:task1_map_spatial",
                            ),
                            (
                                "The central railway station was relocated bigger, whereas the historic clock tower was stayed unchanged.",
                                "relocated 指迁址而非原地扩建，且不及物系动词 stay 与 remain 一样绝对不能使用被动语态 was stayed。",
                                "core:passive_voice",
                            ),
                        ],
                        "人工改造动作（was extensively expanded）用无施事被动，未发生变化的状态（remained intact）用主动系表结构！",
                        example_sentence="The railway station was extensively expanded, whereas the clock tower remained intact.",
                        example_zh="火车站进行了大规模扩建，而钟楼则原封未动。",
                    ),
                    make_variant(
                        "iw04_dep1_v3",
                        "描述一条新铺设的自行车道“沿着湖泊北岸延伸，并与原有的环湖公路平行”时，哪组空间介词短语最契合 Band 7.5？",
                        "stretching along the northern shore of the lake, running parallel to the existing ring road",
                        [
                            (
                                "walking over the top border of the lake, going same direction with the old road",
                                "walking 拟人不当，over the top border 像是凌空飞越湖面顶部，going same direction with 口语粗糙。",
                                "ielts:task1_map_spatial",
                            ),
                            (
                                "lying underneath the upper edge of the water, standing opposite across to the parallel road",
                                "underneath the water 变成了水下潜泳道，opposite across to 介词堆砌且“对面”与“平行伴行”空间混淆。",
                                "ielts:task1_map_spatial",
                            ),
                            (
                                "located inside the north of the lake water, bisecting together with the ring road",
                                "inside the lake water 意为修在湖水中央，bisecting 指横穿切开而非沿湖岸平行伴行。",
                                "ielts:task1_map_spatial",
                            ),
                        ],
                        "along the northern shore（沿北岸）+ running parallel to（与……平行延伸）是描绘线状道路水系关系的满分模板。",
                        example_sentence="A new cycle lane stretches along the northern shore, running parallel to the ring road.",
                        example_zh="一条新建自行车道沿北岸延伸，与环湖公路平行。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw04_2",
                "cardType": "rule",
                "ruleTitleZh": "地图题双时间轴时态铁律（过去→现在用现在完成被动 · 现在→未来规划用拟建将来被动）",
                "coreFormula": "Past→Present: stood ... has since been converted into | Present→Future Plan: currently stands ... is scheduled/projected to be converted into",
                "pitfallSummaryZh": "最惨痛扣分：看漏图题 Proposed Plan for 2035，全文用 was built 过去时写未来规划（GRA 时态直接跌至 5 分）！",
                "remediationRoute": {
                    "unitId": "IW04",
                    "atomId": "atom:ielts:writing_iw04",
                    "stageIndex": 2,
                    "sliceId": "iw04_sl3_map_tense_axes",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW04&stage=2",
                    "labelZh": "回看 IW04 今昔与规划双时间轴时态切片",
                },
                "variants": [
                    make_variant(
                        "iw04_dep2_v1",
                        "图题：'The diagrams show the current ground floor of a library and the proposed layout for next year.' 写改造动作时应选用哪套谓语时态？",
                        "现状用一般现在时 currently occupies，明年拟议改造用规划将来被动 is scheduled to be converted into。",
                        [
                            (
                                "与常规历史地图题一样，当前布局用一般过去时 stood，明年拟议改造统一套用一般过去时被动语态 was converted into。",
                                "图题明确是 current（现在）与 proposed for next year（明年提案），套用过去时等于把未动工图纸当成了历史陈迹。",
                                "ielts:task1_map_tense",
                            ),
                            (
                                "两张图全部使用现在完成进行时（has been converting），强调图书馆从去年开始一直持续装修到明年。",
                                "图面仅给出当前布局与明年规划方案，并未说正在施工中，且 library has been converting 语态错误。",
                                "ielts:task1_map_tense",
                            ),
                            (
                                "全部使用主观祈使句与情态建议句（The librarian ought to move the desks and must build a café）。",
                                "把客观介绍规划图纸写成了给馆长提装修意见的建议信，彻底违背学术 Task 1 语域。",
                                "ielts:task1_speculation",
                            ),
                        ],
                        "抓住图题关键词 current 与 proposed / planned / 2035：一静（一般现在）配一拟（is scheduled/projected to be V-ed）！",
                        example_sentence="The enquiry desk currently stands near the entrance, but is scheduled to be relocated.",
                        example_zh="咨询台目前位于入口附近，但按规划拟迁往新址。",
                    ),
                    make_variant(
                        "iw04_dep2_v2",
                        "对比“1990 年与 2015 年（双历史过去年份）”的地图，与对比“1990 年与 Today（过去对现在）”的地图，主句核心时态有何关键区别？",
                        "1990 vs 2015 已与当下断开，全用一般过去被动 was converted；1990 vs Today 连通当下，须用现在完成被动 has been converted。",
                        [
                            (
                                "两者没有任何区别：只要第一张图是 1990 年，不管第二张图是 2015 年还是 Today，一律只能用过去完成时 had been converted。",
                                "过去完成时需以另一过去动作为参照表“过去的过去”；若第二张图是 Today，用 had been 会切断与当下的关联。",
                                "ielts:task1_map_tense",
                            ),
                            (
                                "1990 vs 2015 必须用将来时 will be converted（因为 2015 在 1990 的未来），而 1990 vs Today 用现在进行时。",
                                "写作基准时间是考场当下，2015 年相对于今天早已是过去历史年份，绝不能站在 1990 年视角写 will be！",
                                "ielts:task1_map_tense",
                            ),
                            (
                                "双历史年份必须全部用主动语态一般现在时，只有 Today 地图才允许在结尾段使用一次被动语态。",
                                "历史年份用一般现在时违背基本时间逻辑，且地图题人工改造无论何种年份都以客观被动语态为主力。",
                                "ielts:task1_map_tense",
                            ),
                        ],
                        "看清第二张图的时间戳：历史闭环（2015）用 was V-ed；直通今日（Present / Today / Now）用 has been V-ed。",
                        example_sentence="Between 1990 and 2015, the marshland was drained, whereas since 2015 a marina has been built.",
                        example_zh="1990 至 2015 年间沼泽被排干；而自 2015 年至今，一座游艇码头已建成。",
                    ),
                    make_variant(
                        "iw04_dep2_v3",
                        "地图题的 Overall 段没有数字和涨跌曲线，应当概括哪两项核心宏观信息才能稳拿 TA 7.5？",
                        "概括场地的整体功能定性转型方向（如由工业码头蜕变为休闲住宅区），并点出变迁最剧烈区域或唯一保留的历史核心。",
                        [
                            (
                                "把两张地图上印出的十二个建筑物名称按照从左到右的顺序一字不漏地报一遍菜名清单，不做任何功能性质归纳。",
                                "在 Overall 罗列全部零散建筑名称等同于图表题罗列全部孤立数字，属于无归纳能力的流水账清单。",
                                "ielts:task1_overview",
                            ),
                            (
                                "深入批判这次城市商业化改造严重破坏了原有自然生态环境与周边居民生活成本，并强烈呼吁市政厅立刻停止砍伐松树林。",
                                "Task 1 地图题同样严守客观中立红线，任何环保批判或房价臆测一律按跑题主观议论扣分。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "精确估算新停车场的占地平方米数与新建酒店的房间单价，弥补地图没有给阿拉伯数字的遗憾。",
                                "地图未标注面积与价格，擅自编造具体平方米数与房价属于凭空伪造图面信息。",
                                "ielts:task1_speculation",
                            ),
                        ],
                        "地图 Overall = 宏观性质蜕变（industrial/rural -> commercial/residential/tourist-friendly）+ 核心保留/主变革区。",
                        example_sentence="Overall, the island has been transformed into a tourist resort while preserving its central pier.",
                        example_zh="总体而言，该岛已被改造为旅游度假胜地，同时保留了其中央栈桥。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 5. IW05 — Task 1 Industrial Manufacturing & Natural Cycle Process Diagrams
# =============================================================================
_IW05_BEFORE = (
    "Overall, the diagram shows five steps about how workers make cement from rocks to bags. "
    "First, workers put limestone and clay into a crusher. Second, workers mix the powder. "
    "Third, it goes into a hot heater. Fourth, workers grind it and pack cement into bags. "
    "Meanwhile, in nature, surface water is evaporated into the sky."
)
_IW05_AFTER = (
    "Overall, cement production is a five-stage linear industrial process beginning with "
    "crushing raw minerals and culminating in bagged cement. Initially, limestone and clay "
    "are fed into a crusher to form fine powder. Once thoroughly blended, the mixture passes "
    "through a rotating kiln before being ground and packed into bags. By contrast, in natural "
    "cycles, surface water evaporates directly into the atmosphere."
)

IW05: Dict[str, Any] = {
    "unitId": "IW05",
    "atomId": "atom:ielts:writing_iw05",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 5,
    "code": "IW05",
    "titleZh": "Task 1 工业工序与自然循环流程图（Process Diagrams）：客观被动链与跨步衔接",
    "subtitleZh": "严分工业无施事被动链与自然界不及物主动语态，用完成时跨步从句彻底告别 First/Second/Third 报数流水账",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么流程图按箭头把每一步都抄全了，却同时在 CC（衔接）与 GRA（语态）上跌到 5.5 分？",
        "scenarioContextZh": "流程图两大顽疾：① 连用七个 First, workers put... Second, workers heat... Third, workers cool...，既充斥多余人称施事者又像小学生记流水账；② 背了“流程图全用被动语态”的半吊子口诀，结果在自然循环图里写出 *water is evaporated、*tadpoles are emerged 等不及物动词强加被动的荒唐病句！",
        "contrastivePair": {
            "wrongSentence": (
                "First, factory workers put raw clay on a roller. Second, in the water cycle, ocean "
                "water is evaporated and clouds are condensed."
            ),
            "wrongNoteZh": "工业图滥用口语施事主语 factory workers put；自然水循环中不及物动词 evaporate（蒸发）与 condense（凝结）被错误强套被动语态！",
            "rightSentence": (
                "Initially, excavated clay is placed onto a metal roller to be crushed; by contrast, "
                "in the natural water cycle, ocean water evaporates and condenses into clouds."
            ),
            "rightNoteZh": "人工制造工序采用客观无施事一般现在被动（is placed），自然界自发物理生物演化采用不及物主动语态（evaporates and condenses），界限分明。",
        },
        "cognitiveInsightZh": "流程图高分三铁律：① Overview 必报三要素（总步数 + 线性 linear 还是闭环 cyclical + 起始原料与最终产出）；② 语态看“人为还是天成”（人工产线用一般现在无施事被动 is fed into；自然生命周期/水循环的不及物动词必用主动 emerges / evaporates）；③ 衔接靠“上一步完成态钩住下一步”（Once X has been dried, ... / Prior to distribution, ...）！",
        "entryQuickCheck": make_quick_check(
            "iw05_s1_qc",
            "在雅思 Task 1 流程图中，关于“工业制造产线（如制砖/回收玻璃）”与“自然生物循环（如鲑鱼洄游/水循环）”的语态选择，哪项完全正确？",
            "工业产线由外力加工驱动，主用一般现在无施事被动 is crushed；自然循环中自发不及物动词 hatch / evaporate 须保持一般现在主动。",
            [
                (
                    "只要是流程图，无论是工业生产线还是蝴蝶破茧、河水蒸发，全文每一个谓语动词都必须 100% 写成 is + V-ed 被动语态。",
                    "emerge / hatch / migrate / evaporate 等自然演化核心动词多为不及物或自发动词，强加被动会产出 *are hatched out / *are migrated 等严重语法硬伤。",
                    "ielts:task1_process_voice",
                ),
                (
                    "工业流程图每一句都必须补全施事主语 factory workers 或 skilled engineers，全部使用一般过去时主动语态描述。",
                    "流程图展示的是恒常标准工艺而非某次历史事件，应使用一般现在时，且重复杜撰 factory workers 会破坏客观技术报告语域。",
                    "ielts:task1_process_voice",
                ),
                (
                    "为了体现衔接清晰，八个步骤应当严格依次以 First, Second, Third, Fourth, Fifth, Sixth, Seventh, Eighth 领起八个简单句。",
                    "机械序数词报数式排列属于官方评分标准点名批评的 mechanical cohesion（机械衔接），会把 CC 锁死在 5.5–6.0 分。",
                    "ielts:task1_process_sequencing",
                ),
            ],
            "人造工序靠“无施事一般现在被动”凸显客观工艺；自然循环靠“一般现在主动”刻画自发演化，绝不一刀切瞎套被动。",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw05_sl1_process_overview",
                "branchTag": "process_overview",
                "badge": "写作机制 1 · 流程图三要素 Overview",
                "headlineZh": "没有涨跌极值的流程图怎么写 Overall？锁死“总阶段数 + 线性/循环定性 + 起止边界”！",
                "explanationZh": "流程图没有数值高低，考生最容易漏写 Overall 或只写一句废话 'The process is very complicated.'（主观空话！）。高分公式一句话交代三大拓扑属性：① 共几个主要阶段（comprises eight distinct stages / three main phases）；② 拓扑形态是单向线性产线（a linear man-made process）还是首尾闭合循环（a continuous cyclical natural process）；③ 起点输入与终点输出（beginning with... and culminating in...）。",
                "formulaText": "Overall, [production/cycle] is an [N]-stage [linear / cyclical] process, beginning with [initial input] and culminating in [final output / renewal].",
                "contrastivePair": {
                    "wrongSentence": "Overall, making recycled glass is very hard work and has many steps from bottles to supermarkets.",
                    "wrongNoteZh": "very hard work 属主观情绪臆断，has many steps 含糊空洞，未点出阶段数量与线性循环工业属性。",
                    "rightSentence": "Overall, glass recycling is a six-stage circular industrial process, commencing with the collection of used bottles and culminating in newly moulded containers returning to retail shelves.",
                    "rightNoteZh": "精准点出“六阶段闭环工业流程 + 废瓶回收到新瓶上架首尾边界”，客观凝练直击 TA 7.5。",
                },
                "microCheck": make_quick_check(
                    "iw05_s2_qc1",
                    "某流程图展示“可可豆从采摘、发酵、烘焙、研磨到制成盒装巧克力运往商店”共 9 个单向步骤。哪句 Overall 最契合 Band 7.5？",
                    "Overall, chocolate production comprises nine linear stages, beginning with harvesting ripe cocoa pods and culminating in boxed bars for shops.",
                    [
                        (
                            "Overall, chocolate manufacturing is a fascinating natural cycle that starts from tropical cocoa trees and repeats itself endlessly inside retail shops.",
                            "工厂制造盒装巧克力运往商店是单向人工线性产线（linear），并非首尾相连的自然闭环循环（natural cycle），定性完全错误。",
                            "ielts:task1_overview",
                        ),
                        (
                            "Overall, first workers pick cocoa beans, second they dry them in the sun, third they roast them at 130 degrees Celsius.",
                            "把属于主体段的前三步细节与具体温度 130°C 搬进 Overall，却完全没有概括总阶段数与终点产出。",
                            "ielts:task1_overview",
                        ),
                        (
                            "In my opinion, making chocolate requires sophisticated machinery because consumers demand smooth texture and rich flavour.",
                            "既违规使用了主观词 In my opinion，又脱离图面脑补“消费者追求丝滑口感”的商业原因。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "nine linear stages（步数+线性定性）+ beginning with harvesting... and culminating in packaged...（首尾锚点），结构无懈可击。",
                ),
            },
            {
                "sliceId": "iw05_sl2_voice_polarity",
                "branchTag": "voice_polarity",
                "badge": "写作机制 2 · 工业被动链 vs 自然主动链",
                "headlineZh": "工业产线用“无施事被动 + 机器介词”，自然循环严禁给不及物动词强套被动！",
                "explanationZh": "① 工业工序：原料是承受加工的客体，用一般现在被动 + 设备/目的状语（The crushed limestone is fed into a rotating kiln to be heated）；② 自然循环：水蒸发（evaporates）、水汽凝结（condenses）、幼体孵化破壳（hatches / emerges）、成鱼洄游（migrates）全是不及物或自发主动动作——写成 *is evaporated / *is emerged / *is migrated 必扣 GRA 重分！",
                "formulaText": "工业工序: [Material] is [fed into / compressed in / filtered through] [device] | 自然循环: [Organism / Water] [emerges / evaporates / migrates].",
                "contrastivePair": {
                    "wrongSentence": "After ten days, young caterpillars are emerged from the eggs, and later silk threads are spun by factory men.",
                    "wrongNoteZh": "不及物动词 emerge 绝对没有被动语态 *are emerged！后半句 by factory men 施事口语冗余。",
                    "rightSentence": "After ten days, young larvae emerge from the eggs, and at the processing stage the cocoons are boiled and unwound into silk thread.",
                    "rightNoteZh": "生物破卵阶段用主动语态 emerge，转入人工缫丝加工阶段自然切换为无施事被动 are boiled and unwound，动静得宜。",
                },
                "microCheck": make_quick_check(
                    "iw05_s2_qc2",
                    "下列四句流程图描写中，哪一句在“及物/不及物语态”与“学术客观性”上 100% 零语法硬伤？",
                    "Moist air rises and cools at higher altitudes, where water vapour condenses into dense rain clouds.",
                    [
                        (
                            "Moist air is risen rapidly into the sky, where water vapour is condensed into dense rain clouds.",
                            "rise 是典型不及物动词（过去分词 risen 不能构成被动 *is risen），自发大气凝结也不应强套被动 is condensed。",
                            "core:passive_voice",
                        ),
                        (
                            "Factory workers put the used plastic bottles into a large washing machine and clean them up carefully.",
                            "工业流程图重复引入人为施事主语 Factory workers 并使用口语化动词 put / clean up，违背了客观无施事被动语态的技术报告规范。",
                            "ielts:task1_process_voice",
                        ),
                        (
                            "Once adult salmon are migrated back to freshwater streams, hundreds of eggs are laid by themselves.",
                            "不及物动词 migrate 无被动语态（绝不可写 *are migrated），且 by themselves 反身施事搭配错误。",
                            "core:passive_voice",
                        ),
                    ],
                    "自然气象循环中 rises / cools / condenses 全部采用一般现在时不及物主动语态，地道严谨。",
                ),
            },
            {
                "sliceId": "iw05_sl3_cross_step_sequencing",
                "branchTag": "cross_step_sequencing",
                "badge": "写作机制 3 · 跨步回指与多维时序衔接",
                "headlineZh": "扔掉 First/Second/Third 报数拐杖：用“完成态从句 + 过去分词名词回指”咬合上下步！",
                "explanationZh": "怎样让上下两步像齿轮一样严密咬合？把上一步的动词变成下一步的“完成态状语”或“过去分词定语”！例如上一步写了 '...is roasted and ground.'，下一步绝不写 'Fourth, it is packed.'，而是写 **'Once the roasted beans have been ground into fine powder, the resulting mixture is packed...'** 或 **'Prior to distribution, ...'**；遇到双线并行工序则用 **'Simultaneously, / Meanwhile,'**！",
                "formulaText": "Once [X] has been [V-ed], the resulting [product] is... | Having been [V-ed], [X] undergoes... | Prior to [noun/V-ing], ... | Simultaneously, ...",
                "contrastivePair": {
                    "wrongSentence": "Third, workers dry the bricks for 48 hours. Fourth, workers bake them in a kiln. Fifth, workers cool them.",
                    "wrongNoteZh": "连续三个序数词 + workers 简单句，步骤之间毫无语法粘连，读起来像说明书草稿。",
                    "rightSentence": "Once the moulded bricks have been dried for 48 hours, they are transferred to a high-temperature kiln before cooling in a chamber.",
                    "rightNoteZh": "Once...have been dried 完成时从句咬住前序干燥结果，主句被动推进窑烧，句尾 before cooling 顺滑收束冷却步，一气呵成。",
                },
                "microCheck": make_quick_check(
                    "iw05_s2_qc3",
                    "将脱节的两步 'Step 3: The pulp is bleached. Step 4: The pulp is pressed into thin paper sheets.' 合成为高分跨步衔接句，最佳方案是？",
                    "Having been thoroughly bleached, the purified pulp is pressed between rollers into thin paper sheets.",
                    [
                        (
                            "Having thoroughly bleaching the pulp, thin sheets of paper are pressed between heated rollers.",
                            "主句主语是 thin sheets of paper，句首主动分词 Having bleaching 既缺宾语逻辑主语又与主句主语发生悬垂错位（Dangling Participle）！",
                            "core:participle_modifier",
                        ),
                        (
                            "Step three bleaches the wood pulp, and step four presses it into thin paper sheets using factory machines.",
                            "把“步骤编号（Step three/four）”直接当成发出漂白和压制动作的施事主语，属于典型的拟人主谓错配中式英语。",
                            "ielts:task1_process_sequencing",
                        ),
                        (
                            "Prior to bleached the pulp, it is immediately pressed into thin sheets of paper on rollers.",
                            "介词组合 Prior to 后必须接名词或动名词（being bleached），不能直接接过去分词，且把先后顺序彻底颠倒成了“漂白前先压纸”！",
                            "ielts:task1_process_sequencing",
                        ),
                    ],
                    "完成被动分词 Having been thoroughly bleached 逻辑主语与主句主语 the purified pulp 严格一致，并用 purified 回指漂白结果。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw05_bac_cement_and_cycle",
            "title": "水泥生产工序与自然蒸发对照：从序数词+工人流水账升格为 Band 7.5 被动齿轮链",
            "promptContextZh": "流程图核心：水泥生产（5 步线性工序：石灰石黏土粉碎→混合→旋转窑加热→研磨→装袋）；对照自然界水循环地表水蒸发语态。",
            "beforeLabel": "Band 5.5 序数词报数 + workers 口语 + 自然被动硬伤稿",
            "draftBefore": _IW05_BEFORE,
            "afterLabel": "Band 7.5 三要素综述 + 无施事被动跨步链 + 自然主动稿",
            "draftAfter": _IW05_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw05_sp1",
                    _IW05_BEFORE,
                    _IW05_AFTER,
                    "Overall, the diagram shows five steps about how workers make cement from rocks to bags.",
                    "Overall, cement production is a five-stage linear industrial process beginning with crushing raw minerals and culminating in bagged cement.",
                    "TA 补齐流程图三要素综述",
                    "机械照抄 the diagram shows 并用口语词 workers make / from rocks to bags，缺失“线性工业流程”拓扑定性。",
                    "升级为 five-stage linear industrial process + beginning with crushing... and culminating in... 完整宏观骨架。",
                ),
                make_surgery_point(
                    "iw05_sp2",
                    _IW05_BEFORE,
                    _IW05_AFTER,
                    "First, workers put limestone and clay into a crusher.",
                    "Initially, limestone and clay are fed into a crusher to form fine powder.",
                    "LR + GRA 剥离口语施事者转被动",
                    "workers put 词汇低幼且图面根本没有工人，未交代粉碎后的产物形态。",
                    "删去 workers，改用工业投料标准被动式 are fed into a crusher 并补充结果不定式 to form fine powder。",
                ),
                make_surgery_point(
                    "iw05_sp3",
                    _IW05_BEFORE,
                    _IW05_AFTER,
                    "Second, workers mix the powder. Third, it goes into a hot heater. Fourth, workers grind it and pack cement into bags.",
                    "Once thoroughly blended, the mixture passes through a rotating kiln before being ground and packed into bags.",
                    "CC + GRA 跨步压缩消除机械报数",
                    "连排 Second / Third / Fourth 三个碎片句，hot heater 命名外行，代词 it 重复单调。",
                    "用省略被动从句 Once thoroughly blended 咬合混合步，专业术语 rotating kiln + before being ground and packed 一句贯通三步。",
                ),
                make_surgery_point(
                    "iw05_sp4",
                    _IW05_BEFORE,
                    _IW05_AFTER,
                    "surface water is evaporated into the sky.",
                    "surface water evaporates directly into the atmosphere.",
                    "GRA 根治自然现象不及物被动硬伤",
                    "自然界水分自发蒸发是不及物动作，误写被动 is evaporated 违背自然循环语态铁律，into the sky 偏口语。",
                    "还原为一般现在时不及物主动语态 evaporates directly into the atmosphere。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "is a [N]-stage linear industrial process beginning with ... and culminating in ...",
                    "zh": "是一个包含 N 个阶段的线性工业流程，始于……并最终完成于……",
                    "exampleEn": "Overall, brick manufacturing is a seven-stage linear industrial process beginning with clay excavation and culminating in palletised delivery.",
                    "exampleZh": "总体而言，制砖是一个包含七个阶段的线性工业流程，始于黏土挖掘，最终完成于托盘装运交付。",
                },
                {
                    "phrase": "are fed into a [machine] to form ...",
                    "zh": "（原料）被送入（机器设备）以形成……",
                    "exampleEn": "Sorted plastic flakes are fed into a heating press to form uniform recycled pellets.",
                    "exampleZh": "分拣后的塑料薄片被送入热压机，以形成均匀的再生颗粒。",
                },
                {
                    "phrase": "Once thoroughly [V-ed], the resulting mixture passes through ...",
                    "zh": "一旦充分（加工）后，所得混合物便通过……（跨步回指神句）",
                    "exampleEn": "Once thoroughly fermented, the resulting mixture passes through a filtration press to remove solid residue.",
                    "exampleZh": "一旦充分发酵后，所得混合物便通过压滤机以去除固体残渣。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw05_s3_d1",
                "tierLabel": "locate",
                "branchTag": "process_overview",
                "errorTags": ["ielts:task1_overview"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "流程图三要素 Overall（步数 + 线性/循环 + 起止边界）定位",
                    "questions": [
                        make_mcq_question(
                            "iw05_s3_d1_q1",
                            "某自然循环图展示蜜蜂生命周期（产卵 → 幼虫孵化 → 结蛹 → 成蜂破茧 → 采蜜产卵，共 5 个闭环阶段）。哪句 Overall 最稳拿 Band 7.5？",
                            "Overall, the honeybee life cycle is a five-stage continuous biological process, running from egg laying to the emergence of mature bees.",
                            [
                                (
                                    "Overall, the honeybee life cycle is a five-stage linear industrial manufacturing production line that ends permanently once adult bees leave.",
                                    "把周而复始的生物繁衍闭环（cyclical biological process）错定性成了单向终结的工业生产线（linear industrial line）。",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "Overall, honeybee eggs take exactly 3 days to hatch, larvae eat royal jelly for 6 days, and pupae wait 12 days.",
                                    "把属于主体段微观时间刻度的 3 天、6 天、12 天精确数字堆进 Overall，缺乏宏观闭环概括。",
                                    "ielts:task1_overview",
                                ),
                                (
                                    "Overall, bees are hardworking insects that are vital for global agriculture, so farmers must stop spraying pesticides.",
                                    "脱离流程图内容发表“蜜蜂勤劳、呼吁农民停用农药”的场外议论，严重违反 Task 1 客观准则。",
                                    "ielts:task1_speculation",
                                ),
                            ],
                            "完整涵盖“五阶段持续生物闭环 + 从产卵经幼虫发育到成蜂重启循环的首尾链条”，零微观天数堆砌。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw05_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "voice_polarity",
                "errorTags": ["ielts:task1_process_voice", "core:passive_voice"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "人工工序无施事被动 vs 自然循环不及物主动双题辨析",
                    "questions": [
                        make_mcq_question(
                            "iw05_s3_d2_q1",
                            "描述蛙类生命周期中“大约两周后，蝌蚪从卵中孵化出来并长出后肢”这一步时，哪句语态语法完全正确？",
                            "After approximately two weeks, tadpoles emerge from the spawn and gradually develop hind legs.",
                            [
                                (
                                    "After approximately two weeks, tadpoles are emerged from the spawn and hind legs are grown by them.",
                                    "不及物动词 emerge 绝对不能用于被动语态 *are emerged，且器官自然生长不用笨拙的被动 by them。",
                                    "core:passive_voice",
                                ),
                                (
                                    "After approximately two weeks, tadpoles have been hatched from the spawn and start growing hind legs.",
                                    "普遍生物生命周期图应统一使用一般现在时陈述恒常规律，误用现在完成被动 have been hatched 偏离了标准流程图时态与自发孵化语态。",
                                    "ielts:task1_process_voice",
                                ),
                                (
                                    "After approximately two weeks, tadpoles emerged from the spawn and gradually developed hind legs.",
                                    "自然生命周期图陈述的是周而复始的普遍生物规律而非某次过去事件，全文误用一般过去时 emerged / developed 会触发时态扣分。",
                                    "ielts:task1_process_voice",
                                ),
                            ],
                            "普遍自然规律一律用一般现在时，自发动作 emerge 与有机体长出器官 develop hind legs 保持地道主动语态。",
                        ),
                        make_mcq_question(
                            "iw05_s3_d2_q2",
                            "描述工业橄榄油压榨流程中“洗净的橄榄进入压碎机被研成糊状物”这一步时，哪句最符合 Band 7.5 学术技术语域？",
                            "Once rinsed with cold water, the olives are fed into a mechanical crusher and ground into a thick paste.",
                            [
                                (
                                    "After factory workers wash the olives with cold water, they put them into a large crusher to make a thick paste.",
                                    "连续以 factory workers / they 充当施事主语并搭配口语动词 put / make，缺乏工业流程图所需的客观无施事被动结构。",
                                    "ielts:task1_process_voice",
                                ),
                                (
                                    "Once rinsing cold water, the olives feed themselves into a mechanical crusher to grind a paste.",
                                    "olives 与主动分词 rinsing 主被动颠倒，且 feed themselves（橄榄自己喂自己进机器）拟人荒谬。",
                                    "core:participle_modifier",
                                ),
                                (
                                    "The washed olives were fed into a crusher last year because consumers preferred extra-virgin paste.",
                                    "标准工艺流程图误用了一般过去时 were fed... last year，还违规脑补了消费者偏好原因。",
                                    "ielts:task1_speculation",
                                ),
                            ],
                            "Once rinsed 省略被动从句衔接前步，主句 are fed into ... and (are) ground into ... 双被动并列精准利落。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw05_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "voice_polarity",
                "errorTags": ["core:passive_voice", "ielts:task1_process_voice"],
                "drill": make_spot_and_fix_choice(
                    "iw05_s3_d3_spot",
                    "在海洋表层受到阳光加热后，水蒸气上升至高空并冷却凝结成云层。",
                    [
                        "Warmed by solar radiation at the ocean surface,",
                        "water vapour is risen into the upper atmosphere,",
                        "where it cools and condenses",
                        "to form dense cloud layers.",
                    ],
                    1,
                    "water vapour rises into the upper atmosphere,",
                    [
                        (
                            "water vapour is raised by workers into the sky,",
                            "大气水汽上升是自然物理现象，既无人工施事者 workers，也不能误用及物他动词 raise 的被动式。",
                            "ielts:task1_process_voice",
                        ),
                        (
                            "water vapour was rising steadily upward,",
                            "普遍自然水循环展示的是恒常物理规律，误用过去进行时 was rising 会把常规循环降格为单次历史观察。",
                            "ielts:task1_process_voice",
                        ),
                        (
                            "water vapour was evaporated and risen high,",
                            "既违背一般现在时通则，又继续让不及物过去分词 risen 处于错误的被动助动词 was 管辖之下。",
                            "core:passive_voice",
                        ),
                    ],
                    "Warmed by solar radiation at the ocean surface, water vapour rises into the upper atmosphere, where it cools and condenses to form dense cloud layers.",
                    "rise（上升）是不及物动词，绝无被动语态 *is risen；自然水循环自发上升必须用一般现在时主动 rises。",
                    grammar_hint="自然循环中的“上升”是不及物动词，请排查并消除错误强加在它上面的被动助动词结构。",
                    error_tag="core:passive_voice",
                ),
            },
            {
                "drillId": "iw05_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "cross_step_sequencing",
                "errorTags": ["core:participle_modifier", "ielts:task1_process_sequencing"],
                "drill": make_spot_and_fix_choice(
                    "iw05_s3_d4_spot",
                    "在高温烘烤并研磨成细粉之后，咖啡粉被装入真空罐以待分销。",
                    [
                        "Having roasting and grinding into fine powder,",
                        "the processed coffee",
                        "is sealed inside vacuum canisters",
                        "prior to retail distribution.",
                    ],
                    0,
                    "Having been roasted and ground into fine powder,",
                    [
                        (
                            "Fourthly, workers roast and grind it, and fifthly",
                            "退化成机械序数词报数与口语施事主语 workers，还会与后半句主语撞成逗号粘连错句。",
                            "ielts:task1_process_sequencing",
                        ),
                        (
                            "Prior to being roasted and ground into powder,",
                            "Prior to 意为“在……之前”，会把工艺先后顺序彻底颠倒成“还没烘焙研磨就先装进真空罐分销”！",
                            "ielts:task1_process_sequencing",
                        ),
                        (
                            "Once the coffee beans have roasted themselves,",
                            "咖啡豆不能主动烘烤自己（反身代词 themselves 荒谬），必须使用完成时被动语态。",
                            "core:passive_voice",
                        ),
                    ],
                    "Having been roasted and ground into fine powder, the processed coffee is sealed inside vacuum canisters prior to retail distribution.",
                    "主句主语 the processed coffee 是被烘烤和被研磨的承受者，句首完成分词必须用被动形式 Having been roasted and ground。",
                    grammar_hint="主句主语“咖啡”是承受烘烤与研磨动作的客体，请将句首悬垂的主动分词修正为完成被动分词结构。",
                    error_tag="core:participle_modifier",
                ),
            },
            {
                "drillId": "iw05_s3_d5",
                "tierLabel": "transform",
                "branchTag": "cross_step_sequencing",
                "errorTags": ["ielts:task1_process_sequencing", "ielts:task1_process_voice"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "数据对比/工序衔接组装",
                    "theme": "工业流程图三阶跨步衔接（起点被动 → 完成时咬合 → 出厂前处理）组装",
                    "zhChain": [
                        "首步投料：起初，采摘下的茶叶在竹盘上铺开晾晒以去除水分",
                        "跨步咬合：一旦茶叶被揉捻并充分发酵后，便送入烘箱高温定型",
                        "终步前序：在打包装箱分销之前，成品茶还需经过严格筛分分级",
                    ],
                    "sentenceTemplate": (
                        "____, harvested tea leaves are spread on bamboo trays to remove moisture. "
                        "____ the leaves have been rolled and fermented, they are dried in an oven; ____ "
                        "packaging and distribution, the dried tea is graded by size."
                    ),
                    "wordBank": ["Initially", "Once", "prior to", "Because", "Personally", "are emerged"],
                    "expectedSlots": ["Initially", "Once", "prior to"],
                    "fullModelSentence": (
                        "Initially, harvested tea leaves are spread on bamboo trays to remove moisture. "
                        "Once the leaves have been rolled and fermented, they are dried in an oven; prior to "
                        "packaging and distribution, the dried tea is graded by size."
                    ),
                },
            },
            {
                "drillId": "iw05_s3_d6",
                "tierLabel": "transform",
                "branchTag": "process_overview",
                "errorTags": ["ielts:task1_overview", "ielts:task1_process_voice"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "废塑料瓶闭环再生流程图核心综述与被动工序补全",
                    "variant": "flowchart",
                    "source": "reading",
                    "passage": (
                        "Process Note: Plastic bottle recycling is a cyclical process comprising seven stages. "
                        "Collected bottles are sorted by colour at a recovery centre before being compressed into "
                        "blocks and shredded into flakes, culminating in recycled pellets for new containers."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "wordBank": [
                        "cyclical process",
                        "sorted",
                        "culminating in",
                        "workers",
                        "fluctuated",
                    ],
                    "template": (
                        "Overall, plastic bottle recycling is a seven-stage ____. Collected bottles are ____ by "
                        "colour and shredded into flakes, ____ recycled pellets used to manufacture new containers."
                    ),
                    "answers": [["cyclical process"], ["sorted"], ["culminating in"]],
                    "explanation": "废瓶再生回流属于闭环流程（cyclical process）；分拣用无施事被动 are sorted by colour；终点收束用分词短语 culminating in...。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw05_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "cross_step_sequencing",
                "errorTags": ["ielts:task1_process_sequencing", "ielts:task1_process_voice"],
                "drill": make_spot_and_fix_choice(
                    "iw05_s4_d1_spot",
                    "与此同时，分离出的乳清被输送至巴氏杀菌罐，而凝乳则被压入模具成型。",
                    [
                        "Step five,",
                        "the separated whey is channelled",
                        "into a pasteurisation tank,",
                        "while the solid curds are pressed",
                        "into cylindrical moulds.",
                    ],
                    0,
                    "Simultaneously,",
                    [
                        (
                            "As a personal opinion,",
                            "在客观食品工业流程中塞入主观表态短语，严重违背技术报告语域与连贯逻辑。",
                            "ielts:task1_speculation",
                        ),
                        (
                            "Prior to separating the milk,",
                            "意为“在牛奶分离之前”，不仅造成悬垂逻辑，更与后方“已分离出的乳清（the separated whey）”时间自相矛盾。",
                            "ielts:task1_process_sequencing",
                        ),
                        (
                            "Because consumers love cheese,",
                            "凭空编造图面未标注的市场消费喜好原因，且无法表达乳清与凝乳两条分支工序的并行同步关系。",
                            "ielts:task1_speculation",
                        ),
                    ],
                    "Simultaneously, the separated whey is channelled into a pasteurisation tank, while the solid curds are pressed into cylindrical moulds.",
                    "流程图分叉为两条同步进行的支线时，严禁裸写名词碎片 'Step five,'，应使用并行副词 Simultaneously, 或 Meanwhile,。",
                    grammar_hint="名词短语不能直接加逗号充当句子状语，请替换为表达两条分叉工序同步并行推进的规范衔接副词。",
                    error_tag="ielts:task1_process_sequencing",
                ),
            },
            {
                "drillId": "iw05_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "voice_polarity",
                "errorTags": ["ielts:task1_process_voice", "ielts:task1_process_sequencing", "ielts:task1_overview"],
                "drill": {
                    "kind": "paragraph_writing",
                    "title": "Task 1 陶瓷地砖七步线性工业流程图实战产出",
                    "taskType": "task1_detail",
                    "prompt": (
                        "The diagram illustrates the seven-stage industrial process of manufacturing ceramic floor "
                        "tiles from raw clay and water. Write a 3-element Overall plus ONE cohesive process detail "
                        "paragraph (85–120 words) using impersonal present passive verbs and multi-tier cross-step "
                        "sequencing (avoid robotic First/Second/Third/Fourth lists and omit 'workers')."
                    ),
                    "chartSpec": {
                        "chartType": "process",
                        "title": "Ceramic Floor Tile Manufacturing Process (7 Linear Stages)",
                        "steps": [
                            "1. Raw clay & water mixed in blender -> wet slurry",
                            "2. Slurry filtered through vibrating screen to remove stones",
                            "3. Spray-dried with hot air -> fine clay powder",
                            "4. Powder compressed under hydraulic press into square tile moulds",
                            "5. Coated with liquid glaze",
                            "6. Fired in roller kiln at 1,200 degrees Celsius and cooled",
                            "7. Inspected for quality and packed into boxes for dispatch",
                        ],
                    },
                    "mustUse": ["Overall", "linear", "Once"],
                    "minWords": 85,
                    "maxWords": 120,
                    "modelParagraph": (
                        "Overall, ceramic tile manufacturing is a seven-stage linear industrial process, beginning "
                        "with the blending of raw clay and water and culminating in boxed tiles ready for dispatch. "
                        "Initially, raw clay and water are combined in a mixer to produce a wet slurry, which is "
                        "then passed through a vibrating screen to eliminate coarse stones before being spray-dried "
                        "with hot air into fine powder. Once compressed into square shapes under a hydraulic press, "
                        "the moulded tiles are coated with liquid glaze and fired in a roller kiln at 1,200 degrees "
                        "Celsius. Following a cooling phase, the finished tiles undergo quality inspection prior to "
                        "being packed into boxes for delivery."
                    ),
                    "checklist": [
                        "Overall 完整包含三要素：七阶段（seven-stage）+ 线性工业流程（linear industrial process）+ 黏土混合到装箱发运首尾边界",
                        "全程使用一般现在时无施事客观被动链（are combined / is passed / are coated / fired），零 workers 口语主语",
                        "灵活运用 which is then... before being... / Once compressed... / Following... / prior to being... 跨步衔接，零 First/Second/Third 机械报数",
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw05_1",
                "cardType": "rule",
                "ruleTitleZh": "流程图语态双轨铁律（人工产线用一般现在无施事被动 · 自然循环不及物动词必用主动）",
                "coreFormula": "Man-made: [Material] is fed into / crushed / heated | Natural intransitive: [Water/Larva] evaporates / condenses / emerges / migrates",
                "pitfallSummaryZh": "最痛失分点：在自然水循环/生物图中写出 *is evaporated / *are risen / *are emerged / *are migrated；或在工业图中连写七个 workers put。",
                "remediationRoute": {
                    "unitId": "IW05",
                    "atomId": "atom:ielts:writing_iw05",
                    "stageIndex": 2,
                    "sliceId": "iw05_sl2_voice_polarity",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW05&stage=2",
                    "labelZh": "回看 IW05 工业被动链与自然主动链对照切片",
                },
                "variants": [
                    make_variant(
                        "iw05_dep1_v1",
                        "在自然水循环流程图中，描述“地下水渗入岩层并最终汇入海洋”时，哪句语态与时态完全正确？",
                        "Groundwater seeps through porous rock layers and eventually flows back into the ocean.",
                        [
                            (
                                "Groundwater is seeped through porous rock layers and is eventually flowed back into the ocean.",
                                "seep（渗透）与 flow（流动）均为典型不及物动词，绝对不能强套被动语态 *is seeped / *is flowed。",
                                "core:passive_voice",
                            ),
                            (
                                "Groundwater seeped through porous rock layers and eventually flowed back into the ocean.",
                                "水循环流程图呈现的是周而复始的恒常自然规律，误用一般过去时 seeped / flowed 会把普遍物理过程错写成已结束的往事。",
                                "ielts:task1_process_voice",
                            ),
                            (
                                "Groundwater was seeping into the ocean because fish needed fresh mineral water to survive.",
                                "既误用了过去进行时，又凭空编造了“鱼类需要矿泉水生存”的目的论场外原因。",
                                "ielts:task1_speculation",
                            ),
                        ],
                        "自然循环中的不及物动作 seep 与 flow 一律使用一般现在时主动语态，准确体现恒常自然物理机制。",
                        example_sentence="Groundwater seeps through porous rock layers and flows back into the ocean.",
                        example_zh="地下水渗过多孔岩层，最终流回海洋。",
                    ),
                    make_variant(
                        "iw05_dep1_v2",
                        "在工业造纸流程图中，把低分口语句 'Workers put wood chips into a machine and cook them with steam.' 升级为 Band 7.5，最佳写法是？",
                        "Wood chips are fed into a pressure vessel, where they are cooked with high-temperature steam.",
                        [
                            (
                                "Factory workers put wood chips into a large container and boil them with hot steam.",
                                "保留冗余的人为施事主语 Factory workers 并使用 put / container 等泛化日常词汇，未能建立客观无施事的工业被动链。",
                                "ielts:task1_process_voice",
                            ),
                            (
                                "Wood chips feed themselves into a pressure vessel and cook high-temperature steam inside.",
                                "木片不能“自己喂自己进机器”也不能“烹饪蒸汽”，主被动关系彻底颠倒。",
                                "core:passive_voice",
                            ),
                            (
                                "Wood chips were put into a machine last month and had been cooked with steam by engineers.",
                                "恒常工业标准流程图严禁写成上个月某次具体实验的过去时与过去完成时。",
                                "ielts:task1_process_voice",
                            ),
                        ],
                        "删掉冗余施事者 workers，用工业投料标准被动 are fed into... 搭配 where 定语从句衔接下一步被动加工。",
                        example_sentence="Wood chips are fed into a pressure vessel, where they are cooked with steam.",
                        example_zh="木片被送入压力容器中，在其中接受蒸汽高温蒸煮。",
                    ),
                    make_variant(
                        "iw05_dep1_v3",
                        "流程图 Overall 段三要素核查：如果漏写了哪组核心定性信息，会导致综述被判定为表意残缺？",
                        "总阶段数量 + 流程拓扑形态是单向线性 linear 还是首尾闭环 cyclical + 起始输入与最终产出边界。",
                        [
                            (
                                "每一步工业设备运转的精确摄氏温度、晾晒发酵小时数，以及成品出厂运输卡车的精确载重吨数与每日油耗指标。",
                                "具体温度与小时数属于细节段微观参数，塞进 Overall 反而破坏宏观概括度（同图表题禁堆数字铁律）。",
                                "ielts:task1_overview",
                            ),
                            (
                                "该工业生产工艺对当地空气污染的负面危害评估，以及改用清洁能源的政策呼吁。",
                                "流程图中未提及环保危害或政策呼吁，擅自展开议论属于严重跑题臆测。",
                                "ielts:task1_speculation",
                            ),
                            (
                                "对流程难易程度的主观感叹（如 It is obvious that this factory process is extremely difficult and smart）。",
                                "extremely difficult and smart 纯属无信息量的个人主观感叹，不能替代步数与首尾边界的客观提炼。",
                                "ielts:task1_speculation",
                            ),
                        ],
                        "步数 + 线性/闭环定性 + beginning with... and culminating in... 首尾锚点，三要素齐备即锁定流程图 Overview 高分。",
                        example_sentence="Overall, silk production is a six-stage linear process beginning with cocoon boiling and culminating in dyed fabric.",
                        example_zh="总体而言，丝绸生产是一个包含六个阶段的线性流程，始于煮茧，终至染色织物。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw05_2",
                "cardType": "rule",
                "ruleTitleZh": "流程图跨步齿轮衔接法则（完成时从句咬合 · 分词逻辑主语对齐 · 并行支线转场）",
                "coreFormula": "Once [X] has been [V-ed], ... | Having been [V-ed], [X] is... | Prior to [N / being V-ed], ... | Simultaneously, ...",
                "pitfallSummaryZh": "三大雷区：① First... Second... Seventh 机械报数；② *Having grinding the beans, the coffee is packed（悬垂分词）；③ *Step four heats it（步骤编号当施事主语）。",
                "remediationRoute": {
                    "unitId": "IW05",
                    "atomId": "atom:ielts:writing_iw05",
                    "stageIndex": 2,
                    "sliceId": "iw05_sl3_cross_step_sequencing",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW05&stage=2",
                    "labelZh": "回看 IW05 跨步完成态衔接与手术升格卡",
                },
                "variants": [
                    make_variant(
                        "iw05_dep2_v1",
                        "用分词结构合并“玻璃碎片先被熔化成液态，随后被吹制成新瓶”两步时，哪句完全避免了悬垂分词错误？",
                        "Having been melted in a high-temperature furnace, the molten glass is blown into new bottle moulds.",
                        [
                            (
                                "Having melting the glass fragments in a furnace, new bottle moulds are blown rapidly.",
                                "句首主动分词 Having melting 暗示主句主语“新瓶模具”去主动熔化玻璃，构成荒谬的悬垂分词硬伤。",
                                "core:participle_modifier",
                            ),
                            (
                                "Melting by workers in a furnace, the liquid glass blows itself into new bottle moulds.",
                                "玻璃是“被熔化”而非主动熔化（应为 Melted），且玻璃不会 blows itself（自己吹自己）。",
                                "core:passive_voice",
                            ),
                            (
                                "Prior to melting in a high-temperature furnace, the molten glass has already been blown into bottles.",
                                "Prior to（在熔化之前）与“液态玻璃已被吹制成瓶”发生严重工序先后倒置！",
                                "ielts:task1_process_sequencing",
                            ),
                        ],
                        "Having been melted 完成被动分词精准体现“先被熔化、再被吹塑”的先后与被动双重关系，主语一致无悬垂。",
                        example_sentence="Having been melted in a furnace, the molten glass is blown into moulds.",
                        example_zh="在熔炉中被熔化后，熔融玻璃被吹塑进模具中。",
                    ),
                    make_variant(
                        "iw05_dep2_v2",
                        "当流程图从一台离心机分出两条箭头：一条将奶油送去制黄油，另一条同时将脱脂奶送去烘干制奶粉。最佳跨线衔接句是？",
                        "Separated in a centrifuge, cream is churned into butter; simultaneously, skimmed milk is dried into powder.",
                        [
                            (
                                "Third, cream becomes yellow butter. Fourth, skimmed milk becomes dry powder after step three finishes completely.",
                                "把图面明确并列同步发生的两条分叉箭头误写成了“等第三步彻底做完才做第四步”的串行先后顺序。",
                                "ielts:task1_process_sequencing",
                            ),
                            (
                                "Because the cream is churned into butter first, the remaining skimmed milk is consequently dried into powder.",
                                "离心机分出的两条支线属于同步并行的独立加工工序，误用 Because...consequently 强加了并不存在的因果依赖关系。",
                                "ielts:task1_process_sequencing",
                            ),
                            (
                                "Step three separates cream, and step four dries milk by centrifuge workers.",
                                "把“Step three / Step four”编号直接当作操作机器的施事主语，属于典型中式主谓失配。",
                                "ielts:task1_process_sequencing",
                            ),
                        ],
                        "分号配合 simultaneously（或 meanwhile / while）是处理工业流程图并行双支线最清晰精准的标配手法。",
                        example_sentence="The cream is churned into butter; simultaneously, the skimmed milk is dried into powder.",
                        example_zh="奶油被搅打制成黄油；与此同时，脱脂奶被烘干制成奶粉。",
                    ),
                    make_variant(
                        "iw05_dep2_v3",
                        "介词短语 'Prior to ____ to supermarkets, the pasteurised milk undergoes laboratory testing.' 空格处语法唯一正确的形式是？",
                        "being dispatched —— Prior to 中 to 是介词，后接被动须用动名词被动式",
                        [
                            (
                                "be dispatched —— 误把 Prior to 当成不定式符号，直接在后方接了动词原形 be",
                                "Prior to 中的 to 是纯正介词（等同于 before），后面绝对不能跟动词原形 be dispatched！",
                                "core:verb_valency",
                            ),
                            (
                                "dispatching —— 忽视了牛奶是被发运的客体，漏写被动助词且后方缺少直接宾语",
                                "主句主语是 the pasteurised milk，若用主动动名词 dispatching 会导致牛奶变成“主动发运某物”的施事者。",
                                "core:passive_voice",
                            ),
                            (
                                "was dispatched —— 在介词短语内部违规塞入了带过去时态的限定谓语动词结构",
                                "介词后面只能跟名词性成分（名词或动名词），绝不能接带时态的限定谓语 was dispatched。",
                                "core:double_verb",
                            ),
                        ],
                        "Prior to + 名词（dispatch / distribution）或动名词被动式（being dispatched）是流程图收尾步的高频满分考点。",
                        example_sentence="Prior to being dispatched to supermarkets, the milk undergoes quality testing.",
                        example_zh="在被发运至超市之前，牛奶需接受质量检测。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# 6. IW06 — Task 2 Prompt Qualifier Locking, Clear TR Position & Academic Hedging
# =============================================================================
_IW06_BEFORE = (
    "Raising petrol prices has both advantages and disadvantages for solving city traffic and "
    "pollution problems. Because all suburban commuters have no public transit choices, higher "
    "petrol costs never bring any reductions in daily car traffic if governments do not build "
    "more rail networks."
)
_IW06_AFTER = (
    "While raising petrol duties can curb unnecessary car trips, it is rarely the most "
    "effective standalone remedy for urban traffic and pollution. Because many suburban "
    "commuters lack viable public transit alternatives, higher petrol costs alone tend to yield "
    "only modest reductions in traffic unless paired with expanded rail networks."
)

_IW06_DICTOGLOSS_TEXT = (
    "While mandatory unpaid service in local schools is often praised for building civic duty, "
    "making it compulsory for all high-school pupils can prove counterproductive. "
    "Teenagers facing heavy exam loads tend to view forced volunteering as an extra burden, "
    "which may breed resentment rather than real empathy. Instead, schools could offer "
    "flexible service options for credit that foster lasting engagement without "
    "compromising core study time."
)

IW06: Dict[str, Any] = {
    "unitId": "IW06",
    "atomId": "atom:ielts:writing_iw06",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 6,
    "code": "IW06",
    "titleZh": "Task 2 审题防跑题红线与学术谨慎语气（锁定限定词范围、根治绝对化断语）",
    "subtitleZh": "精准咬死题干范围/最高级限定词守住 TR 7 分生命线，用学术降调（Hedging）彻底取代武断全称判断与骑墙套话",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L5.6"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么大作文洋洋洒洒写了 290 词、高级从句一堆，Task Response 却只拿到惨淡的 5.5 分？",
        "scenarioContextZh": "大作文 TR 5.5 两大头号杀手：① 审题漏掉缩小范围的“限定钉子”（题目问“强制无偿社区服务对高中生的利弊”，考生却泛泛大谈“成年人做慈善多么高尚”——直接判 tangential 偏题！）；② 满篇缺乏边界限定的武断全称判断（All commuters will abandon cars / Screen time ruins academic performance）加首尾骑墙空泛套话，被考官认定立场模糊且论证失真（over-generalised）！",
        "contrastivePair": {
            "wrongSentence": (
                "Artificial intelligence has both pros and cons, and it will inevitably replace all "
                "office workers across modern companies."
            ),
            "wrongNoteZh": "前半句仅泛泛声明利弊兼有而无明确权重立场；后半句 inevitably replace all office workers 陷入缺乏行业与岗位限定的绝对化全称判断。",
            "rightSentence": (
                "While generative artificial intelligence may displace a considerable share of routine "
                "clerical roles, it is unlikely to eliminate human employment altogether, particularly in "
                "care-oriented professions."
            ),
            "rightNoteZh": "让步主从句亮明清晰有分寸的立场，并用 may displace / a considerable share / routine clerical roles / particularly in 层层降调精准锁界。",
        },
        "cognitiveInsightZh": "Task 2 稳拿 7+ 的两道铁闸：① 动笔前先圈出题干里的“三大限定钉子”（人群/地域范围、政策附加条件如 mandatory/unpaid/free、比较最高级如 the best way / only way）；② 凡下论断必加“三维学术降调滤镜”（情态动词 may/can + 频率倾向动词 tend to + 范围限定语 particularly among...）！",
        "entryQuickCheck": make_quick_check(
            "iw06_s1_qc",
            "大作文题干：'Increasing the price of petrol is the best way to solve growing traffic and pollution problems. To what extent do you agree or disagree?' 怎样立论才能正面击中题眼拿到 TR 7+？",
            "紧扣最高级限定词：承认提高油价有局部抑制作用，但通过与扩建公交和推广清洁能源车横向比效力，论证它并非最佳单一手段。",
            [
                (
                    "只抓住关键词 pollution，用整整两段痛心疾首地描写汽车尾气如何导致全球变暖、极地冰川融化与严重呼吸道疾病。",
                    "只写“污染危害有多大”而完全不回应“涨油价是不是最佳解决办法”，属于典型抓大词漏题眼的严重跑题（TR <= 5）。",
                    "ielts:task2_qualifier_drift",
                ),
                (
                    "只论证涨油价有好处（能减少开车），对世上是否存在其他更好或配套的治堵减排方案只字不提。",
                    "忽略了题干最高级 the best way 的隐含比较要求——证明“有效”不等于证明“在所有方案中最佳”，回应不充分最高封顶 6 分。",
                    "ielts:task2_qualifier_drift",
                ),
                (
                    "首段仅声明涨油价政策利弊兼有却不表态，主体段先说涨油价能显著治堵、后说涨油价收效甚微，结尾总结说完全取决于各国具体国情。",
                    "首尾骑墙回避核心权重判断且两段结论相互抵消，违反 TR 7 分“全文贯彻清晰一致立场（a clear position throughout）”的硬指标。",
                    "ielts:task2_unclear_position",
                ),
            ],
            "凡遇 the best / the only / the most effective way，必须在段内建立“目标方案 vs 替代/配套方案”的比较坐标系，才算真正扣题！",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "iw06_sl1_prompt_qualifiers",
                "branchTag": "prompt_qualifiers",
                "badge": "写作机制 1 · 锁定题干限定钉子",
                "headlineZh": "审题 60 秒圈出三类“限定钉子”：人群/场景子集 + 政策定语条件 + 最高级/唯一性词",
                "explanationZh": "考官专在题干修饰语里埋钉子筛掉背范文考生：① 人群/场景子集（primary school children ≠ 大学生；rural areas ≠ 全国；international news ≠ 所有课程）；② 政策高压定语（mandatory unpaid work 的核心矛盾在“强制+无薪”，绝不能偷换成自愿做义工！free public transport 24/7 的矛盾在“全免费财政负担”）；③ 极值比较词（the best / only / primary cause 必须与其他方案或成因横向比高低）。",
                "formulaText": "审题必圈：[Target Subgroup] + [Policy Condition: mandatory / free / ban] + [Comparative Qualifier: the best / only / outweighs].",
                "contrastivePair": {
                    "wrongSentence": "Volunteering is great for young people because helping neighbours builds kindness and social harmony.",
                    "wrongNoteZh": "若原题问的是 compulsory unpaid community service for high-school students，完全抹掉 compulsory（强制）去夸自愿义工，立刻判偏题！",
                    "rightSentence": "Compelling all secondary-school pupils to complete unpaid community service risks turning civic engagement into a resentful obligation during exam years.",
                    "rightNoteZh": "精准咬死 compelling（强制）、secondary-school pupils（中学生）、unpaid（无薪）三大题干限定钉子，寸步不离题眼。",
                },
                "microCheck": make_quick_check(
                    "iw06_s2_qc1",
                    "审题测试：'Government funding for scientific research should focus exclusively on health and agriculture rather than space exploration or pure science.' 题干中最致命的限定词组合是？",
                    "Government funding 锁定公共财政预算，叠加 exclusively 锁定排他性地一刀切砍掉基础科学与航天。",
                    [
                        (
                            "只需围绕 health and agriculture 展开，用两段大力歌颂现代医院和杂交农作物对人类生存有多重要。",
                            "完全漏掉了政府公共资金属性与排他副词 exclusively（完全排除基础科研与航天），沦为歌颂医疗农业的低分跑题文。",
                            "ielts:task2_qualifier_drift",
                        ),
                        (
                            "只需把题干宽泛看作科技发展好不好，一段写智能手机给日常生活带来便利，一段写网络游戏让青少年沉迷荒废学业。",
                            "把公共科研经费分配问题粗糙泛化成了日常消费电子产品利弊，属于灾难性的话题漂移（completely tangential）。",
                            "ielts:task2_qualifier_drift",
                        ),
                        (
                            "把主张重点放在呼吁跨国科技巨头（如商业航天公司）立刻关停所有私人火箭发射项目。",
                            "题干明确限定了资金主体是 Government funding（国家公共财政），偷换成禁止私营企业投资偏离了政策主语。",
                            "ielts:task2_qualifier_drift",
                        ),
                    ],
                    "咬住 Government funding（公共预算有限性）与 exclusively（一刀切排他的短视性），既能承认民生优先，又能精准批驳“完全砍掉基础科研”的极端化！",
                ),
            },
            {
                "sliceId": "iw06_sl2_clear_position_tr",
                "branchTag": "clear_position_tr",
                "badge": "写作机制 2 · 全文清晰有层次的立场（TR 7+）",
                "headlineZh": "扔掉骑墙废话模板：用“While 让步合理内核 + 主句亮明权重倾向”贯穿首尾",
                "explanationZh": "很多考生误以为“两边都讨论=不能表态”，于是首段只写 'This topic has both advantages and disadvantages. This essay will discuss both views.'，结尾写 'It depends on different situations.'——这在官方评分表里叫 **no clear position throughout（TR 封顶 5–6 分）**！真正的 Band 7.5 辩证立场（Qualified Position）从首段第二句就旗帜鲜明：'While X offers [局部合理性], I contend that [核心倾向与条件边界].'，并在主体段和结论段始终维持同一权重天平！",
                "formulaText": "While [concession to minor merit / short-term effect], I maintain that [nuanced primary position + boundary condition].",
                "contrastivePair": {
                    "wrongSentence": "This is a controversial topic and different people have different opinions, so let us analyse both sides equally.",
                    "wrongNoteZh": "空泛骑墙模板：可以套进任何一道议论文考题，零信息量、零个人立场，考官读完首段仍不知作者赞同哪一方。",
                    "rightSentence": "While strict prison sentences remain indispensable for violent offenders, I maintain that vocational rehabilitation is far more effective in curbing repeat nonviolent crime.",
                    "rightNoteZh": "开篇即按“暴力重罪 vs 非暴力再犯”精准切分边界，既做理性让步，又亮出毫不含糊的权重立场。",
                },
                "microCheck": make_quick_check(
                    "iw06_s2_qc2",
                    "题目问：'Do the advantages of working from home outweigh the disadvantages?' 下列哪句首段中心论点（Thesis Statement）既具思辨深度又立场清晰？",
                    "Although remote work can blur boundaries and weaken team cohesion, its gains in autonomy and saved commuting time clearly outweigh these drawbacks.",
                    [
                        (
                            "Remote working brings notable benefits for daily commuters as well as drawbacks for team managers, and both aspects will be examined below.",
                            "只平铺直叙声明“既有利又有弊并将分别讨论”，完全回避了题干核心追问 outweigh（究竟利大于弊还是弊大于利），导致首段立场悬空。",
                            "ielts:task2_unclear_position",
                        ),
                        (
                            "Remote working benefits all modern employees and businesses equally, eliminating office operating expenses without creating any management challenges.",
                            "用 all / equally / without any 作出全称武断结论，完全无视制造业一线岗位无法远程以及跨部门协作损耗等现实边界。",
                            "ielts:task2_overgeneralisation",
                        ),
                        (
                            "Modern cloud software has transformed corporate communication over the past decade, prompting more urban professionals to work from home regularly.",
                            "仅陈述了技术推动居家办公普及的背景事实，整句未对利弊权重（outweigh）作出任何价值判断，以现象描述取代了中心论点。",
                            "ielts:task2_unclear_position",
                        ),
                    ],
                    "Although 让步具体弊端，主句用 clearly outweigh 正面给出明确天平倾向，直击 TR 7.5+。",
                ),
            },
            {
                "sliceId": "iw06_sl3_academic_hedging",
                "branchTag": "academic_hedging",
                "badge": "写作机制 3 · 学术谨慎降调（Hedging）三件套",
                "headlineZh": "根治“全宇宙一刀切”武断病：情态降调 + 倾向动词 + 人群/条件限定语",
                "explanationZh": "社会科学议论文中，凡写 all / every / never / definitely / undoubtedly / destroy，考官只需举出一个反例你的论证就当场破产（评分表称之为 over-generalises）！Band 7.5 学术英语用三级降调锁死严谨度：① 情态词（can / may / could / is likely to）；② 频率与倾向动词（tend to / are prone to / often contribute to）；③ 缩小适用人群（particularly among low-income commuters / in routine clerical sectors）。",
                "formulaText": "禁：All [S] will definitely destroy [O] -> 升格：[Specific S] can erode / tends to undermine [O], particularly among [subgroup].",
                "contrastivePair": {
                    "wrongSentence": "Online games undeniably ruin every teenager's grades and make all young people violent criminals.",
                    "wrongNoteZh": "undeniably / every / all / violent criminals 属于典型的情绪化滑坡谬误与极端全称断语。",
                    "rightSentence": "Unregulated late-night gaming can erode academic concentration and sleep quality, particularly among adolescents lacking parental supervision.",
                    "rightNoteZh": "把泛指游戏收缩为 Unregulated late-night gaming，用 can erode 替代 ruin，并用 particularly among... 锁定高风险子集，无懈可击。",
                },
                "microCheck": make_quick_check(
                    "iw06_s2_qc3",
                    "将武断低分句 'Fast food makes everybody obese, so banning all restaurants will immediately make society healthy.' 升级为 Band 7.5 学术谨慎表达，最佳句是？",
                    "Frequent intake of ultra-processed fast food contributes to obesity, yet an outright ban is less practical than clearer labelling.",
                    [
                        (
                            "Closing fast-food chains across major cities will immediately eliminate obesity and restore healthy eating habits among urban residents.",
                            "把多因素导致的慢性代谢问题简化为单一行政关停即可立即根除（immediately eliminate），犯下忽视替代饮食与生活方式的武断因果谬误。",
                            "ielts:task2_overgeneralisation",
                        ),
                        (
                            "Traditional home-cooked meals provide essential vitamins and family warmth, proving that restaurant dining harms public nutrition across society.",
                            "把题干聚焦的“高加工快餐（fast food）”泛化偷换成了整个“外出餐饮业（restaurant dining）”，论域失焦且推理跳步。",
                            "ielts:task2_qualifier_drift",
                        ),
                        (
                            "Fast food might perhaps affect certain individuals in some situations, although its health impact remains impossible to evaluate.",
                            "叠加双重模糊词 might perhaps 并滑向“根本无法评估健康影响”的不可知论，过度退让导致核心论点彻底蒸发。",
                            "ielts:task2_unclear_position",
                        ),
                    ],
                    "用 Frequent consumption of ultra-processed... 锁定条件，contributes substantially to 替代绝对因果 makes everybody，兼具力度与分寸。",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "iw06_bac_petrol_qualifier_hedging",
            "title": "提高油价是否治堵减排“最佳方案”：从骑墙跑题+绝对断语升格为 Band 7.5 严谨辩证段",
            "promptContextZh": "Task 2 题干：Increasing the price of petrol is the best way to solve growing traffic and pollution problems. To what extent do you agree or disagree?",
            "beforeLabel": "Band 5.5 骑墙套话 + 漏掉 best way + 绝对化武断稿",
            "draftBefore": _IW06_BEFORE,
            "afterLabel": "Band 7.5 咬死最高级限定 + 让步立论 + 学术降调稿",
            "draftAfter": _IW06_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "iw06_sp1",
                    _IW06_BEFORE,
                    _IW06_AFTER,
                    "Raising petrol prices has both advantages and disadvantages for solving city traffic and pollution problems.",
                    "While raising petrol duties can curb unnecessary car trips, it is rarely the most effective standalone remedy for urban traffic and pollution.",
                    "TR 消除骑墙表态 + 咬死最高级",
                    "仅写 has both advantages and disadvantages 回避核心权重判断，且漏掉了题干最高级限定词 the best way。",
                    "用 While 让步承认提高燃油税能抑制非必要出行，主句以 rarely the most effective standalone remedy 正面回应 the best way。",
                ),
                make_surgery_point(
                    "iw06_sp2",
                    _IW06_BEFORE,
                    _IW06_AFTER,
                    "Because all suburban commuters have no public transit choices,",
                    "Because many suburban commuters lack viable public transit alternatives,",
                    "TR + LR 前提范围量化降调",
                    "all ... have no 对全体远郊通勤者作出无例外的全称否定断语，容易被单一反例推翻。",
                    "将全称限定 all 收缩为 many，并用学术动词短语 lack viable public transit alternatives 精准替代口语 have no choices。",
                ),
                make_surgery_point(
                    "iw06_sp3",
                    _IW06_BEFORE,
                    _IW06_AFTER,
                    "higher petrol costs never bring any reductions in daily car traffic",
                    "higher petrol costs alone tend to yield only modest reductions in traffic",
                    "TR + LR 主句因果降调防自相矛盾",
                    "never bring any reductions 陷入绝对化全盘否定，既与现实不符，也会否定掉涨油价对弹性出行的局部抑制作用。",
                    "补入排他限定词 alone 与倾向动词 tend to yield only modest reductions，客观刻画刚需通勤缺乏价格弹性的真实效应。",
                ),
                make_surgery_point(
                    "iw06_sp4",
                    _IW06_BEFORE,
                    _IW06_AFTER,
                    "if governments do not build more rail networks.",
                    "unless paired with expanded rail networks.",
                    "GRA + CC 条件分词压缩与政策闭环",
                    "if governments do not build more... 从句略显松散口语化，政策协同感不强。",
                    "压缩为省略被动条件状语 unless paired with expanded rail networks，严密闭环“非最佳单一手段”的核心论点。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "is rarely the most effective standalone remedy for ...",
                    "zh": "很少是解决……最有效的单一良方（正面狙击题干 the best / only way 神句）",
                    "exampleEn": "Imposing heavier fines is rarely the most effective standalone remedy for juvenile delinquency.",
                    "exampleZh": "单纯加重罚款很少是解决青少年违法问题最有效的单一良方。",
                },
                {
                    "phrase": "lack viable public transit alternatives",
                    "zh": "缺乏可行的公共交通替代方案",
                    "exampleEn": "Residents in outer suburban districts often lack viable public transit alternatives for daily commuting.",
                    "exampleZh": "远郊地区的居民在日常通勤中往往缺乏可行的公共交通替代方案。",
                },
                {
                    "phrase": "tend to yield only modest reductions in ... unless paired with ...",
                    "zh": "往往只能带来……的有限下降，除非与……配套实施",
                    "exampleEn": "Public awareness campaigns alone tend to yield only modest reductions in smoking rates unless paired with excise taxes.",
                    "exampleZh": "单靠宣传活动往往只能使吸烟率出现有限下降，除非与消费税措施配套实施。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "iw06_s3_d1",
                "tierLabel": "locate",
                "branchTag": "prompt_qualifiers",
                "errorTags": ["ielts:task2_qualifier_drift"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Task 2 题干“缩小范围限定词”防跑题雷达双测",
                    "questions": [
                        make_mcq_question(
                            "iw06_s3_d1_q1",
                            "在雅思大作文审题训练中，原题干要求讨论：'All university students should be required to study at least one foreign language, regardless of their major.' 假如某位考生在主体段大篇幅论证小学生学外语有益智力发育以及成年游客出国学外语很有趣，这种写法在官方评分标准下会遭遇怎样的后果？",
                            "严重偏离了全体大学生与不分专业强制必修这两处限定词，未触及理工科等非语言专业学生是否该被强制修外语的核心冲突。",
                            [
                                (
                                    "因为同时列举了小学生和成年出境游客两大群体的丰富案例，阅卷官会高度赞赏文章视角宏大、覆盖全生命周期而直接给出高分。",
                                    "扩大题干明确锁定的目标群体（把 university students 偷换成小学生和游客）属于典型的偷换论域跑题，绝非视角宏大！",
                                    "ielts:task2_qualifier_drift",
                                ),
                                (
                                    "只要外语相关的词汇拼写高级（如 bilingualism / cognitive plasticity），即使不提大学生和强制选修也不影响 TR 得分。",
                                    "词汇丰富度属于 LR 维度；一旦偏离题干限定范围，TA/TR 维度会独立重罚至 5 分及以下。",
                                    "ielts:task2_qualifier_drift",
                                ),
                                (
                                    "只需在结尾最后一句补上因此大学生也应当学习外语，前面两百多词围绕小学生与成年游客展开的论述就能全部折算为有效铺垫。",
                                    "主体段核心论据与目标人群脱节，仅靠结尾一句硬拽回题干属于 superficial addressing（肤浅扣题），无法挽回 TR 失分。",
                                    "ielts:task2_qualifier_drift",
                                ),
                            ],
                            "紧盯三大钉子：university students（非儿童）、required（强制必修而非自愿兴趣）、regardless of major（不论专业一刀切）！",
                        ),
                        make_mcq_question(
                            "iw06_s3_d1_q2",
                            "在另一道高频大作文审题训练中，原题干断言：'The most effective way to combat childhood obesity is to ban junk food advertising aimed at children.' 当考生准备构建部分认同或反驳方向的主体段论证逻辑时，下列哪一项横向比较动作是扣住题眼必不可少的？",
                            "承认禁儿童垃圾食品广告能减少冲动消费，但须横向对比校园日常体育课与家庭膳食教育为何更具治本效力。",
                            [
                                (
                                    "全文只讨论电视广告行业能为国家创造多少税收与就业岗位，完全不提儿童肥胖问题。",
                                    "彻底抛弃了题干的目的主轴 to combat childhood obesity，把公共卫生议题写成了广告业经济贡献。",
                                    "ielts:task2_qualifier_drift",
                                ),
                                (
                                    "只用两段反复描述肥胖会导致成年后患糖尿病和心血管疾病，不比较任何干预措施的优劣。",
                                    "把“哪种干预措施最有效（the most effective way）”偷换成了“肥胖有什么医疗危害”，完全答非所问。",
                                    "ielts:task2_qualifier_drift",
                                ),
                                (
                                    "直接断言只要全面禁播相关商业广告，青少年群体的超重率就会迅速自然回落，无需再介入学校体育或日常饮食管理。",
                                    "无视家庭膳食结构与校园久坐缺乏运动等多重诱因，用排他性的单一归因替代了最高级题干要求的跨方案效力对比。",
                                    "ielts:task2_overgeneralisation",
                                ),
                            ],
                            "最高级限定词 the most effective way 要求必须建立“禁广告 vs 校园运动/家庭饮食”的效力对比天平。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw06_s3_d2",
                "tierLabel": "discriminate",
                "branchTag": "academic_hedging",
                "errorTags": ["ielts:task2_overgeneralisation"],
                "drill": make_spot_and_fix_choice(
                    "iw06_s3_d2_spot",
                    "生成式人工智能的普及可能会取代相当一部分重复性的文书岗位，尤其是在行政支持领域。",
                    [
                        "The rapid adoption of generative artificial intelligence",
                        "will inevitably replace all human office employees,",
                        "particularly within routine clerical",
                        "and administrative support sectors.",
                    ],
                    1,
                    "may displace a considerable proportion of routine roles,",
                    [
                        (
                            "will certainly eliminate white-collar employment entirely,",
                            "仍用 will certainly eliminate ... entirely 作出无保留的全称断语，且与后半句“尤其是在文书支持岗位”的局部限定自相矛盾。",
                            "ielts:task2_overgeneralisation",
                        ),
                        (
                            "might perhaps marginally affect a few uncertain tasks,",
                            "在谓语前后过度堆叠 might perhaps marginally 等多重弱化词，导致正常的风险判断被稀释得含糊不清。",
                            "ielts:task2_unclear_position",
                        ),
                        (
                            "has already replaced clerical workers decades ago,",
                            "现在完成时 has already replaced 与过去时间状语 decades ago 发生时态冲突，且违背生成式人工智能的当代背景。",
                            "core:double_verb",
                        ),
                    ],
                    "The rapid adoption of generative artificial intelligence may displace a considerable proportion of routine roles, particularly within routine clerical and administrative support sectors.",
                    "用情态动词 may displace + 量化缓和词 a considerable proportion of 取代 will inevitably replace all... 的武断全称判断。",
                    grammar_hint="第二个语块对白领就业作出了无保留的全称替代断语，请替换为情态动词加有限比例的学术谨慎表达。",
                    error_tag="ielts:task2_overgeneralisation",
                ),
            },
            {
                "drillId": "iw06_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "clear_position_tr",
                "errorTags": ["ielts:task2_unclear_position"],
                "drill": make_spot_and_fix_choice(
                    "iw06_s3_d3_spot",
                    "尽管国际旅游业可能给脆弱的生态系统带来压力，但在严格监管下，其对当地就业的经济拉动作用总体上利大于弊。",
                    [
                        "International tourism has both pros and cons in society,",
                        "regulated international tourism",
                        "generates vital local employment",
                        "that outweighs its manageable environmental pressures.",
                    ],
                    0,
                    "While mass visitor inflows can strain fragile ecosystems,",
                    [
                        (
                            "This topic is widely debated with equal pros and cons,",
                            "完整独立主句直接用逗号连接后方主句构成 Comma Splice（逗号粘连），且“利弊五五开”与后半句利大于弊立场自相矛盾。",
                            "ielts:task2_unclear_position",
                        ),
                        (
                            "Although tourism brings neither benefits nor drawbacks,",
                            "全盘否定旅游业存在任何利弊与后文“创造关键就业、压力可控”的核心论据正面冲突。",
                            "ielts:task2_unclear_position",
                        ),
                        (
                            "Because international tourists inevitably ruin coastal habitats,",
                            "因果连词 Because 与主句“经济收益大于环境压力”无法构成合理因果，且 inevitably ruin 陷入绝对化断语。",
                            "ielts:task2_overgeneralisation",
                        ),
                    ],
                    "While mass visitor inflows can strain fragile ecosystems, regulated international tourism generates vital local employment that outweighs its manageable environmental pressures.",
                    "移除零立场的独立分句 International tourism has both pros and cons...（与后句还会构成逗号粘连），换用 While 让步状语从句精准铺垫主句立场。",
                    grammar_hint="句首独立主句既缺乏实质让步内容又造成双主句逗号粘连，请替换为带学术降调的让步状语从句。",
                    error_tag="ielts:task2_unclear_position",
                ),
            },
            {
                "drillId": "iw06_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "academic_hedging",
                "errorTags": ["ielts:task2_overgeneralisation"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "社会科学论证中的因果链降调与范围锁界辨析",
                    "questions": [
                        make_mcq_question(
                            "iw06_s3_d4_q1",
                            "在论证“过度依赖短视频平台对青少年阅读习惯的影响”时，哪句话展现了 Band 7.5+ 的学术严谨度（Lexical & Logical Precision）？",
                            "Prolonged exposure to short-video feeds tends to fragment attention spans, making adolescents less inclined to read long-form books.",
                            [
                                (
                                    "Algorithmic short-video apps inevitably erode concentration among all students, preventing young readers from finishing printed books.",
                                    "未限定“长时间沉迷”这一前提条件，直接用 inevitably / all students / preventing 作出无差别的绝对化全称断言。",
                                    "ielts:task2_overgeneralisation",
                                ),
                                (
                                    "Short-video platforms expose primary pupils to commercial advertisements, proving that smartphones should be prohibited on school premises.",
                                    "将题干要求的“青少年长文本阅读习惯影响”偷换成了“小学生商业广告与校园禁手机”，发生明显的论域与人群漂移。",
                                    "ielts:task2_qualifier_drift",
                                ),
                                (
                                    "Short-video applications bring both positive entertainment and negative study habits to teenagers, depending largely on individual character.",
                                    "仅泛泛贴上“既有娱乐好处又有学习坏处、取决于个人性格”的空泛标签，完全未拆解碎片化推送如何削弱专注力的具体机制。",
                                    "ielts:task2_unclear_position",
                                ),
                            ],
                            "Prolonged exposure（锁定“长时间暴露”条件）+ tends to fragment（倾向动词降调）+ less inclined to（比较级缓和），论证滴水不漏。",
                        ),
                    ],
                },
            },
            {
                "drillId": "iw06_s3_d5",
                "tierLabel": "transform",
                "branchTag": "clear_position_tr",
                "errorTags": ["ielts:task2_unclear_position", "ielts:task2_overgeneralisation", "ielts:task2_qualifier_drift"],
                "drill": {
                    "kind": "causal_chain_builder",
                    "skillLabel": "让步立论与学术降调组装",
                    "theme": "Task 2 最高级题干（the best way）让步反驳与降调配套句组装",
                    "zhChain": [
                        "让步承认局部价值：尽管对含糖饮料征税能在一定程度上抑制冲动购买",
                        "锁定最高级立论：但它很少是解决公共肥胖危机最有效的单一政策",
                        "降调解释边界：因为长期健康改善往往依赖于校园体育与营养教育的协同配合",
                    ],
                    "sentenceTemplate": (
                        "____ taxing sugary drinks can curb impulse purchases to some extent, it is ____ "
                        "standalone policy for tackling public obesity, as lasting health gains ____ rely on "
                        "coordinated school fitness and nutrition programmes."
                    ),
                    "wordBank": [
                        "While",
                        "rarely the most effective",
                        "tend to",
                        "Because",
                        "always the sole",
                        "will definitely",
                    ],
                    "expectedSlots": ["While", "rarely the most effective", "tend to"],
                    "fullModelSentence": (
                        "While taxing sugary drinks can curb impulse purchases to some extent, it is rarely "
                        "the most effective standalone policy for tackling public obesity, as lasting health "
                        "gains tend to rely on coordinated school fitness and nutrition programmes."
                    ),
                },
            },
            {
                "drillId": "iw06_s3_d6",
                "tierLabel": "transform",
                "branchTag": "prompt_qualifiers",
                "errorTags": ["ielts:task2_qualifier_drift", "ielts:task2_overgeneralisation"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "大作文限定词咬合与学术谨慎语气词块选填",
                    "variant": "summary",
                    "source": "reading",
                    "passage": (
                        "Argument Brief: Making community service mandatory for final-year pupils can prove "
                        "counterproductive. Students under intense exam pressure tend to treat forced unpaid hours "
                        "as a box-ticking exercise, whereas flexible voluntary alternatives cultivate genuine civic pride."
                    ),
                    "wordLimit": "NO MORE THAN TWO WORDS",
                    "wordBank": [
                        "mandatory",
                        "counterproductive",
                        "tend to",
                        "alternatives",
                        "undoubtedly",
                        "inevitably",
                    ],
                    "template": (
                        "Making unpaid service ____ for final-year pupils can prove ____. Exam-stressed students "
                        "____ treat forced hours as a mere formality, whereas flexible voluntary ____ foster lasting civic pride."
                    ),
                    "answers": [["mandatory"], ["counterproductive"], ["tend to"], ["alternatives"]],
                    "explanation": "咬死题干核心政策限定词 mandatory（强制性的）；can prove counterproductive（可能适得其反）与 tend to（往往会）完成双重学术降调；最后给出 voluntary alternatives 形成建设性对比。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "iw06_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "academic_hedging",
                "errorTags": ["ielts:task2_overgeneralisation", "ielts:task2_qualifier_drift"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "title": "武断全称句 -> Band 7.5 学术降调与人群锁界改写迁移",
                    "zhPrompt": "将绝对化断语“取消大学学费肯定会让所有年轻人不珍惜学习”改写为学术谨慎句：全面免除大学学费可能会削弱部分缺乏自驱力学生的学业投入度。（请使用 can / may 或 tend to 降调，严禁用 all / definitely / everybody）",
                    "scene": "Task 2 高等教育免费化政策利弊论证段",
                    "keySkeleton": "Eliminating university tuition fees altogether may weaken academic commitment among some...",
                    "hintKeywords": ["tuition fees", "may weaken", "academic commitment", "particularly among"],
                    "requiredPatterns": ["tuition"],
                    "acceptableAnswers": [
                        "Eliminating university tuition fees altogether may weaken academic commitment among some less self-motivated students.",
                        "Abolishing university tuition fees entirely can reduce academic diligence, particularly among students lacking strong intrinsic motivation.",
                    ],
                    "naturalRef": "Eliminating university tuition fees altogether may weaken academic commitment among some less self-motivated students.",
                    "formalRef": "While universal tuition waivers widen access, removing financial accountability altogether can erode academic diligence, particularly among undergraduates with limited intrinsic motivation.",
                    "pitfallTip": "严禁写成 Free university will definitely make all young people lazy——必须同时降调谓语（may weaken / can erode）并收缩受影响子集（among some... / particularly among...）。",
                    "errorTag": "ielts:task2_overgeneralisation",
                    "source": dict(SRC),
                },
            },
            {
                "drillId": "iw06_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "prompt_qualifiers",
                "errorTags": ["ielts:task2_qualifier_drift", "ielts:task2_overgeneralisation", "ielts:task2_unclear_position"],
                "drill": {
                    "kind": "dictogloss",
                    "title": "Band 7.5+ 大作文“咬死强制无偿限定词 + 层层学术降调”主体段复原",
                    "promptId": "iw06_dg_mandatory_unpaid_service",
                    "taskType": "task2",
                    "readSeconds": 75,
                    "source": dict(SRC),
                    "paragraph": _build_dictogloss_paragraph(
                        "iw06_dg_p1",
                        "body1",
                        "让步承认社区服务培养公民责任感的初衷，但紧扣“面向全体中学生强制无偿（compulsory for all secondary pupils）”这一限定条件，运用 can prove / tend to / may breed 等学术降调论证一刀切强制为何适得其反，并提出弹性学分制替代方案。",
                        _IW06_DICTOGLOSS_TEXT,
                        [
                            ("While", "cohesion", "尽管（句首让步从属连词）"),
                            ("mandatory unpaid", "collocation", "强制无偿的（咬死题干双限定词）"),
                            ("compulsory", "collocation", "强制性的（同义呼应不重复）"),
                            ("counterproductive", "collocation", "适得其反的（核心评价形容词）"),
                            ("tend to", "collocation", "往往会（倾向动词学术降调）"),
                            ("may breed", "collocation", "可能滋生（情态动词谨慎降调）"),
                            ("Instead", "cohesion", "相反/取而代之（建设性方案转折副词）"),
                            ("compromising", "collocation", "损害/挤占（without + 动名词搭配）"),
                        ],
                    ),
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:iw06_1",
                "cardType": "rule",
                "ruleTitleZh": "Task 2 审题三钉子防跑题铁律（人群场景子集 · 政策高压定语 · 最高级比较坐标系）",
                "coreFormula": "圈定 [Subgroup: rural/primary/university] + [Condition: mandatory/unpaid/exclusively] + [Superlative: the best/only way -> 必做替代方案对比]",
                "pitfallSummaryZh": "最冤 5.0 分：只抓题干大名词（tourism / pollution / volunteering）狂背素材，把 mandatory、exclusively、the best way 忘得一干二净！",
                "remediationRoute": {
                    "unitId": "IW06",
                    "atomId": "atom:ielts:writing_iw06",
                    "stageIndex": 2,
                    "sliceId": "iw06_sl1_prompt_qualifiers",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW06&stage=2",
                    "labelZh": "回看 IW06 审题三类限定钉子防跑题切片",
                },
                "variants": [
                    make_variant(
                        "iw06_dep1_v1",
                        "题干：'International news should be a compulsory subject in secondary schools.' 若考生在主体段大力论证“中学生多看本国历史新闻能增强爱国情怀，课余自愿读报也很有益”，违背了哪几处限定词？",
                        "同时违背了“国际新闻”与“强制必修学科”两颗限定钉子，偷换成了本国历史新闻与课余自愿读报，属严重偏题。",
                        [
                            (
                                "完全没有偏题：只要文章每一段都出现了 news 和 secondary schools 两个高频词，考官就会认定 100% 切题。",
                                "只命中宽泛大词（news）却丢掉修饰它的核心限定语（International + compulsory subject），在官方标准中属于 only partially addresses the prompt。",
                                "ielts:task2_qualifier_drift",
                            ),
                            (
                                "只违背了语法时态规则，因为在讨论学校课程时不应该提及课余读报这一现在分词动作。",
                                "核心失分在于审题论域漂移（TR 跑题），而非分词语法问题。",
                                "ielts:task2_qualifier_drift",
                            ),
                            (
                                "只需把 secondary schools 进一步扩大为幼儿园、小学和养老院老年大学，就能把漏掉的限定词补回来。",
                                "继续胡乱扩大年龄群体只会让原本已经偏离的论域错上加错，离 secondary schools 题眼越来越远。",
                                "ielts:task2_qualifier_drift",
                            ),
                        ],
                        "这道题真正的交锋焦点是：① 为什么必须是“国际新闻”而非普通学科？② 设为“强制必修课”是否会挤占中学核心课业负担？",
                        example_sentence="Introducing international current affairs as a compulsory secondary subject risks overloading an already crowded curriculum.",
                        example_zh="将国际时事设为中学必修课可能会使本已繁重的课程表不堪重负。",
                    ),
                    make_variant(
                        "iw06_dep1_v2",
                        "当 Task 2 题干出现 'X is the only effective way to solve Y' 或 'X is the best way to achieve Y' 时，哪一种主体段结构最能稳拿 TR 7.5？",
                        "先在让步段客观评估该手段的作用与局限边界，再横向引入更具根本性或必须与之协同的其他替代方案做效力对比。",
                        [
                            (
                                "全文花费八成篇幅反复渲染该社会问题在当今时代有多么严峻并造成了多少经济损失，直到结尾最后一句才顺带提一下题干方案。",
                                "花 80% 篇幅渲染问题危害而不正面评估解决方案 X 是否“最佳/唯一”，属于经典的背景膨胀型跑题。",
                                "ielts:task2_qualifier_drift",
                            ),
                            (
                                "完全肯定 X 有好处，连举三个例子证明 X 确实有用，对世界上是否存在其他方案只字不提。",
                                "证明“X 有一定效果（effective）”在逻辑上远不足以证明“X 是唯一/最佳（the only / best）”，论证漏掉了排他比较环。",
                                "ielts:task2_qualifier_drift",
                            ),
                            (
                                "首段说完全同意 X 是唯一方法，第二段又说 Z 方法其实比 X 有效十倍，结尾说两者都一样好。",
                                "前后核心判断直接自我推翻（既说 X 是唯一有效方法，又说 Z 有效十倍），导致全文立场崩塌。",
                                "ielts:task2_unclear_position",
                            ),
                        ],
                        "遇到 the best / only way，建立“单靠 X 的天花板 vs X + Z 协同或 Z 更治本”的比较框架，是最稳健的满分立论模型。",
                        example_sentence="While stiffer penalties deter some offenders, road safety education remains a more sustainable long-term measure.",
                        example_zh="尽管更严厉的处罚能震慑部分违法者，但道路安全教育仍是更可持续的长期举措。",
                    ),
                    make_variant(
                        "iw06_dep1_v3",
                        "为什么首段只写 'This is a widely debated issue. This essay will discuss both views and give my opinion later.' 会严重拖累 TR 与 CC 分数？",
                        "空泛骑墙套话既属于零信息量的机械模板，又使首段缺失实质立场，导致考官读完引言仍不知作者究竟倾向哪一方。",
                        [
                            (
                                "因为雅思官方规定首段字数必须超过 90 词，这句话太短导致首段字数不够才被扣分。",
                                "雅思首段并无 90 词下限（精炼的 40–55 词首段反而更受青睐），扣分根源是空泛套话与立场缺失。",
                                "ielts:task2_unclear_position",
                            ),
                            (
                                "因为 debated 属于口语辩论赛专属词汇，一旦用在书面学术议论文首段就会被判跨语域用词错误。",
                                "debated 本身是合法书面词汇；扣分根源在于整句只是零信息量的机械骑墙模板且逃避直接表态。",
                                "ielts:task2_unclear_position",
                            ),
                            (
                                "因为首段绝对不允许使用将来时 will discuss，凡是在议论文里出现助动词 will 一律按语法错误扣分。",
                                "问题不在于助动词语法，而在于“先卖关子不表态、留到结尾再说”违背了 clear position throughout（全程立场清晰）准则。",
                                "ielts:task2_unclear_position",
                            ),
                        ],
                        "首段只需两句话：① 改写争议背景；② 用 While [让步次要面], I maintain that [明确核心立场] 直接亮剑！",
                        example_sentence="While urban congestion charges raise revenue, I maintain that affordable rail transit must come first.",
                        example_zh="尽管城市拥堵费能增加财政收入，但我认为平价轨道交通必须先行。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:iw06_2",
                "cardType": "rule",
                "ruleTitleZh": "学术谨慎降调（Hedging）三阶公式（情态降调 · 倾向动词 · 高危子集锁界）",
                "coreFormula": "[Conditioned Subject] + [can / may / tends to] + [erode / displace / contribute to] + [Object], particularly among [specific subgroup].",
                "pitfallSummaryZh": "严禁出现 all / every / never / definitely / undoubtedly 等全称武断词，也切忌用单一家庭亲友轶事以偏概全！",
                "remediationRoute": {
                    "unitId": "IW06",
                    "atomId": "atom:ielts:writing_iw06",
                    "stageIndex": 2,
                    "sliceId": "iw06_sl3_academic_hedging",
                    "targetHash": "#/benchmark/ielts/writing?unit=IW06&stage=2",
                    "labelZh": "回看 IW06 学术谨慎降调与手术升格对比卡",
                },
                "variants": [
                    make_variant(
                        "iw06_dep2_v1",
                        "把 Band 5.5 武断句 'Remote work destroys team spirit and makes employees lazy.' 升格为 Band 7.5 学术表达，最恰当的是？",
                        "Prolonged full-time remote work can weaken informal team cohesion, particularly in roles requiring close collaboration.",
                        [
                            (
                                "Full-time remote working inevitably erodes corporate loyalty across all industries and reduces daily staff productivity.",
                                "未区分岗位协作属性，直接用 inevitably / across all industries 对所有行业作出无保留的负面全称论断。",
                                "ielts:task2_overgeneralisation",
                            ),
                            (
                                "Remote arrangements eliminate daily commuting expenses for suburban staff, proving that office attendance is unnecessary.",
                                "偏离了原句“远程办公对团队凝聚力与工作状态的影响”这一改写目标，跑题去谈通勤开销并得出反向极端结论。",
                                "ielts:task2_qualifier_drift",
                            ),
                            (
                                "Remote work might perhaps slightly affect workplace relationships in certain cases, though its outcome remains unclear.",
                                "叠加 might perhaps slightly 多重退让词并以 outcome remains unclear 放弃判断，使原本应当严谨限定的论点变得含糊无力。",
                                "ielts:task2_unclear_position",
                            ),
                        ],
                        "前置条件限定 Prolonged full-time... + 情态降调 can weaken + 场景锁界 particularly in roles requiring...，精准克制且说服力极强。",
                        example_sentence="Prolonged full-time remote working can weaken informal team cohesion in collaborative roles.",
                        example_zh="在需要协作的岗位上，长期全职远程办公可能会削弱非正式的团队凝聚力。",
                    ),
                    make_variant(
                        "iw06_dep2_v2",
                        "下列哪组词块属于雅思大作文考官高度认可的“高分学术降调（Academic Hedging）”工具箱？",
                        "tends to undermine / may disproportionately affect / is unlikely to eliminate / particularly among",
                        [
                            (
                                "will inevitably eliminate / proves beyond any doubt / across all industries / under all circumstances",
                                "全部属于把结论推向极端的全称武断词块（sweeping absolutes），在社会科学论证中极易因存在反例而触发 over-generalises。",
                                "ielts:task2_overgeneralisation",
                            ),
                            (
                                "as is widely known today / in this modern society / from my personal point of view / to be honest",
                                "全部属于空泛背景套话或口语化主观表态短语，只能拖慢行文节奏，毫无收缩论断适用范围的学术降调功能。",
                                "ielts:task2_unclear_position",
                            ),
                            (
                                "for instance in my family / according to a recent online post / most young kids nowadays prefer",
                                "全部属于私人家庭个案引语、无据网络传闻或非正式口语词（kids），不符合学术议论文的客观机制论证语域。",
                                "ielts:task2_overgeneralisation",
                            ),
                        ],
                        "倾向动词（tends to）+ 情态受限副词（may disproportionately / is unlikely to）+ 人群锁界（particularly among）是 TR 与 LR 双 7.5+ 的标配。",
                        example_sentence="Higher consumption taxes may disproportionately affect low-income households.",
                        example_zh="提高消费税可能会对低收入家庭造成不成比例的更大冲击。",
                    ),
                    make_variant(
                        "iw06_dep2_v3",
                        "在大作文主体段举例支撑论点时，如何避免写出以家庭亲友个案充当普遍论据的低分叙事？",
                        "去个人化、转向群体层面的机制性例证，如描绘深夜刷自动播放视频的青少年群体普遍面临睡眠时长缩短的客观现象。",
                        [
                            (
                                "为了显得权威真实，自行编造一个精确到小数点后两位的全国官方抽样调查失败率与具体受访人数。",
                                "官方明确提醒切勿编造虚假的精确统计调查百分比（fake statistics），考官一眼即可识破且无法替代因果机制推演。",
                                "ielts:task2_overgeneralisation",
                            ),
                            (
                                "把单一家庭个案扩充为连续罗列邻居、同学与亲属的三段日常生活故事，试图依靠叠加亲友个案数量来填满主体段论证篇幅。",
                                "连续堆砌多段私人生活轶事（anecdotal evidence）依然停留在个体叙事层面，缺乏社会群体的普遍代表性与因果机制分析。",
                                "ielts:task2_overgeneralisation",
                            ),
                            (
                                "彻底删除一切具体例证与场景说明，整段只重复把中心句换三种同义词反复改写三遍以维持学术抽象感。",
                                "缺少具体场景与因果链延展的同义反复属于论证原地踏步（unexpanded main ideas），TR 维度难以突破 6 分。",
                                "ielts:task2_unclear_position",
                            ),
                        ],
                        "高分例证不编假数据、不讲私人亲友轶事，而是描绘特定社会群体的典型真实处境与可验证因果机制！",
                        example_sentence="For instance, outer-suburban commuters without rail access often have little choice but to drive.",
                        example_zh="例如，没有轨道交通覆盖的远郊通勤者往往别无选择，只能驾车出行。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    IW01,
    IW02,
    IW03,
    IW04,
    IW05,
    IW06,
]
