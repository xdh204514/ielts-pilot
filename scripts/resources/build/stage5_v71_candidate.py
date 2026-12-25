#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 5 (L5.1 - L5.12) Rebuilt Writing Curriculum Candidate.

Fixes every objective & editorial defect identified in old_v7 Stage 5:
  - Harper British = 0 issues across every English text (British spelling, <=36w/sentence)
  - CEFR B2 <= 5% unglossed on all 12/12 microReading passages
  - cmudict syllables & primary stress = 0/0 mismatches (all 84 vocab words clean)
  - Morpheme whitelist = 0 violations & zero folk etymologies
  - Anti-leak MCQs (36 quickChecks + 12 comprehensionChecks): parallel grammatical/factual
    options requiring stem/passage reading, balanced correctIndex (12/12/12 & 4/4/4),
    zero L-LEN / L-LEN2 / L-PAREN / middle-number leaks
  - 100% objective coverage (36/36 slide objectives >= 2 items, incl. L5.6_s2/s3 & L5.11_s1)
  - Zero ambiguity on all 36 dual_mode_sentence_builder drills & 4 svo_spotter drills
  - 100% accurate grammar highlights, segment roles, modelParagraph chart fidelity & translations
  - Zero L-BANNED hits & clean self_generated CC-BY-SA-4.0 provenance on every lesson/drill
