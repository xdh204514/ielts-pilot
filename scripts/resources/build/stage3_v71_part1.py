#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 3 Part 1 (L3.1 - L3.6, orders 21 - 26) Rebuilt Open-Resources Reading Curriculum (Round 2).

Sources adapted into B1-B2 British English IELTS Reading passages:
  - L3.1: Simple English Wikipedia — Mangrove (revid 9267254, CC BY-SA 4.0)
  - L3.2: Simple English Wikipedia — Urban heat island (revid 11010078, CC BY-SA 4.0)
  - L3.3: Simple English Wikipedia — Aqueduct (revid 10821656) & Desalination (revid 11110656)
  - L3.4: Simple English Wikipedia — Sleep (revid 10975894) & VOA Learning English — Mars Red Color (Public Domain)
  - L3.5: Simple English Wikipedia — Bicycle (revid 11049825, CC BY-SA 4.0)
  - L3.6: Simple English Wikipedia — Green roof (revid 11097994) & Soil erosion (revid 10932132)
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


def simple_wiki_src(title: str, page_id: int, revid: int, slug: str) -> Dict[str, Any]:
    return {
        "origin": "simple_wikipedia",
        "id": f"page:{page_id}:rev:{revid}",
        "revid": revid,
        "url": f"https://simple.wikipedia.org/wiki/{slug}",
        "license": "CC-BY-SA-4.0",
        "attribution": f"Wikipedia contributors, '{title}', Simple English Wikipedia (CC BY-SA 4.0)",
    }


