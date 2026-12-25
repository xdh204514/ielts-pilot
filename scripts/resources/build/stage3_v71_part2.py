#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 3 Reading Curriculum — Part 2 (L3.7 - L3.12, orders 27 - 32).

Adapted from verified open-licensed reading sources:
  - L3.7: Simple English Wikipedia 'Geothermal energy' (revid 11097812, CC BY-SA 4.0)
  - L3.8: VOA Learning English 'Wilbur and Orville Wright: The First Airplane' (id 7998765)
          & 'American Inventors: Rocket Scientist Robert Goddard' (id 7979682, Public Domain)
  - L3.9: Simple English Wikipedia 'Coral reef' (revid 11041846)
          & 'Biodiversity' (revid 11108896, CC BY-SA 4.0)
  - L3.10: Simple English Wikipedia 'Printing press' (revid 11021549)
           & 'Library' (revid 10901378, CC BY-SA 4.0)
  - L3.11: Simple English Wikipedia 'Renewable energy' (revid 11103921)
           & 'Hydroponics' (revid 10956765, CC BY-SA 4.0)
  - L3.12: Simple English Wikipedia 'Public transport' (revid 10954726)
           & 'Pollination' (revid 11104072, CC BY-SA 4.0)

Exports:
  STAGE_3_PART2_LESSONS: List[Dict[str, Any]]