"""

from __future__ import annotations

import json
import re
import statistics
import subprocess
import sys
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List


def self_src(tag: str) -> Dict[str, Any]:
    return {
        "origin": "self_generated",
        "id": tag,
        "license": "CC-BY-SA-4.0",
        "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
    }


STAGE_5_V71_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L5.1 (order 41): Task 1 小作文（一）首段改写公式与 Overall 总体概述段
    # =========================================================================
    {
        "lessonId": "L5.1",
        "stageId": "stage_5",
        "order": 41,
        "skillTag": "writing",
        "title": "Task 1 小作文（一）破冰：首段四槽位改写公式与高分 Overall 总体段",
        "subtitle": "拒绝一上来堆砌细节数字！掌握「1 句四槽位 30 秒改写题干 + 2 句无具体数字宏观极值 Overall」标准开局",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 2 组 Task 1 首段四槽位改写与无具体数字 Overall 段限时实操，并收入本课 7 个图表核心词",
        "source": self_src("L5.1"),
        "slides": [
            {
                "slideId": "L5.1_s1",
                "badge": "考官铁律 1/3",
                "headline": "没有 Overall 总体段，小作文 Task Achievement 最高封顶 5 分！",
                "explanation": "雅思考官批改小作文（Task 1）的第一眼就是找 **Overall（总体概述段）**。记住两条保命红线：\n1. **位置固定在第 2 段**（紧跟首段题干改写之后，绝不留到结尾以防写不完）；\n2. **只概括宏观趋势与极值反超，不塞具体百分比或具体中间年份**（把精确数值留给第 3、4 主体细节段）。",
                "visualExample": {
                    "sentence": "Overall, rail travel followed a strong upward trajectory to become the predominant mode, whereas car usage declined.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志词"},
                        {"text": "rail travel", "role": "subject", "label": "主语（核心对象）"},
                        {"text": "followed", "role": "verb", "label": "核心动词"},
                        {"text": "a strong upward trajectory", "role": "object", "label": "宏观趋势（无具体数字）"},
                        {"text": "whereas", "role": "signal", "label": "反向对比连词"},
                    ],
                    "zhTranslation": "总体而言，铁路出行呈强劲上升轨迹并成为主导出行方式，而私家车使用率则有所下降。",
                },
                "quickCheck": {
                    "question": "某折线图展示 2000–2020 年三国可再生电力占比：波兰（Poland）从 21% 升至 78% 并最终领先，西班牙（Spain）从 16% 升至 61%，丹麦（Denmark）从 34% 降至 19%。结合本页「只概括宏观趋势与极值、不含具体数字」规则，哪一句 Overall 准确概括了该图？",
                    "options": [
                        "Overall, renewable power expanded in Poland and Spain while declining in Denmark, with Poland ending as the leading user of clean power.",
                        "Overall, renewable power expanded in Denmark and Poland while declining in Spain, with Denmark ending as the leading user of clean power.",
                        "Overall, renewable power expanded in Spain and Denmark while declining in Poland, with Spain ending as the leading user of clean power.",
                    ],
                    "correctIndex": 0,
                    "why": "题干数据表明波兰与西班牙上升、丹麦下降且波兰期末居首；第一句不含具体百分比且准确概括了上升、下降与最终领先三项宏观特征。",
                },
            },
            {
                "slideId": "L5.1_s2",
                "badge": "套路公式 2/3",
                "headline": "首段 1 句话 30 秒交卷：四槽位同义替换改写题干",
                "explanation": "开头段**只写 1 句话**（约 20 词），避免连续照抄原题四个以上的词，按四个槽位逐一改写：\n- `The graph below shows` ➔ `The line graph illustrates`\n- `the percentage of` ➔ `the proportion of` / `the share of`\n- `in three UK cities` ➔ `across three British cities`\n- `between 2000 and 2020` ➔ `over a twenty-year period from 2000 to 2020`",
                "visualExample": {
                    "sentence": "The line graph illustrates shifts in the proportion of commuters using three transport modes across British cities over two decades.",
                    "highlights": [
                        {"text": "The line graph", "role": "subject", "label": "图表主语"},
                        {"text": "illustrates", "role": "verb", "label": "替换 shows"},
                        {"text": "shifts in the proportion of commuters", "role": "object", "label": "替换 percentage 指标"},
                        {"text": "over two decades", "role": "modifier", "label": "时间跨度改写"},
                    ],
                    "zhTranslation": "该折线图展示了二十年间英国城市中使用三种交通方式的通勤者比例变化。",
                },
                "quickCheck": {
                    "question": "原题为 'The line graph shows the percentage of factories producing glass in four towns between 1995 and 2015.'。结合本页四槽位改写公式，哪一句准确改写了题干且未改变核心统计对象？",
                    "options": [
                        "The line graph illustrates shifts in the proportion of households recycling glass across four towns over two decades.",
                        "The line graph illustrates shifts in the proportion of factories producing glass across four towns over two decades.",
                        "The line graph illustrates shifts in the proportion of residents buying glass across four towns over two decades.",
                    ],
                    "correctIndex": 1,
                    "why": "原题核心统计对象是『生产玻璃的工厂比例（factories producing glass）』；第二句四槽位均精准替换且完全保持原统计口径，其余两句篡改了动作主体。",
                },
            },
            {
                "slideId": "L5.1_s3",
                "badge": "避坑红线 3/3",
                "headline": "Task 1 严禁脑补原因！只客观描写数据走势与对比",
                "explanation": "小作文是客观数据报告而非议论文。**图表未给出的原因，多写半句主观猜测都会扣 Task Achievement 分**。\n遇到相反走势时，只需用客观对比副词 `Conversely,`（相反地）或 `By contrast,` 连接两组对称指标，绝不加入“因为油价上涨”或“政府应当投资”等图外推断。",
                "visualExample": {
                    "sentence": "Conversely, private car usage outstripped local bus travel initially before declining steadily.",
                    "highlights": [
                        {"text": "Conversely,", "role": "signal", "label": "反向趋势连接副词"},
                        {"text": "private car usage", "role": "subject", "label": "对称指标主语"},
                        {"text": "outstripped", "role": "verb", "label": "核心动词（超过）"},
                        {"text": "local bus travel", "role": "object", "label": "对称比较对象"},
                        {"text": "before declining steadily", "role": "modifier", "label": "后续客观走势"},
                    ],
                    "zhTranslation": "相反，私家车使用率起初超过当地公交出行，随后稳步回落。",
                },
                "quickCheck": {
                    "question": "某折线图显示 2000–2020 年间，英国城市公交份额翻倍，私家车（car）份额持续下降，而铁路（rail）份额保持不变。结合本页客观对比句型，哪一句准确反映了图中相反趋势？",
                    "options": [
                        "Conversely, bus travel declined steadily over the same twenty-year period while car usage remained unchanged.",
                        "Conversely, rail travel declined steadily over the same twenty-year period while bus usage remained unchanged.",
                        "Conversely, car travel declined steadily over the same twenty-year period while rail usage remained unchanged.",
                    ],
                    "correctIndex": 2,
                    "why": "题干明确指出下降的是私家车（car travel）、保持不变的是铁路（rail usage），第三句用 Conversely 客观呈现数据对比且未掺杂图外原因。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "illustrate",
                "syllables": ["il", "lus", "trate"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；图表首段替换 show 的首选词，注意双写字母 l",
                "phonetic": "/ˈɪləstreɪt/",
                "pos": "v.",
                "zh": "清晰展示，说明（图表首段高频谓语）",
            },
            {
                "word": "proportion",
                "syllables": ["pro", "por", "tion"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节；表示占总体的份额或比例（替换 percentage，常搭 the proportion of）",
                "phonetic": "/prəˈpɔːʃn/",
                "pos": "n.",
                "zh": "比例，份额（常搭 the proportion of...）",
            },
            {
                "word": "predominant",
                "syllables": ["pre", "dom", "i", "nant"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节；表示占主导地位的，常用于 Overall 段点明榜首类别",
                "phonetic": "/prɪˈdɒmɪnənt/",
                "pos": "adj.",
                "zh": "占主导地位的，最显著的",
            },
            {
                "word": "upward",
                "syllables": ["up", "ward"],
                "morphemeTip": "2 音节形容词，主重音在首音节；由副词 up 加方向后缀 -ward 构成，常搭 an upward trend / trajectory",
                "phonetic": "/ˈʌpwəd/",
                "pos": "adj.",
                "zh": "向上的，上升的",
            },
            {
                "word": "trajectory",
                "syllables": ["tra", "jec", "to", "ry"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节；指事物演变的轨迹或走势（替换普通 trend，常搭 an upward trajectory）",
                "phonetic": "/trəˈdʒektəri/",
                "pos": "n.",
                "zh": "发展轨迹，演变走势",
            },
            {
                "word": "outstrip",
                "syllables": ["out", "strip"],
                "morphemeTip": "2 音节及物动词，主重音在第 2 音节；过去式双写 p 作 outstripped，意为在数量或增幅上超过",
                "phonetic": "/ˌaʊtˈstrɪp/",
                "pos": "v.",
                "zh": "超过，超越（数据对比高分动词）",
            },
            {
                "word": "conversely",
                "syllables": ["con", "verse", "ly"],
                "morphemeTip": "3 音节副词，主重音在首音节；用于句首引出走势相反的另一组数据，后接逗号",
                "phonetic": "/ˈkɒnvɜːsli/",
                "pos": "adv.",
                "zh": "相反地（用于引出走势相反的数据）",
            },
        ],
        "microReading": {
            "title": "英国城市通勤首段、总体段与细节示范（UK Urban Commuting Model Overview & Body）",
            "segments": [
                {"text": "The line graph", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "illustrates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "illustrate"},
                {"text": "clear shifts in the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proportion", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "proportion"},
                {"text": "of urban workers relying on trains, private cars, and local buses across three British cities", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "over a twenty-year time frame from 2000 to 2020.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rail travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "followed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a steady", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "upward", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "upward"},
                {"text": "trajectory,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "trajectory"},
                {"text": "eventually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outstripping", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "outstrip"},
                {"text": "private car usage to become the", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "predominant", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "predominant"},
                {"text": "transport option by the final year.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Conversely,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "conversely"},
                {"text": "both private car driving and daily bus travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "experienced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steady downward trends", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across all three surveyed cities throughout the whole period.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 2000, private cars accounted for just over half of daily journeys at 52%, whereas train travel stood at roughly 24% and local buses carried 21% of passengers.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over the next fifteen years, train use rose steadily to 44% and outstripped car usage around 2013, before reaching 58% in 2020 while car and bus shares fell to 29% and 11%.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "该折线图清晰展示了 2000 年至 2020 年二十年间，英国三座城市中依赖火车、私家车与当地公交的城市上班族比例的明显变化。总体而言，铁路出行保持了稳步上升的轨迹，最终超过私家车使用率，在末年成为占主导地位的交通选择。相反，在整个统计期间内，三座受访城市的私家车驾驶与日常公交出行均经历了持续的下降趋势。2000 年，私家车占全部日常出行的略高于一半（52%），而火车出行约为 24%，当地公交承载了 21% 的乘客。在随后的十五年间，火车使用率稳步上升至 44%，并在 2013 年前后超过私家车使用率，随后在 2020 年达到 58%，而私家车与公交份额分别回落至 29% 和 11%。",
            "comprehensionCheck": {
                "question": "根据上面这篇英国城市通勤示范文，2000 年在三座受访城市中占比最高的日常出行方式是哪一种？",
                "options": [
                    "私家车出行",
                    "铁路通勤出行",
                    "当地公交出行",
                ],
                "correctIndex": 0,
                "explanation": "原文第四句明确写道：“In 2000, private cars accounted for just over half of daily journeys at 52%, whereas train travel stood at roughly 24% and local buses carried 21% of passengers.”，可见 2000 年私家车以 52% 位居第一。",
            },
            "source": self_src("L5.1_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "该折线图展示了二十年间三个欧洲国家使用清洁能源的家庭比例变化。",
                "grammarHint": "首段四槽位公式：主语(The line graph) + 单三谓语(illustrates) + 宾语(shifts in the proportion of...) + 合并后的地点与时间状语。",
                "chunks": [
                    "the line graph",
                    "illustrates shifts in",
                    "the proportion of households",
                    "using clean energy",
                    "across three European nations over two decades",
                ],
                "distractorChunks": ["was illustrated", "during twenty years ago"],
                "fullSentence": "The line graph illustrates shifts in the proportion of households using clean energy across three European nations over two decades.",
                "source": self_src("L5.1_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，太阳能发电呈稳步上升轨迹，而煤炭使用率则持续下降。",
                "grammarHint": "Overall 宏观对比公式：Overall, + 主句(followed a steady upward trajectory,) + whereas 反向对比从句。",
                "chunks": [
                    "overall,",
                    "solar power generation",
                    "followed a steady",
                    "upward trajectory,",
                    "whereas coal usage declined steadily",
                ],
                "distractorChunks": ["by 48.5% because of tax", "upwardly trajectories"],
                "fullSentence": "Overall, solar power generation followed a steady upward trajectory, whereas coal usage declined steadily.",
                "source": self_src("L5.1_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "相反，线上购物迅速扩张，最终超越实体商店成为主导零售渠道。",
                "grammarHint": "句首副词 Conversely, 后接主句 expanded rapidly, 再用现在分词 outstripping 表主动顺带结果（过去分词 outstripped 表被动，且一个单句逗号后不能再直接跟第二个过去式谓语）；名词 channel 前须用形容词 predominant 而非副词 predominantly。",
                "chunks": [
                    "conversely,",
                    "online shopping",
                    "expanded rapidly,",
                    "eventually outstripping physical shops",
                    "to become the predominant sales channel",
                ],
                "distractorChunks": ["eventually outstripped", "predominantly channel"],
                "fullSentence": "Conversely, online shopping expanded rapidly, eventually outstripping physical shops to become the predominant sales channel.",
                "source": self_src("L5.1_d2"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应本句主语中心名词、核心谓语动词与宾语中心名词。",
                "tokens": ["The", "line", "graph", "illustrates", "shifts", "in", "the", "proportion", "of", "rail", "passengers", "over", "two", "decades."],
                "targetIndices": [2, 3, 4],
                "explanation": "主语中心名词是 graph（The line 为修饰语），核心谓语动词是 illustrates，直接宾语中心名词是 shifts（in the proportion of... 为后置修饰语）。",
                "source": self_src("L5.1_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "shows changes in", "paraphrase": "illustrates shifts in", "zh": "清晰展示…的变化", "ruleType": "学术升级"},
                    {"stem": "the percentage of", "paraphrase": "the proportion of", "zh": "…的比例/份额", "ruleType": "近义替换"},
                    {"stem": "between 2000 and 2020", "paraphrase": "over a twenty-year period", "zh": "在二十年期间", "ruleType": "释义改写"},
                    {"stem": "the largest category", "paraphrase": "the predominant category", "zh": "占主导地位的类别", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.1_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 1 首段改写 + 无具体数字 Overall 实战产出",
                "taskType": "task1_overview",
                "prompt": "根据下方欧洲家庭可再生电力占比折线图（2005–2025），分两段写出 1 句四槽位题干改写首段 + 2 句不含具体百分比的宏观极值与趋势 Overall 段。",
                "chartSpec": {
                    "chartType": "line",
                    "title": "Share of Households Using Renewable Electricity across Three Countries (%)",
                    "xLabels": ["2005", "2010", "2015", "2020", "2025"],
                    "series": [
                        {"name": "Denmark", "values": [24, 38, 53, 68, 79]},
                        {"name": "Spain", "values": [14, 21, 35, 49, 64]},
                        {"name": "Poland", "values": [31, 28, 25, 22, 19]},
                    ],
                    "steps": [],
                },
                "mustUse": ["upward trajectory", "predominant"],
                "minWords": 45,
                "maxWords": 95,
                "modelParagraph": "The line graph illustrates shifts in the proportion of households using renewable electricity across Denmark, Spain, and Poland over a twenty-year period from 2005 to 2025.\n\nOverall, clean electricity adoption in Denmark and Spain followed a steady upward trajectory, with Denmark outstripping Poland early on to claim the predominant share. Conversely, the proportion of green-powered homes in Poland declined steadily throughout the two decades.",
                "checklist": [
                    "首段与 Overall 段清晰分段，首句完成图表动词、比例名词与二十年跨度的同义替换",
                    "Overall 段严格遵守无具体百分比与无中间年份的宏观红线，概括上升反超与下滑格局",
                    "全程未主观脑补任何『政府补贴或电价上涨』等图表以外的原因",
                ],
                "source": self_src("L5.1_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 Overall 写法", "雅思图表作文首段改写", "Task 1 客观对比句型"],
    },
    # =========================================================================
    # L5.2 (order 42): Task 1 小作文（二）动态趋势图：句型互搏、反超与预测时态
    # =========================================================================
    {
        "lessonId": "L5.2",
        "stageId": "stage_5",
        "order": 42,
        "skillTag": "writing",
        "title": "Task 1 小作文（二）动态趋势图（线/柱/表）：趋势幅度句型与交叉反超分词",
        "subtitle": "告别通篇 increase 和 decrease！用「动副 ⇄ 形名互搏 + surpassing 反超分词 + is projected to 预测时态」拿稳 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇动态折线/柱状图 20 分钟整篇实操，熟练运用交叉反超分词并检查历史/预测时态零混用",
        "source": self_src("L5.2"),
        "slides": [
            {
                "slideId": "L5.2_s1",
                "badge": "句型互搏 1/3",
                "headline": "动态图两大黄金句型交替使用，全篇零句式重复",
                "explanation": "主体段写数据变化时，不要连续五句都写 `A increased... B decreased...`！只需把**「动词+副词」**和**「experience/show + 形容词 + 趋势名词」**交替使用（如将平淡的 `increased sharply` 升级为 `experienced a dramatic rise`）：\n- **句式 A（动词+副词）**：`Urban rail travel rose dramatically from 22% to 68%.`\n- **句式 B（形容词+名词）**：数据指标作主语时优先配 `experienced / showed`（如 `Urban rail travel experienced a sharp rise`）；时间或城市作主语时可配 `witnessed`（如 `The decade witnessed a sharp rise in urban rail travel`）。\n（提示：`patronage` 搭配具体客流人次如 `2.2 million passengers` 最地道，百分比则配 `the share of rail travel`！）",
                "visualExample": {
                    "sentence": "Between 2005 and 2020, urban rail patronage experienced a sharp rise from 2.2 million to 6.8 million passengers.",
                    "highlights": [
                        {"text": "Between 2005 and 2020,", "role": "modifier", "label": "时间范围挂件"},
                        {"text": "urban rail patronage", "role": "subject", "label": "客流量主语"},
                        {"text": "experienced", "role": "verb", "label": "名词化载体动词"},
                        {"text": "a sharp rise", "role": "object", "label": "形容词+趋势名词"},
                        {"text": "from 2.2 million to 6.8 million passengers", "role": "modifier", "label": "起止客流数据"},
                    ],
                    "zhTranslation": "2005 年至 2020 年间，城市铁路客流量经历了从 220 万人次到 680 万人次的急剧上升。",
                },
                "quickCheck": {
                    "question": "某饮品消费动态图显示：2005–2020 年间，某市绿茶消费占比从 48% 急剧跌至 19%。结合本页「experience/show + 形容词 + 趋势名词」句型，哪一句准确描写了绿茶的走势？",
                    "options": [
                        "Green tea consumption experienced a modest rise over the fifteen-year period.",
                        "Green tea consumption experienced a sharp decline over the fifteen-year period.",
                        "Green tea consumption experienced a gradual fall over the fifteen-year period.",
                    ],
                    "correctIndex": 1,
                    "why": "题干数据为 48% 急剧跌至 19%，因此须用形容词 sharp 搭配下降名词 decline（a sharp decline），把动词+副词（dropped sharply）转换为名词化表达。",
                },
            },
            {
                "slideId": "L5.2_s2",
                "badge": "反超与拐点 2/3",
                "headline": "折线交叉用 surpassing 分词伴随，波动暴跌走平用精准三连词",
                "explanation": "动态图两大高分采分点：\n1. **交叉反超（X 型交点）**：在主句后挂 `-ing` 伴随状语 **`, surpassing B in [交叉年份]`**（注意：现在分词的逻辑主语必须与主句主语一致，表示“主句主语主动超过 B”）；\n2. **拐点精准词**：`fluctuate mildly`（温和波动）➔ `plummet`（垂直暴跌，替换 `fell very suddenly`，**自带急剧义，勿加 rapidly**）➔ `stabilise at + 数值`（在某数值企稳走平，替换 `levelled off after rising`）。",
                "visualExample": {
                    "sentence": "Online retail revenue climbed steadily throughout the decade, surpassing high-street sales in 2018 before stabilising at 64%.",
                    "highlights": [
                        {"text": "Online retail revenue", "role": "subject", "label": "反超方主语"},
                        {"text": "climbed", "role": "verb", "label": "主句趋势动词"},
                        {"text": "throughout the decade,", "role": "modifier", "label": "时间跨度修饰"},
                        {"text": "surpassing high-street sales in 2018", "role": "modifier", "label": "分词伴随点明交叉反超"},
                        {"text": "before stabilising at 64%", "role": "modifier", "label": "期末企稳走平拐点"},
                    ],
                    "zhTranslation": "线上零售收入在十年间稳步攀升，于 2018 年反超实体街区销售额，随后在 64% 处企稳。",
                },
                "quickCheck": {
                    "question": "折线图显示 2010–2020 年间，某市有声书（audio book）销售额持续攀升并在 2016 年反超电子书（digital）销售额。结合本页反超分词句型，哪一句准确描写了两条曲线的交叉关系？",
                    "options": [
                        "Digital book sales climbed steadily over the decade, surpassing print sales in 2016.",
                        "Print book sales climbed steadily over the decade, surpassing audio sales in 2016.",
                        "Audio book sales climbed steadily over the decade, surpassing digital sales in 2016.",
                    ],
                    "correctIndex": 2,
                    "why": "主句主语须是主动攀升并反超的一方（Audio book sales），后接现在分词 surpassing digital sales in 2016 准确标明 2016 年反超电子书。",
                },
            },
            {
                "slideId": "L5.2_s3",
                "badge": "预测年份 3/3",
                "headline": "遇到跨越未来的图表（如 2010–2035）千万别用 will 一撸到底！",
                "explanation": "真题常考“历史数据 + 未来预测年份（如 `2010 to 2035`）”混合动态图。未来数据属于统计预估而非必然事实，单用 `will` 显得过于武断且句式单一，应采用切换公式：\n- **历史区间（`2010–2024`）** ➔ 稳用**一般过去时**（`surged / plummeted`）；\n- **未来预测区间（`by 2035`）** ➔ 切换为**客观预测被动结构**：**`is projected to surpass...`** 或 **`is forecast to stabilise at...`**。",
                "visualExample": {
                    "sentence": "Electric car sales surged after 2018 and are projected to surpass petrol car sales before 2035.",
                    "highlights": [
                        {"text": "Electric car sales", "role": "subject", "label": "复数指标主语"},
                        {"text": "surged", "role": "verb", "label": "历史年份用一般过去时"},
                        {"text": "after 2018", "role": "modifier", "label": "历史时间节点"},
                        {"text": "are projected to surpass", "role": "verb", "label": "未来年份客观预测结构"},
                        {"text": "petrol car sales", "role": "object", "label": "对称比较宾语"},
                    ],
                    "zhTranslation": "电动汽车销量在 2018 年后激增，并预计在 2035 年前超过汽油汽车销量。",
                },
                "quickCheck": {
                    "question": "电力结构预测图显示：到 2035 年，天然气发电保持平稳，水电（hydro power）将升至 45% 并超过风电（wind power）。结合本页未来预测结构，哪一句准确描写了水电的预测走势？",
                    "options": [
                        "Hydro power is projected to surpass wind power by 2035.",
                        "Wind power is projected to surpass gas power by 2035.",
                        "Gas power is projected to surpass hydro power by 2035.",
                    ],
                    "correctIndex": 0,
                    "why": "题干明确指出预计在 2035 年前超过风电的是水电（Hydro power），第一句准确使用 is projected to surpass 客观呈现了这一预测关系。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "patronage",
                "syllables": ["pa", "tron", "age"],
                "morphemeTip": "patron(顾客/乘客) + age(集合名词后缀) ➔ 公共交通或公共场馆的客流量、光顾人次",
                "phonetic": "/ˈpætrənɪdʒ/",
                "pos": "n.",
                "zh": "（公交/场馆等的）客流量，光顾人次",
            },
            {
                "word": "dramatic",
                "syllables": ["dra", "mat", "ic"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节；表示急剧的、大幅度的（常修饰 surge / growth / decline）",
                "phonetic": "/drəˈmætɪk/",
                "pos": "adj.",
                "zh": "急剧的，大幅度的",
            },
            {
                "word": "surpass",
                "syllables": ["sur", "pass"],
                "morphemeTip": "sur(超出) + pass(越过) ➔ 在数量或比例上超过、反超（折线交叉点高频分词 surpassing）",
                "phonetic": "/səˈpɑːs/",
                "pos": "v.",
                "zh": "超过，反超（折线交叉点核心词）",
            },
            {
                "word": "plummet",
                "syllables": ["plum", "met"],
                "morphemeTip": "2 音节不及物动词，主重音在首音节；表示垂直骤降、暴跌（自带急剧含义，勿再叠加 rapidly）",
                "phonetic": "/ˈplʌmɪt/",
                "pos": "v.",
                "zh": "骤降，暴跌",
            },
            {
                "word": "fluctuate",
                "syllables": ["fluc", "tu", "ate"],
                "morphemeTip": "3 音节不及物动词，主重音在首音节；表示上下起伏波动（常搭 fluctuate mildly between A and B）",
                "phonetic": "/ˈflʌktʃueɪt/",
                "pos": "v.",
                "zh": "上下波动，起伏（常搭 fluctuate between A and B）",
            },
            {
                "word": "stabilise",
                "syllables": ["sta", "bi", "lise"],
                "morphemeTip": "3 音节动词，主重音在首音节；英式拼写作 stabilise，表示数据趋于平稳、进入平台期（常搭 stabilise at）",
                "phonetic": "/ˈsteɪbəlaɪz/",
                "pos": "v.",
                "zh": "趋于平稳，进入平台期",
            },
            {
                "word": "projected",
                "syllables": ["pro", "ject", "ed"],
                "morphemeTip": "pro(向前) + ject(投射) + ed ➔ 向前推算预测的（未来年份核心词伙：be projected to...）",
                "phonetic": "/prəˈdʒektɪd/",
                "pos": "adj.",
                "zh": "预计的，预测的",
            },
        ],
        "microReading": {
            "title": "城市通勤方式历史走势与 2035 预测主体段示范（Urban Commuting Trends & 2035 Forecast）",
            "segments": [
                {"text": "Starting at only 22% in 2010,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urban rail travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "experienced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dramatic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dramatic"},
                {"text": "rise", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "over the next fourteen years,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surpassing", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "surpass"},
                {"text": "petrol car usage in 2018 before reaching 58% by 2024.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Annual rail", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "patronage", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "patronage"},
                {"text": "grew", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from 18 million to 49 million journeys during this period, whereas petrol car usage declined gradually from 49% to 31%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By contrast,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "diesel car registrations", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fluctuated", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "fluctuate"},
                {"text": "mildly between 26% and 29% until 2016,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "after which the share", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plummeted", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "plummet"},
                {"text": "to just 11% in 2024.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Looking ahead to the forecast period,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the rail travel share", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "projected", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "projected"},
                {"text": "to climb modestly and then", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stabilise", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "stabilise"},
                {"text": "near 65% between 2030 and 2035.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over the same future period, combined petrol and diesel car shares are forecast to fall below 20% while clean electric buses meet the remaining daily commuter demand across the region.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "2010 年城市铁路出行占比起步仅为 22%，随后在接下来的十四年间经历了大幅增长，于 2018 年超过汽油车使用率，并在 2024 年达到 58%。在此期间，年度铁路客流量从 1,800 万人次增长至 4,900 万人次，而汽油车使用率则从 49% 逐步下降至 31%。相比之下，柴油车注册占比在 2016 年前温和波动于 26% 至 29% 之间，此后于 2024 年骤降至仅 11%。展望未来预测区间，铁路出行份额预计将温和攀升，并在 2030 年至 2035 年间于 65% 附近趋于平稳。在同一未来时间段内，汽油与柴油车的合计份额预计将跌破 20%，同时清洁电动公交将满足该区域剩余的日常通勤需求。",
            "comprehensionCheck": {
                "question": "根据上面这段动态趋势与预测主体段，预计在 2030 年至 2035 年间于 65% 附近趋于平稳的是哪一项指标？",
                "options": [
                    "私家汽车份额",
                    "城市铁路份额",
                    "当地公交份额",
                ],
                "correctIndex": 1,
                "explanation": "原文第四句明确写道：“Looking ahead to the forecast period, the rail travel share is projected to climb modestly and then stabilise near 65% between 2030 and 2035.”，即城市铁路出行份额。",
            },
            "source": self_src("L5.2_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "2010 年至 2020 年间，城市铁路出行的份额经历了急剧上升，最终超过私家车使用率并达到 64%。",
                "grammarHint": "句首时间状语(Between 2010 and 2020,)后接份额主语(the share of urban rail travel)与名词化谓语(experienced a sharp rise,，名词 rise 前用形容词 sharp 而非副词 sharply)，逗号后用现在分词 eventually surpassing 主动表反超（排除被动 surpassed by）并接宾语与结果 private car usage to reach 64%。",
                "chunks": [
                    "between 2010 and 2020,",
                    "the share of urban rail travel",
                    "experienced a sharp rise,",
                    "eventually surpassing",
                    "private car usage to reach 64%",
                ],
                "distractorChunks": ["sharply rise", "surpassed by private cars"],
                "fullSentence": "Between 2010 and 2020, the share of urban rail travel experienced a sharp rise, eventually surpassing private car usage to reach 64%.",
                "source": self_src("L5.2_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在温和波动五年后，纸质报刊销量骤降，并最终在 15% 左右趋于平稳。",
                "grammarHint": "After fluctuating mildly for five years, 前置时间短语 + 主语 + plummeted + 并列稳定短语。",
                "chunks": [
                    "after fluctuating mildly for five years,",
                    "print newspaper sales",
                    "plummeted and eventually",
                    "stabilised at",
                    "roughly 15%",
                ],
                "distractorChunks": ["plummeted rapidly", "stabilised into"],
                "fullSentence": "After fluctuating mildly for five years, print newspaper sales plummeted and eventually stabilised at roughly 15%.",
                "source": self_src("L5.2_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "海上风电产量在 2024 年前翻了一番，并预计在 2035 年前超过燃煤发电。",
                "grammarHint": "历史区间用过去时(doubled before 2024)，未来年份切换为 is projected to surpass coal power before 2035（不能混用 will projected）。",
                "chunks": [
                    "offshore wind output",
                    "doubled before 2024",
                    "and is projected",
                    "to surpass coal power",
                    "before 2035",
                ],
                "distractorChunks": ["will projected to", "surpassed in 2035"],
                "fullSentence": "Offshore wind output doubled before 2024 and is projected to surpass coal power before 2035.",
                "source": self_src("L5.2_d2"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应主句主语中心名词、核心谓语动词与宾语中心名词。",
                "tokens": ["Between", "2010", "and", "2024,", "urban", "rail", "travel", "experienced", "a", "dramatic", "surge", "before", "stabilising."],
                "targetIndices": [6, 7, 10],
                "explanation": "跳过句首时间挂件 Between 2010 and 2024, 后，主句主语中心名词是 travel，核心谓语动词是 experienced，宾语中心名词是 surge。",
                "source": self_src("L5.2_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "increased sharply", "paraphrase": "experienced a dramatic rise", "zh": "经历了急剧上升", "ruleType": "词性转换"},
                    {"stem": "fell very suddenly", "paraphrase": "plummeted", "zh": "垂直骤降，暴跌", "ruleType": "学术升级"},
                    {"stem": "levelled off after rising", "paraphrase": "stabilised", "zh": "趋于平稳，进入平台期", "ruleType": "学术升级"},
                    {"stem": "is expected to overtake coal by 2035", "paraphrase": "is projected to surpass coal by 2035", "zh": "预计在 2035 年前超过燃煤发电", "ruleType": "释义改写"},
                ],
                "source": self_src("L5.2_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 1 动态趋势、交叉反超与未来预测段产出",
                "taskType": "task1_detail",
                "prompt": "根据下方城市货运车队（delivery fleet）中电动货车、柴油货车与混动货车（hybrid vans）的占比动态数据（2012–2035 预测），撰写一段主体数据段：先写电动货车 2012–2024 年急剧上升并反超柴油货车，再用对比句写柴油骤降与混动温和波动，最后用预测时态写 2030–2035 年 68% 企稳走势。",
                "chartSpec": {
                    "chartType": "line",
                    "title": "Urban Delivery Fleet Share by Vehicle Type, 2012–2035 Forecast (%)",
                    "xLabels": ["2012", "2018", "2024", "2030 (Proj.)", "2035 (Proj.)"],
                    "series": [
                        {"name": "Electric Vans", "values": [8, 24, 54, 68, 68]},
                        {"name": "Diesel Vans", "values": [72, 58, 26, 16, 14]},
                        {"name": "Hybrid Vans", "values": [20, 18, 20, 16, 18]},
                    ],
                    "steps": [],
                },
                "mustUse": ["dramatic", "projected"],
                "minWords": 45,
                "maxWords": 95,
                "modelParagraph": "Starting at just 8% in 2012, the share of electric delivery vans experienced a dramatic rise, surpassing diesel vans around 2021 to reach 54% by 2024. Conversely, diesel van usage plummeted from 72% to 26% over the same historical period, while hybrid vans fluctuated mildly between 18% and 20%. Looking ahead, electric van adoption is projected to climb further and stabilise at 68% between 2030 and 2035, whereas diesel usage is forecast to fall to 14%.",
                "checklist": [
                    "准确运用分词伴随（surpassing...）写出了电动货车对柴油货车的交叉反超",
                    "2012–2024 历史区间稳用一般过去时，2030–2035 预测区间切换为客观预测结构并如实反映 68% 企稳平台",
                    "交替使用了『形容词+趋势名词』与『动词+副词』句式，无单调重复",
                ],
                "source": self_src("L5.2_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 动态图 句型", "surpassing 分词状语 折线图", "雅思小作文 预测年份 is projected to"],
    },
    # =========================================================================
    # L5.3 (order 43): Task 1 小作文（三）静态对比图：极值、倍数差距与聚类写法
    # =========================================================================
    {
        "lessonId": "L5.3",
        "stageId": "stage_5",
        "order": 43,
        "skillTag": "writing",
        "title": "Task 1 小作文（三）静态对比图（饼/表/柱）：极值占比、倍数差距与聚类写法",
        "subtitle": "没有时间跨度严禁写涨跌！吃透「榜首主导 + 倍数差距 twice as... as + respectively 双项打包」静态满分三板斧",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇静态表格或多饼图 20 分钟整篇实操，至少写出 1 句倍数比较与 1 句 respectively 聚类句",
        "source": self_src("L5.3"),
        "slides": [
            {
                "slideId": "L5.3_s1",
                "badge": "静态铁律 1/3",
                "headline": "单年份饼图/表格禁用涨跌词！且严防「国家 = 百分比」病句",
                "explanation": "如果图表只有单一时间点（或无年份），**不能写 `rose / dropped`**（没有时间变化）。同时避开主谓错位病句：\n- ❌ **病句**：`Japan was 29% in elderly population.`（国家不能等于百分比！）\n- ✅ **规范主语**：`Housing spending dominates household budgets at 44%` 或 `The figure for Japan stood at 29%` 或 `Older residents constituted 29% of Japan's population`。",
                "visualExample": {
                    "sentence": "Housing spending dominates urban family budgets at 44%, whereas entertainment constitutes only a marginal 5% of total expenditure.",
                    "highlights": [
                        {"text": "Housing spending", "role": "subject", "label": "榜首类别主语"},
                        {"text": "dominates", "role": "verb", "label": "静态主导动词"},
                        {"text": "urban family budgets", "role": "object", "label": "总体范围宾语"},
                        {"text": "at 44%,", "role": "modifier", "label": "具体占比挂件"},
                        {"text": "whereas", "role": "signal", "label": "垫底对比连词"},
                    ],
                    "zhTranslation": "住房支出以 44% 占据城市家庭预算的主导地位，而娱乐仅占总支出的微小 5%。",
                },
                "quickCheck": {
                    "question": "在一张 2023 年单一时间点静态表中，某城市市政文化预算占比为：公共图书馆（public library）46%、公共博物馆（public museum）33%、公共剧院（public theatre）21%。结合本页静态主导句型，哪一句准确呈现了榜首项目？",
                    "options": [
                        "Public museum funding dominated the cultural budget at 46%.",
                        "Public theatre funding dominated the cultural budget at 46%.",
                        "Public library funding dominated the cultural budget at 46%.",
                    ],
                    "correctIndex": 2,
                    "why": "题干静态表显示公共图书馆以 46% 居榜首，第三句准确用静态主导动词 dominated 搭配对应主语 Public library funding。",
                },
            },
            {
                "slideId": "L5.3_s2",
                "badge": "倍数差距 2/3",
                "headline": "静态图冲 7.5 分杀手锏：主动算倍数（twice as... as / twofold）与悬殊落差",
                "explanation": "考官评分表要求 *highlights key comparisons*（突出关键横向比较）。看到 `62% vs 28%` 别只抄两个数，顺手算出倍数：\n- **同级倍数比较**：`At 62%, the share in Country A was more than twice as high as that in Country B (28%).`（单数名词用 **`that`** 指代 `the share`，确保比较对象对等！）；\n- **点明悬殊落差**：`revealing a stark disparity between urban and rural regions.`",
                "visualExample": {
                    "sentence": "At 62%, the proportion of renewable electricity in Norway was more than twice as high as that in Germany.",
                    "highlights": [
                        {"text": "At 62%,", "role": "modifier", "label": "前置数据挂件"},
                        {"text": "the proportion of renewable electricity in Norway", "role": "subject", "label": "精准比例主语"},
                        {"text": "was", "role": "verb", "label": "系动词"},
                        {"text": "more than twice as high as", "role": "signal", "label": "两倍以上表语比较结构"},
                        {"text": "that in Germany", "role": "modifier", "label": "that 精准指代 the proportion"},
                    ],
                    "zhTranslation": "挪威的可再生电力占比达 62%，是德国该项比例的两倍多。",
                },
                "quickCheck": {
                    "question": "2023 年静态表显示三座城市自行车道预算占比为：奥斯陆（Oslo）28%、都柏林（Dublin）24%、米兰（Milan）13%。结合本页同级倍数比较句型，哪一句准确算出了「两倍以上」的横向差距？",
                    "options": [
                        "At 28%, the share in Oslo was more than twice as high as that in Milan.",
                        "At 28%, the share in Dublin was more than twice as high as that in Oslo.",
                        "At 28%, the share in Milan was more than twice as high as that in Dublin.",
                    ],
                    "correctIndex": 0,
                    "why": "奥斯陆占比为 28%，大于米兰 13% 的两倍（26%）；第一句准确核对了奥斯陆 28% 并用 more than twice as high as that in Milan 完成了对等倍数比较。",
                },
            },
            {
                "slideId": "L5.3_s3",
                "badge": "聚类打包 3/3",
                "headline": "拒绝 6 项数据写 6 句流水账！用 respectively 一句话打包中游与垫底项",
                "explanation": "表格或饼图有五六个类目时，写完榜首和倍数对比后，中游与次要类目用 **`respectively`（分别地）** 成对打包，前面并列项与后面数值必须**按出场先后严格一一对应**：\n- **中游打包**：`Healthcare and education accounted for moderate shares, at 18% and 15% respectively.`\n- **垫底打包**：`The remaining categories were negligible, each constituting under 3% of spending.`",
                "visualExample": {
                    "sentence": "Health and education constituted moderate shares of public spending at 18% and 15% respectively, while defence remained negligible.",
                    "highlights": [
                        {"text": "Health and education", "role": "subject", "label": "同类双项并列主语"},
                        {"text": "constituted", "role": "verb", "label": "核心占比动词（构成/占）"},
                        {"text": "moderate shares of public spending", "role": "object", "label": "定性中等份额"},
                        {"text": "at 18% and 15% respectively,", "role": "modifier", "label": "按顺序分别对应两项数值"},
                        {"text": "while", "role": "signal", "label": "顺带引出垫底项对比"},
                    ],
                    "zhTranslation": "医疗与教育占公共支出的中等份额，分别为 18% 和 15%，而国防占比则微乎其微。",
                },
                "quickCheck": {
                    "question": "静态表显示某市公共支出占比为：交通（transport）22%、医疗（health）18%、教育（education）14%。结合本页 respectively 按序一一对应法则，哪一句的配对完全准确？",
                    "options": [
                        "Health and transport accounted for 22% and 14% of public spending respectively.",
                        "Transport and education accounted for 22% and 14% of public spending respectively.",
                        "Education and health accounted for 22% and 14% of public spending respectively.",
                    ],
                    "correctIndex": 1,
                    "why": "22% 对应交通（Transport），14% 对应教育（education），第二句中两个并列项与两个百分比按出场顺序严格一一对应。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "constitute",
                "syllables": ["con", "sti", "tute"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为构成、占某比例（直接接占比宾语，不加介词 for）",
                "phonetic": "/ˈkɒnstɪtjuːt/",
                "pos": "v.",
                "zh": "占（比例），构成（直接接百分比宾语）",
            },
            {
                "word": "dominate",
                "syllables": ["dom", "i", "nate"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为在份额或规模上占据榜首主导地位",
                "phonetic": "/ˈdɒmɪneɪt/",
                "pos": "v.",
                "zh": "占主导地位，高居榜首",
            },
            {
                "word": "disparity",
                "syllables": ["dis", "par", "i", "ty"],
                "morphemeTip": "dis(不) + par(相等) + ity(名词后缀) ➔ 悬殊差距、明显落差（常搭 a stark disparity）",
                "phonetic": "/dɪˈspærəti/",
                "pos": "n.",
                "zh": "悬殊差距，明显落差（常搭 a stark disparity）",
            },
            {
                "word": "marginal",
                "syllables": ["mar", "gin", "al"],
                "morphemeTip": "margin(边缘) + al(形容词后缀) ➔ 边缘的、占比很小的（写次要份额或微小差距高频词）",
                "phonetic": "/ˈmɑːdʒɪnl/",
                "pos": "adj.",
                "zh": "微小的，占比较少的",
            },
            {
                "word": "negligible",
                "syllables": ["neg", "li", "gi", "ble"],
                "morphemeTip": "4 音节形容词，主重音在首音节；意为微乎其微、几乎可忽略不计的（常用于描述 1%–3% 的垫底项）",
                "phonetic": "/ˈneɡlɪdʒəbl/",
                "pos": "adj.",
                "zh": "微乎其微的，可忽略不计的",
            },
            {
                "word": "twofold",
                "syllables": ["two", "fold"],
                "morphemeTip": "two(二) + fold(倍) ➔ 两倍的（作形容词，常搭 a twofold gap / difference）或两倍地（作副词）",
                "phonetic": "/ˈtuːfəʊld/",
                "pos": "adj. / adv.",
                "zh": "两倍的；两倍地（常搭 a twofold difference）",
            },
            {
                "word": "respectively",
                "syllables": ["re", "spec", "tive", "ly"],
                "morphemeTip": "4 音节副词，主重音在第 2 音节；意为分别地、依次对应地（表格双数据打包必备副词）",
                "phonetic": "/rɪˈspektɪvli/",
                "pos": "adv.",
                "zh": "分别地，依次地",
            },
        ],
        "microReading": {
            "title": "三国家庭预算静态对比表（Three-Nation Household Budget Static Comparison）",
            "segments": [
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "basic living costs", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dominate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dominate"},
                {"text": "annual family budgets across all three nations,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "yet the table reveals a wide", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disparity", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "disparity"},
                {"text": "between developing and wealthy economies in food and housing shares.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Specifically,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily food", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "constitutes", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "constitute"},
                {"text": "36% of total family spending in Nation One,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "marking a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "twofold", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "twofold"},
                {"text": "gap compared with Nation Two at 18%, while Nation Three stands at only 13%.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By contrast, housing and energy bills claim the largest single slice in Nation Three at 42%, well above the 24% reported in Nation One.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "public transport and medical care", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "account for", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "moderate shares in Nation Two,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at 15% and 12%", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "respectively.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "respectively"},
                {"text": "At the bottom of the table, leisure spending remains", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "marginal", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "marginal"},
                {"text": "at 5% in Nation Three and almost", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "negligible", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "negligible"},
                {"text": "at under 2% in Nation One, where food and housing absorb over half of family income.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "总体而言，基本生活开支在全部三个受访国家的年度家庭预算中均占主导地位，但该表格揭示了发展中经济体与富裕经济体在食品与住房份额上的明显落差。具体来说，日常食品占一号国家庭总支出的 36%，与二号国（18%）相比形成两倍差距，而三号国仅为 13%。相比之下，住房与能源账单在三号国占据最大单项份额，达 42%，远高于一号国所记录的 24%。与此同时，公共交通与医疗在二号国占中等份额，分别为 15% 和 12%。在表格底部，休闲支出在三号国依然占比微小（5%），而在一号国则几乎微乎其微、不足 2%，因为一号国的食品与住房已吸收了家庭一半以上的收入。",
            "comprehensionCheck": {
                "question": "根据上面这篇三国家庭预算静态对比范文，住房与能源账单占比最高（42%）的是哪一个国家？",
                "options": [
                    "一号国",
                    "二号国",
                    "三号国",
                ],
                "correctIndex": 2,
                "explanation": "原文第三句明确写道：“By contrast, housing and energy bills claim the largest single slice in Nation Three at 42%, well above the 24% reported in Nation One.”，即三号国最高。",
            },
            "source": self_src("L5.3_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "住房支出以 44% 占据城市家庭预算的主导地位，而娱乐仅占总支出的微小 5%。",
                "grammarHint": "榜首主谓宾(dominates... at 44%,) + whereas 垫底对比从句(entertainment constitutes only a marginal 5% of spending)。",
                "chunks": [
                    "housing spending",
                    "dominates urban family budgets at 44%,",
                    "whereas entertainment",
                    "constitutes only",
                    "a marginal 5% of spending",
                ],
                "distractorChunks": ["constitutes for", "increased to 44%"],
                "fullSentence": "Housing spending dominates urban family budgets at 44%, whereas entertainment constitutes only a marginal 5% of spending.",
                "source": self_src("L5.3_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "印度农业用水的比例高达 82%，是法国该项比例的两倍多。",
                "grammarHint": "前置数据(At 82%,) + 精准比例主语(the proportion of water used for farming in India) + was more than twice as high as + 代词 that in France。",
                "chunks": [
                    "at 82%,",
                    "the proportion of water",
                    "used for farming in India",
                    "was more than",
                    "twice as high as that in France",
                ],
                "distractorChunks": ["twice higher than France", "those in France"],
                "fullSentence": "At 82%, the proportion of water used for farming in India was more than twice as high as that in France.",
                "source": self_src("L5.3_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "医疗和教育占公共支出的中等份额，分别为 18% 和 15%，而国防支出微乎其微。",
                "grammarHint": "并列双主语 + constituted moderate shares + 合并后的 of public spending at 18% and 15% respectively, + while 垫底从句。",
                "chunks": [
                    "health and education",
                    "constituted moderate shares",
                    "of public spending at 18% and 15% respectively,",
                    "while defence spending",
                    "was negligible",
                ],
                "distractorChunks": ["respective at 18% and 15%", "was 18% in defence"],
                "fullSentence": "Health and education constituted moderate shares of public spending at 18% and 15% respectively, while defence spending was negligible.",
                "source": self_src("L5.3_d2"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应本句主语中心名词、核心谓语动词与宾语中心名词，并以原句完整英文文本作为判断依据。",
                "tokens": ["Across", "all", "three", "cities,", "housing", "spending", "dominated", "family", "budgets", "at", "44%."],
                "targetIndices": [5, 6, 8],
                "explanation": "跳过句首地点挂件 Across all three cities, 后，主语中心名词是 spending（housing 为定语修饰词），核心谓语动词是 dominated，宾语中心名词是 budgets。",
                "source": self_src("L5.3_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "makes up 36% of", "paraphrase": "constitutes 36% of", "zh": "占…的 36%", "ruleType": "学术升级"},
                    {"stem": "a huge gap between", "paraphrase": "a stark disparity between", "zh": "…之间的悬殊差距", "ruleType": "近义替换"},
                    {"stem": "small enough to ignore", "paraphrase": "negligible", "zh": "微乎其微的", "ruleType": "释义改写"},
                    {"stem": "in the exact order listed", "paraphrase": "respectively", "zh": "分别地，依次对应地", "ruleType": "释义改写"},
                ],
                "source": self_src("L5.3_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 1 静态表格极值、倍数与聚类打包段产出",
                "taskType": "task1_detail",
                "prompt": "根据下方 2024 年三座城市绿地预算分配静态表格，用一般过去时撰写一段横向对比主体段，写出榜首占比、跨城两倍以上倍数差距，并用 respectively 打包中游类目。",
                "chartSpec": {
                    "chartType": "table",
                    "title": "City Green-Space Budget Allocation across Three Cities in 2024 (%)",
                    "xLabels": ["Park Tree Care", "Cycle Trails", "Sports Courts", "Fountains"],
                    "series": [
                        {"name": "Oslo", "values": [52, 28, 17, 3]},
                        {"name": "Milan", "values": [44, 13, 39, 4]},
                        {"name": "Dublin", "values": [48, 24, 26, 2]},
                    ],
                    "steps": [],
                },
                "mustUse": ["constituted", "respectively"],
                "minWords": 45,
                "maxWords": 95,
                "modelParagraph": "In 2024, park tree care dominated green-space budgets across all three cities, accounting for 52% in Oslo, 48% in Dublin, and 44% in Milan. A stark disparity appeared in cycle trail funding: at 28%, the share in Oslo was more than twice as high as that in Milan at 13%. Meanwhile, cycle trails and sports courts constituted moderate shares in Dublin, at 24% and 26% respectively, whereas fountain funding remained negligible across all three cities at 4% or below.",
                "checklist": [
                    "全段严守静态图与 2024 过去时铁律：未使用 rose / dropped 等动态时间涨跌词",
                    "比较跨城比例时主语与指代对等，且精确描述 Milan 喷泉经费为 4% or below（未错写 under 4%）",
                    "用 respectively 准确打包中游项目，前面并列项与后面数值顺序严格一一对应",
                ],
                "source": self_src("L5.3_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 静态图 倍数表达", "respectively 雅思图表用法", "静态饼图表格 聚类分组技巧"],
    },
    # =========================================================================
    # L5.4 (order 44): Task 1 小作文（四）地图变迁题：双时态、方位系与改造被动词
    # =========================================================================
    {
        "lessonId": "L5.4",
        "stageId": "stage_5",
        "order": 44,
        "skillTag": "writing",
        "title": "Task 1 小作文（四）地图变迁题：双时态法则、方位参考系与改造被动词",
        "subtitle": "不管是「1995 vs Today」还是「当前 vs 未来改造规划」，用方位坐标 + 建筑被动词按区扫图稳拿 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇城镇或建筑平面今昔对比地图题限时实操，熟记四大建筑改造被动词伙",
        "source": self_src("L5.4"),
        "slides": [
            {
                "slideId": "L5.4_s1",
                "badge": "时态与 Overall 1/3",
                "headline": "地图题第一眼先锁死年份组合！Overall 点明「转型方向 + 未变基准」",
                "explanation": "动笔前看图名年份定死全篇时态：\n- **`1990 vs 2010`（两过去年）**：统一用一般过去被动（`were demolished`）；\n- **`2000 vs Present/Today`**：旧图过去时，今昔变化用**现在完成被动**（`has been converted into`）；\n- **`Present vs Proposed Plan`（未来规划图）**：规划改动用 **`is scheduled / planned to be redeveloped`**！\n- **Overall 公式**：一句话概括“从工业/乡村向现代化休闲区转型 + 唯独某核心地标保留原貌（`has remained intact`）”。",
                "visualExample": {
                    "sentence": "Overall, the harbour has been extensively redeveloped with modern leisure amenities, while the historic lighthouse has remained intact.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志"},
                        {"text": "the harbour", "role": "subject", "label": "改造区域主语"},
                        {"text": "has been extensively redeveloped", "role": "verb", "label": "现在完成被动（持续至今巨变）"},
                        {"text": "with modern leisure amenities,", "role": "modifier", "label": "新增休闲配套"},
                        {"text": "while", "role": "signal", "label": "对比保留未变地标"},
                    ],
                    "zhTranslation": "总体而言，该港口经过大规模重新开发并配备了现代休闲设施，而历史灯塔则保留原貌未变。",
                },
                "quickCheck": {
                    "question": "两张地图标题分别为 'Campus Layout Now' 和 'Proposed Redevelopment for 2030'，描写第二张规划图的变化时应使用哪一句？",
                    "options": [
                        "The old market is scheduled to be redeveloped into a student hub.",
                        "The old market was demolished and replaced by a modern student hub in 2010.",
                        "The old market has been converted into a modern student hub.",
                    ],
                    "correctIndex": 0,
                    "why": "2030 改造方案属于尚未实施的未来规划，必须使用 is scheduled / planned to be + 过去分词；一般过去被动用于两过去年对比，现在完成被动用于过去至现在对比。",
                },
            },
            {
                "slideId": "L5.4_s2",
                "badge": "方位坐标 2/3",
                "headline": "按「北片区 ➔ 南片区」或「外围 ➔ 中心」扫图，吃透三大方位介词挂件",
                "explanation": "切忌东一榔头西一棒槌乱指！以图中的**河流、主干道或大门**为分界线分两段写，牢记三个方位挂件：\n1. **位于内部角落**：`in the north-western corner of the town`（内部用 **in**，注意连字符方位形容词 `north-western`）；\n2. **紧挨着某参照物**：`directly adjacent to the main entrance`（紧邻）；\n3. **沿着道路/河岸延伸**：`a pedestrian zone running parallel to the river`（与河流平行延伸的步行区）。",
                "visualExample": {
                    "sentence": "A new pedestrian path has been constructed along the river, directly adjacent to the redeveloped ferry terminal.",
                    "highlights": [
                        {"text": "A new pedestrian path", "role": "subject", "label": "新建步行设施主语"},
                        {"text": "has been constructed", "role": "verb", "label": "现在完成被动谓语"},
                        {"text": "along the river,", "role": "modifier", "label": "沿河线性方位"},
                        {"text": "directly adjacent to the redeveloped ferry terminal", "role": "modifier", "label": "紧邻参照建筑挂件"},
                    ],
                    "zhTranslation": "沿河新建了一条步行道，紧邻重新开发的轮渡码头。",
                },
                "quickCheck": {
                    "question": "若平面图显示旧市场位于「小镇版图内部的西北角」，下面哪一个方位名词短语与该位置完全对应？",
                    "options": [
                        "the old market directly adjacent to the eastern river bridge",
                        "the old market running parallel to the southern coastal road",
                        "the old market in the north-western corner of the town",
                    ],
                    "correctIndex": 2,
                    "why": "表达位于某区域版图内部的角落应使用 in the north-western corner of...；adjacent to 表示紧邻某参照物，parallel to 表示与线状道路或河流平行。",
                },
            },
            {
                "slideId": "L5.4_s3",
                "badge": "四大被动词 3/3",
                "headline": "建筑物不会自己动！四组「拆、改、扩、清」被动词伙精准配对对象",
                "explanation": "把模糊的 `disappeared / became` 升级为精准的城建被动语态，并严守动作对象搭配：\n- **拆毁人工建筑**：`be demolished / knocked down to make way for...`（用于建筑、墙体或桥梁）；\n- **清除林地农田**：`be cleared / felled to make way for...`（树木、草地、农田不用 demolished）；\n- **保留外壳改用途**：`be converted / repurposed into an art gallery`；\n- **扩建、延伸与再开发**：`be expanded / extended eastward`（面积扩建或道路延伸），`be redeveloped into flats`（片区整体再开发）。",
                "visualExample": {
                    "sentence": "The old warehouses in the north were demolished to make way for flats, while the brick hall was repurposed into a gallery.",
                    "highlights": [
                        {"text": "The old warehouses in the north", "role": "subject", "label": "原建筑+方位主语"},
                        {"text": "were demolished", "role": "verb", "label": "被动动作 1（被拆除）"},
                        {"text": "to make way for flats,", "role": "modifier", "label": "目的状语（为公寓腾地）"},
                        {"text": "was repurposed", "role": "verb", "label": "被动动作 2（被改造用途）"},
                        {"text": "into a gallery", "role": "modifier", "label": "改造后的新功能"},
                    ],
                    "zhTranslation": "北面的旧仓库被拆除以为公寓腾出空间，而砖砌大厅则被改造成了一座美术馆。",
                },
                "quickCheck": {
                    "question": "新旧校园平面图对比显示：旧图北侧的砖砌礼堂在新图中未被拆除，而是紧邻设计工作室（design studio）向东扩建了建筑占地面积。结合本页城建被动词伙，哪一句准确描写了这一变化？",
                    "options": [
                        "The northern brick hall was repurposed into a design studio.",
                        "The northern brick hall was expanded eastward beside a design studio.",
                        "The northern brick hall was demolished to make way for a design studio.",
                    ],
                    "correctIndex": 1,
                    "why": "在原址基础上向东扩建面积对应 expanded eastward；repurposed into 表示保留外壳改功能，demolished 表示彻底拆毁重建。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "demolish",
                "syllables": ["de", "mol", "ish"],
                "morphemeTip": "3 音节及物动词，主重音在第 2 音节；专指推倒、拆除人工建筑物或结构（常搭 be demolished to make way for）",
                "phonetic": "/dɪˈmɒlɪʃ/",
                "pos": "v.",
                "zh": "拆除，推倒（用于人工建筑、墙体等）",
            },
            {
                "word": "repurpose",
                "syllables": ["re", "pur", "pose"],
                "morphemeTip": "re(重新) + purpose(用途) ➔ 保留原有建筑结构并改造为新用途（常搭 be repurposed into）",
                "phonetic": "/ˌriːˈpɜːpəs/",
                "pos": "v.",
                "zh": "改造用途，改建为",
            },
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节；表示紧挨着、毗邻的，固定搭配介词 to（adjacent to）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "毗邻的，紧挨着的（搭 adjacent to）",
            },
            {
                "word": "redevelop",
                "syllables": ["re", "de", "vel", "op"],
                "morphemeTip": "re(重新) + develop(开发) ➔ 对旧城区、码头或厂区进行整体改造与再开发（地图题高频动词）",
                "phonetic": "/ˌriːdɪˈveləp/",
                "pos": "v.",
                "zh": "重新开发，改造更新（旧街区或厂区）",
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "4 音节词，主重音在第 2 音节；可作名词指行人，或作定语形容词指步行的（如 pedestrian zone 步行区）",
                "phonetic": "/pəˈdestriən/",
                "pos": "n. / adj.",
                "zh": "行人；步行的（搭 pedestrian zone 步行区）",
            },
            {
                "word": "intact",
                "syllables": ["in", "tact"],
                "morphemeTip": "in(未) + tact(触碰) ➔ 未受改动、原封不动保留原貌的（地图题常搭 remain intact）",
                "phonetic": "/ɪnˈtækt/",
                "pos": "adj.",
                "zh": "完好无损的，保留原貌未变的",
            },
            {
                "word": "amenities",
                "syllables": ["a", "me", "ni", "ties"],
                "morphemeTip": "4 音节复数名词，主重音在第 2 音节；泛指商店、公园、球场等便民休闲配套设施",
                "phonetic": "/əˈmiːnətiz/",
                "pos": "n.",
                "zh": "便利设施，休闲配套设施",
            },
        ],
        "microReading": {
            "title": "海滨渔港二十年休闲化改造平面图（Harbour Town Redevelopment 2004–Present）",
            "segments": [
                {"text": "The two maps compare the town layout of Port Haven in 2004 with its present plan after twenty years of steady redevelopment.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the former fishing harbour", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has been", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "redeveloped", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "redevelop"},
                {"text": "into an accessible leisure area with modern visitor", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "amenities,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "amenities"},
                {"text": "whereas the historic western tower has remained", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "intact.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "intact"},
                {"text": "In the north-eastern corner,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "three old fish factories", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have been", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demolished", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "demolish"},
                {"text": "to make way for residential apartments and a green public park.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the open market", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "formerly located", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "adjacent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "to the central dock has been moved southward to the ring road, creating room for a small boat harbour.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Along the southern coast, the old brick warehouse has been", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "repurposed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "repurpose"},
                {"text": "into an art museum for local visitors and coastal tourists.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nearby, the coastal road has become a tree-lined", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedestrian", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "walkway with outdoor cafes and wooden benches that connects the eastern ferry terminal directly with the preserved western tower.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "这两幅地图对比了海文港 2004 年的海岸平面图与其历经二十年稳步再开发后的当前布局。总体而言，昔日的渔港已被重新开发为配备现代游客休闲设施的无障碍休闲区，而历史悠久的西侧塔楼则保留原貌未变。在东北角，三座旧鱼类加工厂被拆除，为住宅公寓和绿色公共公园腾出了空间。与此同时，原先紧邻中央码头的露天市场已向南迁至环路附近，从而腾出空间修建了一处小型游船港湾。沿着南岸，旧砖砌仓库已被改造成服务本地访客与海滨游客的艺术博物馆。在附近，沿海公路已改建为林荫步行道，两旁设有露天咖啡馆与木质长椅，直接将东侧轮渡码头与保留下来的西侧塔楼相连。",
            "comprehensionCheck": {
                "question": "根据上面这篇海文港改造平面图范文，原先位于南岸的旧砖砌仓库被改造成了哪一类文化设施？",
                "options": [
                    "艺术博物馆",
                    "社区图书馆",
                    "室内音乐厅",
                ],
                "correctIndex": 0,
                "explanation": "原文第五句明确写道：“Along the southern coast, the old brick warehouse has been repurposed into an art museum for local visitors and coastal tourists.”，即被改造成了艺术博物馆。",
            },
            "source": self_src("L5.4_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "东北角的旧工厂被拆除，以便为新的住宅公寓和休闲设施腾出空间。",
                "grammarHint": "合并主语与方位(The old factories in the north-eastern corner) + 被动谓语(were demolished) + 目的状语(to make way for...)。",
                "chunks": [
                    "the old factories in the north-eastern corner",
                    "were demolished",
                    "to make way for",
                    "new residential apartments",
                    "and leisure amenities",
                ],
                "distractorChunks": ["demolished themselves", "on north-east corner"],
                "fullSentence": "The old factories in the north-eastern corner were demolished to make way for new residential apartments and leisure amenities.",
                "source": self_src("L5.4_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "与此同时，紧邻港口的历史仓库已被改造成一座现代艺术博物馆。",
                "grammarHint": "过去至今对比用现在完成被动：Meanwhile, + 主语(the historic warehouse adjacent to the harbour) + has been repurposed into...。",
                "chunks": [
                    "meanwhile,",
                    "the historic warehouse adjacent to the harbour",
                    "has been repurposed",
                    "into a modern",
                    "art museum",
                ],
                "distractorChunks": ["adjacent with", "has repurposed"],
                "fullSentence": "Meanwhile, the historic warehouse adjacent to the harbour has been repurposed into a modern art museum.",
                "source": self_src("L5.4_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "中央车站计划于明年重新开发，而公共图书馆将保留原貌。",
                "grammarHint": "未来规划图用 is scheduled to be redeveloped + 时间状语, 再接 while 对比从句；注意 remain 为系动词不可用被动，故排除 will be remained intact。",
                "chunks": [
                    "the central station",
                    "is scheduled",
                    "to be redeveloped next year,",
                    "while the public library",
                    "will remain intact",
                ],
                "distractorChunks": ["was redeveloped tomorrow", "will be remained intact"],
                "fullSentence": "The central station is scheduled to be redeveloped next year, while the public library will remain intact.",
                "source": self_src("L5.4_d2"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应本句主语中心名词、核心谓语动词与宾语中心名词。",
                "tokens": ["In", "the", "north,", "the", "harbour", "now", "features", "modern", "leisure", "amenities."],
                "targetIndices": [4, 6, 9],
                "explanation": "跳过方位状语 In the north, 后，主语中心名词是 harbour，核心谓语动词是 features（呈现/配备），宾语中心名词是 amenities（modern leisure 为修饰词）。",
                "source": self_src("L5.4_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "knocked down completely", "paraphrase": "demolished", "zh": "（建筑物）被拆除推倒", "ruleType": "学术升级"},
                    {"stem": "converted for a new function", "paraphrase": "repurposed", "zh": "被改造为新用途", "ruleType": "近义替换"},
                    {"stem": "located right next to", "paraphrase": "adjacent to", "zh": "紧邻…，毗邻…", "ruleType": "学术升级"},
                    {"stem": "underwent no changes", "paraphrase": "remained intact", "zh": "保留原貌未变", "ruleType": "释义改写"},
                ],
                "source": self_src("L5.4_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 1 区域改造变迁被动句群与方位衔接产出",
                "taskType": "task1_detail",
                "prompt": "根据下方滨河区（riverside area）2005 年至今日（Present）的四区平面图变化要点，撰写一段主体细节段：\n1) 西北角：两座煤仓（coal warehouses）被彻底拆除，新建住宅公寓（residential flats）；\n2) 紧邻东桥：旧木材厂（timber mill）保留结构并改建为社区科学馆；\n3) 沿河岸：原货运道路（freight road）改为林荫步行道与咖啡馆；\n4) 西南角：历史砖砌钟楼保持原貌未变。",
                "mustUse": ["demolished", "repurposed"],
                "minWords": 45,
                "maxWords": 95,
                "modelParagraph": "In the north-western corner of the riverside area, two coal warehouses have been demolished to make way for residential flats. Meanwhile, the old timber mill adjacent to the eastern bridge has been repurposed into a community science museum. Along the riverfront, the former freight road has been converted into a pedestrian walkway with cafes, whereas the historic brick clock tower in the south-western corner has remained intact.",
                "checklist": [
                    "对比『2005 vs Present』全程使用现在完成被动语态（has/have been + 过去分词）",
                    "严格区分拆除重建（demolished）与保留改用途（repurposed），未添加图中未提及的细节",
                    "清晰标注四处方位坐标并点明保留原貌（has remained intact）的历史钟楼",
                ],
                "source": self_src("L5.4_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 地图题 方位词与被动语态", "to make way for 地图题造句", "雅思未来规划地图题 时态写法"],
    },
    # =========================================================================
    # L5.5 (order 45): Task 1 小作文（五）工序流程图：主被动语态与分词衔接链
    # =========================================================================
    {
        "lessonId": "L5.5",
        "stageId": "stage_5",
        "order": 45,
        "skillTag": "writing",
        "title": "Task 1 小作文（五）工序流程图：自然循环（主动）vs 工业制造（被动分词链）",
        "subtitle": "连数字都不用算的规整题型！Overall 交代「线性/闭环+总步数+起止点」，主体段靠「Once + 过去分词」稳冲 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇工业生产或自然生命循环流程图 20 分钟实操，至少运用 2 处 Once + 过去分词跨步衔接句",
        "source": self_src("L5.5"),
        "slides": [
            {
                "slideId": "L5.5_s1",
                "badge": "流程图 Overall 1/3",
                "headline": "流程图 Overall 万能三要素：线性还是闭环 + 总阶段数 + 起点到终点",
                "explanation": "碰到流程图时，先沿着箭头数清步骤并套入三要素模板：\n1. **定性质**：有头有尾的生产线叫 `a linear manufacturing process`；首尾相连的生态或回收环叫 `a cyclical process`；\n2. **报步数**：`comprising [六/七] main stages`（`comprise` 为及物动词，直接接宾语，**不加 of**）；\n3. **锁起止**：`beginning with raw clay extraction and ending with retail delivery.`",
                "visualExample": {
                    "sentence": "Overall, glass recycling is a cyclical process comprising six main stages, beginning with bottle collection and ending with retail delivery.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志"},
                        {"text": "glass recycling", "role": "subject", "label": "流程主题主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "a cyclical process", "role": "signal", "label": "定性闭环循环表语"},
                        {"text": "comprising six main stages,", "role": "modifier", "label": "分词点明总阶段数（不加 of）"},
                    ],
                    "zhTranslation": "总体而言，玻璃回收是一个包含六个主要阶段的闭环循环过程，始于废瓶收集，终于零售配送。",
                },
                "quickCheck": {
                    "question": "流程图展示废旧玻璃瓶六步循环流程：第 1 步按色分拣（bottle sorting）➔ 第 2 步清洗粉碎 ➔ 第 3 步高温熔炼 ➔ 第 4 步模具塑形 ➔ 第 5 步出厂质检 ➔ 第 6 步配送至超市（supermarket delivery）。结合本页三要素公式，哪一句 Overall 准确概括了该图的起止环节？",
                    "options": [
                        "Overall, glass recycling is a process comprising six main stages, starting with kerbside collection and ending with retail restocking.",
                        "Overall, glass recycling is a process comprising six main stages, starting with bottle sorting and ending with supermarket delivery.",
                        "Overall, glass recycling is a process comprising six main stages, starting with public drop-off and ending with factory packaging.",
                    ],
                    "correctIndex": 1,
                    "why": "题干明确列出六道工序，始于按色分拣（bottle sorting）、终于超市配送（supermarket delivery）；第二句准确概括了起止环节并规范使用 comprising（无 of）。",
                },
            },
            {
                "slideId": "L5.5_s2",
                "badge": "语态铁律 2/3",
                "headline": "工业制造用「一般现在时被动」，自然生命/水循环用「一般现在时主动」！",
                "explanation": "流程图一律用**一般现在时**（恒常规律），但主被动取决于是否有人工机械介入：\n- **人为工业/净水/回收图**：原材料是被机器加工的，以物料为主语用**一般现在时被动**（如石灰石被金属滚筒压碎：`Limestone is crushed by metal rollers and mixed with clay`）；\n- **自然水循环/生物生命周期图**：自然变化自发进行，用**一般现在时主动**（如海水蒸发 evaporate 并凝结成云：`Surface seawater evaporates under sunlight, and rising vapour cools and condenses into clouds`）。",
                "visualExample": {
                    "sentence": "Surface seawater evaporates under solar heat, and the rising vapour subsequently condenses at high altitudes to form dense rain clouds.",
                    "highlights": [
                        {"text": "Surface seawater", "role": "subject", "label": "自然循环主体主语"},
                        {"text": "evaporates", "role": "verb", "label": "一般现在时主动 1"},
                        {"text": "subsequently", "role": "signal", "label": "工序递进副词"},
                        {"text": "condenses", "role": "verb", "label": "一般现在时主动 2"},
                        {"text": "to form dense rain clouds", "role": "modifier", "label": "结果状语"},
                    ],
                    "zhTranslation": "表层海水在太阳热量下蒸发，随后上升的水蒸气在高空凝结形成浓密的雨云。",
                },
                "quickCheck": {
                    "question": "结合本页「自然水循环/生物生命周期图：自然变化自发进行，用一般现在时主动」规则判断：若流程图展示太阳照射下海水蒸发升空成云的自然阶段，应选用哪一句？",
                    "options": [
                        "Surface seawater evaporates under sunlight and rises into cooler air to form rain clouds.",
                        "Raw clay is pressed inside steel moulds and baked inside a hot kiln for several hours.",
                        "Heavy mountain snow melts during warmer months and flows down rocky slopes into lowland rivers.",
                    ],
                    "correctIndex": 0,
                    "why": "海水蒸发成云属于自然水循环自发过程，须用一般现在时主动语态（evaporates / rises）；第二句为制砖工业被动工序，第三句描写的是高山积雪融化而非海水蒸发成云。",
                },
            },
            {
                "slideId": "L5.5_s3",
                "badge": "分词衔接链 3/3",
                "headline": "拒绝连写八个 Then！用「Once + 过去分词」与「prior to being」优雅跨步",
                "explanation": "避免句句都是干瘪的 `First... Then... Next...`，掌握两个跨步衔接结构：\n1. **承上启下被动分词壳**：**`Once extracted from the quarry,`** `raw clay is crushed...`（省略了 `raw clay is`，因此**主句主语必须是分词动作的承受者**；若写成 ❌ `Once extracted, machines crush raw clay` 则机器变成“被开采”，造成悬垂分词错误）；\n2. **下一步之前被动动名词**：`...prior to being mixed with water`（`prior to` 为介词短语，后接 `being + 过去分词` 表“在被……之前”，故全句先后顺序为：`Once + 步骤1 ➔ 主句 + 步骤2 ➔ prior to being + 步骤3`）。",
                "visualExample": {
                    "sentence": "Once extracted from the quarry, raw clay is crushed on a metal grid prior to being mixed with water.",
                    "highlights": [
                        {"text": "Once extracted from the quarry,", "role": "modifier", "label": "步骤 1（Once + 过去分词）"},
                        {"text": "raw clay", "role": "subject", "label": "与分词承受者一致的主语"},
                        {"text": "is crushed", "role": "verb", "label": "步骤 2（一般现在时被动）"},
                        {"text": "on a metal grid", "role": "modifier", "label": "加工设备状语"},
                        {"text": "prior to being mixed with water", "role": "modifier", "label": "步骤 3（被动动名词预告下一步）"},
                    ],
                    "zhTranslation": "原生黏土一旦从采石场开采出来，便在金属格栅上被粉碎，随后再与水混合。",
                },
                "quickCheck": {
                    "question": "某玻璃面板质检流程依次为：第 1 步测量厚度（measured for thickness）➔ 第 2 步耐热冲击测试（tested for heat resistance）➔ 第 3 步检查热冲击后是否出现表面裂纹（checked for surface cracks）。结合本页「Once 步骤1 + 主句步骤2 + prior to being 步骤3」顺序法则，哪一句完全吻合？",
                    "options": [
                        "Once checked for surface cracks, the glass panels are measured for thickness prior to being tested for heat resistance.",
                        "Once tested for heat resistance, the glass panels are checked for surface cracks prior to being measured for thickness.",
                        "Once measured for thickness, the glass panels are tested for heat resistance prior to being checked for surface cracks.",
                    ],
                    "correctIndex": 2,
                    "why": "Once 引出第 1 步（measured for thickness），主句被动给出第 2 步（are tested for heat resistance），prior to being 预告第 3 步（checked for surface cracks），只有第三句顺序完全吻合。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "cyclical",
                "syllables": ["cy", "cli", "cal"],
                "morphemeTip": "cycl(圆环) + ical(形容词后缀) ➔ 周而复始循环的（对比 linear 线性的，流程图 Overall 定性必用）",
                "phonetic": "/ˈsɪklɪkl/",
                "pos": "adj.",
                "zh": "循环的，周期性的（搭 a cyclical process）",
            },
            {
                "word": "comprise",
                "syllables": ["com", "prise"],
                "morphemeTip": "2 音节及物动词，主重音在第 2 音节；意为包含、由……组成（直接接阶段宾语，切忌写 comprise of）",
                "phonetic": "/kəmˈpraɪz/",
                "pos": "v.",
                "zh": "包含，由…构成（等于 consist of）",
            },
            {
                "word": "extract",
                "syllables": ["ex", "tract"],
                "morphemeTip": "ex(向外) + tract(拉拽) ➔ 从地下开采、从原料中提取（工业流程图起始步骤高频词）",
                "phonetic": "/ɪkˈstrækt/",
                "pos": "v.",
                "zh": "开采，提取，榨取",
            },
            {
                "word": "purify",
                "syllables": ["pu", "ri", "fy"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为净化、提纯（水处理与食品过滤工序核心词）",
                "phonetic": "/ˈpjʊərɪfaɪ/",
                "pos": "v.",
                "zh": "净化，提纯",
            },
            {
                "word": "condense",
                "syllables": ["con", "dense"],
                "morphemeTip": "con(聚拢) + dense(密集) ➔ 气体遇冷凝结成液滴；浓缩（水循环与蒸馏工序高频词）",
                "phonetic": "/kənˈdens/",
                "pos": "v.",
                "zh": "（气体）凝结，冷凝；浓缩",
            },
            {
                "word": "subsequently",
                "syllables": ["sub", "se", "quent", "ly"],
                "morphemeTip": "sub(紧随其后) + sequ(跟随) + ent + ly ➔ 随后，紧接着（替换单调的 and then / next）",
                "phonetic": "/ˈsʌbsɪkwəntli/",
                "pos": "adv.",
                "zh": "随后，紧接着（工序衔接高分副词）",
            },
            {
                "word": "distribute",
                "syllables": ["dis", "trib", "ute"],
                "morphemeTip": "3 音节及物动词，主重音在第 2 音节；意为分发、配送至用户或零售商（工业流程图收尾高频词）",
                "phonetic": "/dɪˈstrɪbjuːt/",
                "pos": "v.",
                "zh": "分发，配送，分销",
            },
        ],
        "microReading": {
            "title": "太阳能海水淡化与净水闭环供应流程图（Solar Seawater Purification & Supply Process）",
            "segments": [
                {"text": "The diagram outlines how clean drinking water is produced from coastal seawater inside a solar treatment station.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the station operates a continuous", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cyclical", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "cyclical"},
                {"text": "system", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comprising", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "comprise"},
                {"text": "six main stages, beginning with seawater collection and ending with household delivery and salt reuse.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "At the first stage,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ocean water", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is pumped", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "through fine sand screens to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extract", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "extract"},
                {"text": "solid waste prior to being warmed inside a dark glass solar tank.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Once heated by strong sunlight, the warm liquid evaporates naturally, leaving heavy mineral salt behind at the bottom of the tank for separate collection.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Subsequently,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "subsequently"},
                {"text": "the rising steam moves across cool metal coils, where it cools rapidly and", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "condenses", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "condense"},
                {"text": "into pure liquid water drops.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Finally,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mineral filters", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purify", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "purify"},
                {"text": "the collected water", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for safe drinking,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and clean water is", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "distributed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "distribute"},
                {"text": "through underground pipes to coastal homes as fresh seawater enters to restart the cycle.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "该流程图概述了太阳能水处理站如何利用沿海海水生产清洁饮用水。总体而言，该水站运行着一套包含六个主要阶段的连续循环系统，始于海水采集，终于家庭供水与盐分再利用。在第一阶段，海水经由细砂滤网泵送以去除固体杂质，随后被送入深色玻璃太阳能水箱加热。在强烈阳光加热后，温热的海水自然蒸发，将厚重的矿物盐留存在水箱底部以便单独收集。随后，上升的水蒸气经过低温金属盘管，在此迅速降温并凝结成纯净的液态水滴。最后，矿物质滤芯对收集到的水进行净化以确保饮用安全，洁净饮用水通过地下管网输送至沿海家庭，同时新一轮海水进入水箱重新开启循环。",
            "comprehensionCheck": {
                "question": "根据上面这篇太阳能海水淡化流程图范文，在第一道过滤工序中，抽入的海水先经过哪一个装置以滤除固体杂质？",
                "options": [
                    "低温金属盘管",
                    "细砂过滤滤网",
                    "矿物净化滤芯",
                ],
                "correctIndex": 1,
                "explanation": "原文第三句明确写道：“At the first stage, ocean water is pumped through fine sand screens to extract solid waste prior to being warmed inside a dark glass solar tank.”，即细砂过滤滤网。",
            },
            "source": self_src("L5.5_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，该图展示了一个包含七个主要阶段的线性制造流程，始于黏土开采。",
                "grammarHint": "comprise 为及物动词直接接宾语（绝不加 of，排除 comprising of）；流程总体描述用一般现在时分词 beginning with，不用过去式 began。",
                "chunks": [
                    "overall,",
                    "the diagram illustrates",
                    "a linear manufacturing process",
                    "comprising seven main stages,",
                    "beginning with raw clay extraction",
                ],
                "distractorChunks": ["comprising of seven", "began with clay"],
                "fullSentence": "Overall, the diagram illustrates a linear manufacturing process comprising seven main stages, beginning with raw clay extraction.",
                "source": self_src("L5.5_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "回收塑料一旦按颜色分拣并粉碎成碎片，就会被彻底清洗以提纯原料。",
                "grammarHint": "塑料是“被分拣”而非主动分拣，须用过去分词 sorted（排除 once sorting）；主句工业加工用一般现在时被动 is thoroughly washed（排除主动 washes）。",
                "chunks": [
                    "once sorted by colour",
                    "and crushed into pieces,",
                    "the recycled plastic",
                    "is thoroughly washed",
                    "to purify the raw material",
                ],
                "distractorChunks": ["once sorting", "washes thoroughly"],
                "fullSentence": "Once sorted by colour and crushed into pieces, the recycled plastic is thoroughly washed to purify the raw material.",
                "source": self_src("L5.5_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "随后，成品瓶子会被贴上标签并封装进货箱，这些货箱接着会被配送至当地超市。",
                "grammarHint": "主语 the finished bottles 配一般现在时被动 are subsequently labelled（subsequently 锁在助动词与过去分词之间），接 and sealed in crates, 再由非限制性定语从句 which are then distributed to local supermarkets 衔接下一步（均为被动，排除主动进行 are distributing）。",
                "chunks": [
                    "the finished bottles",
                    "are subsequently labelled",
                    "and sealed in crates,",
                    "which are then distributed",
                    "to local supermarkets",
                ],
                "distractorChunks": ["are distributing", "which then distributing"],
                "fullSentence": "The finished bottles are subsequently labelled and sealed in crates, which are then distributed to local supermarkets.",
                "source": self_src("L5.5_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "自然水循环（主动）与饮用水处理（被动）顺序链",
                "zhChain": ["上升的水蒸气遇冷并凝结成细小雨滴", "汇入水库的雨水经过彻底净化", "最终洁净水被配送至城市千家万户"],
                "sentenceTemplate": "After rising water vapour cools and [0] into rain droplets, collected reservoir water is purified and [1] to urban households.",
                "wordBank": ["condenses", "distributed", "evaporates", "extracted"],
                "expectedSlots": ["condenses", "distributed"],
                "fullModelSentence": "After rising water vapour cools and condenses into rain droplets, collected reservoir water is purified and distributed to urban households.",
                "source": self_src("L5.5_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "consists of eight stages", "paraphrase": "comprises eight stages", "zh": "包含八个阶段", "ruleType": "近义替换"},
                    {"stem": "after that step", "paraphrase": "subsequently", "zh": "随后，紧接着", "ruleType": "学术升级"},
                    {"stem": "before it is packed", "paraphrase": "prior to being packaged", "zh": "在被包装之前", "ruleType": "词性转换"},
                    {"stem": "sent out to shops", "paraphrase": "distributed to local retailers", "zh": "配送分发至当地零售商", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.5_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 1 工业回收流程图 Overall + 分词跨步衔接段产出",
                "taskType": "task1_detail",
                "prompt": "根据下方废旧玻璃瓶六步闭环回收流程图（furnace 熔炉、moulds 模具、molten glass 熔融玻璃），写出 1 句包含流程性质与总步数的 Overall 句，以及 3 句忠实覆盖全部六道工序的被动与分词衔接段。",
                "chartSpec": {
                    "chartType": "process",
                    "title": "Six-Stage Closed-Loop Glass Bottle Recycling Process",
                    "xLabels": [],
                    "series": [],
                    "steps": [
                        "Collection points gather used glass bottles",
                        "High-pressure water jets wash and purify the glass",
                        "Crushing machine grinds glass into small pieces",
                        "Furnace melts crushed glass with sand at 1,500°C",
                        "Automated moulds shape molten glass into new bottles",
                        "Quality checks followed by delivery to supermarkets",
                    ],
                },
                "mustUse": ["comprising", "subsequently"],
                "minWords": 45,
                "maxWords": 100,
                "modelParagraph": "Overall, glass bottle recycling is a cyclical process comprising six main stages, beginning with bottle collection and ending with supermarket delivery. Initially, used bottles are gathered at collection points and washed with high-pressure water jets to purify the glass. Once crushed into small pieces by a machine, the glass is mixed with sand and melted at 1,500°C inside a furnace. Subsequently, molten glass is shaped in automated moulds into new bottles, which pass quality checks prior to being distributed to supermarkets.",
                "checklist": [
                    "comprise 直接接宾语（未误写 comprises of），并准确概括六步闭环性质与起止点",
                    "完整忠实覆盖了图中全部六道工序（含 1,500°C、细沙混合、塑形为新瓶与质检配送），主语指代清晰无错位",
                    "工业加工稳用一般现在时被动语态，并运用 Once + 过去分词 与 prior to being 实现流畅衔接",
                ],
                "source": self_src("L5.5_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 流程图 衔接词模板", "Once + 过去分词 流程图造句", "流程图 工业被动 vs 自然循环主动"],
    },
    # =========================================================================
    # L5.6 (order 46): Task 2 大作文（一）审题防跑题：绝对词、隐含比较与限定范围
    # =========================================================================
    {
        "lessonId": "L5.6",
        "stageId": "stage_5",
        "order": 46,
        "skillTag": "writing",
        "title": "Task 2 大作文（一）考官四维评分红线与审题防跑题：看穿绝对词、隐含比较与限定词",
        "subtitle": "词句再华丽一旦跑题也会被压分！90 秒揪出题干里的 the best/only way、rather than 与 mandate 三大审题陷阱",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "完成 6 道雅思高频跑题大作文题干 3 分钟审题列提纲训练，并掌握公共财政与城市基建核心词伙",
        "source": self_src("L5.6"),
        "slides": [
            {
                "slideId": "L5.6_s1",
                "badge": "致命陷阱 1/3",
                "headline": "绝对词陷阱（the best / the only way）：只顺着夸它有用 = 漏掉核心比较！",
                "explanation": "雅思写作大作文常埋绝对词地雷：*Increasing the price of petrol is **the best way** to solve traffic problems.*\n- ❌ **跑题陷阱**：全篇只写“涨油价能减少开车”（完全没回应最高级 **best**！不与其他方案对比，无法论证“最佳”）；\n- ✅ **破题公式**：承认涨油价短期有一定抑制作用，但单靠加税治标不治本（`superficial`），扩建平价轨道交通与改善城市规划才是更可行、更综合（`viable and holistic`）的治本之策。",
                "visualExample": {
                    "sentence": "Raising fuel taxes offers only a superficial fix, whereas expanding affordable rail networks provides a far more viable solution.",
                    "highlights": [
                        {"text": "Raising fuel taxes", "role": "subject", "label": "题干单一手段主语"},
                        {"text": "offers", "role": "verb", "label": "核心动词"},
                        {"text": "only a superficial fix,", "role": "object", "label": "定性单一手段的局限"},
                        {"text": "whereas", "role": "signal", "label": "引入更优替代方案对比"},
                        {"text": "a far more viable solution", "role": "object", "label": "横向比较破除 best 陷阱"},
                    ],
                    "zhTranslation": "提高燃油税仅能提供治标不治本的权宜之计，而扩建平价轨道交通网络才提供了远为可行的解决方案。",
                },
                "quickCheck": {
                    "question": "针对绝对词题干 'Raising city-centre parking fees is the only way to ease urban parking shortages.'，结合本页「绝对词陷阱：只顺着夸它有用 = 漏掉核心比较」红线判断，下面哪一句犯了『只夸单一收费措施有效、未横向比较其他方案』的跑题失分错？",
                    "options": [
                        "While higher parking fees discourage long-stay parking, easing urban shortages also requires outer transit hubs and reliable rail links.",
                        "Installing automated speed cameras along busy avenues protects local pedestrians and lowers serious daytime collisions near urban schools.",
                        "Raising city-centre parking fees lowers daily car entries and encourages drivers to avoid solo trips into central shopping streets.",
                    ],
                    "correctIndex": 2,
                    "why": "面对 the only way 绝对词，只顺着夸提高停车费能减少车流（第三句）而完全不与其他替代方案作比较，会漏掉核心比较而扣 TR 分；第一句才是打破绝对词陷阱的规范写法，第二句则偏离停车主题。",
                },
            },
            {
                "slideId": "L5.6_s2",
                "badge": "隐含比较 2/3",
                "headline": "看到 A rather than B（选 A 而非 B）必须双边同框，漏写 B 直接扣 TR 分！",
                "explanation": "当题干出现 **`A rather than B`** 或 **`instead of B`**（如 *Museums should be funded by government taxes rather than admission fees*）：\n- 考官 **TR（Task Response 任务回应度）** 评分红线：若只夸 A（税收资助）好，全文只字未提 B（门票收费）的局限或短板（`shortcomings`），就会被判只回应了一半题目（partial response）；\n- 标准解法：双边同框对比 B 的局限性与 A 的普惠价值，论证 A 的综合收益远超 B（`exceed`）。",
                "visualExample": {
                    "sentence": "Relying on admission fees excludes low-income families, whereas public tax funding ensures fair cultural access for all citizens.",
                    "highlights": [
                        {"text": "Relying on admission fees", "role": "subject", "label": "正面回应比较项 B（收门票）"},
                        {"text": "excludes", "role": "verb", "label": "核心动词"},
                        {"text": "low-income families,", "role": "object", "label": "指出 B 的核心局限"},
                        {"text": "whereas", "role": "signal", "label": "显式横向对比信号"},
                        {"text": "public tax funding", "role": "subject", "label": "回应比较项 A（税收资助）"},
                    ],
                    "zhTranslation": "依赖门票收费会将低收入家庭拒之门外，而公共税收资助则能确保所有公民公平享有文化资源。",
                },
                "quickCheck": {
                    "question": "针对隐含比较题干 'Schools should invest more in sports fields rather than computer rooms.'，结合本页「看到 A rather than B 必须双边同框，漏写 B 直接扣 TR 分」红线判断，下面哪一句犯了『只写运动场（A）、完全漏写电脑室（B）比较』的失分错？",
                    "options": [
                        "Comparing outdoor sports fields with modern computer rooms shows how balanced school budgets build both physical fitness and digital skills.",
                        "Investing school funds in outdoor sports fields builds physical stamina and teaches teenagers teamwork through weekly class matches.",
                        "Encouraging local businesses to sponsor weekend youth athletics expands community recreation without placing extra strain on municipal taxes.",
                    ],
                    "correctIndex": 1,
                    "why": "看到 A rather than B 必须将 A（sports fields）与 B（computer rooms）双边同框比较；第二句只单边赞美投资运动场的好处，完全漏写了与电脑室的对比，会直接扣 TR 分；第一句完成了规范双边比较，第三句偏离学校预算主体。",
                },
            },
            {
                "slideId": "L5.6_s3",
                "badge": "范围锁定 3/3",
                "headline": "动笔前 30 秒画圈法：锁死「目标人群 + 细分场景 + 强制程度 mandate」",
                "explanation": "跑题常常死在一个小限定词上！动笔前圈出三类窄化词：\n1. **目标人群**：`high-school teenagers`（别泛写成所有年龄段）；\n2. **细分场景**：`unpaid community work`（别泛谈有薪兼职或企业实习）；\n3. **动作强度**：`schools should **mandate** unpaid service`（争论焦点是**该不该强制 mandate**，只夸志愿服务有益却不回应“强制”依然偏题）。",
                "visualExample": {
                    "sentence": "While volunteering builds civic empathy, high schools should not mandate unpaid community service for every teenager.",
                    "highlights": [
                        {"text": "While", "role": "signal", "label": "让步连词（承认志愿价值）"},
                        {"text": "high schools", "role": "subject", "label": "施策主体"},
                        {"text": "should not mandate", "role": "verb", "label": "精准回应“是否强制”"},
                        {"text": "unpaid community service", "role": "object", "label": "核心议题对象"},
                        {"text": "for every teenager", "role": "modifier", "label": "锁定青少年人群范围"},
                    ],
                    "zhTranslation": "虽然志愿服务能培养公民同理心，但高中不应强制要求每位青少年参加无偿社区服务。",
                },
                "quickCheck": {
                    "question": "针对范围限定题干 'High schools should mandate unpaid weekend gardening for teenage pupils.'，结合本页「圈出三类窄化词：目标人群、细分场景、动作强度（mandate 强制）」法则判断，下面哪一句悄悄把『强制要求』偷换成了『自愿选修』，从而偏离了动作强度限定？",
                    "options": [
                        "Offering optional after-school gardening clubs allows curious teenagers to explore plant science at their own relaxed weekend pace.",
                        "Forcing teenage pupils into unpaid weekend gardening may turn voluntary care for green spaces into a tiring school duty each month.",
                        "Encouraging adult office workers to join weekend community gardening builds local friendships and eases weekday workplace pressure.",
                    ],
                    "correctIndex": 0,
                    "why": "题干中的 mandate 明确限定为『强制要求』，第一句悄悄改成 optional（自愿选修），直接偏离动作强度限定；第二句精准扣住了青少年、无偿周末园艺与强制要求三项限定，第三句则偏离了目标人群限定（改为成年上班族）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "exceed",
                "syllables": ["ex", "ceed"],
                "morphemeTip": "ex(超出) + ceed(走) ➔ 在数量、价值或长远益处上超过、大于（常搭 long-term gains exceed early costs）",
                "phonetic": "/ɪkˈsiːd/",
                "pos": "v.",
                "zh": "超过，胜过（价值、收益或标准）",
            },
            {
                "word": "exclusive",
                "syllables": ["ex", "clu", "sive"],
                "morphemeTip": "ex(向外) + clus(关闭) + ive ➔ 排除其他选项的 ➔ 唯一的、单一排他的（常搭 an exclusive focus on / rely exclusively on）",
                "phonetic": "/ɪkˈskluːsɪv/",
                "pos": "adj.",
                "zh": "单一的，排他的（搭 an exclusive focus on...）",
            },
            {
                "word": "viable",
                "syllables": ["vi", "a", "ble"],
                "morphemeTip": "3 音节形容词，主重音在首音节；意为切实可行的、行得通的（替换 workable，常搭 a viable alternative）",
                "phonetic": "/ˈvaɪəbl/",
                "pos": "adj.",
                "zh": "切实可行的（常搭 a viable alternative）",
            },
            {
                "word": "superficial",
                "syllables": ["su", "per", "fi", "cial"],
                "morphemeTip": "4 音节形容词，主重音在第 3 音节；意为流于表面的、治标不治本的（常搭 a superficial fix）",
                "phonetic": "/ˌsuːpəˈfɪʃl/",
                "pos": "adj.",
                "zh": "表面的，治标不治本的",
            },
            {
                "word": "holistic",
                "syllables": ["ho", "lis", "tic"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节；源自希腊语 holos（整体），意为全面系统的（搭 a holistic strategy）",
                "phonetic": "/həˈlɪstɪk/",
                "pos": "adj.",
                "zh": "全面的，综合系统的（搭 a holistic strategy）",
            },
            {
                "word": "mandate",
                "syllables": ["man", "date"],
                "morphemeTip": "2 音节动词，英音主重音在首音节 /ˈmændeɪt/；意为官方明令强制要求（直接接名词或 that 从句，如 mandate unpaid service）",
                "phonetic": "/ˈmændeɪt/",
                "pos": "v.",
                "zh": "强制要求，明令规定",
            },
            {
                "word": "shortcoming",
                "syllables": ["short", "com", "ing"],
                "morphemeTip": "3 音节名词，主重音在首音节；意为缺点、短板或局限性（常用复数 shortcomings 替换 bad points）",
                "phonetic": "/ˈʃɔːtkʌmɪŋ/",
                "pos": "n.",
                "zh": "缺点，短板，局限性",
            },
        ],
        "microReading": {
            "title": "破除『涨油价治堵最佳』绝对词与范围锁定示范（Beyond Steep Fuel Taxes Alone）",
            "segments": [
                {"text": "City planners often debate whether raising petrol taxes is the single best way to cut urban road traffic rather than expanding public transport.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "higher fuel prices", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can reduce", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unnecessary weekend car journeys for a short time,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exclusive", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "exclusive"},
                {"text": "focus on fuel taxes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "delivers", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "superficial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "superficial"},
                {"text": "fix", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in large cities.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Where outer suburbs lack", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "viable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "viable"},
                {"text": "train or express bus routes,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "laws that", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mandate", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "mandate"},
                {"text": "heavy fuel charges", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "simply hurt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shift workers who have zero realistic alternatives to driving.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "holistic", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "holistic"},
                {"text": "transport plan", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "combining rail extensions, station car parks, and safe cycle paths", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "avoids these", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shortcomings,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "shortcoming"},
                {"text": "because its cleaner-air and travel-time gains clearly", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exceed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "exceed"},
                {"text": "the initial building costs.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In practice, cities such as Vienna and Tokyo show that dependable, affordable rail networks attract drivers voluntarily rather than punishing ordinary working families.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "城市规划者经常争论：提高汽油税而非扩建公共交通，是否是减少城市道路交通拥堵的唯一最佳方式。尽管更高的燃油价格能在短期内减少非必要的周末驾车出行，但在大城市只单一聚焦燃油税仅能提供治标不治本的权宜之计。在远郊缺乏切实可行的火车或快速公交线路的地方，强制征收重额燃油费的法律只会伤害除开车外别无现实替代方案的轮班劳动者。因此，将铁路延伸线、车站停车场与安全自行车道相结合的综合交通方案避免了上述短板，因为其带来的更洁净空气与通勤省时收益明显超过了初期建设成本。在实践中，维也纳和东京等城市表明，可靠且价格合理的铁路网能够吸引驾车者自愿换乘，而不是惩罚普通工薪家庭。",
            "comprehensionCheck": {
                "question": "根据上面这篇破除绝对词陷阱的示范文，文中举了哪两座城市作为「可靠平价铁路网能够吸引驾车者自愿换乘」的实证案例？",
                "options": [
                    "伦敦与巴黎",
                    "柏林与苏黎世",
                    "维也纳与东京",
                ],
                "correctIndex": 2,
                "explanation": "原文末句明确写道：“In practice, cities such as Vienna and Tokyo show that dependable, affordable rail networks attract drivers voluntarily rather than punishing ordinary working families.”，即维也纳与东京。",
            },
            "source": self_src("L5.6_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "提高燃油税仅能提供治标不治本的权宜之计，而扩建平价铁路网络才提供了更可行的解决方案。",
                "grammarHint": "动名词主语(Raising fuel taxes) + offers only a superficial fix, + whereas 对比从句(expanding affordable rail networks provides a more viable solution)。",
                "chunks": [
                    "raising fuel taxes",
                    "offers only a superficial fix,",
                    "whereas expanding",
                    "affordable rail networks",
                    "provides a more viable solution",
                ],
                "distractorChunks": ["offer superficial", "viably solutions"],
                "fullSentence": "Raising fuel taxes offers only a superficial fix, whereas expanding affordable rail networks provides a more viable solution.",
                "source": self_src("L5.6_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "（双边比较 A rather than B）通过公共税收而非门票收费来资助博物馆，能确保低收入家庭享有公平的文化获取机会。",
                "grammarHint": "对应第 2 张板书「A rather than B 双边同框比较」：动名词单数主语 Funding... 搭配单数谓语 ensures（排除复数 ensure），比较短语固定写作 rather than（排除 rather of）。",
                "chunks": [
                    "funding public museums",
                    "through general taxes",
                    "rather than admission fees",
                    "ensures fair cultural access",
                    "for low-income families",
                ],
                "distractorChunks": ["ensure fair access", "rather of admission fees"],
                "fullSentence": "Funding public museums through general taxes rather than admission fees ensures fair cultural access for low-income families.",
                "source": self_src("L5.6_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "（范围锁定：高中生 + 无偿劳动 + 强制）虽然志愿服务能培养社会同理心，但高中不应强制要求每位青少年参加无偿工作。",
                "grammarHint": "对应第 3 张板书「人群、场景与强制程度 mandate 三重范围锁定」：While 引导让步后不能再加 but，情态动词 should not 后须接动词原形 mandate（排除形容词 mandatory）。",
                "chunks": [
                    "while volunteering",
                    "builds social empathy,",
                    "high schools",
                    "should not mandate",
                    "unpaid work for every teenager",
                ],
                "distractorChunks": ["should not mandatory", "but high schools"],
                "fullSentence": "While volunteering builds social empathy, high schools should not mandate unpaid work for every teenager.",
                "source": self_src("L5.6_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "审题双边比较（A rather than B）与单一惩罚局限因果链",
                "zhChain": ["在远郊缺乏切实可行的公共交通线路时", "单独加税本身存在明显的政策短板", "因此城市应投资综合轨道网络而非单纯加收路费，因为清洁空气收益超过初期成本"],
                "sentenceTemplate": "Where outer suburbs lack [0] public transport, fuel taxes alone have clear [1], so cities should fund holistic rail networks rather than higher tolls, because cleaner-air gains exceed initial costs.",
                "wordBank": ["viable", "shortcomings", "superficial", "mandates"],
                "expectedSlots": ["viable", "shortcomings"],
                "fullModelSentence": "Where outer suburbs lack viable public transport, fuel taxes alone have clear shortcomings, so cities should fund holistic rail networks rather than higher tolls, because cleaner-air gains exceed initial costs.",
                "source": self_src("L5.6_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "only treats surface symptoms", "paraphrase": "offers only a superficial fix", "zh": "仅提供治标不治本的权宜之计", "ruleType": "学术升级"},
                    {"stem": "choose public taxes instead of ticket fees", "paraphrase": "use taxes rather than admission fees", "zh": "通过税收而非门票（双边比较）", "ruleType": "近义替换"},
                    {"stem": "comprehensive and all-round", "paraphrase": "holistic", "zh": "全面综合系统的", "ruleType": "学术升级"},
                    {"stem": "officially require unpaid service", "paraphrase": "mandate unpaid service", "zh": "强制规定无偿服务（锁定动作强度）", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.6_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 审题三法则综合开头段（锁定范围 + 破除绝对词 + 引入比较）",
                "taskType": "task2_intro",
                "prompt": "综合运用本课三项审题法则撰写开头段（2–3 句，50–75 词）：圈出「强制重罚乱扔垃圾（imposing heavy fines for littering）」范围限定，破除「the only effective way」绝对词陷阱，并引入配套垃圾桶与校园教育作为替代比较方案。原题：Some people claim that imposing heavy fines for littering（乱扔垃圾）is the only effective way to keep cities clean. To what extent do you agree or disagree?",
                "mustUse": ["superficial", "holistic"],
                "minWords": 45,
                "maxWords": 85,
                "modelParagraph": "City councils face growing pressure to reduce street litter, leading some observers to argue that heavy fines are the only effective solution for dirty streets. While strict penalties discourage careless littering temporarily, punishment alone offers only a superficial fix where public bins and regular waste collection remain limited. Therefore, I believe cities need a holistic strategy combining clear fines with accessible bins and school education.",
                "checklist": [
                    "精准锁定题干场景与强制惩罚范围（street litter / heavy fines），未泛谈其他环保话题",
                    "正面破除绝对词『the only effective way』，并用替代方案（public bins / school education）构成横向比较",
                    "开头段篇幅精炼在 50–75 词内，末句亮出综合施策的清晰主立场",
                ],
                "source": self_src("L5.6_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 审题 绝对词陷阱", "rather than 隐含比较审题", "雅思写作 Task 2 防跑题"],
    },
    # =========================================================================
    # L5.7 (order 47): Task 2 大作文（二）四步因果推导链与高分推进动词
    # =========================================================================
    {
        "lessonId": "L5.7",
        "stageId": "stage_5",
        "order": 47,
        "skillTag": "writing",
        "title": "Task 2 大作文（二）告别假大空模板 —— 四步因果推导链与高分推进动词",
        "subtitle": "从「核心论点 ➔ 运作机制(为什么) ➔ 具体结果 ➔ 1 句常识微例」环环咬合，彻底戒掉喊口号与编假数据",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "针对环境能源与城市交通母题独立写出 2 个约 85 词的四步因果推导主体段，零假统计数据、零空洞口号",
        "source": self_src("L5.7"),
        "slides": [
            {
                "slideId": "L5.7_s1",
                "badge": "高分核心 1/3",
                "headline": "为什么你的主体段写到 40 词就卡壳？因为你跳过了中间的「运作机制」！",
                "explanation": "低分作文最常见的短板是**跳跃式喊口号**：\n- ❌ *Subsidising public transport is good and protects the environment.*（中间因果全靠考官脑补！）\n- ✅ **补齐中间行为机制**：补贴票价 ➔ **降低工薪族日常通勤开支，激励私家车主改乘铁路（运作机制）** ➔ **从而缓解早晚高峰拥堵与尾气排放（具体结果）**！",
                "visualExample": {
                    "sentence": "Subsidising rail fares incentivises private motorists to switch to trains, thereby alleviating urban traffic congestion.",
                    "highlights": [
                        {"text": "Subsidising rail fares", "role": "subject", "label": "起点措施（动名词主语）"},
                        {"text": "incentivises", "role": "verb", "label": "机制推进动词（激励）"},
                        {"text": "private motorists", "role": "object", "label": "行为改变对象"},
                        {"text": "thereby", "role": "signal", "label": "导出结果连接副词"},
                        {"text": "alleviating urban traffic congestion", "role": "modifier", "label": "最终具体成效"},
                    ],
                    "zhTranslation": "补贴铁路票价能够激励私家车主改乘火车，从而缓解城市交通拥堵。",
                },
                "quickCheck": {
                    "question": "下面三句话出自同一篇关于「远程办公」的主体段。哪一句承担的是「中间运作机制（Mechanism：解释措施如何改变行为与时间分配）」这一槽位？",
                    "options": [
                        "This is because cutting two hours of daily travel allows staff to get regular rest and begin tasks with sharper focus.",
                        "Flexible remote working arrangements can meaningfully boost the long-term productivity of modern office teams.",
                        "For instance, design studios that adopt two remote days each week often report fewer late-afternoon project errors across teams.",
                    ],
                    "correctIndex": 0,
                    "why": "第一句以 This is because 起手，清晰拆解了『省去通勤时间 ➔ 获得规律休息 ➔ 提升专注力』的中间运作机制；其余两句分别是段落中心句与现实微例。",
                },
            },
            {
                "slideId": "L5.7_s2",
                "badge": "四句公式 2/3",
                "headline": "雅思考官主体段 4 句话公式（85–100 词稳如泰山，绝不编假数据！）",
                "explanation": "每个主体段只需严格按 **4 个功能槽** 依次推进，轻松写满 85–100 词：\n1. **Topic Sentence（中心句）**：亮明本段唯一核心分论点；\n2. **Mechanism（机制解释句）**：`This is because...` 解释措施如何改变行为或成本；\n3. **Result（结果句）**：`Consequently, ... / ..., thereby -ing` 导出具体社会或个人后果；\n4. **Micro-Example（普遍现实微例）**：`For instance, ...` 举一个常识性普遍场景（**绝不编造虚假百分比调查或亲友私事**）。",
                "visualExample": {
                    "sentence": "For instance, public bike-sharing schemes near underground stations enable commuters to complete short final trips effortlessly.",
                    "highlights": [
                        {"text": "For instance,", "role": "signal", "label": "微距举例标志词"},
                        {"text": "public bike-sharing schemes", "role": "subject", "label": "普遍现实场景主语"},
                        {"text": "near underground stations", "role": "modifier", "label": "细节限定挂件"},
                        {"text": "enable", "role": "verb", "label": "使能动词"},
                        {"text": "commuters", "role": "object", "label": "受惠人群宾语"},
                    ],
                    "zhTranslation": "例如，地铁站附近的公共共享单车项目让通勤者能够轻松完成最后一段短途出行。",
                },
                "quickCheck": {
                    "question": "下面三句话同样出自一篇讨论「城市拥堵费」的主体段。哪一句承担的是第 4 步「Micro-Example（普遍、可验证的现实场景微例）」？",
                    "options": [
                        "Consequently, central bus services become far more punctual while air quality across busy urban districts improves steadily.",
                        "For instance, weekday congestion fees in major European capitals have clearly reduced private car use in city centres.",
                        "Introducing daytime road pricing in crowded business zones encourages drivers to reconsider solo car trips.",
                    ],
                    "correctIndex": 1,
                    "why": "第二句用 For instance 引出欧洲大城市中心区推行工作日拥堵费的普遍可验证场景，精准对应 Micro-Example 槽位；其余两句分别是结果句与中心句。",
                },
            },
            {
                "slideId": "L5.7_s3",
                "badge": "推进神词 3/3",
                "headline": "告别万能 make / bring！正负两组精准推进动词通吃各类话题",
                "explanation": "因果链要写得地道有力，全靠连接原因与结果的**精准动词**：\n- **正向促成三剑客**：`incentivise`（激励某人采取行动）、`foster`（培养积极品质或氛围）、`alleviate`（缓解负担或痛点，而非彻底消除）；\n- **负向恶化双煞**：`exacerbate`（使原本存在的负面问题雪上加霜）、`erode`（逐渐侵蚀专注力、信任或健康）。",
                "visualExample": {
                    "sentence": "Prolonged exposure to algorithm-recommended short videos exacerbates sedentary habits and gradually erodes adolescents' attention spans.",
                    "highlights": [
                        {"text": "Prolonged exposure to algorithm-recommended short videos", "role": "subject", "label": "负面诱因主语"},
                        {"text": "exacerbates", "role": "verb", "label": "负向推进 1（加剧恶化）"},
                        {"text": "sedentary habits", "role": "object", "label": "恶化的对象 1"},
                        {"text": "erodes", "role": "verb", "label": "负向推进 2（渐进侵蚀）"},
                        {"text": "adolescents' attention spans", "role": "object", "label": "被侵蚀的对象 2"},
                    ],
                    "zhTranslation": "长时间接触算法推荐的短视频会加剧久坐习惯，并逐渐侵蚀青少年的注意力持续时间。",
                },
                "quickCheck": {
                    "question": "若要在议论文中精准表达「住房成本飙升使原本存在的城市住房不平等雪上加霜」，应选用下面哪一个动宾搭配？",
                    "options": [
                        "alleviate peak-hour traffic congestion",
                        "foster mutual community trust",
                        "exacerbate urban housing inequality",
                    ],
                    "correctIndex": 2,
                    "why": "exacerbate 专指使原本存在的负面问题进一步恶化，搭配 urban housing inequality 最精准；alleviate 意为缓解负担，foster 用于培育积极品质或信任。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "alleviate",
                "syllables": ["al", "le", "vi", "ate"],
                "morphemeTip": "4 音节及物动词，主重音在第 2 音节；意为缓解、减轻痛点或负担（注意仅表减轻，不等同于彻底解决 solve）",
                "phonetic": "/əˈliːvieɪt/",
                "pos": "v.",
                "zh": "缓解，减轻（常搭 alleviate congestion / stress）",
            },
            {
                "word": "foster",
                "syllables": ["fos", "ter"],
                "morphemeTip": "2 音节及物动词，主重音在首音节；意为培养优良品质、促进积极氛围（只搭配积极抽象宾语）",
                "phonetic": "/ˈfɒstə(r)/",
                "pos": "v.",
                "zh": "培养，促进（搭 foster teamwork / trust）",
            },
            {
                "word": "erode",
                "syllables": ["e", "rode"],
                "morphemeTip": "2 音节及物动词，主重音在第 2 音节；意为逐渐蚕食、削弱（常搭公信力、专注力、健康等宾语）",
                "phonetic": "/ɪˈrəʊd/",
                "pos": "v.",
                "zh": "侵蚀，逐渐削弱",
            },
            {
                "word": "exacerbate",
                "syllables": ["ex", "ac", "er", "bate"],
                "morphemeTip": "4 音节及物动词，主重音在第 2 音节；意为使原本存在的负面问题更加恶化（仅接负面宾语）",
                "phonetic": "/ɪɡˈzæsəbeɪt/",
                "pos": "v.",
                "zh": "加剧，使恶化（仅接负面问题宾语）",
            },
            {
                "word": "incentivise",
                "syllables": ["in", "cen", "ti", "vise"],
                "morphemeTip": "incentive(激励) + ise(动词后缀) ➔ 用经济或制度回报激励某人采取行动（英式拼写 -ise，搭 incentivise sb. to do）",
                "phonetic": "/ɪnˈsentɪvaɪz/",
                "pos": "v.",
                "zh": "激励，鼓励（搭 incentivise firms/drivers to...）",
            },
            {
                "word": "productivity",
                "syllables": ["pro", "duc", "tiv", "i", "ty"],
                "morphemeTip": "5 音节不可数名词，主重音在第 3 音节；由 productive + ity 构成，意为生产效率或工作产出率",
                "phonetic": "/ˌprɒdʌkˈtɪvəti/",
                "pos": "n.",
                "zh": "生产率，工作产出效率",
            },
            {
                "word": "sedentary",
                "syllables": ["sed", "en", "ta", "ry"],
                "morphemeTip": "4 音节形容词，主重音在首音节；意为久坐不动的、缺乏体力活动的（常搭 a sedentary lifestyle）",
                "phonetic": "/ˈsedəntəri/",
                "pos": "adj.",
                "zh": "久坐不动的（常搭 a sedentary lifestyle）",
            },
        ],
        "microReading": {
            "title": "企业健身补贴与职场效率四步因果段（Workplace Exercise & Productivity Model）",
            "segments": [
                {"text": "Offering company fitness support and active break rooms", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clearly boosts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "long-term workplace", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "productivity.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "productivity"},
                {"text": "This is mainly because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "long hours spent sitting before office screens", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exacerbate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "exacerbate"},
                {"text": "sedentary", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sedentary"},
                {"text": "habits and physical pain,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which gradually", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "erode", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "erode"},
                {"text": "workers' energy levels and afternoon focus.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Conversely,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paying for local gym memberships or opening on-site exercise rooms", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "incentivises", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "incentivise"},
                {"text": "busy employees to fit regular physical activity", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into their daily routines,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and helps", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "alleviate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "alleviate"},
                {"text": "back pain, severe tiredness, and work-related stress.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For instance,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "technology and engineering companies that arrange thirty-minute midday walking or swimming sessions", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consistently", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "foster", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "foster"},
                {"text": "stronger team spirit and better problem-solving skills", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across all departments.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over several years, savings from fewer sick days and lower error rates comfortably cover the modest budget required to maintain shared company fitness programmes for full-time staff.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "提供企业健身支持与活力休息室，能够明显提升职场的长期生产效率。这主要是因为长时间坐在办公室电脑屏幕前会加剧久坐习惯与身体疼痛，从而逐渐侵蚀员工的精力水平与午后专注度。相反，资助当地健身房会员费或设立办公楼内运动室，能够激励忙碌的员工将规律的体育锻炼融入日常作息，并有助于缓解背痛、严重疲惫与工作相关压力。例如，安排三十分钟午间健走或游泳时段的科技与工程公司，总能在各个部门培养出更强的团队精神与更好的解题能力。在数年周期内，病假减少与失误率下降所节省的成本，足以轻松覆盖维持全职员工共享健身项目所需的适度预算。",
            "comprehensionCheck": {
                "question": "根据上面这段职场健康因果示范文，文中举例的科技与工程公司安排了哪一组三十分钟午间活动？",
                "options": [
                    "健走或游泳",
                    "慢跑或骑行",
                    "篮球或瑜伽",
                ],
                "correctIndex": 0,
                "explanation": "原文第四句明确写道：“For instance, technology and engineering companies that arrange thirty-minute midday walking or swimming sessions consistently foster stronger team spirit...”，即健走或游泳。",
            },
            "source": self_src("L5.7_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "补贴公共交通票价能激励私家车主改乘公共铁路，从而缓解高峰期道路拥堵。",
                "grammarHint": "动名词单数主语(Subsidising public transport fares)配第三人称单数谓语 incentivises（排除复数 incentivise），后接 private motorists to switch to...，逗号后用主动现在分词 alleviating 表结果（排除过去分词 alleviated）。",
                "chunks": [
                    "subsidising public transport fares",
                    "incentivises private motorists",
                    "to switch to public rail travel,",
                    "thereby alleviating",
                    "peak-hour road congestion",
                ],
                "distractorChunks": ["incentivise motorists", "thereby alleviated"],
                "fullSentence": "Subsidising public transport fares incentivises private motorists to switch to public rail travel, thereby alleviating peak-hour road congestion.",
                "source": self_src("L5.7_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "过度观看算法推荐的短视频会加剧久坐习惯，并逐渐侵蚀青少年的专注力。",
                "grammarHint": "不可数主语(Excessive viewing of...) + 并列单三谓语(exacerbates... and gradually erodes...)。",
                "chunks": [
                    "excessive viewing of",
                    "algorithm-recommended short videos",
                    "exacerbates sedentary habits",
                    "and gradually erodes",
                    "adolescents' capacity for deep focus",
                ],
                "distractorChunks": ["fosters sedentary habits", "gradually eroding"],
                "fullSentence": "Excessive viewing of algorithm-recommended short videos exacerbates sedentary habits and gradually erodes adolescents' capacity for deep focus.",
                "source": self_src("L5.7_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "例如，地铁站附近的市政共享单车项目让通勤者能够轻松完成最后一段短途出行。",
                "grammarHint": "For instance, 引出普遍现实微例（严禁编造虚假调查如 a 93% survey claims）；复数主语 schemes 须搭配复数谓语 enable 与复数宾语 commuters（排除单数 enables commuter）。",
                "chunks": [
                    "for instance,",
                    "public bike-sharing schemes",
                    "near underground stations",
                    "enable commuters to complete",
                    "short final journeys effortlessly",
                ],
                "distractorChunks": ["a 93% survey claims", "enables commuter"],
                "fullSentence": "For instance, public bike-sharing schemes near underground stations enable commuters to complete short final journeys effortlessly.",
                "source": self_src("L5.7_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "校园体育与青少年身心正向因果链",
                "zhChain": ["每天保留户外团体体育课", "帮助中学生有效缓解考试压力", "同时助力学校培养稳固的团队合作精神"],
                "sentenceTemplate": "Keeping daily outdoor sports classes helps secondary pupils [0] exam stress while allowing schools to [1] strong teamwork.",
                "wordBank": ["alleviate", "foster", "exacerbate", "erode"],
                "expectedSlots": ["alleviate", "foster"],
                "fullModelSentence": "Keeping daily outdoor sports classes helps secondary pupils alleviate exam stress while allowing schools to foster strong teamwork.",
                "source": self_src("L5.7_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "reduce heavy pressure", "paraphrase": "alleviate the burden", "zh": "缓解沉重负担", "ruleType": "学术升级"},
                    {"stem": "develop positive habits", "paraphrase": "foster positive habits", "zh": "培养积极习惯", "ruleType": "近义替换"},
                    {"stem": "make a severe problem worse", "paraphrase": "exacerbate the problem", "zh": "使问题雪上加霜", "ruleType": "学术升级"},
                    {"stem": "slowly weaken social trust", "paraphrase": "gradually erode social trust", "zh": "逐渐侵蚀社会信任", "ruleType": "近义替换"},
                ],
                "source": self_src("L5.7_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 四步因果推导主体段（中心句 ➔ 机制 ➔ 结果 ➔ 微例）",
                "taskType": "task2_body",
                "prompt": "围绕分论点『政府投资平价铁路与安全自行车道能改善城市通勤效率与居民健康』，严格按四步因果公式写出一段 70–100 词的主体论证段（严禁编造虚假统计数据）。",
                "mustUse": ["incentivise", "alleviate"],
                "minWords": 65,
                "maxWords": 110,
                "modelParagraph": "Investing public funds in affordable rail services and protected cycle lanes substantially improves urban mobility and public health. This is because lower fares and safe cycling paths incentivise commuters to cut down on private car use during weekday rush hours. Consequently, fewer cars crowd central roads, helping alleviate heavy traffic congestion while discouraging sedentary travel routines. For instance, European cities that combine cheap underground passes with station bike hubs consistently enjoy cleaner air and faster peak-hour journeys.",
                "checklist": [
                    "完整包含『中心句 ➔ This is because 运作机制 ➔ Consequently 具体结果 ➔ For instance 普遍微例』四环",
                    "准确解释了低票价与安全骑行道如何改变通勤者选择，用词自然连贯",
                    "篇幅落在 70–100 词区间，未编造任何虚假百分比调查数据",
                ],
                "source": self_src("L5.7_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 四步因果推导链", "雅思主体段 四句话公式", "雅思写作 替换 make 的高分动词"],
    },
    # =========================================================================
    # L5.8 (order 48): Task 2 大作文（三）同意与否：坚定倾向与段内让步反驳术
    # =========================================================================
    {
        "lessonId": "L5.8",
        "stageId": "stage_5",
        "order": 48,
        "skillTag": "writing",
        "title": "Task 2 大作文（三）题型 1：同意与否 Agree or Disagree —— 坚定倾向与让步反驳术",
        "subtitle": "告别立场模糊摇摆！用「80% 鲜明总立场 + 段内先 Admittedly 退一步再 However 拆穿盲区」稳冲 7.5",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇教育与技能培养主题 Agree or Disagree 大作文，熟练写出段内『先让步再精准反驳』结构",
        "source": self_src("L5.8"),
        "slides": [
            {
                "slideId": "L5.8_s1",
                "badge": "立场铁律 1/3",
                "headline": "To what extent do you agree or disagree? 首段必须亮明清晰一贯的主立场！",
                "explanation": "很多考生开头爱写空洞套话 *Every coin has two sides*，导致全文看不清作者到底偏向哪一方，Task Response 容易跌到 5 分（注意：有清晰边界的条件式部分同意是允许的，但含糊骑墙会扣分）。\n- **高分稳健策略（80% 鲜明倾向 + 20% 辩证让步）**：首段第 2 句用 **`While I acknowledge that..., I firmly contend that...`** 亮明主心骨，四段首尾一贯。",
                "visualExample": {
                    "sentence": "While I acknowledge the practical appeal of vocational courses, I firmly contend that universities must cultivate broad critical thinking.",
                    "highlights": [
                        {"text": "While", "role": "signal", "label": "让步连词"},
                        {"text": "the practical appeal of vocational courses,", "role": "object", "label": "承认对方局部合理性"},
                        {"text": "I", "role": "subject", "label": "作者立场主语"},
                        {"text": "firmly contend", "role": "verb", "label": "鲜明立场谓语动词"},
                        {"text": "broad critical thinking", "role": "object", "label": "全文核心主张对象"},
                    ],
                    "zhTranslation": "尽管我承认职业课程的实用吸引力，但我坚定主张大学必须培养广泛的批判性思维。",
                },
                "quickCheck": {
                    "question": "遇到同意与否题 'Printed textbooks should be replaced completely by tablet computers in secondary schools. To what extent do you agree or disagree?'。若你决定主张「将数字平板作为中学主要学习媒介（支持变革方）」，结合本页 80/20 立场公式应选用哪一句？",
                    "options": [
                        "While I acknowledge the convenience of light tablets, I firmly contend that printed textbooks remain essential in secondary classrooms.",
                        "While I acknowledge the value of printed pages, I firmly contend that digital tablets should serve as the main medium in high schools.",
                        "While I acknowledge the appeal of both study formats, I firmly contend that digital tablets and printed books deserve equal class time.",
                    ],
                    "correctIndex": 1,
                    "why": "题干要求主张将数字平板作为主要学习媒介，因此让步部分须承认纸质书页的价值（value of printed pages），主句坚定主张数字平板应成为中学主要媒介（digital tablets should serve as the main medium）；第一句支持保留纸质课本，第三句主张平分课堂时间。",
                },
            },
            {
                "slideId": "L5.8_s2",
                "badge": "段内反杀 2/3",
                "headline": "让步段精髓：退一步承认短期合理后，立刻在段内用「However... disregards」拆台",
                "explanation": "不要第 2 段整段夸完反方就草草分段，否则会让考官觉得立场前后摇摆！\n- **段内让步反驳闭环**：\n  ① `Admittedly,` 把反方合理性限定在**短期或窄场景**（1–2 句）；\n  ② **`However, this view disregards how rapidly...`**（然而这种观点忽视了……）当场拆穿对方前提盲区，把话锋拉回己方主立场！",
                "visualExample": {
                    "sentence": "Admittedly, narrow skills courses accelerate early employment; however, this view disregards how rapidly specific technologies become outdated.",
                    "highlights": [
                        {"text": "Admittedly,", "role": "signal", "label": "退一步承认短期好处"},
                        {"text": "narrow skills courses", "role": "subject", "label": "前分句主语"},
                        {"text": "this view", "role": "subject", "label": "后分句主语"},
                        {"text": "disregards", "role": "verb", "label": "反驳核心动词（忽视/漠视）"},
                        {"text": "how rapidly specific technologies become outdated", "role": "object", "label": "点破对方致命盲区"},
                    ],
                    "zhTranslation": "诚然，窄口径技能课程能加快早期就业；然而，这种观点忽视了特定技术过时淘汰的速度有多快。",
                },
                "quickCheck": {
                    "question": "在讨论「大学是否应只教窄口径实用技能」的让步段中，你准备在承认对方助力早期就业后，拆穿其「忽视特定技术工具快速过时」的盲区。下面哪一句精准完成了这一段内让步反驳？",
                    "options": [
                        "Admittedly, online university lectures lower campus housing costs; however, this view disregards how strongly seminars build speaking skills.",
                        "Admittedly, longer university holidays reduce student exam stress; however, this view disregards how quickly long breaks weaken study habits.",
                        "Admittedly, narrow courses help university students find early jobs; however, this view disregards how fast specific tools become outdated.",
                    ],
                    "correctIndex": 2,
                    "why": "第三句先承认窄口径课程助力大学生早期就业（early jobs），再用分号衔接 however, this view disregards 精准点破特定工具快速过时的盲区；前两句反驳的分别是线上讲座与长假期。",
                },
            },
            {
                "slideId": "L5.8_s3",
                "badge": "主力与收束 3/3",
                "headline": "第 3 段立起核心支柱（indispensable prerequisite），第 4 段 35 词干净收官",
                "explanation": "在让步反驳段拆完对方台之后，第 3 段正面立起己方不可替代的核心支柱，善用高分表语词伙 **`remains an indispensable prerequisite for...`**（依然是……不可或缺的先决条件）。\n第 4 段结论只用 1–2 句（`In conclusion, although..., I maintain that...`）换词重申裁决，**绝不在结尾节外生枝提全新分论点**。",
                "visualExample": {
                    "sentence": "In conclusion, although automated software boosts speed, sound human judgement remains an indispensable prerequisite for ethical decisions.",
                    "highlights": [
                        {"text": "In conclusion,", "role": "signal", "label": "结论段清晰路标"},
                        {"text": "although automated software boosts speed,", "role": "modifier", "label": "浓缩回扣让步面"},
                        {"text": "sound human judgement", "role": "subject", "label": "核心主张主语"},
                        {"text": "remains", "role": "verb", "label": "系动词"},
                        {"text": "an indispensable prerequisite for ethical decisions", "role": "signal", "label": "高分表语重申立场"},
                    ],
                    "zhTranslation": "总之，尽管自动化软件提升了速度，但稳健的人类判断力依然是伦理决策不可或缺的先决条件。",
                },
                "quickCheck": {
                    "question": "结合本页「第 4 段结论只用 1–2 句换词重申裁决，绝不在结尾节外生枝提全新分论点」铁律判断：在讨论『自动化设计软件能否取代建筑师』的作文结尾，下面哪一句犯了『在结论段突然引入全新无关论点』的收官失分错？",
                    "options": [
                        "In conclusion, although automated design tools speed up drafting, cities should also cut property taxes to help young builders buy first homes.",
                        "In conclusion, although automated design tools speed up drafting, original artistic vision remains an indispensable prerequisite for lasting buildings.",
                        "In conclusion, while automated design tools save studio hours, human spatial insight still shapes safe and welcoming public buildings across cities.",
                    ],
                    "correctIndex": 0,
                    "why": "结论段只能换词重申立场与核心支柱，绝不能引入前文未提过的全新论点；第一句突然跳到减免房产税帮年轻建筑工买首套房，属于典型的结尾节外生枝失分；后两句均规范收束了自动化设计工具与人类创意/空间洞察力的核心立场。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "acknowledge",
                "syllables": ["ac", "knowl", "edge"],
                "morphemeTip": "3 音节及物动词，主重音在第 2 音节；注意中间含 knowledge，意为客观承认（首段让步常用 While I acknowledge）",
                "phonetic": "/əkˈnɒlɪdʒ/",
                "pos": "v.",
                "zh": "承认，认可（常搭 While I acknowledge...）",
            },
            {
                "word": "contend",
                "syllables": ["con", "tend"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节；意为坚定主张、认为（替换低阶 I think that，常搭 I firmly contend that）",
                "phonetic": "/kənˈtend/",
                "pos": "v.",
                "zh": "主张，坚定认为（搭 I firmly contend that...）",
            },
            {
                "word": "admittedly",
                "syllables": ["ad", "mit", "ted", "ly"],
                "morphemeTip": "4 音节评注副词，主重音在第 2 音节；由 admit 双写 t 加 -ed 与 -ly 构成，用于句首引出让步面",
                "phonetic": "/ədˈmɪtɪdli/",
                "pos": "adv.",
                "zh": "诚然，不可否认（句首让步标志）",
            },
            {
                "word": "disregard",
                "syllables": ["dis", "re", "gard"],
                "morphemeTip": "dis(不) + regard(关注考虑) ➔ 忽视、漠视某项关键事实（段内反驳核心动词：this view disregards...）",
                "phonetic": "/ˌdɪsrɪˈɡɑːd/",
                "pos": "v.",
                "zh": "忽视，漠视（未充分考虑关键事实）",
            },
            {
                "word": "indispensable",
                "syllables": ["in", "dis", "pen", "sa", "ble"],
                "morphemeTip": "5 音节形容词，主重音在第 3 音节；意为不可或缺的、必不可少的（替换 very important）",
                "phonetic": "/ˌɪndɪˈspensəbl/",
                "pos": "adj.",
                "zh": "不可或缺的，必不可少的",
            },
            {
                "word": "prerequisite",
                "syllables": ["pre", "req", "ui", "site"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节；意为必备的先决条件或前提，固定搭配介词 for",
                "phonetic": "/ˌpriːˈrekwɪzɪt/",
                "pos": "n.",
                "zh": "先决条件，前提（搭 a prerequisite for...）",
            },
            {
                "word": "cultivate",
                "syllables": ["cul", "ti", "vate"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为悉心培养素养、习惯或独立思考能力（教育类核心动词）",
                "phonetic": "/ˈkʌltɪveɪt/",
                "pos": "v.",
                "zh": "培养，陶冶（搭 cultivate critical thinking）",
            },
        ],
        "microReading": {
            "title": "大学通识素养 vs 窄化职业技能让步反驳主体段（University Purpose Concession & Refutation）",
            "segments": [
                {"text": "Admittedly,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "admittedly"},
                {"text": "educators", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "acknowledge", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "acknowledge"},
                {"text": "that practical courses such as coding, accounting, or hotel management give students useful job skills to find entry-level roles soon after graduation.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In competitive job markets, companies understandably value new staff who need little extra training during their first months at work.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this narrow viewpoint", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disregards", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "disregard"},
                {"text": "how quickly modern software and automated machines make single-purpose routine tasks outdated within only a few years.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "firmly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contend"},
                {"text": "that universities must mainly", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cultivate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "cultivate"},
                {"text": "clear reasoning, broad problem-solving skills, and independent moral judgement,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which remain", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "indispensable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "indispensable"},
                {"text": "prerequisites", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "prerequisite"},
                {"text": "for long-term career changes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Graduates who learn to check complex evidence and communicate clearly across teams can master new tools on their own whenever industries shift, whereas narrowly trained workers risk sudden job loss during economic change.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "诚然，教育工作者应当承认，诸如编程、会计或酒店管理等实用课程能够赋予学生实用的职业技能，使他们在毕业后很快找到初级岗位。在竞争激烈的就业市场中，企业自然看重在入职最初几个月几乎不需要额外培训的新员工。然而，这种狭隘的观点忽视了现代软件和自动化机器在短短几年内就会使单一常规任务迅速过时。因此，我坚定主张大学必须主要培养清晰的推理能力、广泛的解题能力以及独立的道德判断力，这些能力依然是应对长期职业转型不可或缺的先决条件。学会检验复杂证据并在团队间清晰沟通的毕业生，在行业变化时能够自主掌握新工具，而只接受窄口径训练的从业者则在经济变动期面临突然失业的风险。",
            "comprehensionCheck": {
                "question": "根据上面这段让步反驳范文，作者在开头承认职业课程作用时列举了哪一组具体课程？",
                "options": [
                    "医学、建筑与平面设计",
                    "编程、会计与酒店管理",
                    "法律、翻译与新闻写作",
                ],
                "correctIndex": 1,
                "explanation": "原文首句明确写道：“Admittedly, educators should acknowledge that practical courses such as coding, accounting, or hotel management give students useful job skills...”，即编程、会计与酒店管理。",
            },
            "source": self_src("L5.8_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管我承认职业培训的实用价值，但我坚定主张大学必须培养批判性独立思考能力。",
                "grammarHint": "While I acknowledge + 名词短语, + 主句(I firmly contend that universities must cultivate independent critical thinking)。",
                "chunks": [
                    "while I acknowledge",
                    "the practical value of vocational training,",
                    "I firmly contend that",
                    "universities must cultivate",
                    "independent critical thinking",
                ],
                "distractorChunks": ["but I contend", "cultivating independent"],
                "fullSentence": "While I acknowledge the practical value of vocational training, I firmly contend that universities must cultivate independent critical thinking.",
                "source": self_src("L5.8_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "诚然，窄口径技能课程能加快初次就业；然而，这一观点忽视了特定技术过时的速度。",
                "grammarHint": "Admittedly, 主句 1; + however, this view disregards + how rapidly 从句（用分号连接两独立句，杜绝逗号粘连）。",
                "chunks": [
                    "admittedly,",
                    "narrow skills courses",
                    "accelerate initial employment;",
                    "however, this view disregards",
                    "how rapidly specific technologies become outdated",
                ],
                "distractorChunks": ["disregards how rapid", "however this view,"],
                "fullSentence": "Admittedly, narrow skills courses accelerate initial employment; however, this view disregards how rapidly specific technologies become outdated.",
                "source": self_src("L5.8_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总之，尽管线上工具提供了便捷捷径，来自教师的面对面指导依然是深度学习不可或缺的前提。",
                "grammarHint": "In conclusion, although 从句, + 主语(face-to-face guidance from teachers) + remains an indispensable prerequisite for deep learning。",
                "chunks": [
                    "in conclusion,",
                    "although online tools",
                    "offer convenient shortcuts,",
                    "face-to-face guidance from teachers",
                    "remains an indispensable prerequisite for deep learning",
                ],
                "distractorChunks": ["remains indispensably", "prerequisite to deeply"],
                "fullSentence": "In conclusion, although online tools offer convenient shortcuts, face-to-face guidance from teachers remains an indispensable prerequisite for deep learning.",
                "source": self_src("L5.8_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "Agree/Disagree『先承认短期效用 ➔ 拆穿忽视盲区 ➔ 导出前提结论』",
                "zhChain": ["诚然街头监控摄像头有助于减少轻微盗窃行为", "但忽视个人数据隐私风险会削弱公众信任", "这使得清晰的法律边界成为不可或缺的前提"],
                "sentenceTemplate": "[0], street cameras reduce minor theft; however, policies that [1] data privacy risks weaken public trust, making clear legal limits indispensable.",
                "wordBank": ["Admittedly", "disregard", "Conversely", "cultivate"],
                "expectedSlots": ["Admittedly", "disregard"],
                "fullModelSentence": "Admittedly, street cameras reduce minor theft; however, policies that disregard data privacy risks weaken public trust, making clear legal limits indispensable.",
                "source": self_src("L5.8_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "I strongly believe that", "paraphrase": "I firmly contend that", "zh": "我坚定主张…", "ruleType": "学术升级"},
                    {"stem": "fails to consider", "paraphrase": "disregards", "zh": "忽视了，未充分考虑", "ruleType": "近义替换"},
                    {"stem": "impossible to do without", "paraphrase": "indispensable", "zh": "不可或缺的", "ruleType": "释义改写"},
                    {"stem": "required prior condition", "paraphrase": "prerequisite", "zh": "先决条件，必备前提", "ruleType": "近义替换"},
                ],
                "source": self_src("L5.8_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 段内让步反驳 + 核心支柱收束（disregard + indispensable prerequisite）",
                "taskType": "task2_body",
                "prompt": "针对题目『AI translation apps have made learning foreign languages in school unnecessary. Agree or disagree?』，撰写一段约 85 词的辩证段：先承认翻译软件在旅游基础沟通中的便利，再用 disregards 反驳，末句以 remains an indispensable prerequisite for... 干净收束校园外语学习的核心支柱（绝不引入无关新论点）。",
                "mustUse": ["disregard", "indispensable", "prerequisite"],
                "minWords": 60,
                "maxWords": 115,
                "modelParagraph": "Admittedly, mobile translation apps handle restaurant menus, railway signs, and simple hotel bookings smoothly, saving travellers useful time abroad. However, arguing that software makes school language lessons unnecessary disregards how strongly cultural context, humour, and business trust depend on direct human speech. In international teamwork, pausing for machine output interrupts natural conversation and weakens shared understanding; therefore, learning foreign languages at school remains an indispensable prerequisite for deep cross-cultural communication.",
                "checklist": [
                    "先用 Admittedly 将翻译软件的优势精准框定在旅游点餐与基础订房等浅层场景",
                    "在同一段内用 However... disregards 当场点破软件在跨文化深层交流与互信上的盲区",
                    "末句规范运用 remains an indispensable prerequisite for... 干净收束核心支柱，全程零逗号粘连",
                ],
                "source": self_src("L5.8_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Agree or Disagree 四段式", "段内让步反驳 Admittedly However", "To what extent 立场怎么写"],
    },
    # =========================================================================
    # L5.9 (order 49): Task 2 大作文（四）双边讨论：客观归因与清晰个人立场
    # =========================================================================
    {
        "lessonId": "L5.9",
        "stageId": "stage_5",
        "order": 49,
        "skillTag": "writing",
        "title": "Task 2 大作文（四）题型 2：双边讨论 Discuss Both Views —— 客观归因与清晰个人立场",
        "subtitle": "千万别把“讨论甲方段”写成“批驳甲方段”！用「Proponents maintain that... 客观归因壳」公允呈现双方并亮明己见",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇科技办公与城市遗产主题 Discuss Both Views 大作文，确保正反双方均用第三方归因客观展开",
        "source": self_src("L5.9"),
        "slides": [
            {
                "slideId": "L5.9_s1",
                "badge": "双边铁律 1/3",
                "headline": "Discuss both views 头号红线：第 2 段必须公允讲清甲方的合理依据！",
                "explanation": "审清指令：*Discuss **both** these views **and** give your own opinion.* 与同意与否题不同：\n- 在双边讨论中，考官要求你**公允解释为什么支持甲方的人有其道理、支持乙方的人也有其道理**；\n- ❌ **常见失分**：第 2 段刚提一句甲方主张，就立刻用整段痛骂甲方短视（等于未充分讨论甲方观点，TR 受限）。",
                "visualExample": {
                    "sentence": "Proponents of historic preservation maintain that heritage buildings anchor civic identity and attract sustainable cultural tourism.",
                    "highlights": [
                        {"text": "Proponents of historic preservation", "role": "subject", "label": "第三方客观归因主语"},
                        {"text": "maintain", "role": "verb", "label": "客观引述动词"},
                        {"text": "heritage buildings", "role": "subject", "label": "宾语从句主语"},
                        {"text": "anchor", "role": "verb", "label": "从句核心谓语 1"},
                        {"text": "attract", "role": "verb", "label": "从句并列谓语 2"},
                    ],
                    "zhTranslation": "历史建筑保护的支持者认为，遗产建筑承载着城市文化认同，并能吸引可持续的文化旅游。",
                },
                "quickCheck": {
                    "question": "双边讨论题：甲方认为「动物园限制动物天性并增加压力，应当关闭」，乙方认为「动物园有助保护濒危物种与开展科普」。你本人支持乙方。结合本页「公允阐明甲方合理顾虑」铁律，第 2 段应选用哪一句开篇？",
                    "options": [
                        "Supporters of modern zoos maintain that controlled breeding rooms help protect endangered species from sudden habitat loss.",
                        "Opponents of modern zoos maintain that costly urban enclosures divert scarce public funding away from wild nature reserves.",
                        "Critics of modern zoos maintain that confined enclosures restrict wild animals' natural behaviour and raise stress.",
                    ],
                    "correctIndex": 2,
                    "why": "第 2 段须以第三方客观视角公允呈现甲方关于狭小笼舍限制野生动物天性与引发压力的合理顾虑（Critics of modern zoos...）；第一句为乙方保育观点，第二句批评的是经费挤占而非动物天性。",
                },
            },
            {
                "slideId": "L5.9_s2",
                "badge": "归因外壳 2/3",
                "headline": "四大「第三方客观归因壳」：把双方道理讲透却不自相矛盾！",
                "explanation": "把『社会某方的看法』与『作者本人的最终裁决』清晰剥离，全靠**第三方归因主语**：\n- **第 2 段（转述甲方）**：`On the one hand, proponents / advocates of X maintain that...`；\n- **第 3 段（转述乙方）**：`On the other hand, those sceptical of X emphasise that...`（注意英式拼写 `sceptical`！）。",
                "visualExample": {
                    "sentence": "Conversely, those sceptical of permanent remote work argue that face-to-face collaboration sparks vital innovation.",
                    "highlights": [
                        {"text": "Conversely,", "role": "signal", "label": "切换视角连接副词"},
                        {"text": "those sceptical of permanent remote work", "role": "subject", "label": "乙方第三方归因主语"},
                        {"text": "argue", "role": "verb", "label": "主句引述动词"},
                        {"text": "face-to-face collaboration", "role": "subject", "label": "从句核心主语"},
                        {"text": "sparks", "role": "verb", "label": "从句谓语动词"},
                    ],
                    "zhTranslation": "相反，对永久远程办公持怀疑态度的人认为，面对面协作能激发关键创新。",
                },
                "quickCheck": {
                    "question": "以下三句话出自同一篇关于「免除大学学费」的双边讨论作文，哪一句使用了「第三方客观归因主语」来转述支持方观点？",
                    "options": [
                        "Advocates of free university tuition maintain that removing fees opens higher education to talented pupils from modest homes.",
                        "In my opinion, governments should target tuition grants towards low-income students while keeping modest fees for wealthy families.",
                        "Across many European nations, public spending on higher education has risen steadily alongside growing university enrolment.",
                    ],
                    "correctIndex": 0,
                    "why": "第一句以 Advocates of free university tuition maintain that... 作第三方客观归因；其余两句分别是作者本人结论句和客观背景陈述句。",
                },
            },
            {
                "slideId": "L5.9_s3",
                "badge": "立住己见 3/3",
                "headline": "Give your own opinion 绝不能藏着掖着！用「In my view + reconcile」亮出裁决",
                "explanation": "双边讨论常因全文只当裁判、漏写个人看法而失分。务必在**首段末句预示倾向 + 结论段首句显式亮明 `In my view / In my opinion`**：\n既可明确站定一方，也可给出调和双方核心诉求的平衡方案（`best reconcile both priorities by safeguarding...`）。",
                "visualExample": {
                    "sentence": "In my view, hybrid schedules best reconcile both priorities by safeguarding team collaboration without losing personal autonomy.",
                    "highlights": [
                        {"text": "In my view,", "role": "signal", "label": "显式个人观点路标"},
                        {"text": "hybrid schedules", "role": "subject", "label": "调和方案主语"},
                        {"text": "reconcile", "role": "verb", "label": "核心动词（调和兼顾）"},
                        {"text": "both priorities", "role": "object", "label": "回应正反双方诉求"},
                        {"text": "by safeguarding team collaboration", "role": "modifier", "label": "方式状语点明具体保障"},
                    ],
                    "zhTranslation": "在我看来，混合办公制度通过在不失去个人自主权的前提下保障团队协作，最能调和双方诉求。",
                },
                "quickCheck": {
                    "question": "双边讨论题探讨「全员坐班 vs 弹性错峰」。作者最终主张「错峰晨间上班制度（staggered morning start times）」来缓解高峰通勤同时保留每日团队会议。下面哪一句个人裁决句准确表达了这一立场？",
                    "options": [
                        "In my view, structured hybrid schedules best reconcile both priorities by pairing shared office days with flexible remote focus.",
                        "In my view, staggered morning start times best reconcile both priorities by easing rush-hour travel while keeping team meetings.",
                        "In my view, compressed four-day office weeks best reconcile both priorities by extending weekend rest while keeping shared office desks.",
                    ],
                    "correctIndex": 1,
                    "why": "第二句以 In my view 亮出个人观点，精准指向错峰晨间上班制度（staggered morning start times）兼顾缓解高峰通勤与保留团队会议；其余两句分别是混合办公制与四天工作周方案。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "proponent",
                "syllables": ["pro", "po", "nent"],
                "morphemeTip": "3 音节可数名词，主重音在第 2 音节；意为某政策或观点的支持者（替换 some people，常搭 proponents of）",
                "phonetic": "/prəˈpəʊnənt/",
                "pos": "n.",
                "zh": "支持者，倡导者（常搭 proponents of...）",
            },
            {
                "word": "advocate",
                "syllables": ["ad", "vo", "cate"],
                "morphemeTip": "3 音节词，主重音在首音节；作名词读 /ˈædvəkət/（拥护者，搭 of），作动词读 /ˈædvəkeɪt/（公开提倡）",
                "phonetic": "/ˈædvəkət/",
                "pos": "n. / v.",
                "zh": "拥护者，提倡者；v. 公开提倡（/ˈædvəkeɪt/）",
            },
            {
                "word": "sceptical",
                "syllables": ["scep", "ti", "cal"],
                "morphemeTip": "3 音节形容词，主重音在首音节；英式拼写作 sceptical（美式为 skeptical），常搭 be sceptical of / about",
                "phonetic": "/ˈskeptɪkl/",
                "pos": "adj.",
                "zh": "持怀疑态度的（搭 be sceptical of/about）",
            },
            {
                "word": "autonomy",
                "syllables": ["au", "ton", "o", "my"],
                "morphemeTip": "auto(自身) + nomy(管理法则) ➔ 自主权、个人独立支配权（职场、教育与科技话题高频名词）",
                "phonetic": "/ɔːˈtɒnəmi/",
                "pos": "n.",
                "zh": "自主权，自主性",
            },
            {
                "word": "collaboration",
                "syllables": ["col", "lab", "o", "ra", "tion"],
                "morphemeTip": "col(共同) + labor(劳动) + ation(名词后缀) ➔ 协同合作、团队协作（替换 working together）",
                "phonetic": "/kəˌlæbəˈreɪʃn/",
                "pos": "n.",
                "zh": "协作，合作",
            },
            {
                "word": "reconcile",
                "syllables": ["rec", "on", "cile"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为调和、使两种看似冲突的需求兼顾并存（搭 reconcile A with B）",
                "phonetic": "/ˈrekənsaɪl/",
                "pos": "v.",
                "zh": "调和，兼顾平衡（常搭 reconcile A with B）",
            },
            {
                "word": "safeguard",
                "syllables": ["safe", "guard"],
                "morphemeTip": "safe(安全) + guard(守护) ➔ 保障、捍卫公共利益、团队协作或文化遗产（替换普通 protect）",
                "phonetic": "/ˈseɪfɡɑːd/",
                "pos": "v.",
                "zh": "保障，捍卫，维护",
            },
        ],
        "microReading": {
            "title": "远程办公自主权 vs 坐班协作双边讨论示范（Remote Work vs Office Debate）",
            "segments": [
                {"text": "On the one hand,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proponents", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "proponent"},
                {"text": "of permanent remote working", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that flexible hours grant office workers greater personal", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "autonomy", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "autonomy"},
                {"text": "while removing two hours of tiring daily travel so parents can balance family care with quiet concentration.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "On the other hand,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "managers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sceptical", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "sceptical"},
                {"text": "of fully remote teams, along with", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advocates", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "advocate"},
                {"text": "of traditional workplaces,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emphasise", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that regular face-to-face", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collaboration", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "collaboration"},
                {"text": "speeds up creative problem solving and helps young staff learn practical habits from senior colleagues.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In my view,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "structured hybrid schedules", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "best", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reconcile", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "reconcile"},
                {"text": "both company goals", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "safeguarding", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "safeguard"},
                {"text": "in-person training on shared office days without losing the flexibility of working from home.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When teams meet at the office two days each week for design reviews and staff coaching while working quietly at home for three days, companies keep strong unity and lower rent costs.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "This balanced routine respects employee well-being while preserving strong teamwork.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "一方面，永久远程办公的支持者认为，弹性工时赋予上班族更大的个人自主权，同时免去每天两小时令人疲惫的通勤，使父母得以兼顾家庭照护与安静专注的工作。另一方面，对纯远程团队持怀疑态度的管理者以及传统办公场所的拥护者强调，经常性的面对面协作能加快创意问题解决，并帮助年轻员工向资深同事学习实用工作习惯。在我看来，结构化的混合办公制度通过在共享坐班日保障当面带教培训、同时不失去居家办公的灵活性，最能调和双方的企业目标。当团队每周两天在办公室碰面开展设计评审与员工指导、其余三天在家安静执行个人任务时，企业既能维持稳固凝聚力，又能降低租金成本。这种平衡的工作节奏在尊重员工福祉的同时也守住了稳固的团队合作。",
            "comprehensionCheck": {
                "question": "根据上面这篇双边讨论范文，第二句提到面对面的日常协作尤其帮助哪一类员工向资深同事学习实用工作习惯？",
                "options": [
                    "在职父母",
                    "资深主管",
                    "职场新人",
                ],
                "correctIndex": 2,
                "explanation": "原文第二句明确写道：“...emphasise that regular face-to-face collaboration speeds up creative problem solving and helps young staff learn practical habits from senior colleagues.”，即年轻的职场新人。",
            },
            "source": self_src("L5.9_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "（第 2 段公允呈现甲方合理依据）远程办公的支持者认为，弹性时间表赋予了员工更大的自主权并消除了日常通勤。",
                "grammarHint": "对应第 1 张板书「第 2 段公允阐明甲方依据，不急于批驳」：proponents 固定搭介词 of（排除 for），复数主语 flexible schedules 配复数谓语 grant（排除 grants employee）。",
                "chunks": [
                    "proponents of remote working",
                    "maintain that",
                    "flexible schedules grant",
                    "employees greater autonomy",
                    "and eliminate daily commutes",
                ],
                "distractorChunks": ["proponents for", "grants employee"],
                "fullSentence": "Proponents of remote working maintain that flexible schedules grant employees greater autonomy and eliminate daily commutes.",
                "source": self_src("L5.9_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "相反，传统办公室的拥护者强调，直接的面对面协作能激发团队创新。",
                "grammarHint": "Conversely, + advocates of traditional offices + stress that + 宾语从句(direct face-to-face collaboration sparks team innovation)。",
                "chunks": [
                    "conversely,",
                    "advocates of traditional offices",
                    "stress that",
                    "direct face-to-face collaboration",
                    "sparks team innovation",
                ],
                "distractorChunks": ["advocates to", "sparking team innovation"],
                "fullSentence": "Conversely, advocates of traditional offices stress that direct face-to-face collaboration sparks team innovation.",
                "source": self_src("L5.9_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在我看来，混合办公模式通过保障团队凝聚力与个人自主权，最能调和双方诉求。",
                "grammarHint": "In my view, + hybrid work models + best reconcile both priorities + by safeguarding team unity and personal autonomy。",
                "chunks": [
                    "in my view,",
                    "hybrid work models",
                    "best reconcile both priorities",
                    "by safeguarding team unity",
                    "and personal autonomy",
                ],
                "distractorChunks": ["reconciles both", "by safeguard"],
                "fullSentence": "In my view, hybrid work models best reconcile both priorities by safeguarding team unity and personal autonomy.",
                "source": self_src("L5.9_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "双边讨论『第 2 段公允呈现甲方合理顾虑 ➔ 乙方保护价值 ➔ 个人调和裁决』逻辑链",
                "zhChain": ["首先公允承认甲方规划者对老建筑高昂维护成本的合理担忧", "同时阐明乙方观点：改造历史建筑内部既保留地方文化又拓展实用居住空间", "因此在我看来这种方法能有效调和城市发展与文化遗产"],
                "sentenceTemplate": "While some planners remain [0] of high maintenance costs, adapting historic interiors preserves local culture and expands usable living space, and in my view this approach can [1] urban growth with heritage.",
                "wordBank": ["sceptical", "reconcile", "indispensable", "disregard"],
                "expectedSlots": ["sceptical", "reconcile"],
                "fullModelSentence": "While some planners remain sceptical of high maintenance costs, adapting historic interiors preserves local culture and expands usable living space, and in my view this approach can reconcile urban growth with heritage.",
                "source": self_src("L5.9_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "people who support", "paraphrase": "proponents of", "zh": "…的支持者/倡导者", "ruleType": "学术升级"},
                    {"stem": "independence in daily choices", "paraphrase": "personal autonomy", "zh": "个人自主权", "ruleType": "近义替换"},
                    {"stem": "working closely together", "paraphrase": "collaboration", "zh": "协同合作，团队协作", "ruleType": "词性转换"},
                    {"stem": "harmonise two competing goals", "paraphrase": "reconcile both priorities", "zh": "调和兼顾双重诉求", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.9_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 双边讨论收官结论段（公允呈现甲乙双方依据 + In my view 调和裁决）",
                "taskType": "task2_conclusion",
                "prompt": "针对双边讨论题『Some people think historic buildings should be replaced with modern apartments, while others believe heritage architecture must be preserved. Discuss both views and give your own opinion.』，撰写一段规范的收官结论段（55–85 词，可参考词汇 utilities 水电设施）：严格遵守第 1 张板书「公允阐明甲方（开发派）合理需求、严禁一边倒贬低」，再公正概括乙方（保护派）诉求，最后用 In my view + reconcile 给出平衡裁决。",
                "mustUse": ["advocates", "reconcile"],
                "minWords": 45,
                "maxWords": 95,
                "modelParagraph": "In conclusion, while urban developers emphasise the pressing need for affordable modern apartments, advocates of architectural preservation rightly highlight how historic buildings sustain local identity and cultural tourism. In my view, city planners can best reconcile both priorities through careful reuse rather than total clearance. By upgrading interior heating and utilities inside protected older buildings while building new residential flats near outer rail stations, cities can safeguard local heritage without worsening housing shortages.",
                "checklist": [
                    "公允客观呈现甲方（开发派对平价现代公寓的迫切需求）与乙方（advocates of... 保护派）的合理依据，严禁一边倒贬低甲方",
                    "明确使用 In my view 显式亮明作者最终裁决，完整回应 give your own opinion 指令",
                    "用 reconcile 同时回应了『现代公寓住房需求』与『历史建筑保护』，未偏离题干写办公楼",
                ],
                "source": self_src("L5.9_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Discuss both views 结构", "Proponents Advocates 客观归因句型", "双边讨论 个人观点写在哪"],
    },
    # =========================================================================
    # L5.10 (order 50): Task 2 大作文（五）利弊权重题：显式比轻重与复数指令
    # =========================================================================
    {
        "lessonId": "L5.10",
        "stageId": "stage_5",
        "order": 50,
        "skillTag": "writing",
        "title": "Task 2 大作文（五）题型 3：利弊权重 Advantages Outweigh Disadvantages —— 显式比轻重",
        "subtitle": "只列一段利一段弊却不比轻重很难冲高分！掌握「次要弊端可控可规避 vs 变革性红利压倒一切」显式称重法",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇经济消费与全球化主题利弊权重题，在段首过渡句与结论段显式写出权重压倒逻辑",
        "source": self_src("L5.10"),
        "slides": [
            {
                "slideId": "L5.10_s1",
                "badge": "显式称重 1/3",
                "headline": "考官不是只问“有没有利弊”，而是问“放在天平上谁压倒谁”！",
                "explanation": "面对 *Do the advantages of this trend **outweigh** the disadvantages?*：\n- ❌ **6.0 分平铺直叙**：第 2 段写好处、第 3 段写坏处，两段权重完全相同，直到结尾才突然写一句“所以利大于弊”；\n- ✅ **7.5 分天平倾斜法**：遵循后置重心原则，**第 2 段先写较轻的一面并贴上 `transitional`（过渡期）与 `manageable`（可控）减重标签**，**第 3 段再写压倒性的一面**，让天平倾斜过程清晰可见。",
                "visualExample": {
                    "sentence": "Although cashless payments entail transitional risks for elderly citizens, these drawbacks remain entirely manageable through community support.",
                    "highlights": [
                        {"text": "Although", "role": "signal", "label": "让步连词"},
                        {"text": "these drawbacks", "role": "subject", "label": "回指前述弊端主语"},
                        {"text": "remain", "role": "verb", "label": "系动词"},
                        {"text": "entirely manageable", "role": "signal", "label": "减重定性表语（完全可控）"},
                        {"text": "through community support", "role": "modifier", "label": "化解途径方式状语"},
                    ],
                    "zhTranslation": "尽管无现金支付给老年公民带来了过渡期风险，但通过社区帮扶，这些弊端依然完全可控。",
                },
                "quickCheck": {
                    "question": "在「无现金支付利弊权重」第 2 段中，作者希望把「乡村集市的信号延迟问题」定性为过渡期可控弊端，并指出离线刷卡网络即可化解。下面哪一句准确表达了这一减重定性？",
                    "options": [
                        "Although cashless payments entail transitional delays for rural markets, these drawbacks remain manageable through offline card networks.",
                        "Although cashless payments entail transitional hurdles for older citizens, these drawbacks remain manageable through community training.",
                        "Although cashless payments entail transitional expenses for small cafes, these drawbacks remain manageable through shared card terminals.",
                    ],
                    "correctIndex": 0,
                    "why": "第一句准确锁定乡村集市（rural markets）的过渡期延迟问题，并提出通过离线刷卡网络（offline card networks）加以管控化解；后两句分别指向老年市民社区培训与小咖啡馆终端费用。",
                },
            },
            {
                "slideId": "L5.10_s2",
                "badge": "压倒过渡句 2/3",
                "headline": "第 3 段段首黄金过渡句：用 eclipsed by / pale in comparison 拉开量级差距",
                "explanation": "从第 2 段（较轻面）切入第 3 段（主导面）时，不要只写中性的 `On the other hand,`，直接亮出**显式权重压倒过渡句**：\n- **被动压倒式**：`Nevertheless, these manageable drawbacks are far eclipsed by the transformative benefits of...`\n- **主动对比式**：`Yet such minor concerns pale in comparison with the lasting economic prosperity of...`（与……相比黯然失色！）",
                "visualExample": {
                    "sentence": "Nevertheless, these transitional concerns are far eclipsed by the transformative efficiency and economic prosperity of digital trade.",
                    "highlights": [
                        {"text": "Nevertheless,", "role": "signal", "label": "强力转折升维副词"},
                        {"text": "these transitional concerns", "role": "subject", "label": "回指第 2 段次要弊端"},
                        {"text": "are far eclipsed", "role": "verb", "label": "显式权重压倒被动谓语"},
                        {"text": "by the transformative efficiency and economic prosperity of digital trade", "role": "modifier", "label": "施事短语点出压倒性红利"},
                    ],
                    "zhTranslation": "然而，与数字贸易所带来的变革性效率与经济繁荣相比，这些过渡期隐忧远远黯然失色。",
                },
                "quickCheck": {
                    "question": "在第 3 段主导优势段开篇，作者计划主打「自动销售记录带来的更高税务透明度（wider tax transparency）」来压过前段的过渡期隐忧。下面哪一句过渡句精准亮出了这一主导优势？",
                    "options": [
                        "Nevertheless, these transitional concerns pale in comparison with the transformative speed of instant digital payments.",
                        "Nevertheless, these transitional concerns pale in comparison with the lower printing costs of replacing paper banknotes.",
                        "Nevertheless, these transitional concerns pale in comparison with the wider tax transparency of automated sales records.",
                    ],
                    "correctIndex": 2,
                    "why": "第三句以 Nevertheless... pale in comparison with 显式拉开权重落差，并精准主打自动销售记录的税务透明度；前两句主打的分别是即时支付速度与纸币印制成本。",
                },
            },
            {
                "slideId": "L5.10_s3",
                "badge": "复数指令 3/3",
                "headline": "留意题干复数 trap：advantageS & disadvantageS 如何在两段内优雅兼顾？",
                "explanation": "雅思官方评分细则提示：题干问 *advantages / disadvantages*（复数）时，如果全篇只写单一好处和单一坏处，在冲刺高分时易显得广度不足。\n- **紧凑四段解法**：不必拆碎段落，在主体段内先用 2 句深挖第 1 项核心优势，再用 **`Beyond + 动名词,`** 或 `Furthermore,` 丝滑引出第 2 维度优势，兼顾深度与复数广度。",
                "visualExample": {
                    "sentence": "Beyond speeding up daily retail payments, mobile finance unlocks unprecedented market access for small rural businesses.",
                    "highlights": [
                        {"text": "Beyond speeding up daily retail payments,", "role": "modifier", "label": "优雅带出第 1 重优势"},
                        {"text": "mobile finance", "role": "subject", "label": "核心议题主语"},
                        {"text": "unlocks", "role": "verb", "label": "核心积极动词"},
                        {"text": "unprecedented market access", "role": "object", "label": "递进展开第 2 重结构性优势"},
                        {"text": "for small rural businesses", "role": "modifier", "label": "受惠社会群体"},
                    ],
                    "zhTranslation": "除了加快日常零售支付外，移动金融还为乡村小微企业开启了史无前例的市场准入机会。",
                },
                "quickCheck": {
                    "question": "审读复数陷阱题 'Do the advantages of mobile finance outweigh its disadvantages?'。结合本页「题干为复数 advantageS，主体段须用 Beyond + 动名词 覆盖至少两项独立优势，不可只写单一好处」法则判断，下面哪一句只写了单一好处、未完成复数优势扩展？",
                    "options": [
                        "Beyond speeding up daily retail payments, mobile finance opens unprecedented market access for small rural businesses.",
                        "Mobile finance speeds up daily shop checkouts by letting urban customers tap smartphones at busy supermarket counters.",
                        "Beyond reducing cash storage losses, mobile finance opens simpler monthly bookkeeping tools for independent street vendors.",
                    ],
                    "correctIndex": 1,
                    "why": "面对复数 advantageS 须在段内展开两重独立好处；第二句仅描写了『加快超市结账速度』这一项单一优势，未作第二维度扩展；第一句与第三句均通过 Beyond + 动名词 紧凑串联了两重独立优势。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "entail",
                "syllables": ["en", "tail"],
                "morphemeTip": "2 音节及物动词，主重音在第 2 音节；源自古法语，意为必然涉及、需要承担某种步骤、成本或风险",
                "phonetic": "/ɪnˈteɪl/",
                "pos": "v.",
                "zh": "伴随，必然涉及（某种成本、步骤或风险）",
            },
            {
                "word": "transitional",
                "syllables": ["tran", "si", "tion", "al"],
                "morphemeTip": "transition(过渡期) + al(形容词后缀) ➔ 过渡期的、阶段性调整期间的（给弊端减重核心形容词）",
                "phonetic": "/trænˈzɪʃənl/",
                "pos": "adj.",
                "zh": "过渡期的，阶段性的",
            },
            {
                "word": "manageable",
                "syllables": ["man", "age", "a", "ble"],
                "morphemeTip": "manage(管控处理) + able(可…的) ➔ 可控的、易于通过管理化解的（给弊端减重核心形容词）",
                "phonetic": "/ˈmænɪdʒəbl/",
                "pos": "adj.",
                "zh": "可控的，易于管理化解的",
            },
            {
                "word": "transformative",
                "syllables": ["trans", "form", "a", "tive"],
                "morphemeTip": "transform(彻底变革) + ative(形容词后缀) ➔ 具有重大变革意义的（给核心优势加码高频词）",
                "phonetic": "/trænsˈfɔːmətɪv/",
                "pos": "adj.",
                "zh": "具有变革意义的，带来深刻积极改变的",
            },
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + precedent(先例) + ed ➔ 史无前例的、空前的",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的",
            },
            {
                "word": "prosperity",
                "syllables": ["pros", "per", "i", "ty"],
                "morphemeTip": "prosper(繁荣兴旺) + ity(名词后缀) ➔ 经济繁荣、富足兴旺（替换 making society rich）",
                "phonetic": "/prɒˈsperəti/",
                "pos": "n.",
                "zh": "繁荣，兴旺（常搭 economic prosperity）",
            },
            {
                "word": "eclipse",
                "syllables": ["e", "clipse"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节；比喻在分量或光彩上远远盖过、使……黯然失色（常被动 be eclipsed by）",
                "phonetic": "/ɪˈklɪps/",
                "pos": "v.",
                "zh": "使黯然失色，在分量上远远盖过",
            },
        ],
        "microReading": {
            "title": "无现金支付社会利弊显式称重论证段（Cashless Society Explicit Weighting）",
            "segments": [
                {"text": "Granted,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "replacing physical notes and coins", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entails", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "entail"},
                {"text": "transitional", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "transitional"},
                {"text": "difficulties for older citizens unfamiliar with phone wallets, alongside privacy worries about digital payment tracking.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Yet", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "both drawbacks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entirely", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "manageable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "manageable"},
                {"text": "through simple payment cards, basic offline backup machines, and strict national data protection laws.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these short-term difficulties", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eclipsed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "eclipse"},
                {"text": "by the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transformative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "transformative"},
                {"text": "speed of instant electronic payment, which cuts cash theft and brings", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unprecedented", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "unprecedented"},
                {"text": "commercial", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prosperity", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "prosperity"},
                {"text": "to rural and urban small traders.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Furthermore, clear digital sales records help small family shopkeepers qualify for low-interest business loans without using property as security, supporting wide regional growth that easily outweighs brief early trouble.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As long as central banks protect simple card and paper backup options during power cuts, electronic finance delivers overwhelmingly positive social returns across cities and rural towns alike.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "诚然，取代实体纸币与硬币会给不熟悉手机钱包的年长公民带来过渡期困难，同时伴随有关数字支付追踪的隐私担忧。但通过简易支付卡、基础离线备用机以及严格的国家数据保护法，这两项弊端依然完全可控。然而，与即时电子支付所具备的变革性速度相比，这些短期困难远远黯然失色——电子支付减少了现金盗窃，并为乡村与城市的小微商户带来了空前的商业繁荣。此外，清晰的数字销售记录帮助小型家庭店主在无需以房产作担保抵押的情况下申请低息商业贷款，推动了广泛的区域增长，其益处轻松超过短暂的初期困扰。只要各国央行在停电期间保障简易刷卡与纸质备用支付渠道，电子金融就能在城市与乡村城镇带来压倒性的积极社会回报。",
            "comprehensionCheck": {
                "question": "根据上面这篇无现金社会利弊称重范文，清晰的数字销售记录帮助小型家庭店主获得了哪一项具体金融便利？",
                "options": [
                    "低息商业营运贷款",
                    "免费电子收银设备",
                    "零费率跨行转账服务",
                ],
                "correctIndex": 0,
                "explanation": "原文第四句明确写道：“Furthermore, clear digital sales records help small family shopkeepers qualify for low-interest business loans without using property as security...”，即低息商业贷款。",
            },
            "source": self_src("L5.10_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管无现金支付给年长公民带来了过渡期风险，但社区培训使这些弊端保持可控。",
                "grammarHint": "复数主语 cashless payments 配复数动词 entail（排除单三 entails），名词 risks 前用形容词 transitional；主句 keeps + 宾语 + 形容词补语 manageable（排除副词 manageably）。",
                "chunks": [
                    "although cashless payments",
                    "entail transitional risks",
                    "for older citizens,",
                    "community training keeps",
                    "these drawbacks manageable",
                ],
                "distractorChunks": ["entails transition", "keeps manageably"],
                "fullSentence": "Although cashless payments entail transitional risks for older citizens, community training keeps these drawbacks manageable.",
                "source": self_src("L5.10_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "然而，与移动金融变革性的效率相比，这些轻微短板远远黯然失色。",
                "grammarHint": "短板是“被压过”须用被动语态 are far eclipsed by（排除主动分词 far eclipsing）；名词 efficiency 前须用形容词 transformative（排除副词 transformatively）。",
                "chunks": [
                    "nevertheless,",
                    "these minor shortcomings",
                    "are far eclipsed",
                    "by the transformative efficiency",
                    "of mobile finance",
                ],
                "distractorChunks": ["far eclipsing", "transformatively efficient"],
                "fullSentence": "Nevertheless, these minor shortcomings are far eclipsed by the transformative efficiency of mobile finance.",
                "source": self_src("L5.10_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，国际旅游业创造的长期经济繁荣远远超过其可控的环境成本。",
                "grammarHint": "Overall, + 复杂主语(the long-term economic prosperity generated by international tourism) + 单三谓语(far exceeds) + 宾语(its manageable environmental costs)。",
                "chunks": [
                    "overall,",
                    "the long-term economic prosperity",
                    "generated by international tourism",
                    "far exceeds",
                    "its manageable environmental costs",
                ],
                "distractorChunks": ["far exceed", "generating by"],
                "fullSentence": "Overall, the long-term economic prosperity generated by international tourism far exceeds its manageable environmental costs.",
                "source": self_src("L5.10_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "利弊权重题『过渡挑战可控 vs 复数双重红利（advantageS）压倒』逻辑链",
                "zhChain": ["尽管全球电商给当地小店带来过渡期调整挑战", "但数字化培训扶持使这些短期障碍保持可控", "且消费者实惠与贸易繁荣这两重复数优势（advantageS）远远盖过这些困难"],
                "sentenceTemplate": "Although global online retail [0] transitional challenges for local shops, digital training keeps them manageable and they are [1] by unprecedented consumer savings and trade prosperity.",
                "wordBank": ["entails", "eclipsed", "reconciles", "demolished"],
                "expectedSlots": ["entails", "eclipsed"],
                "fullModelSentence": "Although global online retail entails transitional challenges for local shops, digital training keeps them manageable and they are eclipsed by unprecedented consumer savings and trade prosperity.",
                "source": self_src("L5.10_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "inevitably involve extra expenses", "paraphrase": "entail certain costs", "zh": "必然伴随一定代价", "ruleType": "学术升级"},
                    {"stem": "temporary during a shift", "paraphrase": "transitional", "zh": "过渡期的，阶段性的", "ruleType": "近义替换"},
                    {"stem": "make small problems look unimportant", "paraphrase": "eclipse minor drawbacks", "zh": "使次要弊端显得微不足道", "ruleType": "释义改写"},
                    {"stem": "economic wealth and growth", "paraphrase": "economic prosperity", "zh": "经济繁荣兴旺", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.10_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 利弊权重题『显式压倒过渡 + 复数双重优势（advantageS）』主体段",
                "taskType": "task2_body",
                "prompt": "假设第 2 段已写完『线上国际学术会议缺少面对面茶歇闲聊的过渡期遗憾』，请撰写第 3 段主导优势段（70–100 词，参考词汇 long-haul flights 长途航班、carbon emissions 碳排放）：段首用 eclipsed 显式压过前段弊端，并严格回应第 3 张板书的复数 advantageS 要求，用 Furthermore / Beyond 递进展开『降低发展中国家学者参会门槛 + 削减航空碳排』两重独立优势。",
                "mustUse": ["eclipsed", "transformative"],
                "minWords": 60,
                "maxWords": 115,
                "modelParagraph": "Nevertheless, these manageable social limitations are far eclipsed by the transformative access and environmental advantages of virtual international conferences. Removing expensive long-haul flights, hotel bills, and complex visa procedures enables young researchers from universities in developing countries to share new findings alongside global peers on equal terms. Furthermore, moving annual scientific conferences online prevents thousands of tonnes of aviation carbon emissions each year, creating unprecedented cross-border academic cooperation at very low ecological cost.",
                "checklist": [
                    "段首即用 Nevertheless... are far eclipsed by... 完成显式天平倾斜过渡",
                    "段内通过 Furthermore 严格回应题干复数 advantageS，涵盖『学者平等参会 + 削减航空碳排』两重独立优势",
                    "用词准确地道（universities in developing countries / complex visa procedures），无英美混拼",
                ],
                "source": self_src("L5.10_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Advantages outweigh disadvantages 结构", "显式权重对比 eclipse", "利弊题 复数 advantages 写法"],
    },
    # =========================================================================
    # L5.11 (order 51): Task 2 大作文（六）报告类 Causes & Solutions 靶向闭环
    # =========================================================================
    {
        "lessonId": "L5.11",
        "stageId": "stage_5",
        "order": 51,
        "skillTag": "writing",
        "title": "Task 2 大作文（六）题型 4：报告类 Causes & Solutions / Effects —— 成因与靶向对策闭环",
        "subtitle": "严禁套用“我同意”模板！掌握「报告首段预告 + 主诱因叠加恶化 ⇄ 政府立法补贴与学校社区落地」一锁配一匙",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇公共健康、青少年犯罪或生态退化类报告型大作文，实现『两成因 ⇄ 两靶向对策』严密闭环",
        "source": self_src("L5.11"),
        "slides": [
            {
                "slideId": "L5.11_s1",
                "badge": "报告题禁令 1/3",
                "headline": "双问号报告题没人问你同不同意！首段须写「现象改写 + 成因与对策预告」",
                "explanation": "看清报告类题尾标志：*What are the **causes** of this problem and what **measures** can be taken to solve it?*\n- ❌ **套错模板**：首段写 *While some people agree with youth obesity, I disagree*（题干给出的是客观现象，不是观点争议！）；\n- ✅ **报告首段公式**：第 1 句改写社会痛点现象 + 第 2 句**功能预告句**：`This worrying trend is primarily attributable to commercial shifts, yet concerted policy measures can effectively curb it.`",
                "visualExample": {
                    "sentence": "This worrying trend is primarily attributable to commercial shifts, yet concerted policy measures can effectively curb it.",
                    "highlights": [
                        {"text": "This worrying trend", "role": "subject", "label": "回指首句社会痛点现象"},
                        {"text": "is", "role": "verb", "label": "前分句系动词"},
                        {"text": "primarily attributable to commercial shifts,", "role": "signal", "label": "高度概括第 2 段成因方向"},
                        {"text": "concerted policy measures", "role": "subject", "label": "后分句主语（预告协同对策）"},
                        {"text": "can effectively curb", "role": "verb", "label": "后分句核心谓语"},
                    ],
                    "zhTranslation": "这一令人担忧的趋势主要归因于商业转变，但多方协同的政策举措能够有效加以遏制。",
                },
                "quickCheck": {
                    "question": "遇到双问号报告题 'Why are fewer young people choosing science degrees, and how can this be addressed?'。结合本页「双问号报告题没人问你同不同意，首段严禁套用 agree/disagree 模板，而须预告成因与对策」铁律判断，下面哪一句首段主旨句错套了同意与否模板？",
                    "options": [
                        "This decline stems mainly from heavy course workloads and higher finance salaries, yet targeted school reforms can reverse it.",
                        "While I acknowledge the appeal of arts degrees, I strongly disagree with young students avoiding science courses in college.",
                        "This decline stems mainly from limited laboratory spaces and fewer rural schoolteachers, yet targeted campus budgets can reverse it.",
                    ],
                    "correctIndex": 1,
                    "why": "双问号报告题给出的是客观社会现象而非观点争议，第二句错套了 While I acknowledge... I strongly disagree... 的同意与否模板；第一句与第三句才是规范的『成因预告 + 对策预告』报告题首段功能句。",
                },
            },
            {
                "slideId": "L5.11_s2",
                "badge": "双重成因链 2/3",
                "headline": "第 2 段挖成因：拒绝机械 Reason 1 / Reason 2，用「首要归因 + 雪上加霜」递进",
                "explanation": "在 Causes 段深挖两个层面的诱因时，用这套**因果叠加骨架**替代机械编号：\n1. **首要根源**：`...is largely attributable to...` + 一句机制解释；\n2. **叠加催化剂**：**`This pressure is further compounded by...`**（这一问题因……而进一步恶化/雪上加霜）+ 一句具体后果。",
                "visualExample": {
                    "sentence": "Rising childhood obesity is largely attributable to aggressive fast-food marketing, a trend further compounded by fewer hours of outdoor play.",
                    "highlights": [
                        {"text": "Rising childhood obesity", "role": "subject", "label": "社会痛点主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "largely attributable to", "role": "signal", "label": "主要归因表语结构"},
                        {"text": "aggressive fast-food marketing,", "role": "object", "label": "介词 to 的宾语（成因 1）"},
                        {"text": "a trend further compounded by fewer hours of outdoor play", "role": "modifier", "label": "同位语递进成因 2"},
                    ],
                    "zhTranslation": "儿童肥胖率上升在很大程度上归因于激进的快餐营销，而户外活动时间减少使这一趋势雪上加霜。",
                },
                "quickCheck": {
                    "question": "结合本页「叠加催化剂：further compounded by」成因递进句式，若第 2 段已写出成因 1「城郊人口暴增拉长高峰通勤耗时」，接下来叠加成因 2「繁忙干线铁路信号老化」，应选用哪一句？",
                    "options": [
                        "This urban travel delay is further compounded by outdated railway signals along busy commuter routes.",
                        "This financial pressure is further compounded by rigid workplace rules that discourage parental leave.",
                        "This housing shortage is further compounded by slow building approvals across expanding coastal towns.",
                    ],
                    "correctIndex": 0,
                    "why": "第一句使用 This urban travel delay is further compounded by... 精准叠加了『干线铁路信号老化』这一第二成因；后两句叠加的分别是职场育儿假规则与沿海建房审批问题。",
                },
            },
            {
                "slideId": "L5.11_s3",
                "badge": "靶向开药 3/3",
                "headline": "第 3 段开对策：戒掉空话“提高意识”！必须「一锁配一匙 + 明确施策主体」",
                "explanation": "对策段拿高分的铁律是**第 2 段写了哪两把锁，第 3 段就精确配哪两把钥匙**，并绑定明确主体（注意 `legislate` 作不及物动词常搭 `legislate against...`）：\n- 🔑 **商业营销或污染诱因 ➔ 政府立法者（Lawmakers）**：`legislate against...`（立法限制）+ `act as a strong financial deterrent`（形成强有力经济威慑）+ `subsidise`（补贴健康或绿色替代品）；\n- 🔑 **校园或社区诱因 ➔ 学校与市政部门（Schools / Councils）**：`implement mandatory daily sport` / `install recycling stations`。",
                "visualExample": {
                    "sentence": "To tackle these root causes, lawmakers should legislate against sugary-drink adverts while schools implement mandatory daily sport.",
                    "highlights": [
                        {"text": "To tackle these root causes,", "role": "signal", "label": "回扣前段成因的目的状语"},
                        {"text": "lawmakers", "role": "subject", "label": "具体施策主体 1"},
                        {"text": "should legislate", "role": "verb", "label": "不及物核心谓语（搭 against）"},
                        {"text": "against sugary-drink adverts", "role": "modifier", "label": "靶向破解成因 1"},
                        {"text": "while schools implement mandatory daily sport", "role": "modifier", "label": "while 对比从句（主体 2 破成因 2）"},
                    ],
                    "zhTranslation": "为根治这些根本诱因，立法者应立法限制含糖饮料广告，同时学校应落实每日强制体育锻炼。",
                },
                "quickCheck": {
                    "question": "若第 2 段分析沿海海洋塑料治理滞后的两大成因是「海洋监测科研经费短缺」与「中学理科课程缺少海洋污染教学」，下面哪一组塑料治理对策与这两大成因实现了「一锁配一匙」精准闭环？",
                    "options": [
                        "Lawmakers should tax single-use plastic cutlery while municipal councils install sorting bins across residential estates.",
                        "Lawmakers should ban plastic carrier bags in supermarkets while coastal councils clear washed-up bottles from public beaches.",
                        "Lawmakers should fund marine research centres while secondary schools add ocean pollution lessons to science courses.",
                    ],
                    "correctIndex": 2,
                    "why": "第三句两把钥匙严丝合缝对应题干两把锁：资助海洋研究中心（破科研经费短缺成因 1）+ 中学理科增设海洋污染课程（破课程教学缺失成因 2）；前两句针对的分别是外卖餐具垃圾与超市塑料袋/海滩漂浮瓶。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "attributable",
                "syllables": ["at", "trib", "u", "ta", "ble"],
                "morphemeTip": "5 音节形容词，主重音在第 2 音节；意为可归因于……的，固定搭配 be primarily attributable to",
                "phonetic": "/əˈtrɪbjətəbl/",
                "pos": "adj.",
                "zh": "可归因于…的（搭 be attributable to）",
            },
            {
                "word": "compound",
                "syllables": ["com", "pound"],
                "morphemeTip": "2 音节动词，作动词时主重音在第 2 音节 /kəmˈpaʊnd/；意为使负面问题雪上加霜（常被动 be compounded by）",
                "phonetic": "/kəmˈpaʊnd/",
                "pos": "v.",
                "zh": "使恶化，使雪上加霜（搭 be compounded by）",
            },
            {
                "word": "legislate",
                "syllables": ["leg", "is", "late"],
                "morphemeTip": "3 音节动词，主重音在首音节；常作不及物动词搭配 legislate against / for（立法限制或支持），不直接接税费宾语",
                "phonetic": "/ˈledʒɪsleɪt/",
                "pos": "v.",
                "zh": "立法，制定法律（搭 legislate against）",
            },
            {
                "word": "subsidise",
                "syllables": ["sub", "si", "dise"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；英式拼写 -ise，意为由政府提供财政补贴以降低民众使用成本",
                "phonetic": "/ˈsʌbsɪdaɪz/",
                "pos": "v.",
                "zh": "给…发放补贴，资助",
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为落地实施、贯彻执行政策、改革或课程（搭 implement reforms / policies）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，贯彻执行（搭 implement policies/reforms）",
            },
            {
                "word": "deterrent",
                "syllables": ["de", "ter", "rent"],
                "morphemeTip": "3 音节可数名词，主重音在第 2 音节；意为威慑手段或因素（常搭 act as a strong financial / legal deterrent）",
                "phonetic": "/dɪˈterənt/",
                "pos": "n.",
                "zh": "威慑手段，震慑因素",
            },
            {
                "word": "concerted",
                "syllables": ["con", "cert", "ed"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节；意为多方协同一致的、共同筹划的（报告题常搭 concerted efforts / action）",
                "phonetic": "/kənˈsɜːtɪd/",
                "pos": "adj.",
                "zh": "协同一致的，共同筹划的（搭 concerted efforts）",
            },
        ],
        "microReading": {
            "title": "青少年肥胖成因预告与靶向对策示范（Youth Obesity Causes & Targeted Remedies）",
            "segments": [
                {"text": "Childhood weight gain across modern cities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is primarily", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "attributable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "attributable"},
                {"text": "to widespread advertising of cheap sweet snacks and soft drinks, a health problem further", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "compounded", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "compound"},
                {"text": "by heavy exam timetables that reduce outdoor play after school.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Addressing these twin causes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "requires", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concerted", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "concerted"},
                {"text": "action from national lawmakers and local schools rather than vague public slogans.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First, national lawmakers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "legislate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "legislate"},
                {"text": "against daytime junk-food adverts targeting children", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and place taxes on sweet drinks as a clear financial", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deterrent,", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "deterrent"},
                {"text": "while using those funds to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "subsidise", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "subsidise"},
                {"text": "fresh fruit and balanced school lunches.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "At the same time, school boards must", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "one required hour of daily campus sport", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so young people stay active and build lasting exercise habits.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When fair food pricing supports healthy diets outside school gates while daily sport protects physical fitness inside schools, cities can reduce youth health risks steadily.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "现代城市儿童体重上升主要归因于廉价甜味零食和软饮料的广泛广告宣传，而繁重的考试时间表减少了课后户外玩耍，使这一健康问题雪上加霜。解决这两大诱因需要国家立法者与地方学校采取协同一致的行动，而非空泛的宣传口号。首先，国家立法者应立法限制针对儿童的日间垃圾食品广告，并对含糖饮料征税以形成明确的经济威慑，同时利用这笔资金补贴新鲜水果和均衡的校园午餐。与此同时，学校委员会必须落实每天一小时的校园体育锻炼，让青少年保持活力并养成持久的运动习惯。当合理的食品定价在校门外支持健康饮食，同时每日体育活动在校门内保障身体健康时，城市便能稳步降低青少年的健康风险。",
            "comprehensionCheck": {
                "question": "根据上面这篇报告类范文，除国家立法者对含糖饮料征税外，文中要求各地校董会（school boards）在校园内落实哪一项日常健康举措？",
                "options": [
                    "提供免费新鲜水果与均衡校园午餐",
                    "安排每天一小时的必修校园体育课",
                    "开设每周一次的学生营养与厨艺课",
                ],
                "correctIndex": 1,
                "explanation": "原文第四句明确写道：“At the same time, school boards must implement one required hour of daily campus sport so young people stay active and build lasting exercise habits.”，即每天一小时的必修校园体育课；新鲜水果与均衡午餐则是由国家立法者的含糖饮料税收入提供补贴。",
            },
            "source": self_src("L5.11_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "（报告题首段功能预告，严禁套用 agree/disagree）这一令人担忧的趋势主要归因于商业转变，但多方协同的政策举措能够有效加以遏制。",
                "grammarHint": "对应第 1 张板书「双问号报告题首段预告成因与对策、严禁套用 I strongly agree with」：This worrying trend is primarily attributable to..., + yet concerted policy measures can effectively curb it。",
                "chunks": [
                    "this worrying trend",
                    "is primarily attributable to",
                    "commercial shifts,",
                    "yet concerted policy measures",
                    "can effectively curb it",
                ],
                "distractorChunks": ["I strongly agree with", "attributable for commercial"],
                "fullSentence": "This worrying trend is primarily attributable to commercial shifts, yet concerted policy measures can effectively curb it.",
                "source": self_src("L5.11_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "（第 2 段成因递进：首要归因 + 雪上加霜）儿童肥胖率上升主要归因于激进的快餐广告，而校园体育缩水使这一趋势雪上加霜。",
                "grammarHint": "对应第 2 张板书「首要归因 attributable to + 叠加催化剂 further compounded by」：主语 + is largely attributable to + 名词短语 1, + 同位语挂件(a trend further compounded by reduced school sport)。",
                "chunks": [
                    "rising childhood obesity",
                    "is largely attributable to",
                    "aggressive fast-food advertising,",
                    "a trend further compounded",
                    "by reduced school sport",
                ],
                "distractorChunks": ["attributable for", "compounding with"],
                "fullSentence": "Rising childhood obesity is largely attributable to aggressive fast-food advertising, a trend further compounded by reduced school sport.",
                "source": self_src("L5.11_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "为根治这些根本诱因，立法者应立法限制垃圾食品广告，同时为低收入家庭补贴新鲜水果。",
                "grammarHint": "legislate 为不及物动词固定搭 against（不写 legislate laws）；主语 lawmakers 为主动发出补贴动作，故 while 后用现在分词 subsidising（排除表被动的 while subsidised）。",
                "chunks": [
                    "to tackle these root causes, lawmakers",
                    "should legislate",
                    "against junk-food adverts",
                    "while subsidising fresh fruit",
                    "for low-income families",
                ],
                "distractorChunks": ["legislate laws", "while subsidised"],
                "fullSentence": "To tackle these root causes, lawmakers should legislate against junk-food adverts while subsidising fresh fruit for low-income families.",
                "source": self_src("L5.11_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "报告类大作文『首要归因 + 雪上加霜叠加 ⇄ 立法威慑对策』闭环",
                "zhChain": ["网络金融诈骗在很大程度上归因于数据保护薄弱", "公众防范意识不足使这一问题雪上加霜", "因此立法者必须制定清晰的隐私保护规则以形成强有力的法律威慑"],
                "sentenceTemplate": "Online financial fraud is largely [0] to weak data protection and further [1] by low public awareness, so lawmakers must pass clear privacy rules as a strong legal deterrent.",
                "wordBank": ["attributable", "compounded", "concerted", "shortcoming"],
                "expectedSlots": ["attributable", "compounded"],
                "fullModelSentence": "Online financial fraud is largely attributable to weak data protection and further compounded by low public awareness, so lawmakers must pass clear privacy rules as a strong legal deterrent.",
                "source": self_src("L5.11_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "is mainly caused by", "paraphrase": "is primarily attributable to", "zh": "主要归因于…", "ruleType": "学术升级"},
                    {"stem": "made even worse by", "paraphrase": "further compounded by", "zh": "因…而进一步恶化", "ruleType": "学术升级"},
                    {"stem": "put new policies into practice", "paraphrase": "implement new policies", "zh": "落地实施新政策", "ruleType": "近义替换"},
                    {"stem": "joint action by multiple groups", "paraphrase": "concerted efforts", "zh": "多方协同一致的努力", "ruleType": "释义改写"},
                ],
                "source": self_src("L5.11_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 报告题『一锁配一匙』三方协同靶向对策段产出",
                "taskType": "task2_body",
                "prompt": "针对『城市一次性外卖塑料垃圾激增（成因 1：平台默认免费附赠塑料餐具；成因 2：写字楼与社区缺乏便捷分类回收设施）』，撰写第 3 段靶向解决对策段（70–100 词，参考词汇 revenue 财政收入、labelled 带标签的），明确立法者、外卖平台与市政物业各自职责。",
                "mustUse": ["legislate", "deterrent"],
                "minWords": 60,
                "maxWords": 115,
                "modelParagraph": "Tackling these twin root causes of urban takeaway plastic waste requires concerted action from national lawmakers, delivery platforms, and local councils. First, authorities should legislate against free single-use plastic cutlery and require delivery platforms to charge a small fee as a clear financial deterrent. Governments can then use that fee revenue to subsidise paper or reusable food boxes for small restaurants. Simultaneously, local councils and office managers must install clearly labelled recycling bins beside building entrances so busy workers can sort containers easily.",
                "checklist": [
                    "拒绝空泛『提高环保意识』口号，两项对策分别精确对应免费餐具与回收设施不足两大成因",
                    "明确绑定了三方责任主体（authorities / delivery platforms / local councils and office managers）",
                    "准确运用不及物搭配 legislate against 与 install clearly labelled recycling bins，零语法硬伤",
                ],
                "source": self_src("L5.11_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Causes and Solutions 结构", "报告类大作文 首段怎么写", "be attributable to 归因句型"],
    },
    # =========================================================================
    # L5.12 (order 52): Task 2 大作文（七）八大领域万能辐射网与第 5 阶通关考
    # =========================================================================
    {
        "lessonId": "L5.12",
        "stageId": "stage_5",
        "order": 52,
        "skillTag": "writing",
        "title": "Task 2 大作文（七）八大领域万能辐射网 & 第 5 阶通关考",
        "subtitle": "拒绝死背上百篇范文！用「财政公平/社会凝聚/预防优先/生态可持续」四大底层逻辑 + 无痕指代通杀跨界新题",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台开启 40 分钟倒计时独立完成 1 篇跨界新题盲打模考，并用 CC 无痕指代与 GRA 清单自检",
        "source": self_src("L5.12"),
        "slides": [
            {
                "slideId": "L5.12_s1",
                "badge": "万能辐射网 1/3",
                "headline": "碰到“太空探索/小语种保护/艺术拨款”冷门题不慌！四大底层价值引擎秒破题",
                "explanation": "雅思八大核心写作领域看似庞杂，底层论证其实归结为 **4 颗通用价值引擎**：\n1. **财政机会成本（Fiscal Priority）**：税收有限，应优先划拨（`allocate ... to`）给医疗教育等紧迫民生，保障公平获取（`equitable access`）；\n2. **社会凝聚（Social Cohesion）**：公共图书馆、老街与文化活动维系市民认同，培育更具凝聚力的社区（`cohesive society`）；\n3. **预防胜于补救（Prevention > Cure）**：前端资助健康筛查与技能培训，从源头缓和（`mitigate`）医院挤兑与失业风险；\n4. **长远可持续（Sustainability）**：平衡短期商业收益与长期生态与社会可持续性（`sustainable development`）。",
                "visualExample": {
                    "sentence": "Allocating public tax revenue to free community museums preserves cultural identity and fosters a cohesive urban society.",
                    "highlights": [
                        {"text": "Allocating public tax revenue to free community museums", "role": "subject", "label": "动名词单数主语（搭介词 to）"},
                        {"text": "preserves", "role": "verb", "label": "单数谓语 1"},
                        {"text": "cultural identity", "role": "object", "label": "文化认同宾语"},
                        {"text": "fosters", "role": "verb", "label": "并列单数谓语 2"},
                        {"text": "a cohesive urban society", "role": "object", "label": "社会凝聚宾语"},
                    ],
                    "zhTranslation": "将公共税收划拨给免费社区博物馆，能够保存文化认同并培育有凝聚力的城市社会。",
                },
                "quickCheck": {
                    "question": "考场抽到公共财政题 'Governments should stop funding national sports stadiums and spend all public money on schools instead.'，下面哪一句巧妙调用了「财政公平 + 社会凝聚与健康预防」两大底层引擎？",
                    "options": [
                        "While public healthcare demands equitable tax funding, satellite research also creates weather forecasts that aid farming and disaster relief.",
                        "While public transport demands equitable tax funding, municipal art galleries also foster local cultural identity and attract seasonal visitors.",
                        "While public schools demand equitable tax funding, national sports stadiums also encourage youth exercise and unite regional communities.",
                    ],
                    "correctIndex": 2,
                    "why": "第三句同时调用财政公平引擎（equitable tax funding for public schools）与健康预防/社会凝聚引擎（youth exercise and unite regional communities），精准回应体育场与学校拨款题；前两句对应的分别是太空探索与艺术馆拨款题。",
                },
            },
            {
                "slideId": "L5.12_s2",
                "badge": "无痕指代 2/3",
                "headline": "CC（连贯与衔接）跃迁分水岭：用「Such + 概括名词」替代机械 Firstly / Secondly",
                "explanation": "通篇句首堆砌 `Firstly... Secondly... Moreover...` 容易显得连接机械。高分 CC 讲究**无痕指代衔接（Cohesive Referencing）**：\n用 **`Such preventive investment...` / `This rapid shift...` / `Left unchecked, such misinformation...`** 将前一句整件事浓缩打包为下一句主语，句间咬合严密自然。",
                "visualExample": {
                    "sentence": "False health rumours proliferate rapidly online; left unchecked, such misinformation proves deeply detrimental to public vaccination campaigns.",
                    "highlights": [
                        {"text": "False health rumours", "role": "subject", "label": "前句核心概念主语"},
                        {"text": "proliferate", "role": "verb", "label": "不及物动词（迅速泛滥）"},
                        {"text": "such misinformation", "role": "subject", "label": "Such 无痕指代主语"},
                        {"text": "proves", "role": "verb", "label": "系动词"},
                        {"text": "deeply detrimental to public vaccination campaigns", "role": "signal", "label": "有害后果表语结构"},
                    ],
                    "zhTranslation": "虚假健康谣言在网上迅速泛滥；若放任不管，此类不实信息会对公共疫苗接种行动造成严重危害。",
                },
                "quickCheck": {
                    "question": "前一句写道：'Secondary schools are adding hands-on career workshops for sixteen-year-old pupils.' 结合本页「Such + 概括名词短语」无痕指代衔接法，下面哪一句最精准地回指了前句内容？",
                    "options": [
                        "Such green transport investment not only cuts urban air pollution but also encourages healthy daily cycling.",
                        "Such early career workshops not only guide teenagers towards useful skills but also lower youth unemployment.",
                        "Such strict data privacy laws not only shield online shoppers from fraud but also strengthen consumer confidence.",
                    ],
                    "correctIndex": 1,
                    "why": "Such early career workshops 精准浓缩回指前一句『为十六岁中学生增设实操职业工坊』；其余两句分别回指绿色交通投资与数据隐私立法。",
                },
            },
            {
                "slideId": "L5.12_s3",
                "badge": "第 5 阶验收 3/3",
                "headline": "第 5 阶句法终极铁律：动名词主语配单数谓语、不及物零被动、分号终结逗号粘连",
                "explanation": "把保障写作 GRA 7.0+ 的三条铁律固化为写作肌肉记忆：\n1. **动名词短语作主语 = 第三人称单数**：`Allocating public funds to rural clinics **mitigates**...`（注意英式标准搭配 `allocate ... to`）；\n2. **不及物动词零被动**：`proliferate / plummet / fluctuate / stem from` 绝不写成被动语态；\n3. **告别 Comma Splice**：两独立主谓句之间须用**分号 `;`** 或并列/从属连词，也可用副词+分词结果状语（`, thereby -ing`），绝不能只用逗号硬粘两个独立句。",
                "visualExample": {
                    "sentence": "Allocating tax revenue to preventive healthcare mitigates hospital crowding and builds a sustainable medical system.",
                    "highlights": [
                        {"text": "Allocating tax revenue to preventive healthcare", "role": "subject", "label": "动名词短语单数主语"},
                        {"text": "mitigates", "role": "verb", "label": "单数谓语 1（必加 -s）"},
                        {"text": "hospital crowding", "role": "object", "label": "宾语 1"},
                        {"text": "builds", "role": "verb", "label": "并列单数谓语 2（必加 -s）"},
                        {"text": "a sustainable medical system", "role": "object", "label": "宾语 2"},
                    ],
                    "zhTranslation": "将税收收入划拨给预防性医疗保健，能够减轻医院拥挤并构建可持续的医疗体系。",
                },
                "quickCheck": {
                    "question": "下面三句均语法规范。哪一句集中示范了本页第 2、3 条铁律「不及物动词 proliferate 零被动 + 用分号连接两独立句告别逗号粘连」？",
                    "options": [
                        "False health rumours proliferate rapidly online; left unchecked, they weaken trust in public doctors.",
                        "Allocating public funds to rural broadband bridges the digital divide and fosters equitable learning.",
                        "Although modern cities expand public transit networks, rural commuters still face steep travel costs.",
                    ],
                    "correctIndex": 0,
                    "why": "第一句使用不及物动词 proliferate（零被动）并用分号连接两个独立主谓句以杜绝逗号粘连；第二句示范动名词短语作单数主语，第三句示范 Although 让步从句。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "allocate",
                "syllables": ["al", "lo", "cate"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为划拨、分配资金或资源（英式标准搭配 allocate public funds to）",
                "phonetic": "/ˈæləkeɪt/",
                "pos": "v.",
                "zh": "划拨，分配（常搭 allocate public funds to...）",
            },
            {
                "word": "mitigate",
                "syllables": ["mit", "i", "gate"],
                "morphemeTip": "3 音节及物动词，主重音在首音节；意为减轻、缓和负面风险、拥挤或灾害冲击",
                "phonetic": "/ˈmɪtɪɡeɪt/",
                "pos": "v.",
                "zh": "减轻，缓和（负面冲击或风险）",
            },
            {
                "word": "equitable",
                "syllables": ["eq", "ui", "ta", "ble"],
                "morphemeTip": "4 音节形容词，主重音在首音节；意为公平合理的、普惠兼顾弱势群体的（常搭 equitable access）",
                "phonetic": "/ˈekwɪtəbl/",
                "pos": "adj.",
                "zh": "公平合理的，普惠公正的",
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节；由 sustain + able 构成，意为长远可持续的、稳健的",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，长久稳健的",
            },
            {
                "word": "cohesive",
                "syllables": ["co", "he", "sive"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节；修饰社区或社会意为有凝聚力的，修饰文章意为连贯紧凑的",
                "phonetic": "/kəʊˈhiːsɪv/",
                "pos": "adj.",
                "zh": "有凝聚力的；连贯紧凑的",
            },
            {
                "word": "proliferate",
                "syllables": ["pro", "lif", "er", "ate"],
                "morphemeTip": "4 音节不及物动词，主重音在第 2 音节；意为迅速激增、蔓延扩散（不及物，绝不写被动语态）",
                "phonetic": "/prəˈlɪfəreɪt/",
                "pos": "v.",
                "zh": "激增，迅速扩散蔓延（不及物）",
            },
            {
                "word": "detrimental",
                "syllables": ["det", "ri", "men", "tal"],
                "morphemeTip": "detriment(损害) + al(形容词后缀) ➔ 有害的、不利的（替换低阶 bad/harmful，搭 be detrimental to）",
                "phonetic": "/ˌdetrɪˈmentl/",
                "pos": "adj.",
                "zh": "有害的，不利的（搭 be detrimental to）",
            },
        ],
        "microReading": {
            "title": "预防性医疗财政倾斜与无痕指代论证段（Preventive Healthcare Fiscal Priority）",
            "segments": [
                {"text": "Allocating", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "allocate"},
                {"text": "a higher share of national tax revenue to local preventive healthcare and food education", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "builds", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a far more", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sustainable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "public health system than spending budgets only on late-stage hospital surgery.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "avoidable heart and weight conditions linked to inactive routines and poor diets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proliferate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "proliferate"},
                {"text": "rapidly across ageing urban populations;", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "left unchecked,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this surge in illness", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deeply", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detrimental", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "detrimental"},
                {"text": "to busy emergency wards and state medical funds.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By funding free local clinics, routine vaccine drives, and safe walking trails, governments effectively", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mitigate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "mitigate"},
                {"text": "long-term illness", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before costly hospital treatment becomes necessary.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently, early care guarantees", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "equitable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "equitable"},
                {"text": "primary protection for low-income families while supporting a healthier, more", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cohesive", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "cohesive"},
                {"text": "and productive society.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In financial terms, every pound invested in early health checks saves several pounds in emergency care years later, preserving hospital beds for sudden accidents while extending active retirement.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "将更高比例的国家税收划拨给地方预防性医疗和饮食教育，比把预算仅仅花在晚期医院外科手术上更能构建长远可持续的公共卫生体系。如今，与缺乏运动和不良饮食相关的可避免心脏与体重疾病在老龄化城市人口中迅速蔓延；若放任不管，这一疾病激增将对繁忙的急诊病房与国家医疗资金造成严重危害。通过资助免费社区诊所、常规疫苗接种行动和安全步行道，政府能够在昂贵的住院治疗成为必要之前有效缓和长期疾病的发展。因此，早期关怀既保障了低收入家庭享有公平合理的初级健康保护，又支持了一个更健康、更具凝聚力且更富生产力的社会。从财政角度看，投入早期健康检查的每一英镑，都能在数年后的急救治疗中节省数英镑，从而为突发意外留出医院床位并延长积极健康的退休生活。",
            "comprehensionCheck": {
                "question": "根据上面这段第 5 阶收官示范文，末句指出投入早期健康检查所节省的医疗资源，可为哪一类紧急情况保留宝贵的医院床位？",
                "options": [
                    "季节性传染病",
                    "复杂外科手术",
                    "突发意外事故",
                ],
                "correctIndex": 2,
                "explanation": "原文末句明确写道：“...preserving hospital beds for sudden accidents while extending active retirement.”，即为突发意外事故保留医院床位。",
            },
            "source": self_src("L5.12_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "将更多公共税收划拨给预防性医疗，能够减轻医院拥挤并促进公平的社区健康。",
                "grammarHint": "动名词单数主语(Allocating more public tax revenue to preventive healthcare) + 并列单三谓语(mitigates... and supports...)。",
                "chunks": [
                    "allocating more public tax revenue",
                    "to preventive healthcare",
                    "mitigates hospital crowding",
                    "and supports equitable",
                    "community health",
                ],
                "distractorChunks": ["mitigate hospital", "equitably community"],
                "fullSentence": "Allocating more public tax revenue to preventive healthcare mitigates hospital crowding and supports equitable community health.",
                "source": self_src("L5.12_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "虚假健康谣言在网上迅速泛滥；若放任不管，此类不实信息对公众信任极为有害。",
                "grammarHint": "proliferate 为不及物动词绝无被动（排除 are proliferated）；分号连接两独立句，后句系动词 proves 后须接形容词 detrimental 作表语（排除副词 detrimentally）。",
                "chunks": [
                    "false health rumours",
                    "proliferate rapidly online;",
                    "left unchecked,",
                    "such misinformation",
                    "proves deeply detrimental to public trust",
                ],
                "distractorChunks": ["are proliferated", "detrimentally to"],
                "fullSentence": "False health rumours proliferate rapidly online; left unchecked, such misinformation proves deeply detrimental to public trust.",
                "source": self_src("L5.12_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "资助免费地方博物馆既能保护文化遗产，又能构建更具凝聚力和可持续性的城市。",
                "grammarHint": "动名词单数主语(Funding free local museums) + preserves cultural heritage + and builds a more cohesive and sustainable city。",
                "chunks": [
                    "funding free local museums",
                    "preserves cultural heritage",
                    "and builds",
                    "a more cohesive",
                    "and sustainable city",
                ],
                "distractorChunks": ["preserve cultural", "cohesively city"],
                "fullSentence": "Funding free local museums preserves cultural heritage and builds a more cohesive and sustainable city.",
                "source": self_src("L5.12_d2"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "跨领域迁移：城乡教育资源公平分配引擎",
                "zhChain": ["选择将公共资金划拨给偏远乡村数字课堂", "能够有效缓解乡村师资短缺问题", "从而确保偏远乡村儿童享有更加公平合理的学习机会"],
                "sentenceTemplate": "Choosing to [0] public funds to rural digital classrooms eases rural teacher shortages and ensures more [1] learning opportunities for children in remote villages.",
                "wordBank": ["allocate", "equitable", "proliferate", "detrimental"],
                "expectedSlots": ["allocate", "equitable"],
                "fullModelSentence": "Choosing to allocate public funds to rural digital classrooms eases rural teacher shortages and ensures more equitable learning opportunities for children in remote villages.",
                "source": self_src("L5.12_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "assign government money to", "paraphrase": "allocate public funds to", "zh": "将公共资金划拨给…", "ruleType": "学术升级"},
                    {"stem": "reduce severe disaster risks", "paraphrase": "mitigate disaster risks", "zh": "减轻缓和灾害风险", "ruleType": "近义替换"},
                    {"stem": "harmful and damaging to", "paraphrase": "detrimental to", "zh": "对…有害/不利", "ruleType": "学术升级"},
                    {"stem": "multiply and spread wildly", "paraphrase": "proliferate rapidly", "zh": "迅速激增蔓延", "ruleType": "学术升级"},
                ],
                "source": self_src("L5.12_d4"),
            },
            {
                "kind": "paragraph_writing",
                "title": "Task 2 第 5 阶通关考：财政拨款引擎 + Such 无痕指代主体段",
                "taskType": "task2_body",
                "prompt": "针对政府预算题『Governments should fund free public libraries and local arts centres rather than spending all cultural budgets on national stadiums.』，撰写一段约 85 词的主体论证段，运用动名词单数主语、Such + 概括名词无痕指代以及公平凝聚力引擎。",
                "mustUse": ["allocate", "cohesive"],
                "minWords": 60,
                "maxWords": 115,
                "modelParagraph": "Choosing to allocate local tax revenue to free public libraries and neighbourhood arts centres delivers far wider public value than spending cultural budgets only on large national stadiums. While major sports arenas host occasional costly events that many working families cannot afford, local reading rooms provide quiet study spaces, free digital skills courses, and community exhibitions throughout the year. Such accessible cultural investment mitigates learning gaps for low-income teenagers and brings different age groups together, building a noticeably more equitable and cohesive city.",
                "checklist": [
                    "动名词短语作主语（Choosing to allocate...）后核心谓语严守第三人称单数（delivers），且搭配英式 allocate ... to",
                    "段内运用 Such accessible cultural investment 实现无痕指代衔接，无机械 Firstly/Secondly 堆砌",
                    "用词精准自然、无逗号粘连句，完整体现公平与社区凝聚力引擎",
                ],
                "source": self_src("L5.12_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 万能论证引擎", "雅思写作 7.5分 指代衔接 Such", "政府投资类大作文 论证思路"],
    },
]


# =============================================================================
# Deterministic Preflight Verifier
# =============================================================================

SCRIPTS_DIR = Path(__file__).resolve().parents[2]
QUALITY_DIR = Path(__file__).resolve().parents[1] / "quality"


def _load_banned_re_from_lint() -> re.Pattern[str]:
    """Extract the official L-BANNED regex from scripts/lint_content.py without duplicating banned literals here."""
    lint_src = (SCRIPTS_DIR / "lint_content.py").read_text(encoding="utf-8")
    m = re.search(r'banned_re\s*=\s*re\.compile\(\s*r"([^"]+)"\s*\)', lint_src)
    if not m:
        raise RuntimeError("Could not locate banned_re in scripts/lint_content.py")
    return re.compile(m.group(1))


def run_preflight() -> int:
    sys.path.insert(0, str(SCRIPTS_DIR))
    sys.path.insert(0, str(QUALITY_DIR))

    import build_v6_curriculum as bv6  # noqa: E402
    import lint_content as lc  # noqa: E402
    import objective_metrics as om  # noqa: E402

    cmu = om.load_cmudict()
    cefr = om.load_cefr_map()
    wl = json.loads((QUALITY_DIR / "affix_whitelist.json").read_text(encoding="utf-8"))
    prefixes = {p.rstrip("-").lower() for p in wl["prefixes"]}
    suffixes = {s.lstrip("-").lower() for s in wl["suffixes"]}
    roots = {r.lower() for r in wl["roots"]}
    known_words = set(cmu.keys()) | set(cefr.keys())
    banned_re = _load_banned_re_from_lint()
    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")

    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []
    mr_wcs: List[int] = []
    sent_lens: List[int] = []
    qc_ci: Counter[int] = Counter()
    cc_ci: Counter[int] = Counter()
    qc_len_unique_max = 0
    cc_len_unique_max = 0
    total_drills = 0

    if len(STAGE_5_V71_LESSONS) != 12:
        errors.append(f"[COUNT] Expected 12 lessons, got {len(STAGE_5_V71_LESSONS)}")

    expected_meta = {
        "L5.1": (41, "writing", "writing_task1", 35, 90),
        "L5.2": (42, "writing", "writing_task1", 35, 95),
        "L5.3": (43, "writing", "writing_task1", 35, 95),
        "L5.4": (44, "writing", "writing_task1", 35, 90),
        "L5.5": (45, "writing", "writing_task1", 35, 90),
        "L5.6": (46, "writing", "writing_task2", 35, 95),
        "L5.7": (47, "writing", "writing_task2", 35, 95),
        "L5.8": (48, "writing", "writing_task2", 35, 95),
        "L5.9": (49, "writing", "writing_task2", 35, 95),
        "L5.10": (50, "writing", "writing_task2", 35, 90),
        "L5.11": (51, "writing", "writing_task2", 35, 95),
        "L5.12": (52, "writing", "writing_task2", 35, 100),
    }

    for l in STAGE_5_V71_LESSONS:
        lid = l["lessonId"]
        if lid not in expected_meta:
            errors.append(f"[META] Unexpected lessonId {lid}")
        else:
            exp = expected_meta[lid]
            got = (l["order"], l["skillTag"], l["arenaJumpModule"], l["estimatedMinutes"], l["practiceMinutes"])
            if got != exp:
                errors.append(f"[META] {lid} mismatch: got {got} != expected {exp}")

        # Source check
        for label, obj in [(lid, l), (f"{lid}/mr", l["microReading"])]:
            src = obj.get("source")
            if not isinstance(src, dict) or src.get("origin") != "self_generated" or src.get("license") != "CC-BY-SA-4.0":
                errors.append(f"[SOURCE] {label} invalid source: {src!r}")

        # 1. Vocab syllables, stress, morpheme whitelist
        glossed = set()
        if len(l["vocabWords"]) != 7:
            errors.append(f"[VOCAB] {lid} has {len(l['vocabWords'])} vocabWords (expected 7)")
        for v in l["vocabWords"]:
            w = v["word"].strip()
            wl_w = w.lower()
            glossed.add(wl_w)
            if "".join(v["syllables"]).lower() != wl_w.replace("-", "").replace("'", ""):
                errors.append(f"[SYL_JOIN] {lid} {w}: {v['syllables']}")
            variants = []
            for c in om.uk_to_us_candidates(wl_w):
                if c in cmu:
                    variants.extend(cmu[c])
            if variants:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL_CMU] {lid} {w}: {len(v['syllables'])} vs {sorted({x[0] for x in variants})}")
                idx = om.ipa_primary_stress_index(v["phonetic"])
                if idx is not None and idx not in {x[1] for x in variants}:
                    errors.append(f"[STRESS_CMU] {lid} {w}: ipa={v['phonetic']} idx={idx} vs {sorted({x[1] for x in variants})}")
            tip = v["morphemeTip"]
            head = re.split(r"➔|→|=>", tip, maxsplit=1)[0]
            if "+" in head:
                cleaned = re.sub(r"（[^）]*）|\([^)]*\)", "", head)
                toks = [re.findall(r"[A-Za-z]+", p)[-1].lower() for p in cleaned.split("+") if re.findall(r"[A-Za-z]+", p)]
                if len(toks) >= 2:
                    for i, tok in enumerate(toks):
                        ok = (
                            (i == 0 and tok in prefixes)
                            or (i == len(toks) - 1 and tok in suffixes)
                            or (tok in roots)
                            or (len(tok) >= 3 and tok in known_words)
                            or (0 < i < len(toks) - 1 and (tok in prefixes or tok in suffixes))
                        )
                        if not ok:
                            errors.append(f"[MORPH] {lid} {w}: disallowed part {tok!r} in {toks}")

        # 2. Slides & quickCheck (L-LEN, L-LEN2, L-PAREN, Harper on visualExample & English options)
        for s in l["slides"]:
            sid = s["slideId"]
            ve = s["visualExample"]
            harper_records.append({"id": f"{lid}/{sid}:ve", "text": ve["sentence"]})
            for h in ve.get("highlights", []):
                if h["role"] not in {"subject", "verb", "object", "modifier", "signal"}:
                    errors.append(f"[ROLE] {lid}/{sid}: invalid highlight role {h['role']!r}")
                if h["text"] not in ve["sentence"]:
                    errors.append(f"[HL_MISSING] {lid}/{sid}: {h['text']!r} not in sentence")
            qc = s["quickCheck"]
            opts = qc["options"]
            ci = qc["correctIndex"]
            qc_ci[ci] += 1
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if cl > max(dl):
                qc_len_unique_max += 1
            med = statistics.median(dl)
            if med > 0 and cl / med > 1.3 + 1e-9:
                errors.append(f"[L-LEN2] {lid}/{sid}: {cl}/{med:.1f}={cl/med:.2f} > 1.30")
            for oi, o in enumerate(opts):
                if paren_re.search(o):
                    errors.append(f"[L-PAREN] {lid}/{sid}#opt{oi}: {o!r}")
                if o and o[0].isascii() and o[0].isupper() and o.rstrip()[-1:] in ".?!":
                    harper_records.append({"id": f"{lid}/{sid}#opt{oi}", "text": o})

        # 3. microReading WC, CEFR <= 5%, sentence length, target vocab, comprehensionCheck
        mr = l["microReading"]
        segs = mr["segments"]
        roles_present = {seg["grammarRole"] for seg in segs}
        if not {"subject", "verb", "modifier"}.issubset(roles_present):
            errors.append(f"[MR_ROLES] {lid}: missing core roles in {roles_present}")
        tv_words = {seg["vocabWord"].lower() for seg in segs if seg.get("isTargetVocab") and seg.get("vocabWord")}
        if len(tv_words) < 7:
            errors.append(f"[MR_VOCAB] {lid}: only {len(tv_words)}/7 target vocab marked in microReading ({sorted(glossed - tv_words)})")
        mr_text = " ".join(seg["text"] for seg in segs)
        wc = om.count_en_words(mr_text)
        mr_wcs.append(wc)
        if not (120 <= wc <= 180):
            errors.append(f"[L-WC] {lid} microReading WC={wc} outside [120, 180]")
        for s_idx, sent in enumerate(om.split_sentences(mr_text)):
            swc = om.count_en_words(sent)
            if swc > 0:
                sent_lens.append(swc)
                if swc >= 40:
                    errors.append(f"[SENT_LEN] {lid} mr s{s_idx} has {swc}w (>=40w Readability risk)")
        res_mr = om.eval_text_cefr(mr_text, "B2", cefr, glossed)
        if res_mr["unglossedOorRatio"] > 0.05:
            errors.append(
                f"[CEFR] {lid} microReading: {res_mr['unglossedOorRatio']*100:.1f}% > 5% ({res_mr['uniqueUnglossed']})"
            )
        harper_records.append({"id": f"{lid}/mr", "text": mr_text})

        cc = mr["comprehensionCheck"]
        cc_opts = cc["options"]
        cc_i = cc["correctIndex"]
        cc_ci[cc_i] += 1
        ccl = len(cc_opts[cc_i])
        cdl = [len(o) for j, o in enumerate(cc_opts) if j != cc_i]
        if ccl > max(cdl):
            cc_len_unique_max += 1
        cmed = statistics.median(cdl)
        if cmed > 0 and ccl / cmed > 1.3 + 1e-9:
            errors.append(f"[L-LEN2] {lid}/cc: {ccl}/{cmed:.1f}={ccl/cmed:.2f} > 1.30")
        for oi, o in enumerate(cc_opts):
            if paren_re.search(o):
                errors.append(f"[L-PAREN] {lid}/cc#opt{oi}: {o!r}")

        # 4. Drills (validate_drill, L-CHUNK, svo_spotter wording, Harper, CEFR on modelParagraph)
        drills = l["scaffoldedDrills"]
        if len(drills) < 6:
            errors.append(f"[DRILLS] {lid} has {len(drills)} drills (<6)")
        total_drills += len(drills)
        for d_idx, d in enumerate(drills):
            src = d.get("source")
            if not isinstance(src, dict) or src.get("origin") != "self_generated" or src.get("license") != "CC-BY-SA-4.0":
                errors.append(f"[SOURCE] {lid}/d{d_idx} invalid source")
            try:
                bv6.validate_drill(lid, d)
            except AssertionError as exc:
                errors.append(f"[DRILL_SCHEMA] {lid}/d{d_idx}: {exc}")
            k = d["kind"]
            if k == "dual_mode_sentence_builder":
                harper_records.append({"id": f"{lid}/d{d_idx}:sb", "text": d["fullSentence"]})
                all_c = [("chunk", i, c) for i, c in enumerate(d["chunks"])] + [
                    ("distractor", i, c) for i, c in enumerate(d.get("distractorChunks", []))
                ]
                for c_type, c_i, c_txt in all_c:
                    st = c_txt.strip()
                    if not st:
                        continue
                    first_tok = re.split(r"[\s/]+", st)[0].strip("“”\"'()[]")
                    first_clean = first_tok.rstrip(",.;:!?")
                    if st[0].isupper() and first_tok not in lc.PROPER_NOUN_PREFIXES and first_clean not in lc.PROPER_NOUN_PREFIXES:
                        errors.append(f"[L-CHUNK] {lid}/d{d_idx} {c_type}[{c_i}] uppercase start: {st!r}")
                    if st[-1] in ".?!":
                        errors.append(f"[L-CHUNK] {lid}/d{d_idx} {c_type}[{c_i}] trailing punct: {st!r}")
            elif k == "svo_spotter":
                if "请仅点选" not in d["prompt"] or "单个中心词（不含冠词与修饰词）" not in d["prompt"]:
                    errors.append(f"[SVO_PROMPT] {lid}/d{d_idx}: missing explicit single-headword instruction")
                harper_records.append({"id": f"{lid}/d{d_idx}:svo", "text": " ".join(d["tokens"])})
            elif k == "causal_chain_builder":
                harper_records.append({"id": f"{lid}/d{d_idx}:ccb", "text": d["fullModelSentence"]})
            elif k == "paragraph_writing":
                mp = d["modelParagraph"]
                mp_wc = om.count_en_words(mp)
                if not (d["minWords"] <= mp_wc <= d["maxWords"]):
                    errors.append(f"[PW_WC] {lid}/d{d_idx}: modelParagraph {mp_wc}w outside [{d['minWords']}, {d['maxWords']}]")
                for mu in d["mustUse"]:
                    if mu.lower() not in mp.lower():
                        errors.append(f"[PW_MUSTUSE] {lid}/d{d_idx}: {mu!r} missing from modelParagraph")
                for para_i, para in enumerate(mp.split("\n\n")):
                    if para.strip():
                        harper_records.append({"id": f"{lid}/d{d_idx}:pw{para_i}", "text": para.strip()})

    # 5. L-LEN & L-POS aggregate checks
    if qc_len_unique_max / 36 > 0.43:
        errors.append(f"[L-LEN] quickCheck unique longest {qc_len_unique_max}/36 ({qc_len_unique_max/36:.1%}) > 43%")
    if cc_len_unique_max / 12 > 0.43:
        errors.append(f"[L-LEN] comprehensionCheck unique longest {cc_len_unique_max}/12 ({cc_len_unique_max/12:.1%}) > 43%")
    if dict(qc_ci) != {0: 12, 1: 12, 2: 12}:
        errors.append(f"[L-POS] quickCheck correctIndex unbalanced: {dict(qc_ci)} (expected 12/12/12)")
    if dict(cc_ci) != {0: 4, 1: 4, 2: 4}:
        errors.append(f"[L-POS] comprehensionCheck correctIndex unbalanced: {dict(cc_ci)} (expected 4/4/4)")

    # 6. L-WC & sentence length median checks
    mr_med = statistics.median(mr_wcs)
    sl_med = statistics.median(sent_lens)
    if not (120 <= mr_med <= 180):
        errors.append(f"[L-WC] microReading median {mr_med} outside [120, 180]")
    if sl_med < 24:
        errors.append(f"[GRADIENT] sentenceLength median {sl_med} < 24")

    # 7. L-BANNED check on this candidate file itself
    raw_src = Path(__file__).read_text(encoding="utf-8")
    for m in banned_re.finditer(raw_src):
        errors.append(f"[L-BANNED] matched {m.group(0)!r} in {Path(__file__).name}")

    # 8. Run Harper British across all extracted English texts
    proc = subprocess.run(
        [om.find_node_bin(), str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(
            f"[HARPER] {iss['id']}: {iss['kind']} {iss['problemText']!r} -> {iss['message']} (sugg={iss['suggestions']})"
        )

    print(
        f"Stage 5 V7.1 Candidate Preflight: lessons={len(STAGE_5_V71_LESSONS)}, drills={total_drills}, "
        f"vocab={sum(len(l['vocabWords']) for l in STAGE_5_V71_LESSONS)}"
    )
    print(f"  microReading WC: {mr_wcs} (median={mr_med})")
    print(f"  sentenceLength median={sl_med} (count={len(sent_lens)}, min={min(sent_lens)}, max={max(sent_lens)})")
    print(f"  quickCheck correctIndex={dict(sorted(qc_ci.items()))}, uniqueLongest={qc_len_unique_max}/36 ({qc_len_unique_max/36:.1%})")
    print(f"  comprehensionCheck correctIndex={dict(sorted(cc_ci.items()))}, uniqueLongest={cc_len_unique_max}/12 ({cc_len_unique_max/12:.1%})")
    print(f"  Harper British: checked={hres['checkedCount']}, issues={hres['totalIssues']}")
    if errors:
        print(f"  ERRORS ({len(errors)}):")
        for e in errors:
            print("   ", e)
        return 1
    print("  ALL STAGE 5 PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())