def voa_mars_src() -> Dict[str, Any]:
    return {
        "origin": "voa_learning_english",
        "id": "7990107",
        "url": "https://learningenglish.voanews.com/a/new-discovery-could-explain-what-gives-mars-its-red-color/7990107.html",
        "license": "Public-Domain",
        "attribution": (
            "VOA Learning English, 'New Discovery Could Explain What Gives Mars its Red Color' "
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


SRC_MANGROVE = simple_wiki_src("Mangrove", 227340, 9267254, "Mangrove")
SRC_UHI = simple_wiki_src("Urban heat island", 500415, 11010078, "Urban_heat_island")
SRC_AQUEDUCT = simple_wiki_src("Aqueduct", 176086, 10821656, "Aqueduct")
SRC_DESALINATION = simple_wiki_src("Desalination", 56399, 11110656, "Desalination")
SRC_SLEEP = simple_wiki_src("Sleep", 22224, 10975894, "Sleep")
SRC_MARS = voa_mars_src()
SRC_BICYCLE = simple_wiki_src("Bicycle", 3674, 11049825, "Bicycle")
SRC_GREEN_ROOF = simple_wiki_src("Green roof", 707307, 11097994, "Green_roof")
SRC_SOIL_EROSION = simple_wiki_src("Soil erosion", 15861, 10932132, "Soil_erosion")

SVO_PROMPT = "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应【主语核心名词】【谓语动词】【宾语核心名词】："


STAGE_3_PART1_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L3.1 (Order 21) — 阅读唯一底层密码：四大同义替换变形
    # =========================================================================
    {
        "lessonId": "L3.1",
        "stageId": "stage_3",
        "order": 21,
        "skillTag": "reading",
        "title": "阅读唯一底层密码：四大同义替换变形",
        "subtitle": "戒掉『Ctrl+F 找原词』执念，一眼看穿近义换词、同根词性转换、上下义归纳与反义双重否定",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱 Unit 1~2 + 完成双栏学术阅读 2 篇同义定位实操",
        "source": SRC_MANGROVE,
        "slides": [
            {
                "slideId": "L3.1_s1",
                "badge": "核心方法 1/3",
                "headline": "变形一 & 二：近义学术词替换 + 同根词性转换",
                "explanation": (
                    "做雅思阅读最常见的误区，就是拿着题干里的英文去原文找一模一样的拼写。学术阅读的命题规律是："
                    "题干常用普通词汇或换一种词性表达（如 clean water / reef protection），而原文则写成近义学术词或不同词性"
                    "（如 filter runoff / protect reefs）。只要两句语义内核等价，就构成准确对应。"
                ),
                "visualExample": {
                    "sentence": "Mangrove roots filter dirty runoff and protect nearby coral reefs.",
                    "highlights": [
                        {"text": "Mangrove roots", "role": "subject", "label": "主语（红树根系）"},
                        {"text": "filter", "role": "verb", "label": "谓语动词 1（近义替换 clean / remove dirt from）"},
                        {"text": "dirty runoff", "role": "object", "label": "宾语 1（浑浊径流）"},
                        {"text": "protect", "role": "verb", "label": "谓语动词 2（词性转换考点 ➔ protection）"},
                        {"text": "nearby coral reefs", "role": "object", "label": "宾语 2（附近珊瑚礁）"},
                    ],
                    "zhTranslation": "红树根系能够过滤浑浊的径流，并保护附近的珊瑚礁。",
                },
                "quickCheck": {
                    "question": "若题干写『the protection of coastal reefs』，与板书例句中哪一处动作短语构成词性转换与近义替换？",
                    "options": [
                        "Collect fine coastal mud",
                        "Filter dirty surface runoff",
                        "Protect nearby coral reefs",
                    ],
                    "correctIndex": 2,
                    "why": "名词 protection 对应动词 protect（词性转换），coastal reefs 对应 nearby coral reefs，故第三项准确匹配；前两项分别指截留淤泥与过滤径流。",
                },
            },
            {
                "slideId": "L3.1_s2",
                "badge": "核心方法 2/3",
                "headline": "变形三：上下义归纳（具体名单 ➔ 分类大帽子）",
                "explanation": (
                    "学术文章经常列举具体动植物或事物名称（下义词，如 fish, shrimp, and crabs 或 trees and shrubs），"
                    "而题干往往不照抄名单，而是概括成它们的所属类别（上义词，如 marine wildlife 海洋生物 或 coastal plants 海岸植物）。"
                    "把具体例子归纳为所属大类，属于完全成立的同义替换。"
                ),
                "visualExample": {
                    "sentence": "Dense mangrove habitats shelter coral-reef fish, shrimp, and crabs along tropical shores.",
                    "highlights": [
                        {"text": "Dense mangrove habitats", "role": "subject", "label": "主语（茂密的红树林栖息地）"},
                        {"text": "shelter", "role": "verb", "label": "谓语动词（常替换为 provide a safe home for）"},
                        {"text": "coral-reef fish, shrimp, and crabs", "role": "object", "label": "具体下义名单（常归纳为 saltwater marine wildlife）"},
                        {"text": "along tropical shores", "role": "modifier", "label": "地点状语"},
                    ],
                    "zhTranslation": "茂密的红树林栖息地沿着热带海岸为珊瑚礁鱼类、虾和螃蟹提供庇护。",
                },
                "quickCheck": {
                    "question": "例句列举了『coral-reef fish, shrimp, and crabs』，下列哪一项属于准确的上义归纳？",
                    "options": [
                        "saltwater marine wildlife",
                        "coastal flowering plants",
                        "migratory shoreline birds",
                    ],
                    "correctIndex": 0,
                    "why": "珊瑚礁鱼、虾与螃蟹都属于咸水海洋野生生物（saltwater marine wildlife），后两项分别指海岸开花植物与迁徙滨鸟，所属物种类别不符。",
                },
            },
            {
                "slideId": "L3.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "变形四：反义否定表达（not + 反义词，极性不变）",
                "explanation": (
                    "出题人还喜欢用『否定词 + 反义词』实现同义改写，例如原文写 `do not remain still`（没有保持静止），"
                    "题干可能写成 `move away` 或 `change over time`。相反，若原文写 `far from rare`（绝非罕见），"
                    "题干却写 `hard to find`，则极性直接相反，必须警惕漏看否定词。"
                ),
                "visualExample": {
                    "sentence": "At high tide, fallen seeds do not remain beneath the parent tree.",
                    "highlights": [
                        {"text": "At high tide", "role": "modifier", "label": "时间状语（涨潮时）"},
                        {"text": "fallen seeds", "role": "subject", "label": "主语（落下的种子）"},
                        {"text": "do not", "role": "signal", "label": "否定信号词（与动词共同构成反义否定）"},
                        {"text": "remain", "role": "verb", "label": "谓语动词（do not remain ➔ drift away）"},
                        {"text": "beneath the parent tree", "role": "modifier", "label": "地点状语"},
                    ],
                    "zhTranslation": "涨潮时，落下的种子不会停留在母树下方。",
                },
                "quickCheck": {
                    "question": "若某份水文记录写明『tidal water levels in the bay did not vary noticeably during calm months』，下列哪一项与之语义完全一致？",
                    "options": [
                        "Water levels kept dropping slowly.",
                        "Water levels stayed quite stable.",
                        "Water levels changed over time.",
                    ],
                    "correctIndex": 1,
                    "why": "did not vary noticeably（没有明显波动变化）通过反义否定等价于 stayed quite stable（保持相当稳定）；首项擅自限定为下降，末项把否定极性看反。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "mangrove",
                "syllables": ["man", "grove"],
                "morphemeTip": "2 音节名词，主重音在第 1 音节，指生长在热带咸水海岸的红树或红树林",
                "phonetic": "/ˈmæŋɡrəʊv/",
                "pos": "n.",
                "zh": "红树；红树林",
            },
            {
                "word": "shrub",
                "syllables": ["shrub"],
                "morphemeTip": "单音节名词，指低矮丛生的木本灌木，阅读中常与 trees 并列归为 coastal plants",
                "phonetic": "/ʃrʌb/",
                "pos": "n.",
                "zh": "灌木，灌木丛",
            },
            {
                "word": "sediment",
                "syllables": ["sed", "i", "ment"],
                "morphemeTip": "3 音节不可数名词，主重音在首音节，指水流底部逐渐沉淀堆积的泥沙与沉积物",
                "phonetic": "/ˈsedɪmənt/",
                "pos": "n.",
                "zh": "沉积物，泥沙",
            },
            {
                "word": "shoreline",
                "syllables": ["shore", "line"],
                "morphemeTip": "shore(海岸) + line(线条) ➔ 水陆交界的海岸线，常同义替换 coast 或 coastal edge",
                "phonetic": "/ˈʃɔːlaɪn/",
                "pos": "n.",
                "zh": "海岸线，滨线",
            },
            {
                "word": "erode",
                "syllables": ["e", "rode"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节，指风浪或水流逐渐冲蚀、磨损地表或海岸",
                "phonetic": "/ɪˈrəʊd/",
                "pos": "v.",
                "zh": "侵蚀，冲蚀",
            },
            {
                "word": "aerial",
                "syllables": ["ae", "ri", "al"],
                "morphemeTip": "3 音节形容词，主重音在首音节，指伸出地面在空气中生长的（如 aerial roots 气生根）",
                "phonetic": "/ˈeəriəl/",
                "pos": "adj.",
                "zh": "空气中的，气生的",
            },
            {
                "word": "pore",
                "syllables": ["pore"],
                "morphemeTip": "单音节名词，指植物根茎或皮肤表面极细小的透气气孔、微孔",
                "phonetic": "/pɔː/",
                "pos": "n.",
                "zh": "气孔，细孔",
            },
            {
                "word": "runoff",
                "syllables": ["run", "off"],
                "morphemeTip": "run(流) + off(离开) ➔ 沿地表流入河流或海洋的雨水径流",
                "phonetic": "/ˈrʌnɒf/",
                "pos": "n.",
                "zh": "地表径流，流走的水",
            },
        ],
        "microReading": {
            "title": "Mangrove Forests Along Tropical Shores（热带海岸的红树林）",
            "segments": [
                {"text": "Mangrove", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "mangrove"},
                {"text": "trees", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shrubs", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "shrub"},
                {"text": "grow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in salty water along a third of all tropical coasts.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "These hardy coastal plants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also thrive", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in warm parts of Africa, Asia, and the southwest Pacific.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ripe seeds", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "drop", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at low tide,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "develop", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "roots", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as soon as they touch soft coastal soil.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During high tides,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "however,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "moving water", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "carries", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "floating seeds", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far away to new shores.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Their twisted roots", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mud and fine", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sediment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sediment"},
                {"text": "from passing currents.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over time,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this trapped earth", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extends", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shoreline", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "shoreline"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "slowly forms", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "small new islands", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "where other plants can settle.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wet sea mud", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "holds", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "very little oxygen,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mangroves", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "mangrove"},
                {"text": "produce", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "upright", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "aerial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "aerial"},
                {"text": "roots above the surface.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Tiny", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pores", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pore"},
                {"text": "on these breathing tubes", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "draw", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fresh air", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "down to underwater roots.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In addition,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dense root networks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clean", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dirty land", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "runoff", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "runoff"},
                {"text": "by removing harmful pollutants before water reaches nearby coral reefs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Strong storm waves", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "do not easily", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "erode", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "erode"},
                {"text": "coasts", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protected by healthy mangrove belts.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "healthy mangrove habitats", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vital", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for young fish, shrimp, and crabs", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that rely on sheltered coastal waters to grow safely.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "红树乔木与灌木生长在约三分之一热带海岸的咸水中。这些耐受性强的海岸植物也繁茂地分布在非洲、亚洲和西南太平洋的温暖地区。"
                "当成熟的种子在退潮时落下，只要接触到松软的海岸土壤就会立刻生根；然而在涨潮期间，流动的海水会将漂浮的种子带往遥远的新海岸。"
                "它们盘绕的根系能够从经过的水流中收集淤泥与细沉积物。久而久之，这些积聚的泥土会延伸海岸线，并逐渐形成可供其他植物扎根的小型新岛屿。"
                "由于潮湿的海泥几乎不含氧气，红树会在地表上方长出直立的气生根。这些呼吸管上的微小气孔将新鲜空气输送至水下根部。"
                "此外，致密的根网能在水流抵达附近珊瑚礁前去除有害污染物，从而净化浑浊的陆地径流。受健康红树林带保护的海岸不易遭到猛烈风暴海浪的侵蚀。"
                "因此，健康的红树林栖息地对依赖受庇护海岸水域安全成长的幼鱼、虾和螃蟹而言依然至关重要。"
            ),
            "comprehensionCheck": {
                "question": "根据短文内容，当成熟的红树种子在退潮（low tide）期间落下后会发生什么？",
                "options": [
                    "They drift away on moving tides toward distant shores.",
                    "They grow roots right away in soft soil where they drop.",
                    "They draw fresh oxygen down through small surface pores.",
                ],
                "correctIndex": 1,
                "explanation": (
                    "原文写明 “When ripe seeds drop at low tide, they develop roots as soon as they touch soft coastal soil.”，"
                    "故第二项（grow roots right away 对应 develop roots as soon as）正确；首项描述的是涨潮（high tides）时的情况，末项描述的是气生根（aerial roots）的功能。"
                ),
            },
            "source": SRC_MANGROVE,
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "四大同义替换变形基础配对（红树林生态篇）",
                "pairs": [
                    {
                        "stem": "collect loose sediment",
                        "paraphrase": "trap drifting mud",
                        "zh": "收集松散泥沙 / 拦截漂移淤泥",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "extend the shoreline",
                        "paraphrase": "coastal land expansion",
                        "zh": "延伸海岸线（动词短语 ⇄ 名词短语）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "fish, shrimp, and crabs",
                        "paraphrase": "coastal marine creatures",
                        "zh": "鱼、虾与螃蟹 ➔ 海岸海洋生物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "do not stay near the tree",
                        "paraphrase": "float far away in water",
                        "zh": "不停留在树旁 ➔ 随水漂远",
                        "ruleType": "反义否定",
                    },
                ],
                "source": SRC_MANGROVE,
            },
            {
                "kind": "paraphrase_reflex",
                "title": "四大同义替换变形进阶配对（海岸保护篇）",
                "pairs": [
                    {
                        "stem": "filter land runoff",
                        "paraphrase": "clean dirty surface water",
                        "zh": "过滤陆地径流 / 净化污浊地表水",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "erode the sandy shore",
                        "paraphrase": "gradual shoreline erosion",
                        "zh": "侵蚀沙岸（动词 ⇄ 名词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "coastal trees and shrubs",
                        "paraphrase": "shoreline woody plants",
                        "zh": "海岸乔木与灌木 ➔ 滨岸木本植物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "far from uncommon",
                        "paraphrase": "quite widespread",
                        "zh": "绝非罕见 ➔ 相当普遍",
                        "ruleType": "反义否定",
                    },
                ],
                "source": SRC_MANGROVE,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Mangrove roots supply clear water to the coral reefs that often lie nearby. "
                    "By trapping mud and filtering land runoff, the dense root network removes harmful pollutants before ocean currents carry them out to sea. "
                    "At the same time, the thick coastal woods form a safe home where many coral-reef fish, shrimp, and crabs grow away from large ocean fish."
                ),
                "evidencePhrase": "a safe home where many coral-reef fish, shrimp, and crabs grow away from large ocean fish",
                "statement": "Mangrove habitats provide a safe growing area for several kinds of marine wildlife.",
                "answer": "TRUE",
                "step1Hint": "请先定位段落末句中关于海岸树林作用的描述，再比对具体物种名单与题干分类词是否对应。",
                "explanation": (
                    "标准上下义归纳 + 近义替换：原文末句意为『茂密的海岸树林构成安全家园，让许多珊瑚礁鱼、虾与螃蟹远离大型海鱼安全成长』，"
                    "其中 `coral-reef fish, shrimp, and crabs` 归纳为 `marine wildlife`，`safe home where ... grow` 等价于 `safe growing area`，判 TRUE。"
                ),
                "source": SRC_MANGROVE,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Mangroves live right at the edge of the sea, where tidal height changes every day. "
                    "Their ripe seeds drop from branches and start growing roots as soon as they touch soft soil. "
                    "During low tide, seeds land directly on exposed mud and stay where they fell. "
                    "When water levels are high, however, fallen seeds do not take root immediately and instead drift far from the parent tree."
                ),
                "evidencePhrase": "fallen seeds do not take root immediately and instead drift far from the parent tree",
                "statement": "During high tide, mangrove seeds always remain beside the parent tree and root right away.",
                "answer": "FALSE",
                "step1Hint": "先找到段尾转折词所在句子，重点核对高水位条件下红树种子的停留位置与生根时机。",
                "explanation": (
                    "反义否定极性对撞：原文末句明确写明涨潮时 `fallen seeds do not take root immediately and instead drift far from the parent tree`，"
                    "与题干 `always remain beside the parent tree and root right away` 直接矛盾，判 FALSE。"
                ),
                "source": SRC_MANGROVE,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "红树根系拦截漂移的淤泥，这些淤泥缓缓形成小型海岸岛屿。",
                "grammarHint": "复数主语 mangrove roots + 谓语 trap + 单数不可数宾语 + that 引导的定语从句（注意单数动词 builds）。",
                "chunks": [
                    "mangrove roots",
                    "trap",
                    "drifting mud",
                    "that slowly builds",
                    "small coastal islands",
                ],
                "distractorChunks": [
                    "traps",
                    "which quickly erode",
                ],
                "fullSentence": "Mangrove roots trap drifting mud that slowly builds small coastal islands.",
                "source": SRC_MANGROVE,
            },
            {
                "kind": "multi_question_passage",
                "title": "四题双段精练：红树林的呼吸根与成岛过程（Mangrove Roots and New Islands）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Mangroves occupy nearly a third of all tropical coastlines, where salt water floods the ground twice a day. "
                            "Because wet sea mud holds almost no air, these trees grow special aerial roots that rise straight out of the soil. "
                            "Covered in tiny pores, these breathing tubes absorb oxygen directly from the open air. "
                            "While most upright roots reach up to thirty centimetres in height, certain mangrove species produce tall tubes over three metres high. "
                            "Smaller underground roots with narrow air passages then carry oxygen down to underwater parts of the plant so it stays alive."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Mangrove trees also play an unexpected role in building new coastal land. "
                            "When seeds drop at low tide, they hit bare mud and grow roots quickly in the exact spot where they fall. "
                            "As twisted roots slow passing ocean currents, fine sediment and plant matter settle steadily between the stems. "
                            "Gradually, these small piles of trapped soil rise above the water surface and create firm ground where other island plants can take hold. "
                            "In addition, healthy mangrove belts protect sandy shores from heavy storm waves."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Salt water covers the ground twice a day along almost one third of tropical coastlines.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": (
                            "A 段首句明确写明 `Mangroves occupy nearly a third of all tropical coastlines, where salt water floods the ground twice a day`，"
                            "almost one third 对应 nearly a third，covers 对应 floods，判 TRUE。"
                        ),
                    },
                    {
                        "qId": "q2",
                        "qType": "mcq",
                        "qTypeLabel": "细节单选（Paragraph A）",
                        "prompt": "According to Paragraph A, what feature allows certain mangrove species to reach high above the coastal mud?",
                        "options": [
                            "Their twisted roots slow passing currents so trapped soil piles up.",
                            "Their thick coastal belts protect sandy beaches from storm waves.",
                            "Their tall breathing tubes grow over three metres above the mud.",
                            "Their ripe seeds float far away when ocean tides rise each day.",
                        ],
                        "correctIndex": 2,
                        "explanation": (
                            "A 段第四句明确写明 `certain mangrove species produce tall tubes over three metres high`，故 C 项正确；"
                            "A、B 项分别描述 B 段根系固沙成陆与海岸防浪作用，D 项描述涨潮时种子漂流，均非 A 段高出淤泥的气生根高度特征。"
                        ),
                    },
                    {
                        "qId": "q3",
                        "qType": "mcq",
                        "qTypeLabel": "细节单选（Paragraph B）",
                        "prompt": "According to Paragraph B, what protective role do healthy mangrove belts play along sandy coasts?",
                        "options": [
                            "To draw oxygen from open air above wet coastal mud",
                            "To protect sandy beaches from heavy ocean storm waves",
                            "To trap drifting mud and extend the coastal shoreline",
                            "To help ripe fallen seeds float to distant shorelines",
                        ],
                        "correctIndex": 1,
                        "explanation": (
                            "B 段末句指出 `healthy mangrove belts protect sandy shores from heavy storm waves`，故 B 项准确对应；"
                            "A 项是 A 段气生根的呼吸作用，C 项是缠绕根系拦截泥沙的作用，D 项与潮汐带走种子相关。"
                        ),
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Mangrove seeds survive longer in cold ocean currents than in warm tropical rivers.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": (
                            "全文仅介绍红树分布于热带海岸及退潮时种子着泥生根，从未比较红树种子在寒流与热带河流中的存活时长，判 NOT GIVEN。"
                        ),
                    },
                ],
                "source": SRC_MANGROVE,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读高频同义替换 四大套路", "IELTS reading paraphrase hypernym"],
    },
    # =========================================================================
    # L3.2 (Order 22) — 拒绝全文傻读：三级定位锚点与「顺序 vs 乱序题型总表」
    # =========================================================================
    {
        "lessonId": "L3.2",
        "stageId": "stage_3",
        "order": 22,
        "skillTag": "reading",
        "title": "拒绝全文傻读：三级定位锚点与「顺序 vs 乱序题型总表」",
        "subtitle": "用『数字专名 > 具体器物 > 逻辑信号』三秒锁门牌，分清顺序与乱序题型排兵布阵",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "reading",
        "star3Homework": "扫盲阅读核心认知词 Unit 02~05 + 完成双栏阅读锚点定位实操 2 篇",
        "source": SRC_UHI,
        "slides": [
            {
                "slideId": "L3.2_s1",
                "badge": "核心方法 1/3",
                "headline": "三级定位锚点：数字专名 > 具体器物 > 逻辑信号",
                "explanation": (
                    "扫读定位慢，往往是因为划错了词。按视觉辨识度把定位锚点分三级：【一级铁锚】数字、温度、百分比与大写专名"
                    "（如 3 °C / Tokyo），在段落中一眼跳出且几乎不改写；【二级铜锚】具体材料与器物名词（如 asphalt / concrete），"
                    "很难用宽泛词替掉；【三级路标】因果、转折与时间状语（如 at night / because），用来辅助收窄句群。"
                ),
                "visualExample": {
                    "sentence": "Dense cities can stay 3 °C warmer than nearby countryside on calm nights.",
                    "highlights": [
                        {"text": "Dense cities", "role": "subject", "label": "主语（全文高频主题词，不宜单独作锚）"},
                        {"text": "can stay", "role": "verb", "label": "系动词"},
                        {"text": "3 °C", "role": "signal", "label": "一级铁锚（温度数字，扫读 1 秒锁定）"},
                        {"text": "on calm nights", "role": "modifier", "label": "三级时间路标（风小夜晚）"},
                    ],
                    "zhTranslation": "在无风的夜晚，人口稠密的城市温度可比附近乡村高出 3 摄氏度。",
                },
                "quickCheck": {
                    "question": "在扫描题干『Across major cities such as Tokyo, dark asphalt and concrete roads stay 1 to 6 °C warmer at night.』时，如果题干不考数字与专名，哪一组属于最难被随意替换的『二级具体材料铜锚』？",
                    "options": [
                        "1 to 6 °C 与 Tokyo",
                        "asphalt 与 concrete",
                        "warmer 与 at night",
                    ],
                    "correctIndex": 1,
                    "why": "asphalt 与 concrete 是具体建筑道路材料，属于二级铜锚；1 to 6 °C 与 Tokyo 属于一级数字专名铁锚，warmer 与 at night 属于三级比较与时间线索。",
                },
            },
            {
                "slideId": "L3.2_s2",
                "badge": "核心方法 2/3",
                "headline": "顺序题型夹逼定位 vs 乱序段落信息定位",
                "explanation": (
                    "按照雅思阅读官方出题规律，题型可分为两类定位路线：【严格按原文顺序出题】包括正误判断题（T/F/NG）、句子填空（Sentence Completion）、"
                    "单选题与句首配句尾，可借助上下题锚点顺序夹逼；【不按原文顺序出题（乱序）】主要是段落信息配对（Which paragraph contains...）与人名观点配对，"
                    "此外全文摘要填空有时也会跨段打乱顺序（而 List of Headings 则是按 A、B、C 段落顺序逐段配对）。"
                    "同一篇文章兼考两类题型时，先完成顺序题摸清各段主线，再快速回扫乱序段落信息题。"
                ),
                "visualExample": {
                    "sentence": "Rural soil cools quickly, whereas concrete walls release warmth slowly after sunset.",
                    "highlights": [
                        {"text": "Rural soil", "role": "subject", "label": "前半句主语（前序定位点）"},
                        {"text": "cools", "role": "verb", "label": "前半句谓语动词"},
                        {"text": "whereas", "role": "signal", "label": "对比路标（引出后一分句考点）"},
                        {"text": "concrete walls", "role": "subject", "label": "后半句主语（二级材料铜锚）"},
                        {"text": "release", "role": "verb", "label": "后半句谓语动词（常替换为 give off）"},
                        {"text": "warmth", "role": "object", "label": "后半句宾语"},
                        {"text": "slowly after sunset", "role": "modifier", "label": "方式与时间状语"},
                    ],
                    "zhTranslation": "乡村土壤散热迅速，而混凝土墙面在日落后则缓慢释放热量。",
                },
                "quickCheck": {
                    "question": "按照雅思阅读官方出题规律，下列哪一组题型全部属于『严格遵循原文先后顺序出题』的题型组合？",
                    "options": [
                        "段落信息配对、人名配对与多选题",
                        "段落标题配对、单选题与段落信息配对",
                        "句子填空题、判断题与句首配句尾",
                    ],
                    "correctIndex": 2,
                    "why": "句子填空（Sentence Completion）、正误判断（TFNG）与句首配句尾均严格按原文先后顺序推进；段落信息配对与人名配对则属于乱序题型，段落标题配对按段落编号逐段对应。",
                },
            },
            {
                "slideId": "L3.2_s3",
                "badge": "考场避坑 3/3",
                "headline": "分清『定位词找门牌』与『考点词定生死』",
                "explanation": (
                    "靠锚点词找到原句，只代表找到了正确的门牌号，绝不能因为原词重现就直接判对。定位后必须立刻剥离修饰语，"
                    "抓出全句的【主语核心词—谓语动词—宾语核心词】主干，核对动作方向、程度强弱与比较关系是否被题干悄悄篡改。"
                ),
                "visualExample": {
                    "sentence": "In Tokyo, dense concrete walls release warmth slowly after sunset.",
                    "highlights": [
                        {"text": "In Tokyo", "role": "modifier", "label": "一级专名定位锚（东京）"},
                        {"text": "dense concrete walls", "role": "subject", "label": "二级材料主语（厚混凝土墙）"},
                        {"text": "release", "role": "verb", "label": "核心谓语考点（释放 = give off）"},
                        {"text": "warmth", "role": "object", "label": "核心宾语（热量）"},
                        {"text": "slowly after sunset", "role": "modifier", "label": "方式与时间状语（slowly 决定快慢考点）"},
                    ],
                    "zhTranslation": "在东京，厚重的混凝土墙面在日落后缓慢释放热量。",
                },
                "quickCheck": {
                    "question": "在板书例句中，若要先用三秒钟迅速锁定门牌号，下列哪一处词组属于由『专有名词与时间』组成的定位锚点，而非决定正误生死的谓语动作考点？",
                    "options": [
                        "词组 in Tokyo after sunset",
                        "词组 release warmth slowly",
                        "词组 dense concrete walls",
                    ],
                    "correctIndex": 0,
                    "why": "in Tokyo（专名一级铁锚）与 after sunset（时间路标）负责快速锁定门牌位置；release warmth slowly 是决定真伪的核心谓语考点，dense concrete walls 是具体材料二级铜锚。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "urban",
                "syllables": ["ur", "ban"],
                "morphemeTip": "urb(城市) + an(形容词后缀) ➔ 城市的、城镇的，与 rural（乡村的）构成核心反义对",
                "phonetic": "/ˈɜːbən/",
                "pos": "adj.",
                "zh": "城市的，城镇的",
            },
            {
                "word": "asphalt",
                "syllables": ["as", "phalt"],
                "morphemeTip": "2 音节名词，主重音在首音节，指铺设城市道路常用的深色沥青材料",
                "phonetic": "/ˈæsfælt/",
                "pos": "n.",
                "zh": "沥青，柏油",
            },
            {
                "word": "concrete",
                "syllables": ["con", "crete"],
                "morphemeTip": "2 音节名词，主重音在首音节，指建筑墙体与路面使用的水泥混凝土",
                "phonetic": "/ˈkɒŋkriːt/",
                "pos": "n.",
                "zh": "混凝土",
            },
            {
                "word": "evaporate",
                "syllables": ["e", "vap", "o", "rate"],
                "morphemeTip": "4 音节动词，主重音在第 2 音节，指水分受热变成水蒸气散入空气的过程",
                "phonetic": "/ɪˈvæpəreɪt/",
                "pos": "v.",
                "zh": "蒸发，挥发",
            },
            {
                "word": "vegetation",
                "syllables": ["veg", "e", "ta", "tion"],
                "morphemeTip": "4 音节不可数名词，主重音在第 3 音节，是 trees、grass 与 wild plants 的高频学术上义词",
                "phonetic": "/ˌvedʒɪˈteɪʃən/",
                "pos": "n.",
                "zh": "植被，植物总称",
            },
            {
                "word": "urbanisation",
                "syllables": ["ur", "ban", "i", "sa", "tion"],
                "morphemeTip": "urban(城市的) + ise(动词化) + ation(名词后缀) ➔ 城市化进程（英式拼作 -isation）",
                "phonetic": "/ˌɜːbənaɪˈzeɪʃən/",
                "pos": "n.",
                "zh": "城市化",
            },
            {
                "word": "absorb",
                "syllables": ["ab", "sorb"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节，指材料吸收热能、光线或水分（常替换 take in）",
                "phonetic": "/əbˈzɔːb/",
                "pos": "v.",
                "zh": "吸收，吸纳",
            },
            {
                "word": "rural",
                "syllables": ["ru", "ral"],
                "morphemeTip": "2 音节形容词，主重音在首音节，指乡村的、田园的，常替换 countryside 或 country areas",
                "phonetic": "/ˈrʊərəl/",
                "pos": "adj.",
                "zh": "乡村的，农村的",
            },
        ],
        "microReading": {
            "title": "Understanding the Urban Heat Island Effect（认识城市热岛效应）",
            "segments": [
                {"text": "An", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urban", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "urban"},
                {"text": "heat island", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a built-up city area", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that stays noticeably warmer than the surrounding countryside.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Rapid", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urbanisation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "urbanisation"},
                {"text": "replaces", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "natural trees, grass, and moist farmland", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with hard roads and dense office towers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rural", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "rural"},
                {"text": "districts,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a large share of incoming solar energy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "water", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "evaporate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "evaporate"},
                {"text": "from soil and living", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vegetation.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vegetation"},
                {"text": "This natural cooling process", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "keeps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daytime ground temperatures", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comfortably lower outside major towns.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By contrast,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "thick", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concrete", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "concrete"},
                {"text": "walls", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dark", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "asphalt", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "asphalt"},
                {"text": "paving", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "absorb", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "absorb"},
                {"text": "most incoming sunlight", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during warm daylight hours.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these heavy building materials", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "release", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stored warmth", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "much more slowly than trees,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the heat island effect", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "grows", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strongest", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at night when winds are weak.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In addition,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cars, buses, factories, and domestic cooling units", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "release", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extra waste heat", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "directly into city streets.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As a result,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "large cities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can become", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "one to six degrees Celsius warmer", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "than nearby rural land,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "smaller towns", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can stay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "three degrees warmer", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "than surrounding fields.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "city growth", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "continues", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "worldwide,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "planners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plant", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "more shade trees", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to slow urban warming.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "城市热岛是指比周边乡村明显更温暖的城市建成区。快速的城市化用坚硬的道路和密集的办公楼取代了天然树木、草地与湿润农田。"
                "在乡村地区，很大一部分射入的太阳能促使水分从土壤和活体植被中蒸发。这种自然降温过程使主要城镇之外的日间地表温度更凉爽舒适。"
                "相比之下，厚重的混凝土墙面和深色沥青路面在温暖的白天吸收大部分入射阳光。由于这些厚重的建筑材料释放储存热量的速度比树木慢得多，"
                "热岛效应在风力微弱的夜晚达到最强。此外，汽车、公交车、工厂以及家用制冷设备直接向城市街道排放额外废热。"
                "因此，大城市的温度可能比附近乡村土地高出一至六摄氏度，较小的城镇也可能比周边农田高出三度。由于全球城市扩张仍在持续，规划师们如今种植更多遮阴树木以减缓城市升温。"
            ),
            "comprehensionCheck": {
                "question": "假如一道乱序信息定位题要求查找『规划师采取什么措施来减缓城市升温』，应回扫短文的哪一部分内容？",
                "options": [
                    "The closing section about cars, factories, and new shade trees",
                    "The middle section about concrete walls and dark asphalt paving",
                    "The early section about rural water evaporation from moist soil",
                ],
                "correctIndex": 0,
                "explanation": (
                    "尾段原文写明 “Because city growth continues worldwide, planners now plant more shade trees to slow urban warming.”，"
                    "故首项准确对应；中段讲混凝土与沥青吸热慢放，前段讲乡村土壤水分蒸发降温。"
                ),
            },
            "source": SRC_UHI,
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": SVO_PROMPT,
                "tokens": [
                    "Dark",
                    "asphalt",
                    "surfaces",
                    "absorb",
                    "intense",
                    "sunlight",
                    "across",
                    "modern",
                    "cities.",
                ],
                "targetIndices": [2, 3, 5],
                "explanation": "定位到材料铜锚 asphalt 后迅速抽取主干：主语核心名词 surfaces（表面）+ 谓语动词 absorb（吸收）+ 宾语核心名词 sunlight（阳光）。",
                "source": SRC_UHI,
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_PROMPT,
                "tokens": [
                    "Rapid",
                    "urbanisation",
                    "replaces",
                    "natural",
                    "vegetation",
                    "with",
                    "dense",
                    "concrete",
                    "blocks.",
                ],
                "targetIndices": [1, 2, 4],
                "explanation": "精准剥离修饰语：主语核心名词 urbanisation（城市化）+ 谓语动词 replaces（取代）+ 宾语核心名词 vegetation（植被），后方 with 短语为介词状语。",
                "source": SRC_UHI,
            },
            {
                "kind": "paraphrase_reflex",
                "title": "定位后核心考点词同义改写四连配（城市热岛篇）",
                "pairs": [
                    {
                        "stem": "give off extra heat",
                        "paraphrase": "release additional warmth",
                        "zh": "散发额外热量 / 释放附加热量",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "nearby countryside",
                        "paraphrase": "surrounding rural areas",
                        "zh": "附近乡间 / 周边乡村地区",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "trees, grass, and wild plants",
                        "paraphrase": "natural vegetation",
                        "zh": "树木、草地与野生植物 ➔ 天然植被",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "when there is little wind",
                        "paraphrase": "during calm weather",
                        "zh": "风力微弱时 ➔ 无风天气期间",
                        "ruleType": "反义否定",
                    },
                ],
                "source": SRC_UHI,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "During warm daylight hours, incoming solar energy behaves very differently in towns and farmland. "
                    "In open rural regions, a large share of solar heat evaporates water from moist soil and living vegetation, keeping ground surfaces cooler. "
                    "Cities hold far less open soil and greenery, so urban roofs and asphalt roads absorb most incoming sunlight. "
                    "Without enough natural moisture to cool the air, city surface temperatures climb sharply during summer afternoons."
                ),
                "evidencePhrase": "urban roofs and asphalt roads absorb most incoming sunlight",
                "statement": "City authorities spend more money repairing asphalt roads than maintaining rural parks.",
                "answer": "NOT GIVEN",
                "step1Hint": "先用具体材料锚点定位第三句，再核查段落是否对市政道路维修费与乡村公园养护费作过比较。",
                "explanation": (
                    "第三句仅通过 asphalt 锚点说明城市沥青路面吸收大部分阳光，全文完全未提及修路经费或公园维护预算，属于未提及信息，判 NOT GIVEN。"
                ),
                "source": SRC_UHI,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "乡村土壤比吸收强烈阳光的深色沥青降温更快。",
                "grammarHint": "单数主语 rural soil + 动词比较级 cools faster + than 引出比较对象 + that 引导的定语从句。",
                "chunks": [
                    "rural soil",
                    "cools faster",
                    "than dark asphalt",
                    "that absorbs",
                    "strong sunlight",
                ],
                "distractorChunks": [
                    "cool faster",
                    "which releases snow",
                ],
                "fullSentence": "Rural soil cools faster than dark asphalt that absorbs strong sunlight.",
                "source": SRC_UHI,
            },
            {
                "kind": "multi_question_passage",
                "title": "顺序判断 + 乱序段落信息定位实战：城市热岛成因与应对（Urban Heat Island Factors）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "An urban heat island develops when a built-up city stays noticeably hotter than the open rural land around it. "
                            "Because concrete walls and dark roofs release stored warmth much more slowly than living trees do, "
                            "urban centres can remain around three degrees Celsius warmer than nearby countryside after sunset. "
                            "Weather experts observe that this temperature gap becomes most obvious at night when wind speeds drop."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Daytime surface warming stems mainly from reduced plant cover caused by rapid urbanisation. "
                            "Across rural valleys, much of the sun's energy evaporates moisture from crops, grass, and damp soil, creating steady natural cooling. "
                            "By contrast, cities contain limited open soil and vegetation, so asphalt paving and stone buildings absorb most incoming solar heat."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Human activity adds a further layer of heat to dense city districts every day. "
                            "Motor vehicles, factories, and both industrial and domestic cooling units release steady streams of waste heat into narrow streets. "
                            "As city populations expand, these sources can lift urban temperatures by one to six degrees Celsius above surrounding rural areas."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "To reduce extreme urban heat, local councils increasingly plant street trees and protect open green parks. "
                            "Wider tree shade cools dark roads directly while fresh soil restores natural moisture to city air."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "tfng",
                        "qTypeLabel": "顺序定位判断（TRUE / FALSE / NOT GIVEN）",
                        "prompt": "Concrete buildings lose heat faster than living trees after dark.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": (
                            "顺序锁定 A 段第二句：`concrete walls and dark roofs release stored warmth much more slowly than living trees do`，"
                            "原文是更慢（more slowly），题干篡改为更快（faster），定位对而考点反，判 FALSE。"
                        ),
                    },
                    {
                        "qId": "q2",
                        "qType": "tfng",
                        "qTypeLabel": "顺序定位判断（TRUE / FALSE / NOT GIVEN）",
                        "prompt": "Urban heat differences stand out most clearly during calm nights.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": (
                            "顺推至 A 段末句：`this temperature gap becomes most obvious at night when wind speeds drop`，"
                            "most obvious 对应 stand out most clearly，when wind speeds drop 对应 calm nights，判 TRUE。"
                        ),
                    },
                    {
                        "qId": "q3",
                        "qType": "mcq",
                        "qTypeLabel": "乱序段落信息定位（Which paragraph contains...）",
                        "prompt": "Which paragraph states that urban centres can remain about three degrees warmer than nearby countryside after sunset?",
                        "options": [
                            "Paragraph A",
                            "Paragraph B",
                            "Paragraph C",
                            "Paragraph D",
                        ],
                        "correctIndex": 0,
                        "explanation": (
                            "乱序段落信息定位不受前两题顺序限制，回扫 A 段第二句可见 `urban centres can remain around three degrees Celsius warmer than nearby countryside after sunset`，"
                            "故对应 Paragraph A。"
                        ),
                    },
                    {
                        "qId": "q4",
                        "qType": "mcq",
                        "qTypeLabel": "细节单选（Paragraph B）",
                        "prompt": "According to Paragraph B, what keeps rural ground surfaces cooler than city pavements during warm daylight hours?",
                        "options": [
                            "Concrete walls and dark roofs release stored heat slowly at night.",
                            "Motor vehicles and domestic cooling units add extra heat to streets.",
                            "Local councils plant street trees and protect open urban parks.",
                            "Evaporation from living plants and damp soil uses up solar energy.",
                        ],
                        "correctIndex": 3,
                        "explanation": (
                            "由 rural 与 daytime 锁定 B 段第二句：`much of the sun's energy evaporates moisture from crops, grass, and damp soil, creating steady natural cooling`，"
                            "故 D 项正确；A、B、C 三项虽均为文中真实内容，但分别属于 A、C、D 段而非 B 段乡村白天降温原因。"
                        ),
                    },
                ],
                "source": SRC_UHI,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 定位词分级", "雅思阅读 顺序题型 乱序题型 总表"],
    },
    # =========================================================================
    # L3.3 (Order 23) — 必拿分题型（一）Summary / 句子 / 笔记填空题
    # =========================================================================
    {
        "lessonId": "L3.3",
        "stageId": "stage_3",
        "order": 23,
        "skillTag": "reading",
        "title": "必拿分题型（一）Summary / 句子 / 笔记填空题",
        "subtitle": "读题先锁『词性+单复数槽位』，顺着逻辑连接词抓原文原词，严守字数与零变形红线",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱 Unit 3~4 + 完成双栏阅读摘要与笔记填空专项 3 篇",
        "source": SRC_AQUEDUCT,
        "slides": [
            {
                "slideId": "L3.3_s1",
                "badge": "核心方法 1/3",
                "headline": "下笔前黄金 5 秒：靠空前空后「语法卡槽」锁死答案长相",
                "explanation": (
                    "无词库填空题（Summary / Note / Sentence Completion）是雅思阅读最稳定的提分题型。回原文扫读前，"
                    "先看空格前后的语法结构预判词性与单复数：① `a / an + ____` 通常填入可数名词单数（或其修饰短语），`this + ____` 通常填入单数可数或不可数名词；"
                    "② 并列复数名词结构（如 `channels, bridges, and ____`）通常填入复数名词；③ 不定式 `to + ____` 后通常填入动词原形。"
                ),
                "visualExample": {
                    "sentence": "Ancient engineers built stone channels, bridges, and tunnels to supply cities with clean water.",
                    "highlights": [
                        {"text": "Ancient engineers", "role": "subject", "label": "主语（古代工程师）"},
                        {"text": "built", "role": "verb", "label": "谓语动词（常替换为 constructed）"},
                        {"text": "stone channels, bridges, and tunnels", "role": "object", "label": "并列复数名词宾语"},
                        {"text": "to supply cities with clean water", "role": "modifier", "label": "目的不定式（对应 for urban drinking-water supply）"},
                    ],
                    "zhTranslation": "古代工程师修建了石渠、桥梁与隧道，用来向城市输送洁净的水源。",
                },
                "quickCheck": {
                    "question": "摘要句为『Early builders constructed stone channels, bridges, and ____ to bring water into towns.』（限填一词），根据并列语法卡槽应选哪项？",
                    "options": [
                        "tunnels",
                        "canal",
                        "supply",
                    ],
                    "correctIndex": 0,
                    "why": "and 连接三个并列复数名词，空前是 channels, bridges，因此语法卡槽锁定复数名词原词 tunnels；canal 为单数，supply 为动词或单数名词，均与并列复数槽位不符。",
                },
            },
            {
                "slideId": "L3.3_s2",
                "badge": "核心方法 2/3",
                "headline": "摘要浓缩定位术：紧盯并列、因果与转折逻辑连接词",
                "explanation": (
                    "Summary 常把原文两三句话压缩成一句，此时最稳的定位线索是空格附近的【逻辑连接词】："
                    "摘要写 `in order to / for ____` ➔ 去原文找目的表达；摘要写 `because of / due to ____` ➔ 去原文找因果句；"
                    "摘要写 `while / whereas` ➔ 去原文找对比转折句。逻辑关系一旦对齐，空格缺失的核心实词自然浮出水面。"
                ),
                "visualExample": {
                    "sentence": "Vacuum distillation saves energy because water boils at a lower temperature under reduced pressure.",
                    "highlights": [
                        {"text": "Vacuum distillation", "role": "subject", "label": "主语（真空蒸馏）"},
                        {"text": "saves", "role": "verb", "label": "谓语动词（节省）"},
                        {"text": "energy", "role": "object", "label": "宾语（能源）"},
                        {"text": "because", "role": "signal", "label": "因果逻辑路标（对齐摘要中的 due to）"},
                        {"text": "under reduced pressure", "role": "modifier", "label": "原因方式状语（可提取不可数名词 pressure）"},
                    ],
                    "zhTranslation": "真空蒸馏能够节省能源，因为水在较低气压下会在更低温度沸腾。",
                },
                "quickCheck": {
                    "question": "若摘要写『Vacuum distillation saves valuable ____ because seawater boils more easily under low air pressure.』（限填一词），对照板书例句应填？",
                    "options": [
                        "pressure",
                        "energy",
                        "temperature",
                    ],
                    "correctIndex": 1,
                    "why": "空前动词 saves 对齐原文 `Vacuum distillation saves energy`，故填不可数原词 energy；pressure 与 temperature 分别对应后文的气压与沸点温度。",
                },
            },
            {
                "slideId": "L3.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "两条高压红线：字数上限铁律 & 原词零变形铁律",
                "explanation": (
                    "阅读填空最冤的失分全在这两条红线：①【严格遵守字数上限】看清题目要求 `ONE WORD ONLY` 还是 `NO MORE THAN TWO WORDS`，"
                    "多抄一个形容词或冠词（如 `fine membrane`）都会直接判零分；②【原文原词零变形】必须照抄原文拼写与单复数，"
                    "绝不自行改时态、加减 -s 或换词性；若原词放进空格语法不通，说明找错了词位。"
                ),
                "visualExample": {
                    "sentence": "Desalination removes excess salt and minerals from seawater to produce clean water for homes and irrigation.",
                    "highlights": [
                        {"text": "Desalination", "role": "subject", "label": "主语（海水淡化）"},
                        {"text": "removes", "role": "verb", "label": "谓语动词（去除）"},
                        {"text": "excess salt and minerals", "role": "object", "label": "宾语（多余盐分与矿物质）"},
                        {"text": "from seawater", "role": "modifier", "label": "来源状语"},
                        {"text": "for homes and irrigation", "role": "modifier", "label": "用途状语（用于家庭与农业灌溉）"},
                    ],
                    "zhTranslation": "海水淡化去除海水中多余的盐分和矿物质，以生产供家庭使用与农田灌溉的洁净水。",
                },
                "quickCheck": {
                    "question": "原文写『Newer plants push seawater through a membrane to block salt.』。若题目严格限定 ONE WORD ONLY，以下三个作答中哪一项【直接违反了字数上限红线】？",
                    "options": [
                        "membrane",
                        "membranes",
                        "a membrane",
                    ],
                    "correctIndex": 2,
                    "why": "a membrane 多抄了冠词 a，共两个单词，直接超出 ONE WORD ONLY 一词字数上限；membrane 符合一词与零变形要求，membranes 为一词但违反单复数零变形。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "aqueduct",
                "syllables": ["aq", "ue", "duct"],
                "morphemeTip": "3 音节名词，主重音在首音节，源自拉丁语『水』与『引导』，指人工建造的输水渠或高架水桥",
                "phonetic": "/ˈækwɪdʌkt/",
                "pos": "n.",
                "zh": "引水渠，高架输水渠",
            },
            {
                "word": "irrigation",
                "syllables": ["ir", "ri", "ga", "tion"],
                "morphemeTip": "4 音节不可数名词，主重音在第 3 音节，指用人工水渠或管道为农田浇水灌溉",
                "phonetic": "/ˌɪrɪˈɡeɪʃən/",
                "pos": "n.",
                "zh": "灌溉，农田引水",
            },
            {
                "word": "desalination",
                "syllables": ["de", "sal", "i", "na", "tion"],
                "morphemeTip": "5 音节名词，主重音在第 4 音节，指从海水或微咸水中去除盐分以制取淡水的工艺",
                "phonetic": "/ˌdiːsælɪˈneɪʃən/",
                "pos": "n.",
                "zh": "海水淡化，脱盐",
            },
            {
                "word": "distillation",
                "syllables": ["dis", "til", "la", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节，指先加热蒸发再冷却凝结以提纯液体的蒸馏法",
                "phonetic": "/ˌdɪstɪˈleɪʃən/",
                "pos": "n.",
                "zh": "蒸馏，蒸馏法",
            },
            {
                "word": "brine",
                "syllables": ["brine"],
                "morphemeTip": "单音节不可数名词，指海水淡化后剩余的高浓度咸水或卤水",
                "phonetic": "/braɪn/",
                "pos": "n.",
                "zh": "浓盐水，卤水",
            },
            {
                "word": "brackish",
                "syllables": ["brack", "ish"],
                "morphemeTip": "2 音节形容词，主重音在首音节，指含盐量介于淡水与海水之间的微咸水",
                "phonetic": "/ˈbrækɪʃ/",
                "pos": "adj.",
                "zh": "微咸的，半咸的",
            },
            {
                "word": "vacuum",
                "syllables": ["vac", "uum"],
                "morphemeTip": "2 音节名词，主重音在首音节，注意拼写是单 c 双 u，指抽去空气后的真空或低压状态",
                "phonetic": "/ˈvækjuːm/",
                "pos": "n.",
                "zh": "真空；真空状态",
            },
            {
                "word": "membrane",
                "syllables": ["mem", "brane"],
                "morphemeTip": "2 音节名词，主重音在首音节，指反渗透淡化装置中用于阻隔盐分的薄层渗透膜",
                "phonetic": "/ˈmembreɪn/",
                "pos": "n.",
                "zh": "薄膜，渗透膜",
            },
        ],
        "microReading": {
            "title": "Turning Seawater into Clean Water（把海水变成淡水的工艺）",
            "segments": [
                {"text": "Desalination", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "desalination"},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "any industrial process", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that removes excess salt and minerals from salty water.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Its primary purpose", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to produce clean water", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for homes, farm animals, and crop", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "irrigation", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "irrigation"},
                {"text": "in dry coastal areas.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Most large plants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rely on", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heat-based", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "distillation,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "distillation"},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "newer facilities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "push", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "seawater", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "through a fine", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "membrane", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "membrane"},
                {"text": "to block salt particles.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In traditional", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vacuum", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vacuum"},
                {"text": "distillation,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "distillation"},
                {"text": "engineers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "boil", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "salty water", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "under lower air pressure.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lower pressure", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reduces", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the boiling temperature,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coastal plants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "save", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "valuable fuel energy", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during daily operations.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Remaining salt", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "usually leaves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the site", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "as concentrated", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "brine,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "brine"},
                {"text": "though", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "some operators", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "solid salt", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for industrial use instead.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "several Middle Eastern nations", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "run", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "huge coastal plants,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the United States", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cleans", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "brackish", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "brackish"},
                {"text": "river water", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "under official water agreements with Mexico.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Saudi Arabia alone", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "provides", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nearly a quarter of global capacity.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "one giant plant in the United Arab Emirates", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "uses", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "multistage", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "distillation", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "distillation"},
                {"text": "to supply three hundred million cubic metres of clean water every year.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As global populations rise,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coastal cities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "continue", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to improve these plants", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so clean water remains reliable during dry seasons.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "海水淡化是指从咸水中去除多余盐分和矿物质的任何工业过程。其首要目标是在干旱沿海地区为家庭、农场牲畜与农作物灌溉生产洁净水。"
                "大多数大型水厂依赖热力蒸馏，而较新的设施则将海水压过精细渗透膜以阻挡盐颗粒。在传统的真空蒸馏中，工程师在较低气压下煮沸咸水。"
                "由于较低的气压降低了沸点温度，沿海淡化厂在日常运行中得以节省宝贵的燃料能源。剩余盐分通常以浓缩卤水的形式排出厂区，"
                "不过部分运营商也会改而收集固体盐用于工业用途。如今，数个中东国家运营着庞大的沿海淡化厂，而美国则依照与墨西哥达成的官方水资源协议净化微咸河水。"
                "仅沙特阿拉伯一国就提供了全球近四分之一的淡化产能。与此同时，阿拉伯联合酋长国的一座大型水厂采用多级蒸馏工艺，每年供应三亿立方米洁净水。随着全球人口增长，沿海城市不断改进这些水厂，以确保旱季洁净水供应稳定可靠。"
            ),
            "comprehensionCheck": {
                "question": "根据短文，传统真空蒸馏（vacuum distillation）工艺通过什么方式帮助沿海淡化厂节省燃料？",
                "options": [
                    "Plants push seawater through a thin membrane to block salt.",
                    "Operators collect solid salt from remaining brine for industry.",
                    "Engineers boil salty water under lower pressure at lower heat.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "短文原文写明 “In traditional vacuum distillation, engineers boil salty water under lower air pressure. "
                    "Because lower pressure reduces the boiling temperature, coastal plants save valuable fuel energy during daily operations.”，"
                    "故第三项准确对应；首项讲的是薄膜过滤工艺，次项讲的是副产物固体盐的回收利用。"
                ),
            },
            "source": SRC_DESALINATION,
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "摘要填空高频定位词改写四连配（输水与淡化篇）",
                "pairs": [
                    {
                        "stem": "man-made water channel",
                        "paraphrase": "artificial aqueduct",
                        "zh": "人工输水道 / 人造引水渠",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "irrigate dry farmland",
                        "paraphrase": "agricultural irrigation",
                        "zh": "灌溉干旱农田 ➔ 农业灌溉（动词 ⇄ 名词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "pipes, canals, and tunnels",
                        "paraphrase": "water transport structures",
                        "zh": "管道、运河与隧道 ➔ 输水工程结构",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "contain no excess salt",
                        "paraphrase": "clean fresh water",
                        "zh": "不含多余盐分 ➔ 洁净淡水",
                        "ruleType": "反义否定",
                    },
                ],
                "source": SRC_AQUEDUCT,
            },
            {
                "kind": "svo_spotter",
                "prompt": SVO_PROMPT,
                "tokens": [
                    "Ancient",
                    "aqueducts",
                    "carried",
                    "clean",
                    "water",
                    "into",
                    "growing",
                    "Roman",
                    "towns.",
                ],
                "targetIndices": [1, 2, 4],
                "explanation": "训练填空语法卡槽意识：主语核心名词 aqueducts（引水渠）+ 谓语动词 carried（输送）+ 宾语核心名词 water（水），into 短语为地点状语。",
                "source": SRC_AQUEDUCT,
            },
            {
                "kind": "gap_completion",
                "title": "Summary 摘要原词填空（古代与现代引水渠工程）",
                "variant": "summary",
                "source": "reading",
                "passage": (
                    "An aqueduct is a man-made channel built to carry clean water from distant rivers or springs to growing cities and towns. "
                    "Engineers also design these structures to deliver water for farm irrigation or to generate electrical power. "
                    "Although many visitors picture tall stone bridges crossing deep valleys, pipes, canals, and underground tunnels that transport water are all classified as aqueducts. "
                    "Some especially wide channels even carry small boats and heavy ships over roads and low valleys. "
                    "The English word comes from two Latin roots meaning water and to lead, reflecting a practical engineering tradition that began in ancient times. "
                    "Well-known historic aqueducts still stand in Greece, France, Italy, and Spain, where Roman stone bridges supplied public fountains and baths for centuries. "
                    "In Portugal, eighteenth-century workers built a long stone aqueduct to bring mountain water into Lisbon. "
                    "Modern systems remain equally ambitious: Finland operates a continuous underground tunnel stretching one hundred and twenty kilometres to supply Greater Helsinki, while long canals also deliver clean water to millions of residents across California and Arizona."
                ),
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "An aqueduct is an artificial channel built to deliver water to towns, support agricultural [0], and generate power. "
                    "Beyond stone bridges, underground [1] and pipes also count as aqueducts, and certain broad channels can even carry heavy [2]. "
                    "The name comes from two [3] words connected with water and leading."
                ),
                "answers": [
                    ["irrigation"],
                    ["tunnels"],
                    ["ships"],
                    ["Latin"],
                ],
                "explanation": (
                    "第 1 空靠 agricultural 对齐 farm，填入不可数原词 irrigation；第 2 空由 underground 锁定复数名词 tunnels；"
                    "第 3 空由 carry heavy 锁定复数名词 ships；第 4 空由 comes from two 对齐 comes from two Latin roots，填原词 Latin。"
                ),
                "contentSource": SRC_AQUEDUCT,
            },
            {
                "kind": "gap_completion",
                "title": "Note 笔记原词填空（全球海水淡化工艺与规模）",
                "variant": "note",
                "source": "reading",
                "passage": (
                    "Desalination refers to any industrial process that removes excess salt and other minerals from water to make it suitable for drinking, animal use, or crop irrigation. "
                    "Most large coastal plants depend on heat-based distillation, while newer facilities push salty water through fine membranes to separate clean water from dissolved salts. "
                    "During daily operations, remaining salt is usually pumped away as liquid brine, although a few plants extract solid salt instead. "
                    "In the United States, engineers treat brackish river water to meet official water agreements before the river flows into Mexico. "
                    "Several Middle Eastern nations possess large energy reserves and therefore rely on desalinated water even for dry land agriculture. "
                    "Saudi Arabia alone accounts for roughly twenty-four percent of total global desalination capacity. "
                    "Meanwhile, the world's largest desalination plant in the United Arab Emirates produces three hundred million cubic metres of clean water every year for homes and industry. "
                    "Traditional vacuum distillation boils seawater at reduced pressure, saving considerable fuel while supplying reliable water to growing coastal populations."
                ),
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "Purpose: remove unwanted salt and [0] to produce clean water. "
                    "Waste handling: remaining salt normally exits as liquid [1], though some sites extract solid salt. "
                    "Regional use: the United States treats [2] river water under official agreements, "
                    "while vacuum distillation saves [3] by boiling seawater under lower pressure."
                ),
                "answers": [
                    ["minerals"],
                    ["brine"],
                    ["brackish"],
                    ["fuel"],
                ],
                "explanation": (
                    "第 1 空并列结构 salt and 锁定复数原词 minerals；第 2 空 liquid 后接不可数名词原词 brine；"
                    "第 3 空修饰 river water 需形容词原词 brackish；第 4 空由 saves 对齐末句 saving considerable fuel，直抄一词 fuel。"
                ),
                "contentSource": SRC_DESALINATION,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Early engineers built stone aqueducts across Europe and the Americas long before modern electric pumps existed. "
                    "In Portugal, workers constructed a major stone aqueduct in Lisbon between 1731 and 1748. "
                    "Around the same period, builders in central Mexico started constructing a historic stone aqueduct in 1726 and finished the project in 1738, "
                    "with a total of seventy-four tall arches spanning over one kilometre. "
                    "Further north in Canada, engineers finished the Winnipeg aqueduct in 1919 to bring clean lake water to urban homes."
                ),
                "evidencePhrase": "started constructing a historic stone aqueduct in 1726 and finished the project in 1738, with a total of seventy-four tall arches",
                "statement": "Construction of the historic stone aqueduct in central Mexico lasted from 1726 to 1738 and included over seventy arches.",
                "answer": "TRUE",
                "step1Hint": "请先借助国家名称锚点定位第三句，再逐一核对起止年份与石拱总数描述。",
                "explanation": (
                    "第三句明确交代了起止年份 `started constructing ... in 1726 and finished the project in 1738`（对应 lasted from 1726 to 1738），"
                    "且明确给出 `a total of seventy-four tall arches`（74 座大于 70 座），信息完全吻合，判 TRUE。"
                ),
                "source": SRC_AQUEDUCT,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "较低的气压减少了淡化厂所需的燃料能源。",
                "grammarHint": "单数主语 lower air pressure + 单数谓语 + 宾语 the fuel energy + that 引导的定语从句。",
                "chunks": [
                    "lower air pressure",
                    "reduces",
                    "the fuel energy",
                    "that desalination plants need",
                ],
                "distractorChunks": [
                    "reduce",
                    "which boils seawater",
                ],
                "fullSentence": "Lower air pressure reduces the fuel energy that desalination plants need.",
                "source": SRC_DESALINATION,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 Summary填空 词性预判", "IELTS reading summary completion one word only"],
    },
    # =========================================================================
    # L3.4 (Order 24) — 极性判断题（二）TRUE vs FALSE：等价改写与四大正面冲突
    # =========================================================================
    {
        "lessonId": "L3.4",
        "stageId": "stage_3",
        "order": 24,
        "skillTag": "reading",
        "title": "极性判断题（二）TRUE vs FALSE：等价改写与四大正面冲突",
        "subtitle": "吃透严谨学术程度词，一眼识破反义极性、绝对词 only/exclusively/all 与范围偷换",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "reading",
        "star3Homework": "完成双栏学术阅读：极性冲突专项 5 篇 + 整理 10 组绝对词偷换错题",
        "source": SRC_SLEEP,
        "slides": [
            {
                "slideId": "L3.4_s1",
                "badge": "核心方法 1/3",
                "headline": "什么时候放心选 TRUE？—— 范围对等 + 同义复述",
                "explanation": (
                    "一道题能判 TRUE，必须同时满足两个条件：①【主干语义等价】题干的动作与结论能从原文经同义替换直接推出；"
                    "②【范围程度匹配】原文说 `most animals` 或 `often`，题干也必须保持相当的范围词（如 `the majority of species` 或 `frequently`），"
                    "绝不能把局部事实偷换为全部。"
                ),
                "visualExample": {
                    "sentence": "Most animals and birds follow regular sleep cycles that help their brains function properly.",
                    "highlights": [
                        {"text": "Most animals and birds", "role": "subject", "label": "主语（范围词 Most 对应 the majority of）"},
                        {"text": "follow", "role": "verb", "label": "谓语动词（遵循）"},
                        {"text": "regular sleep cycles", "role": "object", "label": "宾语（规律睡眠周期）"},
                        {"text": "that help their brains function properly", "role": "modifier", "label": "定语从句（常改写为 support healthy brain activity）"},
                    ],
                    "zhTranslation": "大多数动物和鸟类都遵循规律的睡眠周期，这有助于它们的大脑正常运作。",
                },
                "quickCheck": {
                    "question": "对照板书例句，下列哪一项陈述属于范围对等且语义等价的正确同义复述（TRUE）？",
                    "options": [
                        "Most animals and birds spend bright afternoon hours resting in cool shade.",
                        "Most animals and birds enter deep hibernation whenever winter cold begins.",
                        "Most animals and birds have regular sleep cycles that assist their brains.",
                    ],
                    "correctIndex": 2,
                    "why": "第三项中 Most animals and birds 保持主语范围完全一致，have regular sleep cycles 等价于 follow regular sleep cycles，assist their brains 等价于 help their brains function properly，判 TRUE；前两项所述午后乘凉与冬季冬眠均未在例句中提及。",
                },
            },
            {
                "slideId": "L3.4_s2",
                "badge": "核心方法 2/3",
                "headline": "FALSE 冲突一 & 二：动作极性反义对撞 + 属性事实偷换",
                "explanation": (
                    "判定 FALSE 的铁律是『原文与题干正面打架，不可能同时为真』。最常见的前两种冲突是："
                    "①【动作/比较极性相反】原文说醒来更容易（easier），题干改成更困难（harder）；"
                    "②【属性或对象偷换】原文说火星红色源自含水铁氧化物，题干却说该矿物只形成于完全干燥的环境中。"
                ),
                "visualExample": {
                    "sentence": "Waking up from normal sleep is much easier than waking up from hibernation or a coma.",
                    "highlights": [
                        {"text": "Waking up from normal sleep", "role": "subject", "label": "主语（从普通睡眠中醒来）"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "much easier than", "role": "signal", "label": "比较极性考点（更容易，严防偷换成 harder）"},
                        {"text": "waking up from hibernation or a coma", "role": "modifier", "label": "比较对象（冬眠或昏迷）"},
                    ],
                    "zhTranslation": "从普通睡眠中醒来比从冬眠或昏迷中醒来要容易得多。",
                },
                "quickCheck": {
                    "question": "对照板书例句，下列哪一项陈述与原文构成『比较极性正面冲突（FALSE）』？",
                    "options": [
                        "People wake up with more difficulty from normal sleep than from a coma.",
                        "People wake up with less difficulty from normal sleep than from a coma.",
                        "People need fewer hours of normal sleep during winter than in summer.",
                    ],
                    "correctIndex": 0,
                    "why": "原文明确指出从普通睡眠醒来比从昏迷醒来 `much easier`（容易得多），首项改为 `with more difficulty`（更困难），与原文直接矛盾，判 FALSE；次项与原文一致（TRUE），末项季节睡眠时长未提及（NG）。",
                },
            },
            {
                "slideId": "L3.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "FALSE 冲突三 & 四：绝对词杀手（only / all / never）与范围偷换",
                "explanation": (
                    "原文学术表达通常谨慎克制（如 `several spacecraft`、`some animals`、`most often`），"
                    "而 FALSE 题干极爱塞入绝对化限定词：`only`（仅仅）、`exclusively`（独家）、`all`（全部）、`never`（绝不）。"
                    "只要原文证明存在『不止一种来源』或『存在例外』，带有 only / all 的题干就与原文直接冲突，果断判 FALSE。"
                ),
                "visualExample": {
                    "sentence": "The Mars research team gathered data from NASA satellites, European Space Agency orbiters, and surface exploring vehicles.",
                    "highlights": [
                        {"text": "The Mars research team", "role": "subject", "label": "主语（火星研究团队）"},
                        {"text": "gathered", "role": "verb", "label": "谓语动词（收集）"},
                        {"text": "data", "role": "object", "label": "宾语（数据）"},
                        {"text": "from NASA satellites, European Space Agency orbiters, and surface exploring vehicles", "role": "modifier", "label": "多来源介词状语（直接推翻题干 exclusively from NASA！）"},
                    ],
                    "zhTranslation": "火星研究团队从美国宇航局卫星、欧洲航天局轨道器以及火星表面探测车收集了数据。",
                },
                "quickCheck": {
                    "question": "对照板书例句，若题干写『The Mars research team gathered data exclusively from NASA satellites.』，正确判定是？",
                    "options": [
                        "原文未提及，应判定为 NG",
                        "与原文矛盾，应判定为 FALSE",
                        "与原文一致，应判定为 TRUE",
                    ],
                    "correctIndex": 1,
                    "why": "板书例句明确列出研究团队同时从 NASA 卫星、欧洲航天局轨道器与火星表面探测车三方收集数据，直接推翻题干中的绝对词 exclusively（仅仅来自），必判 FALSE。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "unconscious",
                "syllables": ["un", "con", "scious"],
                "morphemeTip": "un(否定前缀) + conscious(清醒有意识的) ➔ 失去意识的、无知觉的",
                "phonetic": "/ʌnˈkɒnʃəs/",
                "pos": "adj.",
                "zh": "无意识的，失去知觉的",
            },
            {
                "word": "hibernation",
                "syllables": ["hi", "ber", "na", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节，指部分动物在冬季进入长期低代谢的冬眠状态",
                "phonetic": "/ˌhaɪbəˈneɪʃən/",
                "pos": "n.",
                "zh": "冬眠",
            },
            {
                "word": "deprivation",
                "syllables": ["dep", "ri", "va", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节，常构成高频搭配 sleep deprivation（睡眠剥夺/不足）",
                "phonetic": "/ˌdeprɪˈveɪʃən/",
                "pos": "n.",
                "zh": "剥夺，严重缺乏",
            },
            {
                "word": "immune",
                "syllables": ["im", "mune"],
                "morphemeTip": "2 音节形容词，主重音在第 2 音节，高频搭配 immune system（免疫系统）",
                "phonetic": "/ɪˈmjuːn/",
                "pos": "adj.",
                "zh": "免疫的，有抵抗力的",
            },
            {
                "word": "nocturnal",
                "syllables": ["noc", "tur", "nal"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节，指白天休息、夜间活跃的夜行动物习性",
                "phonetic": "/nɒkˈtɜːnəl/",
                "pos": "adj.",
                "zh": "夜行的，夜间活动的",
            },
            {
                "word": "oxide",
                "syllables": ["ox", "ide"],
                "morphemeTip": "2 音节名词，主重音在首音节，指氧元素与其他元素结合形成的氧化物（如 iron oxide）",
                "phonetic": "/ˈɒksaɪd/",
                "pos": "n.",
                "zh": "氧化物",
            },
            {
                "word": "synthetic",
                "syllables": ["syn", "thet", "ic"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节，指人工合成而非天然形成的（常替换 man-made / artificial）",
                "phonetic": "/sɪnˈθetɪk/",
                "pos": "adj.",
                "zh": "人工合成的，人造的",
            },
            {
                "word": "verify",
                "syllables": ["ver", "i", "fy"],
                "morphemeTip": "3 音节动词，主重音在首音节，指用样本或证据核实、证实某项科学假设（常替换 confirm）",
                "phonetic": "/ˈverɪfaɪ/",
                "pos": "v.",
                "zh": "核实，证实",
            },
        ],
        "microReading": {
            "title": "Why Humans and Animals Need Sleep（人类与动物为何需要睡眠）",
            "segments": [
                {"text": "Sleep", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a natural state of daily rest", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during which humans and most animals become", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unconscious.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "unconscious"},
                {"text": "In deep sleep,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "most active muscles", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "relaxed", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the body", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can recover", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lost energy", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for the coming day.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sleeping creatures", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cannot react", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "normally to sudden events around them,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "waking from sleep", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far easier", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "than waking from", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hibernation", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hibernation"},
                {"text": "or a deep coma.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Healthy people", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "usually sleep", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at night,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whereas", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nocturnal", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "nocturnal"},
                {"text": "animals", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rest", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during daylight hours", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hunt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "after dark.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Scientists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "still do not understand", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every exact reason", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "why complex brains need sleep,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "yet", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "its daily value", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clear.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Sleep", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deprivation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "deprivation"},
                {"text": "harms", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "memory, mood, and focus,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "making", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "driving or operating heavy machines", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unsafe.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In addition,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "immune", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "immune"},
                {"text": "system", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "releases", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protective compounds", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during rest to fight infection.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Without sufficient sleep,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the body", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "struggles", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to repair muscles, regulate appetite, and guard against illness.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For daytime rest in warm countries,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "experts", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recommend", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a brief afternoon nap of fifteen to twenty minutes.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Longer daytime naps", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can leave", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tired people", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "confused and less focused,", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "often", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "make", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "falling asleep at night", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "much harder.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "睡眠是一种自然的日常休息状态，在此期间人类和大多数动物都会进入无意识状态。在深度睡眠中，大多数活跃肌肉保持放松，"
                "使身体能够为即将到来的一天恢复消耗的能量。尽管熟睡的生物无法像清醒时那样对周围的突发事件作出反应，但从睡眠中醒来远比从冬眠或深度昏迷中醒来容易得多。"
                "健康的人类通常在夜间睡眠，而夜行动物则在白天休息、天黑后觅食。科学家们至今仍未完全弄清复杂大脑为何需要睡眠的全部确切原因，"
                "但它的日常价值显而易见。睡眠不足会损害记忆力、情绪与专注力，使驾驶或操作重型机械变得不安全。此外，免疫系统会在休息期间释放保护性化合物以对抗感染。"
                "若缺乏充足睡眠，身体便难以修复肌肉、调节食欲及抵御疾病。对于炎热国家的日间休息，专家建议午后小睡十五至二十分钟。"
                "过长的日间午睡会让疲惫的人感到迷糊且专注力下降，还常常使夜间入睡变得更困难。"
            ),
            "comprehensionCheck": {
                "question": "根据短文内容，在深度睡眠（deep sleep）期间，身体会发生什么变化？",
                "options": [
                    "It relaxes active muscles so bodies recover lost daytime energy.",
                    "It releases protective compounds during rest to fight infection.",
                    "It keeps afternoon naps brief so night sleep remains easy to start.",
                ],
                "correctIndex": 0,
                "explanation": (
                    "短文原文写明 “In deep sleep, most active muscles stay relaxed so the body can recover lost energy for the coming day.”，"
                    "故首项准确对应；次项是免疫系统释放保护性化合物的作用，末项讲的是控制午睡时长的好处。"
                ),
            },
            "source": SRC_SLEEP,
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "范围程度与科学概念同义替换四连配（睡眠与火星篇）",
                "pairs": [
                    {
                        "stem": "the majority of animals",
                        "paraphrase": "most animal species",
                        "zh": "大多数动物 / 多数动物物种",
                        "ruleType": "范围对等",
                    },
                    {
                        "stem": "lack sufficient sleep",
                        "paraphrase": "suffer sleep deprivation",
                        "zh": "缺乏充足睡眠 / 遭受睡眠不足",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "man-made dust samples",
                        "paraphrase": "synthetic laboratory dust",
                        "zh": "人造尘埃样本 / 人工合成实验尘埃",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "confirm a scientific theory",
                        "paraphrase": "verify a proposed explanation",
                        "zh": "证实科学理论 / 核实所提解释",
                        "ruleType": "近义替换",
                    },
                ],
                "source": SRC_SLEEP,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "During the daytime, most people work, attend school, or handle daily tasks. "
                    "Some individuals take a brief nap in the early afternoon to restore energy. "
                    "Health specialists generally recommend keeping an afternoon nap between fifteen and twenty minutes long. "
                    "By contrast, sleeping for forty-five to sixty minutes during the day can leave a person feeling confused and less focused, and it may also make falling asleep at night harder."
                ),
                "evidencePhrase": "sleeping for forty-five to sixty minutes during the day can leave a person feeling confused and less focused",
                "statement": "Afternoon naps lasting between forty-five and sixty minutes can reduce mental focus afterwards.",
                "answer": "TRUE",
                "step1Hint": "请先定位段落末句中关于四十五至六十分钟午睡的描述，再比对睡后专注力变化是否一致。",
                "explanation": (
                    "范围完全对等 + 同义复述：原文末句明确区分 15–20 分钟建议午睡与 `forty-five to sixty minutes` 的长午睡，"
                    "后者会让人 `feeling confused and less focused`，与题干 `reduce mental focus afterwards` 严格一致，判 TRUE。"
                ),
                "source": SRC_SLEEP,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "In humans and birds, healthy nightly sleep is divided into two main categories, including rapid eye movement sleep. "
                    "Most vivid dreams occur during this active stage while the body stays deeply relaxed. "
                    "This dreaming stage usually begins about ninety minutes after a person falls asleep and repeats at regular intervals through the night. "
                    "Rather than shrinking, periods of rapid eye movement sleep actually grow longer during the second half of the night."
                ),
                "evidencePhrase": "periods of rapid eye movement sleep actually grow longer during the second half of the night",
                "statement": "Periods of rapid eye movement sleep become shorter in the second half of the night.",
                "answer": "FALSE",
                "step1Hint": "先定位段落最后一句关于后半夜快速眼动睡眠的句子，重点核对时长变化的方向。",
                "explanation": (
                    "动作极性直接对撞：原文末句明确指出 `periods of rapid eye movement sleep actually grow longer during the second half of the night`，"
                    "与题干 `become shorter` 正面冲突，判 FALSE。"
                ),
                "source": SRC_SLEEP,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "An international team led by Brown University and the University of Bern investigated what gives Mars its deep red surface. "
                    "Their study combined observations gathered by several space missions rather than a single agency. "
                    "Information came from an orbiting NASA satellite alongside instruments aboard two European Space Agency satellites, "
                    "as well as surface exploring vehicles operating directly on the planet."
                ),
                "evidencePhrase": "Information came from an orbiting NASA satellite alongside instruments aboard two European Space Agency satellites, as well as surface exploring vehicles",
                "statement": "The researchers based their Mars study only on measurements collected by American satellites.",
                "answer": "FALSE",
                "step1Hint": "请定位第三句关于数据来源的列举内容，核对题干中的限定范围词是否与原文相符。",
                "explanation": (
                    "绝对词杀手冲突：原文第三句清楚说明数据同时来自 NASA 轨道卫星、欧洲航天局两颗卫星以及火星表面探测车，"
                    "直接推翻题干中的绝对限定词 `only ... American satellites`，必判 FALSE。"
                ),
                "source": SRC_MARS,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "睡眠不足不仅会削弱专注力，还会降低身体对抗感染的能力。",
                "grammarHint": "主语 sleep deprivation + not only weakens... but also reduces... 并列结构。",
                "chunks": [
                    "sleep deprivation",
                    "not only weakens concentration",
                    "but also reduces",
                    "the body's ability",
                    "to fight infection",
                ],
                "distractorChunks": [
                    "only weakens concentration",
                    "during deep hibernation",
                ],
                "fullSentence": "Sleep deprivation not only weakens concentration but also reduces the body's ability to fight infection.",
                "source": SRC_SLEEP,
            },
            {
                "kind": "multi_question_passage",
                "title": "五题综合精练：火星为何呈现深红色？（What Gives Mars Its Red Colour?）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Scientists may have identified the exact mineral responsible for making Mars appear deep red. "
                            "New evidence collected across wide areas of the planet points to a water-bearing iron oxide mineral mixed into Martian dust and rock. "
                            "For decades, earlier studies suggested that a dry iron mineral called hematite explained the planet's famous red colour. "
                            "Unlike hematite, however, this newly identified iron oxide mineral forms in environments rich in liquid water, "
                            "adding fresh support to the view that Mars once held large amounts of liquid water in the distant past."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "An international team led by Brown University in the United States and the University of Bern in Switzerland published the findings in Nature Communications. "
                            "The researchers analysed data from NASA's Mars Reconnaissance Orbiter, two European Space Agency orbiters, and exploring vehicles operating on the Martian surface. "
                            "In their laboratories, the team also created synthetic dust designed to look and feel like real Martian material."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "One lead researcher at Brown University noted that forming this iron oxide required both oxygen and liquid water reacting with iron, "
                            "conditions very different from the cold, dry planet seen today. "
                            "Fellow author John Mustard called the work a promising opportunity for future research, yet stressed that further study is essential. "
                            "Final confirmation must wait until NASA's Perseverance vehicle returns real rock samples to Earth so scientists can verify the theory directly."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Earlier scientific studies proposed hematite as a likely cause of Mars's red appearance.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": (
                            "A 段第三句明确写明 `earlier studies suggested that a dry iron mineral called hematite explained the planet's famous red colour`，"
                            "proposed 等价于 suggested，red appearance 等价于 red colour，判 TRUE。"
                        ),
                    },
                    {
                        "qId": "q2",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "The University of Bern provided more funding for the project than Brown University.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": (
                            "B 段首句仅说明研究由两所大学共同牵头，全文从未提及科研经费分配比例，判 NOT GIVEN。"
                        ),
                    },
                    {
                        "qId": "q3",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "John Mustard believes laboratory tests alone have already provided final confirmation of the new theory.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": (
                            "C 段第二、三句明确写明 John Mustard `stressed that further study is essential` 且 "
                            "`Final confirmation must wait until NASA's Perseverance vehicle returns real rock samples to Earth`，与题干正面冲突，判 FALSE。"
                        ),
                    },
                    {
                        "qId": "q4",
                        "qType": "mcq",
                        "qTypeLabel": "细节单选（Paragraph A）",
                        "prompt": "According to Paragraph A, what did earlier scientific studies suggest explained the red colour of Mars?",
                        "options": [
                            "A water-bearing iron oxide mineral in surface dust",
                            "Frozen layers of liquid water buried under plains",
                            "A dry iron mineral known to scientists as hematite",
                            "Fine red sand blown upward by strong desert storms",
                        ],
                        "correctIndex": 2,
                        "explanation": (
                            "A 段第三句明确写明 `earlier studies suggested that a dry iron mineral called hematite explained the planet's famous red colour`，故 C 项正确；"
                            "A 项是最新研究指出的含水铁氧化物，B、D 项并未被早期研究作为火星呈红色的原因提出。"
                        ),
                    },
                    {
                        "qId": "q5",
                        "qType": "mcq",
                        "qTypeLabel": "细节单选（Paragraph B）",
                        "prompt": "According to Paragraph B, what did the international team prepare in their own laboratories alongside analysing spacecraft data?",
                        "options": [
                            "Direct testing of real Martian rock samples returned to Earth",
                            "Laboratory mixtures of synthetic dust matching Martian material",
                            "Extra radio scans gathered by NASA's Mars Reconnaissance Orbiter",
                            "Chemical reactions between oxygen, iron, and cold surface ice",
                        ],
                        "correctIndex": 1,
                        "explanation": (
                            "B 段末句指出 `In their laboratories, the team also created synthetic dust designed to look and feel like real Martian material`，"
                            "故 B 项正确；A 项是 C 段仍需等待的未来检验，C 项为轨道器观测而非实验室自制材料，D 项涉及 C 段古代形成条件。"
                        ),
                    },
                ],
                "source": SRC_MARS,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 TRUE FALSE 绝对词陷阱", "exclusively solely predominantly 雅思判断"],
    },
    # =========================================================================
    # L3.5 (Order 25) — 根治 NOT GIVEN 过度脑补（三）：三大未提及陷阱
    # =========================================================================
    {
        "lessonId": "L3.5",
        "stageId": "stage_3",
        "order": 25,
        "skillTag": "reading",
        "title": "根治 NOT GIVEN 过度脑补（三）：三大未提及陷阱",
        "subtitle": "用『共存测试法』划清 FALSE 与 NG 生死线，秒破强加比较级、脑补主观偏好与强凑因果",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "reading",
        "star3Homework": "完成双栏学术阅读：比较级与未提及因果专项 6 篇",
        "source": SRC_BICYCLE,
        "slides": [
            {
                "slideId": "L3.5_s1",
                "badge": "核心方法 1/3",
                "headline": "终极分界尺：共存测试法划清 FALSE 与 NOT GIVEN",
                "explanation": (
                    "考生最容易把 NOT GIVEN 误判成 FALSE。记住『共存测试法』：把题干放回原文旁边，问自己两句话能不能同时成立？"
                    "如果两句话【水火不容、必有一假】（如原文写无踏板，题干写装了两个金属踏板），判 FALSE；"
                    "如果题干只是补充了原文根本没聊到的额外信息，与原文【和平共存、既未证实也未推翻】，必判 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "In 1817, a German professor built a wooden two-wheeled bicycle that had no pedals.",
                    "highlights": [
                        {"text": "In 1817", "role": "modifier", "label": "一级年份铁锚"},
                        {"text": "a German professor", "role": "subject", "label": "主语（德国教授）"},
                        {"text": "built", "role": "verb", "label": "谓语动词"},
                        {"text": "a wooden two-wheeled bicycle", "role": "object", "label": "宾语（木制两轮车）"},
                        {"text": "that had no pedals", "role": "modifier", "label": "定语从句（若题干称有金属踏板则水火不容=FALSE）"},
                    ],
                    "zhTranslation": "1817 年，一位德国教授制造了一辆没有踏板的木制两轮自行车。",
                },
                "quickCheck": {
                    "question": "对照板书例句，下列哪一项陈述与原文水火不容、无法共存（FALSE）？",
                    "options": [
                        "The German professor built a wooden bicycle without pedals in 1817.",
                        "The German professor built a metal bicycle with two pedals in 1817.",
                        "The German professor built a wooden bicycle for royal races in 1817.",
                    ],
                    "correctIndex": 1,
                    "why": "原文明确写明 `wooden two-wheeled bicycle that had no pedals`，次项改为金属材质且装有两个踏板，与原文直接矛盾（FALSE）；首项与原文完全一致（TRUE），末项参赛用途原文未提（NG）。",
                },
            },
            {
                "slideId": "L3.5_s2",
                "badge": "核心方法 2/3",
                "headline": "NG 头号杀手：强加比较级（more... than / faster than / the most）",
                "explanation": (
                    "NOT GIVEN 最高频的套路是『原文只并列提及 A 和 B，题干却硬塞进未比较维度上的比较级』。"
                    "例如原文比较了公路车和山地车的车架重量，题干却问『公路车比山地车造价更贵』。"
                    "只要原文没有明确比较该维度的高低、快慢、贵贱或数量多少，哪怕常识觉得合理，也一律判 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "Road bicycles have lighter frames than mountain bicycles, while mountain bicycles feature wider tyres.",
                    "highlights": [
                        {"text": "Road bicycles", "role": "subject", "label": "主语 A（公路自行车）"},
                        {"text": "have", "role": "verb", "label": "谓语动词 A"},
                        {"text": "lighter frames than mountain bicycles", "role": "object", "label": "宾语 A（原文显性比较车架重量，未比较造价！）"},
                        {"text": "while", "role": "signal", "label": "并列对比信号"},
                        {"text": "mountain bicycles", "role": "subject", "label": "主语 B（山地自行车）"},
                        {"text": "feature", "role": "verb", "label": "谓语动词 B"},
                        {"text": "wider tyres", "role": "object", "label": "宾语 B（轮胎更宽）"},
                    ],
                    "zhTranslation": "公路自行车的车架比山地自行车更轻，而山地自行车配有更宽的轮胎。",
                },
                "quickCheck": {
                    "question": "对照板书例句，下列哪一句属于原文从未提及该维度的『强加比较（NOT GIVEN）』？",
                    "options": [
                        "Road bicycles have lighter frames than mountain bicycles.",
                        "Mountain bicycles have lighter frames than road bicycles.",
                        "Road bicycles cost more to build than mountain bicycles.",
                    ],
                    "correctIndex": 2,
                    "why": "首项与原文显性比较一致（TRUE），次项将轻重方向颠倒（FALSE），唯有第三项强行比较了原文从未提及的制造成本（cost more to build），属于 NOT GIVEN。",
                },
            },
            {
                "slideId": "L3.5_s3",
                "badge": "考场避坑 3/3",
                "headline": "NG 二号与三号杀手：脑补主观意图 & 时间先后硬凑因果",
                "explanation": (
                    "除了强加比较，另外两大未提及陷阱是：①【脑补主观意图/情绪】原文只陈述发明事实，题干却擅自加戏说发明者"
                    "『aimed to beat rivals』或『felt disappointed』；②【时间先后硬凑因果】原文只说 1885 年发明安全车、1888 年发明充气轮胎，"
                    "题干却硬说『两位发明家曾经合作研发』——原文没写因果、合作或动机，必判 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "In 1885, a British engineer built the safety bicycle, and in 1888 a Scottish inventor introduced air-filled tyres.",
                    "highlights": [
                        {"text": "In 1885", "role": "modifier", "label": "时间状语 1（1885 年）"},
                        {"text": "a British engineer", "role": "subject", "label": "主语 1（英国工程师）"},
                        {"text": "built", "role": "verb", "label": "谓语动词 1"},
                        {"text": "and", "role": "signal", "label": "单纯并列时间顺序（未说明两人是否合作！）"},
                        {"text": "in 1888", "role": "modifier", "label": "时间状语 2（1888 年）"},
                        {"text": "a Scottish inventor", "role": "subject", "label": "主语 2（苏格兰发明家）"},
                        {"text": "air-filled tyres", "role": "object", "label": "宾语 2（充气轮胎）"},
                    ],
                    "zhTranslation": "1885 年，一位英国工程师造出了安全自行车；1888 年，一位苏格兰发明家推出了充气轮胎。",
                },
                "quickCheck": {
                    "question": "对照板书例句，下列哪一句属于『脑补原文未提的合作关系』的 NOT GIVEN 陷阱？",
                    "options": [
                        "The Scottish inventor worked with the British engineer in 1888.",
                        "The British engineer built the safety bicycle in 1885.",
                        "The Scottish inventor built the safety bicycle in 1888.",
                    ],
                    "correctIndex": 0,
                    "why": "首项擅自脑补两位发明家在 1888 年合作（原文从未提及，判 NOT GIVEN）；次项与原文 1885 年事实完全一致（TRUE），末项将发明人与发明物张冠李戴（FALSE）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "handlebar",
                "syllables": ["han", "dle", "bar"],
                "morphemeTip": "handle(握柄) + bar(横杆) ➔ 自行车前方用来控制方向的车把",
                "phonetic": "/ˈhændəlbɑː/",
                "pos": "n.",
                "zh": "车把，把手",
            },
            {
                "word": "pedal",
                "syllables": ["ped", "al"],
                "morphemeTip": "ped(脚，同 pedestrian 行人) + al ➔ 用脚踩踏驱动车轮的踏板；v. 踩踏板",
                "phonetic": "/ˈpedəl/",
                "pos": "n.",
                "zh": "踏板；v. 踩踏板",
            },
            {
                "word": "steer",
                "syllables": ["steer"],
                "morphemeTip": "单音节动词，指操控车辆行进方向（常搭配 steer a bicycle / car）",
                "phonetic": "/stɪə/",
                "pos": "v.",
                "zh": "操控方向，驾驶",
            },
            {
                "word": "commute",
                "syllables": ["com", "mute"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节，指每天往返于家与工作场所之间通勤",
                "phonetic": "/kəˈmjuːt/",
                "pos": "v.",
                "zh": "通勤，上下班往返",
            },
            {
                "word": "lever",
                "syllables": ["le", "ver"],
                "morphemeTip": "2 音节名词，主重音在首音节，指车把上手握操作刹车或变速的金属手柄、杠杆",
                "phonetic": "/ˈliːvə/",
                "pos": "n.",
                "zh": "控制杆，杠杆",
            },
            {
                "word": "tandem",
                "syllables": ["tan", "dem"],
                "morphemeTip": "2 音节名词，主重音在首音节，指两人前后纵列共骑的双人自行车",
                "phonetic": "/ˈtændəm/",
                "pos": "n.",
                "zh": "双人自行车",
            },
            {
                "word": "hub",
                "syllables": ["hub"],
                "morphemeTip": "单音节名词，指车轮正中央安装轮轴或电机的轮毂，也引申为交通枢纽",
                "phonetic": "/hʌb/",
                "pos": "n.",
                "zh": "轮毂；中心枢纽",
            },
            {
                "word": "cog",
                "syllables": ["cog"],
                "morphemeTip": "单音节名词，指与自行车链条咬合传动的小齿轮、齿盘",
                "phonetic": "/kɒɡ/",
                "pos": "n.",
                "zh": "齿轮，嵌齿",
            },
        ],
        "microReading": {
            "title": "How the Modern Bicycle Evolved（现代自行车的演变历程）",
            "segments": [
                {"text": "A bicycle", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a human-powered land vehicle", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "built around a strong frame, two wheels, two", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedals,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pedal"},
                {"text": "and a metal chain linked to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cogs.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "cog"},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cycling", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "uses", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "less energy per kilometre", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "than any other human transport,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "millions of people", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "commute"},
                {"text": "by bike every day.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 1817,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a German professor", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "created", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the first wooden two-wheeled machine.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Early riders", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "turned", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "handlebar", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "handlebar"},
                {"text": "to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steer", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "steer"},
                {"text": "the front wheel,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "but", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pushed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their feet", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "against the ground to move forward.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During the 1860s,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "French inventors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "added", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "front-wheel", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedals,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "pedal"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "later metal bikes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "used", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a huge front wheel", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for greater speed.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "A major breakthrough", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "arrived", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in 1885", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "when", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a British engineer", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "built", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the safety bicycle with two equal wheels and a rear chain.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Soon afterwards,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "air-filled tyres, hand-brake", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "levers,", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "lever"},
                {"text": "gears, and a free-spinning rear", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hub", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "hub"},
                {"text": "made", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "everyday cycling", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far safer and more comfortable.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern designs", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "range", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from light racing frames to two-seat", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tandem", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "tandem"},
                {"text": "models", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and folding commuter bikes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In busy towns,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "public rental schemes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also offer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sturdy city bikes", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for short urban trips,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "electric models", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "assist", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "riders", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on steep hills.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "自行车是一种人力陆上交通工具，由坚固的车架、两个车轮、两个踏板以及连接齿轮的金属链条构成。"
                "由于骑行每公里消耗的能量低于任何其他人类交通方式，数百万人每天骑车通勤。"
                "1817 年，一位德国教授制造出第一台木制两轮车。早期骑行者转动车把操控前轮方向，但必须用双脚蹬地前进。"
                "在十九世纪六十年代，法国发明家为前轮装上了踏板，随后的金属自行车则使用巨大的前轮以获取更高速度。"
                "重大突破出现在 1885 年，一位英国工程师造出了配有两个等大车轮与后轮链条的安全自行车。"
                "不久之后，充气轮胎、手刹控制杆、变速齿轮以及可自由空转的后轮毂让日常骑行变得安全而舒适得多。"
                "如今，现代设计涵盖了轻便竞速车架、双人串联车型以及折叠通勤自行车。在繁忙城镇中，公共租车项目还为短途市内出行提供结实的城市自行车，而电动车型则帮助骑行者应对陡坡。"
            ),
            "comprehensionCheck": {
                "question": "根据短文内容，十九世纪六十年代之后出现的金属自行车采用了哪一项设计来追求更高速度？",
                "options": [
                    "It had a wooden two-wheel frame pushed by the rider's feet.",
                    "It paired two equal wheels with a chain on the rear wheel.",
                    "It used a huge metal front wheel to achieve higher speeds.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "短文原文写明 “later metal bikes used a huge front wheel for greater speed.”，"
                    "故第三项完全吻合；首项是 1817 年木制两轮车，次项是 1885 年安全自行车。"
                ),
            },
            "source": SRC_BICYCLE,
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "范围、比较与结构特征同义改写四连配（自行车篇）",
                "pairs": [
                    {
                        "stem": "daily commuting and shopping",
                        "paraphrase": "everyday city travel",
                        "zh": "日常通勤与购物 ➔ 每天的市内出行",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "sit closer to the ground",
                        "paraphrase": "lower the rider's seat height",
                        "zh": "坐得更贴近地面 / 降低骑手座高",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "do not need to get off fully",
                        "paraphrase": "stay partly seated when stopping",
                        "zh": "无需完全下车 ➔ 停车时保持半坐姿",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "far lighter than mountain bikes",
                        "paraphrase": "weigh much less than off-road bikes",
                        "zh": "比山地车轻得多 / 比越野车重量小得多",
                        "ruleType": "比较改写",
                    },
                ],
                "source": SRC_BICYCLE,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "During the 1860s, French inventors attached pedals directly to the front wheel of early bicycles. "
                    "Later designers switched to all-metal frames and enlarged the front wheel dramatically to achieve higher speeds, creating the penny-farthing bicycle. "
                    "Because the seat sat high above the road, however, riding this machine required considerable balance and any sudden fall was dangerous."
                ),
                "evidencePhrase": "enlarged the front wheel dramatically to achieve higher speeds, creating the penny-farthing bicycle",
                "statement": "The penny-farthing bicycle became more popular in Britain than in France.",
                "answer": "NOT GIVEN",
                "step1Hint": "请先定位第二句关于高轮自行车的说明，再检查段落是否比较过它在英国与法国的受欢迎程度。",
                "explanation": (
                    "强加比较级陷阱：段落仅提到法国发明家在前轮加踏板及后来的高轮车设计，从未比较该车型在英国和法国的流行度，判 NOT GIVEN。"
                ),
                "source": SRC_BICYCLE,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "In 1885, a British engineer introduced the safety bicycle, which matched the front and rear wheels in size so the rider sat much closer to the ground. "
                    "Instead of both steering and pedalling with the front wheel, the safety bicycle steered at the front while turning the rear wheel through a metal chain. "
                    "When stopping in traffic, riders could simply place one foot down rather than climbing completely off the frame."
                ),
                "evidencePhrase": "steered at the front while turning the rear wheel through a metal chain",
                "statement": "On the 1885 safety bicycle, the pedals drove the front wheel directly without a chain.",
                "answer": "FALSE",
                "step1Hint": "先定位第二句关于安全自行车转向与传动结构的描述，核对踏板驱动的是哪一个车轮。",
                "explanation": (
                    "共存测试直接打架：原文第二句明确写明 `turning the rear wheel through a metal chain`（靠金属链条驱动后轮），"
                    "与题干 `drove the front wheel directly without a chain` 正面冲突，必判 FALSE。"
                ),
                "source": SRC_BICYCLE,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "In 1888, a Scottish inventor introduced air-filled tyres once again, making safety bicycles much smoother on rough stone streets. "
                    "Soon afterwards, engineers placed a special device inside the rear hub so the back wheel could keep spinning even when the rider stopped pedalling. "
                    "Because riders could no longer brake simply by pushing the pedals backwards, designers added stronger hand levers to stop the bike reliably."
                ),
                "evidencePhrase": "In 1888, a Scottish inventor introduced air-filled tyres once again, making safety bicycles much smoother on rough stone streets.",
                "statement": "The Scottish inventor designed air-filled tyres specifically so that bicycle racers could win European road events.",
                "answer": "NOT GIVEN",
                "step1Hint": "请定位首句关于充气轮胎的叙述，核查段落是否交代过发明者研发该轮胎的主观竞赛动机。",
                "explanation": (
                    "脑补主观意图陷阱：首句仅说明该苏格兰发明家重新推出充气轮胎使安全自行车在石子路上更平顺，全文从未提及他是否为赢得欧洲公路赛而设计轮胎，判 NOT GIVEN。"
                ),
                "source": SRC_BICYCLE,
            },
            {
                "kind": "multi_question_passage",
                "title": "六题连测 TFNG 陷阱靶场：现代自行车的多样车型（Modern Bicycle Designs）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Modern bicycles come in many specialised forms suited to different journeys. "
                            "City bicycles are built for daily shopping and urban commuting. "
                            "Although their sturdy frames make them fairly heavy, they offer a tall seat, bright lights, a bell, and racks for small loads. "
                            "Protective mudguards keep rainwater and dirt off the cyclist's clothes. "
                            "Public bike-share schemes commonly supply city-style models that residents and tourists can rent for a few hours."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Off-road cyclists usually choose mountain bicycles with heavy, strong frames, wide tyres, and a broad range of gears for climbing steep hills and crossing rough grass. "
                            "Road bicycles take the opposite approach: they feature narrow tyres under twenty-five millimetres wide and frames that are much lighter than mountain bicycle frames for efficient long-distance travel. "
                            "Many road cyclists clip special shoes directly onto the pedals. "
                            "According to one international survey, road bicycle racing ranks as the eighth most widely watched sport worldwide."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Other models meet unusual transport needs. "
                            "Folding bicycles fold up neatly so commuters can carry them onto trains or aircraft. "
                            "Tandem bicycles carry two riders seated one behind the other, with the front cyclist controlling the handlebar. "
                            "Electric bicycles place a small motor inside a wheel hub, letting riders choose between pedalling alone, using electric power, or combining both. "
                            "In the United States, national rules set a limit of 750 watts for electric bikes so riders do not need a vehicle licence."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Tourists rent city-style bikes from public bike-share schemes more frequently than local residents do.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": (
                            "【强加比较 NG】A 段末句仅并列提及 `residents and tourists can rent for a few hours`，"
                            "从未比较游客与本地居民的租用频次，判 NOT GIVEN。"
                        ),
                    },
                    {
                        "qId": "q2",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Road bicycles have lighter frames than mountain bicycles to travel long distances efficiently.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": (
                            "【TRUE 同义复述】B 段第一、二句明确说明山地车配有 `heavy, strong frames`，而公路车配有 "
                            "`frames that are much lighter than mountain bicycle frames for efficient long-distance travel`，原文存在显性比较，判 TRUE。"
                        ),
                    },
                    {
                        "qId": "q3",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Folding bicycles are sold in larger numbers than mountain bicycles across Europe.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": (
                            "【强加比较 NG】B 段和 C 段第二句分别介绍了山地车与折叠车的用途，全文从未比较两类车型在欧洲的销量，判 NOT GIVEN。"
                        ),
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "On a tandem bicycle, the rider seated at the back steers the vehicle.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": (
                            "【FALSE 共存冲突】C 段第三句明确指出 `with the front cyclist controlling the handlebar`（由前方骑手控制车把），"
                            "与题干由后座骑手转向正面矛盾，判 FALSE。"
                        ),
                    },
                    {
                        "qId": "q5",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Riders of electric bicycles can combine pedal power with assistance from the hub motor.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": (
                            "【TRUE 同义复述】C 段第四句写明 `letting riders choose between pedalling alone, using electric power, or combining both`，"
                            "与题干完全一致，判 TRUE。"
                        ),
                    },
                    {
                        "qId": "q6",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "United States government officials introduced the 750-watt limit in response to complaints from motorcycle companies.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": (
                            "【脑补因果 NG】C 段末句仅陈述国家规定上限为 750 瓦以便骑手免考车辆驾照，完全未提及摩托车公司投诉，判 NOT GIVEN。"
                        ),
                    },
                ],
                "source": SRC_BICYCLE,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "公路自行车使用更轻的金属车架，这些车架帮助骑行者骑行更长的距离。",
                "grammarHint": "复数主语 + 一般现在时动词 + 比较级名词宾语 + that 引导的定语从句（help sb do sth）。",
                "chunks": [
                    "road bicycles",
                    "use",
                    "lighter metal frames",
                    "that help riders",
                    "travel longer distances",
                ],
                "distractorChunks": [
                    "uses",
                    "heavier wooden wheels",
                ],
                "fullSentence": "Road bicycles use lighter metal frames that help riders travel longer distances.",
                "source": SRC_BICYCLE,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 FALSE 和 NOT GIVEN 区别", "雅思阅读 强加比较级 NOT GIVEN"],
    },
    # =========================================================================
    # L3.6 (Order 26) — 段落主旨题（四）List of Headings：首二句、转折后与段尾收束
    # =========================================================================
    {
        "lessonId": "L3.6",
        "stageId": "stage_3",
        "order": 26,
        "skillTag": "reading",
        "title": "段落主旨题（四）List of Headings：首二句、转折后与段尾收束",
        "subtitle": "三秒识破欲扬先抑靶子与 For instance 局部细节坑，一顶大帽扣准全段灵魂",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱 Unit 5~6 + 完成段落主旨配对专项 4 篇",
        "source": SRC_GREEN_ROOF,
        "slides": [
            {
                "slideId": "L3.6_s1",
                "badge": "核心方法 1/3",
                "headline": "段落骨架一 & 二：首句定调（总-分）vs 转折定乾坤（欲扬先抑）",
                "explanation": (
                    "做段落标题配对（List of Headings）切忌逐词翻译全段，而要先看段落骨架：【骨架一 · 首句定调】"
                    "第一句直接亮出全段中心论点，后面全在解释或举例；【骨架二 · 欲扬先抑】首句先抛出常见误解或普通现象，"
                    "紧接着第二、三句出现 `However / Yet / By contrast`，转折后的句子才是真正的全段主旨！"
                ),
                "visualExample": {
                    "sentence": "Many visitors believe coastal marshes are useless land, yet these wetlands store floodwater and shelter young fish.",
                    "highlights": [
                        {"text": "Many visitors believe coastal marshes are useless land", "role": "modifier", "label": "首句旧误解靶子（切勿误选作标题！）"},
                        {"text": "yet", "role": "signal", "label": "核心转折路标（全段主旨在此定调！）"},
                        {"text": "these wetlands", "role": "subject", "label": "主语（这些湿地）"},
                        {"text": "store", "role": "verb", "label": "谓语动词（蓄存）"},
                        {"text": "floodwater", "role": "object", "label": "宾语（洪水）"},
                    ],
                    "zhTranslation": "许多游客以为海岸沼泽是无用的荒地，但这些湿地能够蓄存洪水并为幼鱼提供庇护。",
                },
                "quickCheck": {
                    "question": "若某段以板书例句开头（先抛出游客误解，再由 yet 转折引出湿地生态价值），下列哪一项属于『照搬首句旧误解靶子』的干扰标题，选标题时必须果断排除？",
                    "options": [
                        "How early visitors viewed muddy coastal marshes",
                        "How coastal marshes improve water quality and wildlife",
                        "How coastal towns drain shallow marshland areas",
                    ],
                    "correctIndex": 0,
                    "why": "首句 `Many visitors believe coastal marshes are useless land` 只是欲扬先抑的旧观点靶子，首项恰恰照搬了该误解，必须排除；次项才是转折词 yet 之后的全段真正主旨，末项原文未提及。",
                },
            },
            {
                "slideId": "L3.6_s2",
                "badge": "核心方法 2/3",
                "headline": "段落骨架三：现象铺垫 + 段尾收束句亮底牌",
                "explanation": (
                    "遇到前两句都在铺陈具体措施或现象、看不出总括方向时，直接跳读段落最后一句。"
                    "学术段落常在段尾用 `Therefore / Consequently / Together, these methods...` 提炼总结，"
                    "把前面零散的具体做法升华为一个抽象主旨概念。"
                ),
                "visualExample": {
                    "sentence": "Together, roof tanks, stone pools, and underground pipes help dry towns store seasonal rain.",
                    "highlights": [
                        {"text": "Together,", "role": "signal", "label": "段尾总括收束信号"},
                        {"text": "roof tanks, stone pools, and underground pipes", "role": "subject", "label": "主语（归纳前文具体设施）"},
                        {"text": "help", "role": "verb", "label": "谓语动词"},
                        {"text": "dry towns", "role": "object", "label": "宾语（干旱城镇）"},
                        {"text": "store seasonal rain", "role": "modifier", "label": "宾补动作（储存季节性雨水）"},
                    ],
                    "zhTranslation": "综合来看，屋顶水箱、石砌蓄水池与地下管道帮助干旱城镇储存季节性雨水。",
                },
                "quickCheck": {
                    "question": "若某段前几句分别介绍屋顶水箱、石池和地下输水管，段尾用板书例句收束，该段最佳标题是？",
                    "options": [
                        "Practical methods for cleaning polluted river water",
                        "Practical methods for storing seasonal rainwater",
                        "Practical methods for supplying clean village water",
                    ],
                    "correctIndex": 1,
                    "why": "段尾 Together 收束句明确指向 `store seasonal rain`，故第二项（储存季节性雨水的实用方法）精准概括全段；首项与末项虽同为水务主题，但偏离『蓄存雨水』核心。",
                },
            },
            {
                "slideId": "L3.6_s3",
                "badge": "考场避坑 3/3",
                "headline": "Heading 头号毒药：局部例子原词篡夺全段王位",
                "explanation": (
                    "List of Headings 最阴险的干扰项，是专挑段落中间 `For example / Such as` 里只提了一句的局部细节，"
                    "把原词原封不动搬进选项里充当诱饵。选标题前必须做『覆盖范围检查』：这个标题能不能罩住全段 70% 以上的句子？"
                    "如果它只对应中间一句例子，无论原词长得多像，都必须果断淘汰！"
                ),
                "visualExample": {
                    "sentence": "River flooding damages rural towns across Asia; for example, heavy autumn rain flooded three rice valleys in 1998.",
                    "highlights": [
                        {"text": "River flooding", "role": "subject", "label": "主语（河流泛滥）"},
                        {"text": "damages", "role": "verb", "label": "谓语动词（破坏）"},
                        {"text": "rural towns across Asia", "role": "object", "label": "宾语（亚洲各地乡村城镇）"},
                        {"text": "for example,", "role": "signal", "label": "局部例证路标（其后内容仅为论据，不是全段标题！）"},
                        {"text": "heavy autumn rain flooded three rice valleys in 1998", "role": "modifier", "label": "局部例子（若单独做成标题即细节陷阱）"},
                    ],
                    "zhTranslation": "河流泛滥破坏了亚洲各地的乡村城镇；例如，1998 年的秋季强降雨淹没了三个稻谷山谷。",
                },
                "quickCheck": {
                    "question": "若某段通篇论述河流泛滥对亚洲乡村道路、农田与民居的破坏，仅用一句提及 1998 年三个稻谷山谷受灾，下列哪一项属于『截取局部例子篡夺全段主旨』的陷阱选项？",
                    "options": [
                        "River flood damage across rural Asian towns",
                        "Seasonal autumn rainfall in Asian river valleys",
                        "Rice harvest losses during the 1998 floods",
                    ],
                    "correctIndex": 2,
                    "why": "第三项仅抓取 `for example` 后 1998 年稻谷受灾这一个局部例子，无法覆盖全段，属于典型的局部例证干扰项；首项才是涵盖全段的主旨标题。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "erosion",
                "syllables": ["e", "ro", "sion"],
                "morphemeTip": "3 音节不可数名词，主重音在第 2 音节，动词 erode 的名词形式，指水土流失或地表侵蚀",
                "phonetic": "/ɪˈrəʊʒən/",
                "pos": "n.",
                "zh": "侵蚀，水土流失",
            },
            {
                "word": "deforestation",
                "syllables": ["de", "for", "es", "ta", "tion"],
                "morphemeTip": "de(去除) + forest(森林) + ation(名词后缀) ➔ 大规模砍伐森林、毁林",
                "phonetic": "/ˌdiːfɒrɪˈsteɪʃən/",
                "pos": "n.",
                "zh": "森林砍伐，毁林",
            },
            {
                "word": "terrace",
                "syllables": ["ter", "race"],
                "morphemeTip": "2 音节名词，主重音在首音节，指在山坡上修筑的阶梯状平整农田（梯田）",
                "phonetic": "/ˈterəs/",
                "pos": "n.",
                "zh": "梯田；阶地平台",
            },
            {
                "word": "contour",
                "syllables": ["con", "tour"],
                "morphemeTip": "2 音节名词，主重音在首音节，指沿山坡等高线横向延伸的轮廓线或种植行",
                "phonetic": "/ˈkɒntʊə/",
                "pos": "n.",
                "zh": "等高线；轮廓",
            },
            {
                "word": "insulation",
                "syllables": ["in", "su", "la", "tion"],
                "morphemeTip": "4 音节不可数名词，主重音在第 3 音节，指建筑屋顶或墙体阻隔冷热传导的保温隔热层",
                "phonetic": "/ˌɪnsjʊˈleɪʃən/",
                "pos": "n.",
                "zh": "隔热保温，绝缘层",
            },
            {
                "word": "drainage",
                "syllables": ["drain", "age"],
                "morphemeTip": "drain(排水) + age(名词后缀) ➔ 引导多余雨水排出的排水系统或排水层",
                "phonetic": "/ˈdreɪnɪdʒ/",
                "pos": "n.",
                "zh": "排水，排水系统",
            },
            {
                "word": "conserve",
                "syllables": ["con", "serve"],
                "morphemeTip": "con(共同/加强) + serve(守护保留) ➔ 保护自然资源与土壤免遭流失浪费",
                "phonetic": "/kənˈsɜːv/",
                "pos": "v.",
                "zh": "保护，节约",
            },
            {
                "word": "municipal",
                "syllables": ["mu", "nic", "i", "pal"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节，指市政府管辖的、市政公共的（常修饰 buildings / services）",
                "phonetic": "/mjuːˈnɪsɪpəl/",
                "pos": "adj.",
                "zh": "市政的，市属的",
            },
        ],
        "microReading": {
            "title": "Causes and Control of Soil Erosion（水土流失的成因与防治）",
            "segments": [
                {"text": "Soil", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "erosion", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "erosion"},
                {"text": "occurs", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "when", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strong wind or flowing water", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "removes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the rich top layer of earth.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "food crops", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "depend on", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "healthy surface soil,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "severe soil loss", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "creates", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a serious problem", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for rural farmers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For example,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavy dust storms", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "damaged", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vast areas of Midwestern American farmland", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during the 1930s.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Erosion", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "erosion"},
                {"text": "can also carve", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deep underground holes", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that weaken nearby buildings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paved cities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "usually suffer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fewer sudden collapses.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Deforestation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "deforestation"},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "one major cause", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "of rapid land loss,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "since", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fallen leaves and deep tree roots", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "naturally hold", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the ground", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "against rain and wind.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local communities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "conserve"},
                {"text": "fragile soils", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in several practical ways.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Thick rows of bushes", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "planted beside open crop fields", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "slow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strong winds", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "trap", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "loose soil washed by rain.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "On steep hills,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "farmers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cut", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "level", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "terraces", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "terrace"},
                {"text": "or", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plant", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crops", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "along horizontal", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contour", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "contour"},
                {"text": "lines across each slope.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Along sandy beaches,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wooden barriers and stone coastal walls", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "soft cliffs", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from rough ocean waves.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Together,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "healthy plant cover", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "careful land planning", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "keep", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "valuable farmland", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "productive for future generations.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "当强风或流水带走肥沃的表层土壤时，就会发生水土流失。由于粮食作物依赖健康的表层土壤，严重的土壤流失对乡村农民构成重大难题。"
                "例如，二十世纪三十年代猛烈的沙尘暴破坏了美国中西部大片农田。侵蚀还会冲刷出地下深坑并削弱附近建筑，不过铺设硬质路面的城市通常较少发生突发坍塌。"
                "毁林是造成土地快速流失的主要原因之一，因为落叶和深层树根能天然固定地面以抵御风雨。不过，当地社区可以通过多种实用方式保护脆弱的土壤。"
                "种在开阔农田旁的茂密灌木带既能减缓强风，又能截留雨水冲刷下来的松散泥土。在陡峭的山坡上，农民开凿平整的梯田，或沿横贯坡面的水平等高线种植作物。"
                "在沙滩沿岸，木质护栏与石砌海堤则保护松软的悬崖免受汹涌海浪的冲击。综合来看，健康的植被覆盖与审慎的土地规划共同保障了珍贵农田对后代的可持续产出。"
            ),
            "comprehensionCheck": {
                "question": "根据短文前半段（However 之前），除了影响农作物生长之外，水土流失还会带来什么具体后果？",
                "options": [
                    "Thick rows of bushes beside fields slow winds and trap loose soil.",
                    "Deep underground holes carved by erosion can weaken nearby buildings.",
                    "Level terraces and horizontal contour rows protect steep hill slopes.",
                ],
                "correctIndex": 1,
                "explanation": (
                    "短文前半段原文写明 “Erosion can also carve deep underground holes that weaken nearby buildings, "
                    "although paved cities usually suffer fewer sudden collapses.”，故第二项正确；首项与末项均为后半段（However 之后）介绍的护土措施。"
                ),
            },
            "source": SRC_SOIL_EROSION,
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": SVO_PROMPT,
                "tokens": [
                    "Deep",
                    "tree",
                    "roots",
                    "hold",
                    "surface",
                    "soil",
                    "against",
                    "heavy",
                    "rain.",
                ],
                "targetIndices": [2, 3, 5],
                "explanation": "抓取主题句主干是解 Headings 的第一步：主语核心名词 roots（根系）+ 谓语动词 hold（固住）+ 宾语核心名词 soil（土壤）。",
                "source": SRC_SOIL_EROSION,
            },
            {
                "kind": "paraphrase_reflex",
                "title": "段落标题概括词 vs 原文具象细节四连配（绿顶与护土篇）",
                "pairs": [
                    {
                        "stem": "rows of bushes beside fields",
                        "paraphrase": "natural wind protection",
                        "zh": "田边灌木带 ➔ 天然防风屏障",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "clearing forest trees",
                        "paraphrase": "widespread deforestation",
                        "zh": "砍伐林木 / 大面积毁林",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "soak up rain and cool the air",
                        "paraphrase": "environmental benefits",
                        "zh": "吸水并降低气温 ➔ 环境生态效益",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "thin versus thick soil layers",
                        "paraphrase": "two main roof categories",
                        "zh": "浅层与厚层土壤 ➔ 两大屋顶分类",
                        "ruleType": "上下义归纳",
                    },
                ],
                "source": SRC_GREEN_ROOF,
            },
            {
                "kind": "multi_question_passage",
                "title": "四题段落主旨与细节精练：水土流失的后果与防护（Preventing Soil Loss）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Soil erosion happens when moving water or strong wind washes or blows away the top layer of earth. "
                            "Without rich surface soil, food crops grow poorly and harvests fall sharply. "
                            "In the 1930s, for instance, severe wind erosion turned vast farms in the Midwestern United States into dry dust fields. "
                            "Erosion can also wash out large underground holes that weaken building foundations, although paved urban areas usually experience fewer collapses than exposed rural slopes."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Many farm owners once blamed heavy rainfall alone for sudden land loss on steep slopes. "
                            "However, environmental scientists stress that deforestation is a primary cause behind rapid erosion. "
                            "Natural forest floors covered in fallen leaves reduce the force of heavy rain, while spreading tree roots hold loose soil firmly in place. "
                            "Once hills are cleared of trees, bare earth washes down slopes quickly during every storm."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Farmers can plant thick rows of bushes beside crop fields to slow wind speed and trap moving earth. "
                            "On steep hills, workers cut flat terraces into the land or plant rows across the slope along contour lines rather than straight up and down. "
                            "Along exposed coasts, wooden barriers and stone walls protect soft cliffs from ocean waves. "
                            "Consequently, combining living plants with careful landscape design remains the most reliable way to conserve soil."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "mcq",
                        "qTypeLabel": "段落主旨选择（Paragraph B）",
                        "prompt": "Choose the most suitable heading for Paragraph B:",
                        "options": [
                            "Rapid soil erosion caused by removing forest cover",
                            "Crop and building damage caused by wind and water",
                            "Farming and coastal methods for keeping soil safe",
                            "Severe dust storms across Midwestern American farms",
                        ],
                        "correctIndex": 0,
                        "explanation": (
                            "Paragraph B 为『欲扬先抑』结构：首句抛出旧看法后由转折词 However 引出主旨 `deforestation is a primary cause behind rapid erosion`，"
                            "故 A 项准确对应；B 项是 A 段主旨，C 项是 C 段主旨，D 项是 A 段局部例子。"
                        ),
                    },
                    {
                        "qId": "q2",
                        "qType": "mcq",
                        "qTypeLabel": "段落主旨选择（Paragraph C）",
                        "prompt": "Choose the most suitable heading for Paragraph C:",
                        "options": [
                            "How fallen leaves reduce heavy rain on wooded hills",
                            "How paved urban ground lowers sudden ground collapses",
                            "How underground holes weaken nearby rural buildings",
                            "How planting methods and coastal barriers conserve soil",
                        ],
                        "correctIndex": 3,
                        "explanation": (
                            "Paragraph C 先列举灌木带、梯田、等高种植与海岸护栏，段尾由 `Consequently, combining living plants with careful landscape design remains the most reliable way to conserve soil` 收束，"
                            "故 D 项准确对应；A 项出自 B 段细节，B、C 项出自 A 段细节。"
                        ),
                    },
                    {
                        "qId": "q3",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Farmers using contour planting put their crop rows straight up and down a slope.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": (
                            "C 段第二句明确写明 `plant rows across the slope along contour lines rather than straight up and down`，"
                            "与题干 straight up and down 正面相反，判 FALSE。"
                        ),
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "The passage concludes that stone walls alone are the most reliable way to conserve soil.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": (
                            "C 段末句明确写明 `Consequently, combining living plants with careful landscape design remains the most reliable way to conserve soil`（结合植物与景观设计），"
                            "与题干 `stone walls alone`（仅靠石墙）正面冲突，判 FALSE。"
                        ),
                    },
                ],
                "source": SRC_SOIL_EROSION,
            },
            {
                "kind": "matching_headings",
                "title": "List of Headings 三段主旨配对实战：城市绿色屋顶（Green Roofs）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Engineers divide green roofs into two separate types based on soil depth and regular care. "
                            "Intensive green roofs have deep soil layers of at least 12.8 centimetres; they support diverse bushes and gardens, "
                            "but their extra weight demands strong building support and frequent maintenance. "
                            "Extensive green roofs are much shallower, measuring between 2 and 12.7 centimetres in depth. "
                            "Consequently, extensive systems are lighter and require far less routine care."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Cities and building owners install green roofs for a wide range of environmental and human benefits. "
                            "Plant layers absorb heavy rain, offer natural insulation for indoor rooms, and create welcome habitats for urban wildlife. "
                            "Green plants high above busy streets can also reduce daily stress for residents and cool surrounding air against the urban heat island effect. "
                            "Because living roofs fit both old and new structures, they work well on small garages as well as large commercial and municipal buildings."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "People sometimes confuse potted rooftop gardens with true green roofs, yet specialists clearly separate the two. "
                            "A living roof is a roof partly or completely covered with growing plants built into the building itself. "
                            "A genuine green roof operates as a connected system made up of a protective roof barrier, a drainage layer, soil, living plants, and a watering network. "
                            "Some designers even add shallow rooftop ponds to clean used household water naturally."
                        ),
                    },
                ],
                "items": [
                    "Paragraph A",
                    "Paragraph B",
                    "Paragraph C",
                ],
                "options": [
                    "Environmental and human benefits of living roofs",
                    "Using shallow rooftop ponds to clean household water",
                    "The structural layers that form a true green roof",
                    "Comparing thick and shallow green roof designs",
                    "Why potted balcony gardens differ from city parks",
                ],
                "answer": [3, 0, 2],
                "explanation": (
                    "Paragraph A 首句即说明绿色屋顶按土壤厚度与养护分为两类（intensive 深层型 vs extensive 浅层型），段尾收束对比重量与养护，配第 4 项（索引 3）；"
                    "Paragraph B 首句总起 `wide range of environmental and human benefits`，配第 1 项（索引 0）；"
                    "Paragraph C 先抛出盆栽误解再以转折词 yet 引出真正绿色屋顶的多层系统结构，配第 3 项（索引 2）。"
                    "第 2、5 项分别为抽取 C 段局部细节（rooftop ponds / potted gardens）设置的干扰项。"
                ),
                "source": SRC_GREEN_ROOF,
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Builders classify green roofs into intensive, deep-soil designs and extensive, shallow-soil designs. "
                    "Intensive roofs require soil at least 12.8 centimetres deep and can support a rich variety of plants, though they add extra weight and require frequent care. "
                    "By contrast, extensive roofs use shallower soil layers ranging from 2 to 12.7 centimetres, making them lighter and requiring far less regular maintenance than intensive roofs across broad commercial buildings."
                ),
                "evidencePhrase": "making them lighter and requiring far less regular maintenance than intensive roofs",
                "statement": "Extensive green roofs are lighter and require less routine maintenance than intensive green roofs.",
                "answer": "TRUE",
                "step1Hint": "请定位段落末句关于浅层绿色屋顶的对比描述，核对其重量与日常维护需求。",
                "explanation": (
                    "原文末句明确写明浅层粗放型屋顶（extensive roofs）`making them lighter and requiring far less regular maintenance than intensive roofs`（比深层密集型屋顶更轻且所需常规维护少得多），"
                    "其中 regular maintenance 与 routine maintenance 完全等价，事实直接对应，判 TRUE。"
                ),
                "source": SRC_GREEN_ROOF,
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "绿色屋顶不仅能吸收雨水，还能帮助降低城市空气温度。",
                "grammarHint": "主语 green roofs + not only absorb rainwater + but also help lower urban air temperatures。",
                "chunks": [
                    "green roofs",
                    "not only absorb rainwater",
                    "but also help lower",
                    "urban air temperatures",
                ],
                "distractorChunks": [
                    "only absorbs rainwater",
                    "along steep hillsides",
                ],
                "fullSentence": "Green roofs not only absorb rainwater but also help lower urban air temperatures.",
                "source": SRC_GREEN_ROOF,
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 List of Headings 技巧", "段落主旨题 欲扬先抑 局部细节干扰"],
    },
]


def run_preflight() -> int:
    """Comprehensive deterministic pre-flight validator for STAGE_3_PART1_LESSONS."""
    root = Path(__file__).resolve().parents[3]
    sys.path.insert(0, str(root / "scripts" / "resources" / "quality"))
    sys.path.insert(0, str(root / "scripts"))

    from objective_metrics import (
        eval_text_cefr,
        ipa_primary_stress_index,
        load_cefr_map,
        load_cmudict,
        uk_to_us_candidates,
    )
    from qlib import QUALITY_DIR, count_en_words, load_json
    from lint_content import PROPER_NOUN_PREFIXES, contains_word_ci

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

    expected_drills = {
        "L3.1": ["paraphrase_reflex", "paraphrase_reflex", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder", "multi_question_passage"],
        "L3.2": ["svo_spotter", "svo_spotter", "paraphrase_reflex", "tfng_guided", "dual_mode_sentence_builder", "multi_question_passage"],
        "L3.3": ["paraphrase_reflex", "svo_spotter", "gap_completion", "gap_completion", "tfng_guided", "dual_mode_sentence_builder"],
        "L3.4": ["paraphrase_reflex", "tfng_guided", "tfng_guided", "tfng_guided", "dual_mode_sentence_builder", "multi_question_passage"],
        "L3.5": ["paraphrase_reflex", "tfng_guided", "tfng_guided", "tfng_guided", "multi_question_passage", "dual_mode_sentence_builder"],
        "L3.6": ["svo_spotter", "paraphrase_reflex", "multi_question_passage", "matching_headings", "tfng_guided", "dual_mode_sentence_builder"],
    }

    linking_verbs = {
        "is", "are", "was", "were", "be", "been", "become", "becomes", "became",
        "remain", "remains", "remained", "stay", "stays", "stayed", "seem", "seems",
        "seemed", "appear", "appears", "appeared", "feel", "feels", "felt", "grows", "grow", "grew",
    }

    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")
    hint_re = re.compile(r"\(\s*Hint\s*:|（\s*Hint\s*[：:]|找[^，。；\n\"']{0,12}原词", re.I)
    tfng_leak_re = re.compile(
        r"\b(TRUE|FALSE|NOT\s+GIVEN)\b|选\s*(TRUE|FALSE|NG)|还算不算没提|终极绝对词检验|终极强加比较检验",
        re.I,
    )
    label_spoiler_re = re.compile(r"同义复述|未提及|冲突|强加比较|脑补因果|直接事实")
    # Load L-BANNED / L-STAGE patterns dynamically from scripts/lint_content.py (zero banned literals here!)
    lint_src = (root / "scripts" / "lint_content.py").read_text(encoding="utf-8")
    m_ban = re.search(r"banned_re\s*=\s*re\.compile\(\s*r\"([^\"]+)\"", lint_src)
    banned_re = re.compile(m_ban.group(1)) if m_ban else None
    m_leg = re.search(r"legacy_re\s*=\s*re\.compile\(\s*r\"([^\"]+)\"", lint_src)
    legacy_re = re.compile(m_leg.group(1)) if m_leg else None

    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []
    mr_wcs: Dict[str, int] = {}
    passage_wcs: Dict[str, int] = {}
    cefr_max = 0.0
    cefr_worst = ""
    tfng_all: Counter = Counter()
    tfng_guided_cnt: Counter = Counter()
    mcq_by_cat: Dict[str, List[Dict[str, Any]]] = {"quickCheck": [], "comprehensionCheck": [], "reading_mcq": []}

    def check_source(tag: str, obj: Dict[str, Any]) -> None:
        src = obj.get("source")
        if isinstance(src, str):
            src = obj.get("contentSource")
        if not isinstance(src, dict):
            errors.append(f"[SRC] {tag}: missing structured source/contentSource")
            return
        origin = str(src.get("origin") or "").strip()
        lic = str(src.get("license") or "").strip()
        if not origin:
            errors.append(f"[SRC] {tag}: empty origin")
        if lic not in allowed_licenses:
            errors.append(f"[SRC] {tag}: license {lic!r} not in whitelist")
        if origin != "self_generated":
            if not (src.get("url") and src.get("id")):
                errors.append(f"[SRC] {tag}: external origin {origin!r} missing url/id")
            if not src.get("attribution"):
                errors.append(f"[SRC] {tag}: missing attribution")

    def add_harper(hid: str, txt: str) -> None:
        s = (txt or "").strip()
        if not s or "[0]" in s or "___" in s:
            return
        if re.search(r"[\u4e00-\u9fff]", s):
            return
        if len(s.split()) < 3:
            return
        harper_records.append({"id": hid, "text": s})

    def record_cefr(tag: str, res: Dict[str, Any]) -> None:
        nonlocal cefr_max, cefr_worst
        r = res["unglossedOorRatio"]
        if r > cefr_max:
            cefr_max = r
            cefr_worst = f"{tag} ({r*100:.1f}%, {res['uniqueUnglossed']})"
        if r > 0.05:
            errors.append(f"[CEFR] {tag}: {r*100:.1f}% > 5% ({res['uniqueUnglossed']})")

    def norm_sent(raw: str) -> str:
        return " ".join(raw.strip().rstrip(".?!").split()).lower()

    up_path = root / "scripts" / "resources" / "fetch" / "cache" / "upstream" / "upstream_refs.json"
    up_pairs = set()
    up_ew: List[str] = []
    if up_path.exists():
        up_refs = json.loads(up_path.read_text(encoding="utf-8"))
        up_pairs = {tuple(p) for p in up_refs.get("my_ielts_pairs", [])}
        up_ew = up_refs.get("earthworm_sentences", [])

    def norm_up(s: str) -> str:
        s = re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))
        return re.sub(r"\s+", " ", s).strip()

    def tok_jacc(a: str, b: str) -> float:
        sa, sb = set(a.split()), set(b.split())
        return (len(sa & sb) / len(sa | sb)) if sa and sb else 0.0

    self_lines = Path(__file__).read_text(encoding="utf-8").splitlines()
    for lno, line in enumerate(self_lines, 1):
        if banned_re and banned_re.search(line):
            errors.append(f"[L-BANNED] line {lno}: {line.strip()[:80]}")
        if legacy_re and legacy_re.search(line):
            errors.append(f"[L-STAGE] line {lno}: {line.strip()[:80]}")
        if "\u5251\u6865" in line:
            errors.append(f"[L-CAMBRIDGE] line {lno}: {line.strip()[:80]}")

    for idx_l, l in enumerate(STAGE_3_PART1_LESSONS):
        lid = l["lessonId"]
        expected_order = 21 + idx_l
        if l["order"] != expected_order:
            errors.append(f"[META] {lid}: order={l['order']} != {expected_order}")
        check_source(lid, l)

        actual_kinds = [d["kind"] for d in l["scaffoldedDrills"]]
        if actual_kinds != expected_drills[lid]:
            errors.append(f"[DRILLS] {lid}: {actual_kinds} != {expected_drills[lid]}")

        glossed = {v["word"].strip().lower() for v in l["vocabWords"]}
        if len(l["vocabWords"]) < 6:
            errors.append(f"[VOCAB] {lid}: fewer than 6 vocabWords")
        for v in l["vocabWords"]:
            w = v["word"].strip()
            wl_w = w.lower()
            joined_syl = "".join(v["syllables"]).lower()
            clean_w = wl_w.replace("-", "").replace("'", "")
            if joined_syl != clean_w:
                errors.append(f"[SYL-JOIN] {lid} {w}: {v['syllables']} != {clean_w}")
            variants = []
            for c in uk_to_us_candidates(wl_w):
                if c in cmu:
                    variants.extend(cmu[c])
            if variants:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL-CMU] {lid} {w}: {len(v['syllables'])} vs cmu {sorted({x[0] for x in variants})}")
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

        for s in l["slides"]:
            ve = s["visualExample"]["sentence"]
            add_harper(f"{lid}/{s['slideId']}/ve", ve)
            qc = s["quickCheck"]
            mcq_by_cat["quickCheck"].append({
                "id": f"{lid}/{s['slideId']}",
                "prompt": qc["question"],
                "options": qc["options"],
                "correctIndex": qc["correctIndex"],
            })
            for oi, opt in enumerate(qc["options"]):
                add_harper(f"{lid}/{s['slideId']}/opt{oi}", opt)

        mr = l["microReading"]
        check_source(f"{lid}/microReading", mr)
        segs = mr["segments"]
        mr_text = " ".join(seg["text"] for seg in segs)
        wc_mr = count_en_words(mr_text)
        mr_wcs[lid] = wc_mr
        if not (165 <= wc_mr <= 190):
            errors.append(f"[WC-MR] {lid}: microReading WC={wc_mr} outside [165, 190]")
        roles_present = {seg["grammarRole"] for seg in segs}
        if not {"subject", "verb", "modifier"}.issubset(roles_present):
            errors.append(f"[MR-ROLE] {lid}: missing core grammarRole in {roles_present}")
        if sum(1 for seg in segs if seg.get("isTargetVocab")) < 3:
            errors.append(f"[MR-VOCAB] {lid}: <3 target vocab segments")
        for seg in segs:
            if seg.get("vocabWord"):
                glossed.add(seg["vocabWord"].strip().lower())
        for si in range(len(segs) - 1):
            cur, nxt = segs[si], segs[si + 1]
            cur_last = re.findall(r"[a-z]+", cur["text"].lower())
            if cur["grammarRole"] == "verb" and cur_last and cur_last[-1] in linking_verbs and nxt["grammarRole"] == "object":
                errors.append(f"[MR-LINK-OBJ] {lid}: linking verb {cur['text']!r} followed by object {nxt['text']!r}")
        record_cefr(f"{lid}/microReading", eval_text_cefr(mr_text, "B2", cefr, glossed))
        add_harper(f"{lid}/microReading", mr_text)

        cc = mr["comprehensionCheck"]
        mcq_by_cat["comprehensionCheck"].append({
            "id": f"{lid}/microReading",
            "prompt": cc["question"],
            "options": cc["options"],
            "correctIndex": cc["correctIndex"],
        })
        for oi, opt in enumerate(cc["options"]):
            add_harper(f"{lid}/mr_cc/opt{oi}", opt)
        quoted = re.findall(r'“([^”]{10,})”|"([^"]{10,})"', cc["explanation"])
        flat_quotes = [q[0] or q[1] for q in quoted]
        if not flat_quotes or not any(q in mr_text for q in flat_quotes):
            errors.append(f"[MR-QUOTE] {lid}: comprehensionCheck.explanation lacks 100% verbatim quote from microReading")

        for d_idx, d in enumerate(l["scaffoldedDrills"]):
            k = d["kind"]
            dtag = f"{lid}#d{d_idx}:{k}"
            check_source(dtag, d)

            if k == "svo_spotter":
                if d.get("prompt") != SVO_PROMPT:
                    errors.append(f"[SVO-PROMPT] {dtag}: prompt mismatch")
                if len(d.get("targetIndices", [])) != 3:
                    errors.append(f"[SVO-IDX] {dtag}: expected 3 targetIndices, got {d.get('targetIndices')}")
                for ti in d.get("targetIndices", []):
                    if not (0 <= ti < len(d["tokens"])):
                        errors.append(f"[SVO-RANGE] {dtag}: index {ti} out of range")
                add_harper(dtag, " ".join(d["tokens"]))

            elif k == "paraphrase_reflex":
                pairs = d["pairs"]
                if len(pairs) != 4:
                    errors.append(f"[PARA] {dtag}: must have 4 pairs")
                if len({p["stem"].strip().lower() for p in pairs}) != 4 or len({p["paraphrase"].strip().lower() for p in pairs}) != 4:
                    errors.append(f"[PARA] {dtag}: duplicate stems or paraphrases")
                for p in pairs:
                    a, b = norm_up(p["stem"]), norm_up(p["paraphrase"])
                    if a and b and (min(a, b), max(a, b)) in up_pairs:
                        errors.append(f"[L-UPSTREAM] {dtag}: pair collides with my-ielts: {a!r} <-> {b!r}")

            elif k == "tfng_guided":
                ans = d["answer"]
                if ans not in {"TRUE", "FALSE", "NOT GIVEN"}:
                    errors.append(f"[TFNG] {dtag}: invalid answer {ans!r}")
                tfng_all[ans] += 1
                tfng_guided_cnt[ans] += 1
                snip = d["passageSnippet"]
                ev = d["evidencePhrase"].strip()
                if ev.lower() not in snip.lower():
                    errors.append(f"[TFNG-EV] {dtag}: evidencePhrase not verbatim in passageSnippet")
                hint = d["step1Hint"]
                if tfng_leak_re.search(hint):
                    errors.append(f"[L-LEAK] {dtag}: step1Hint direction leak")
                ev_words = re.findall(r"[A-Za-z]{3,}", ev)
                for j in range(len(ev_words) - 1):
                    bg = f"{ev_words[j]} {ev_words[j + 1]}"
                    if bg.lower() in hint.lower():
                        errors.append(f"[L-LEAK] {dtag}: step1Hint quotes evidencePhrase bigram {bg!r}")
                        break
                record_cefr(dtag, eval_text_cefr(snip, "B2", cefr, glossed))
                add_harper(f"{dtag}/snip", snip)
                add_harper(f"{dtag}/stmt", d["statement"])
                if hint_re.search(d["statement"]):
                    errors.append(f"[L-HINT] {dtag}: statement contains hint")

            elif k == "gap_completion":
                if d.get("source") != "reading":
                    errors.append(f"[GAP-SRC] {dtag}: source must be 'reading'")
                if not isinstance(d.get("contentSource"), dict):
                    errors.append(f"[GAP-CSRC] {dtag}: missing contentSource dict")
                if d.get("wordLimit") != "ONE WORD ONLY":
                    errors.append(f"[GAP-LIM] {dtag}: wordLimit must be ONE WORD ONLY")
                pas = d["passage"]
                wc_p = count_en_words(pas)
                passage_wcs[dtag] = wc_p
                if not (150 <= wc_p <= 250):
                    errors.append(f"[WC-PASS] {dtag}: WC={wc_p} outside [150, 250]")
                record_cefr(dtag, eval_text_cefr(pas, "B2", cefr, glossed))
                add_harper(f"{dtag}/passage", pas)
                tmpl = d["template"]
                if hint_re.search(tmpl):
                    errors.append(f"[L-HINT] {dtag}: template contains hint")
                filled = tmpl
                for bi, acc in enumerate(d["answers"]):
                    if f"[{bi}]" not in tmpl:
                        errors.append(f"[GAP-SLOT] {dtag}: missing [{bi}] in template")
                    for aw in acc:
                        if len(aw.strip().split()) != 1:
                            errors.append(f"[L-ANS] {dtag} gap{bi}: answer {aw!r} > 1 word")
                        if aw.strip() not in pas:
                            errors.append(f"[L-ANS] {dtag} gap{bi}: answer {aw!r} not verbatim in passage")
                        if len(aw.strip()) >= 4 and contains_word_ci(tmpl, aw):
                            errors.append(f"[L-LEAK] {dtag} gap{bi}: answer {aw!r} leaked in template")
                    filled = filled.replace(f"[{bi}]", acc[0])
                add_harper(f"{dtag}/filled_tmpl", filled)

            elif k == "dual_mode_sentence_builder":
                chunks = d["chunks"]
                dchunks = d["distractorChunks"]
                fs = d["fullSentence"]
                if len(chunks) < 4:
                    errors.append(f"[SB-LEN] {dtag}: <4 chunks")
                if norm_sent(" ".join(chunks)) != norm_sent(fs):
                    errors.append(f"[SB-MATCH] {dtag}: chunks != fullSentence")
                for ctype, clist in (("chunk", chunks), ("distractor", dchunks)):
                    for ci, ct in enumerate(clist):
                        s = ct.strip()
                        if not s:
                            continue
                        first_tok = re.split(r"[\s/]+", s)[0].strip("“”\"'()[]")
                        first_clean = first_tok.rstrip(",.;:!?")
                        if s[0].isupper() and first_tok not in PROPER_NOUN_PREFIXES and first_clean not in PROPER_NOUN_PREFIXES:
                            errors.append(f"[L-CHUNK] {dtag} {ctype}[{ci}]: capitalized {first_tok!r}")
                        if s[-1] in {".", "?", "!"}:
                            errors.append(f"[L-CHUNK] {dtag} {ctype}[{ci}]: trailing punct {s[-1]!r}")
                add_harper(dtag, fs)
                if up_ew:
                    ns = norm_up(fs)
                    best = max((tok_jacc(ns, u) for u in up_ew), default=0.0)
                    if best >= 0.70:
                        errors.append(f"[L-UPSTREAM] {dtag}: earthworm similarity {best:.2f} >= 0.70")

            elif k == "multi_question_passage":
                pas = " ".join(p["text"] for p in d["paragraphs"])
                wc_p = count_en_words(pas)
                passage_wcs[dtag] = wc_p
                if not (150 <= wc_p <= 250):
                    errors.append(f"[WC-PASS] {dtag}: WC={wc_p} outside [150, 250]")
                record_cefr(dtag, eval_text_cefr(pas, "B2", cefr, glossed))
                for pi, p in enumerate(d["paragraphs"]):
                    add_harper(f"{dtag}/p{pi}", p["text"])
                for q in d["questions"]:
                    qid = q["qId"]
                    add_harper(f"{dtag}/{qid}/prompt", q["prompt"])
                    if hint_re.search(q["prompt"]):
                        errors.append(f"[L-HINT] {dtag}/{qid}: prompt contains hint")
                    if label_spoiler_re.search(q.get("qTypeLabel", "")):
                        errors.append(f"[SPOILER-LABEL] {dtag}/{qid}: qTypeLabel={q.get('qTypeLabel')!r}")
                    opts = q["options"]
                    ci = q["correctIndex"]
                    if q.get("qType") == "tfng" or opts == ["TRUE", "FALSE", "NOT GIVEN"]:
                        tfng_all[opts[ci]] += 1
                    else:
                        if len(opts) != 4:
                            errors.append(f"[MCQ-4OPT] {dtag}/{qid}: expected 4 options, got {len(opts)}")
                        mcq_by_cat["reading_mcq"].append({
                            "id": f"{dtag}/{qid}",
                            "prompt": q["prompt"],
                            "options": opts,
                            "correctIndex": ci,
                        })
                        for oi, opt in enumerate(opts):
                            add_harper(f"{dtag}/{qid}/opt{oi}", opt)

            elif k == "matching_headings":
                pas = " ".join(p["text"] for p in d["paragraphs"])
                wc_p = count_en_words(pas)
                passage_wcs[dtag] = wc_p
                if not (150 <= wc_p <= 250):
                    errors.append(f"[WC-PASS] {dtag}: WC={wc_p} outside [150, 250]")
                record_cefr(dtag, eval_text_cefr(pas, "B2", cefr, glossed))
                if len(d["paragraphs"]) != 3 or len(d["items"]) != 3 or len(d["options"]) != 5:
                    errors.append(f"[MH] {dtag}: expected 3 paragraphs/items and 5 options")
                for pi, p in enumerate(d["paragraphs"]):
                    add_harper(f"{dtag}/p{pi}", p["text"])
                for oi, opt in enumerate(d["options"]):
                    if paren_re.search(opt):
                        errors.append(f"[L-PAREN] {dtag}/opt{oi}: {opt!r}")
                    add_harper(f"{dtag}/opt{oi}", opt)

    pos_summary: Dict[str, Dict[int, int]] = {}
    len_summary: Dict[str, str] = {}
    for cat, items in mcq_by_cat.items():
        if not items:
            continue
        n_opts = len(items[0]["options"])
        pos_cnt = Counter(it["correctIndex"] for it in items)
        pos_summary[cat] = {i: pos_cnt[i] for i in range(n_opts)}
        strict_longest = 0
        for it in items:
            opts = it["options"]
            ci = it["correctIndex"]
            if hint_re.search(it["prompt"]):
                errors.append(f"[L-HINT] {it['id']}: prompt hint")
            for oi, opt in enumerate(opts):
                if paren_re.search(opt):
                    errors.append(f"[L-PAREN] {it['id']}#opt{oi}: {opt!r}")
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if cl > max(dl):
                strict_longest += 1
            med = statistics.median(dl)
            ratio = cl / med if med > 0 else 999.0
            if ratio > 1.30 + 1e-9:
                errors.append(f"[L-LEN2] {it['id']}: len(correct)={cl} / median={med:.1f} = {ratio:.2f} > 1.30")
        longest_ratio = strict_longest / max(len(items), 1)
        thr = 0.35 if n_opts == 4 else 0.43
        len_summary[cat] = f"{strict_longest}/{len(items)} ({longest_ratio:.1%}, thr<={thr:.0%})"
        if longest_ratio > thr:
            errors.append(f"[L-LEN] {cat}: uniquely longest {strict_longest}/{len(items)} ({longest_ratio:.1%}) > {thr:.0%}")
        for pos in range(n_opts):
            pct = pos_cnt[pos] / max(len(items), 1)
            if pct < 0.15 or pct > 0.40:
                errors.append(f"[L-POS] {cat} pos {pos}: {pos_cnt[pos]}/{len(items)} ({pct:.1%}) outside [15%, 40%]")

    tf_tot = sum(tfng_all.values())
    for lbl in ("TRUE", "FALSE", "NOT GIVEN"):
        pct = tfng_all[lbl] / max(tf_tot, 1)
        if pct < 0.25 or pct > 0.42:
            errors.append(f"[L-TFNG] ALL {lbl}: {tfng_all[lbl]}/{tf_tot} ({pct:.1%}) outside [25%, 42%]")

    proc = subprocess.run(
        ["/Users/xudehui/.local/node/bin/node", str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(
            f"[HARPER] {iss['id']}: {iss['kind']} -> {iss['message']} "
            f"(problem={iss.get('problemText')!r}, sugg={iss.get('suggestions')})"
        )

    print("=" * 80)
    print(f"Stage 3 Part 1 Preflight: lessons={len(STAGE_3_PART1_LESSONS)}, drills={sum(len(l['scaffoldedDrills']) for l in STAGE_3_PART1_LESSONS)}")
    print(f"  microReading WC (165-190): {mr_wcs}")
    print(f"  readingPassage WC (150-250): {passage_wcs}")
    print(f"  CEFR B2 worst unglossed OOR: {cefr_worst}")
    print(f"  TFNG total ({tf_tot}): {dict(tfng_all)} | tfng_guided ({sum(tfng_guided_cnt.values())}): {dict(tfng_guided_cnt)}")
    print(f"  MCQ correctIndex dist: {pos_summary}")
    print(f"  MCQ L-LEN uniquely longest: {len_summary}")
    print(f"  Harper British: checked={hres['checkedCount']}, totalIssues={hres['totalIssues']}")
    print("=" * 80)
    if errors:
        print(f"ERRORS ({len(errors)}):")
        for e in errors:
            print("  -", e)
        return 1
    print("ALL PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())