"""

from __future__ import annotations

import json
import re
import statistics
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List


def sw_src(page_id: int, revid: int, title: str, slug: str) -> Dict[str, Any]:
    return {
        "origin": "simple_wikipedia",
        "id": f"page:{page_id}:rev:{revid}",
        "revid": revid,
        "url": f"https://simple.wikipedia.org/wiki/{slug}",
        "license": "CC-BY-SA-4.0",
        "attribution": f"Wikipedia contributors, '{title}', Simple English Wikipedia (CC BY-SA 4.0)",
    }


def voa_src(vid: str, title: str, url: str) -> Dict[str, Any]:
    return {
        "origin": "voa_learning_english",
        "id": vid,
        "url": url,
        "license": "Public-Domain",
        "attribution": (
            f"VOA Learning English, '{title}' "
            "(U.S. Government Work, Public Domain; non-wire verified)"
        ),
    }


def self_src(tag: str) -> Dict[str, Any]:
    return {
        "origin": "self_generated",
        "id": tag,
        "license": "CC-BY-SA-4.0",
        "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
    }


SRC_GEOTHERMAL = sw_src(231675, 11097812, "Geothermal energy", "Geothermal_energy")
SRC_WRIGHT = voa_src(
    "7998765",
    "Wilbur and Orville Wright: The First Airplane",
    "https://learningenglish.voanews.com/a/wilbur-and-orville-wright-the-first-airplane/7998765.html",
)
SRC_GODDARD = voa_src(
    "7979682",
    "American Inventors: Rocket Scientist Robert Goddard",
    "https://learningenglish.voanews.com/a/american-inventors-rocket-scientist-robert-goddard/7979682.html",
)
SRC_CORAL = sw_src(29718, 11041846, "Coral reef", "Coral_reef")
SRC_BIODIVERSITY = sw_src(47219, 11108896, "Biodiversity", "Biodiversity")
SRC_PRINTING = sw_src(32435, 11021549, "Printing press", "Printing_press")
SRC_LIBRARY = sw_src(446, 10901378, "Library", "Library")
SRC_RENEWABLE = sw_src(55907, 11103921, "Renewable energy", "Renewable_energy")
SRC_HYDROPONICS = sw_src(50497, 10956765, "Hydroponics", "Hydroponics")
SRC_TRANSPORT = sw_src(37503, 10954726, "Public transport", "Public_transport")
SRC_POLLINATION = sw_src(38118, 11104072, "Pollination", "Pollination")

SVO_STD_PROMPT = (
    "请仅点选 3 个单个中心词（不含冠词与修饰词），"
    "依次对应【主语核心名词】【谓语动词】【宾语核心名词】："
)


STAGE_3_PART2_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L3.7 (Order 27) — 段落细节信息配对 Which paragraph contains...
    # Source: Simple English Wikipedia 'Geothermal energy' (revid 11097812)
    # =========================================================================
    {
        "lessonId": "L3.7",
        "stageId": "stage_3",
        "order": 27,
        "skillTag": "reading",
        "title": "乱序恶魔题（五）段落细节信息配对 Which paragraph contains...",
        "subtitle": "用『抽象大帽 ➔ 具象画面逆向脑暴法』破解零原词重现，严守最后做题纪律",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "reading",
        "star3Homework": "进阶阅读核心认知词 Unit 06~10 + 完成段落细节信息配对实操 3 篇",
        "source": SRC_GEOTHERMAL,
        "slides": [
            {
                "slideId": "L3.7_s1",
                "badge": "核心方法 1/3",
                "headline": "段落细节配对的三大特征：乱序、复选（NB）与抽象概括",
                "explanation": (
                    "雅思阅读中 `Which paragraph contains the following information?` 属于典型乱序题，具有三大特点："
                    "① 题号与段落顺序无关，第 1 题可能在 D 段，第 2 题又回到 A 段；"
                    "② 卷面常附 `NB You may use any letter more than once`，意味着信息密集的段落可能对应两题，而过渡短段可能不选；"
                    "③ 题干极少照搬原文词汇，而是用抽象名词概括段落里的某条具体事实。"
                ),
                "visualExample": {
                    "sentence": "Geothermal plants worldwide generated about ten gigawatts of electricity in 2007, supplying 0.3% of global demand.",
                    "highlights": [
                        {"text": "Geothermal plants worldwide", "role": "subject", "label": "主语（全球地热电站）"},
                        {"text": "generated", "role": "verb", "label": "谓语动词"},
                        {"text": "about ten gigawatts of electricity", "role": "object", "label": "具体发电量数据"},
                        {"text": "in 2007, supplying 0.3% of global demand", "role": "modifier", "label": "年份与全球占比具象线索"},
                    ],
                    "zhTranslation": "2007 年全球地热电站发电约 10 吉瓦，供应了全球 0.3% 的电力需求。",
                },
                "quickCheck": {
                    "question": "如果板书例句位于文章 B 段，它最直接对应下面哪一道段落细节配对题干？",
                    "options": [
                        "A figure showing the global share of geothermal electricity",
                        "A description of how geothermal pipes heat winter buildings",
                        "An account of early geothermal bathing in ancient times",
                    ],
                    "correctIndex": 0,
                    "why": "例句给出 2007 年全球发电量 10 吉瓦与占比 0.3%（global share），直接对应第 1 项；其余两项分别涉及冬季地埋管道供暖与古代洗浴传统，在例句中均未出现。",
                },
            },
            {
                "slideId": "L3.7_s2",
                "badge": "核心方法 2/3",
                "headline": "逆向具象脑暴法：把抽象题干名词还原成原文雷达画面",
                "explanation": (
                    "遇到段落细节配对时，不要在全文死找题干里的抽象名词，而要在 5 秒内把抽象词『逆向翻译』成原文里肉眼可见的具象画面："
                    "看到 `origin / historical use` 就扫读最早时期、语言词源或古代用途；"
                    "看到 `current limitation / barrier` 就扫读 `not yet / currently nobody / cannot` 等否定与限制词；"
                    "看到 `practical applications / examples` 就扫读列举多个具体行业的长名单。"
                ),
                "visualExample": {
                    "sentence": "Existing technology does not yet allow engineers to recover heat directly from deep molten magma.",
                    "highlights": [
                        {"text": "Existing technology", "role": "subject", "label": "主语（现有技术）"},
                        {"text": "does not yet allow", "role": "signal", "label": "否定限制信号（对应 limitation）"},
                        {"text": "engineers", "role": "object", "label": "宾语"},
                        {"text": "to recover heat directly from deep molten magma", "role": "modifier", "label": "尚未突破的具体对象"},
                    ],
                    "zhTranslation": "现有技术目前尚不允许工程师直接从深层熔融岩浆中提取热量。",
                },
                "quickCheck": {
                    "question": "根据板书例句中的关键信息，若该句出现在 D 段，它对应下列哪条抽象题干描述？",
                    "options": [
                        "A reason why shallow soil stays steady in temperature all year",
                        "A technical limit on using the planet's deepest heat reserve",
                        "A summary of farm industries using warm underground water",
                    ],
                    "correctIndex": 1,
                    "why": "例句中的 `does not yet allow`（尚不允许）与 `deep molten magma`（最深层熔融岩浆）精准对应 `A technical limit on using the planet's deepest heat reserve`。",
                },
            },
            {
                "slideId": "L3.7_s3",
                "badge": "考场避坑 3/3",
                "headline": "先借顺序题读文再收割，并严格核查范围与否定词",
                "explanation": (
                    "当一篇文章同时考查段落细节配对和填空、判断等顺序题时，切忌一开始就为细节配对通读全文。"
                    "高效流程是：先花 20 秒标出细节配对题干的核心抽象词，接着先做顺序题熟悉每段分布，读完一段立刻顺手核对是否命中某道细节配对。"
                    "最终确认答案时，务必核查原文的范围限定词与否定词（如 `not caused by`、`currently nobody`），避免把只沾边一个词的干扰段误选进去。"
                ),
                "visualExample": {
                    "sentence": "Although the Sun warms the surface of Earth, internal geothermal heat does not come from sunlight.",
                    "highlights": [
                        {"text": "Although", "role": "signal", "label": "让步转折信号"},
                        {"text": "internal geothermal heat", "role": "subject", "label": "主句核心主语"},
                        {"text": "does not come", "role": "verb", "label": "否定谓语动词"},
                        {"text": "from sunlight", "role": "modifier", "label": "来源介词短语"},
                    ],
                    "zhTranslation": "尽管太阳会加热地球表面，但地球内部的地热并非来自阳光。",
                },
                "quickCheck": {
                    "question": "阅读板书例句时，句中哪一部分专门用于交代『容易干扰定位的让步背景』，而非主句核心结论？",
                    "options": [
                        "The main subject phrase identifying internal geothermal heat",
                        "The negative predicate rejecting sunlight as a heat source",
                        "The opening clause stating that sunlight warms Earth's surface",
                    ],
                    "correctIndex": 2,
                    "why": "逗号前的 `Although the Sun warms the surface of Earth` 为让步背景从句，真正表达核心判断的是逗号后的主句 `internal geothermal heat does not come from sunlight`，故第 3 项正确。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "geothermal",
                "syllables": ["ge", "o", "ther", "mal"],
                "morphemeTip": "geo-（地球）+ therm（热）+ -al（形容词后缀）➔ 地热的，地温的",
                "phonetic": "/ˌdʒiːəʊˈθɜːməl/",
                "pos": "adj.",
                "zh": "地热的，地温的",
            },
            {
                "word": "turbine",
                "syllables": ["tur", "bine"],
                "morphemeTip": "2 音节名词，主重音在第 1 音节 /ˈtɜː/，指蒸汽或水流驱动旋转的涡轮机",
                "phonetic": "/ˈtɜːbaɪn/",
                "pos": "n.",
                "zh": "涡轮机，汽轮机",
            },
            {
                "word": "reservoir",
                "syllables": ["res", "er", "voir"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈrez/，借自法语，词尾 -voir 读 /vwɑː/",
                "phonetic": "/ˈrezəvwɑː(r)/",
                "pos": "n.",
                "zh": "储层，蓄水池，水库",
            },
            {
                "word": "renewable",
                "syllables": ["re", "new", "a", "ble"],
                "morphemeTip": "re-（重新）+ new（新）+ -able（能够……的）➔ 可再生的",
                "phonetic": "/rɪˈnjuːəbl/",
                "pos": "adj.",
                "zh": "可再生的，可更新的",
            },
            {
                "word": "radioactive",
                "syllables": ["ra", "di", "o", "ac", "tive"],
                "morphemeTip": "5 音节复合形容词，主重音在第 4 音节 /ˈæk/ 上，指具有放射性的",
                "phonetic": "/ˌreɪdi.əʊˈæktɪv/",
                "pos": "adj.",
                "zh": "放射性的",
            },
            {
                "word": "crust",
                "syllables": ["crust"],
                "morphemeTip": "单音节名词，在地质阅读中特指地球最外层的『地壳』",
                "phonetic": "/krʌst/",
                "pos": "n.",
                "zh": "地壳，硬外层",
            },
            {
                "word": "magma",
                "syllables": ["mag", "ma"],
                "morphemeTip": "2 音节地质学术词，主重音在首音节 /ˈmæɡ/，指地下高温熔融岩浆",
                "phonetic": "/ˈmæɡmə/",
                "pos": "n.",
                "zh": "岩浆",
            },
            {
                "word": "geyser",
                "syllables": ["gey", "ser"],
                "morphemeTip": "2 音节名词，英式常读 /ˈɡiːzə(r)/，指周期性喷出热水和蒸汽的间歇泉",
                "phonetic": "/ˈɡiːzə(r)/",
                "pos": "n.",
                "zh": "间歇泉",
            },
        ],
        "microReading": {
            "title": "Heat Beneath Our Feet: Origins and Everyday Uses of Geothermal Energy（脚下的热能：地热的起源与日常应用）",
            "source": SRC_GEOTHERMAL,
            "segments": [
                {"text": "Geothermal", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "geothermal"},
                {"text": "energy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "renewable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "renewable"},
                {"text": "resource", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "produced by heat inside Earth's", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crust.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "crust"},
                {"text": "The term", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from two Greek words meaning earth and heat.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "About twenty per cent of this underground heat", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remains", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from the original formation of our planet,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eighty per cent", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "radioactive", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "radioactive"},
                {"text": "decay of natural minerals.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Temperatures", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "highest", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at the planet's core", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gradually fall", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "towards the surface.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "underground heat", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "naturally escapes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as hot water at springs", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as steam at each active", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "geyser.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "geyser"},
                {"text": "In Iceland,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "district heating networks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warm", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "homes and offices", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "directly from local", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "geothermal", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "geothermal"},
                {"text": "sites.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Even where no volcano exists,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ground three metres below the surface", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "keeps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a steady temperature", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "between ten and sixteen degrees Celsius.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Heat pumps", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "draw", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warmth", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from buried pipes in winter", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reverse", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the flow", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in summer to cool indoor air.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Deep power stations", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also drill", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into underground", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reservoirs", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reservoir"},
                {"text": "to spin each", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "turbine", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "turbine"},
                {"text": "for steady electricity.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 2007,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plants around the world", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "produced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "about 0.3% of global electricity,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "supply", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reliable power", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "day and night.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deep", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "magma", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "magma"},
                {"text": "remains", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "beyond current commercial reach.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "地热能是由地球地壳内部热量产生的可再生资源。这一术语源自两个表示“地球”和“热”的希腊词。"
                "大约 20% 的地下热量来自行星最初的形成过程，而 80% 来自天然矿物的放射性衰变。"
                "地核温度最高，并向地表逐渐降低。不过，地下热量会在温泉处以热水形式、或在活跃间歇泉处以蒸汽形式自然逸出。"
                "在冰岛，区域供热管网直接利用当地地热站点为住宅和办公室供暖。"
                "即使在没有火山的地区，地表以下 3 米处的土壤也保持着 10 至 16 摄氏度的稳定温度。"
                "热泵在冬季从地下管道中抽取热量，并在夏季反转流程以冷却室内空气。"
                "深层电站还向地下储层钻井，驱动涡轮机稳定发电。2007 年，世界各地的地热电站生产了全球约 0.3% 的电力，日夜提供可靠电力。"
                "然而，深层岩浆目前仍超出商业开发能力范围。"
            ),
            "comprehensionCheck": {
                "question": "根据短文内容，冰岛各地广泛利用当地地热站点直接满足哪一项日常需求？",
                "options": [
                    "通过地下浅层土壤在夏季反转流程冷却室内空气",
                    "通过区域供热管网直接为住宅与办公室提供供暖",
                    "向深层地下储层钻井驱动涡轮机进行昼夜发电",
                ],
                "correctIndex": 1,
                "explanation": (
                    "短文第六句原文为 “In Iceland, district heating networks warm homes and offices directly from local geothermal sites.”，"
                    "说明冰岛直接利用地热站进行区域供暖；其余两项分别对应后文介绍的热泵与深层电站。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "段落细节配对：抽象题干大帽 ⇄ 地热原文具象表达四连配",
                "pairs": [
                    {
                        "stem": "where the term originally came from",
                        "paraphrase": "two Greek words meaning earth and heat",
                        "zh": "术语最初的词源由来 ⇄ 表示地球与热量的两个希腊词",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "a constant daily electrical supply",
                        "paraphrase": "continuous electricity output from geothermal plants",
                        "zh": "持续稳定的日常电力供应 ⇄ 地热电站不间断的电力输出",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "a current commercial limitation",
                        "paraphrase": "a method nobody uses commercially yet",
                        "zh": "当前的商业局限 ⇄ 目前尚无人商业化采用的方法",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "direct local agricultural applications",
                        "paraphrase": "growing warm greenhouse crops and drying harvests",
                        "zh": "当地直接农业应用 ⇄ 温暖温室种植与烘烤农作物",
                        "ruleType": "上下义归纳",
                    },
                ],
                "source": self_src("L3.7_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_STD_PROMPT,
                "tokens": ["Engineers", "drill", "deep", "wells", "into", "underground", "reservoirs."],
                "targetIndices": [0, 1, 3],
                "explanation": "句子核心主干为：主语核心名词 `Engineers` + 谓语动词 `drill` + 宾语核心名词 `wells`；`deep` 为形容词修饰语，`into underground reservoirs` 为地点介词短语。",
                "source": self_src("L3.7_d1"),
            },
            {
                "kind": "multi_question_passage",
                "title": "Which paragraph contains... 段落细节信息配对实战（Geothermal Energy）",
                "source": SRC_GEOTHERMAL,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Geothermal energy is a renewable power source generated by heat stored beneath Earth's crust. "
                            "The word itself originates from two Greek terms meaning earth and heat. "
                            "Although sunlight warms the planet's surface, internal geothermal heat does not come from the Sun. "
                            "Roughly twenty per cent derives from the original formation of Earth, while eighty per cent results from the radioactive decay of minerals. "
                            "Temperatures peak at the central core and fall gradually towards the surface, where people have used warm natural springs for bathing since ancient times."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "In modern energy planning, geothermal power stations are valued because they provide a constant flow of electricity rather than stopping when the weather changes. "
                            "In 2007, geothermal plants across the world generated roughly ten gigawatts of power, representing about 0.3% of total global electricity use. "
                            "Most reservoirs in the United States lie in the western states, Alaska, and Hawaii. "
                            "Engineers drill wells into these underground reservoirs and use rising steam to turn a turbine, or pump hot water to boil a secondary liquid that drives the power generator."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Shallow ground heat also supports everyday heating and cooling without large turbines. "
                            "Nearly everywhere on Earth, soil three metres beneath the surface keeps a steady temperature between ten and sixteen degrees Celsius throughout the year. "
                            "A geothermal heat pump links buried pipes to an indoor air system, moving warmth inside during winter and reversing the direction during summer. "
                            "In summer, the removed indoor heat can even supply free hot water for daily household use. "
                            "Across Iceland, district heating networks warm buildings directly, while shallow hot water elsewhere heats greenhouses, dries farm crops, warms fish farms, and assists food processing."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "While standard power stations and district heating are mature technologies, deeper resources still face serious technical limits. "
                            "Hot dry rock layers exist five to eight kilometres underground almost everywhere, yet reaching them requires pumping cold water down one well, sending it through cracked rock, and drawing heated water back up a second well. "
                            "At present, no company operates this deep hot-rock method on a commercial basis. "
                            "Likewise, current equipment cannot yet recover heat directly from extremely hot underground magma, even though it represents the most powerful geothermal reserve on the planet."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "段落细节配对 (NB 可复选)",
                        "prompt": "Which paragraph describes two deep-earth energy methods that have not yet reached commercial operation? (NB You may use any letter more than once.)",
                        "options": ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
                        "correctIndex": 3,
                        "explanation": "定位 D 段：先写深层干热岩双井循环法目前无企业商业化运营（`no company operates this deep hot-rock method on a commercial basis`），再写现有设备尚不能直接回收岩浆热能，对应 Paragraph D。",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "段落细节配对 (NB 可复选)",
                        "prompt": "Which paragraph explains the meaning of the word 'geothermal' and how underground heat is produced?",
                        "options": ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
                        "correctIndex": 0,
                        "explanation": "定位 A 段：第二句说明该词源自表示 earth 和 heat 的希腊词，第四句写明 20% 来自地球原始形成、80% 来自矿物放射性衰变，对应 Paragraph A。",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "段落细节配对 (NB 可复选)",
                        "prompt": "Which paragraph gives a figure for the proportion of worldwide electricity supplied by geothermal stations in 2007?",
                        "options": ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
                        "correctIndex": 1,
                        "explanation": "定位 B 段第二句：`In 2007, geothermal plants across the world generated roughly ten gigawatts of power, representing about 0.3% of total global electricity use.`，明确给出 2007 年全球占比数据，对应 Paragraph B。",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "段落细节配对 (NB 可复选)",
                        "prompt": "Which paragraph outlines two ways that drilled reservoirs drive electricity generators?",
                        "options": ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
                        "correctIndex": 1,
                        "explanation": "复选验证（NB 实战）！B 段末句明确给出两种钻井储层发电方式：直接用上升蒸汽驱动涡轮机（`use rising steam to turn a turbine`），或用热水加热二次液体驱动发电机，对应 Paragraph B。",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Although the Sun warms the surface of Earth every day, internal geothermal heat inside the crust is not produced by solar radiation. "
                    "Roughly twenty per cent of this underground energy comes from the original formation of the planet, while eighty per cent comes from the radioactive decay of minerals."
                ),
                "evidencePhrase": "internal geothermal heat inside the crust is not produced by solar radiation",
                "statement": "Most of the geothermal heat inside Earth's crust is created by sunlight warming the planet.",
                "answer": "FALSE",
                "step1Hint": "先核查第一句主句中关于地壳内部热能与太阳辐射关系的否定结构，再比对第二句交代的两种真实比例来源。",
                "explanation": "正面矛盾！原文第一句明确指出地壳内部的地热能并非由太阳辐射产生（`is not produced by solar radiation`），而第二句指出 80% 来自矿物放射性衰变，与题干声称“主要由阳光产生”直接相反，判 FALSE。",
                "source": SRC_GEOTHERMAL,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Geothermal energy is widely used directly for district heating as well as for indoor cooling. "
                    "Many buildings across Iceland are warmed in this way using heat piped from the country's numerous geothermal sites. "
                    "In the United States, most underground hot-water reservoirs are located in the western states, Alaska, and Hawaii."
                ),
                "evidencePhrase": "Many buildings across Iceland are warmed in this way using heat piped from the country's numerous geothermal sites",
                "statement": "District heating from geothermal sites costs Icelandic households less than gas heating in the United States.",
                "answer": "NOT GIVEN",
                "step1Hint": "核查段落中涉及冰岛与美国的两句信息，确认原文是否出现关于家庭取暖账单或跨国费用对比的描述。",
                "explanation": "无端比较陷阱！原文仅分别介绍了冰岛利用地热站为建筑供暖，以及美国热水储层的地理分布，通篇从未提及燃气取暖或两国居民取暖费用高低对比，判 NOT GIVEN。",
                "source": SRC_GEOTHERMAL,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管热泵需要外部电力运行，它们在夏季能为住宅提供免费热水。",
                "grammarHint": "Although 引导让步状语从句 + 主句 they can supply free hot water to homes in summer。",
                "chunks": [
                    "although heat pumps",
                    "require outside power to run,",
                    "they can supply",
                    "free hot water",
                    "to homes in summer",
                ],
                "distractorChunks": ["inside deep magma", "from ancient springs"],
                "fullSentence": "Although heat pumps require outside power to run, they can supply free hot water to homes in summer.",
                "source": self_src("L3.7_d5"),
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 段落细节配对 技巧",
            "Which paragraph contains NB more than once",
        ],
    },

    # =========================================================================
    # L3.8 (Order 28) — 人名/机构观点配对 Matching Features
    # Sources: VOA 'Wilbur and Orville Wright' & 'Rocket Scientist Robert Goddard'
    # =========================================================================
    {
        "lessonId": "L3.8",
        "stageId": "stage_3",
        "order": 28,
        "skillTag": "reading",
        "title": "特殊配对题（六）人名/机构观点配对 Matching Features",
        "subtitle": "全篇一分钟圈死大写人名，跳过冗长实验只抓『态度动词 + 引号观点』极性秒配",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱 Unit 7~8 + 熟记 24 个学术阅读学者态度极性动词",
        "source": SRC_GODDARD,
        "slides": [
            {
                "slideId": "L3.8_s1",
                "badge": "核心方法 1/3",
                "headline": "一分钟圈出全文大写人名与机构铁锚",
                "explanation": (
                    "人名与机构观点配对（`Match each statement with the correct person or organisation`）虽属乱序题，却是全文定位速度最快的题型。"
                    "第一步不要逐题硬找，而是先在文章里从头到尾圈出名单中每一个人名或机构（如 `Wilbur Wright`、`Orville Wright`、`Robert Goddard`、`NASA`、`Smithsonian Institution`），"
                    "注意同一人物或机构可能在前后两段多次出现，必须全部标齐再做配对。"
                ),
                "visualExample": {
                    "sentence": "During his early research, Robert Goddard received steady funding from the Smithsonian Institution to publish high-altitude rocket studies.",
                    "highlights": [
                        {"text": "Robert Goddard", "role": "subject", "label": "大写人名铁锚"},
                        {"text": "received", "role": "verb", "label": "核心谓语动词"},
                        {"text": "steady funding", "role": "object", "label": "研究资金宾语"},
                        {"text": "from the Smithsonian Institution", "role": "modifier", "label": "大写机构铁锚"},
                    ],
                    "zhTranslation": "在早期研究期间，罗伯特·戈达德获得了史密森学会的持续资金支持，以出版高空火箭研究报告。",
                },
                "quickCheck": {
                    "question": "若需把“获得著名研究机构资金支持并出版高空研究报告”这条陈述配对到对应主体，依据板书例句应优先圈定哪一组大写锚点？",
                    "options": [
                        "Wilbur Wright 与 France",
                        "Orville Wright 与 Dayton",
                        "Robert Goddard 与 Smithsonian",
                    ],
                    "correctIndex": 2,
                    "why": "板书例句明确给出人名铁锚 `Robert Goddard` 及机构铁锚 `Smithsonian Institution`，直接对应“获得机构资金支持并出版研究报告”，故第 3 项正确。",
                },
            },
            {
                "slideId": "L3.8_s2",
                "badge": "核心方法 2/3",
                "headline": "识破学者与媒体态度动词极性：支持、赞誉 vs 质疑、争论",
                "explanation": (
                    "在人物与机构配对题中，态度动词直接决定观点方向。"
                    "正向支持与认可词包括 `honour as`（赞誉为）、`rank ... beside`（将……与……相提并论）、`support`（资助支持）、`consider ... important`（认为重要）；"
                    "负向质疑与反对词包括 `dispute`（争议质疑）、`question`（怀疑）、`criticise`（批评）。"
                    "看清主语是谁发出该态度动词，就能一眼避免把批评者的观点安在发明家头上。"
                ),
                "visualExample": {
                    "sentence": "Many engineering historians rank Robert Goddard's 1926 rocket launch beside the Wright brothers' first powered aircraft.",
                    "highlights": [
                        {"text": "Many engineering historians", "role": "subject", "label": "发出评价的主体（历史学家）"},
                        {"text": "rank", "role": "signal", "label": "正向评价态度动词（高度认可）"},
                        {"text": "Robert Goddard's 1926 rocket launch", "role": "object", "label": "被高度评价的成果"},
                        {"text": "beside the Wright brothers' first powered aircraft", "role": "modifier", "label": "并列标杆对比"},
                    ],
                    "zhTranslation": "许多工程史学家将罗伯特·戈达德 1926 年的火箭发射与莱特兄弟的首架动力飞机相提并论。",
                },
                "quickCheck": {
                    "question": "依据板书例句中的主谓关系，究竟是哪一个群体发出正向评价动词 `rank`？",
                    "options": [
                        "Historians evaluating early twentieth-century rocket tests",
                        "Newspaper writers disputing early plans for Moon flights",
                        "Military officials purchasing aircraft for national defence",
                    ],
                    "correctIndex": 0,
                    "why": "例句主语为 `Many engineering historians`，由他们发出正向评价动词 `rank` 将 1926 年火箭发射与莱特兄弟首架飞机并列，故第 1 项正确。",
                },
            },
            {
                "slideId": "L3.8_s3",
                "badge": "考场避坑 3/3",
                "headline": "按人名顺序销账，谨防兄弟/合作者事迹张冠李戴",
                "explanation": (
                    "当文章同时介绍两位关系密切的人物（如威尔伯·莱特与奥维尔·莱特）或发明家与其资助机构时，"
                    "出题人最爱把甲的行为套在乙的头上制造干扰。"
                    "高效做法是按你在文中圈出的人名顺序逐一精读其动作、地点与引言，每读完一位立刻回到题干把属于他的陈述划掉，再继续核对下一位，绝不凭模糊印象盲配。"
                ),
                "visualExample": {
                    "sentence": "In 1908, Wilbur Wright completed ninety-metre public flights in France, whereas Orville Wright flew at home to convince the American army.",
                    "highlights": [
                        {"text": "Wilbur Wright", "role": "subject", "label": "兄长（欧洲示范飞行）"},
                        {"text": "completed", "role": "verb", "label": "谓语动词一"},
                        {"text": "whereas", "role": "signal", "label": "人物对比信号（防张冠李戴）"},
                        {"text": "Orville Wright", "role": "subject", "label": "弟弟（美国国内军方试飞）"},
                    ],
                    "zhTranslation": "1908 年，威尔伯·莱特在法国完成了 90 米高的公开飞行，而奥维尔·莱特则在国内试飞以说服美国陆军。",
                },
                "quickCheck": {
                    "question": "运用本页“按人名逐一销账、防兄弟张冠李戴”避坑法核对板书例句，下列哪一项事迹准确属于奥维尔·莱特（Orville Wright）？",
                    "options": [
                        "在欧洲完成 90 米高空公开示范飞行以开拓海外合作",
                        "留在美国国内进行试飞演示以争取美国陆军采购飞机",
                        "在华盛顿出版高空气象研究报告并争取研究机构资助",
                    ],
                    "correctIndex": 1,
                    "why": "例句用 `whereas` 明确区分兄弟二人分工：去法国做 90 米公开示范的是兄长 `Wilbur Wright`，而在国内试飞说服美国陆军的是弟弟 `Orville Wright`，对应第 2 项，切忌把兄弟事迹张冠李戴。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "propulsion",
                "syllables": ["pro", "pul", "sion"],
                "morphemeTip": "pro-（向前）+ puls（推动）+ -ion（名词后缀）➔ 推进力，推进系统",
                "phonetic": "/prəˈpʌlʃn/",
                "pos": "n.",
                "zh": "推进，推进力",
            },
            {
                "word": "aviation",
                "syllables": ["a", "vi", "a", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节 /ˈeɪ/ 上，指航空学与飞行事业",
                "phonetic": "/ˌeɪviˈeɪʃn/",
                "pos": "n.",
                "zh": "航空，飞行技术",
            },
            {
                "word": "pioneer",
                "syllables": ["pi", "o", "neer"],
                "morphemeTip": "3 音节名词，主重音落在末音节 /ˈnɪə/，指领域开拓者、先驱",
                "phonetic": "/ˌpaɪəˈnɪə(r)/",
                "pos": "n.",
                "zh": "先驱，开拓者",
            },
            {
                "word": "inventor",
                "syllables": ["in", "ven", "tor"],
                "morphemeTip": "invent（发明）+ -or（表示人）➔ 发明家，创造者",
                "phonetic": "/ɪnˈventə(r)/",
                "pos": "n.",
                "zh": "发明家",
            },
            {
                "word": "altitude",
                "syllables": ["al", "ti", "tude"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈæl/，常指飞行器离地面的海拔或高度",
                "phonetic": "/ˈæltɪtjuːd/",
                "pos": "n.",
                "zh": "高度，海拔",
            },
            {
                "word": "dispute",
                "syllables": ["dis", "pute"],
                "morphemeTip": "2 音节学术高频词，主重音在第 2 音节 /ˈspjuːt/，可作名词“争论”或动词“质疑”",
                "phonetic": "/dɪˈspjuːt/",
                "pos": "n. / v.",
                "zh": "争论；质疑",
            },
            {
                "word": "institution",
                "syllables": ["in", "sti", "tu", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节 /ˈtjuː/，指大型研究、文化或公益机构",
                "phonetic": "/ˌɪnstɪˈtjuːʃn/",
                "pos": "n.",
                "zh": "机构，学会，制度",
            },
            {
                "word": "demonstration",
                "syllables": ["dem", "on", "stra", "tion"],
                "morphemeTip": "demonstrate（演示，证明）+ -ion（名词后缀）➔ 示范展示，实证",
                "phonetic": "/ˌdemənˈstreɪʃn/",
                "pos": "n.",
                "zh": "示范，展示，证明",
            },
        ],
        "microReading": {
            "title": "Robert Goddard: Turning Space Dreams into Rocket Science（罗伯特·戈达德：把太空梦想化为火箭科学）",
            "source": SRC_GODDARD,
            "segments": [
                {"text": "In the early twentieth century,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "space travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "seemed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "impossible to most observers.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the American", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inventor", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "inventor"},
                {"text": "Robert Goddard", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "became", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a true", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pioneer", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "pioneer"},
                {"text": "of modern", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "aviation", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "aviation"},
                {"text": "and space flight.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "NASA", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "honours", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "him", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as the father of modern rocket", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "propulsion.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "propulsion"},
                {"text": "Early in his career,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Goddard", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "built", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "many rockets powered by solid chemical fuels.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 1925,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "he", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tested", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an engine driven by liquid fuel,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in 1926", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "he", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "launched", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the world's first liquid-fuel rocket.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "This", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demonstration", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "demonstration"},
                {"text": "proved", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that machines could travel beyond Earth's atmosphere into space.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During those studies,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the Smithsonian", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Institution", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "institution"},
                {"text": "provided", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "funding", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "published", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his technical reports.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "One report", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "explained", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "how rockets could carry weather instruments to extreme", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "altitudes", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "altitude"},
                {"text": "higher than balloons could reach.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Goddard", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suggested", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that a rocket might reach the Moon,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a fierce", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dispute", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "dispute"},
                {"text": "broke out", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in the press.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "many historians", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consider", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his 1926 liquid-fuel flight", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as important as the Wright brothers' first plane.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "He", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "once", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wrote", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that yesterday's dream becomes today's hope", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tomorrow's reality.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern engineers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "still", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "apply", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his mathematical theories,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "almost every rocket launched today", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "builds", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on Goddard's discoveries.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "二十世纪初，在大多数观察者看来太空旅行似乎遥不可及。然而，美国发明家罗伯特·戈达德成为现代航空航天领域真正的先驱。"
                "今天，美国国家航空航天局赞誉他为现代火箭推进之父。职业生涯早期，戈达德研制了许多使用固体化学燃料的火箭。"
                "1925 年，他测试了一台液体燃料发动机，并于 1926 年发射了世界上第一枚液体燃料火箭。"
                "这次实证表明机器能够冲出地球大气层进入太空。在这些研究期间，史密森学会提供了资金支持并出版了他的技术报告。"
                "其中一份报告阐述了火箭如何将气象仪器送往比气球所能达到的更高的极高海拔。"
                "当戈达德还提出火箭或许能抵达月球时，媒体界爆发了激烈争论。尽管如此，许多历史学家认为他 1926 年的液体燃料飞行与莱特兄弟的首架飞机同等重要。"
                "他曾写道，昨日的梦想会成为今日的希望与明日的现实。由于现代工程师仍沿用他的数学理论，今天发射的几乎每一枚火箭都建立在戈达德的发现之上。"
            ),
            "comprehensionCheck": {
                "question": "根据短文对不同主体分工的描述，史密森学会（Smithsonian Institution）在戈达德早期研究期间具体承担了哪项工作？",
                "options": [
                    "为他的实验提供研究资金并出版了多份高空技术报告",
                    "在新闻界公开赞誉他为现代火箭推进技术的奠基之父",
                    "测试了世界首台液体燃料发动机并完成首次火箭发射",
                ],
                "correctIndex": 0,
                "explanation": (
                    "短文第七句原文为 “During those studies, the Smithsonian Institution provided funding and published his technical reports.”，"
                    "明确说明提供资金与出版技术报告的是史密森学会；第 2 项赞誉来自 NASA，第 3 项测试与发射由戈达德本人完成，谨防人物与机构张冠李戴。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "学者与机构观点配对：高频态度与行动表达四连配",
                "pairs": [
                    {
                        "stem": "finance early scientific research work",
                        "paraphrase": "provide steady money and institutional support",
                        "zh": "资助早期科学研究工作 ⇄ 提供持续资金与机构支持",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "publicly dispute a bold claim",
                        "paraphrase": "criticise a proposal as foolish in the press",
                        "zh": "公开质疑大胆主张 ⇄ 在媒体上斥其设想荒谬",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "gain little immediate attention",
                        "paraphrase": "few newspapers noted the historic event",
                        "zh": "最初几乎无人关注 ⇄ 很少有报纸报道该历史事件",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "stay away from public publicity",
                        "paraphrase": "return home quietly without chasing fame",
                        "zh": "远离公众追捧与曝光 ⇄ 不追逐名气而低调返乡",
                        "ruleType": "近义替换",
                    },
                ],
                "source": self_src("L3.8_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_STD_PROMPT,
                "tokens": ["Orville", "flew", "the", "small", "machine", "across", "sandy", "ground."],
                "targetIndices": [0, 1, 4],
                "explanation": "句子核心主干为：主语核心名词 `Orville` + 谓语动词 `flew` + 宾语核心名词 `machine`；`the small` 修饰宾语，`across sandy ground` 为地点状语。",
                "source": self_src("L3.8_d1"),
            },
            {
                "kind": "multi_question_passage",
                "title": "Matching Features 人名与机构观点配对实战（Pioneers of Flight and Rockets）",
                "source": SRC_WRIGHT,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Modern aviation and space exploration owe much to early American inventors who proved that engine-powered machines could rise far above the ground without gas-filled balloons. "
                            "Wilbur Wright, born in Indiana in 1867, and his younger brother Orville, born four years later in Dayton, Ohio, studied kites, bicycles, and printing machines before designing their own unpowered gliders. "
                            "They chose a windy sandy slope called Kill Devil Hill near Kitty Hawk in North Carolina to solve balance and control problems."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "By late 1903, the brothers had built a petrol-powered aircraft with twelve-metre wings; the whole machine weighed about 340 kilograms including the pilot. "
                            "On 17 December 1903, Orville Wright completed the first controlled powered flight, covering thirty-six metres in twelve seconds while four witnesses watched and photographed the scene. "
                            "Three further flights followed that day, yet almost no newspapers reported the achievement. "
                            "Five years later, Wilbur Wright travelled to France, gave public demonstration flights ninety metres high, and won a manufacturing agreement from a French firm. "
                            "Meanwhile, Orville's successful flights back home persuaded the United States War Department to purchase a Wright aircraft."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "While the Wright brothers taught new pilots in Dayton, physicist Robert Goddard looked even higher towards outer space. "
                            "Goddard argued that yesterday's dream becomes today's hope and tomorrow's reality. "
                            "After building solid-fuel rockets, he tested a liquid-fuel engine in 1925 and launched the world's first liquid-fuel rocket in 1926, proving that propulsion could operate beyond Earth's atmosphere. "
                            "During his early career, the Smithsonian Institution financed his experiments and published his study on lifting weather instruments to extreme altitudes."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Because that report also suggested that a rocket might someday reach the Moon, many newspaper writers sharply criticised Goddard in a fierce public dispute. "
                            "History, however, strongly confirmed his vision. "
                            "Many historians rank Goddard's 1926 launch beside the Wright brothers' 1903 flight as a turning point in engineering. "
                            "Today, NASA officials honour Goddard as the father of modern rocket propulsion. "
                            "Meanwhile, visitors to Washington's Air and Space Museum can view the Wright brothers' first plane just steps away from space vehicles and a rock from the Moon."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "人名/机构配对（态度极性与防混淆）",
                        "prompt": "Match the statement with the correct person or group: 'Formally recognise a rocket scientist as the founding figure of modern propulsion.'",
                        "options": ["Wilbur Wright", "Orville Wright", "Robert Goddard", "NASA Officials"],
                        "correctIndex": 3,
                        "explanation": "定位 D 段第四句：`Today, NASA officials honour Goddard as the father of modern rocket propulsion`，其中 `honour ... as the father of` 同义替换题干的 `recognise ... as the founding figure of`，对应第 4 项 NASA Officials。",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "人名/机构配对（区分兄弟分工）",
                        "prompt": "Match the statement with the correct person or group: 'Completed successful flights back in America that persuaded the War Department to buy an aircraft.'",
                        "options": ["Wilbur Wright", "Orville Wright", "Robert Goddard", "NASA Officials"],
                        "correctIndex": 1,
                        "explanation": "按人名销账防兄弟张冠李戴！定位 B 段第五句（末句）：`Meanwhile, Orville's successful flights back home persuaded the United States War Department to purchase a Wright aircraft`，完成美国国内军方试飞的是弟弟 Orville Wright，切勿与去法国示范的兄长 Wilbur 混淆。",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "人名/机构配对（媒体负向态度）",
                        "prompt": "Match the statement with the correct person or group: 'Faced sharp criticism in newspapers after proposing future flights to the Moon.'",
                        "options": ["Wilbur Wright", "Orville Wright", "Robert Goddard", "NASA Officials"],
                        "correctIndex": 2,
                        "explanation": "定位 D 段首句：`Because that report also suggested that a rocket might someday reach the Moon, many newspaper writers sharply criticised Goddard in a fierce public dispute`，对应第 3 项 Robert Goddard。",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "人名/机构配对（区分兄弟分工）",
                        "prompt": "Match the statement with the correct person or group: 'Gave public demonstrations in France that secured a local manufacturing deal.'",
                        "options": ["Wilbur Wright", "Orville Wright", "Robert Goddard", "NASA Officials"],
                        "correctIndex": 0,
                        "explanation": "定位 B 段第四句：`Five years later, Wilbur Wright travelled to France, gave public demonstration flights ninety metres high, and won a manufacturing agreement from a French firm`，对应第 1 项 Wilbur Wright。",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "On 17 December 1903, Orville Wright piloted the aircraft thirty-six metres during a twelve-second test, and four witnesses watched and photographed those flights. "
                    "Although the Wright brothers completed their first four powered flights on that day in 1903, very few newspapers reported the historic achievement at the time. "
                    "Nearly five years passed before public demonstrations in 1908 made both brothers famous around the world."
                ),
                "evidencePhrase": "Although the Wright brothers completed their first four powered flights on that day in 1903, very few newspapers reported the historic achievement at the time",
                "statement": "The Wright brothers' first powered flights in 1903 received very little coverage from newspapers at the time.",
                "answer": "TRUE",
                "step1Hint": "先定位第二句中的首次动力飞行日期与主语，再核查当时报界对这一历史性成就的报道程度。",
                "explanation": "精准同义替换！原文第二句明确写明 `Although the Wright brothers completed their first four powered flights on that day in 1903, very few newspapers reported the historic achievement at the time`，与题干 `received very little coverage from newspapers at the time` 语义完全等价，判 TRUE。",
                "source": SRC_WRIGHT,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "史密森学会出版了数份描述戈达德火箭飞行数学理论的报告。",
                "grammarHint": "主语 The Smithsonian Institution + 谓语 published + 宾语 several reports + that 引导的定语从句描述报告内容。",
                "chunks": [
                    "the Smithsonian Institution",
                    "published several reports",
                    "that described Goddard's",
                    "mathematical theories",
                    "for rocket flight",
                ],
                "distractorChunks": ["disputed his altitude", "flew a wooden glider"],
                "fullSentence": "The Smithsonian Institution published several reports that described Goddard's mathematical theories for rocket flight.",
                "source": self_src("L3.8_d4"),
            },
            {
                "kind": "gap_completion",
                "title": "人物分工与传记摘要原词填空（Wilbur and Orville Wright: The First Airplane）",
                "variant": "summary",
                "source": "reading",
                "contentSource": SRC_WRIGHT,
                "wordLimit": "ONE WORD ONLY",
                "passage": (
                    "Wilbur and Orville Wright were American inventors who built a small engine-powered flying machine and proved that heavier-than-air flight was possible without gas-filled balloons. "
                    "Wilbur was born in 1867 in Indiana, and Orville was born four years later in Dayton, Ohio. "
                    "As they grew up, the brothers experimented closely with mechanical devices, drawing practical ideas from a toy helicopter, kites, a printing press, and everyday bicycles. "
                    "To test their designs under steady winds, they travelled to a sandy ridge called Kill Devil Hill near Kitty Hawk on the Atlantic coast of North Carolina. "
                    "There, repeated trials with unpowered gliders helped them master steering, balance, and control in strong coastal winds. "
                    "By autumn 1903, they had completed a powered aircraft with twelve-metre wings; the whole plane weighed 340 kilograms including the pilot. "
                    "After five quiet years, public flights in 1908 made both brothers international heroes, yet they never chased fame. "
                    "During that year, Wilbur flew high demonstrations in France while Orville completed successful trials in America for the army. "
                    "Instead of chasing publicity, they returned to Dayton to refine their aircraft and train new pilots. "
                    "Wilbur died in 1912, while Orville continued designing and inventing until 1948. "
                    "Today, visitors to a famous national museum in Washington can examine their historic machine alongside spacecraft."
                ),
                "template": (
                    "Before building a powered plane, the Wright brothers tested unpowered [0] along the windy coast of North Carolina. "
                    "During 1908, Wilbur performed demonstrations in France while Orville flew trials in America for the [1]. "
                    "Visitors can now view their historic aircraft inside a famous [2] in Washington."
                ),
                "answers": [["gliders"], ["army"], ["museum"]],
                "explanation": (
                    "第 1 空定位第五句 `repeated trials with unpowered gliders`，填原文复数原词 `gliders`（滑翔机）；"
                    "第 2 空按兄弟分工核对第八句 `while Orville completed successful trials in America for the army`，区分奥维尔与威尔伯的不同任务，直填原词 `army`；"
                    "第 3 空定位末句 `a famous national museum in Washington`，填原词 `museum`。"
                ),
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 人名观点配对 态度词",
            "IELTS reading matching features researchers",
        ],
    },

    # =========================================================================
    # L3.9 (Order 29) — 阅读单选题（MCQ）：题干定位与干扰项排雷
    # Sources: Simple English Wikipedia 'Coral reef' & 'Biodiversity'
    # =========================================================================
    {
        "lessonId": "L3.9",
        "stageId": "stage_3",
        "order": 29,
        "skillTag": "reading",
        "title": "选择题（七）阅读单选题（MCQ）：题干定位与三大毒选项排雷",
        "subtitle": "拒绝先看四个长选项自我洗脑！先用题干锁死 2 句靶区，一眼撕开原词拼贴杂糅伪装",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "reading",
        "star3Homework": "进阶阅读核心认知词 Unit 11~15 + 完成阅读四选一干扰项排雷实操 4 篇",
        "source": SRC_CORAL,
        "slides": [
            {
                "slideId": "L3.9_s1",
                "badge": "核心方法 1/3",
                "headline": "阅读单选第一戒律：先用题干锁原文靶区，再核对选项",
                "explanation": (
                    "雅思阅读单选题的四个选项中，有三个是精心编造的干扰项。如果先通读四个长选项，大脑极易被错误细节先入为主。"
                    "正确流程是：先只看题干，提取题干中的定位锚点（人名、年份、专业术语或因果动词），回到原文锁定 1 至 2 句核心靶区，用自己的话概括答案方向，再回头把四个选项与靶区逐一比对。"
                ),
                "visualExample": {
                    "sentence": "After the last ice age, rising seas drowned slow-growing reefs beneath deep, dark water where too little sunlight reached them.",
                    "highlights": [
                        {"text": "rising seas", "role": "subject", "label": "海平面上升主语"},
                        {"text": "drowned", "role": "verb", "label": "核心结果动词"},
                        {"text": "slow-growing reefs", "role": "object", "label": "受影响对象（生长缓慢的珊瑚礁）"},
                        {"text": "where too little sunlight reached them", "role": "signal", "label": "光照不足致死线索"},
                    ],
                    "zhTranslation": "在上一次冰期之后，上升的海水将生长缓慢的珊瑚礁淹没在几乎照不到阳光的深暗水域之下。",
                },
                "quickCheck": {
                    "question": "若题干问『Why did some reefs become drowned after the last ice age?』，依据板书例句应选哪一项？",
                    "options": [
                        "Slow upward growth left reefs beneath deep, dark water.",
                        "Warm shallow seas helped stony polyps form hard shells.",
                        "Cold polar currents carried heavy icebergs towards reefs.",
                    ],
                    "correctIndex": 0,
                    "why": "板书例句明确写出 `rising seas drowned slow-growing reefs beneath deep, dark water where too little sunlight reached them`，精准对应第 1 项；其余两项并未解释冰期后珊瑚礁被淹没的原因。",
                },
            },
            {
                "slideId": "L3.9_s2",
                "badge": "核心方法 2/3",
                "headline": "撕开三大干扰项：原词拼贴、范围篡改与无端比较",
                "explanation": (
                    "阅读单选干扰项最常见三种伪装：①【原词拼贴】把 A 句的主语和 B 句的动词强行拼在一起，字面眼熟但逻辑张冠李戴；"
                    "②【范围/因果篡改】把原文的『部分/少数』改成『全部/唯一』，或把原因与结果颠倒；"
                    "③【无端比较】原文只是并列陈述两件事，干扰项却硬加上 `more ... than` 或 `heavier ... than`。核对靶区时必须盯紧逻辑连接词与限定词。"
                ),
                "visualExample": {
                    "sentence": "Healthy biological variety helps natural communities recover after storms, yet spreading invasive species continue to threaten native wildlife.",
                    "highlights": [
                        {"text": "Healthy biological variety", "role": "subject", "label": "主语一（健康生物多样性）"},
                        {"text": "helps", "role": "verb", "label": "谓语动词一"},
                        {"text": "yet", "role": "signal", "label": "转折并列信号"},
                        {"text": "spreading invasive species", "role": "subject", "label": "主语二（扩散的入侵物种）"},
                    ],
                    "zhTranslation": "健康的生物多样性有助于自然群落在风暴后恢复，但不断扩散的入侵物种仍在威胁本土野生动物。",
                },
                "quickCheck": {
                    "question": "对照板书例句排雷（识破无端比较与因果拼贴干扰项），下列哪一项准确转述了例句内容？",
                    "options": [
                        "Spreading invasive species cause heavier losses to native animals than severe storms do.",
                        "Severe coastal storms slow natural recovery by reducing genetic variety among local animals.",
                        "Rich variety aids recovery after storms, while invasive species threaten native animals.",
                    ],
                    "correctIndex": 2,
                    "why": "第 1 项属于【无端比较】陷阱（原文并未比较入侵物种与风暴造成的损失孰重）；第 2 项属于【因果拼贴】陷阱（把 storms 与 variety 拼成反向因果）；第 3 项精准同义转述例句两层信息，故第 3 项正确。",
                },
            },
            {
                "slideId": "L3.9_s3",
                "badge": "考场避坑 3/3",
                "headline": "段落/全文主旨与作者意图单选：紧盯首尾句与整体结构",
                "explanation": (
                    "阅读主旨与作者意图单选常问 `What is the writer's main purpose in Paragraph X / the passage?`。"
                    "此类题的典型干扰项是『以偏概全』——把某一个局部细节放大成全段或全文主题。"
                    "解题时必须通盘核对首尾句与整体结构，确认所选答案能够同时涵盖前半段与后半段的核心内容。"
                ),
                "visualExample": {
                    "sentence": "Since 1988, conservation teams have studied genetic, species, and habitat levels to address climate shifts and protect threatened wildlife.",
                    "highlights": [
                        {"text": "Since 1988,", "role": "modifier", "label": "时间起点"},
                        {"text": "conservation teams", "role": "subject", "label": "核心主语（保护团队）"},
                        {"text": "have studied", "role": "verb", "label": "核心谓语动词"},
                        {"text": "genetic, species, and habitat levels", "role": "object", "label": "三层研究框架"},
                    ],
                    "zhTranslation": "自 1988 年以来，保护团队一直从基因、物种和栖息地三个层面开展研究，以应对气候变化并保护受威胁的野生动物。",
                },
                "quickCheck": {
                    "question": "若某篇科普短文围绕板书例句展开，下列哪一项准确概括了全文核心写作目的（警惕以偏概全）？",
                    "options": [
                        "To explain how climate shifts reshape ocean currents, coral reefs, and coasts",
                        "To explain how three biodiversity levels guide modern wildlife conservation",
                        "To explain how scientists coined modern biology terms and wrote field books",
                    ],
                    "correctIndex": 1,
                    "why": "例句同时涵盖基因、物种、栖息地三层研究框架以及指导野生动物保护的目的，对应第 2 项；第 1 项偏离主题且局部外推，第 3 项以偏概全仅盯术语由来。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "biodiversity",
                "syllables": ["bi", "o", "di", "ver", "si", "ty"],
                "morphemeTip": "bio-（生命）+ diverse（多样的）+ -ity（名词后缀）➔ 生物多样性",
                "phonetic": "/ˌbaɪəʊdaɪˈvɜːsəti/",
                "pos": "n.",
                "zh": "生物多样性",
            },
            {
                "word": "ecosystem",
                "syllables": ["e", "co", "sys", "tem"],
                "morphemeTip": "eco-（生态）+ system（系统）➔ 生态系统",
                "phonetic": "/ˈiːkəʊsɪstəm/",
                "pos": "n.",
                "zh": "生态系统",
            },
            {
                "word": "fragile",
                "syllables": ["frag", "ile"],
                "morphemeTip": "frag（易碎）+ -ile（形容词后缀）➔ 脆弱的，易受损的",
                "phonetic": "/ˈfrædʒaɪl/",
                "pos": "adj.",
                "zh": "脆弱的，易损的",
            },
            {
                "word": "volcanic",
                "syllables": ["vol", "can", "ic"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈkæn/，由 volcano 演变而来",
                "phonetic": "/vɒlˈkænɪk/",
                "pos": "adj.",
                "zh": "火山的，火山形成的",
            },
            {
                "word": "tectonic",
                "syllables": ["tec", "ton", "ic"],
                "morphemeTip": "3 音节地质词，主重音在第 2 音节 /ˈtɒn/，常用于 tectonic plates（构造板块）",
                "phonetic": "/tekˈtɒnɪk/",
                "pos": "adj.",
                "zh": "地壳构造的，板块的",
            },
            {
                "word": "invasive",
                "syllables": ["in", "va", "sive"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈveɪ/，生态阅读常考 invasive species（入侵物种）",
                "phonetic": "/ɪnˈveɪsɪv/",
                "pos": "adj.",
                "zh": "入侵的，侵害性的",
            },
            {
                "word": "polyp",
                "syllables": ["pol", "yp"],
                "morphemeTip": "2 音节生物词，主重音在首音节 /ˈpɒl/，指构成珊瑚礁的珊瑚虫",
                "phonetic": "/ˈpɒlɪp/",
                "pos": "n.",
                "zh": "珊瑚虫，水螅体",
            },
            {
                "word": "carbonate",
                "syllables": ["car", "bon", "ate"],
                "morphemeTip": "carbon（碳）+ -ate（化学盐后缀）➔ 碳酸盐（calcium carbonate 即碳酸钙）",
                "phonetic": "/ˈkɑːbəneɪt/",
                "pos": "n.",
                "zh": "碳酸盐",
            },
        ],
        "microReading": {
            "title": "Understanding Biodiversity and Conservation Science（理解生物多样性与保护科学）",
            "source": SRC_BIODIVERSITY,
            "segments": [
                {"text": "The phrase 'biological variety'", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "first appeared", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in 1968,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "when", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an American wildlife scientist", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "argued", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for stronger nature conservation.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the idea", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "did not gain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wide public attention", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "until the 1980s.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 1988,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "scientist Edward Wilson", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "used", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the shorter word", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "biodiversity", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "biodiversity"},
                {"text": "as a book title.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Since then,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "scientists, political leaders, and ordinary citizens", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have used", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this term", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across environmental debates around the world.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In the United States,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an older phrase called 'natural heritage'", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "even broader,", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "it", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "covers", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "geology and physical features", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as well as living organisms.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Researchers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commonly define", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "biodiversity", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "biodiversity"},
                {"text": "as the total range of genes, species,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ecosystems", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "ecosystem"},
                {"text": "within a region.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "This clear model", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "describes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "most real situations", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across land and sea,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "volcanic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "volcanic"},
                {"text": "islands to colourful tropical coral reefs built by tiny", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "polyps.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "polyp"},
                {"text": "Healthy variety at every level", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "natural communities", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recover", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "after storms or temperature changes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conservation teams", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "apply", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these three levels", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to tackle urgent problems in", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fragile", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "fragile"},
                {"text": "habitats,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "including species loss, climate change, heavy resource use,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the spread of", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "invasive", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "invasive"},
                {"text": "species", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that harm native wildlife.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "短语“biological variety”最早出现于 1968 年，当时一位美国野生动物科学家呼吁加强自然保护。"
                "不过，这一理念直到 20 世纪 80 年代才获得广泛公众关注。1988 年，科学家爱德华·威尔逊将简短的 biodiversity 一词用作书名。"
                "从那以后，世界各地的科学家、政治领导人和普通民众在环境讨论中都频繁使用这个术语。"
                "在美国，一个更古老的短语“自然遗产”涵盖范围更广，因为它除生物体之外还包括地质与地表物理特征。"
                "研究人员通常将生物多样性界定为一个区域内基因、物种和生态系统的总和。这一清晰模型适用于陆地与海洋中的绝大多数现实情境，从火山岛屿到由微小珊瑚虫筑造的绚丽热带珊瑚礁皆是如此。"
                "各个层面的健康多样性帮助自然群落在风暴或气温变化后得以恢复。"
                "如今，保护团队运用这三个层面来应对脆弱栖息地面临的紧迫问题，包括物种丧失、气候变化、资源过度消耗以及危害本土野生动物的入侵物种扩散。"
            ),
            "comprehensionCheck": {
                "question": "作者在短文最后一句列举物种丧失、气候变化与入侵物种等紧迫问题，其主要写作意图是什么？",
                "options": [
                    "对比基因、物种与生态三层模型在历史研究中的演进顺序",
                    "追溯美国自然遗产短语如何先于生物多样性一词广泛传播",
                    "说明三层生物多样性模型当前如何服务于脆弱栖息地保护",
                ],
                "correctIndex": 2,
                "explanation": (
                    "短文末句原文为 “Today, conservation teams apply these three levels to tackle urgent problems in fragile habitats, "
                    "including species loss, climate change, heavy resource use, and the spread of invasive species that harm native wildlife.”，"
                    "作者列举紧迫问题旨在说明三层模型当前如何用于脆弱栖息地保护，对应第 3 项。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "海洋生态与生物多样性高频同义改写四连配",
                "pairs": [
                    {
                        "stem": "coastal marine habitats that are easily damaged",
                        "paraphrase": "highly fragile underwater ecosystems near shallow beaches",
                        "zh": "极易受损的沿海海洋栖息地 ⇄ 近岸浅滩高度脆弱的水下生态系统",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "not enough clear sunlight for reef survival",
                        "paraphrase": "insufficient daylight to allow corals to grow",
                        "zh": "缺乏维持珊瑚生存的阳光 ⇄ 光照不足以支持珊瑚继续生长",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "pushed upward by slow movements of Earth's crust",
                        "paraphrase": "formed through gradual tectonic uplift beneath open oceans",
                        "zh": "由地壳缓慢运动向上推升 ⇄ 通过远洋底部的渐进板块抬升形成",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "reduce new construction projects along coastlines",
                        "paraphrase": "restrict coastal building near shallow reef beaches",
                        "zh": "减少沿海岸线新建工程 ⇄ 限制浅水珊瑚礁海滩周边建筑开发",
                        "ruleType": "近义替换",
                    },
                ],
                "source": self_src("L3.9_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_STD_PROMPT + "（作答证据请仅按顺序列出所选 3 个英文原词）",
                "tokens": ["Warm", "oceans", "support", "fragile", "reefs", "near", "tropical", "coasts."],
                "targetIndices": [1, 2, 4],
                "explanation": "句子核心主干为：主语核心名词 `oceans` + 谓语动词 `support` + 宾语核心名词 `reefs`；`Warm` 与 `fragile` 均为形容词修饰语，`near tropical coasts` 为地点短语。",
                "source": self_src("L3.9_d1"),
            },
            {
                "kind": "multi_question_passage",
                "title": "阅读单选题（MCQ）排雷实战（Coral Reefs and Ocean Biodiversity）",
                "source": SRC_CORAL,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "A coral reef is a massive underwater structure composed of both living and dead corals. "
                            "In healthy reefs, stony corals dominate because colonial polyps build hard outer skeletons from calcium carbonate. "
                            "Most coral reefs form in warm tropical seas within thirty degrees north and south of the equator. "
                            "These underwater structures shelter thousands of tropical fish and other marine animals, supporting remarkable biodiversity. "
                            "Their bright colours and rich wildlife also attract divers and holidaymakers to famous sites such as Australia's Great Barrier Reef and tropical islands surrounded by clear water off the east coast of Malaysia. "
                            "Local coastal towns often depend heavily on these visitors for seasonal jobs and steady tourism income."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Most modern coral reefs are less than ten thousand years old. "
                            "They began forming after the last ice age, when melting ice caused sea levels to rise and flood flat continental shelves. "
                            "Once coral communities settled on those shallow shelves, they grew steadily upward to keep pace with the rising water. "
                            "However, reefs that grew too slowly became drowned reefs, covered by deep water where too little sunlight could penetrate for further survival. "
                            "Scientists study these ancient reef layers to measure how quickly ocean levels shifted in the past."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Coral reefs do not exist only along continental coastlines; they also develop in open seas around ocean islands. "
                            "The vast majority of these distant coral islands have volcanic origins, growing in wide rings around volcanic peaks rising from the ocean floor. "
                            "A much smaller number have tectonic origins, where slow movements of Earth's crust pushed sections of the deep ocean floor upward towards the sunlit surface. "
                            "In both cases, warm shallow water allows tiny polyps to build lasting rocky reefs across open oceans."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Because corals depend on warm, clear, sunlit water, they grow close to the surface and near coastlines, which makes them highly fragile ecosystems. "
                            "Dirt washed from nearby land makes coastal water cloudy and blocks vital sunlight, while chemical poisons from shore or boats can bleach and kill living corals. "
                            "Shallow reefs are also difficult for ship crews to spot, so ships frequently strike them, damaging both ship bottoms and coral walls. "
                            "To protect marine biodiversity and limit habitat loss, many governments now restrict coastal building near reef beaches and enforce stricter rules for boats operating nearby."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "阅读单选题（靶区定位与原词排雷）",
                        "prompt": "According to the closing sentences of Paragraph A, why are healthy coral reefs economically important to nearby coastal towns?",
                        "options": [
                            "Colonial polyps build solid limestone frames from calcium carbonate.",
                            "Warm tropical seas within thirty degrees of the equator feed reefs.",
                            "Holiday divers drawn by wildlife bring seasonal jobs and income.",
                            "Reef walls shelter thousands of rare tropical fish species year-round.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 A 段末两句：`Their bright colours and rich wildlife also attract divers and holidaymakers ... Local coastal towns often depend heavily on these visitors for seasonal jobs and steady tourism income`，对应第 3 项；其余三项虽均为 A 段原词细节，但属于答非所问干扰项。",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "阅读单选题（段落主旨与写作意图）",
                        "prompt": "What is the writer's main purpose in Paragraph B?",
                        "options": [
                            "To explain how rising sea levels after melting ice formed today's reefs",
                            "To outline coastal dangers to shallow reefs and official protective rules",
                            "To compare volcanic island chains with crust uplift across open oceans",
                            "To show why tropical reef wildlife attracts divers and seasonal income",
                        ],
                        "correctIndex": 0,
                        "explanation": "紧盯 B 段首尾结构：全段围绕冰期后融冰引起海平面上升、现代珊瑚礁在大陆架生长以及生长过慢者被淹没的过程展开，精准对应第 1 项；其余三项分别是 D、C、A 段主旨，严防错段混淆。",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "阅读单选题（范围篡改排雷）",
                        "prompt": "According to Paragraph C, what accounts for the vast majority of coral islands in the open sea?",
                        "options": [
                            "Flat continental shelves flooded after the last ice age ended",
                            "Volcanic peaks rising from the ocean floor in open waters",
                            "Slow crust movements pushing sections of the seafloor upward",
                            "Warm tropical waters stretching thirty degrees from the equator",
                        ],
                        "correctIndex": 1,
                        "explanation": "定位 C 段第二句：`The vast majority of these distant coral islands have volcanic origins, growing in wide rings around volcanic peaks rising from the ocean floor`，对应第 2 项；第 3 项是范围篡改陷阱（原文明确写 `a much smaller number` 为板块构造起源），第 1、4 项来自 A、B 段。",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "阅读单选题（因果拼贴排雷）",
                        "prompt": "In Paragraph D, what makes shallow coral reefs particularly likely to suffer direct collisions with ships?",
                        "options": [
                            "Dirt washed from nearby land turns clear coastal water cloudy.",
                            "Chemical poisons from passing boats bleach living coral walls.",
                            "Strict coastal laws limit where large vessels can drop anchor.",
                            "Shallow reefs near the surface are hard for ship crews to spot.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 D 段第三句：`Shallow reefs are also difficult for ship crews to spot, so ships frequently strike them`，对应第 4 项；第 1、2、3 项均取自 D 段其他威胁或保护条款，属于同段因果张冠李戴干扰。",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Most present-day coral reefs began growing after the last ice age, when melting ice caused sea levels to rise and cover continental shelves. "
                    "Reefs that kept pace with rising water survived, whereas reefs that grew too slowly became drowned reefs beneath deep water with insufficient sunlight."
                ),
                "evidencePhrase": "reefs that grew too slowly became drowned reefs beneath deep water with insufficient sunlight",
                "statement": "Drowned coral reefs were formed when falling sea levels left coral communities exposed to dry air.",
                "answer": "FALSE",
                "step1Hint": "先核对第一句海平面变化方向，再比对第二句中淹没珊瑚礁陷入深水缺乏光照的真实成因。",
                "explanation": "因果与方向双重矛盾（L3.9_s2 因果篡改排雷）！原文明确说明海平面上升（`sea levels to rise`），生长过慢的珊瑚礁沉入深水缺乏阳光而淹没（`became drowned reefs beneath deep water with insufficient sunlight`），而非“海平面下降暴露在干燥空气中”，判 FALSE。",
                "source": SRC_CORAL,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "The term 'biodiversity' appeared in print in 1988 when scientist Edward Wilson used it as a publication title. "
                    "A related phrase in the United States, 'natural heritage', is older than biodiversity and is broader in meaning because it also includes geology and physical land features."
                ),
                "evidencePhrase": "is older than biodiversity and is broader in meaning because it also includes geology and physical land features",
                "statement": "The American expression 'natural heritage' existed before the word 'biodiversity' and covers a broader range of features.",
                "answer": "TRUE",
                "step1Hint": "先定位第二句中的美国短语，再核查它在时间先后和词义范围两方面与生物多样性一词的对比。",
                "explanation": "完整同义改写！原文 `is older than biodiversity` 对应 `existed before`，`is broader in meaning` 对应 `covers a broader range of features`，两项信息均与原文完全吻合，判 TRUE。",
                "source": SRC_BIODIVERSITY,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "各国政府正在限制那些会向脆弱珊瑚礁附近排放有害污染物的沿海项目。",
                "grammarHint": "现在进行时 National governments are limiting + 宾语 coastal projects + that 引导的定语从句修饰 projects。",
                "chunks": [
                    "national governments",
                    "are limiting",
                    "coastal projects",
                    "that release harmful pollutants",
                    "near fragile coral reefs",
                ],
                "distractorChunks": ["volcanic ocean floors", "invasive carbonate species"],
                "fullSentence": "National governments are limiting coastal projects that release harmful pollutants near fragile coral reefs.",
                "source": self_src("L3.9_d5"),
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 单选题 干扰项排除技巧",
            "IELTS reading multiple choice traps",
        ],
    },

    # =========================================================================
    # L3.10 (Order 30) — 阅读多选题与句首配对句尾题
    # Sources: Simple English Wikipedia 'Printing press' & 'Library'
    # =========================================================================
    {
        "lessonId": "L3.10",
        "stageId": "stage_3",
        "order": 30,
        "skillTag": "reading",
        "title": "组合题（八）阅读多选题（5选2）与句首配对句尾题",
        "subtitle": "靠并列路标词一锅端掉 5 选 2，用『句首顺序定位 + 逻辑极性双剪枝』秒杀句尾配对",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱 Unit 9~10 + 完成阅读多选与句尾配对专项 3 篇",
        "source": SRC_PRINTING,
        "slides": [
            {
                "slideId": "L3.10_s1",
                "badge": "核心方法 1/3",
                "headline": "阅读多选题与并列信息题：紧盯并列递进路标词一网打尽",
                "explanation": (
                    "雅思阅读考查多项优势、原因或改进措施时，答案往往集中在同一段的两三句内，由明显的并列或递进路标词串连："
                    "例如 `first ... second ...`、`both ... and ...`、`as well as`、`in addition`、`such as`。"
                    "定位到主语后顺着并列路标扫读，就能把所有平行要点一次收齐，避免漏掉后半句的第二个答案。"
                ),
                "visualExample": {
                    "sentence": "Two nineteenth-century ideas transformed printing: first, steam engines powered the press, and second, rotating cylinders replaced the flatbed.",
                    "highlights": [
                        {"text": "Two nineteenth-century ideas", "role": "subject", "label": "总起数量主语（提示两大改进）"},
                        {"text": "transformed", "role": "verb", "label": "核心谓语动词"},
                        {"text": "printing", "role": "object", "label": "核心宾语"},
                        {"text": "and second,", "role": "signal", "label": "并列路标信号二"},
                    ],
                    "zhTranslation": "十九世纪的两项设想彻底改变了印刷术：第一，蒸汽机驱动印刷机；第二，旋转滚筒取代了平板结构。",
                },
                "quickCheck": {
                    "question": "对照板书例句中的并列路标（first ... and second ...），警惕“半对半错”干扰项，选出完整涵盖例句两项十九世纪印刷革新的组合：",
                    "options": [
                        "Steam engine power and cast-iron press frames",
                        "Cast-iron press frames and rotating cylinders",
                        "Steam engine power and rotating cylinders",
                    ],
                    "correctIndex": 2,
                    "why": "顺着例句里的 `first ... and second ...` 并列路标，可同时提取蒸汽机动力（`steam engines`）与旋转滚筒（`rotating cylinders`），对应第 3 项；前两项均掺入例句未提的 `cast-iron press frames`，属于典型半对半错干扰项。",
                },
            },
            {
                "slideId": "L3.10_s2",
                "badge": "核心方法 2/3",
                "headline": "句首配句尾（Matching Sentence Endings）：顺序定位 + 语法语义双检",
                "explanation": (
                    "句首配句尾题的题干（句子前半段）严格遵循原文先后顺序！"
                    "解题分两步：① 用句首里的专有名词、年代或核心主语按顺序锁定原文对应句；"
                    "② 核对备选句尾时同时做『语法匹配』（主谓单复数、介词搭配与时态连贯）和『语义匹配』（同义改写准确对应原文结果或用途）。"
                ),
                "visualExample": {
                    "sentence": "Although early Roman officials opened twenty-eight public branches, many rare handwritten volumes moved east to Byzantium after the western empire declined.",
                    "highlights": [
                        {"text": "Although early Roman officials opened twenty-eight public branches,", "role": "modifier", "label": "让步背景从句（顺序锚点）"},
                        {"text": "many rare handwritten volumes", "role": "subject", "label": "主句核心主语"},
                        {"text": "moved east", "role": "verb", "label": "核心谓语动词"},
                        {"text": "to Byzantium after the western empire declined.", "role": "modifier", "label": "去向与时间句尾"},
                    ],
                    "zhTranslation": "尽管早期罗马官员开设了 28 家公共分馆，但在西罗马帝国衰落后，许多珍贵手抄典籍向东转移到了拜占庭。",
                },
                "quickCheck": {
                    "question": "运用句首配句尾（顺序定位 + 语法语义双检）对照板书例句，为前半句『Following the decline of the western Roman Empire, many rare handwritten books…』选出唯一匹配的句尾：",
                    "options": [
                        "… were printed on wooden blocks for local urban bookshops.",
                        "… were transferred eastward to new centres in Byzantium.",
                        "… were classified by subject numbers under modern systems.",
                    ],
                    "correctIndex": 1,
                    "why": "按句首 `western Roman Empire` 与复数主语 `many rare handwritten books` 定位例句主句 `moved east to Byzantium`，与第 2 项被动谓语句尾在语法主谓一致与语义上双重精准匹配。",
                },
            },
            {
                "slideId": "L3.10_s3",
                "badge": "考场避坑 3/3",
                "headline": "识破句尾配对头号陷阱：严防『移花接木』张冠李戴",
                "explanation": (
                    "句尾配对题的干扰句尾往往直接改写自原文相邻的另一句话——语法完全通顺，词也都在文章里出现过，但主语张冠李戴！"
                    "例如把『公共图书馆』的功能安到『高校学术图书馆』头上，或把『商业专用图书馆』的访问限制误配给『农村流动图书车』。"
                    "选定句尾前，务必把完整句子连读一遍，确认主语与谓语动作在原文中属于同一个对象。"
                ),
                "visualExample": {
                    "sentence": "Unlike public libraries open to local residents, a private corporate library restricts entry to its own staff.",
                    "highlights": [
                        {"text": "Unlike", "role": "signal", "label": "对比信号（区分两类对象）"},
                        {"text": "a private corporate library", "role": "subject", "label": "核心主语（企业专用图书馆）"},
                        {"text": "restricts", "role": "verb", "label": "谓语动词"},
                        {"text": "entry", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "与向当地居民开放的公共图书馆不同，企业专用图书馆仅限本公司员工进入使用。",
                },
                "quickCheck": {
                    "question": "对照板书例句区分主语对象，下列哪一项准确描述了主句核心对象（private corporate library）的特征？",
                    "options": [
                        "It limits entry strictly to employees working for the owning firm.",
                        "It lends printed books free of charge to local town residents.",
                        "It holds over a million specialised works for university scholars.",
                    ],
                    "correctIndex": 0,
                    "why": "例句主句主语为 `a private corporate library`，其动作是 `restricts entry to its own staff`，对应第 1 项；第 2、3 项分别对应公共图书馆与高校学术图书馆的特征。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "literacy",
                "syllables": ["lit", "er", "a", "cy"],
                "morphemeTip": "4 音节名词，主重音在首音节 /ˈlɪt/，词根 liter 表示“文字、读写”，意为读写能力",
                "phonetic": "/ˈlɪtərəsi/",
                "pos": "n.",
                "zh": "读写能力，识字率",
            },
            {
                "word": "preserve",
                "syllables": ["pre", "serve"],
                "morphemeTip": "pre-（预先）+ serv（保存，守护）➔ 保护，留存，维护",
                "phonetic": "/prɪˈzɜːv/",
                "pos": "v.",
                "zh": "保存，保护，维护",
            },
            {
                "word": "cylinder",
                "syllables": ["cyl", "in", "der"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈsɪl/，指机械结构中的圆柱体或滚筒",
                "phonetic": "/ˈsɪlɪndə(r)/",
                "pos": "n.",
                "zh": "圆柱体，滚筒",
            },
            {
                "word": "academic",
                "syllables": ["ac", "a", "dem", "ic"],
                "morphemeTip": "4 音节形容词，主重音在第 3 音节 /ˈdem/，指大学及学术研究相关的",
                "phonetic": "/ˌækəˈdemɪk/",
                "pos": "adj.",
                "zh": "学术的，高校的",
            },
            {
                "word": "commodity",
                "syllables": ["com", "mod", "i", "ty"],
                "morphemeTip": "4 音节经济阅读高频词，主重音在第 2 音节 /ˈmɒd/，指可交易商品",
                "phonetic": "/kəˈmɒdəti/",
                "pos": "n.",
                "zh": "商品，日用品",
            },
            {
                "word": "typesetting",
                "syllables": ["type", "set", "ting"],
                "morphemeTip": "type（铅字活字）+ setting（排布）➔ 印刷排版工艺",
                "phonetic": "/ˈtaɪpsetɪŋ/",
                "pos": "n.",
                "zh": "排版，排字",
            },
            {
                "word": "decimal",
                "syllables": ["dec", "i", "mal"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈdes/，指十进制的（如 Dewey decimal system）",
                "phonetic": "/ˈdesɪml/",
                "pos": "adj.",
                "zh": "十进制的，小数的",
            },
            {
                "word": "patent",
                "syllables": ["pat", "ent"],
                "morphemeTip": "2 音节高频词，主重音在首音节 /ˈpæt/，可作动词“申请专利”或名词“专利权”",
                "phonetic": "/ˈpætnt/",
                "pos": "v. / n.",
                "zh": "获得专利；专利权",
            },
        ],
        "microReading": {
            "title": "From Carved Woodblocks to Computerised Printing Presses（从木刻雕版到计算机印刷机）",
            "source": SRC_PRINTING,
            "segments": [
                {"text": "The printing press", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "produces", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "numerous identical copies of books and newspapers,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "it", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helped", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "spread", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "literacy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "literacy"},
                {"text": "across Europe.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For centuries,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "printers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "carved", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entire pages", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into solid wooden blocks.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In the fifteenth century,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Johannes Gutenberg", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "introduced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "movable metal letters", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fixed inside a frame.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "This", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "typesetting", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "typesetting"},
                {"text": "method", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "allowed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "one set of letters", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to print almost any page.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Printers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pressed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paper and ink", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "over the metal frame", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "like a stamp,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "producing", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clear text and pictures", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rapidly for growing European towns.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During the nineteenth century,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a German printer", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "moved", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to London in 1804", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "secured", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "financial backing in 1807.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 1810,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "he", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "patented", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "patent"},
                {"text": "a steam-powered press,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "he", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also replaced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the flatbed", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with a spinning", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cylinder.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "cylinder"},
                {"text": "Later,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cheaper paper made from wood", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hot-metal machines", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "made", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "page preparation", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "much faster than hand work.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Further advances", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "continued", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "throughout the twentieth century.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "special computers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "control", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "presses", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "preserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "preserve"},
                {"text": "digital files", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "academic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "academic"},
                {"text": "and commercial publishers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As a result,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "printed books", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have become", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "much cheaper", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "than many other everyday", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commodities,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "commodity"},
                {"text": "so", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "marketing", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now shapes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the final price of a book or magazine", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "more than production expenses.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "印刷机可以印制大量完全相同的书籍和报纸，并帮助读写能力在欧洲广泛传播。"
                "几个世纪以来，印刷工将整页文字雕刻在实心木块上。十五世纪时，约翰内斯·古腾堡引入了固定在框架中的活动金属活字。"
                "这种排版方法让一套字母几乎可以拼印任何页面。印刷工像盖章一样把纸张和油墨压在金属框上，为不断发展的欧洲城镇迅速印出清晰的文字与插图。"
                "十九世纪，一位德国印刷师于 1804 年移居伦敦，并在 1807 年获得资金支持。"
                "1810 年，他为蒸汽动力印刷机申请了专利，还用旋转滚筒取代了平板印刷台。"
                "后来，成本更低的木制纸张与热金属排版机使制版比手工操作快得多。二十世纪印刷技术持续取得更多突破。"
                "如今，专用计算机控制着印刷机，并为学术与商业出版机构保存数字文件。"
                "因此，与许多其他日常商品相比，印刷书籍变得便宜得多，如今营销比生产开支更能决定一本图书或杂志的最终定价。"
            ),
            "comprehensionCheck": {
                "question": "运用本课并列信号扫读法定位短文后半段，后来究竟是哪两项并列技术进步共同使页面制版远快于手工操作？",
                "options": [
                    "可重复组合的活动金属字母与手工压印木质框架",
                    "专为商铺设计的数字排版软件与在线图书数据库",
                    "成本更低的木制纸张与用于制版的热金属排版机",
                ],
                "correctIndex": 2,
                "explanation": (
                    "短文第八句原文为 “Later, cheaper paper made from wood and hot-metal machines made page preparation much faster than hand work.”，"
                    "由并列连词 `and` 连接“木制纸张”与“热金属排版机”两项并列革新，对应第 3 项；第 1 项是十五世纪古腾堡活字印刷特征。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "句首配句尾与并列信息题：印刷与图书馆高频同义改写四连配",
                "pairs": [
                    {
                        "stem": "protect cultural records for future readers",
                        "paraphrase": "preserve knowledge for coming generations",
                        "zh": "为后代读者保护文化记录 ⇄ 为后世留存知识",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "deliver books to remote villages",
                        "paraphrase": "take reading materials to rural areas",
                        "zh": "向偏远村庄送书 ⇄ 将阅读资料带往农村地区",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "borrow materials without paying membership fees",
                        "paraphrase": "obtain a free public library card to borrow books",
                        "zh": "免会员费借阅资料 ⇄ 免费办理公共图书馆借书证借书",
                        "ruleType": "否定转肯定",
                    },
                    {
                        "stem": "list storybooks in alphabetical order of authors",
                        "paraphrase": "arrange fiction alphabetically by the writer's surname",
                        "zh": "按作者字母顺序排列故事书 ⇄ 依作者姓氏字母顺序排布小说",
                        "ruleType": "近义替换",
                    },
                ],
                "source": self_src("L3.10_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_STD_PROMPT,
                "tokens": ["Gutenberg", "improved", "wooden", "presses", "with", "separate", "metal", "letters."],
                "targetIndices": [0, 1, 3],
                "explanation": "句子核心主干为：主语核心名词 `Gutenberg` + 谓语动词 `improved` + 宾语核心名词 `presses`；`wooden` 修饰宾语，`with separate metal letters` 为方式介词短语。",
                "source": self_src("L3.10_d1"),
            },
            {
                "kind": "multi_question_passage",
                "title": "句首配句尾（共享句尾池）与阅读单选组合实战（Libraries: Past, Present and Purpose）",
                "source": SRC_LIBRARY,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "A library is a collection of books and other information sources designed to provide public or institutional access to knowledge. "
                            "Unlike a bookshop that sells titles for profit, a library lends materials for weeks at a time and preserves cultural records for coming generations. "
                            "Alongside printed books, modern libraries hold films, sound recordings, maps, photographs, computer software, and online databases. "
                            "With the steady rise of literacy, libraries have become essential centres for both personal hobbies and public research."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Different types of libraries serve distinct audiences across towns and campuses. "
                            "Most towns operate a public library where local residents can obtain a free membership card to borrow books and language materials. "
                            "Inside public branches, storybooks are arranged in alphabetical order by the writer's surname, while factual reference books receive subject numbers under systems such as the Dewey decimal system. "
                            "In isolated rural communities, mobile libraries carry collections directly to readers who live far from town centres. "
                            "By contrast, university academic libraries hold over a million specialised works for students and professors, rarely stocking general children's stories unless studied in class. "
                            "Meanwhile, small special libraries focus on one narrow field or belong to private companies solely for employee use."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Libraries have existed across human societies for more than five thousand years. "
                            "The earliest known library was uncovered in Iraq and belonged to the ancient Sumerian civilisation, whose early writers pressed signs onto hardened tablets rather than paper sheets. "
                            "Later, the Library of Alexandria in Egypt grew into the largest library of the ancient world before its destruction around 30 BC. "
                            "In ancient Rome, a senior officer under Julius Caesar founded the first public library, and the city eventually operated twenty-eight public branches for its citizens."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "After the western Roman Empire declined, many valuable works moved east to Byzantium, while monasteries and Islamic cities built new centres where science and philosophy survived. "
                            "Christian monks and Islamic libraries even exchanged handwritten books so both sides could make copies and preserve rare knowledge. "
                            "Today, trained librarians who hold university degrees in library science guide visitors through print shelves and digital networks alike. "
                            "In 2020, global health restrictions forced libraries worldwide to rethink which in-person services to pause and which digital offerings to expand."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "句首配句尾 (共享句尾池 1/2)",
                        "prompt": "Complete the sentence using the shared ending pool: 'Public libraries organise factual reference books on their shelves…'",
                        "options": [
                            "by restricting entry strictly to workers of a private business.",
                            "by sorting storybooks alphabetically using the writer's surname.",
                            "by pressing written signs onto hardened tablets instead of paper.",
                            "by using subject number systems such as the Dewey decimal system.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 B 段第三句：`while factual reference books receive subject numbers under systems such as the Dewey decimal system`，与共享池第 4 项语法和语义双重匹配；第 2 项对应 storybooks，属移花接木干扰。",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "句首配句尾 (共享句尾池 2/2)",
                        "prompt": "Complete the sentence using the shared ending pool: 'Early writers in ancient Iraq created the oldest discovered library records…'",
                        "options": [
                            "by restricting entry strictly to workers of a private business.",
                            "by sorting storybooks alphabetically using the writer's surname.",
                            "by pressing written signs onto hardened tablets instead of paper.",
                            "by using subject number systems such as the Dewey decimal system.",
                        ],
                        "correctIndex": 2,
                        "explanation": "按顺序定位 C 段第二句：`The earliest known library was uncovered in Iraq... whose early writers pressed signs onto hardened tablets rather than paper sheets`，匹配共享池第 3 项。",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "并列信息组合单选（both ... and ...）",
                        "prompt": "According to Paragraph A, which two broad purposes joined by 'both' and 'and' do modern libraries serve as literacy rises?",
                        "options": [
                            "Personal hobbies together with public research",
                            "Commercial book sales together with public research",
                            "Personal hobbies together with private company profit",
                            "Commercial book sales together with employee training",
                        ],
                        "correctIndex": 0,
                        "explanation": "运用并列路标法定位 A 段末句：`libraries have become essential centres for both personal hobbies and public research`，完整收齐并列两项对应第 1 项；第 2、3 项均为半对半错干扰。",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "阅读单选题（顺序细节定位）",
                        "prompt": "According to Paragraph D, what prompted libraries worldwide to pause some in-person services and expand digital offerings in 2020?",
                        "options": [
                            "The steady rise of literacy rates across modern urban centres",
                            "Global health restrictions affecting daily branch services",
                            "The transfer of ancient collections toward eastern cities",
                            "The use of travelling book vans serving isolated villages",
                        ],
                        "correctIndex": 1,
                        "explanation": "按 A→D 顺序定位 D 段末句：`In 2020, global health restrictions forced libraries worldwide to rethink which in-person services to pause and which digital offerings to expand`，精准对应第 2 项；其余三项分别出自 A、D 前半段与 B 段，均非 2020 年调整原因。",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Many colleges and universities run large academic libraries containing over a million specialised books for students, professors, and researchers. "
                    "Unlike local public libraries, academic libraries usually do not keep general fiction or children's books unless those works are being studied in a course."
                ),
                "evidencePhrase": "usually do not keep general fiction or children's books unless those works are being studied in a course",
                "statement": "University academic libraries mainly fill their shelves with popular children's stories and general fiction.",
                "answer": "FALSE",
                "step1Hint": "先定位第二句开头的对比短语，再核查高校学术图书馆对小说和儿童读物的馆藏规定。",
                "explanation": "与原文正面冲突！原文第二句明确指出学术图书馆通常不收藏普通小说或儿童读物（`usually do not keep general fiction or children's books`），除非课程研究需要，与题干声称“主要摆满儿童故事和小说”完全相反，判 FALSE。",
                "source": SRC_LIBRARY,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "During the 1400s, Johannes Gutenberg developed separate metal letters fixed inside a frame for rapid page printing. "
                    "During the early 1800s, a German printer moved to London, obtained financial support in 1807, and patented a steam-powered press in 1810."
                ),
                "evidencePhrase": "obtained financial support in 1807, and patented a steam-powered press in 1810",
                "statement": "The German printer who moved to London earned a larger personal fortune from his steam press than Johannes Gutenberg made.",
                "answer": "NOT GIVEN",
                "step1Hint": "核对两句关于古腾堡与那位移居伦敦的德国印刷师发明与资助经历的陈述，检查原文是否比较过二人的个人财富收益。",
                "explanation": "无端比较陷阱！原文仅交代那位德国印刷师在 1807 年获得资助并于 1810 年申请专利，全文从未提及两人各自赚取了多少个人财富，更无二者收益高低之比，判 NOT GIVEN。",
                "source": SRC_PRINTING,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "公共图书馆帮助学生养成良好的阅读习惯，并为后代保存宝贵的文化记录。",
                "grammarHint": "主语 Public libraries + 并列谓语动词 help ... and preserve ...。",
                "chunks": [
                    "public libraries",
                    "help students build",
                    "good reading habits",
                    "and preserve valuable",
                    "cultural records",
                    "for future generations",
                ],
                "distractorChunks": ["carved wooden cylinders", "patented private commodities"],
                "fullSentence": "Public libraries help students build good reading habits and preserve valuable cultural records for future generations.",
                "source": self_src("L3.10_d5"),
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 句首配句尾 顺序原则",
            "雅思阅读 多选题 5选2 并列信号",
        ],
    },

    # =========================================================================
    # L3.11 (Order 31) — 考场提速核武器：平行阅读法实战
    # Sources: Simple English Wikipedia 'Renewable energy' & 'Hydroponics'
    # =========================================================================
    {
        "lessonId": "L3.11",
        "stageId": "stage_3",
        "order": 31,
        "skillTag": "reading",
        "title": "考场提速核武器 —— 平行阅读法实战",
        "subtitle": "建立『跨题型锚点购物篮』，每读完一段同步收割主旨、填空、人名与判断，彻底告别返工重读",
        "estimatedMinutes": 30,
        "practiceMinutes": 100,
        "arenaJumpModule": "reading",
        "star3Homework": "完成双栏学术阅读综合平行扫读连刷 8 篇（单篇严格压进 20 分钟内）",
        "source": SRC_RENEWABLE,
        "slides": [
            {
                "slideId": "L3.11_s1",
                "badge": "核心方法 1/3",
                "headline": "告别串行重读：按段落一次同步推进多组题型",
                "explanation": (
                    "面对 800 词左右的学术长文与 13 至 14 道混合题（本课冲刺含 15 题高强度演练，涵盖标题配对 + TFNG + 填空 + 单选），若先为标题通读一遍、再为判断重读一遍、最后为填空再读一遍，20 分钟必然超时。"
                    "平行阅读法的核心是『文章只读一遍』：先看清各类题型的排头题锚点，随后逐段精读，每读完一段立刻同步结算该段涉及的所有题型。"
                ),
                "visualExample": {
                    "sentence": "A large onshore wind farm spreads hundreds of turbines across open farmland, yet local farmers still cultivate crops on the ground between towers.",
                    "highlights": [
                        {"text": "A large onshore wind farm", "role": "subject", "label": "段落主题主语"},
                        {"text": "spreads", "role": "verb", "label": "核心谓语动词"},
                        {"text": "hundreds of turbines", "role": "object", "label": "规模宾语"},
                        {"text": "yet", "role": "signal", "label": "转折细节信号"},
                    ],
                    "zhTranslation": "一座大型陆上风电场在开阔农田上分布着数百台风机，但当地农民依然在风机塔架之间的土地上种植农作物。",
                },
                "quickCheck": {
                    "question": "运用平行阅读法一次读完含板书例句的段落后，你可以不返工直接同步完成哪一组跨题型（填空 + 判断）结账任务？",
                    "options": [
                        "同步完成海上选址填空 offshore 与叶片高度限制判断",
                        "同步完成风机数量填空 turbines 与风机间农田耕种判断",
                        "同步完成光伏转换填空 sunlight 与电网连接规划判断",
                    ],
                    "correctIndex": 1,
                    "why": "板书例句在同一句内同时交代了风机规模（`hundreds of turbines`）与塔间土地复用（`cultivate crops on the ground between towers`），读完该段即可一次性同步结算填空与判断两类题，对应第 2 项。",
                },
            },
            {
                "slideId": "L3.11_s2",
                "badge": "核心方法 2/3",
                "headline": "平行阅读四步微操：建锚点篮 ➔ 按段结账 ➔ 即时递补",
                "explanation": (
                    "实战四步标准动作：① 考试开始后先用读文前 60 秒浏览所有题型，把 TFNG、单选以及顺序列出的填空题排头醒目锚点（年份、国名、专名、数据）装进『锚点篮』；"
                    "② 读 A 段并立即选出 A 段标题（如有标题题）；③ 检查 A 段是否命中锚点篮中的填空、判断或单选，命中即填答；"
                    "④ 每解决一道题，立刻看一眼该题型下一题的锚点补进篮子，再继续读 B 段。"
                ),
                "visualExample": {
                    "sentence": "Between 2013 and 2018, global solar photovoltaic capacity climbed by roughly 60% across Europe, Asia, and North America.",
                    "highlights": [
                        {"text": "Between 2013 and 2018,", "role": "modifier", "label": "年份区间铁锚（装入锚点篮）"},
                        {"text": "global solar photovoltaic capacity", "role": "subject", "label": "核心主题主语"},
                        {"text": "climbed", "role": "verb", "label": "核心谓语动词"},
                        {"text": "by roughly 60%", "role": "modifier", "label": "百分比定位锚点"},
                    ],
                    "zhTranslation": "2013 至 2018 年间，全球太阳能光伏装机容量在欧洲、亚洲和北美增长了约 60%。",
                },
                "quickCheck": {
                    "question": "读文前 60 秒将醒目锚点装入平行阅读『锚点篮』后，读完含板书例句的段落时，你应从篮中勾销哪一组命中锚点并立刻递补下一题？",
                    "options": [
                        "1627, Francis Bacon, soil",
                        "1930, Berkeley, solution",
                        "2013, 2018, solar, 60%",
                    ],
                    "correctIndex": 2,
                    "why": "板书例句精准命中 `2013`、`2018`、`solar` 与 `60%` 四枚醒目锚点，读完即刻结账勾销并递补下一题锚点，对应第 3 项；前两组属于其他段落的历史年份锚点。",
                },
            },
            {
                "slideId": "L3.11_s3",
                "badge": "考场避坑 3/3",
                "headline": "双锚点防脱轨机制：同时记两题，撞见后题立刻夹逼回查",
                "explanation": (
                    "使用平行阅读法时，如果某道顺序题（例如 Q2 或 Q5）没有大写词，全句都被高度同义改写，单记一题很容易读过头。"
                    "防脱轨保险就是每种顺序题始终同时记 **2 道相邻题（如 Q1 + Q2 或 Q4 + Q5）** 的锚点："
                    "一旦你在 C 段撞见了 Q3 的醒目锚点（如 `Denmark` 或 `1930`），就能 100% 确定 Q2 一定夹在 Q1 结束位置与 C 段该锚点之间，立即三明治回查即可秒杀。"
                ),
                "visualExample": {
                    "sentence": "Although wind and solar power fluctuate with the weather, grid operators in Denmark and Spain manage variable electricity safely.",
                    "highlights": [
                        {"text": "Although", "role": "signal", "label": "让步转折信号"},
                        {"text": "grid operators in Denmark and Spain", "role": "subject", "label": "双国名醒目主语锚点"},
                        {"text": "manage", "role": "verb", "label": "主句谓语动词"},
                        {"text": "variable electricity", "role": "object", "label": "核心宾语"},
                    ],
                    "zhTranslation": "尽管风电和太阳能发电会随天气波动，但丹麦和西班牙的电网调度方仍能安全管理波动电力。",
                },
                "quickCheck": {
                    "question": "按顺序做 TFNG 时，你已在 A 段末句确定 Q1 答案，并在 C 段首句撞见 Q3 的双国名锚点 Denmark and Spain。被漏掉的 Q2 必然位于哪一区间，应立刻夹逼回查？",
                    "options": [
                        "A 段末句与 C 段首句之间的 B 段区间",
                        "B 段末句与 D 段首句之间的 C 段区间",
                        "D 段末句与 F 段首句之间的 E 段区间",
                    ],
                    "correctIndex": 0,
                    "why": "TFNG 严格遵循顺序出题原则，Q1 已在 A 段末句定位，Q3 锚点位于 C 段首句，因此 Q2 必然夹在 A 段末句与 C 段首句之间的 B 段区间，对应第 1 项。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "hydroponics",
                "syllables": ["hy", "dro", "pon", "ics"],
                "morphemeTip": "4 音节词，主重音在第 3 音节 /ˈpɒn/，由表示水的词首 hydro- 构成，指无土水培技术",
                "phonetic": "/ˌhaɪdrəˈpɒnɪks/",
                "pos": "n.",
                "zh": "水培法，无土栽培",
            },
            {
                "word": "photovoltaic",
                "syllables": ["pho", "to", "vol", "ta", "ic"],
                "morphemeTip": "5 音节能源高频词，主重音在第 4 音节 /ˈteɪ/，指把阳光直接转为电能的光伏技术",
                "phonetic": "/ˌfəʊtəʊvɒlˈteɪɪk/",
                "pos": "adj.",
                "zh": "光伏的，光电的",
            },
            {
                "word": "circulate",
                "syllables": ["cir", "cu", "late"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈsɜː/，指液体或空气在系统内循环流动",
                "phonetic": "/ˈsɜːkjəleɪt/",
                "pos": "v.",
                "zh": "循环，流通",
            },
            {
                "word": "variable",
                "syllables": ["var", "i", "a", "ble"],
                "morphemeTip": "var（变化）+ -able（可……的）➔ 易变的，波动的（能源阅读常指风光波动发电）",
                "phonetic": "/ˈveəriəbl/",
                "pos": "adj.",
                "zh": "易变的，波动的",
            },
            {
                "word": "emission",
                "syllables": ["e", "mis", "sion"],
                "morphemeTip": "e-（向外）+ miss（送出）+ -ion（名词后缀）➔ 气体排放，排放物",
                "phonetic": "/ɪˈmɪʃn/",
                "pos": "n.",
                "zh": "排放，排放物",
            },
            {
                "word": "algae",
                "syllables": ["al", "gae"],
                "morphemeTip": "2 音节生物复数名词，主重音在首音节 /ˈæl/，指水中生长的藻类",
                "phonetic": "/ˈældʒiː/",
                "pos": "n.",
                "zh": "藻类，海藻",
            },
            {
                "word": "porous",
                "syllables": ["po", "rous"],
                "morphemeTip": "2 音节材料科学高频词，主重音在首音节 /ˈpɔː/，指表面布满细孔、可透水透气的",
                "phonetic": "/ˈpɔːrəs/",
                "pos": "adj.",
                "zh": "多孔的，透气的",
            },
            {
                "word": "gravity",
                "syllables": ["grav", "i", "ty"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈɡræv/，指地球引力或重力",
                "phonetic": "/ˈɡrævəti/",
                "pos": "n.",
                "zh": "重力，引力",
            },
        ],
        "microReading": {
            "title": "The Rapid Rise of Modern Renewable Energy（现代可再生能源的迅速崛起）",
            "source": SRC_RENEWABLE,
            "segments": [
                {"text": "Renewable energy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from natural resources", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that replace themselves quickly.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Unlike coal or oil,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clean power", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "creates", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far fewer greenhouse gas", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emissions", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "emission"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local pollutants.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "communities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "used", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wind, water, and sunlight", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for centuries,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "large-scale electrical production", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accelerated", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sharply after 2004.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Between 2004 and 2009,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "global capacity", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "expanded", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by ten to sixty per cent each year,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with grid-connected", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "photovoltaic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "photovoltaic"},
                {"text": "solar systems growing fastest.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Wind energy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also grew", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rapidly across Europe, Asia, and North America.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By 2020,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wind power", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "supplied", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "about five per cent of world electricity,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "it", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reached", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "roughly nineteen per cent in Denmark.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Critics", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warn", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wind and solar supplies", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "variable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "variable"},
                {"text": "because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the weather", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shifts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the International Energy Agency", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "notes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stronger grids and flexible demand", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "manage", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fluctuating output", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "effectively.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "solar thermal power stations", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have also expanded", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across sunny regions in Spain and the United States,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "some modern farms", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pair", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "solar panels", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hydroponics", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hydroponics"},
                {"text": "systems that", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "circulate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "circulate"},
                {"text": "clean water continuously.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Together,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these clean technologies", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reduce", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fuel bills", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the environment", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for future generations.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "可再生能源来自能够迅速自我补充的自然资源。与煤炭或石油不同，清洁电力产生的温室气体排放和局部污染物要少得多。"
                "尽管人类社区使用风力、水力和阳光已有数百年，但大规模发电在 2004 年之后急剧加速。"
                "2004 至 2009 年间，全球装机容量每年增长 10% 至 60%，其中并网光伏太阳能系统增速最快。"
                "风能在欧洲、亚洲和北美也迅速扩张。到 2020 年，风电约占全球用电量的 5%，在丹麦则达到约 19%。"
                "批评者警告称，由于天气每天变化，风能和太阳能供应具有波动性。不过，国际能源署指出，更强大的电网和灵活需求能够有效管理波动输出。"
                "与此同时，光热发电站也在西班牙和美国光照充足的地区不断扩张，而一些现代农场还将太阳能电池板与持续循环清水的无土水培系统相结合。"
                "这些清洁技术共同降低了燃料账单，并为子孙后代保护环境。"
            ),
            "comprehensionCheck": {
                "question": "根据短文后半段信息，一些现代农场是如何将太阳能技术应用于农业生产的？",
                "options": [
                    "通过并网光伏系统加快全球年度装机扩容速度",
                    "将太阳能电池板与循环清水的无土水培系统结合",
                    "依靠更强大的电网连接与灵活的用电需求管理",
                ],
                "correctIndex": 1,
                "explanation": (
                    "短文倒数第二句原文为 “while some modern farms pair solar panels with hydroponics systems that circulate clean water continuously.”，"
                    "明确说明现代农场将太阳能电池板与无土水培系统相结合，对应第 2 项；第 3 项是国际能源署管理发电波动的对策，第 1 项是 2004 至 2009 年全球扩容表现。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "平行阅读高频能源与水培同义改写四连配",
                "pairs": [
                    {
                        "stem": "zero fuel cost while operating",
                        "paraphrase": "no ongoing fuel costs during generation",
                        "zh": "运行时零燃料成本 ⇄ 发电期间无持续燃料开支",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "follow the Sun across the sky",
                        "paraphrase": "use frames that track the Sun's path",
                        "zh": "跟随太阳在天空移动 ⇄ 使用追踪太阳轨迹的支架",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "keep daylight away from water tanks",
                        "paraphrase": "block sunlight from reaching stored nutrient liquid",
                        "zh": "让储水箱避开日光 ⇄ 阻挡阳光照进储存的营养液",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "become completely independent in oil",
                        "paraphrase": "reach full self-sufficiency in oil",
                        "zh": "实现石油完全自主（形容词 independent ⇄ 名词 self-sufficiency）",
                        "ruleType": "词性转换",
                    },
                ],
                "source": self_src("L3.11_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_STD_PROMPT,
                "tokens": ["Solar", "panels", "generate", "clean", "electricity", "without", "extra", "fuel."],
                "targetIndices": [1, 2, 4],
                "explanation": "句子核心主干为：主语核心名词 `panels` + 谓语动词 `generate` + 宾语核心名词 `electricity`；`Solar` 与 `clean` 为形容词修饰语，`without extra fuel` 为方式介词短语。",
                "source": self_src("L3.11_d1"),
            },
            {
                "kind": "gap_completion",
                "title": "平行阅读双锚点夹逼原词填空（Solar Power and Wind Farms）",
                "variant": "summary",
                "source": "reading",
                "contentSource": SRC_RENEWABLE,
                "wordLimit": "ONE WORD ONLY",
                "passage": (
                    "Solar photovoltaic cells convert sunlight directly into electricity, and large solar power stations have expanded rapidly across Europe, Asia, and North America. "
                    "Global solar capacity increased by roughly 60% between 2013 and 2018, making sunlight one of the fastest-growing clean energy sources in the world. "
                    "Many modern solar parks share space with local agriculture, and some sites install automatic tracking frames that follow the Sun's daily path across the sky to produce more electricity than fixed panels can. "
                    "During daily operation, these stations incur no fuel costs and release no exhaust emissions. "
                    "Wind farms follow a similar pattern of shared land use. "
                    "A large onshore wind farm groups several hundred individual wind machines over a broad area, yet farmers continue raising animals or planting crops on the ground between towers. "
                    "Engineers also construct wind farms offshore where steady ocean winds blow strongly. "
                    "By 2020, wind energy generated about 19% of national electricity in Denmark, 11% in Spain and Portugal, and 9% in Ireland. "
                    "Although both wind and sunlight vary with changing weather, careful grid planning and wider electrical links allow modern power networks to balance supply reliably."
                ),
                "template": (
                    "Some modern solar parks generate more power than fixed panels can by installing automatic [0] frames that follow the Sun across the sky. "
                    "Onshore wind sites group hundreds of machines across wide countryside while allowing local farmers to keep growing [1] between the towers. "
                    "In Europe, wind generation reached roughly 19% of national power in [2]."
                ),
                "answers": [["tracking"], ["crops"], ["Denmark"]],
                "explanation": (
                    "运用双锚点防脱轨夹逼法：先在锚点篮同时记下第 2 空（无大写词）与第 3 空醒目锚点 `19% / Europe`；"
                    "第 1 空定位第三句 `install automatic tracking frames that follow the Sun's daily path`，填唯一原词 `tracking`；"
                    "即使第 2 空被同义改写（growing 替换 planting），一旦在第八句撞见 `19% ... Denmark`，即可在第三句与第八句之间夹逼锁定第六句 `planting crops`，填 `crops`；"
                    "第 3 空定位第八句 `19% of national electricity in Denmark`，直填国名 `Denmark`。"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Today, Brazil runs one of the world's largest clean transport programmes, making liquid fuel from sugar cane. "
                    "This plant-based fuel now supplies 18% of the nation's motor fuel. "
                    "As a result, Brazil, which formerly imported a large share of the oil needed for domestic use, reached full independence in oil supplies."
                ),
                "evidencePhrase": "Brazil, which formerly imported a large share of the oil needed for domestic use, reached full independence in oil supplies",
                "statement": "Through its sugar-cane fuel programme, Brazil moved from importing much of its oil to achieving full oil independence.",
                "answer": "TRUE",
                "step1Hint": "定位第三句中的非限制性定语从句与主句结果，比对巴西过去与现在在石油供应上的转变。",
                "explanation": "完整同义改写！原文第三句指出巴西过去进口大部分国内所需石油（`formerly imported a large share of the oil needed for domestic use`），如今实现了石油供应完全自主（`reached full independence in oil supplies`），与题干完全一致，判 TRUE。",
                "source": SRC_RENEWABLE,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "一台电动机循环富含营养的水，这些水会流经一个细滤网。",
                "grammarHint": "主语 An electric motor + 谓语 circulates + 宾语 nutrient-rich water + that 引导的定语从句 passes through a fine filter。",
                "chunks": [
                    "an electric motor",
                    "circulates",
                    "nutrient-rich water",
                    "that passes through",
                    "a fine filter",
                ],
                "distractorChunks": ["without variable gravity", "generating solar emissions"],
                "fullSentence": "An electric motor circulates nutrient-rich water that passes through a fine filter.",
                "source": self_src("L3.11_d4"),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "平行阅读与双锚点夹逼限时冲刺：无土水培农业 (Hydroponics: Growing Crops Without Soil)",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia (CC BY-SA 4.0)",
                "source": SRC_HYDROPONICS,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Hydroponics is a practical method of growing plants directly in mineral nutrients dissolved in water rather than in natural soil. "
                            "Vegetables, flowers, and kitchen herbs can all grow well inside water-based systems once farmers supply balanced plant foods straight to the roots. "
                            "Although modern indoor farms look very advanced, the basic idea is actually centuries old. "
                            "The earliest published book examining land plants grown without soil was written by Francis Bacon and printed in 1627, one year after his death. "
                            "More than three centuries later, in 1930, a scientist at the University of California, Berkeley, announced that water-solution culture could support commercial crop production on a meaningful farming scale. "
                            "Since that landmark claim, engineers have created several distinct methods suited to homes, city greenhouses, and even space research."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "A standard closed unit relies on several linked mechanical parts working together smoothly. "
                            "A central tank holds the nutrient solution, while an electric motor pumps the liquid steadily past every plant so roots stay evenly fed throughout the day. "
                            "Farmers also install a fine filter along the return path to capture loose particles and collected waste before the liquid returns to the main tank. "
                            "The entire water channel is normally enclosed and covered to block stray light and stop unwanted algae from spreading inside the pipes. "
                            "Indoor farms replace natural sunshine with specialised electric lamps whose light balance supports healthy leaf growth. "
                            "To hold stems upright, workers pack marble-sized porous stone pebbles around each plant, yet these baked stones release no mineral nutrients into the water."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Space design in soil-free farming generally follows two simple plans: flat farming places trays side by side at one height, whereas stacked farming arranges growing shelves one above another to multiply output inside small urban buildings. "
                            "One of the easiest operating methods is the static solution system, in which plants sit or float above a container of still nutrient water. "
                            "Because this layout needs very few moving parts, small home growers and school classrooms often choose it as a reliable starting point. "
                            "A simple control device adds fresh liquid whenever levels drop so roots never dry out, and farmers replace the entire batch every week or two to keep nutrient levels balanced. "
                            "Because still water encourages green algae that steal minerals and cover tiny root hairs, staff wrap containers in black plastic or metal foil to keep daylight away from the solution."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "In contrast to static basins, continuous-flow culture sends a steady stream of nutrient water directly across bare roots or through thin fibre pads inside shallow channels. "
                            "A storage tank sits slightly higher than the crop beds so gravity pulls the liquid gently downward past the plants into a lower basin, where a small electric pump returns it to the top. "
                            "This continuous movement delivers nutrients efficiently, allows fresh oxygen to reach the roots, and lets staff adjust mineral strength easily inside one central storage tank. "
                            "However, its channels must maintain an even slope so water never pools in flat spots, and any breakdown in the water pump leaves exposed roots with very little reserve water until repairs finish."
                        ),
                    },
                    {
                        "label": "E",
                        "text": (
                            "A more advanced approach avoids pumps sitting in deep water altogether by hanging plant roots freely inside an enclosed dark space and spraying them with a fine nutrient mist. "
                            "Invented in 1983, this mist-based method gives hanging roots direct access to oxygen and has successfully grown seed potatoes, tomatoes, green crops, and small salad leaves. "
                            "Space scientists at NASA take a strong interest in mist farming because controlling a fine spray is much easier than managing open liquids floating in zero gravity. "
                            "Another practical advantage is that young mist-grown plants move smoothly into ordinary soil without a slow recovery phase while they adjust to outdoor garden conditions. "
                            "Nevertheless, mist units remain clearly more expensive to build and maintain than standard water-based hydroponics setups."
                        ),
                    },
                    {
                        "label": "F",
                        "text": (
                            "Farmers seeking simpler hardware also choose three low-energy or easy-to-control alternatives. "
                            "In passive systems, plants root inside porous materials such as light stone pieces, coconut shells, or glass fibre that hold moisture while leaving plenty of air spaces around the roots. "
                            "This gentle setup is easy to manage and suits tropical flowers that naturally grow with their roots in warm, damp air. "
                            "Meanwhile, gravity-fed pot setups position a high water tank above potted plants so water moves downward in a controlled flow and rises softly into pots without using electricity. "
                            "Finally, flood-and-drain units keep a nutrient tank beneath the growing tray and regularly pump or lift water upward to soak the roots before letting the liquid drain straight back into storage. "
                            "Together, these varied methods allow farmers to match equipment complexity to local budgets and climate needs."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Historical origins of soil-free plant cultivation",
                            "Core mechanical parts inside a closed water unit",
                            "Continuous-flow channels and pump-failure risks",
                            "Mist-based root farming, space trials, and expense",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段依次介绍了水箱、电动机、滤网、遮光封闭管道、专用植物灯及多孔石粒支撑物等核心机械部件，主旨对应第 2 项；其余三项分别为 A、D、E 段的段落主旨。",
                    },
                    {
                        "qId": "q2",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Historical origins of soil-free plant cultivation",
                            "Core mechanical parts inside a closed water unit",
                            "Continuous-flow channels and pump-failure risks",
                            "Mist-based root farming, space trials, and expense",
                        ],
                        "correctIndex": 3,
                        "explanation": "E 段聚焦 1983 年发明的喷雾栽培技术，涵盖其供氧与移栽优势、NASA 零重力太空试验兴趣以及较高的建造成本，主旨对应第 4 项；其余三项分别为 A、B、D 段的段落主旨。",
                    },
                    {
                        "qId": "q3",
                        "subKind": "tfng",
                        "statement": "Francis Bacon's book on growing land plants without soil was published after his death.",
                        "answer": "TRUE",
                        "explanation": "定位 A 段第四句：`written by Francis Bacon and printed in 1627, one year after his death`，与题干完全吻合，判 TRUE。",
                    },
                    {
                        "qId": "q4",
                        "subKind": "tfng",
                        "statement": "The Berkeley scientist from 1930 sold more vegetables than traditional soil farms in California.",
                        "answer": "NOT GIVEN",
                        "explanation": "定位 A 段第五句：仅说明该伯克利科学家于 1930 年提出溶液栽培可用于农业规模作物生产，原文从未提及他在加州销售蔬菜或与传统土壤农场比较销量，判 NOT GIVEN。",
                    },
                    {
                        "qId": "q5",
                        "subKind": "tfng",
                        "statement": "Porous stone pebbles used in closed units release extra mineral nutrients directly into the water.",
                        "answer": "FALSE",
                        "explanation": "运用双锚点防脱轨夹逼法（q4 定位 A 段 `1930 / Berkeley`，q6 锚定 D 段 `continuous-flow`，q5 必夹在 A–D 之间）锁定 B 段末句：`workers pack marble-sized porous stone pebbles around each plant, yet these baked stones release no mineral nutrients into the water`，原文明确写明不向水中释放任何矿物质营养，与题干正面矛盾，判 FALSE。",
                    },
                    {
                        "qId": "q6",
                        "subKind": "tfng",
                        "statement": "If a water pump breaks down in a continuous-flow channel, plant roots have very little reserve water left.",
                        "answer": "TRUE",
                        "explanation": "定位 D 段末句：`any breakdown in the water pump leaves exposed roots with very little reserve water until repairs finish`，与题干完全一致，判 TRUE。",
                    },
                    {
                        "qId": "q7",
                        "subKind": "tfng",
                        "statement": "Flood-and-drain units are currently more popular with commercial farms than any other soil-free system.",
                        "answer": "NOT GIVEN",
                        "explanation": "定位 F 段第五句：原文仅介绍了涨落式灌溉系统将水箱置于栽培盘下方并定时抽水与回流的工作原理，全文从未提及其在商业农场中的受欢迎程度或排名，判 NOT GIVEN。",
                    },
                    {
                        "qId": "q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "A fine [0] along the return path traps loose particles before liquid goes back into the central tank.",
                        "acceptedAnswers": ["filter"],
                        "explanation": "定位 B 段第三句：`install a fine filter along the return path to capture loose particles`，直填原词 `filter`。",
                    },
                    {
                        "qId": "q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Farmers cover static solution tanks with dark plastic or metal [0] to stop daylight from helping algae grow.",
                        "acceptedAnswers": ["foil"],
                        "explanation": "借助双锚点夹逼回查（q8 在 B 段 `filter`，q10 在 D 段 `continuous-flow`）直接锁定 C 段末句：`wrap containers in black plastic or metal foil to keep daylight away from the solution`，直填原词 `foil`。",
                    },
                    {
                        "qId": "q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "In continuous-flow systems, placing the main tank higher allows [0] to move nutrient water down past the roots.",
                        "acceptedAnswers": ["gravity"],
                        "explanation": "定位 D 段第二句：`so gravity pulls the liquid gently downward past the plants`，直填原词 `gravity`。",
                    },
                    {
                        "qId": "q11",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "When roots hang freely inside an enclosed dark space, mist sprays give them direct access to fresh [0].",
                        "acceptedAnswers": ["oxygen"],
                        "explanation": "定位 E 段第二句：`this mist-based method gives hanging roots direct access to oxygen`，直填原词 `oxygen`。",
                    },
                    {
                        "qId": "q12",
                        "subKind": "mcq",
                        "prompt": "In Paragraph C, why do farmers using the static solution method replace the whole water batch every week or two?",
                        "options": [
                            "To keep mineral nutrient levels properly balanced",
                            "To let fresh oxygen reach hanging roots in dark air",
                            "To move liquid smoothly downward using natural gravity",
                            "To help tropical flowers root inside damp porous stone",
                        ],
                        "correctIndex": 0,
                        "explanation": "定位 C 段第四句：`farmers replace the entire batch every week or two to keep nutrient levels balanced`，精准对应第 1 项；其余三项分别出自 D、E、F 段的不同系统特点。",
                    },
                    {
                        "qId": "q13",
                        "subKind": "mcq",
                        "prompt": "In Paragraph D, what advantage does storing the solution in one central tank give staff managing a continuous-flow system?",
                        "options": [
                            "It stops water from collecting inside uneven flat channel spots.",
                            "It keeps exposed roots soaked whenever an electric pump fails.",
                            "It lets workers adjust mineral strength easily in one place.",
                            "It eliminates the need for any electric pump in the lower basin.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 D 段第三句：`lets staff adjust mineral strength easily inside one central storage tank`，对应第 3 项；第 1 项对应通道坡度而非储水箱功能，第 2、4 项均与 D 段事实矛盾。",
                    },
                    {
                        "qId": "q14",
                        "subKind": "mcq",
                        "prompt": "Besides space research, what practical advantage for outdoor growers does Paragraph E highlight about mist-grown young plants?",
                        "options": [
                            "They require lower hardware costs than standard water setups.",
                            "They shift smoothly into ordinary soil without a slow recovery.",
                            "A fine spray is easier to control than open liquid in zero gravity.",
                            "Their submerged roots sit inside deep water basins without pumps.",
                        ],
                        "correctIndex": 1,
                        "explanation": "定位 E 段第四句：`Another practical advantage is that young mist-grown plants move smoothly into ordinary soil without a slow recovery phase`，对应第 2 项；第 3 项属于太空研究而非户外种植优势，第 1、4 项与 E 段事实相反。",
                    },
                    {
                        "qId": "q15",
                        "subKind": "mcq",
                        "prompt": "What sets the gravity-fed pot setup in Paragraph F apart from motor-driven units?",
                        "options": [
                            "It wraps still water containers in dark plastic or metal foil.",
                            "It sprays fine nutrient mist onto roots hanging freely in air.",
                            "It pumps liquid upward from a nutrient tank stored below the tray.",
                            "It delivers water downward into potted plants without electricity.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 F 段第四句：`gravity-fed pot setups position a high water tank above potted plants so water moves downward in a controlled flow and rises softly into pots without using electricity`，对应第 4 项。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 平行阅读法 实战步骤",
            "雅思平行阅读法 双锚点技巧",
        ],
    },

    # =========================================================================
    # L3.12 (Order 32) — 第三阶阅读全题型通关大考
    # Sources: Simple English Wikipedia 'Public transport' & 'Pollination'
    # =========================================================================
    {
        "lessonId": "L3.12",
        "stageId": "stage_3",
        "order": 32,
        "skillTag": "reading",
        "title": "第三阶阅读全题型通关大考：学术长文混合题型实战",
        "subtitle": "集结全 8 大题型核心方法与高频同义反射，四步 SOP 零返工通关多段学术长文",
        "estimatedMinutes": 35,
        "practiceMinutes": 110,
        "arenaJumpModule": "reading",
        "star3Homework": "挑战双栏学术阅读剩余篇目满星通关 + 将第三阶错题同义替换对录入复习仓",
        "source": SRC_TRANSPORT,
        "slides": [
            {
                "slideId": "L3.12_s1",
                "badge": "通关总纲 1/3",
                "headline": "20 分钟单篇阅读黄金四步流程：先建锚点篮，再按段同步收割多题型",
                "explanation": (
                    "进入第三阶全题型通关实战，每篇多段学术长文严格遵守 20 分钟四步时间轴："
                    "① 00:00–01:00 扫标题与全部题型，把顺序题排头双锚点装进购物篮；"
                    "② 01:00–13:00 逐段平行推进，同步收割段落标题、TFNG、原词填空与细节单选；"
                    "③ 13:00–18:30 利用刚建立的段落地图攻克乱序配对与句尾配对；"
                    "④ 18:30–20:00 专项核查字数限制、单复数与易错绝对词。"
                ),
                "visualExample": {
                    "sentence": "Most urban transit networks combine ticket revenue, government subsidies, and station advertising to cover daily operating expenses.",
                    "highlights": [
                        {"text": "Most urban transit networks", "role": "subject", "label": "主语（城市公交网络）"},
                        {"text": "combine", "role": "verb", "label": "核心动词"},
                        {"text": "ticket revenue, government subsidies, and station advertising", "role": "object", "label": "三项并列资金来源"},
                        {"text": "to cover daily operating expenses.", "role": "modifier", "label": "目的不定式"},
                    ],
                    "zhTranslation": "大多数城市公共交通网络结合票务收入、政府补贴和车站广告来覆盖日常运营开支。",
                },
                "quickCheck": {
                    "question": "依照本页 20 分钟四步时间轴，当你刚用前 1 分钟建好锚点篮并在第 2 步（01:00–13:00）平行读完含板书例句的段落时，该句能让你同步核对哪两项信息？",
                    "options": [
                        "地铁隧道出租给通信公司的租金与电子智能卡计费方式",
                        "早年巴黎公共马车出现年份与英国蒸汽铁路开通时间",
                        "城市公交的三项运营资金来源与覆盖日常开支的用途",
                    ],
                    "correctIndex": 2,
                    "why": "按四步 SOP 第 2 步逐段平行收割，板书例句同时给出票务、政府补贴与车站广告三项资金来源以及覆盖日常运营开支的用途，对应第 3 项。",
                },
            },
            {
                "slideId": "L3.12_s2",
                "badge": "全题型防坑 2/3",
                "headline": "交卷前 90 秒高频失分点终极自检清单",
                "explanation": (
                    "最后 90 秒检查能直接帮你挽回 1 至 2 个关键分点："
                    "①【原词填空】严格检查是否超过 `ONE WORD ONLY` 字数上限、是否照抄原文单复数与英式拼写、空前后冠词或介词是否语法通顺；"
                    "②【TFNG】重检含 `only / all / never / more than` 的题干，区分正面矛盾（FALSE）与原文未提（NOT GIVEN）；"
                    "③【单选与标题】确认正确项涵盖整段重心而非某句次要细节。"
                ),
                "visualExample": {
                    "sentence": "About 90% of flowering plants rely on animals for pollination, whereas 10% depend on wind or water.",
                    "highlights": [
                        {"text": "About 90% of flowering plants", "role": "subject", "label": "明确比例主语（90%）"},
                        {"text": "rely on", "role": "verb", "label": "谓语动词短语"},
                        {"text": "animals", "role": "object", "label": "宾语"},
                        {"text": "whereas", "role": "signal", "label": "对比转折信号"},
                    ],
                    "zhTranslation": "约 90% 的开花植物依赖动物传粉，而 10% 依赖风或水传粉。",
                },
                "quickCheck": {
                    "question": "交卷前 90 秒重检 TFNG：对照板书例句，若题干写『Animal-pollinated flowers produce more seeds per plant than wind-pollinated species do』，应作何判定？",
                    "options": [
                        "NOT GIVEN：原文未比较两类植物的结籽数量",
                        "FALSE：原文比例数据与题干传粉范围正面冲突",
                        "TRUE：原文比例数据完整支持题干的效率陈述",
                    ],
                    "correctIndex": 0,
                    "why": "例句仅给出依靠动物与依靠风/水传粉的物种比例（90% vs 10%），通篇并未比较两类植物单株结籽数量多少，属于典型的无端比较陷阱，应判 NOT GIVEN，对应第 1 项。",
                },
            },
            {
                "slideId": "L3.12_s3",
                "badge": "提分飞轮 3/3",
                "headline": "考后五分钟同义替换账本：把每篇精读变成提分复利",
                "explanation": (
                    "每完成一篇 20 分钟限时阅读，核对答案后不要急着刷下一篇，花 5 分钟把错题和犹豫题的『题干词 ⇄ 原文词』成对记进同义账本："
                    "例如 `charge passengers less than full cost ⇄ subsidised fares`、`wind or water pollination ⇄ natural air or water transfer`、`prove payment ⇄ show a validated ticket`。"
                    "累计 10 篇后，你会发现学术阅读的同义替换规律高度复用，定位速度自然翻倍。"
                ),
                "visualExample": {
                    "sentence": "Under a proof-of-payment system, passengers board vehicles without inspection, yet controllers may fine anyone lacking a valid ticket.",
                    "highlights": [
                        {"text": "passengers", "role": "subject", "label": "分句主语"},
                        {"text": "board", "role": "verb", "label": "谓语动词"},
                        {"text": "vehicles", "role": "object", "label": "宾语"},
                        {"text": "yet", "role": "signal", "label": "转折提醒信号"},
                    ],
                    "zhTranslation": "在购票自证制度下，乘客无需检票即可上车，但稽查员可能会对未持有效车票者处以罚款。",
                },
                "quickCheck": {
                    "question": "整理板书例句的同义替换账本时，下列哪一组英语短语与句中 `controllers may fine` 语义精准对应？",
                    "options": [
                        "Board shared transit vehicles without prior ticket checks",
                        "Impose a financial penalty during random fare inspections",
                        "Fail to display accepted proof of paid travel on board",
                    ],
                    "correctIndex": 1,
                    "why": "`controllers may fine`（稽查员可能会罚款）与 `Impose a financial penalty during random fare inspections`（在随机查票期间处以经济罚款）语义精准对应，对应第 2 项；第 1、3 项分别改写自 `board vehicles without inspection` 与 `lacking a valid ticket`。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "pollination",
                "syllables": ["pol", "li", "na", "tion"],
                "morphemeTip": "4 音节生物学术词，主重音在第 3 音节 /ˈneɪ/，指植物花粉传播至雌蕊的授粉过程",
                "phonetic": "/ˌpɒlɪˈneɪʃn/",
                "pos": "n.",
                "zh": "授粉，传粉",
            },
            {
                "word": "pollen",
                "syllables": ["pol", "len"],
                "morphemeTip": "2 音节不可数名词，主重音在首音节 /ˈpɒl/，指花药产生的细小花粉",
                "phonetic": "/ˈpɒlən/",
                "pos": "n.",
                "zh": "花粉",
            },
            {
                "word": "pollinate",
                "syllables": ["pol", "li", "nate"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈpɒl/，意为“给……授粉”",
                "phonetic": "/ˈpɒləneɪt/",
                "pos": "v.",
                "zh": "给……授粉，传粉",
            },
            {
                "word": "fertilisation",
                "syllables": ["fer", "ti", "li", "sa", "tion"],
                "morphemeTip": "5 音节英式拼写名词（-sation），主重音在第 4 音节 /ˈzeɪ/，指植物受精过程",
                "phonetic": "/ˌfɜːtəlaɪˈzeɪʃn/",
                "pos": "n.",
                "zh": "受精，施肥",
            },
            {
                "word": "subsidy",
                "syllables": ["sub", "si", "dy"],
                "morphemeTip": "3 音节经济阅读高频词，主重音在首音节 /ˈsʌb/，复数写作 subsidies",
                "phonetic": "/ˈsʌbsədi/",
                "pos": "n.",
                "zh": "补贴，津贴",
            },
            {
                "word": "validate",
                "syllables": ["val", "i", "date"],
                "morphemeTip": "valid（有效的）+ -ate（动词后缀）➔ 使生效，检票验票",
                "phonetic": "/ˈvælɪdeɪt/",
                "pos": "v.",
                "zh": "验证，使生效，检票",
            },
            {
                "word": "embryo",
                "syllables": ["em", "bry", "o"],
                "morphemeTip": "3 音节生物名词，主重音在首音节 /ˈem/，指动植物发育初期的胚胎或胚芽",
                "phonetic": "/ˈembriəʊ/",
                "pos": "n.",
                "zh": "胚胎，胚芽",
            },
            {
                "word": "beetle",
                "syllables": ["bee", "tle"],
                "morphemeTip": "2 音节生物名词，主重音在首音节 /ˈbiː/，指鞘翅目甲虫",
                "phonetic": "/ˈbiːtl/",
                "pos": "n.",
                "zh": "甲虫",
            },
        ],
        "microReading": {
            "title": "Paying for and Ticketing Modern Public Transport（现代公共交通的资金与票务体系）",
            "source": SRC_TRANSPORT,
            "segments": [
                {"text": "Building and running a modern public transport network", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "requires", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "substantial funding.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Money", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "typically comes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from passenger ticket revenue, station advertising,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "government", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "subsidies.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidy"},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "high fares", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discourage", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily commuters,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "most operators", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "keep", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ticket prices", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "below the full building and running cost.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Some networks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "earn", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extra income", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from station shop rentals, parking fees,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "leasing underground tunnels for communication cables.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "To travel on buses, trams, or trains,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "passengers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "buy", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paper tickets or electronic smart cards", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before or during the journey.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In many cities,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "travellers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "validate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "validate"},
                {"text": "a paper ticket", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by stamping it,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "electronic cards", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "record", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "check-in times automatically.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Fares", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generally depend", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on travel class, total distance,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "zone pricing,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "passes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cover", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "either a single trip", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unlimited rides across a set period.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Finally,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conductors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "either inspect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every ticket on board", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "perform", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "random checks", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fine", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "anyone without valid proof of payment.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Shared buses and trains", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also cut", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urban traffic pollution", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fewer private cars", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crowd", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "city streets.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As air quality improves,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "city parks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "healthier,", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wild", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "beetles", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "beetle"},
                {"text": "and bees", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pollinate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "pollinate"},
                {"text": "urban gardens", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "throughout spring and summer.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "建设和运营现代公共交通网络需要大量资金。资金通常来自乘客票务收入、车站广告和政府补贴。"
                "由于高昂票价会劝退日常通勤者，大多数运营方将票价维持在完整建设与运营成本以下。"
                "一些网络还会通过车站商铺租金、停车费或出租地下隧道铺设通信电缆来赚取额外收入。"
                "乘坐公交车、有轨电车或火车时，乘客在出发前或乘车途中购买纸质车票或电子智能卡。"
                "在许多城市，乘客必须通过打孔或盖章验证纸质车票，而电子卡会自动记录刷卡进站时间。"
                "票价通常取决于座席等级、总里程或分区计价，而通票既可涵盖单程出行，也可覆盖一段固定期限内的无限次乘车。"
                "最后，售票员或稽查员要么在车上逐一查验车票，要么开展随机抽查，并对未持有效付费凭证者处以罚款。"
                "共享公交车和火车还减少了城市交通污染，因为挤在城市街道上的私家车更少了。"
                "随着空气质量改善，城市公园更加健康，野生甲虫和蜜蜂也在春夏两季为城市花园传粉。"
            ),
            "comprehensionCheck": {
                "question": "根据短文内容，大多数公共交通运营方为什么将票价维持在完整建设与运营成本以下？",
                "options": [
                    "过高票价会劝退日常通勤乘客使用公共交通",
                    "车站商铺与地下隧道电缆租金能带来额外收入",
                    "电子智能卡系统能够自动记录进站刷卡时间",
                ],
                "correctIndex": 0,
                "explanation": (
                    "短文第三句原文为 “Because high fares discourage daily commuters, most operators keep ticket prices below the full building and running cost.”，"
                    "明确说明原因在于高票价会劝退日常通勤者；其余两项虽在后文提及，但并非低票价的直接原因。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "multi_question_passage",
                "title": "20 分钟四步 SOP 平行阅读预热靶场（The Evolution of Public Transport）",
                "source": SRC_TRANSPORT,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Public transport moves large numbers of passengers together so individuals do not need private cars for every trip. "
                            "Passenger ships represent the oldest form, having carried travellers across rivers and seas since prehistoric times. "
                            "From the seventeenth century onward, canal boats offered regular passenger journeys, while public buses appeared in Paris as early as 1662. "
                            "Horse-drawn rail cars began carrying riders along the Swansea and Mumbles Railway in 1806, steam railways started linking English towns in 1825, and horse-drawn carriages with shared seating began serving London streets in July 1829."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Modern networks rely primarily on buses, electric streetcars, trams, and fast rail lines. "
                            "Early trams in the late 1860s were pulled by horses along iron tracks, whereas modern trams draw electricity from overhead cables. "
                            "Unlike regular diesel buses that travel freely along ordinary streets, overhead-wire electric buses draw power from two cables suspended above the road. "
                            "For short local trips, riders commonly choose buses or trams, while high-speed trains and airlines handle most long-distance travel."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Shared transport delivers clear environmental and financial benefits for growing cities. "
                            "When dozens of commuters share a single bus or train, far fewer private cars crowd city streets, which reduces traffic jams and cuts air pollution. "
                            "Because daily public fares remain affordable, even many car owners choose buses or rail lines for routine journeys into busy centres. "
                            "However, passengers must follow fixed routes and published timetables rather than departing at any moment they wish. "
                            "Busy stations, stops, and terminals connect these vehicles smoothly across large urban districts."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Because fare revenue rarely covers total building and operating expenses, most public networks combine passenger tickets with government subsidies, station advertisements, and commercial shop rent. "
                            "Some underground lines even lease tunnel space to phone companies for communication cables. "
                            "Passengers usually pay through distance-based fares or zone pricing using stamped paper passes or electronic smart cards. "
                            "While some services inspect every ticket at platform gates, proof-of-payment networks let riders board freely and rely on random ticket controllers who fine travellers lacking valid tickets."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "四步 SOP · 段落细节配对 (Which paragraph)",
                        "prompt": "Which paragraph records when regular canal boats, Paris buses, and horse-drawn rail cars first began carrying passengers?",
                        "options": ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
                        "correctIndex": 0,
                        "explanation": "按四步 SOP 逐段建图定位 A 段第三、四句：分别记录了十七世纪运河客船、1662 年巴黎公共马车与 1806 年马拉轨道客车的启运年份，对应 Paragraph A。",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "四步 SOP · 阅读单选（因果细节）",
                        "prompt": "According to Paragraph C, what financial reason leads many car owners to ride buses or trains routinely?",
                        "options": [
                            "Passenger ships have served travellers since prehistoric times.",
                            "Modern trams draw electrical power from overhead street cables.",
                            "Daily public transport fares remain affordable for city trips.",
                            "Some underground lines lease tunnel space for phone cables.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 C 段第三句：`Because daily public fares remain affordable, even many car owners choose buses or rail lines for routine journeys into busy centres`，对应第 3 项；其余三项均出自 A、B、D 段。",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "四步 SOP · 句首配句尾 (Matching Sentence Endings)",
                        "prompt": "Complete the sentence based on Paragraph D: 'Transit networks using proof-of-payment rules deter unpaid travel…'",
                        "options": [
                            "by using overhead wires to power electric streetcars along tracks.",
                            "by requiring riders to follow fixed routes and published timetables.",
                            "by combining passenger fares with subsidies and station shop rent.",
                            "by running random checks and fining riders without valid passes.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 D 段末句：`proof-of-payment networks let riders board freely and rely on random ticket controllers who fine travellers lacking valid tickets`，对应第 4 项；其余三项分别出自 B、C、D 段其他句子。",
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "四步 SOP · TFNG 判断",
                        "prompt": "Passenger ships existed as a form of shared travel long before the first steam railways connected English towns.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": "定位 A 段第二句与第四句：客船自史前时期便开始运送旅客（`since prehistoric times`），而英国蒸汽铁路始于 1825 年，时间先后完全一致，判 TRUE。",
                    },
                ],
            },
            {
                "kind": "paraphrase_reflex",
                "title": "通关大考：交通与植物传粉高频同义替换四连配",
                "pairs": [
                    {
                        "stem": "not showy or brightly coloured",
                        "paraphrase": "small and plain in appearance",
                        "zh": "不显眼也不艳丽 ⇄ 外观小巧朴素",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "carry grains between separate flowers",
                        "paraphrase": "transfer pollen from male to female parts",
                        "zh": "在不同花朵间搬运颗粒 ⇄ 将花粉从雄蕊传至雌蕊",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "financial help from public funds",
                        "paraphrase": "state grants and government subsidies",
                        "zh": "来自公共资金的财政援助 ⇄ 国家拨款与政府补贴",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "stamp a ticket before boarding",
                        "paraphrase": "validate a paper pass at the start",
                        "zh": "上车前给车票打戳 ⇄ 出发时验票使其生效",
                        "ruleType": "近义替换",
                    },
                ],
                "source": self_src("L3.12_d1"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Building and operating a public transport system requires large funds drawn from ticket sales, government subsidies, and advertising. "
                    "Because overly high ticket prices would drive passengers away, most public transit systems charge riders less than the full cost of building and running the network."
                ),
                "evidencePhrase": "most public transit systems charge riders less than the full cost of building and running the network",
                "statement": "Most public transport networks recover 100% of their building and operating expenses purely from passenger ticket sales.",
                "answer": "FALSE",
                "step1Hint": "定位第二句主句中运营方对乘客的收费比例，核对票务收入是否足以全额覆盖建设与运营成本。",
                "explanation": "直接矛盾！原文第二句明确写明大多数公交系统向乘客收取的票款低于完整的建设与运营成本（`charge riders less than the full cost`），并且需要政府补贴与广告收入补充，与题干声称“纯靠票务收入 100% 回收”正面相反，判 FALSE。",
                "source": SRC_TRANSPORT,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Bees pollinate tomato flowers while gathering sweet nectar and pollen for their nests. "
                    "To attract these visiting insects, tomato plants display wide-open flowers that appear white to human eyes, though bees can also see additional light wavelengths beyond human sight."
                ),
                "evidencePhrase": "Bees pollinate tomato flowers while gathering sweet nectar and pollen for their nests",
                "statement": "Tomato flowers produce sweeter nectar than most other bee-pollinated garden flowers.",
                "answer": "NOT GIVEN",
                "step1Hint": "核查两句关于蜜蜂造访番茄花获取花蜜和花粉的陈述，检查原文是否将其花蜜甜度与其他蜂媒花园植物作过对比。",
                "explanation": "强加比较陷阱！原文仅指出蜜蜂在采集花蜜和花粉时为番茄花传粉，全文从未将番茄花蜜的甜度与其他蜂媒花朵进行任何比较，判 NOT GIVEN。",
                "source": SRC_POLLINATION,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "由风传粉的花朵通常保持小巧朴素，并产生大量能够随空气漂浮的轻质花粉。",
                "grammarHint": "过去分词短语后置修饰主语 Flowers pollinated by wind + 并列谓语 remain small and plain and produce ... + that 定语从句。",
                "chunks": [
                    "flowers pollinated by wind",
                    "usually remain small and plain",
                    "and produce abundant",
                    "light pollen",
                    "that floats easily through the air",
                ],
                "distractorChunks": ["subsidised government timetables", "validated beetle embryos"],
                "fullSentence": "Flowers pollinated by wind usually remain small and plain and produce abundant light pollen that floats easily through the air.",
                "source": self_src("L3.12_d4"),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "20 分钟四步 SOP 限时通关冲刺：植物传粉机制与适应特征 (Pollination: Mechanisms and Flower Syndromes)",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia (CC BY-SA 4.0)",
                "source": SRC_POLLINATION,
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Pollination is an essential step in sexual reproduction and seed production among seed plants. "
                            "It describes the physical transfer of tiny pollen grains, which carry male genetic material, to the open female parts of a flower. "
                            "Each pollen grain contains half of the DNA required to create a new plant, much like sexual systems found in animals. "
                            "When fertilisation takes place, that genetic material joins with the DNA stored inside a female egg cell to form a brand-new living cell, and in seed plants a fresh seed begins to develop. "
                            "Across the world's flowering plants, pollen moves from one flower to another in two primary ways: natural forces such as wind and water, or living animal partners including insects and birds. "
                            "Without this reliable exchange, most wild ecosystems and farm crops would fail to produce new seeds."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Sweetcorn offers a clear everyday illustration of wind pollination on modern farms. "
                            "Rather than carrying both male and female structures inside a single flower, a corn plant normally grows separate male flowers and female flowers on the same plant stem. "
                            "Male structures release clouds of very light pollen that float across fields onto nearby female flowers on neighbouring corn plants. "
                            "Because corn has evolved to rely strictly on moving air rather than animal eyesight, it invests no energy in bright colourful leaves or sweet scents. "
                            "Instead, its pollen grains stay light enough to blow easily on gentle breezes, while the exposed female tips grow soft, hair-like threads designed to catch passing pollen grains directly from the moving air."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Tomato plants follow a very different strategy that depends closely on visiting bees. "
                            "As bees move from flower to flower collecting sweet nectar, sticky groups of pollen attach firmly to their hairy bodies, aided by tiny natural electric charges on the insects. "
                            "Honeybees brush much of this gathered pollen into special pockets on their rear legs and carry it back home, where growing young bees rely on pollen as an essential source of protein. "
                            "Meanwhile, enough pollen rubs off onto the sticky female tip of the next tomato flower to complete seed production. "
                            "To attract bees efficiently, tomato flowers open flat and look white to human eyes, although bees can also see light patterns completely invisible to people."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Global surveys show how heavily flowering plants depend on living helpers: roughly 90% of flowering species are pollinated by animals, while only 10% rely on natural forces like wind or water. "
                            "Within that smaller share, wind accounts for 98% and water for just 2%. "
                            "Once pollen lands on an open female tip, flowering plants undergo an unusual process known as double fertilisation. "
                            "The pollen grain grows a long tube downward into the flower's central seed shell and delivers two male cells. "
                            "One male cell joins the egg to form the future plant embryo. "
                            "Meanwhile, the second male cell joins two other cell centres to create an internal food store that feeds the embryo as the outer seed shell grows into a fruit and each inner seed develops."
                        ),
                    },
                    {
                        "label": "E",
                        "text": (
                            "Ancient rock evidence indicates that certain early cone-bearing plants already relied on insects during the Triassic period, and several living palm-like plants still partner closely with specialised beetles. "
                            "Even so, most cone-bearing plants remained pollinated by wind; truly widespread animal pollination arrived later alongside modern flowering plants. "
                            "Within flowering plants, entire plant families generally commit to one main method, though occasional groups switch methods over long periods of time. "
                            "For example, the huge daisy family relies almost completely on insects, with only two subgroups shifting back to wind, whereas the grass family shows extreme features for wind pollination with merely two subgroups switching to insects. "
                            "Most dramatically, the mulberry family shifted widely from wind to insects even though every closely related plant family stayed pollinated by wind."
                        ),
                    },
                    {
                        "label": "F",
                        "text": (
                            "Scientists use the term pollination syndrome to describe the set of flower traits shaped by a plant's main pollen helper. "
                            "Flowers pollinated by wind are typically small and plain, lacking both a pleasant smell and sweet nectar. "
                            "They release huge numbers of grains from long male stems that reach outward into passing air currents, paired with wide, brush-like female tips. "
                            "By contrast, flowers pollinated by beetles tend to be large, pale green or cream-coloured, and strongly scented with spicy, sweet, or strong earthy smells. "
                            "Their open, dish-shaped centres provide easy access to pollen, and some even hold visiting beetles briefly inside temporary traps so pollen transfer succeeds. "
                            "Because beetles chew clumsily while feeding, these flowers carefully shield their developing seed shells against sharp biting mouths."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "subKind": "heading",
                        "paragraphLabel": "C",
                        "options": [
                            "How bee traits and flower design enable insect pollination",
                            "Global shares of animal pollination and double fertilisation",
                            "Contrasting flower traits shaped by wind and beetle helpers",
                            "Historical shifts between wind and insect methods in plant families",
                        ],
                        "correctIndex": 0,
                        "explanation": "按四步 SOP 平行读完 C 段：本段详述蜜蜂体毛、微弱电荷、后腿花粉篮以及番茄花展平与特殊视觉吸引机制，对应第 1 项；其余三项分别为 D、F、E 段主旨。",
                    },
                    {
                        "qId": "q2",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "How bee traits and flower design enable insect pollination",
                            "Global shares of animal pollination and double fertilisation",
                            "Contrasting flower traits shaped by wind and beetle helpers",
                            "Historical shifts between wind and insect methods in plant families",
                        ],
                        "correctIndex": 2,
                        "explanation": "F 段围绕 pollination syndrome（传粉综合征），鲜明对比了风媒花与甲虫传粉花在外观、气味、结构与防护上的截然不同特征，对应第 3 项；其余三项分别为 C、D、E 段主旨。",
                    },
                    {
                        "qId": "q3",
                        "subKind": "tfng",
                        "statement": "Each sweetcorn blossom normally contains both male and female parts inside a single flower.",
                        "answer": "FALSE",
                        "explanation": "定位 B 段第二句：`Rather than carrying both male and female structures inside a single flower, a corn plant normally grows separate male flowers and female flowers on the same plant stem`，与题干正面相反，判 FALSE。",
                    },
                    {
                        "qId": "q4",
                        "subKind": "tfng",
                        "statement": "Tomato plants produce larger amounts of nectar during cool mornings than on warm sunny afternoons.",
                        "answer": "NOT GIVEN",
                        "explanation": "C 段仅说明蜜蜂造访番茄花采集花蜜，全文从未比较凉爽早晨与温暖午后的花蜜分泌量，判 NOT GIVEN。",
                    },
                    {
                        "qId": "q5",
                        "subKind": "tfng",
                        "statement": "Among flowering plants that do not use animals for pollination, wind is far more common than water.",
                        "answer": "TRUE",
                        "explanation": "定位 D 段第二句：`Within that smaller share, wind accounts for 98% and water for just 2%`，98% 远高于 2%，与题干完全一致，判 TRUE。",
                    },
                    {
                        "qId": "q6",
                        "subKind": "tfng",
                        "statement": "Every plant family closely related to the mulberry family relies mainly on insect pollination.",
                        "answer": "FALSE",
                        "explanation": "定位 E 段末句：`the mulberry family shifted widely from wind to insects even though every closely related plant family stayed pollinated by wind`，所有近缘科均保持风媒传粉而非虫媒，正面矛盾，判 FALSE。",
                    },
                    {
                        "qId": "q7",
                        "subKind": "tfng",
                        "statement": "Beetle-pollinated flowers open only at night after evening air temperatures drop.",
                        "answer": "NOT GIVEN",
                        "explanation": "定位 F 段第四句：`By contrast, flowers pollinated by beetles tend to be large, pale green or cream-coloured, and strongly scented`，原文仅描写甲虫传粉花的颜色、大小与气味，从未提及它们只在夜间降温后开放，判 NOT GIVEN。",
                    },
                    {
                        "qId": "q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Inside honeybee homes, gathered pollen supplies young bees with an essential source of [0].",
                        "acceptedAnswers": ["protein"],
                        "explanation": "定位 C 段第三句：`where growing young bees rely on pollen as an essential source of protein`，直填原词 `protein`。",
                    },
                    {
                        "qId": "q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "After pollination, a pollen grain grows a long [0] down into the flower's central seed shell.",
                        "acceptedAnswers": ["tube"],
                        "explanation": "定位 D 段第四句：`The pollen grain grows a long tube downward into the flower's central seed shell`，直填原词 `tube`。",
                    },
                    {
                        "qId": "q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "As double fertilisation progresses, the outer seed shell develops into a [0].",
                        "acceptedAnswers": ["fruit"],
                        "explanation": "定位 D 段末句：`as the outer seed shell grows into a fruit`，直填原词 `fruit`。",
                    },
                    {
                        "qId": "q11",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Some beetle-pollinated flowers contain temporary [0] to keep visiting insects inside longer.",
                        "acceptedAnswers": ["traps"],
                        "explanation": "定位 F 段第五句：`some even hold visiting beetles briefly inside temporary traps`，直填复数原词 `traps`。",
                    },
                    {
                        "qId": "q12",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph C, what visual feature of tomato plants helps attract visiting bees?",
                        "options": [
                            "Special pollen pockets formed along the insects' rear legs",
                            "Flat white blooms showing light patterns unseen by people",
                            "Hairy insect bodies aided by tiny natural electric charges",
                            "Sticky female flower tips collecting dry grains from bees",
                        ],
                        "correctIndex": 1,
                        "explanation": "定位 C 段末句：`To attract bees efficiently, tomato flowers open flat and look white to human eyes, although bees can also see light patterns completely invisible to people`，精准对应第 2 项；其余三项均为 C 段描述的其他传粉部位，属同段细节干扰。",
                    },
                    {
                        "qId": "q13",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph D, what specific task does the second male cell perform inside the flower's central seed shell?",
                        "options": [
                            "It pushes a slender tube downward from the open female tip.",
                            "It fuses with the female egg cell to form the plant embryo.",
                            "It swells into a ripe outer fruit wall around new seeds.",
                            "It joins two other cell centres to create a food store.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 D 段末句：`the second male cell joins two other cell centres to create an internal food store that feeds the embryo`，明确对应第二个雄细胞的作用（第 4 项）；第 1 项是花粉粒作用，第 2 项是第一个雄细胞作用，第 3 项是外层种壳的变化。",
                    },
                    {
                        "qId": "q14",
                        "subKind": "mcq",
                        "prompt": "What evolutionary pattern in the grass family is noted in Paragraph E?",
                        "options": [
                            "It relies heavily on wind, with merely two subgroups using insects.",
                            "It relies almost completely on insects, with two subgroups using wind.",
                            "It switched widely from wind to insects while related families did not.",
                            "It already partnered closely with beetles during the Triassic period.",
                        ],
                        "correctIndex": 0,
                        "explanation": "定位 E 段第四句：`the grass family shows extreme features for wind pollination with merely two subgroups switching to insects`，对应第 1 项；其余三项分别是菊科、桑科与裸子植物的特征。",
                    },
                    {
                        "qId": "q15",
                        "subKind": "mcq",
                        "prompt": "Why do beetle-pollinated flowers carefully shield their developing seed shells in Paragraph F?",
                        "options": [
                            "Long wind-blown stems shake open seed shells in strong air.",
                            "Strong spicy scents attract rival beetles away from pollen.",
                            "Visiting beetles chew clumsily with sharp biting mouths.",
                            "Temporary floral traps keep passing beetles sealed overnight.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 F 段末句：`Because beetles chew clumsily while feeding, these flowers carefully shield their developing seed shells against sharp biting mouths`，对应第 3 项；其余三项均围绕 F 段内容构造干扰，并非防护种壳的原因。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": [
            "雅思阅读 全8大题型 总结",
            "IELTS reading 20 minute strategy",
        ],
    },
]


def run_preflight() -> int:
    """Comprehensive deterministic preflight check on STAGE_3_PART2_LESSONS."""
    root = Path(__file__).resolve().parents[3]
    sys.path.insert(0, str(root / "scripts" / "resources" / "quality"))
    sys.path.insert(0, str(root / "scripts"))
    from lint_content import PROPER_NOUN_PREFIXES, contains_word_ci  # type: ignore
    from objective_metrics import (  # type: ignore
        eval_text_cefr,
        ipa_primary_stress_index,
        load_cefr_map,
        load_cmudict,
        uk_to_us_candidates,
    )
    from qlib import QUALITY_DIR, count_en_words, has_cjk, load_json, split_sentences, strip_cjk_parens  # type: ignore

    cmu = load_cmudict()
    cefr = load_cefr_map()
    wl = load_json(QUALITY_DIR / "affix_whitelist.json")
    prefixes = {p.rstrip("-").lower() for p in wl["prefixes"]}
    suffixes = {s.lstrip("-").lower() for s in wl["suffixes"]}
    roots = {r.lower() for r in wl["roots"]}
    known_words = set(cmu.keys()) | set(cefr.keys())

    allowed_licenses = {
        "CC0", "CC0-1.0",
        "CC BY", "CC-BY-4.0", "CC BY 4.0",
        "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0",
        "MIT", "Apache-2.0",
        "Public-Domain", "公有领域",
        "CEFR-J-Citation",
    }
    # Dynamically load L-BANNED regex from scripts/lint_content.py (zero banned literals in this file!)
    lint_src = (root / "scripts" / "lint_content.py").read_text(encoding="utf-8")
    m_br = re.search(r"banned_re\s*=\s*re\.compile\(\s*r\"([^\"]+)\"\s*\)", lint_src)
    banned_re = re.compile(m_br.group(1)) if m_br else None
    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")
    hint_re = re.compile(r"\(\s*Hint\s*:|（\s*Hint\s*[：:]|找[^，。；\n\"']{0,12}原词", re.I)
    tfng_leak_re = re.compile(
        r"\b(TRUE|FALSE|NOT\s+GIVEN)\b|选\s*(TRUE|FALSE|NG)|还算不算没提|终极绝对词检验|终极强加比较检验",
        re.I,
    )
    linking_verbs = {
        "is", "are", "was", "were", "am", "be", "been", "being",
        "become", "becomes", "became", "remain", "remains", "remained",
        "seem", "seems", "seemed", "appear", "appears", "appeared",
        "sound", "sounds", "feel", "feels", "felt",
    }

    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []
    mcq_groups: Dict[tuple, List[Dict[str, Any]]] = defaultdict(list)
    tfng_counts: Counter = Counter()
    sent_lens: List[int] = []
    summary_rows: List[str] = []

    def add_harper(rec_id: str, txt: str) -> None:
        clean = strip_cjk_parens(txt or "").strip()
        if not clean or has_cjk(clean) or "[0]" in clean or "___" in clean or clean.startswith("…"):
            return
        if len(clean.split()) < 3:
            return
        harper_records.append({"id": rec_id, "text": clean})

    def check_source(item_id: str, obj: Dict[str, Any]) -> None:
        src = obj.get("source")
        if isinstance(src, str):
            src = obj.get("contentSource")
        if not isinstance(src, dict):
            errors.append(f"[SRC] {item_id}: missing structured source/contentSource")
            return
        origin = str(src.get("origin") or "").strip()
        lic = str(src.get("license") or "").strip()
        if not origin:
            errors.append(f"[SRC] {item_id}: empty origin")
        if lic not in allowed_licenses:
            errors.append(f"[SRC] {item_id}: invalid license {lic!r}")
        if origin != "self_generated":
            if not (src.get("url") or src.get("id")):
                errors.append(f"[SRC] {item_id}: external source missing url/id")
            if lic.startswith("CC") and not src.get("attribution"):
                errors.append(f"[SRC] {item_id}: CC source missing attribution")

    def check_cefr(tag: str, text: str, glossed: set) -> float:
        r = eval_text_cefr(text, "B2", cefr, glossed)
        if r["unglossedOorRatio"] > 0.05:
            errors.append(
                f"[CEFR] {tag}: {r['unglossedOorRatio']*100:.2f}% > 5% (unique={r['uniqueUnglossed']})"
            )
        return r["unglossedOorRatio"]

    def reg_mcq(cat: str, item_id: str, prompt: str, opts: List[str], ci: int) -> None:
        if not (0 <= ci < len(opts)):
            errors.append(f"[MCQ] {item_id}: invalid correctIndex {ci}")
            return
        if hint_re.search(prompt):
            errors.append(f"[L-HINT] {item_id}: stem contains hint {prompt!r}")
        for oi, opt in enumerate(opts):
            if paren_re.search(opt):
                errors.append(f"[L-PAREN] {item_id}#opt{oi}: {opt!r}")
        cl = len(opts[ci])
        dl = [len(o) for j, o in enumerate(opts) if j != ci]
        med = statistics.median(dl) if dl else 1
        if med > 0 and cl / med > 1.30 + 1e-9:
            errors.append(f"[L-LEN2] {item_id}: correct len {cl} / median {med:.1f} = {cl/med:.2f} > 1.30")
        mcq_groups[(cat, len(opts))].append({"id": item_id, "opts": opts, "ci": ci})

    # Whole-file banned word scan (also scans this .py source file itself!)
    full_blob = json.dumps(STAGE_3_PART2_LESSONS, ensure_ascii=False)
    self_source = Path(__file__).read_text(encoding="utf-8")
    if banned_re is not None:
        for m in banned_re.finditer(full_blob):
            errors.append(f"[L-BANNED-DATA] matched {m.group(0)!r}")
        for m in banned_re.finditer(self_source):
            errors.append(f"[L-BANNED-FILE] matched {m.group(0)!r}")

    # Load upstream refs if available
    up_path = root / "scripts" / "resources" / "fetch" / "cache" / "upstream" / "upstream_refs.json"
    up_pairs = set()
    up_ew = []
    if up_path.exists():
        up_refs = json.loads(up_path.read_text(encoding="utf-8"))
        up_pairs = {tuple(p) for p in up_refs.get("my_ielts_pairs", [])}
        up_ew = up_refs.get("earthworm_sentences", [])

    def norm_up(s: str) -> str:
        s = re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))
        return re.sub(r"\s+", " ", s).strip()

    expected_drills = {
        "L3.7": ["paraphrase_reflex", "svo_spotter", "multi_question_passage", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder"],
        "L3.8": ["paraphrase_reflex", "svo_spotter", "multi_question_passage", "tfng_guided", "dual_mode_sentence_builder", "gap_completion"],
        "L3.9": ["paraphrase_reflex", "svo_spotter", "multi_question_passage", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder"],
        "L3.10": ["paraphrase_reflex", "svo_spotter", "multi_question_passage", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder"],
        "L3.11": ["paraphrase_reflex", "svo_spotter", "gap_completion", "tfng_guided", "dual_mode_sentence_builder", "reading_endurance_sprint"],
        "L3.12": ["multi_question_passage", "paraphrase_reflex", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder", "reading_endurance_sprint"],
    }

    assert len(STAGE_3_PART2_LESSONS) == 6, f"Expected 6 lessons, got {len(STAGE_3_PART2_LESSONS)}"

    for idx, l in enumerate(STAGE_3_PART2_LESSONS):
        lid = l["lessonId"]
        expected_order = 27 + idx
        if l["order"] != expected_order:
            errors.append(f"[ORDER] {lid}: order={l['order']} != {expected_order}")
        check_source(lid, l)

        # Vocab checks
        glossed = {v["word"].strip().lower() for v in l["vocabWords"]}
        if len(l["vocabWords"]) < 6:
            errors.append(f"[VOCAB] {lid}: <6 vocabWords")
        for v in l["vocabWords"]:
            w = v["word"].strip().lower()
            joined_syl = "".join(v["syllables"]).lower()
            clean_w = w.replace("-", "").replace("'", "")
            if joined_syl != clean_w:
                errors.append(f"[SYL-JOIN] {lid} {w}: {v['syllables']} != {clean_w}")
            variants = []
            for c in uk_to_us_candidates(w):
                if c in cmu:
                    variants.extend(cmu[c])
            if variants:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL] {lid} {w}: {len(v['syllables'])} vs cmu {sorted({x[0] for x in variants})}")
                sidx = ipa_primary_stress_index(v["phonetic"])
                if sidx is not None and sidx not in {x[1] for x in variants}:
                    errors.append(f"[STRESS] {lid} {w}: ipa={v['phonetic']} idx={sidx} vs cmu {sorted({x[1] for x in variants})}")
            tip = v["morphemeTip"]
            head = re.split(r"➔|→|=>", tip, maxsplit=1)[0]
            if "+" in head:
                cleaned = re.sub(r"（[^）]*）|\([^)]*\)", "", head)
                toks = [re.findall(r"[A-Za-z]+", p)[-1].lower() for p in cleaned.split("+") if re.findall(r"[A-Za-z]+", p)]
                if len(toks) >= 2:
                    for ti, tok in enumerate(toks):
                        ok = (
                            (ti == 0 and tok in prefixes)
                            or (ti == len(toks) - 1 and tok in suffixes)
                            or (tok in roots)
                            or (len(tok) >= 3 and tok in known_words)
                            or (0 < ti < len(toks) - 1 and (tok in prefixes or tok in suffixes))
                        )
                        if not ok:
                            errors.append(f"[MORPH] {lid} {w}: disallowed part {tok!r} in {toks}")

        # Slides
        if len(l["slides"]) != 3:
            errors.append(f"[SLIDES] {lid}: expected 3 slides")
        for s in l["slides"]:
            ve = s["visualExample"]["sentence"]
            add_harper(f"{lid}/{s['slideId']}/ve", ve)
            qc = s["quickCheck"]
            reg_mcq("quickCheck", f"{lid}/{s['slideId']}", qc["question"], qc["options"], qc["correctIndex"])
            for oi, opt in enumerate(qc["options"]):
                add_harper(f"{lid}/{s['slideId']}/opt{oi}", opt)

        # microReading
        mr = l["microReading"]
        check_source(f"{lid}/microReading", mr)
        segs = mr["segments"]
        mr_text = " ".join(seg["text"] for seg in segs)
        mr_wc = count_en_words(mr_text)
        if not (170 <= mr_wc <= 195):
            errors.append(f"[MR-WC] {lid}: microReading wc={mr_wc} outside [170, 195]")
        roles = {seg["grammarRole"] for seg in segs}
        if not {"subject", "verb", "modifier"}.issubset(roles):
            errors.append(f"[MR-ROLES] {lid}: missing core roles {roles}")
        if sum(1 for seg in segs if seg.get("isTargetVocab")) < 3:
            errors.append(f"[MR-VOCAB] {lid}: <3 target vocab in microReading")
        for seg in segs:
            if seg.get("vocabWord"):
                glossed.add(seg["vocabWord"].strip().lower())
        # Check linking verb followed by object
        for si in range(len(segs) - 1):
            vtoks = segs[si]["text"].strip().lower().split()
            if segs[si]["grammarRole"] == "verb" and vtoks and vtoks[-1].rstrip(",.") in linking_verbs:
                if segs[si + 1]["grammarRole"] == "object":
                    errors.append(
                        f"[MR-LINK] {lid}: linking verb {segs[si]['text']!r} followed by object {segs[si+1]['text']!r}"
                    )
        mr_cefr = check_cefr(f"{lid}/mr", mr_text, glossed)
        add_harper(f"{lid}/mr", mr_text)
        for s_txt in split_sentences(mr_text):
            swc = count_en_words(s_txt)
            if swc > 0:
                sent_lens.append(swc)

        cc = mr["comprehensionCheck"]
        reg_mcq("comprehensionCheck", f"{lid}/mr_cc", cc["question"], cc["options"], cc["correctIndex"])
        for oi, opt in enumerate(cc["options"]):
            add_harper(f"{lid}/mr_cc/opt{oi}", opt)
        # Check verbatim quote inside comprehensionCheck.explanation
        quotes = re.findall(r"[“\"]([^”\"]{20,})[”\"]", cc["explanation"])
        if not quotes or not any(q in mr_text for q in quotes):
            errors.append(f"[MR-QUOTE] {lid}: comprehensionCheck.explanation missing verbatim quote from microReading")

        # Drills
        drills = l["scaffoldedDrills"]
        actual_kinds = [d["kind"] for d in drills]
        if actual_kinds != expected_drills[lid]:
            errors.append(f"[DRILLS] {lid}: got {actual_kinds} != expected {expected_drills[lid]}")

        drill_wcs: List[str] = []
        for d_idx, d in enumerate(drills):
            k = d["kind"]
            did = f"{lid}#d{d_idx}:{k}"
            check_source(did, d)

            if k == "paraphrase_reflex":
                if len(d["pairs"]) != 4:
                    errors.append(f"[PR] {did}: expected 4 pairs")
                for p in d["pairs"]:
                    a, b = norm_up(p["stem"]), norm_up(p["paraphrase"])
                    if a and b and (min(a, b), max(a, b)) in up_pairs:
                        errors.append(f"[L-UPSTREAM] {did}: matches my-ielts pair {a!r} <-> {b!r}")

            elif k == "svo_spotter":
                if SVO_STD_PROMPT not in d["prompt"]:
                    errors.append(f"[SVO] {did}: missing standardized prompt")
                if len(d["targetIndices"]) != 3:
                    errors.append(f"[SVO] {did}: targetIndices len != 3")
                sent = " ".join(d["tokens"])
                add_harper(did, sent)

            elif k == "dual_mode_sentence_builder":
                fs = d["fullSentence"]
                joined = " ".join(d["chunks"])
                if " ".join(joined.strip().rstrip(".?!").split()).lower() != " ".join(fs.strip().rstrip(".?!").split()).lower():
                    errors.append(f"[SB-JOIN] {did}: chunks != fullSentence")
                for c_type, clist in (("chunk", d["chunks"]), ("distractor", d["distractorChunks"])):
                    for ci_idx, c_text in enumerate(clist):
                        s_c = c_text.strip()
                        first_tok = re.split(r"[\s/]+", s_c)[0].strip("“”\"'()[]")
                        first_clean = first_tok.rstrip(",.;:!?")
                        if s_c and s_c[0].isupper() and first_tok not in PROPER_NOUN_PREFIXES and first_clean not in PROPER_NOUN_PREFIXES:
                            errors.append(f"[L-CHUNK] {did}: {c_type}[{ci_idx}] capitalized ({first_tok!r})")
                        if s_c and s_c[-1] in ".?!":
                            errors.append(f"[L-CHUNK] {did}: {c_type}[{ci_idx}] trailing punct ({s_c[-1]!r})")
                add_harper(did, fs)
                check_cefr(did, fs, glossed)
                ns = norm_up(fs)
                if up_ew:
                    sa = set(ns.split())
                    best = max((len(sa & set(u.split())) / len(sa | set(u.split())) for u in up_ew if u), default=0.0)
                    if best >= 0.70:
                        errors.append(f"[L-UPSTREAM] {did}: earthworm similarity {best:.2f} >= 0.70")

            elif k == "tfng_guided":
                ans = d["answer"]
                if ans not in {"TRUE", "FALSE", "NOT GIVEN"}:
                    errors.append(f"[TFNG] {did}: invalid answer {ans!r}")
                tfng_counts[ans] += 1
                snip = d["passageSnippet"]
                ev = d["evidencePhrase"].strip()
                if ev not in snip:
                    errors.append(f"[TFNG-EV] {did}: evidencePhrase not verbatim in passageSnippet")
                hint = d["step1Hint"]
                if tfng_leak_re.search(hint):
                    errors.append(f"[L-LEAK] {did}: tfng answer word in step1Hint")
                ev_words = re.findall(r"[A-Za-z]{3,}", ev)
                for j in range(len(ev_words) - 1):
                    bg = f"{ev_words[j]} {ev_words[j+1]}"
                    if bg.lower() in hint.lower():
                        errors.append(f"[L-LEAK] {did}: evidence bigram {bg!r} in step1Hint")
                        break
                check_cefr(did, snip, glossed)
                add_harper(f"{did}/snip", snip)
                add_harper(f"{did}/stmt", d["statement"])

            elif k == "gap_completion":
                if d.get("source") != "reading":
                    errors.append(f"[GAP] {did}: source must be 'reading'")
                if d.get("wordLimit") != "ONE WORD ONLY":
                    errors.append(f"[GAP] {did}: wordLimit must be 'ONE WORD ONLY'")
                p_txt = d["passage"]
                g_wc = count_en_words(p_txt)
                drill_wcs.append(f"gap:{g_wc}w")
                if not (175 <= g_wc <= 225):
                    errors.append(f"[GAP-WC] {did}: passage wc={g_wc} outside [175, 225]")
                tmpl = d["template"]
                filled = tmpl
                for bi, acc in enumerate(d["answers"]):
                    if f"[{bi}]" not in tmpl:
                        errors.append(f"[GAP] {did}: missing [{bi}] in template")
                    filled = filled.replace(f"[{bi}]", acc[0])
                    for a_str in acc:
                        if len(a_str.strip().split()) > 1:
                            errors.append(f"[L-ANS] {did}: answer {a_str!r} > 1 word")
                        if a_str.strip() not in p_txt:
                            errors.append(f"[L-ANS] {did}: answer {a_str!r} not verbatim in passage")
                        if len(a_str.strip()) >= 4 and contains_word_ci(tmpl, a_str):
                            errors.append(f"[L-LEAK] {did}: answer {a_str!r} appears in template")
                check_cefr(did, p_txt, glossed)
                add_harper(f"{did}/passage", p_txt)
                add_harper(f"{did}/filled", filled)
                for s_txt in split_sentences(p_txt):
                    swc = count_en_words(s_txt)
                    if swc > 0:
                        sent_lens.append(swc)

            elif k == "multi_question_passage":
                p_txt = " ".join(p["text"] for p in d["paragraphs"])
                mq_wc = count_en_words(p_txt)
                drill_wcs.append(f"mqp:{mq_wc}w")
                lo, hi = (350, 430) if lid == "L3.10" else ((320, 380) if lid == "L3.12" else (340, 420))
                if not (lo <= mq_wc <= hi):
                    errors.append(f"[MQP-WC] {did}: wc={mq_wc} outside [{lo}, {hi}]")
                check_cefr(did, p_txt, glossed)
                add_harper(f"{did}/passage", p_txt)
                for s_txt in split_sentences(p_txt):
                    swc = count_en_words(s_txt)
                    if swc > 0:
                        sent_lens.append(swc)
                for q in d["questions"]:
                    opts = q["options"]
                    add_harper(f"{did}/{q['qId']}/prompt", q["prompt"])
                    if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                        tfng_counts[opts[q["correctIndex"]]] += 1
                    else:
                        reg_mcq("multi_question_passage", f"{did}/{q['qId']}", q["prompt"], opts, q["correctIndex"])
                        for oi, opt in enumerate(opts):
                            # Check sentence-ending completions as full sentences or standalone options
                            if opt and opt[0].isupper():
                                add_harper(f"{did}/{q['qId']}/opt{oi}", opt)

            elif k == "reading_endurance_sprint":
                if d.get("timeLimitSeconds") != 1200:
                    errors.append(f"[RES] {did}: timeLimitSeconds != 1200")
                if len(d["paragraphs"]) != 6:
                    errors.append(f"[RES] {did}: expected 6 paragraphs")
                p_txt = " ".join(p["text"] for p in d["paragraphs"])
                r_wc = count_en_words(p_txt)
                drill_wcs.append(f"sprint:{r_wc}w")
                lo, hi = (730, 850) if lid == "L3.11" else (750, 860)
                if not (lo <= r_wc <= hi):
                    errors.append(f"[RES-WC] {did}: wc={r_wc} outside [{lo}, {hi}]")
                qs = d["questions"]
                if not (13 <= len(qs) <= 15):
                    errors.append(f"[RES-Q] {did}: {len(qs)} questions outside 13..15")
                sks = {q["subKind"] for q in qs}
                if not {"heading", "tfng", "gap", "mcq"}.issubset(sks):
                    errors.append(f"[RES-SK] {did}: missing subKinds {sks}")
                check_cefr(did, p_txt, glossed)
                add_harper(f"{did}/passage", p_txt)
                for s_txt in split_sentences(p_txt):
                    swc = count_en_words(s_txt)
                    if swc > 0:
                        sent_lens.append(swc)
                for q in qs:
                    sk = q["subKind"]
                    qid = f"{did}/{q['qId']}"
                    if sk == "tfng":
                        tfng_counts[q["answer"]] += 1
                        add_harper(f"{qid}/stmt", q["statement"])
                    elif sk == "gap":
                        if q.get("wordLimit") != "ONE WORD ONLY":
                            errors.append(f"[RES-GAP] {qid}: wordLimit != ONE WORD ONLY")
                        tmpl = q["promptTemplate"]
                        if "[0]" not in tmpl:
                            errors.append(f"[RES-GAP] {qid}: missing [0]")
                        filled = tmpl.replace("[0]", q["acceptedAnswers"][0])
                        add_harper(f"{qid}/filled", filled)
                        for a_str in q["acceptedAnswers"]:
                            if len(a_str.strip().split()) > 1:
                                errors.append(f"[L-ANS] {qid}: {a_str!r} > 1 word")
                            if a_str.strip() not in p_txt:
                                errors.append(f"[L-ANS] {qid}: {a_str!r} not verbatim in passage")
                            if len(a_str.strip()) >= 4 and contains_word_ci(tmpl, a_str):
                                errors.append(f"[L-LEAK] {qid}: {a_str!r} in promptTemplate")
                    elif sk == "mcq":
                        reg_mcq("endurance_mcq", qid, q["prompt"], q["options"], q["correctIndex"])
                        add_harper(f"{qid}/prompt", q["prompt"])
                        for oi, opt in enumerate(q["options"]):
                            add_harper(f"{qid}/opt{oi}", opt)
                    elif sk == "heading":
                        reg_mcq("endurance_heading", qid, q["paragraphLabel"], q["options"], q["correctIndex"])
                        for oi, opt in enumerate(q["options"]):
                            add_harper(f"{qid}/opt{oi}", opt)

        summary_rows.append(
            f"  {lid} (order {l['order']}): MR={mr_wc}w (CEFR OOR={mr_cefr*100:.1f}%), drills={', '.join(drill_wcs) or 'standard'}"
        )

    # Global L-LEN & L-POS checks per category
    len_thr = {4: 0.35, 3: 0.43, 2: 0.60}
    for (cat, n), grp in sorted(mcq_groups.items()):
        strict_longest = 0
        pos_cnt = Counter()
        for it in grp:
            opts, ci = it["opts"], it["ci"]
            pos_cnt[ci] += 1
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if dl and cl > max(dl):
                strict_longest += 1
        ratio = strict_longest / len(grp)
        thr = len_thr.get(n, 1.0 / n + 0.10)
        if ratio > thr:
            errors.append(f"[L-LEN] {cat}({n}-opt): uniquely longest {strict_longest}/{len(grp)} ({ratio:.1%}) > {thr:.0%}")
        if n >= 3:
            for pos in range(n):
                pct = pos_cnt[pos] / len(grp)
                if pct < 0.15 or pct > 0.40:
                    errors.append(f"[L-POS] {cat}({n}-opt): pos {pos} = {pos_cnt[pos]}/{len(grp)} ({pct:.1%}) outside [15%, 40%]")

    # Global L-TFNG check
    tfng_tot = sum(tfng_counts.values())
    for lbl in ("TRUE", "FALSE", "NOT GIVEN"):
        pct = tfng_counts[lbl] / max(tfng_tot, 1)
        if pct < 0.25 or pct > 0.42:
            errors.append(f"[L-TFNG] {lbl}: {tfng_counts[lbl]}/{tfng_tot} ({pct:.1%}) outside [25%, 42%]")

    # Harper British check
    node_bin = "/Users/xudehui/.local/node/bin/node"
    proc = subprocess.run(
        [node_bin, str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(
            f"[HARPER] {iss['id']}: {iss['kind']} -> {iss['message']} ({iss.get('problemText')!r}) sug={iss.get('suggestions')}"
        )

    print("=== Stage 3 V7.1 Part 2 (L3.7 - L3.12) Preflight Summary ===")
    for row in summary_rows:
        print(row)
    print(f"  TFNG total={tfng_tot}: TRUE={tfng_counts['TRUE']}, FALSE={tfng_counts['FALSE']}, NOT GIVEN={tfng_counts['NOT GIVEN']}")
    for (cat, n), grp in sorted(mcq_groups.items()):
        pc = Counter(it["ci"] for it in grp)
        sl = sum(1 for it in grp if len(it["opts"][it["ci"]]) > max(len(o) for j, o in enumerate(it["opts"]) if j != it["ci"]))
        print(f"  MCQ {cat}({n}-opt, n={len(grp)}): pos={dict(sorted(pc.items()))}, uniq_longest={sl}/{len(grp)} ({sl/len(grp):.1%})")
    print(f"  Harper British checked={hres.get('checkedCount')} texts, issues={hres.get('totalIssues')}")
    if sent_lens:
        print(f"  Sentence length WC: median={statistics.median(sent_lens):.1f}, mean={statistics.mean(sent_lens):.1f} (n={len(sent_lens)})")
    print(f"  Total errors: {len(errors)}")
    for e in errors:
        print("  ERROR:", e)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(run_preflight())

