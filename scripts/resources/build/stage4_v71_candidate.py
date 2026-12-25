#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 4 (L4.1 - L4.8, orders 33 - 40) Rebuilt Open-Resources Listening Curriculum Candidate.

Upgrades over V7.0 baseline:
  - 4 QC-verified Mozilla Common Voice 17.0 (CC0-1.0) real human multi-accent clips in L4.5-L4.8
    (Australian, England/UK, Indian/South Asian, Canadian English), each 0 Harper issues & 0% CEFR OOR
  - 100% of Stage 4 listening gap_completion answers verified in listening_lexicon_approved.json
  - 0 Harper British grammar/spelling/readability issues across all Stage 4 English texts
  - 0 cmudict syllable/stress mismatches (brochure -> catalogue, outdated -> inaccurate)
  - 0 affix_whitelist.json morpheme violations & 0 folk etymologies
  - <= 5% CEFR B2 unglossed ratio on EVERY microReading and listening script
  - Anti-leak MCQs: symmetric factual/value choices, balanced correctIndex, zero strawman options,
    zero cross-item topic echoing within a lesson
  - 100% objective coverage (24/24 slides each covered by >= 2 distinct items)
  - 0 ambiguity & 100% solvability on all sentence builders & svo_spotter items
  - Strict grammatical roles in visualExample highlights & microReading segments; verbatim quotes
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


def self_src(tag: str, audio_type: str = "") -> Dict[str, Any]:
    out: Dict[str, Any] = {
        "origin": "self_generated",
        "id": tag,
        "license": "CC-BY-SA-4.0",
        "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
    }
    if audio_type:
        out["audioType"] = audio_type
    return out


def cv_src(clip_id: str) -> Dict[str, Any]:
    return {
        "origin": "common_voice_17",
        "id": clip_id,
        "url": "https://commonvoice.mozilla.org/en/datasets",
        "license": "CC0-1.0",
        "attribution": "Mozilla Common Voice 17.0 (CC0-1.0)",
        "audioType": "human",
    }


STAGE_4_V71_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L4.1 (Order 33) — Part 2 平面地图方位课
    # =========================================================================
    {
        "lessonId": "L4.1",
        "stageId": "stage_4",
        "order": 33,
        "skillTag": "listening",
        "title": "Part 2 平面地图方位课：基准点扫图与 16 个黄金方位表达",
        "subtitle": "开播前 20 秒钉死 Entrance 起点与罗盘，听懂 adjacent to / opposite / on the bend 零转向",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "star3Homework": "通关听力拼写「旅游与交通 / 场馆导览」方位地图词 + 完成 3 套平面地图听音锁位",
        "arenaJumpModule": "listening",
        "source": self_src("L4.1"),
        "slides": [
            {
                "slideId": "L4.1_s1",
                "badge": "核心方法 1/3",
                "headline": "读图黄金 20 秒：锁罗盘、钉起点、顺时针默念旧地标！",
                "explanation": (
                    "为什么地图题录音一响就容易迷失方向？因为很多考生只盯着 A/B/C/D 空框，没看清图上已经印好名字的已知地标。"
                    "导游指路的核心公式是：回到起点 Entrance / Reception + 经过已知地标 + 方位词 = 目标答案框。"
                    "每讲完一两个建筑，说话人常会用 Now, back at the main entrance... 或 If you return to the reception desk... 重置起点，笔尖必须立刻按回该基准点。"
                ),
                "visualExample": {
                    "sentence": "Starting from the main entrance, walk past the reception desk along the central corridor.",
                    "highlights": [
                        {"text": "Starting from the main entrance", "role": "signal", "label": "起点重置口令（笔尖立刻按回大门 Entrance）"},
                        {"text": "walk", "role": "verb", "label": "行进谓语动词"},
                        {"text": "past the reception desk", "role": "modifier", "label": "越过已知地标"},
                        {"text": "along the central corridor", "role": "modifier", "label": "行进路线"},
                    ],
                    "zhTranslation": "从正门入口出发，沿着中央走廊走过接待前台。",
                },
                "quickCheck": {
                    "question": "听一段园区导览：“Now, if you return to the east car park and walk past the main gate towards the south courtyard...” 听到重置口令后，笔尖应先按回图上哪个基准点？",
                    "options": [
                        "Main Gate",
                        "South Courtyard",
                        "East Car Park",
                    ],
                    "correctIndex": 2,
                    "why": "导览句中的起点重置口令是 return to the east car park，因此笔尖必须先按回 East Car Park，再顺着路线走过 Main Gate 前往 South Courtyard。",
                },
            },
            {
                "slideId": "L4.1_s2",
                "badge": "核心方法 2/3",
                "headline": "三大必考相对位置：adjacent to（同侧紧邻）vs opposite（隔路正对）",
                "explanation": (
                    "Part 2 地图题高频考查三组相对方位，听准介词即可快速锁字母：① adjacent to / right next to 表示紧挨隔壁（在走廊或道路的同一侧，中间不隔路）；"
                    "② directly opposite / facing / across the path from 表示正对面（中间隔着走廊、道路或池塘）；"
                    "③ just past / slightly beyond 表示刚走过某已知地标前方的下一个位置。"
                ),
                "visualExample": {
                    "sentence": "The glass pavilion stands directly opposite the circular pond and adjacent to the rose garden.",
                    "highlights": [
                        {"text": "The glass pavilion", "role": "subject", "label": "目标建筑主语（玻璃展亭）"},
                        {"text": "stands", "role": "verb", "label": "方位谓语动词"},
                        {"text": "directly opposite the circular pond", "role": "signal", "label": "方位线索 1（正对圆形池塘）"},
                        {"text": "adjacent to the rose garden", "role": "signal", "label": "方位线索 2（同侧紧邻玫瑰园）"},
                    ],
                    "zhTranslation": "玻璃展亭正对着圆形池塘，并且紧挨着玫瑰园。",
                },
                "quickCheck": {
                    "question": "走廊西侧中间是图书馆，图书馆同侧北边紧挨着 A 室，隔着走廊正对面的东侧是 B 室，走廊最南端入口旁是 C 室。听到“adjacent to the library”应选哪一间？",
                    "options": [
                        "A 室",
                        "B 室",
                        "C 室",
                    ],
                    "correctIndex": 0,
                    "why": "adjacent to 表示同侧紧邻隔壁，对应图书馆同侧紧挨北边的 A 室；隔着走廊正对面的 B 室在录音里会说成 directly opposite the library。",
                },
            },
            {
                "slideId": "L4.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "室外曲线地形杀手锏：junction（岔路口）与 on the bend（弯道弧顶）",
                "explanation": (
                    "公园、农场或植物园地图常出现弯曲步道，考官高频锁定三类几何特征点：① at the junction of Path A and Path B 表示两条步道的交叉汇合口；"
                    "② right on the bend / curve 表示卡在步道或溪流拐弯处的弧顶位置；"
                    "③ 若图角印有 N/S/E/W 罗盘，录音通常使用 north-east corner 或 on the east side 等罗盘方位。"
                ),
                "visualExample": {
                    "sentence": "At the junction where the pine trail meets the river path, turn left towards the wooden café on the bend.",
                    "highlights": [
                        {"text": "At the junction", "role": "signal", "label": "几何地标 1（两条步道交汇的岔路口）"},
                        {"text": "turn", "role": "verb", "label": "转向动作动词"},
                        {"text": "towards the wooden café", "role": "modifier", "label": "目标建筑方向"},
                        {"text": "on the bend", "role": "signal", "label": "几何地标 2（位于步道拐弯处）"},
                    ],
                    "zhTranslation": "在松林步道与河岸小路交汇的岔路口左转，朝弯道处的木屋咖啡馆走去。",
                },
                "quickCheck": {
                    "question": "在上面的植物园板书例句中，木屋咖啡馆（the wooden café）具体坐落在哪种地形位置上？",
                    "options": [
                        "at the foot of the hill",
                        "right on the bend",
                        "beside the stone wall",
                    ],
                    "correctIndex": 1,
                    "why": "板书例句末尾明确交代 towards the wooden café on the bend，说明咖啡馆正位于步道拐弯的弯道弧顶处。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈdʒeɪ/；常搭配介词 to（adjacent to = 同侧紧邻隔壁）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "紧邻的，毗连的",
            },
            {
                "word": "opposite",
                "syllables": ["op", "po", "site"],
                "morphemeTip": "3 音节词，主重音在首音节 /ˈɒp/；作介词表“在……正对面”，注意中间双写 p",
                "phonetic": "/ˈɒpəzɪt/",
                "pos": "prep./adj.",
                "zh": "在……对面；对面的",
            },
            {
                "word": "junction",
                "syllables": ["junc", "tion"],
                "morphemeTip": "junct(连接交汇) + tion(名词后缀) ➔ 道路或步道交汇的交叉路口、岔路口",
                "phonetic": "/ˈdʒʌŋkʃn/",
                "pos": "n.",
                "zh": "交叉路口，汇合处",
            },
            {
                "word": "corridor",
                "syllables": ["cor", "ri", "dor"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈkɒr/；注意中间双写 r、结尾拼作 -dor（室内长走廊）",
                "phonetic": "/ˈkɒrɪdɔː(r)/",
                "pos": "n.",
                "zh": "走廊，通道",
            },
            {
                "word": "pavilion",
                "syllables": ["pa", "vil", "ion"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈvɪl/；指公园里的凉亭、展馆或球场看台楼",
                "phonetic": "/pəˈvɪliən/",
                "pos": "n.",
                "zh": "亭子，展馆，看台楼",
            },
            {
                "word": "reception",
                "syllables": ["re", "cep", "tion"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈsep/；指建筑入口处的接待前台，是地图题高频基准点",
                "phonetic": "/rɪˈsepʃn/",
                "pos": "n.",
                "zh": "接待处，前台",
            },
            {
                "word": "circular",
                "syllables": ["cir", "cu", "lar"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈsɜː/；常修饰 pond、path、hall 表圆形或环形",
                "phonetic": "/ˈsɜːkjələ(r)/",
                "pos": "adj.",
                "zh": "圆形的，环形的",
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈen/；注意拼写 tr 中间无字母 e（en-trance）",
                "phonetic": "/ˈentrəns/",
                "pos": "n.",
                "zh": "入口，大门",
            },
        ],
        "microReading": {
            "title": "河畔植物园导览录音稿（Riverside Park Audio Tour）",
            "segments": [
                {"text": "Welcome to Riverside Gardens, everyone, and thank you for joining our Saturday morning tour.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Just inside the south main entrance,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can pick up", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "free trail maps and audio guides", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at the wooden reception desk.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reception"},
                {"text": "Walk straight north", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "down the glass corridor", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "corridor"},
                {"text": "until", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "you", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reach", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our sunny circular pond.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "circular"},
                {"text": "Look to your right first.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The warm tropical flower house", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sits", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "immediately adjacent to the stone toolshed on the east side.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "Wheelchair users can enter through a level side entrance without climbing steps.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "From the pond, follow the shaded garden path north", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to the main junction", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "junction"},
                {"text": "where two trails meet.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Right on the grassy bend,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our open tea pavilion", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pavilion"},
                {"text": "stands", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "directly opposite the old stone mill across the wooden bridge.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "opposite"},
                {"text": "Later this afternoon, if you return to the reception desk, turn west past the children's lawn.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "That quiet garden path leads straight to our herb yard, which stays open until six o'clock.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Please stay on the marked paths so young spring flowers can grow safely beside every trail.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Before you leave the park, remember to return your audio guide to the desk inside the main gate.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "欢迎各位来到河畔花园，感谢参加我们周六上午的导览。就在南侧正门入口里面，游客可以在木质接待前台免费领取步道地图与语音导览器。沿着玻璃长廊一直往北走，直到抵达阳光充足的圆形池塘。请先往右手边看：温暖的热带花卉馆紧挨着东侧的石砌工具棚隔壁，轮椅访客可以从无台阶的平坦侧入口直接入内。从池塘出发，沿着绿荫步道继续往北走到两条步道交汇的主岔路口；就在草坪弯道处，我们的敞开式茶亭隔着木桥正对着老石磨坊。今天下午晚些时候，如果您回到接待前台并向西走过儿童草坪，那条安静的花园小路会直接通往开放至六点的香草庭院。请始终走在标明路线的步道上，以便春季幼花在路旁安全生长；离园前别忘了把语音导览器归还至正门内的前台。",
            "comprehensionCheck": {
                "question": "根据导游的方位介绍，热带花卉馆紧挨着哪一处地标？",
                "options": [
                    "the stone toolshed",
                    "the old stone mill",
                    "the children's lawn",
                ],
                "correctIndex": 0,
                "explanation": "原文明确给出定位句 “The warm tropical flower house sits immediately adjacent to the stone toolshed on the east side.”，说明热带花卉馆紧挨着石砌工具棚。",
            },
            "source": self_src("L4.1_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心地图题方位描述同义四连配",
                "pairs": [
                    {"stem": "immediately adjacent to", "paraphrase": "right next door to", "zh": "同侧紧挨着隔壁", "ruleType": "近义替换"},
                    {"stem": "directly opposite the pond", "paraphrase": "directly facing the pond", "zh": "正对着池塘（介词短语 ⇄ 分词短语）", "ruleType": "词性转换"},
                    {"stem": "where the two trails meet", "paraphrase": "at the path junction", "zh": "两条步道交汇处 ➔ 在小路岔路口", "ruleType": "上下义归纳"},
                    {"stem": "not far past reception", "paraphrase": "just beyond the front desk", "zh": "没走过前台多远 ➔ 刚过服务台不远", "ruleType": "反义否定"},
                ],
                "source": self_src("L4.1_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与失爆提醒：空前形容词尾音 /n/ 会与第一空词首元音自然连读；后半句 straight down 中词尾 /t/ 遇到 /d/ 不完全爆破，顺滑过渡到下一词。",
                "speakText": "Starting from the main entrance, walk straight down the glass corridor until you pass the pond.",
                "template": "Starting from the main [0], walk straight down the glass [1] until you pass the pond.",
                "expectedWords": ["entrance", "corridor"],
                "source": self_src("L4.1_d1", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与弱读提醒：right on 发生辅元连读 /raɪtɒn/；第二空词尾清塞音 /t/ 与其后介词 to 词首 /t/ 合并，且辅音前的 to 弱读为轻短的 /tə/。",
                "speakText": "The wooden tea pavilion stands right on the bend, immediately adjacent to the rose garden.",
                "template": "The wooden tea [0] stands right on the bend, immediately [1] to the rose garden.",
                "expectedWords": ["pavilion", "adjacent"],
                "source": self_src("L4.1_d2", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法槽位预判：空前有定冠词 the、空后接 of + 两条步道名称，锁定单数可数地形名词槽位，听音抓取表示两路汇合处的名词。",
                "contextBefore": "Walk past the circular lily pond until you reach the",
                "contextAfter": "of the pine trail and the river path.",
                "answers": ["junction"],
                "speakText": "Walk past the circular lily pond until you reach the junction of the pine trail and the river path.",
                "source": self_src("L4.1_d3", audio_type="synthetic"),
            },
            {
                "kind": "map_labelling",
                "title": "Part 2 室外园区地图方位标注（山谷植物公园导览）",
                "audioScript": [
                    {"speaker": "A", "text": "Good morning! Before you explore Valley Park on your own, let us check your visitor map starting at the Main Entrance on the south edge."},
                    {"speaker": "B", "text": "We want to see the Glass Orchid House first. Is it close to the Reception desk just inside the south gate?"},
                    {"speaker": "A", "text": "Very close. Walk north from the Main Entrance to Reception, then look east past the Toolshed. The Glass Orchid House sits immediately adjacent to the Toolshed on the east boundary."},
                    {"speaker": "B", "text": "Got it. Where are the Bamboo Tea Pavilion and the Herb Garden located?"},
                    {"speaker": "A", "text": "From Reception, walk straight north past the Circular Pond until you reach the Bamboo Tea Pavilion directly north of the pond at the northern edge. Finally, back at the Main Entrance, follow the southern path all the way into the south-west corner for the Herb Garden."},
                ],
                "grid": {
                    "cols": 5,
                    "rows": 5,
                    "landmarks": [
                        {"label": "Main Entrance", "x": 2, "y": 4},
                        {"label": "Reception", "x": 2, "y": 3},
                        {"label": "Toolshed", "x": 3, "y": 3},
                        {"label": "Circular Pond", "x": 2, "y": 1},
                        {"label": "Old Bridge", "x": 0, "y": 1},
                    ],
                },
                "slots": [
                    {"letter": "A", "x": 1, "y": 3},
                    {"letter": "B", "x": 4, "y": 3},
                    {"letter": "C", "x": 4, "y": 1},
                    {"letter": "D", "x": 1, "y": 1},
                    {"letter": "E", "x": 2, "y": 0},
                    {"letter": "F", "x": 0, "y": 4},
                ],
                "questions": [
                    {"place": "Glass Orchid House", "answerLetter": "B", "explanation": "从南侧 Main Entrance (2,4) 向北走到 Reception (2,3)，向东越过 Toolshed (3,3)，immediately adjacent to the Toolshed on the east boundary 锁定东侧紧邻槽位 B (4,3)。"},
                    {"place": "Bamboo Tea Pavilion", "answerLetter": "E", "explanation": "从 Reception 一直往北走过 Circular Pond (2,1) 抵达最北端，stands directly north of the Circular Pond 锁定正北顶格 E (2,0)。"},
                    {"place": "Herb Garden", "answerLetter": "F", "explanation": "听清起点重置口令 back at the Main Entrance，沿南侧小路走到西南角 into the south-west corner，锁定左下角 F (0,4)。"},
                ],
                "source": self_src("L4.1_d4", audio_type="synthetic"),
            },
            {
                "kind": "map_labelling",
                "title": "Part 2 室内展馆平面图听音锁位（自然历史馆一层）",
                "audioScript": [
                    {"speaker": "A", "text": "Welcome to the volunteer briefing for the Natural History Museum ground floor. Let us start at the Main Entrance in the middle of the south wall."},
                    {"speaker": "B", "text": "Where should school groups leave their heavy coats and wet umbrellas when they arrive?"},
                    {"speaker": "A", "text": "Just north of the Main Entrance is the Ticket Desk. The new Cloakroom is immediately adjacent to the Ticket Desk on its west side, before you enter the Central Corridor."},
                    {"speaker": "B", "text": "That is convenient. What about the Marine Room and the Children's Zone?"},
                    {"speaker": "A", "text": "Walk straight north through the Central Corridor and head into the far north-east corner of the floor for the Marine Room. Then, back at the Main Entrance, go east past the Gift Shop. The Children's Zone occupies the south-east corner right next door to the Gift Shop."},
                ],
                "grid": {
                    "cols": 5,
                    "rows": 5,
                    "landmarks": [
                        {"label": "Main Entrance", "x": 2, "y": 4},
                        {"label": "Ticket Desk", "x": 2, "y": 3},
                        {"label": "Central Corridor", "x": 2, "y": 2},
                        {"label": "Gift Shop", "x": 3, "y": 4},
                        {"label": "Lecture Hall", "x": 0, "y": 0},
                    ],
                },
                "slots": [
                    {"letter": "A", "x": 1, "y": 3},
                    {"letter": "B", "x": 3, "y": 2},
                    {"letter": "C", "x": 1, "y": 2},
                    {"letter": "D", "x": 4, "y": 0},
                    {"letter": "E", "x": 2, "y": 0},
                    {"letter": "F", "x": 4, "y": 4},
                ],
                "questions": [
                    {"place": "Cloakroom", "answerLetter": "A", "explanation": "由南门 Main Entrance (2,4) 向北一步到 Ticket Desk (2,3)，immediately adjacent to the Ticket Desk on its west side 锁定西侧紧邻槽位 A (1,3)。"},
                    {"place": "Marine Room", "answerLetter": "D", "explanation": "穿过 Central Corridor (2,2) 向北进入东北角 the far north-east corner，锁定右上角 D (4,0)。"},
                    {"place": "Children's Zone", "answerLetter": "F", "explanation": "听清起点重置 back at the Main Entrance，往东越过 Gift Shop (3,4) 进入东南角 right next door to the Gift Shop，锁定右下角 F (4,4)。"},
                ],
                "source": self_src("L4.1_d5", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "木制茶亭坐落在老石磨坊的正对面，并且紧挨着玫瑰园。",
                "grammarHint": "单句固定语序：主语 + stands directly opposite A + and adjacent to B。",
                "chunks": [
                    "the wooden tea pavilion",
                    "stands directly opposite",
                    "the old stone mill",
                    "and adjacent to",
                    "the rose garden",
                ],
                "distractorChunks": ["corridor junctions", "on circular reception"],
                "fullSentence": "The wooden tea pavilion stands directly opposite the old stone mill and adjacent to the rose garden.",
                "source": self_src("L4.1_d6"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 2 地图题 方位词", "IELTS listening map labelling tips"],
    },

    # =========================================================================
    # L4.2 (Order 34) — 流程图、表格与大纲填空节奏课
    # =========================================================================
    {
        "lessonId": "L4.2",
        "stageId": "stage_4",
        "order": 34,
        "skillTag": "listening",
        "title": "流程图、表格与大纲填空节奏课：横纵表头与防跟丢自救法则",
        "subtitle": "把同行已知格当免费报幕员，吃透工序推进路标词，0.5 秒断尾换行绝不连环崩盘",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "star3Homework": "通关听力拼写「文体场馆与求职办事」场景核心词 + 完成表格与流程图连续听写 3 套",
        "arenaJumpModule": "listening",
        "source": self_src("L4.2"),
        "slides": [
            {
                "slideId": "L4.2_s1",
                "badge": "核心方法 1/3",
                "headline": "表格填空读题密码：横看表头定词性，顺着题号看邻居！",
                "explanation": (
                    "审表格填空题时先做两件事：① 扫顶行横表头（如 Maximum Dimension / Fee / Material），迅速判断整列答案的词性与类别；"
                    "② 圈出同行左侧已印好的旧信息（如 Pottery Workshop 或 Glass Bottles）。录音念到左侧已知格，就是在提示你准备抓本行答案；同时注意看清空前已有的形容词或冠词，不要误判首字母限制。"
                ),
                "visualExample": {
                    "sentence": "Visitors booking the weekend pottery workshop must pay an initial deposit online and settle the remaining balance on arrival.",
                    "highlights": [
                        {"text": "the weekend pottery workshop", "role": "signal", "label": "表格左列已知报幕词（听到即锁定该行）"},
                        {"text": "must pay", "role": "verb", "label": "谓语动词 1"},
                        {"text": "an initial deposit", "role": "object", "label": "初期押金宾语"},
                        {"text": "the remaining balance", "role": "object", "label": "核心宾语（余款 balance）"},
                    ],
                    "zhTranslation": "预订周末陶艺工作坊的访客必须在线支付初期押金，并在到达时结清余款。",
                },
                "quickCheck": {
                    "question": "某表格左列写着“Pottery Workshop”，右列写着“Pay the remaining ____ on arrival”（限填一词）。根据上方板书例句，该空最应填入哪一个款项名词？",
                    "options": [
                        "deposit",
                        "balance",
                        "charge",
                    ],
                    "correctIndex": 1,
                    "why": "板书例句中明确表述 settle the remaining balance on arrival（到达时结清余款），与卷面 Pay the remaining ____ on arrival 精准对应，填入 balance。",
                },
            },
            {
                "slideId": "L4.2_s2",
                "badge": "核心方法 2/3",
                "headline": "工序流程图节奏密码：抓推进路标 + 主动转被动还原！",
                "explanation": (
                    "Part 2/3 流程图展示按步骤推进的箭头链。每跨入下一个方框，录音常使用 Once sorted... / Prior to heating... / In the subsequent stage... 等跳框路标词；"
                    "此外，录音常说主动句（如 Cameras inspect each bottle），而卷面方框里往往写成被动句（Bottles are checked for...）或浓缩名词短语。"
                ),
                "visualExample": {
                    "sentence": "In the subsequent stage, crushed glass passes through a fine metal filter that removes tin caps before entering the packaging line.",
                    "highlights": [
                        {"text": "In the subsequent stage", "role": "signal", "label": "跳框路标短语（进入下一道工序）"},
                        {"text": "crushed glass", "role": "subject", "label": "工序主语（碎玻璃）"},
                        {"text": "passes", "role": "verb", "label": "谓语动词"},
                        {"text": "through a fine metal filter that removes tin caps", "role": "modifier", "label": "经过精细金属过滤器以去除马口铁瓶盖"},
                    ],
                    "zhTranslation": "在随后的阶段中，碎玻璃先通过一道去除马口铁瓶盖的精细金属过滤器，再进入包装流水线。",
                },
                "quickCheck": {
                    "question": "流程图 Step 3 写着“A metal filter removes ____”，Step 4 写着“Packaging line”。听到上方板书例句，Step 3 空格应填入哪一项？",
                    "options": [
                        "paper tags",
                        "glass jars",
                        "tin caps",
                    ],
                    "correctIndex": 2,
                    "why": "板书例句明确写出 a fine metal filter that removes tin caps，下一框 Packaging line 充当下界护栏防止串行，精准锁定 tin caps。",
                },
            },
            {
                "slideId": "L4.2_s3",
                "badge": "考场避坑 3/3",
                "headline": "0.5 秒断尾自救铁律：听见下一行路标，上一题立刻翻篇！",
                "explanation": (
                    "表格与流程图最容易发生连环失分：在一道带不发音字母的拼写难题（如 receipt 中的静音 p）上停笔苦想几秒，结果漏听后面两行。"
                    "保分自救铁律是：边写当前行，余光同时盯住下一行左列的已知路标词。哪怕当前空只记下前几个字母，一旦耳机响起下一行路标词，0.5 秒内立刻换行接住下一题，留白等检查时间补全拼写。"
                ),
                "visualExample": {
                    "sentence": "Applicants must register online by Friday to collect a printed payment receipt before checking studio hours.",
                    "highlights": [
                        {"text": "Applicants", "role": "subject", "label": "主语（申请人）"},
                        {"text": "must register", "role": "verb", "label": "谓语动词（在线登记）"},
                        {"text": "a printed payment receipt", "role": "object", "label": "不定式宾语（纸质付款收据，注意不发音字母 p）"},
                        {"text": "before checking studio hours", "role": "signal", "label": "下一行路标词（工作室开放时段）"},
                    ],
                    "zhTranslation": "申请人必须在周五前在线注册，以领取纸质付款收据，然后再核对工作室开放时间。",
                },
                "quickCheck": {
                    "question": "表格第 1 行要求填写“Payment ____”，第 2 行左列印着“Studio hours”，第 3 行左列印着“Locker key”。写第 1 行卡壳时，听到板书例句中哪组词必须 0.5 秒内立刻换行？",
                    "options": [
                        "Fee receipt",
                        "Studio hours",
                        "Locker key",
                    ],
                    "correctIndex": 1,
                    "why": "第 2 行左列的已知报幕词是 Studio hours；一旦在音频中听到 checking studio hours，说明录音已进入第 2 行，必须立即放弃纠结第 1 行拼写并换行跟进。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "subsequent",
                "syllables": ["sub", "se", "quent"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈsʌb/；流程图常用跳框路标词，意为“随后的、紧接着的”",
                "phonetic": "/ˈsʌbsɪkwənt/",
                "pos": "adj.",
                "zh": "随后的，后来的",
            },
            {
                "word": "filter",
                "syllables": ["fil", "ter"],
                "morphemeTip": "2 音节词，主重音在首音节 /ˈfɪl/；回收与净水流程图高频词，既可作名词也可作动词",
                "phonetic": "/ˈfɪltə(r)/",
                "pos": "n./v.",
                "zh": "过滤器，滤网；过滤",
            },
            {
                "word": "packaging",
                "syllables": ["pack", "ag", "ing"],
                "morphemeTip": "3 音节不可数名词，主重音在首音节 /ˈpæk/；由动词 package 去 e 加 -ing 构成，注意中间是字母 a",
                "phonetic": "/ˈpækɪdʒɪŋ/",
                "pos": "n.",
                "zh": "包装，包装材料",
            },
            {
                "word": "dimension",
                "syllables": ["di", "men", "sion"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈmen/；表格表头常考复数形式 dimensions 表示长宽高尺寸",
                "phonetic": "/daɪˈmenʃn/",
                "pos": "n.",
                "zh": "尺寸，长宽高；维度",
            },
            {
                "word": "deposit",
                "syllables": ["de", "pos", "it"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈpɒz/；租房、工作坊与押金表格题高频必拼词",
                "phonetic": "/dɪˈpɒzɪt/",
                "pos": "n.",
                "zh": "押金，订金；存款",
            },
            {
                "word": "receipt",
                "syllables": ["re", "ceipt"],
                "morphemeTip": "2 音节名词，主重音在第 2 音节 /ˈsiːt/；注意字母 p 不发音但必须拼写（付款收据、凭证）",
                "phonetic": "/rɪˈsiːt/",
                "pos": "n.",
                "zh": "收据，付款凭证",
            },
            {
                "word": "register",
                "syllables": ["reg", "is", "ter"],
                "morphemeTip": "3 音节词，主重音在首音节 /ˈredʒ/；常用于报名注册场景，名词形式为 registration",
                "phonetic": "/ˈredʒɪstə(r)/",
                "pos": "v./n.",
                "zh": "登记，注册；登记表",
            },
            {
                "word": "inspect",
                "syllables": ["in", "spect"],
                "morphemeTip": "in(往里) + spect(看) ➔ 仔细检查、质检视察（流程图常与 check 同义替换）",
                "phonetic": "/ɪnˈspekt/",
                "pos": "v.",
                "zh": "检查，审视，视察",
            },
        ],
        "microReading": {
            "title": "玻璃回收厂工序流程图讲解（Glass Recycling Flow-Chart Briefing）",
            "segments": [
                {"text": "Good afternoon, trainees, and welcome to our regional glass recovery plant.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Before delivery trucks arrive at the loading gate,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commercial suppliers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "register", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "register"},
                {"text": "every box", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dimension", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dimension"},
                {"text": "online.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "They", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also pay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a twenty-pound box", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deposit", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "keep", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a printed payment", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "receipt", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "receipt"},
                {"text": "for each delivery.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Now let us trace the five-step chart on your desk.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First, once bottles roll onto the moving belt,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "high-speed cameras", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inspect", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "inspect"},
                {"text": "each glass bottle", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by colour,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "air jets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "blow away", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "broken pottery pieces.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "subsequent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsequent"},
                {"text": "stage,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavy hammers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crush", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sorted bottles", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into small glass pieces.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "These clean pieces", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pass", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "through a steel filter", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "filter"},
                {"text": "that traps metal rings and tin bottle lids.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "After hot water removes paper labels, warm dryers dry the clean glass", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before cardboard packaging for shipment.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "packaging"},
                {"text": "Finally, staff weigh sample boxes every two hours to confirm the glass stays completely dry.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Suppliers who pass three monthly checks automatically receive their initial box fee back within five working days.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Each clean truckload then travels to local bottle factories where recycled glass saves nearly a third of normal energy costs.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Please wear safety glasses during the factory floor walk after this short briefing.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "实训生们下午好，欢迎来到我们的区域玻璃回收厂。在运货卡车抵达装卸大门前，商业供应商必须先在线登记每个周转箱的尺寸，支付二十英镑的箱体押金，并为每次送货保留纸质付款收据。现在请顺着桌上的五步流程图往下看。首先，一旦玻璃瓶滚上移动传送带，高速摄像头就会按颜色检查每一个玻璃瓶，随后气喷嘴会将碎陶器片吹离流水线。在随后的阶段中，重型破碎锤将分选后的瓶子敲碎成小玻璃块。这些洁净的玻璃块会通过一道钢制过滤器，拦截金属环和马口铁瓶盖。经过热水洗去纸质标签后，烘干机会将洁净玻璃烘干，随后进入纸板包装工序等待发运。最后，工作人员每两小时称重抽检，以确认玻璃保持完全干燥；连续通过三次月度检查的供应商会在五个工作日内自动拿回最初支付的周转箱押金。每一车洁净玻璃随后运往本地制瓶厂，再生玻璃可节省近三分之一的常规能耗；简短说明结束后，参观车间时请佩戴护目镜。",
            "comprehensionCheck": {
                "question": "流程图 Step 3 写着“A warm ____ removes water right before cardboard packaging”。根据录音稿，Step 3 应填入哪一项设备？",
                "options": [
                    "dryer",
                    "filter",
                    "hammer",
                ],
                "correctIndex": 0,
                "explanation": "原文明确表述 “After hot water removes paper labels, warm dryers dry the clean glass before cardboard packaging for shipment.”，说明包装前负责烘干水分的设备是 dryer。",
            },
            "source": self_src("L4.2_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心流程图与表格表头同义四连配",
                "pairs": [
                    {"stem": "in the next step", "paraphrase": "during the subsequent stage", "zh": "在下一步 / 在随后的工序阶段", "ruleType": "近义替换"},
                    {"stem": "safety inspection of bottles", "paraphrase": "cameras inspect each bottle", "zh": "瓶子安全质检（名词短语 ⇄ 主动主谓宾）", "ruleType": "词性转换"},
                    {"stem": "length, width, and height", "paraphrase": "maximum parcel dimensions", "zh": "长、宽与高 ➔ 包裹最大尺寸规格", "ruleType": "上下义归纳"},
                    {"stem": "not permanently charged", "paraphrase": "a refundable deposit", "zh": "并非永久收取 ➔ 可退还的押金", "ruleType": "反义否定"},
                ],
                "source": self_src("L4.2_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与弱读提醒：pass through a 在自然语流中连贯滑读，不定冠词 a 弱读为 /ə/；听辨 before entering 后面的工序名词尾音。",
                "speakText": "Once crushed, the glass pieces pass through a fine filter before entering the packaging unit.",
                "template": "Once crushed, the glass pieces pass through a fine [0] before entering the [1] unit.",
                "expectedWords": ["filter", "packaging"],
                "source": self_src("L4.2_d1", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "表格拼写与防跟丢预判：空前有不定冠词加修饰语 a printed payment，空后紧跟下一行路标词，锁定单数凭证名词（注意含不发音字母 p）。",
                "contextBefore": "Every visitor who registers online receives a printed payment",
                "contextAfter": "before checking the studio dimensions.",
                "answers": ["receipt"],
                "speakText": "Every visitor who registers online receives a printed payment receipt before checking the studio dimensions.",
                "source": self_src("L4.2_d2", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "工序顺序词听辨：空前有定冠词 the、空后紧跟名词 stage，锁定形容词定语槽位，听音捕捉推进下一工序的路标词。",
                "contextBefore": "Once the hot glass cools down, workers paint the bottles during the",
                "contextAfter": "stage of production.",
                "answers": ["subsequent"],
                "speakText": "Once the hot glass cools down, workers paint the bottles during the subsequent stage of production.",
                "source": self_src("L4.2_d3", audio_type="synthetic"),
            },
            {
                "kind": "gap_completion",
                "title": "Part 2/3 工序流程图原词听写（再生玻璃瓶分拣线）",
                "variant": "flowchart",
                "source": "listening",
                "audioScript": [
                    {"speaker": "A", "text": "Let us walk through the three main stages on your glass-recycling chart before we enter the hall."},
                    {"speaker": "B", "text": "Right. Step 1 mentions high-speed cameras scanning the belt. What unwanted material are they looking for?"},
                    {"speaker": "A", "text": "They inspect every bottle by colour so air jets can remove broken pottery before crushing begins."},
                    {"speaker": "B", "text": "Makes sense. Once the bottles are crushed in the subsequent stage, how do you get rid of metal lids?"},
                    {"speaker": "A", "text": "The crushed glass passes through a steel filter that removes metal lids. Finally, warm air dries the clean glass prior to cardboard packaging."},
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": "Step 1: Cameras check incoming bottles and air jets remove broken [0].\n↓\nStep 2: Crushed glass passes through a steel [1] to catch metal lids.\n↓\nStep 3: Warm air dries clean glass prior to cardboard [2].",
                "answers": [["pottery"], ["filter"], ["packaging"]],
                "explanation": "第 1 空听 Step 1 动作 remove broken pottery，填不可数名词 pottery；第 2 空顺着推进路标 in the subsequent stage 抓 a steel filter that removes metal lids，填单数名词 filter；第 3 空顺着收尾路标 Finally... prior to cardboard packaging，填不可数名词 packaging。",
                "contentSource": self_src("L4.2_d4", audio_type="synthetic"),
            },
            {
                "kind": "gap_completion",
                "title": "Part 1/2 表格横纵坐标与换行路标听写（社区手工坊报名表）",
                "variant": "table",
                "source": "listening",
                "audioScript": [
                    {"speaker": "A", "text": "Hello, Community Craft Centre. Are you calling to register for our autumn weekend workshops?"},
                    {"speaker": "B", "text": "Yes, please. I am checking the Weekend Pottery and Wood Carving courses on your website. Is there an initial charge for Pottery?"},
                    {"speaker": "A", "text": "Classes are covered by local grants, though Pottery learners must pay a returnable deposit of fifteen pounds for locker keys."},
                    {"speaker": "B", "text": "Fair enough. Moving on to Wood Carving, if I register online by Friday, do I need to bring proof of payment?"},
                    {"speaker": "A", "text": "No need. Everyone who books online collects a printed payment receipt at the front gate. And on the bottom row for Clay Firing, please note that the maximum piece width is 40 centimetres so items fit safely onto our shelves."},
                ],
                "wordLimit": "ONE WORD AND/OR A NUMBER",
                "template": "Workshop | Booking Requirement | Studio Note\nWeekend Pottery | Pay an initial [0] of £15 | Locker key issued on arrival\nWood Carving | Register online by Friday | Collect printed payment [1] at gate\nClay Firing | Check piece dimensions | Maximum width allowed: [2] cm",
                "answers": [["deposit"], ["receipt"], ["40", "forty"]],
                "explanation": "词汇提示：grants（资助经费）、Clay Firing（陶土烧制）。边听边用左列报幕词控制换行：听到 Weekend Pottery 锁定第 1 行填 deposit；一听到 Moving on to Wood Carving 立刻换行接住第 2 行含不发音字母 p 的高频词 receipt；听到 bottom row for Clay Firing 立刻换行，空后已有单位 cm，直接填数字 40。",
                "contentSource": self_src("L4.2_d5", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "数码摄像头会检查每个玻璃瓶，随后钢制过滤器会去除金属瓶盖。",
                "grammarHint": "单句先后顺序：主语 + inspect... + and then + 第二个并列分句 remove...",
                "chunks": [
                    "digital cameras",
                    "inspect each glass bottle",
                    "and then",
                    "steel filters",
                    "remove metal lids",
                ],
                "distractorChunks": ["initial deposits", "printed receipts"],
                "fullSentence": "Digital cameras inspect each glass bottle and then steel filters remove metal lids.",
                "source": self_src("L4.2_d6"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 流程图 表格填空 信号词", "receipt packaging 雅思听力高频拼写"],
    },

    # =========================================================================
    # L4.3 (Order 35) — 听力同义转换核心密码
    # =========================================================================
    {
        "lessonId": "L4.3",
        "stageId": "stage_4",
        "order": 35,
        "skillTag": "listening",
        "title": "听力同义转换核心密码：题干与原音的「同义改写」与「释义解释」",
        "subtitle": "为什么每个音都听清了却填不出空？建立『卷面书面词 ⇄ 耳机口语大白话』0.3 秒听辨反射",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "star3Homework": "通关同义替换快反舱：听力核心单元 1~2 + 盲听跟打 30 组题干-原音转换句",
        "arenaJumpModule": "paraphrase",
        "source": self_src("L4.3"),
        "slides": [
            {
                "slideId": "L4.3_s1",
                "badge": "核心方法 1/3",
                "headline": "揭开听力漏填真相：你死等卷面原词，录音却换了常见同义替换词！",
                "explanation": (
                    "新手做听力填空常苦恼“卷面上写着 a lack of ____，整段播完却没听见 lack”。这是因为雅思听力的核心出题规律是卷面印一个词，录音换用录音常见同义替换词或整句释义。"
                    "例如卷面印 because of a lack of ____，录音常读作 because we face a serious shortage of coaches；提前建立高频替换反射，就能稳稳接住后面的答案词。"
                ),
                "visualExample": {
                    "sentence": "Weekend climbing classes were shortened from two hours to ninety minutes because the centre faced a serious shortage of trained coaches.",
                    "highlights": [
                        {"text": "were shortened", "role": "verb", "label": "高频转换 1（被缩短 ⇄ cut from two hours to ninety minutes）"},
                        {"text": "because", "role": "signal", "label": "因果对齐词（对应卷面 because of）"},
                        {"text": "a serious shortage", "role": "object", "label": "高频转换 2（严重短缺 ⇄ a lack）"},
                        {"text": "of trained coaches", "role": "modifier", "label": "介词短语（含目标答案词 coaches）"},
                    ],
                    "zhTranslation": "周末攀岩课从两小时缩短到了九十分钟，因为中心面临受训教练的严重短缺。",
                },
                "quickCheck": {
                    "question": "卷面写着“Climbing sessions cut from two hours to ninety minutes because of a lack of coaches”。对照上方板书例句，哪一个日程变动词替换了卷面的 cut from two hours to ninety minutes？",
                    "options": [
                        "postponed",
                        "cancelled",
                        "shortened",
                    ],
                    "correctIndex": 2,
                    "why": "板书例句中 shortened（缩短）等价替换卷面的 cut from two hours to ninety minutes，而非 postponed（推迟）或 cancelled（取消）。",
                },
            },
            {
                "slideId": "L4.3_s2",
                "badge": "核心方法 2/3",
                "headline": "听力高频变形：一个书面形容词 ⇄ 一整句口语释义！",
                "explanation": (
                    "听力对话常把卷面上的单个高阶形容词拆成口语短语来解释。必背四组核心对照："
                    "① annual（年度的）⇄ held once a year；② mandatory（强制的）⇄ everyone is required to attend；"
                    "③ affordable（实惠的、负担得起的）⇄ reasonably priced / easy on a student budget；④ vacant（空缺的）⇄ unfilled posts / nobody is using the room。"
                ),
                "visualExample": {
                    "sentence": "Equipment hire is affordable for beginners, whereas attending the ten-minute briefing is mandatory.",
                    "highlights": [
                        {"text": "Equipment hire", "role": "subject", "label": "前半句主语（器材租赁）"},
                        {"text": "affordable", "role": "signal", "label": "价格实惠的（⇄ reasonably priced）"},
                        {"text": "whereas", "role": "signal", "label": "对比转折词"},
                        {"text": "mandatory", "role": "signal", "label": "强制必须的（⇄ everyone must attend）"},
                    ],
                    "zhTranslation": "初学者的器材租赁费用十分实惠，而参加十分钟简报则是强制性的。",
                },
                "quickCheck": {
                    "question": "卷面写着“Prices kept reasonably low for beginners”。对照上方板书例句，哪一个形容词对应题干的 reasonably low？",
                    "options": [
                        "compulsory",
                        "temporary",
                        "affordable",
                    ],
                    "correctIndex": 2,
                    "why": "affordable 表示价格实惠、负担得起（= reasonably low / reasonably priced），在板书例句中精准对应题干表述。",
                },
            },
            {
                "slideId": "L4.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "听力二号变形：主动变被动 & 否定词换禁止动词！",
                "explanation": (
                    "审题预判时还要防备两种句式翻转：① 语态翻转——卷面写 The main hall is being renovated（被动），录音常说 Builders plan to renovate the main hall（主动）；"
                    "② 否定合并——卷面写 Glass ____ are not permitted（被动否定），录音常用单个禁止动词 We strictly prohibit glass bottles near the pool（not permitted ⇄ prohibit / ban）。"
                ),
                "visualExample": {
                    "sentence": "Club rules strictly prohibit glass bottles near the pool, and builders plan to renovate the indoor changing rooms.",
                    "highlights": [
                        {"text": "strictly prohibit", "role": "verb", "label": "禁止动词（⇄ are not permitted）"},
                        {"text": "glass bottles", "role": "object", "label": "被禁止的物品宾语"},
                        {"text": "plan to renovate", "role": "verb", "label": "主动翻新谓语（⇄ will be renovated）"},
                        {"text": "the indoor changing rooms", "role": "object", "label": "被翻新的场所宾语"},
                    ],
                    "zhTranslation": "俱乐部规定严禁在泳池附近携带玻璃瓶，并且施工人员计划翻新室内更衣室。",
                },
                "quickCheck": {
                    "question": "卷面印着“Poolside rule: glass ____ are not permitted”（限填一词）。结合上方板书例句，空格内应填入哪一个词？",
                    "options": [
                        "windows",
                        "bottles",
                        "notices",
                    ],
                    "correctIndex": 1,
                    "why": "录音中的 strictly prohibit 等价替换卷面被动否定 are not permitted；空前已印 glass，因此只填复数名词 bottles。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "mandatory",
                "syllables": ["man", "da", "to", "ry"],
                "morphemeTip": "4 音节形容词，主重音在首音节 /ˈmæn/，尾音节读 /i/；意为“强制性的”，常替换 required",
                "phonetic": "/ˈmændətəri/",
                "pos": "adj.",
                "zh": "强制的，必须履行的",
            },
            {
                "word": "postpone",
                "syllables": ["post", "pone"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈspəʊn/；口语常替换为 put back 或 delay（推迟）",
                "phonetic": "/pəˈspəʊn/",
                "pos": "v.",
                "zh": "推迟，延期",
            },
            {
                "word": "shortage",
                "syllables": ["short", "age"],
                "morphemeTip": "short(不足) + age(名词后缀) ➔ 人手或物资短缺（常替换 lack）",
                "phonetic": "/ˈʃɔːtɪdʒ/",
                "pos": "n.",
                "zh": "短缺，不足，缺乏",
            },
            {
                "word": "vacant",
                "syllables": ["va", "cant"],
                "morphemeTip": "vac(空) + ant(形容词后缀) ➔ 房间空着的、职位空缺未招满的（名词为 vacancy）",
                "phonetic": "/ˈveɪkənt/",
                "pos": "adj.",
                "zh": "空着的；空缺的",
            },
            {
                "word": "annual",
                "syllables": ["an", "nu", "al"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈæn/；双写 n，听力常替换为 once a year 或 yearly",
                "phonetic": "/ˈænjuəl/",
                "pos": "adj.",
                "zh": "每年的，一年一度的",
            },
            {
                "word": "affordable",
                "syllables": ["af", "ford", "a", "ble"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈfɔːd/；双写 f，意为“价格实惠的、负担得起的”",
                "phonetic": "/əˈfɔːdəbl/",
                "pos": "adj.",
                "zh": "负担得起的，实惠的",
            },
            {
                "word": "prohibit",
                "syllables": ["pro", "hib", "it"],
                "morphemeTip": "3 音节动词，主重音在第 2 音节 /ˈhɪb/；常与 not allowed / not permitted 互换",
                "phonetic": "/prəˈhɪbɪt/",
                "pos": "v.",
                "zh": "禁止，不准",
            },
            {
                "word": "renovate",
                "syllables": ["ren", "o", "vate"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈren/；建筑与场馆听力高频词，意为“翻新、整修”",
                "phonetic": "/ˈrenəveɪt/",
                "pos": "v.",
                "zh": "翻新，整修，修复",
            },
        ],
        "microReading": {
            "title": "社区体育中心会员通知录音稿（Community Sports Centre Notice）",
            "segments": [
                {"text": "Good morning, members, and welcome to our autumn sports centre update.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "builders", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "need", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "six weeks", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "renovate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "renovate"},
                {"text": "the wooden roof above our main pool,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the committee", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has decided to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "postpone", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "postpone"},
                {"text": "our", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "annual"},
                {"text": "swimming contest", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "until the third weekend of November.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "We", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "face", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a temporary lifeguard", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shortage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "shortage"},
                {"text": "after student helpers returned to university.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Two weekday evening posts", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vacant", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "vacant"},
                {"text": "until interviews finish next Thursday.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a fifteen-minute gym safety briefing", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strictly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mandatory", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "mandatory"},
                {"text": "for every new member.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "weekend family passes and towel hire", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "very", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "affordable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "affordable"},
                {"text": "during your first month.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Finally,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "club safety rules", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strictly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prohibit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "prohibit"},
                {"text": "outdoor running shoes and glass drink bottles", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the indoor courts.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Members who forgot indoor trainers can borrow clean shoes at the front desk free of charge.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During the six-week repair, your card also covers free swimming at North Pool down River Road.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Our morning fitness classes will continue as usual in the main sports hall every weekday from seven o'clock.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "If you have questions about opening times or weekend bookings, please email our reception team before Friday afternoon.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "各位会员早上好，欢迎收听秋季体育中心动态更新。由于施工人员需要六周时间翻新主泳池上方的木质屋顶，委员会决定将一年一度的游泳比赛推迟到十一月第三个周末。在大学生帮手返校后，我们还面临暂时的救生员短缺，两个工作日晚班岗位在下周四面试结束前仍处于空缺状态。与此同时，十五分钟的健身房安全简报对每位新会员仍是严格强制的；不过首月内周末家庭通票和毛巾租赁都保持十分实惠的价格。最后，俱乐部安全规定严禁在室内球场穿室外跑鞋或携带玻璃饮料瓶。忘带室内运动鞋的会员可在前台免费借用干净球鞋；在六周维修期间，您的会员卡也可在沿河路的北区泳池免费游泳。早间健身课程仍照常于每个工作日七点在主体育馆举行；如对开放时间或周末预订有疑问，请在周五下午前发邮件联系前台团队。",
            "comprehensionCheck": {
                "question": "假如卷面笔记印着“Yearly swimming contest put back to ____ because roof is being repaired”，空格应填入哪一个月或词？",
                "options": [
                    "September",
                    "October",
                    "November",
                ],
                "correctIndex": 2,
                "explanation": "原文明确写出 “the committee has decided to postpone our annual swimming contest until the third weekend of November.”，annual 对应 yearly，postpone 对应 put back，锁定 November。",
            },
            "source": self_src("L4.3_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心卷面题干 ⇄ 录音常见替换四连配（第一组）",
                "pairs": [
                    {"stem": "reasonably priced passes", "paraphrase": "affordable membership tickets", "zh": "定价合理的通票 / 负担得起的会员票", "ruleType": "近义替换"},
                    {"stem": "complete roof repair work", "paraphrase": "builders renovate the roof", "zh": "屋顶整修工程（名词短语 ⇄ 主动主谓宾）", "ruleType": "词性转换"},
                    {"stem": "mandatory safety induction", "paraphrase": "no member is permitted to skip it", "zh": "强制安全入门培训 ➔ 任何会员不得跳过", "ruleType": "反义否定"},
                    {"stem": "helmets, gloves, and knee pads", "paraphrase": "protective climbing gear", "zh": "头盔、手套与护膝 ➔ 防护攀岩装备", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.3_d0"),
            },
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心语态翻转与禁止表达四连配（第二组）",
                "pairs": [
                    {"stem": "postpone the opening event", "paraphrase": "put the launch back by a week", "zh": "推迟开幕活动 / 将启动延后一周", "ruleType": "近义替换"},
                    {"stem": "a severe staff shortage", "paraphrase": "too few trained staff are available", "zh": "严重人手短缺（名词短语 ⇄ 形容词主系表）", "ruleType": "词性转换"},
                    {"stem": "items are not permitted", "paraphrase": "rules strictly prohibit those items", "zh": "物品不被允许（被动否定 ⇄ 禁止动词）", "ruleType": "反义否定"},
                    {"stem": "cameras, tripods, and flash units", "paraphrase": "photography equipment", "zh": "相机、三脚架与闪光灯 ➔ 摄影器材", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.3_d1"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "重音提醒：第一空主重音落在首音节，结尾轻读为 /i/；第二空主重音落在第 2 音节（含双写 f），结合“价格实惠”语境准确拼写。",
                "speakText": "Safety training is mandatory for new members, and evening passes remain affordable during your first month.",
                "template": "Safety training is [0] for new members, and evening passes remain [1] during your first month.",
                "expectedWords": ["mandatory", "affordable"],
                "source": self_src("L4.3_d2", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "同义替换槽位预判：卷面题干将录音的 because of 换写为 due to、将 qualified 换写为 trained；空前为 an unexpected、空后接 of，锁定单数抽象名词。",
                "contextBefore": "Weekend classes were delayed due to an unexpected",
                "contextAfter": "of trained swimming coaches.",
                "answers": ["shortage"],
                "speakText": "Weekend classes were delayed because of an unexpected shortage of qualified swimming coaches.",
                "source": self_src("L4.3_d3", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "同义改写槽位预判：卷面将录音的 Updated 换写为 New、将 bottles 换写为 containers；空前为副词 strictly，锁定表示“严禁（= not permitted）”的原形动词。",
                "contextBefore": "New pool rules strictly",
                "contextAfter": "glass containers beside the lanes.",
                "answers": ["prohibit"],
                "speakText": "Updated pool safety rules strictly prohibit glass bottles near the swimming lanes.",
                "source": self_src("L4.3_d4", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "施工人员必须翻新泳池屋顶，因此俱乐部推迟了年度游泳赛。",
                "grammarHint": "因果并列固定语序：原因分句（builders must renovate...）+ , so + 结果分句（the club has postponed...）。",
                "chunks": [
                    "builders must renovate",
                    "the pool roof,",
                    "so the club",
                    "has postponed",
                    "the annual swimming contest",
                ],
                "distractorChunks": ["vacant shortages", "strictly prohibited"],
                "fullSentence": "Builders must renovate the pool roof, so the club has postponed the annual swimming contest.",
                "source": self_src("L4.3_d5"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力核心同义替换词表", "affordable mandatory postpone 雅思听力"],
    },

    # =========================================================================
    # L4.4 (Order 36) — Part 2/3 单选题破局
    # =========================================================================
    {
        "lessonId": "L4.4",
        "stageId": "stage_4",
        "order": 36,
        "skillTag": "listening",
        "title": "Part 2/3 单选题破局：黄金 30 秒审题与原词重现诱饵排雷",
        "subtitle": "审题绝不划重复主语只划『差异谓语限定词』，看穿 initially... actually 反转杀招",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "star3Homework": "通关同义替换快反舱：听力核心单元 3 + 完成单选原词诱饵排雷特训",
        "arenaJumpModule": "paraphrase",
        "source": self_src("L4.4"),
        "slides": [
            {
                "slideId": "L4.4_s1",
                "badge": "核心方法 1/3",
                "headline": "读题黄金 30 秒：只划题干限定词 + 选项差异谓语！",
                "explanation": (
                    "Part 2/3 长单选题审题时间紧，逐字通读根本来不及。极速划词法分两步："
                    "① 题干只划时间、范围与态度限定词（如 MOST / NEXT year / main problem）；"
                    "② 三个选项中重复出现的背景主语不必划，只重重划出各选项的差异谓语动词（如 expanded hours / reduced prices / faced failures），播音时一眼锁定动作方向。"
                ),
                "visualExample": {
                    "sentence": "We initially worried about ticket prices, yet the real issue turned out to be insufficient visitor parking.",
                    "highlights": [
                        {"text": "initially worried", "role": "signal", "label": "初期担忧信号（常见炮灰诱饵预警）"},
                        {"text": "yet", "role": "signal", "label": "核心转折信号词"},
                        {"text": "the real issue", "role": "subject", "label": "后半句主语（真正的问题）"},
                        {"text": "insufficient visitor parking", "role": "signal", "label": "最终落点（访客停车位不足）"},
                    ],
                    "zhTranslation": "我们起初担心门票价格，但真正的问题结果是访客停车位不足。",
                },
                "quickCheck": {
                    "question": "若三个选项开头均为“The café team...”，录音说“Our volunteer team grew quickly, though our kitchen equipment broke down twice.”，划出的哪一组差异谓语对应录音转折后的问题？",
                    "options": [
                        "expanded its weekend hours",
                        "reduced its summer prices",
                        "had kitchen equipment failures",
                    ],
                    "correctIndex": 2,
                    "why": "审题时略过共同主语 The café team，对比三组差异谓语即可一眼锁定 had kitchen equipment failures（对应录音转折词 though 后的 kitchen equipment broke down twice）。",
                },
            },
            {
                "slideId": "L4.4_s2",
                "badge": "核心方法 2/3",
                "headline": "为什么原词一字不差重现的选项往往是干扰项？",
                "explanation": (
                    "单选常见陷阱是把错误选项里的原词直接念出来，但在谓语里加上否定、过去时或反转（如 print adverts stayed within budget）。"
                    "相反，正确选项往往换成同义表达（例如把 stayed open two extra hours every evening 改写成 Longer museum opening times）。"
                ),
                "visualExample": {
                    "sentence": "Our print adverts stayed within budget, whereas museum doors stayed open two extra hours every evening.",
                    "highlights": [
                        {"text": "Our print adverts", "role": "subject", "label": "原词干扰主语（预算并未超支）"},
                        {"text": "stayed", "role": "verb", "label": "前半句谓语动词"},
                        {"text": "whereas", "role": "signal", "label": "对比转折信号"},
                        {"text": "stayed open two extra hours", "role": "signal", "label": "同义替换（对应 Longer museum opening times）"},
                    ],
                    "zhTranslation": "我们的平面广告控制在预算内，而博物馆每天傍晚却多开放了两小时。",
                },
                "quickCheck": {
                    "question": "题干问“What change did the museum introduce this spring?”。结合上方板书例句，应选哪一项？",
                    "options": [
                        "Lower weekend café income",
                        "Longer museum opening times",
                        "Higher school group attendance",
                    ],
                    "correctIndex": 1,
                    "why": "平面广告 stayed within budget 未变化；whereas 后面的 museum doors stayed open two extra hours every evening 同义命中第 2 项。",
                },
            },
            {
                "slideId": "L4.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "双人对话单选防坑：警惕“一方提议 ➔ 另一方否决 ➔ 共同拍板”！",
                "explanation": (
                    "在 Part 3 双人讨论单选中，第一位说话人常先提出方案 A，但紧接着会被搭档用 Actually / Rather than / Instead of 否决或推迟。"
                    "只有等到双方共同确认拍板的行动（如 our immediate priority / let us do that first），才能下笔选答案。"
                ),
                "visualExample": {
                    "sentence": "Instead of updating the online timetable today, printing new visitor leaflets is our immediate priority.",
                    "highlights": [
                        {"text": "Instead of updating the online timetable today", "role": "modifier", "label": "被推迟否决的干扰动作"},
                        {"text": "printing new visitor leaflets", "role": "subject", "label": "动名词主语（真正优先事项）"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "our immediate priority", "role": "signal", "label": "定案表语信号（当务之急）"},
                    ],
                    "zhTranslation": "今天与其更新在线时间表，不如先印制新的访客传单，这是我们眼下的当务之急。",
                },
                "quickCheck": {
                    "question": "双人讨论后准备选定第一步任务，题干问“What will the students work on first?”。根据上方板书例句，两人优先处理哪一项？",
                    "options": [
                        "Printing new leaflets",
                        "Updating the timetable",
                        "Booking a lecture room",
                    ],
                    "correctIndex": 0,
                    "why": "Instead of 后的 updating the online timetable 被否决推迟；immediate priority 对齐题干 first，直接锁定 Printing new leaflets。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "initially",
                "syllables": ["i", "ni", "tial", "ly"],
                "morphemeTip": "4 音节副词，主重音在第 2 音节 /ˈnɪʃ/；意为“起初、最初”，常引导单选前期干扰项",
                "phonetic": "/ɪˈnɪʃəli/",
                "pos": "adv.",
                "zh": "起初，最初",
            },
            {
                "word": "overestimate",
                "syllables": ["o", "ver", "es", "ti", "mate"],
                "morphemeTip": "over(过高) + estimate(估计) ➔ 高估成本、人数或难度（反义词为 underestimate）",
                "phonetic": "/ˌəʊvərˈestɪmeɪt/",
                "pos": "v.",
                "zh": "高估，估计过高",
            },
            {
                "word": "breakthrough",
                "syllables": ["break", "through"],
                "morphemeTip": "break(冲破) + through(穿过) ➔ 重大进展、突破（复合名词，重音在首音节）",
                "phonetic": "/ˈbreɪkθruː/",
                "pos": "n.",
                "zh": "重大进展，突破",
            },
            {
                "word": "insufficient",
                "syllables": ["in", "suf", "fi", "cient"],
                "morphemeTip": "in(不) + sufficient(充足的) ➔ 不足的、不够的（听力常替换 not enough）",
                "phonetic": "/ˌɪnsəˈfɪʃnt/",
                "pos": "adj.",
                "zh": "不足的，不够的",
            },
            {
                "word": "revise",
                "syllables": ["re", "vise"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈvaɪz/；表修订计划或修改文稿，英式亦指复习",
                "phonetic": "/rɪˈvaɪz/",
                "pos": "v.",
                "zh": "修订，修改；复习",
            },
            {
                "word": "unexpected",
                "syllables": ["un", "ex", "pect", "ed"],
                "morphemeTip": "un(未) + expect(预料) + ed ➔ 出乎意料的（录音常解释为 came as a surprise）",
                "phonetic": "/ˌʌnɪkˈspektɪd/",
                "pos": "adj.",
                "zh": "出乎意料的，意外的",
            },
            {
                "word": "priority",
                "syllables": ["pri", "or", "i", "ty"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节 /ˈɒr/；意为“优先事项、当务之急”，对应 what matters most",
                "phonetic": "/praɪˈɒrəti/",
                "pos": "n.",
                "zh": "优先事项，当务之急",
            },
        ],
        "microReading": {
            "title": "科学中心春季特展复盘（Science Centre Exhibition Review）",
            "segments": [
                {"text": "Looking back at our spring energy exhibition,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "staff", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "initially", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "initially"},
                {"text": "worried", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "about", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "insufficient", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "insufficient"},
                {"text": "coat storage near the ground-floor entrance,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "though our enlarged cloakroom handled every group easily.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Local publicity spending stayed well within our set budget.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Yet", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "finance planners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "did", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overestimate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overestimate"},
                {"text": "weekday ticket sales,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which dropped below our spring forecast during rainy March weeks.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "That", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unexpected", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "unexpected"},
                {"text": "dip", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surprised", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the reception team.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "visitor surveys", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "showed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that the real learning", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "breakthrough", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "breakthrough"},
                {"text": "came", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from hands-on solar model tables that ran reliably all term.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Instead of raising weekend prices next autumn,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "managers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "agreed to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "revise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "revise"},
                {"text": "weekday school offers.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Boosting weekday attendance is now our top", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "priority", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "priority"},
                {"text": "before winter school trips restart.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Teachers booking morning slots will receive short activity sheets in advance so classes arrive well prepared.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Weekend families can also reserve guided afternoon tours of our new wind-power hall without paying any extra fee.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Our team believes these practical steps will make every primary school visit much calmer, faster, and far more enjoyable next autumn term.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "回顾我们的春季能源特展，工作人员起初担心一楼入口附近外套存放空间不足，不过扩建后的衣帽间轻松接待了每个团体。本地宣传开支也稳稳控制在既定预算之内。然而财务规划人员确实高估了工作日门票销量，阴雨连绵的三月里门票销量低于春季预测，这一意外下滑让接待团队颇感惊讶。与此同时，访客调查显示，真正的学习突破来自整个学期稳定运行的动手太阳能模型桌。针对明年秋季，管理层同意不提高周末票价，而是修订工作日学校优惠方案。在冬季校园参观重启前，提升工作日到访量如今是我们的头等要务。预约上午时段的教师还会提前收到简短活动单，方便班级做好准备；周末家庭访客还可以免费预约下午的新风能展厅导览，我们的团队相信这些务实举措会让下个秋季学期每次小学参观都更从容顺畅且更有趣味。",
            "comprehensionCheck": {
                "question": "What practical problem did the science centre actually face in spring?",
                "options": [
                    "Weekday ticket sales fell below the spring forecast.",
                    "The solar model tables needed frequent electrical repair.",
                    "Storage room for coats near the entrance was too small.",
                ],
                "correctIndex": 0,
                "explanation": "原文明确写出 “Yet finance planners did overestimate weekday ticket sales, which dropped below our spring forecast during rainy March weeks.”，说明春季实际遇到的难题是工作日门票销量低于预测。",
            },
            "source": self_src("L4.4_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心单选题正确项同义换装四连配",
                "pairs": [
                    {"stem": "our immediate priority", "paraphrase": "what we must handle first", "zh": "眼下的当务之急 / 必须最先处理的事", "ruleType": "近义替换"},
                    {"stem": "an unexpected rise in visits", "paraphrase": "visitor numbers rose unexpectedly", "zh": "参观量意外增长（名词短语 ⇄ 主谓副）", "ruleType": "词性转换"},
                    {"stem": "insufficient parking spaces", "paraphrase": "not enough room for cars", "zh": "停车位不足 ➔ 没有足够空间停放车辆", "ruleType": "反义否定"},
                    {"stem": "coats, umbrellas, and bags", "paraphrase": "items left at the cloakroom", "zh": "外套、雨伞与背包 ➔ 寄存在衣帽间的物品", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.4_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "【黄金 30 秒审题划词】如果三个选项开头都印着“The museum staff...”，请仅点选 2 个单个词（不含冠词与名词），依次对应表示程度的副词和表示动作的谓语动词，并直接以所选的 2 个连续英文原词作为作答依据：",
                "tokens": ["The", "museum", "staff", "seriously", "overestimated", "the", "exhibition", "costs."],
                "targetIndices": [3, 4],
                "explanation": "直接定位题干中的 2 个连续英文原词 seriously overestimated（索引 3 为程度副词，索引 4 为差异谓语动词），其余背景词审题时略过即可。",
                "source": self_src("L4.4_d1"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与弱读提醒：turned out to be 在自然语流中连贯滑读，不定式符号 to 在辅音 /b/ 前弱读为 /tə/；注意紧抓转折词 yet 后重读的负向形容词。",
                "speakText": "We initially worried about ticket prices, yet the real issue turned out to be insufficient parking.",
                "template": "We [0] worried about ticket prices, yet the real issue turned out to be [1] parking.",
                "expectedWords": ["initially", "insufficient"],
                "source": self_src("L4.4_d2", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "双人讨论否决与定案捕手（对应板书 3/3）：当一方提议被 Instead of 否决后，紧抓双方共同认可的空前形容词 immediate 修饰的单数核心名词。",
                "contextBefore": "Instead of printing extra posters, fixing the sound desk is our immediate",
                "contextAfter": "before Saturday, as both partners agreed.",
                "answers": ["priority"],
                "speakText": "Instead of printing extra posters, fixing the sound desk is our immediate priority before Saturday, as both partners agreed.",
                "source": self_src("L4.4_d3", audio_type="synthetic"),
            },
            {
                "kind": "mcq_single",
                "title": "Part 2 长选项单选排雷（城市夏季音乐节复盘采访）",
                "audioScript": [
                    {"speaker": "A", "text": "Joining us today is Clara Ross, director of the City Music Festival. Clara, did afternoon rain or lighting delivery cause the delay on Saturday?"},
                    {"speaker": "B", "text": "We initially worried that heavy rain might stop our opening concert, yet Saturday stayed dry and our outdoor stage lights arrived well ahead of time."},
                    {"speaker": "A", "text": "So what actually held up the first afternoon performance?"},
                    {"speaker": "B", "text": "An unexpected power fault meant our ticket scanners stopped working for twenty minutes at the south entrance, leaving queues outside."},
                    {"speaker": "A", "text": "And what new feature have your managers planned for next summer's event?"},
                    {"speaker": "B", "text": "Instead of moving the stage into the indoor sports hall or changing ticket prices, we have revised our park layout to create a shaded picnic lawn for visiting families."},
                ],
                "questions": [
                    {
                        "prompt": "What caused the delay to Saturday afternoon's opening concert?",
                        "options": [
                            "Heavy rain forced staff to cover the outdoor stage.",
                            "Outdoor stage lights arrived later than planned.",
                            "Ticket scanners failed briefly at the south entrance.",
                        ],
                        "correctIndex": 2,
                        "explanation": "排除 initially worried 的暴雨诱饵与提前到场的舞台灯光（outdoor stage lights arrived well ahead of time）；真正原因 ticket scanners stopped working for twenty minutes at the south entrance 命中第 3 项。",
                    },
                    {
                        "prompt": "What new feature will organisers introduce for next summer's festival?",
                        "options": [
                            "Moving the main outdoor concert into an indoor sports hall.",
                            "Offering reduced early-booking prices for local town residents.",
                            "Creating a shaded picnic lawn for visiting families.",
                        ],
                        "correctIndex": 2,
                        "explanation": "Instead of moving the stage... or changing ticket prices 直接排除前两项原词诱饵；create a shaded picnic lawn for visiting families 精准命中第 3 项。",
                    },
                ],
                "source": self_src("L4.4_d4", audio_type="synthetic"),
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 双人讨论提议与否决单选（校园共享单车方案讨论）",
                "audioScript": [
                    {"speaker": "A", "text": "Marcus, should we place the new student bicycle racks behind the science building? The back path is newly paved and the path lights are bright at night."},
                    {"speaker": "B", "text": "True, the path stays dry even after heavy rain and lighting is fine. When I checked that lane on Tuesday morning, though, delivery vans parked right across the narrow side entrance for hours."},
                    {"speaker": "A", "text": "Right, blocked access is a real headache, so let us drop that site. Should we revise our yearly repair budget first before Thursday's seminar?"},
                    {"speaker": "B", "text": "Actually, Dr. Evans checked our budget numbers yesterday and approved them. Designing colour posters for the student union board is our top priority before Thursday."},
                    {"speaker": "A", "text": "You are right, Marcus. Let us design those colour posters this afternoon and call the bicycle mechanics next week."},
                ],
                "questions": [
                    {
                        "prompt": "Why do Hannah and Marcus reject placing bicycle racks behind the science building?",
                        "options": [
                            "The narrow back path gets muddy in wet weather.",
                            "Delivery vans regularly block the narrow side entrance.",
                            "Evening street lighting beside the building is too dim.",
                        ],
                        "correctIndex": 1,
                        "explanation": "关键短语：parked right across the narrow side entrance（直接停在狭窄侧门前堵住通道）。道路已硬化不泥泞且灯光充足（排除第 1、3 项原词诱饵）；转折词 though 后指出送货货车堵住侧门，两人随即一致放弃该选址，选第 2 项。",
                    },
                    {
                        "prompt": "What task do Hannah and Marcus agree to handle first before Thursday?",
                        "options": [
                            "Designing colour posters for the student union board.",
                            "Revising the yearly repair budget for the bike scheme.",
                            "Visiting local bicycle mechanics to compare tyre prices.",
                        ],
                        "correctIndex": 0,
                        "explanation": "紧盯板书 3/3 双人否决定案套路：Hannah 先提议修订维修预算，但 Marcus 用 Actually 否决（预算已获导师批准）并提出优先设计学生会布告栏彩色海报（Designing colour posters... is our top priority），Hannah 随即赞同拍板，选第 1 项。",
                    },
                ],
                "source": self_src("L4.4_d5", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我们起初高估了门票收入，但真正的问题却是停车空间不足。",
                "grammarHint": "转折并列固定语序：we initially overestimated... , + yet 转折分句 was insufficient...",
                "chunks": [
                    "we initially overestimated",
                    "the ticket income,",
                    "yet the real issue",
                    "was insufficient",
                    "parking space",
                ],
                "distractorChunks": ["revised breakthroughs", "unexpected priority"],
                "fullSentence": "We initially overestimated the ticket income, yet the real issue was insufficient parking space.",
                "source": self_src("L4.4_d6"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 单选题 原词重现陷阱", "Part 3 单选题 审题划关键词技巧"],
    },

    # =========================================================================
    # L4.5 (Order 37) — Part 2/3 多选题与配对题
    # =========================================================================
    {
        "lessonId": "L4.5",
        "stageId": "stage_4",
        "order": 37,
        "skillTag": "listening",
        "title": "Part 2/3 多选题（5选2/7选3）与配对题：时态极性与速记符号法",
        "subtitle": "5 个选项全被提到怎么办？靠『时态卡尺』筛掉过去将来，用简短中文标签稳赢配对题",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "star3Homework": "通关同义替换快反舱：听力核心单元 4 + 完成配对题速记标签实操 3 套",
        "arenaJumpModule": "paraphrase",
        "source": self_src("L4.5"),
        "slides": [
            {
                "slideId": "L4.5_s1",
                "badge": "核心方法 1/3",
                "headline": "听力五选二残酷真相：五个选项都会提到，靠时态与态度卡尺筛真金！",
                "explanation": (
                    "做听力多选题（Choose TWO letters, A–E）不能听见原词就打勾，因为五个选项往往都会出现在对话里。"
                    "必须用两把剪刀筛选：① 时态卡尺——题干问 ALREADY implemented（已实施），录音中说 used to be（过去曾是）或 postponed until next term（下学期才做）全部淘汰；"
                    "② 态度卡尺——说话人明确说 dropped the idea / decided to omit 的直接排除。"
                ),
                "visualExample": {
                    "sentence": "We have already implemented online lab booking, whereas extending library hours was postponed until next term.",
                    "highlights": [
                        {"text": "have already implemented", "role": "verb", "label": "现在完成时铁证（已落地实施）"},
                        {"text": "online lab booking", "role": "object", "label": "已实施项目宾语"},
                        {"text": "whereas", "role": "signal", "label": "对比分流信号"},
                        {"text": "was postponed until next term", "role": "signal", "label": "推迟到下学期（尚未实施，淘汰）"},
                    ],
                    "zhTranslation": "我们已经实施了在线实验室预约，而延长图书馆开放时间则被推迟到了下学期。",
                },
                "quickCheck": {
                    "question": "对话里提到三门课程：“Coastal Geography used to be compulsory, though students may opt out now; River Ecology starts next autumn; Urban History is compulsory this term.” 题干问本学期必修课，应选哪一门？",
                    "options": [
                        "Coastal Geography",
                        "Urban History",
                        "River Ecology",
                    ],
                    "correctIndex": 1,
                    "why": "Coastal Geography 属于过去曾必修（used to be）且现在可选择退出（opt out），River Ecology 属于明年秋季才开设；只有 Urban History 明确符合本学期必修。",
                },
            },
            {
                "slideId": "L4.5_s2",
                "badge": "核心方法 2/3",
                "headline": "Part 2/3 配对题铁律：题干原词报幕，选项箱高度同义换血！",
                "explanation": (
                    "听力配对题上方是包含 5–7 条评价的选项箱（A–G），下方是按顺序出现的具体书名或地名。"
                    "牢记分工规律：① 下方题干的专名在录音里按顺序原词报幕，帮你紧跟题号不丢失；"
                    "② 上方选项箱绝不原样复读，而是高度同义改写（例如把 contains inaccurate data 改说成 half its numbers are wrong，或把 opening chapters are far too long 改写成“章节过于冗长”）。"
                ),
                "visualExample": {
                    "sentence": "As for the Coastal Geology textbook, its map data tables are clear and accurate, though several opening chapters are far too long.",
                    "highlights": [
                        {"text": "As for the Coastal Geology textbook", "role": "signal", "label": "题干专名原词报幕"},
                        {"text": "its map data tables", "role": "subject", "label": "主句主语"},
                        {"text": "though", "role": "signal", "label": "评价重心转折词"},
                        {"text": "are far too long", "role": "signal", "label": "核心负向评价（章节过于冗长）"},
                    ],
                    "zhTranslation": "至于《海岸地质学》教材，它的地图数据表清晰准确，不过开头几章实在太长了。",
                },
                "quickCheck": {
                    "question": "配对题题干为“Coastal Geology textbook”，听完上方板书例句，该书的缺点对应选项箱中哪一条简短概括？",
                    "options": [
                        "章节过于冗长",
                        "改为强制必修",
                        "地图数据有误",
                    ],
                    "correctIndex": 0,
                    "why": "前半句 map data tables are clear and accurate 排除了地图数据有误，转折词 though 后面的 several opening chapters are far too long 精准对应“章节过于冗长”。",
                },
            },
            {
                "slideId": "L4.5_s3",
                "badge": "考场提速 3/3",
                "headline": "防眼花神技：播音前给选项箱标四字中文标签，边听边速记！",
                "explanation": (
                    "做配对题时，如果在播音中途低头逐行阅读七条长英文选项，极易看花眼并漏听下一题。"
                    "提速两步法：① 播音前用 25 秒把 A–E 每条长选项压缩成 4 字中文标签写在旁边（如“案例详实”“结构紧凑”“通俗易懂”）；"
                    "② 播音时只盯中文标签或直接在题干旁速记关键词，等音频停顿再回填对应字母。"
                ),
                "visualExample": {
                    "sentence": "The Field Manual avoids technical terms and includes rich, practical case studies from real coastal surveys.",
                    "highlights": [
                        {"text": "The Field Manual", "role": "subject", "label": "题干书名原词报幕"},
                        {"text": "avoids", "role": "verb", "label": "谓语动词 1"},
                        {"text": "technical terms", "role": "object", "label": "宾语 1（专业术语）"},
                        {"text": "rich, practical case studies", "role": "signal", "label": "核心好评（对应标签“案例详实”）"},
                    ],
                    "zhTranslation": "《野外手册》避免了生涩专业术语，并包含来自真实海岸调查的丰富实用案例研究。",
                },
                "quickCheck": {
                    "question": "播音前你给选项箱标好了三个四字中文速记标签。听到板书例句后半句“rich, practical case studies from real coastal surveys”时，应先对应哪一个标签？",
                    "options": [
                        "案例详实",
                        "结构紧凑",
                        "通俗易懂",
                    ],
                    "correctIndex": 0,
                    "why": "例句后半句 rich, practical case studies from real coastal surveys 突出真实丰富的案例研究，精准对应四字中文速记标签“案例详实”。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "inaccurate",
                "syllables": ["in", "ac", "cu", "rate"],
                "morphemeTip": "in(不) + accurate(准确的) ➔ 不准确的、有错误的（配对题常替换 wrong / unreliable）",
                "phonetic": "/ɪnˈækjərət/",
                "pos": "adj.",
                "zh": "不准确的，有误的",
            },
            {
                "word": "concise",
                "syllables": ["con", "cise"],
                "morphemeTip": "2 音节形容词，主重音在第 2 音节 /ˈsaɪs/；意为“简明扼要的”，反义词为 lengthy",
                "phonetic": "/kənˈsaɪs/",
                "pos": "adj.",
                "zh": "简明的，简洁的",
            },
            {
                "word": "accessible",
                "syllables": ["ac", "ces", "si", "ble"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈses/；注意双写 c 与双写 s，既指交通便利，也指内容通俗易懂",
                "phonetic": "/əkˈsesəbl/",
                "pos": "adj.",
                "zh": "易到达的；通俗易懂的",
            },
            {
                "word": "compulsory",
                "syllables": ["com", "pul", "so", "ry"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈpʌl/；选课听力高频词，意为“必修的、强制的”",
                "phonetic": "/kəmˈpʌlsəri/",
                "pos": "adj.",
                "zh": "必修的，强制的",
            },
            {
                "word": "omit",
                "syllables": ["o", "mit"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈmɪt/；意为“省去、删去、略过”（过去式双写 t：omitted）",
                "phonetic": "/əˈmɪt/",
                "pos": "v.",
                "zh": "省略，删去，遗漏",
            },
            {
                "word": "extend",
                "syllables": ["ex", "tend"],
                "morphemeTip": "ex(向外) + tend(伸展) ➔ 延长截止日期或开放时间，也可指扩建场地",
                "phonetic": "/ɪkˈstend/",
                "pos": "v.",
                "zh": "延长；扩大，扩建",
            },
            {
                "word": "practical",
                "syllables": ["prac", "ti", "cal"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈpræk/；意为“实用的、注重实操的”，反义词为 theoretical",
                "phonetic": "/ˈpræktɪkl/",
                "pos": "adj.",
                "zh": "实用的，切合实际的",
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈɪm/；意为“正式实施、执行计划”（= put into practice）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，执行，落实",
            },
        ],
        "microReading": {
            "title": "环境科学系野外课程与教材通知（Fieldwork Module Update）",
            "segments": [
                {"text": "Welcome back, second-year environmental science students.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Since Monday,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our teaching committee", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has voted to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "several fieldwork improvements", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "based on last spring's student survey.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the thick Soil Lab Workbook", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "used to be", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "compulsory", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "compulsory"},
                {"text": "for every ecology student.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Now, however,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "may", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "omit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "omit"},
                {"text": "its last three chapters", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "because several water charts are", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inaccurate.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "inaccurate"},
                {"text": "Instead of assigning long theory books,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tutors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now recommend", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Dr. Bell's", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concise", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "concise"},
                {"text": "river guide.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "It explains water testing in", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accessible", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accessible"},
                {"text": "language and offers", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "practical", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "practical"},
                {"text": "field checklists for river trips.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "We have also opened an online booking page so teams can reserve water kits two days ahead.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Finally, if travel funding grows next summer,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the department", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "might", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "extend"},
                {"text": "the coastal camp", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from seven days to ten.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Please upload your weekly stream temperature notes to the shared folder on Monday mornings before ten o'clock.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Assistants used to hold help sessions on Wednesday lunchtimes, though those clinics have moved to next month once Room 204 reopens.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During those future sessions, you can check your water-testing instruments and practise reading clear stream maps with senior helpers.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Anyone with timetable clashes should speak to the course office before the first river trip begins next Monday.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "欢迎回来，环境科学系大二同学们。自本周一以来，教学委员会根据去年春季的学生调查投票决定实施几项野外课程改进。首先，厚重的《土壤实验练习册》过去曾是每位生态学学生的必修材料，但现在学生可以略去最后三章，因为其中几幅水文图表并不准确。导师们不再指定长篇理论书籍，而是推荐贝尔博士编写的简明河流指南——它用通俗易懂的语言讲解水质检测，并提供实用的野外核查清单。我们还开通了在线预约页面，方便各组提前两天预订水质工具包。最后，如果明年夏天差旅经费增加，系里可能会将海岸露营从七天延长至十天。请在每周一上午十点前将每周溪流水温记录上传至共享文件夹；助教过去常在每周三午休开设答疑，但这些辅导已改到下月 204 室重新开放后再开展，届时大家可以检查水质仪器并与高年级助手练习阅读清晰的溪流地图；若有课表冲突，请在下周一首次河岸实习前联系课程办公室。",
            "comprehensionCheck": {
                "question": "根据通知内容，下列哪一项安排符合本学期的现行规定？",
                "options": [
                    "The coastal camp runs for ten days in June.",
                    "Assistants hold help sessions on Wednesday lunchtimes.",
                    "Students upload weekly stream notes on Monday mornings.",
                ],
                "correctIndex": 2,
                "explanation": "原文明确写出 “Please upload your weekly stream temperature notes to the shared folder on Monday mornings before ten o'clock.”；露营延长是明年夏天的假设，周三午休答疑则属于过去安排并已改期到下个月。",
            },
            "source": self_src("L4.5_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心配对题选项箱同义改写四连配",
                "pairs": [
                    {"stem": "written in accessible language", "paraphrase": "easy for beginners to understand", "zh": "语言通俗易懂 / 初学者容易理解", "ruleType": "近义替换"},
                    {"stem": "decided to omit chapter four", "paraphrase": "the omission of section four", "zh": "决定删去第四章（动宾 ⇄ 名词短语）", "ruleType": "词性转换"},
                    {"stem": "contains inaccurate figures", "paraphrase": "numbers are not reliable", "zh": "包含有误数据 ➔ 数字并不可靠", "ruleType": "反义否定"},
                    {"stem": "checklists, maps, and water kits", "paraphrase": "practical fieldwork tools", "zh": "清单、地图与水质工具包 ➔ 实用野外工具", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.5_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "【多选题审题锁时态与要求】请仅点选 2 个单个词（不含冠词与名词），依次对应表示“目前/当前”的时间副词和表示“必修/强制”的形容词，并直接以所选的 2 个英文原词作为作答依据：",
                "tokens": ["Which", "TWO", "modules", "are", "currently", "compulsory", "for", "new", "students?"],
                "targetIndices": [4, 5],
                "explanation": "直接定位题干中两个核心英文原词：时间副词 currently（索引 4）筛掉过去或未来干扰项，形容词 compulsory（索引 5）筛掉选修项目。",
                "source": self_src("L4.5_d1"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "同化与对比重音提醒：used to be 中词尾 /d/ 清化合并读作 /ˈjuːstə bi/；转折词 whereas 后的时间词 now 明显重读以突出今昔对比。",
                "speakText": "The evening workshop used to be compulsory, whereas now tutors advise us to omit repeated sections.",
                "template": "The evening workshop used to be [0], whereas now tutors advise us to [1] repeated sections.",
                "expectedWords": ["compulsory", "omit"],
                "source": self_src("L4.5_d2", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "第四阶多口音精听训练——真实澳大利亚英语人声（Mozilla Common Voice 17.0）：雅思听力常含澳洲口音，注意澳音尾词 slow 的双元音滑移，以及两个表示“网络”与“连接”的日常核心名词。",
                "speakText": "His internet connection was too slow.",
                "template": "His [0] [1] was too slow.",
                "expectedWords": ["internet", "connection"],
                "audioType": "human",
                "humanAudioClip": {
                    "clipId": "common_voice_en_111596",
                    "accent": "Australian English",
                    "localAudio": "scripts/resources/fetch/cache/common_voice/clips/australia_common_voice_en_111596.wav",
                },
                "source": cv_src("common_voice_en_111596"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "速记标签与语法槽位预判：空前有程度副词 genuinely、空后紧跟不可数名词 language，锁定对应标签“通俗易懂”的形容词。",
                "contextBefore": "Unlike dense academic articles, this guide explains data charts in genuinely",
                "contextAfter": "language for new learners.",
                "answers": ["accessible"],
                "speakText": "Unlike dense academic articles, this guide explains data charts in genuinely accessible language for new learners.",
                "source": self_src("L4.5_d4", audio_type="synthetic"),
            },
            {
                "kind": "mcq_multi",
                "title": "Part 2/3 五选二时态卡尺多选（大学图书馆秋季已落地服务改革）",
                "audioScript": [
                    {"speaker": "A", "text": "Mrs. Baker, before our new students attend the welcome talk, could you clarify which library changes have already been implemented this term?"},
                    {"speaker": "B", "text": "Of course, Sam. Many students asked about opening an online booking page for quiet rooms, though our technical office postponed that site until next spring."},
                    {"speaker": "A", "text": "Right, so room bookings stay at the desk for now. What about extending weekend café service and the concise two-page reading leaflet?"},
                    {"speaker": "B", "text": "We dropped the plan to extend weekend café service because of low staff numbers, and we decided to omit the concise two-page reading leaflet from the printed library handbook until next term."},
                    {"speaker": "A", "text": "Got it. So the two changes actually running right now are adding extra group study tables on the third floor and setting up self-service printing desks near the exit?"},
                    {"speaker": "B", "text": "Exactly. Both of those went live on Monday morning."},
                ],
                "prompt": "Which TWO library changes have ALREADY been implemented this term?",
                "options": [
                    "Adding extra group study tables on the third floor",
                    "Opening an online booking page for quiet rooms",
                    "Extending weekend café service until eight o'clock",
                    "Offering a concise two-page reading leaflet",
                    "Setting up self-service printing desks near the exit",
                ],
                "correctIndices": [0, 4],
                "choose": 2,
                "explanation": "五个选项均为务实改进，靠时态与态度卡尺精准筛选：在线预约页面推迟至明年春季（淘汰 B）；周末咖啡延长计划因人手不足放弃（淘汰 C）；两页简明阅读指引已从本学期手册略去、下学期再推（淘汰 D）；唯有三楼新增小组自习桌（A）与出口自助打印台（E）已于周一正式启用。",
                "source": self_src("L4.5_d5", audio_type="synthetic"),
            },
            {
                "kind": "matching",
                "title": "Part 3 书单评价速记标签配对（地理系气候研究参考书目）",
                "audioScript": [
                    {"speaker": "A", "text": "Owen, have you checked the three reference books on our city climate reading list yet?"},
                    {"speaker": "B", "text": "Yes, I started with the Urban Weather Atlas. The colour maps look neat, though almost half of its rainfall tables are inaccurate."},
                    {"speaker": "A", "text": "Good to know. I read the Field Survey Handbook last night and loved how it avoids technical terms. Even total beginners can follow the step-by-step instructions easily."},
                    {"speaker": "B", "text": "Sounds helpful. What did you think of the City Planning Reader?"},
                    {"speaker": "A", "text": "The opening summary is well written, yet most of its case studies focus mainly on small rural towns rather than major cities, so it misses our urban topic."},
                ],
                "items": ["Urban Weather Atlas", "Field Survey Handbook", "City Planning Reader"],
                "options": [
                    "It explains complex methods in clear, simple language.",
                    "It includes detailed colour photographs of major streets.",
                    "It focuses mainly on small rural towns rather than cities.",
                    "It relies on rainfall tables that contain clear errors.",
                    "It provides helpful budget examples for student projects.",
                ],
                "answer": [3, 0, 2],
                "explanation": "先给选项箱标 4 字中文标签（A 通俗易懂 / B 实拍彩图 / C 偏重乡村 / D 数据有误 / E 预算范例）。听题干书名原词报幕：Urban Weather Atlas 对应 rainfall tables are inaccurate（选 D）；Field Survey Handbook 对应 avoids technical terms... beginners can follow... easily（选 A）；City Planning Reader 对应 focus mainly on small rural towns rather than major cities（选 C）。",
                "source": self_src("L4.5_d6", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "旧教材包含不准确的数据，因此导师们现在推荐这本简明且通俗易懂的指南。",
                "grammarHint": "因果并列固定语序：原因分句（...contains inaccurate figures,）+ so 结果分句（tutors now recommend...）。",
                "chunks": [
                    "the old textbook",
                    "contains inaccurate figures,",
                    "so tutors now recommend",
                    "this concise",
                    "and accessible guide",
                ],
                "distractorChunks": ["compulsory omissions", "extended next summer"],
                "fullSentence": "The old textbook contains inaccurate figures, so tutors now recommend this concise and accessible guide.",
                "source": self_src("L4.5_d7"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 配对题 速记标签", "雅思听力 多选题 5选2 时态陷阱"],
    },

    # =========================================================================
    # L4.6 (Order 38) — Part 3 学术双人/三人讨论
    # =========================================================================
    {
        "lessonId": "L4.6",
        "stageId": "stage_4",
        "order": 38,
        "skillTag": "listening",
        "title": "Part 3 学术双人/三人讨论：赞同、委婉质疑与推翻语气词",
        "subtitle": "听懂英国学术圈『先肯定再委婉反驳』的礼貌套路，秒判学生与导师谁最终拍板",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "star3Homework": "巩固听力拼写「校园研究与自然生态」学术讨论词 + 完成 Part 3 态度判别精听 4 篇",
        "arenaJumpModule": "listening",
        "source": self_src("L4.6"),
        "slides": [
            {
                "slideId": "L4.6_s1",
                "badge": "核心方法 1/3",
                "headline": "Part 3 核心考法：听清角色分工与导师的英式委婉否定！",
                "explanation": (
                    "Part 3 通常为 2–4 人学术讨论（如两名学生与导师商量课题）。开播前必须绑定人名与观点。"
                    "英国导师很少直接说“你错了”，而是先礼貌肯定（I see your point / I appreciate your effort），随后用 yet / though 引出委婉否定（如 overly ambitious 意指“摊子铺太大，期限内做不完”）。"
                ),
                "visualExample": {
                    "sentence": "I see your point, Leo, yet interviewing staff at twelve hospitals in two weeks sounds overly ambitious.",
                    "highlights": [
                        {"text": "I see your point, Leo", "role": "signal", "label": "英式礼貌缓冲垫（后文准备转折反驳）"},
                        {"text": "yet", "role": "signal", "label": "真实态度反转词"},
                        {"text": "interviewing staff at twelve hospitals in two weeks", "role": "subject", "label": "动名词主语（原定方案）"},
                        {"text": "overly ambitious", "role": "signal", "label": "委婉否定核心词（规模过大难以完成）"},
                    ],
                    "zhTranslation": "我理解你的想法，利奥，但在两周内访谈十二家医院的工作人员听起来规模过大难以完成。",
                },
                "quickCheck": {
                    "question": "三人开题研讨中：学生 Leo White 说“Let's interview staff at twelve hospitals in two weeks.”；搭档 Maya Chen 说“I'll prepare the contact list.”；导师 Owen Park 说“I see your point, Leo, yet that sounds overly ambitious.”。哪一位发言人对原计划提出了委婉否定？",
                    "options": [
                        "Leo White",
                        "Owen Park",
                        "Maya Chen",
                    ],
                    "correctIndex": 1,
                    "why": "Owen Park 先礼貌缓冲 I see your point，随即用 yet... overly ambitious 委婉指出两周访谈十二家医院的计划过于庞大，表达了委婉否定。",
                },
            },
            {
                "slideId": "L4.6_s2",
                "badge": "核心方法 2/3",
                "headline": "委婉质疑信号 vs 强烈赞同信号：千万别被 couldn't 骗了！",
                "explanation": (
                    "Part 3 必须条件反射区分三类语气信号：① 委婉质疑/反对：I'm not entirely convinced（不太信服）、I remain dubious about（持怀疑态度）、Wouldn't it be wiser to...（反问委婉建议改方案）；"
                    "② 姑且认可/勉强接受：Fair enough（行吧、算你说得有理）；③ 强烈赞同：Spot on、You make a valid point、以及最高级赞同 I couldn't agree more（否定比较级 = 100% 完全赞成！）。"
                ),
                "visualExample": {
                    "sentence": "I couldn't agree with you more. Let's narrow our study down to three local clinics.",
                    "highlights": [
                        {"text": "I couldn't agree with you more", "role": "signal", "label": "最高级赞同信号（100% 完全赞成）"},
                        {"text": "narrow", "role": "verb", "label": "核心动词（缩小范围 narrow down）"},
                        {"text": "our study", "role": "object", "label": "宾语（我们的研究）"},
                        {"text": "to three local clinics", "role": "modifier", "label": "缩减后的范围目标"},
                    ],
                    "zhTranslation": "我再同意你不过了。咱们把研究范围缩小到三家本地诊所吧。",
                },
                "quickCheck": {
                    "question": "女生提议删掉论文里的背景注释章节，男生回答“I couldn't agree with you more!” 此时男生的态度是哪一项？",
                    "options": [
                        "完全赞同删掉该节",
                        "希望保留背景注释",
                        "打算请导师来决定",
                    ],
                    "correctIndex": 0,
                    "why": "I couldn't agree with you more 字面意为“我不可能再更同意你了”，即完全达成共识，100% 赞同删掉该章节。",
                },
            },
            {
                "slideId": "L4.6_s3",
                "badge": "考场避坑 3/3",
                "headline": "双人拉锯后的第三种结局：各退一步达成折中妥协（Compromise）！",
                "explanation": (
                    "Part 3 中两人意见不同时，不一定是一方彻底说服另一方，也常出现各退一步达成折中方案（reach a compromise / meet halfway）。"
                    "因此做 Part 3 单选题切忌半途抢答，务必耐心听到该话题收尾时双方共同确认的最终定案。"
                ),
                "visualExample": {
                    "sentence": "Since Maya remained dubious about railway stations, both students reached a compromise and surveyed people outside the campus dining hall.",
                    "highlights": [
                        {"text": "remained dubious about railway stations", "role": "signal", "label": "被质疑否决的初始地点"},
                        {"text": "both students", "role": "subject", "label": "主句主语"},
                        {"text": "reached", "role": "verb", "label": "谓语动词"},
                        {"text": "a compromise", "role": "object", "label": "最终折中方案宾语"},
                    ],
                    "zhTranslation": "由于玛雅对在火车站调研存疑，两名学生达成了折中方案，改在校园食堂门前开展调查。",
                },
                "quickCheck": {
                    "question": "利奥原本想去市中心火车站发问卷，玛雅希望去社区公共图书馆。根据上方板书例句，两人各退一步后最终选定的调研地点是哪里？",
                    "options": [
                        "市中心火车站",
                        "社区公共图书馆",
                        "校园食堂门前",
                    ],
                    "correctIndex": 2,
                    "why": "板书例句明确说明玛雅对火车站存疑，随后两人达成折中方案并选择在 campus dining hall（校园食堂门前）开展调研。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "ambitious",
                "syllables": ["am", "bi", "tious"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈbɪʃ/；Part 3 常用来委婉指研究计划过于庞大、难以按期完成",
                "phonetic": "/æmˈbɪʃəs/",
                "pos": "adj.",
                "zh": "有雄心的；规模过大的",
            },
            {
                "word": "convinced",
                "syllables": ["con", "vinced"],
                "morphemeTip": "2 音节形容词，主重音在第 2 音节 /ˈvɪnst/；听力常考 not entirely convinced 表示不太信服",
                "phonetic": "/kənˈvɪnst/",
                "pos": "adj.",
                "zh": "确信的，信服的",
            },
            {
                "word": "dubious",
                "syllables": ["du", "bi", "ous"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈdjuː/；意为“半信半疑的、拿不准的”，同义于 doubtful",
                "phonetic": "/ˈdjuːbiəs/",
                "pos": "adj.",
                "zh": "怀疑的，拿不准的",
            },
            {
                "word": "approve",
                "syllables": ["ap", "prove"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈpruːv/；注意双写 p，指导师批准方案（名词 approval）",
                "phonetic": "/əˈpruːv/",
                "pos": "v.",
                "zh": "批准，赞成，认可",
            },
            {
                "word": "compromise",
                "syllables": ["com", "pro", "mise"],
                "morphemeTip": "3 音节词，主重音在首音节 /ˈkɒm/；固定搭配 reach a compromise 表示双方各退一步达成折中方案",
                "phonetic": "/ˈkɒmprəmaɪz/",
                "pos": "n./v.",
                "zh": "妥协，折中方案；折中",
            },
            {
                "word": "valid",
                "syllables": ["val", "id"],
                "morphemeTip": "val(有力量价值) + id(形容词后缀) ➔ 论点站得住脚的、有道理的；证件有效的",
                "phonetic": "/ˈvælɪd/",
                "pos": "adj.",
                "zh": "有根据的，站得住脚的；有效的",
            },
            {
                "word": "narrow",
                "syllables": ["nar", "row"],
                "morphemeTip": "2 音节词，主重音在首音节 /ˈnær/；作动词常搭配 down（narrow down the scope = 缩小研究范围）",
                "phonetic": "/ˈnærəʊ/",
                "pos": "v./adj.",
                "zh": "缩小；狭窄的",
            },
            {
                "word": "questionnaire",
                "syllables": ["ques", "tion", "naire"],
                "morphemeTip": "3 音节名词，主重音在末音节 /ˈneə/；Part 3 高频必拼词，牢记中间双写 n 与结尾 -aire",
                "phonetic": "/ˌkwestʃəˈneə(r)/",
                "pos": "n.",
                "zh": "调查问卷",
            },
        ],
        "microReading": {
            "title": "护理学毕业课题指导研讨（Nursing Project Supervision）",
            "segments": [
                {"text": "For their final-year nursing project,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Leo", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "first wrote", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a fifty-item printed", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "questionnaire", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "questionnaire"},
                {"text": "on shift tiredness across twelve city hospitals.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "At Tuesday's meeting, however,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Dr. Green", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "praised", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his clear effort", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "yet", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warned", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that checking six hundred paper forms seemed overly", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambitious", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "ambitious"},
                {"text": "within their six-week deadline.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Research partner Maya", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "was not fully", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "convinced", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "convinced"},
                {"text": "by postal forms either.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "She", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remained", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dubious", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "dubious"},
                {"text": "because buying six hundred postal stamps for mailed envelopes would quickly exceed their small student budget.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Wouldn't it be wiser, she asked, to test a ten-question tablet form during afternoon shift changes instead?", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Seeing Maya's", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "valid", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "valid"},
                {"text": "point,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Leo", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "readily agreed to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "narrow", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "narrow"},
                {"text": "their study", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to three nearby clinics.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Once the pair reached this", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "compromise", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "compromise"},
                {"text": "and added a ten-person trial,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Dr. Green", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "agreed to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "approve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "approve"},
                {"text": "their research form", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before Friday.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "She also suggested adding one short comment box beside each score so senior nurses could note specific shift problems.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Leo prepared the tablet layout that evening while Maya emailed the three clinic managers to arrange short Tuesday briefings.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Both students left the room feeling relieved that cutting their sample early saved weeks of printing and data entry.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "为了大四护理学毕业课题，利奥起初写了一份涉及十二家城市医院轮班疲劳情况的五十题纸质调查问卷。然而在周二的讨论会上，格林博士肯定了他的努力，却提醒说在六周截止期内整理六百份纸质问卷显得过于庞大。搭档玛雅对邮寄表格也不太信服，她之所以存疑，是因为给邮寄信封购买六百张邮票会迅速超出他们有限的学生预算。她反问道：改在下午交接班时测试一份十道题的平板表单，难道不是更明智吗？利奥认可玛雅站得住脚的观点，欣然同意将研究范围缩小到附近三家诊所。两人达成这一折中方案并加入十人试测后，格林博士同意在周五前批准他们的研究方案表。她还建议在每项数字评分旁增加一个简短留言框，方便资深护士说明具体的排班问题；利奥当晚排版了平板界面，玛雅则发邮件联系了三家诊所主管预约周二的简短说明会，两人如释重负地离开研讨室，庆幸及早缩减样本省去了数周的印刷与录入工作。",
            "comprehensionCheck": {
                "question": "Why did Maya doubt the plan to mail printed forms to twelve hospitals?",
                "options": [
                    "She doubted whether tired nurses would mail forms back.",
                    "She worried that postal stamps would exceed their budget.",
                    "She felt waiting for mail replies would take too long.",
                ],
                "correctIndex": 1,
                "explanation": "原文明确写出 “She remained dubious because buying six hundred postal stamps for mailed envelopes would quickly exceed their small student budget.”，说明玛雅担心邮票费用超出预算。",
            },
            "source": self_src("L4.6_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心 Part 3 学术语气与潜台词四连配",
                "pairs": [
                    {"stem": "make a valid argument", "paraphrase": "raise a well-founded point", "zh": "提出站得住脚的合理观点", "ruleType": "近义替换"},
                    {"stem": "remain dubious about", "paraphrase": "express concerns about accuracy", "zh": "对……持怀疑态度（系表 ⇄ 动宾）", "ruleType": "词性转换"},
                    {"stem": "I couldn't agree more", "paraphrase": "completely share the same view", "zh": "我再同意不过了 ➔ 完全赞同同一观点", "ruleType": "反义否定"},
                    {"stem": "phone calls, mail, and tablet forms", "paraphrase": "data collection methods", "zh": "电话、邮寄与平板表单 ➔ 数据收集方式", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.6_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与语调提醒：sounds overly 中词尾浊擦音 /z/ 与后词词首双元音 /əʊ/ 辅元连读；转折词 yet 后评价词携带明显重音。",
                "speakText": "I see your point, Leo, yet surveying staff at twelve hospitals sounds overly ambitious, so we should narrow our focus.",
                "template": "I see your point, Leo, yet surveying staff at twelve hospitals sounds overly [0], so we should [1] our focus.",
                "expectedWords": ["ambitious", "narrow"],
                "source": self_src("L4.6_d1", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "真实英格兰英语人声训练（Mozilla Common Voice 17.0）：语境提示（questioned whether = 怀疑自己是否……）。第一空为表示“肯定地、确定地”的 B2 副词（注意拼写不含字母 a）；第二空为表示“高效的”的 B2 形容词（注意双写 f）。",
                "speakText": "I definitely had moments where I questioned whether I would ever become efficient.",
                "template": "I [0] had moments where I questioned whether I would ever become [1].",
                "expectedWords": ["definitely", "efficient"],
                "audioType": "human",
                "humanAudioClip": {
                    "clipId": "common_voice_en_533048",
                    "accent": "England English",
                    "localAudio": "scripts/resources/fetch/cache/common_voice/clips/uk_common_voice_en_533048.wav",
                },
                "source": cv_src("common_voice_en_533048"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与弱读提醒：make a 发生辅元连读 /meɪkə/；第一空词尾浊塞音 /d/ 与紧随其后的 argument 词首元音顺滑连读。",
                "speakText": "You make a valid argument, Maya, so I'm happy to approve your revised questionnaire.",
                "template": "You make a [0] argument, Maya, so I'm happy to [1] your revised questionnaire.",
                "expectedWords": ["valid", "approve"],
                "source": self_src("L4.6_d3", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "学术工具名词预判：空前有不定冠词加修饰语 a revised，空后接介词 on，语法槽位锁定单数可数调研工具名词（注意双写 n）。",
                "contextBefore": "Both students agreed to test a revised",
                "contextAfter": "on twenty clinic patients first.",
                "answers": ["questionnaire"],
                "speakText": "Both students agreed to test a revised questionnaire on twenty clinic patients first.",
                "source": self_src("L4.6_d4", audio_type="synthetic"),
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 三人开题与折中方案单选（城市骑行安全课题讨论）",
                "audioScript": [
                    {"speaker": "A", "text": "Come in, Ben and Sarah. I've read your draft plan on city cycling safety. Ben, tell me about comparing daily riders across ten flat districts."},
                    {"speaker": "B", "text": "We have six weeks, Dr. Adams, and all ten areas have similar flat roads, so I thought surveying riders across those lanes would give us rich data."},
                    {"speaker": "A", "text": "Your six-week schedule and flat road layout are both fine, Ben. My main concern is that your student approval form still needs extra safety details before anyone stands near busy junctions."},
                    {"speaker": "C", "text": "Good point. Ben wanted to interview riders during the early morning rush, while I preferred quiet Sunday afternoons. What if we meet halfway and interview cyclists during weekday lunch hours at three quiet junctions?"},
                    {"speaker": "B", "text": "Fair enough, Sarah. Let's reach a compromise and interview cyclists during weekday lunch hours instead."},
                    {"speaker": "A", "text": "Much cleaner design. Add those safety details to your approval form tomorrow and I'll sign it right away."},
                ],
                "questions": [
                    {
                        "prompt": "What is Dr. Adams's main concern about Ben's original cycling proposal?",
                        "options": [
                            "Five hundred rider interviews may take too many weeks.",
                            "The student approval form needs extra safety details.",
                            "Different hill slopes across districts could affect results.",
                        ],
                        "correctIndex": 1,
                        "explanation": "导师先明确排除了时间与坡度问题（six-week schedule and flat road layout are both fine），随即指出学生审批表仍需补充路口访谈安全细节（your student approval form still needs extra safety details），锁定第 2 项。",
                    },
                    {
                        "prompt": "What compromise do Ben and Sarah finally agree on for collecting data?",
                        "options": [
                            "Interviewing cyclists during weekday lunch hours.",
                            "Counting bicycle traffic at busy evening junctions.",
                            "Collecting weekly ride diaries from local cycling clubs.",
                        ],
                        "correctIndex": 0,
                        "explanation": "Ben 想选早高峰、Sarah 想选周日下午，Sarah 提出折中方案 meet halfway and interview cyclists during weekday lunch hours，随后 Ben 回应 Let's reach a compromise 拍板一致，选第 1 项。",
                    },
                ],
                "source": self_src("L4.6_d5", audio_type="synthetic"),
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 三人文献与实地研讨单选（社区农贸市场消费习惯研究）",
                "audioScript": [
                    {"speaker": "A", "text": "Liam and Chloe, let's check your local food market report before Saturday's visit. How is Section Two looking?"},
                    {"speaker": "C", "text": "Honestly, Professor Clark, our draft has too many old weather tables in Section Two. I think we should replace them with shopper age charts."},
                    {"speaker": "B", "text": "I couldn't agree with you more, Chloe! Shopper age charts are much more relevant. Should we hire a video team or travel to six weekend markets across the county?"},
                    {"speaker": "A", "text": "Hold on. Hiring a video crew will use up your whole trip budget, and six distant markets in one day is too rushed. Wouldn't it be wiser to record short voice notes with stall owners at the town square market on Saturday?"},
                    {"speaker": "C", "text": "That's a good idea, Professor. Short voice notes are quick for busy sellers."},
                    {"speaker": "B", "text": "Agreed. Let's record brief voice notes at the town square on Saturday morning."},
                ],
                "questions": [
                    {
                        "prompt": "On which report edit do Liam and Chloe agree immediately?",
                        "options": [
                            "Adding more colour photographs of weekend fruit stalls.",
                            "Moving the shopper budget figures to the final appendix.",
                            "Replacing old weather tables with shopper age charts.",
                        ],
                        "correctIndex": 2,
                        "explanation": "Chloe 提议用购物者年龄图表替换旧天气数据表，Liam 立刻回应最高级赞同 I couldn't agree with you more，双方当场一致同意，选第 3 项。",
                    },
                    {
                        "prompt": "What step does Professor Clark persuade the students to take this Saturday?",
                        "options": [
                            "Recording brief voice notes with market stall owners.",
                            "Testing a ten-question paper form on weekend shoppers.",
                            "Measuring peak visitor numbers at the main square gate.",
                        ],
                        "correctIndex": 0,
                        "explanation": "导师用委婉反问句 Wouldn't it be wiser to record short voice notes with stall owners 提出建议，两名学生以 good idea 与 Agreed 一致同意，选第 1 项。",
                    },
                ],
                "source": self_src("L4.6_d6", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "两名学生达成了切实可行的折中方案，并同意缩小诊所调研的范围。",
                "grammarHint": "单主语并列谓语固定语序：both students reached a practical compromise + and agreed to narrow...",
                "chunks": [
                    "both students reached",
                    "a practical compromise",
                    "and agreed to narrow",
                    "the scope of",
                    "their clinic survey",
                ],
                "distractorChunks": ["happily approved", "dubious timelines"],
                "fullSentence": "Both students reached a practical compromise and agreed to narrow the scope of their clinic survey.",
                "source": self_src("L4.6_d7"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 3 态度语气词 委婉否定", "questionnaire ambitious 雅思听力 Part 3"],
    },

    # =========================================================================
    # L4.7 (Order 39) — Part 4 学术讲座独白满分成套法
    # =========================================================================
    {
        "lessonId": "L4.7",
        "stageId": "stage_4",
        "order": 39,
        "skillTag": "listening",
        "title": "Part 4 学术讲座独白满分成套法：路标词预警与单复数双保险",
        "subtitle": "把换行转折路标当『答案前 3 秒红绿灯』，用空前语法+不可数铁律救回弱读尾音分",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "star3Homework": "通关听力拼写「自然生态 / 历史建筑 / 科技工程」Part 4 学术词 + 完成讲座独白连续填词 4 篇",
        "arenaJumpModule": "listening",
        "source": self_src("L4.7"),
        "slides": [
            {
                "slideId": "L4.7_s1",
                "badge": "核心方法 1/3",
                "headline": "Part 4 防跟丢护身符：紧盯加粗小标题 + 换行路标词！",
                "explanation": (
                    "Part 4 是长达四五分钟一口气播完的学术讲座（中间无停顿）。防止一题漏听全篇崩盘的保命铁律是紧盯卷面加粗层级小标题（如 Coastal Threats / Seed Moisture）。"
                    "一旦听到教授说出 Turning now to... / Moving on to... / Let us now examine...，无论上一空填没填完，视线立刻空降到对应小标题接住下一题。"
                ),
                "visualExample": {
                    "sentence": "Turning now to coastal threats, more rapid coastal erosion destroys the quiet sandy beaches where sea turtles lay eggs.",
                    "highlights": [
                        {"text": "Turning now to coastal threats", "role": "signal", "label": "段落换行路标（提示切入 Coastal Threats 小标题）"},
                        {"text": "more rapid coastal erosion", "role": "subject", "label": "不可数核心主语（海岸侵蚀 erosion）"},
                        {"text": "destroys", "role": "verb", "label": "谓语动词"},
                        {"text": "the quiet sandy beaches", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "现在转向海岸威胁方面，更为迅速的海岸侵蚀正在破坏海龟产卵的安静沙滩。",
                },
                "quickCheck": {
                    "question": "Part 4 笔记有三个加粗小标题：Coastal Dunes、Desert Plants、River Valleys。听到教授说“Moving on to how river valleys store rainwater...”时，视线应立刻跳到哪一个小标题？",
                    "options": [
                        "Coastal Dunes",
                        "Desert Plants",
                        "River Valleys",
                    ],
                    "correctIndex": 2,
                    "why": "换行路标 Moving on to 紧接主题词 river valleys，明确提示讲座已切入 River Valleys 这一加粗小标题。",
                },
            },
            {
                "slideId": "L4.7_s2",
                "badge": "核心方法 2/3",
                "headline": "答案前 3 秒红灯预警：听到 drawback / by contrast 立刻抓实词！",
                "explanation": (
                    "Part 4 不必听懂每一个背景句，但必须对三类答案预警信号词形成反射：① 卷面印 Disadvantage / Problem ➔ 教授常说 However, a major drawback is...；"
                    "② 卷面上下两行对比 ➔ 教授常说 By contrast... / Whereas concrete walls...；"
                    "③ 卷面印 Result / Effect ➔ 教授常说 Consequently / Leading to...，紧随其后的实词往往就是空格答案。"
                ),
                "visualExample": {
                    "sentence": "Artificial reefs attract fish quickly; however, one major drawback is that storms wash loose sediment over young coral.",
                    "highlights": [
                        {"text": "however, one major drawback", "role": "signal", "label": "缺点预警红灯（对齐卷面 Disadvantage）"},
                        {"text": "storms", "role": "subject", "label": "从句主语"},
                        {"text": "wash", "role": "verb", "label": "从句谓语"},
                        {"text": "loose sediment", "role": "object", "label": "核心答案名词（泥沙沉积物 sediment）"},
                    ],
                    "zhTranslation": "人工鱼礁能迅速吸引鱼群；然而一个主要弊端是，风暴会将松散的泥沙沉积物冲刷覆盖在幼珊瑚上。",
                },
                "quickCheck": {
                    "question": "听一段讲座对比句：“Concrete walls block waves quickly; by contrast, coastal wetlands trap river sediment and keep soil moisture.” 若笔记写“Wetlands keep soil ____”，空格应填哪一词？",
                    "options": [
                        "sediment",
                        "moisture",
                        "waves",
                    ],
                    "correctIndex": 1,
                    "why": "听见对比路标 by contrast 切入湿地优势，紧盯 keep soil 后的不可数名词 moisture（水分）。",
                },
            },
            {
                "slideId": "L4.7_s3",
                "badge": "考场避坑 3/3",
                "headline": "交卷前语法双保险：无冠词可数必补 -s vs 不可数自然词零复数！",
                "explanation": (
                    "Part 4 填空超过八成答案是名词，最可惜的丢分是漏听弱读尾音 -s 或给不可数名词乱加 -s。誊写检查必做两步验算："
                    "① 若空前没有 a / an / one 且所填词是可数名词（如 predator / habitat），单数裸奔在语法上不成立，通常需写复数 predators；"
                    "② 牢记生态地质四大高频不可数名词：erosion、moisture、wildlife、pollution（sediment 在讲座中也多作不可数名词）。"
                ),
                "visualExample": {
                    "sentence": "Thick coastal tree roots trap river sediment and shield vulnerable coastlines from severe erosion.",
                    "highlights": [
                        {"text": "Thick coastal tree roots", "role": "subject", "label": "复数主语"},
                        {"text": "trap", "role": "verb", "label": "谓语动词"},
                        {"text": "river sediment", "role": "object", "label": "高频沉积物名词（此语境不可数）"},
                        {"text": "from severe erosion", "role": "modifier", "label": "不可数必拼词（侵蚀，零复数）"},
                    ],
                    "zhTranslation": "茂密的海岸树根能够拦截河流泥沙沉积物，并保护脆弱的海岸线免受严重侵蚀。",
                },
                "quickCheck": {
                    "question": "卷面填空写着“Flightless island birds were highly vulnerable to introduced ____.”（空前无冠词，指代外来老鼠与野猫等捕食者）。结合语义与语法，应填入哪一词？",
                    "options": [
                        "predators",
                        "sunlight",
                        "wildlife",
                    ],
                    "correctIndex": 0,
                    "why": "语义指向捕食者，且空前没有不定冠词 a/an，可数名词泛指必须补全复数尾音 -s，填入 predators。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "predator",
                "syllables": ["pred", "a", "tor"],
                "morphemeTip": "3 音节可数名词，主重音在首音节 /ˈpred/；动物学高频词，注意结尾拼作 -tor（复数 predators）",
                "phonetic": "/ˈpredətə(r)/",
                "pos": "n.",
                "zh": "捕食者，天敌",
            },
            {
                "word": "habitat",
                "syllables": ["hab", "i", "tat"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈhæb/；指动植物赖以生存的自然栖息地",
                "phonetic": "/ˈhæbɪtæt/",
                "pos": "n.",
                "zh": "栖息地，生活环境",
            },
            {
                "word": "erosion",
                "syllables": ["e", "ro", "sion"],
                "morphemeTip": "3 音节不可数名词，主重音在第 2 音节 /ˈrəʊ/；指水土流失或海岸侵蚀，绝对不加复数 -s",
                "phonetic": "/ɪˈrəʊʒn/",
                "pos": "n.",
                "zh": "侵蚀，水土流失",
            },
            {
                "word": "vulnerable",
                "syllables": ["vul", "ner", "a", "ble"],
                "morphemeTip": "4 音节形容词，主重音在首音节 /ˈvʌl/；固定搭配 vulnerable to 表示易受……侵害",
                "phonetic": "/ˈvʌlnərəbl/",
                "pos": "adj.",
                "zh": "脆弱的，易受伤害的",
            },
            {
                "word": "drawback",
                "syllables": ["draw", "back"],
                "morphemeTip": "draw(往后拉) + back(向后) ➔ 方案或事物的缺点、弊端（Part 4 高频路标词，= disadvantage）",
                "phonetic": "/ˈdrɔːbæk/",
                "pos": "n.",
                "zh": "缺点，弊端",
            },
            {
                "word": "migration",
                "syllables": ["mi", "gra", "tion"],
                "morphemeTip": "migr(迁移) + ation(名词后缀) ➔ 候鸟季节性迁徙或人口移居（动词为 migrate）",
                "phonetic": "/maɪˈɡreɪʃn/",
                "pos": "n.",
                "zh": "迁徙，移居",
            },
            {
                "word": "moisture",
                "syllables": ["mois", "ture"],
                "morphemeTip": "2 音节不可数名词，主重音在首音节 /ˈmɔɪs/；指土壤、种子或空气中的水分，不加复数 -s",
                "phonetic": "/ˈmɔɪstʃə(r)/",
                "pos": "n.",
                "zh": "水分，湿气",
            },
            {
                "word": "sediment",
                "syllables": ["sed", "i", "ment"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈsed/；指沉降在河床与海底的泥沙沉积物（通常作不可数名词，指多种沉积层时可数）",
                "phonetic": "/ˈsedɪmənt/",
                "pos": "n.",
                "zh": "沉积物，沉淀泥沙",
            },
        ],
        "microReading": {
            "title": "Part 4 生态讲座：海岸红树林与候鸟保护（Coastal Forests & Bird Migration）",
            "segments": [
                {"text": "Turning now to warm coastal ecosystems,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "let us look at why coastal mangrove forests protect storm-hit shores better than concrete walls.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Beneath the water,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "thick tree roots", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "slow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "high waves", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "trap", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rich river", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sediment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sediment"},
                {"text": "before mud can cover sea grass beds.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "At the same time,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these strong roots", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prevent", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serious shoreline", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "erosion", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "erosion"},
                {"text": "during late-summer storms.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Moving on to wild birds,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these sheltered coastal woods", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "offer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a vital feeding", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "habitat", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "habitat"},
                {"text": "for tired Arctic birds stopping during their long winter", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "migration.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "migration"},
                {"text": "By contrast,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tall concrete walls", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "push", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wave power", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "downward and cannot hold soil", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "moisture", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "moisture"},
                {"text": "during dry seasons.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "one clear", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "drawback", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "drawback"},
                {"text": "of simple replanting projects", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that young plants on open mud remain", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vulnerable", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "vulnerable"},
                {"text": "to hungry crab", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "predators", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "predator"},
                {"text": "unless bamboo tubes protect them for a full year.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Moving on to local recovery work, coastal villages in Vietnam now mix three native tree types instead of planting in straight rows.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "As a result, five-year plant survival climbed from thirty percent to over eighty percent, and local crab catches also recovered.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Each summer, heavy seasonal rainfall also brings fresh water into coastal mud so young mangrove trees can grow quickly.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Next week we will review field budgets and see how coastal towns share the long-term cost of keeping these forests healthy.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "现在转向温暖的海岸生态系统，让我们看看为什么海岸红树林在风暴频发的海岸线上比混凝土防波堤更能保护陆地。在水面以下，粗壮的树根能减缓巨浪，在泥沙覆盖海草床之前拦截富含养分的河流泥沙沉积物；同时，这些牢固的根系还能在夏末风暴期间防止严重的海岸线侵蚀。接下来转向野生鸟类方面，这些受庇护的海岸树林为在漫长冬季迁徙途中停歇的疲惫北极鸟类提供了至关重要的觅食栖息地。相比之下，高大的混凝土墙会将波浪能量向下推挤，并且在旱季无法留住土壤水分。然而，简单补种计划的一个明显弊端是，种在裸露泥地上的幼苗极易受到饥饿螃蟹捕食者的侵害，除非用竹筒保护它们整整一年。转向地方生态恢复工作方面，越南的沿海村落如今混种三种本土树种，而非笔直成排栽种；结果五年成活率从三成升至八成以上，当地螃蟹渔获量也随之恢复。每年夏天，充沛的季节性降雨也会为沿海泥滩带来淡水，帮助年轻的红树苗迅速生长。下周我们将查看实地预算，探讨沿海城镇如何分担维持这些森林健康的长期成本。",
            "comprehensionCheck": {
                "question": "如果 Part 4 笔记写着“Young mangrove growth — Natural trigger: heavy seasonal ____ brings fresh water into coastal mud”，根据讲座稿应填入哪一个词？",
                "options": [
                    "erosion",
                    "flooding",
                    "rainfall",
                ],
                "correctIndex": 2,
                "explanation": "原文明确表述 “Each summer, heavy seasonal rainfall also brings fresh water into coastal mud so young mangrove trees can grow quickly.”，直接锁定不可数名词 rainfall。",
            },
            "source": self_src("L4.7_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心 Part 4 卷面大纲 ⇄ 教授独白四连配",
                "pairs": [
                    {"stem": "a major disadvantage", "paraphrase": "one clear drawback", "zh": "一个主要缺点 / 一个明显弊端", "ruleType": "近义替换"},
                    {"stem": "seasonal bird movement", "paraphrase": "birds migrate every winter", "zh": "季节性鸟类迁徙（名词短语 ⇄ 主谓状）", "ruleType": "词性转换"},
                    {"stem": "soil dries out quickly", "paraphrase": "soil cannot hold moisture", "zh": "土壤很快干涸 ➔ 土壤无法留住水分", "ruleType": "反义否定"},
                    {"stem": "rats, wild cats, and crabs", "paraphrase": "natural and introduced predators", "zh": "老鼠、野猫与螃蟹 ➔ 天敌与外来捕食者", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.7_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "换行路标与停顿提醒：开篇换行路标 Turning now to coastal threats 后有明显意群停顿；注意两个空位均为不可数自然名词，词尾没有复数 -s。",
                "speakText": "Turning now to coastal threats, removing coastal trees speeds up beach erosion and scatters river sediment.",
                "template": "Turning now to coastal threats, removing coastal trees speeds up beach [0] and scatters river [1].",
                "expectedWords": ["erosion", "sediment"],
                "source": self_src("L4.7_d1", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "Part 4 公共政策专题真实澳大利亚英语人声（Mozilla Common Voice 17.0）：语境提示（... of State = 部长/国务大臣，Executive = 行政部门）。第一空为以 -ary 结尾的 B2 职位专名（首字母大写），第二空为带复数 -s 的 B1/B2 名词，意为“指示、指导意见”。",
                "speakText": "The Secretary of State can give directions to the Executive.",
                "template": "The [0] of State can give [1] to the Executive.",
                "expectedWords": ["Secretary", "directions"],
                "audioType": "human",
                "humanAudioClip": {
                    "clipId": "common_voice_en_19851514",
                    "accent": "Australian English",
                    "localAudio": "scripts/resources/fetch/cache/common_voice/clips/australia_common_voice_en_19851514.wav",
                },
                "source": cv_src("common_voice_en_19851514"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "单复数双保险预判：全句意为“对小型岛屿鸟类的一大严重威胁是外来引进的____（如老鼠和野猫）的到来”（introduced 在此意为“外来引进的”）。空前无冠词 a/an，锁定可数名词复数形式（别漏 -s）。",
                "contextBefore": "A serious threat to small island birds was the arrival of introduced",
                "contextAfter": "such as rats and wild cats.",
                "answers": ["predators"],
                "speakText": "A serious threat to small island birds was the arrival of introduced predators such as rats and wild cats.",
                "source": self_src("L4.7_d3", audio_type="synthetic"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "对比路标与不可数名词预判：听准开篇对比路标 By contrast，空前有名词修饰语 soil 且无不定冠词，锁定不可数自然名词（不加 -s）。",
                "contextBefore": "By contrast, concrete walls reflect wave energy and fail to keep soil",
                "contextAfter": "during dry summer months.",
                "answers": ["moisture"],
                "speakText": "By contrast, concrete walls reflect wave energy and fail to keep soil moisture during dry summer months.",
                "source": self_src("L4.7_d4", audio_type="synthetic"),
            },
            {
                "kind": "gap_completion",
                "title": "Part 4 多标题学术讲座连续听写（河口湿地修复与防洪）",
                "variant": "note",
                "source": "listening",
                "audioScript": [
                    {"speaker": "A", "text": "Good morning, everyone. Today we will examine why river wetlands protect farmland from seasonal floods."},
                    {"speaker": "A", "text": "Turning now to natural flood control, dense reeds slow fast river water and trap heavy sediment before it blocks narrow farm drains."},
                    {"speaker": "A", "text": "By contrast, straight concrete channels carry water away too quickly and cannot store underground moisture for nearby crops in July."},
                    {"speaker": "A", "text": "Moving on to wildlife recovery, one clear drawback of newly cleared mud banks is that young wild birds face hungry predators unless tall reeds grow back quickly."},
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": "River Wetland Restoration\n1. Natural Flood Control\n• Dense reeds slow river flow and trap heavy [0]\n2. Concrete Channels (Contrast)\n• Fail to store underground [1] for nearby summer crops\n3. Wildlife Recovery\n• Drawback of bare mud banks: young birds face hungry [2]",
                "answers": [["sediment"], ["moisture"], ["predators"]],
                "explanation": "词汇提示：reeds（芦苇）、farm drains（农田排水沟）。紧盯三个加粗标题与换行路标：听到 Turning now to natural flood control 进入第 1 节，抓 sediment（此语境不可数，不加 s）；听到 By contrast 进入第 2 节，抓不可数名词 moisture（不加 s）；听到 Moving on to wildlife recovery 与 drawback 进入第 3 节，空前无冠词且为泛指可数名词，补全复数 predators。",
                "contentSource": self_src("L4.7_d5", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "混凝土墙的一个主要弊端是它们无法留住土壤水分。",
                "grammarHint": "主系表从句固定语序：one major drawback of concrete walls + is that they fail + to retain + soil moisture。",
                "chunks": [
                    "one major drawback",
                    "of concrete walls",
                    "is that they fail",
                    "to retain",
                    "soil moisture",
                ],
                "distractorChunks": ["hungry predators", "winter migrations"],
                "fullSentence": "One major drawback of concrete walls is that they fail to retain soil moisture.",
                "source": self_src("L4.7_d6"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 4 路标词 信号词", "雅思听力 Part 4 不可数名词清单"],
    },

    # =========================================================================
    # L4.8 (Order 40) — 第四阶听力全题型 & 连读精听通关考
    # =========================================================================
    {
        "lessonId": "L4.8",
        "stageId": "stage_4",
        "order": 40,
        "skillTag": "listening",
        "title": "第四阶听力全题型 & 连读精听通关考",
        "subtitle": "攻克高语速辅元连读、失爆与虚词弱读盲区，全四部分抢读时间轴与同义转换终极验收",
        "estimatedMinutes": 35,
        "practiceMinutes": 110,
        "star3Homework": "开启全库听力错词清零挑战 + 按考场抢读时间轴完成 1 套完整四部分盲测",
        "arenaJumpModule": "listening",
        "source": self_src("L4.8"),
        "slides": [
            {
                "slideId": "L4.8_s1",
                "badge": "通关核心 1/3",
                "headline": "突破听力 7.0+ 最后一堵墙：吃透三大连贯语流吞音规律！",
                "explanation": (
                    "为什么单个词全认识，放进原速长句里却听成一团糊音？因为自然英语存在三大语流变化：① 辅元连读：前词尾辅音直接滑向后词首元音（如 municipal initiative 中 /l/ 连向 /ɪ/）；"
                    "② 爆破音失爆：/p, b, t, d, k, g/ 遇到后面辅音只做口型不吐气（如 next colleague 中的 t）；"
                    "③ 功能词弱读：介词连词 of / for / and 常弱化为 /ə/，而不定式 to 在辅音前读 /tə/、在元音前读轻短的 /tu/（如 to accommodate）。"
                ),
                "visualExample": {
                    "sentence": "This green initiative and local park plan aim to accommodate public health while cutting energy waste.",
                    "highlights": [
                        {"text": "green initiative", "role": "signal", "label": "辅元连读区（/n/ 连向 /ɪ/，initiative 对应 scheme）"},
                        {"text": "aim to accommodate", "role": "verb", "label": "谓语动词（元音前 to 弱读为 /tu/；accommodate 双写 cc、mm）"},
                        {"text": "public health", "role": "object", "label": "宾语（公共健康）"},
                        {"text": "while cutting energy waste", "role": "modifier", "label": "状语短语"},
                    ],
                    "zhTranslation": "这项绿色倡议与本地公园计划旨在兼顾公共健康，同时减少能源浪费。",
                },
                "quickCheck": {
                    "question": "在上方板书例句“This green initiative and local park plan aim to accommodate public health while cutting energy waste.”中，哪一组相邻词发生了前词尾辅音滑向后词首元音的辅元连读？",
                    "options": [
                        "green initiative",
                        "local park plan",
                        "public health",
                    ],
                    "correctIndex": 0,
                    "why": "green 以辅音 /n/ 结尾，紧随其后的 initiative 以元音 /ɪ/ 开头，二者在语流中发生典型辅元连读；其余两组均为辅音接辅音。",
                },
            },
            {
                "slideId": "L4.8_s2",
                "badge": "考场统筹 2/3",
                "headline": "30 分钟考场跨区抢读时间轴：永远比录音快半拍！",
                "explanation": (
                    "每个部分结束时录音会给出 30 秒检查时间（You now have half a minute to check your answers）。"
                    "高分考生执行跨区抢读纪律：① Part 1 结束后的 30 秒直接用来扫 Part 2 地图或单选；"
                    "② Part 2 结束后的 30 秒全部借给选项最长的 Part 3，提前划出差异谓语与范围限定词（如 both）；③ Part 3 结束后的 30 秒标完 Part 4 小标题与词性预判。"
                ),
                "visualExample": {
                    "sentence": "Recent statistics from my colleague confirm that sustainable green roofs last longer than ordinary flat roofs.",
                    "highlights": [
                        {"text": "Recent statistics", "role": "subject", "label": "主语（统计数据 statistics 末尾带 s）"},
                        {"text": "from my colleague", "role": "modifier", "label": "后置定语（colleague 结尾 ue 不发音，g 发 /ɡ/）"},
                        {"text": "confirm", "role": "verb", "label": "谓语动词（证实）"},
                        {"text": "sustainable green roofs", "role": "subject", "label": "从句主语（可持续绿色屋顶）"},
                    ],
                    "zhTranslation": "我同事提供的最新统计数据证实，可持续绿色屋顶比普通平屋顶更耐用。",
                },
                "quickCheck": {
                    "question": "考场上 Part 2 刚刚播完，耳机提示有 30 秒检查时间。按照跨区抢读时间轴，这宝贵的 30 秒最应该立刻用来提前审读哪一部分？",
                    "options": [
                        "Part 1 租房表格",
                        "Part 2 园区地图",
                        "Part 3 课题讨论",
                    ],
                    "correctIndex": 2,
                    "why": "Part 3 题干与选项阅读量最大，把 Part 2 结尾的 30 秒检查期借给 Part 3 提前划限定词与差异谓语，才能在开播前从容读完所有选项。",
                },
            },
            {
                "slideId": "L4.8_s3",
                "badge": "提分闭环 3/3",
                "headline": "告别无效刷套卷：全真听力四步精听错题清零流程！",
                "explanation": (
                    "每做完一套听力，错超两题的段落按四步精听流程吃透：① 第 1 步：原速 1.0x 盲测打分不暂停；"
                    "② 第 2 步：不看原文，只倒回错题前后两句三遍盲听重抓，定位是生词、口音还是连读吞音；"
                    "③ 第 3 步：对照文本双色标注——荧光笔标出题干与原音的同义改写对，红笔圈出连读与易错拼写；"
                    "④ 第 4 步：看着文本 1.1x 跟读两遍，让嘴巴适应连读节奏与多国口音。"
                ),
                "visualExample": {
                    "sentence": "This cooling phenomenon occurs because roof plants release moisture rather than storing summer heat.",
                    "highlights": [
                        {"text": "This cooling phenomenon", "role": "subject", "label": "单数主语（单数 phenomenon，复数 phenomena）"},
                        {"text": "occurs", "role": "verb", "label": "谓语动词（= takes place）"},
                        {"text": "because roof plants release moisture", "role": "modifier", "label": "原因状语从句"},
                        {"text": "rather than storing summer heat", "role": "signal", "label": "对比排除结构"},
                    ],
                    "zhTranslation": "这种降温现象之所以发生，是因为屋顶植物会释放水分，而不是积聚夏日热量。",
                },
                "quickCheck": {
                    "question": "复习错题时，你发现自己听清了录音中的 annual，却没反应过来它替换了卷面上的 yearly。四步精听流程中，哪一步专门要求用双色笔标出这类同义改写对？",
                    "options": [
                        "第 3 步：对照文本双色标注",
                        "第 2 步：错题前后三遍盲听",
                        "第 4 步：看稿提速影子跟读",
                    ],
                    "correctIndex": 0,
                    "why": "四步精听流程的第 3 步专门要求对照录音文本，用双色笔分别标出题干—原音同义改写对与连读拼写盲区。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "accommodate",
                "syllables": ["ac", "com", "mo", "date"],
                "morphemeTip": "4 音节动词，主重音在第 2 音节 /ˈkɒm/；牢记双写 c 与双写 m（容纳、提供住宿）",
                "phonetic": "/əˈkɒmədeɪt/",
                "pos": "v.",
                "zh": "容纳；为……提供住宿",
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈsteɪn/；环保听力核心词，意为“可持续的”",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，环保的",
            },
            {
                "word": "initiative",
                "syllables": ["i", "ni", "tia", "tive"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节 /ˈnɪʃ/；指政府或机构发起的新倡议、新方案（常替换 scheme）",
                "phonetic": "/ɪˈnɪʃətɪv/",
                "pos": "n.",
                "zh": "倡议，新方案；主动性",
            },
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节 /ˈnɒm/；单数结尾 -non，不规则复数为 phenomena",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "现象，奇观",
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "3 音节不可数名词，主重音在首音节 /ˈmeɪn/；注意中间拼作 te（不是 tain），意为维护保养",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养，维修",
            },
            {
                "word": "colleague",
                "syllables": ["col", "league"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈkɒl/；双写 l，结尾 ue 不发音（字母 g 发 /ɡ/）",
                "phonetic": "/ˈkɒliːɡ/",
                "pos": "n.",
                "zh": "同事，同僚",
            },
            {
                "word": "guarantee",
                "syllables": ["guar", "an", "tee"],
                "morphemeTip": "3 音节词，主重音在末音节 /ˈtiː/；注意开头字母 u 不发音但必写，意为保修单或确保",
                "phonetic": "/ˌɡærənˈtiː/",
                "pos": "n./v.",
                "zh": "保证，保修单；确保",
            },
            {
                "word": "statistics",
                "syllables": ["sta", "tis", "tics"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈtɪs/；表示一组统计数据时作复数，指统计学学科作单数",
                "phonetic": "/stəˈtɪstɪks/",
                "pos": "n.",
                "zh": "统计数据；统计学",
            },
        ],
        "microReading": {
            "title": "Part 4 收官讲座：城市生态绿植屋顶（Urban Green Roofs Finale）",
            "segments": [
                {"text": "Turning finally to modern green city buildings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "let us examine how planted roofs perform across busy European business districts.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Under a city-wide", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "initiative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "initiative"},
                {"text": "started in Basel and Stuttgart,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local rules", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "require", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warehouse builders", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to add", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sustainable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "garden roofs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "These green layers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "easily", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accommodate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "accommodate"},
                {"text": "native bees and small birds", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "high above noisy ring roads.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Five-year weather", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "statistics", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "statistics"},
                {"text": "collected by my Berlin", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "colleague", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "colleague"},
                {"text": "across forty office blocks", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "show", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a clear cooling", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phenomenon", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "during hot July afternoons.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Rooftop air vents stay six degrees cooler, cutting building cooling power use by a quarter.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Furthermore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "light stone soil and small plants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shield", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "waterproof roof sheets", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from frost and strong sunlight.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "This protection", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cuts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual roof", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintenance", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "costs", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nearly in half over thirty years.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Certified builders", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "guarantee", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "guarantee"},
                {"text": "a twenty-year waterproof warranty", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for building owners.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During heavy autumn rain, these planted layers hold up to seventy percent of rainfall before releasing clean water slowly into street drains.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "City tax credits now cover forty percent of planting costs when owners carry out roof upgrades on older buildings.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Many planners expect this simple approach to spread rapidly across northern European towns over the next decade.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "最后转向现代绿色城市建筑，让我们看看植草屋顶在繁忙的欧洲商业区表现如何。在巴塞尔与斯图加特发起的一项全市新倡议下，当地规定要求仓库建造方增设可持续的花园屋顶。这些绿色植被层可以在喧闹的环城公路上空轻松为本土蜜蜂和小鸟提供栖身空间。由我柏林同事在四十栋办公楼收集的五年气象统计数据显示，炎热的七月午后会出现明显的降温现象：屋顶进风口温度低六度，使楼宇制冷耗电削减四分之一。此外，轻质碎石土与小型植物能保护防水屋顶层免受霜冻与强烈日照，这项保护在三十年内将年度屋顶维护成本削减近一半，同时认证施工方还为业主确保提供二十年防水质保。秋季暴雨期间，这些植草层能先蓄留多达七成雨水，再将洁净水流缓缓排入街道排水管；如今业主对老旧建筑进行屋顶升级改造时，市政税收抵免可覆盖四成的栽种费用，许多规划师预计这一实用做法将在未来十年迅速推广至北欧各城镇。",
            "comprehensionCheck": {
                "question": "若 Part 4 卷面笔记印着“Summer benefit: rooftop vents stay cooler, cutting building cooling ____ use by 25%”，根据上文应填入哪一词？",
                "options": [
                    "water",
                    "power",
                    "heating",
                ],
                "correctIndex": 1,
                "explanation": "原文明确写出 “Rooftop air vents stay six degrees cooler, cutting building cooling power use by a quarter.”，a quarter 对应 25%，精准锁定 power。",
            },
            "source": self_src("L4.8_mr"),
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "四步精听第 3 步实操：对照文本双色标注高频同义改写四连配",
                "pairs": [
                    {"stem": "a municipal government scheme", "paraphrase": "a new city-wide initiative", "zh": "市政当局计划方案 / 全市新倡议", "ruleType": "近义替换"},
                    {"stem": "routine building upkeep", "paraphrase": "maintain the roof annually", "zh": "建筑日常维护保养（名词短语 ⇄ 动宾状）", "ruleType": "词性转换"},
                    {"stem": "twenty-year leak warranty", "paraphrase": "guaranteed not to leak for twenty years", "zh": "二十年防漏保修单 ➔ 确保二十年内不渗漏", "ruleType": "反义否定"},
                    {"stem": "bees, butterflies, and songbirds", "paraphrase": "urban rooftop wildlife", "zh": "蜜蜂、蝴蝶与鸣禽 ➔ 城市屋顶野生动物", "ruleType": "上下义归纳"},
                ],
                "source": self_src("L4.8_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "高语速连读与弱读压测：第一空前形容词尾音 /l/ 与第一空词首元音发生辅元连读；其后不定式符号 to 位于元音开头动词前，弱读为轻短的 /tu/ 并顺滑过渡。",
                "speakText": "This local initiative aims to accommodate wildlife while lowering roof temperatures.",
                "template": "This local [0] aims to [1] wildlife while lowering roof temperatures.",
                "expectedWords": ["initiative", "accommodate"],
                "source": self_src("L4.8_d1", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【四步精听错题清零流程（对应板书 3/3）】第 1 步原速盲听写词 → 第 2 步漏听处不看原文回放三遍 → 第 3 步对照文本红笔标出 confirm that 失爆、第一空清辅音簇 /-ks/ 与第二空中间弱读音节 /ə/ → 第 4 步 1.1x 影子跟读两遍巩固节奏。",
                "speakText": "Recent statistics confirm that routine maintenance prevents roof leaks during heavy storms.",
                "template": "Recent [0] confirm that routine [1] prevents roof leaks during heavy storms.",
                "expectedWords": ["statistics", "maintenance"],
                "source": self_src("L4.8_d2", audio_type="synthetic"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【四步精听多口音全流程（对应板书 3/3，加拿大英语真实人声，Mozilla Common Voice 17.0）】第 1 步原速盲听写词 → 第 2 步不看文本三遍盲听重抓第一空尾音 /d/ 与 after 的辅元连读 → 第 3 步对照文本双色标出连读与拼写 → 第 4 步 1.1x 脱稿影子跟读两遍。",
                "speakText": "It was named after the Bethany Church.",
                "template": "It was [0] after the Bethany [1].",
                "expectedWords": ["named", "Church"],
                "audioType": "human",
                "humanAudioClip": {
                    "clipId": "common_voice_en_35301174",
                    "accent": "Canadian English",
                    "localAudio": "scripts/resources/fetch/cache/common_voice/clips/canada_nz_common_voice_en_35301174.wav",
                },
                "source": cv_src("common_voice_en_35301174"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【四步精听第 3 与第 4 步实操（对应板书 3/3）】先原速盲填；复盘第 3 步用红笔圈出空前单数冠词与修饰语 a clear cooling，排查单复数拼写盲区（锁死单数原形），再按第 4 步跟读全句两遍。",
                "contextBefore": "Five-year temperature records showed a clear cooling",
                "contextAfter": "above planted city roofs.",
                "answers": ["phenomenon"],
                "speakText": "Five-year temperature records showed a clear cooling phenomenon above planted city roofs.",
                "source": self_src("L4.8_d4", audio_type="synthetic"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "【Part 3 跨区抢读划词】利用 Part 2 结尾 30 秒抢读下面 Part 3 题干时，请仅点选 2 个单个词（不含名词与介词），依次对应表示“令人惊讶”的谓语动词和表示“两人都”的范围限定词：",
                "tokens": ["Which", "feature", "of", "green", "roofs", "surprised", "both", "architects?"],
                "targetIndices": [5, 6],
                "explanation": "跨区抢读只划决定胜负的关键词：谓语动词 surprised（索引 5）锁定情绪态度，范围限定词 both（索引 6）确保只选两人都感到意外的那一项。",
                "source": self_src("L4.8_d5"),
            },
            {
                "kind": "gap_completion",
                "title": "Part 4 学术讲座独白连续听写（生态绿植屋顶降温与质保）",
                "variant": "note",
                "source": "listening",
                "audioScript": [
                    {"speaker": "A", "text": "Turning finally to our concluding lecture section on urban green roofs, let us review the five-year Berlin report and see how city officials persuaded office builders to plant flat roofs."},
                    {"speaker": "A", "text": "It began under a local initiative that rewarded builders who accommodated native bees on flat roofs."},
                    {"speaker": "A", "text": "Moving on to summer cooling, electronic sensors recorded a clear cooling phenomenon during hot July weeks as roof plants released stored moisture."},
                    {"speaker": "A", "text": "By contrast with bare flat roofs, protective soil layers cut annual maintenance costs by half and came with a twenty-year leak warranty."},
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": "Urban Green Roofs — Five-Year Berlin Report\n• Policy driver: a local [0] rewarded builders for creating roof bee homes\n• Summer finding: plant moisture release produced a clear cooling [1] in July\n• Financial gain: cut yearly [2] costs by half alongside a 20-year leak warranty",
                "answers": [["initiative"], ["phenomenon"], ["maintenance"]],
                "explanation": "Part 4 为单人学术独白：第 1 空听辅元连读 a local initiative 抓单数名词 initiative；第 2 空看清空前单数冠词与修饰语 a clear cooling，锁死单数原形 phenomenon；第 3 空 yearly 替换 annual，原句 cut annual maintenance costs by half 之间仅有一个修饰名词，精准拼出 maintenance（中间拼作 te）。",
                "contentSource": self_src("L4.8_d6", audio_type="synthetic"),
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 跨区抢读三人单选压测（中央图书馆屋顶改造复盘）",
                "audioScript": [
                    {"speaker": "A", "text": "Elena and Toby, looking back at the central library roof upgrade, which outcome surprised both of you?"},
                    {"speaker": "B", "text": "Well, I already knew lifting heavy trays by crane would match standard roof prices, and seeing garden birds arrive in week one was no shock to me."},
                    {"speaker": "C", "text": "Seeing birds arrive so quickly surprised me a little, Elena, though I expected reasonable crane prices too. What genuinely surprised us both was the indoor sound reading."},
                    {"speaker": "B", "text": "Spot on, Toby. Neither of us expected the damp soil layer to cut street traffic noise on the top reading floor by half."},
                ],
                "questions": [
                    {
                        "prompt": "Which result of the library roof upgrade surprised both architects?",
                        "options": [
                            "Crane hire stayed close to standard roof repair prices.",
                            "The soil layer cut top-floor traffic noise by half.",
                            "Garden birds started visiting the roof within the first week.",
                        ],
                        "correctIndex": 1,
                        "explanation": "利用跨区抢读划出的范围词 both 排雷：吊装费用两人早有预料（排除第 1 项）；鸟类首周到访仅让 Toby 略感意外而 Elena 并不惊讶（单方惊讶，排除第 3 项）；唯有室内降噪减半让两人异口同声说 genuinely surprised us both / Neither of us expected，选第 2 项。",
                    },
                ],
                "source": self_src("L4.8_d7", audio_type="synthetic"),
            },
            {
                "kind": "matching",
                "title": "Part 3 屋顶绿化植物实测配对（三种社区花园屋顶植物评估）",
                "audioScript": [
                    {"speaker": "A", "text": "Let us compare the three plant types for the harbour library roof before we order planting trays."},
                    {"speaker": "B", "text": "Rock Stonecrop came top on the shaded north wing. It grows well in shady corners with limited direct sunlight and never needs extra lamps."},
                    {"speaker": "A", "text": "Impressive. What happened to the Wild Thyme planted on the side facing the sea?"},
                    {"speaker": "B", "text": "It smelled pleasant in May, yet salty coastal winds turned its leaves brown within two weeks. And Tall Meadow Grass needs thirty centimetres of wet soil, which is far too heavy for the library's old wooden roof beams."},
                ],
                "items": ["Rock Stonecrop", "Wild Thyme", "Tall Meadow Grass"],
                "options": [
                    "It needs deep soil layers too heavy for old wooden roofs.",
                    "It turns brown quickly when exposed to salty coastal winds.",
                    "It grows well in shady corners with limited direct sunlight.",
                    "It develops shallow roots that suit lightweight modern trays.",
                    "It stays healthy through summer dry spells without irrigation.",
                ],
                "answer": [2, 1, 0],
                "explanation": "词汇提示：Wild Thyme（野生百里香）、planting trays（种植托盘）、irrigation（灌溉）。题干植物名原词报幕，匹配对应选项字母：Rock Stonecrop 对应 grows well in shady corners with limited direct sunlight（选 C）；Wild Thyme 对应 salty coastal winds turned its leaves brown within two weeks（选 B）；Tall Meadow Grass 对应 needs thirty centimetres of wet soil... far too heavy for... old wooden roof beams（选 A）。",
                "source": self_src("L4.8_d8", audio_type="synthetic"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我同事提供的最新统计数据证实，可持续屋顶能大幅降低年度维护成本。",
                "grammarHint": "单句固定语序：主语 Recent statistics + 后置定语 from my colleague + confirm that + 从句 sustainable roofs greatly reduce annual maintenance costs。",
                "chunks": [
                    "recent statistics",
                    "from my colleague",
                    "confirm that",
                    "sustainable roofs",
                    "greatly reduce annual maintenance costs",
                ],
                "distractorChunks": ["accommodated phenomenon", "initial drawbacks"],
                "fullSentence": "Recent statistics from my colleague confirm that sustainable roofs greatly reduce annual maintenance costs.",
                "source": self_src("L4.8_d9"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力 连读弱读失爆 精听法", "accommodate maintenance phenomenon 雅思必拼词"],
    },
]


def run_preflight() -> int:
    """Comprehensive deterministic local pre-flight check on STAGE_4_V71_LESSONS."""
    root = Path(__file__).resolve().parents[3]
    sys.path.insert(0, str(root / "scripts"))
    sys.path.insert(0, str(root / "scripts" / "resources" / "quality"))

    import build_v6_curriculum as bvc
    import extract_items as ei
    import lint_content as lc
    from objective_metrics import (
        eval_text_cefr,
        ipa_primary_stress_index,
        load_cefr_map,
        load_cmudict,
        uk_to_us_candidates,
    )
    from qlib import QUALITY_DIR, count_en_words, load_json

    cmu = load_cmudict()
    cefr = load_cefr_map()
    wl = load_json(QUALITY_DIR / "affix_whitelist.json")
    prefixes = {p.rstrip("-").lower() for p in wl["prefixes"]}
    suffixes = {s.lstrip("-").lower() for s in wl["suffixes"]}
    roots = {r.lower() for r in wl["roots"]}
    known_words = set(cmu.keys()) | set(cefr.keys())

    # Load listening_lexicon_approved.json (§9.6 #3)
    lex_data = load_json(root / "scripts" / "resources" / "build" / "listening_lexicon_approved.json")
    approved_lex: set[str] = set()
    for sc in lex_data.get("scenes", []):
        for entry in sc.get("items", []):
            w = (entry.get("word") or "").strip().lower()
            if w:
                approved_lex.add(w)
            for a in entry.get("answers", []):
                approved_lex.add(str(a).strip().lower())

    # Load common_voice_screened.json
    cv_data = load_json(root / "scripts" / "resources" / "select" / "common_voice_screened.json")
    cv_by_id: Dict[str, Dict[str, Any]] = {}
    for bdata in cv_data.values():
        for clip in bdata.get("selected", []):
            cv_by_id[clip["clipId"]] = clip

    # Load baseline stage_4.json to verify metadata preservation & >= baseline drill counts
    baseline = load_json(root / "web" / "public" / "packs" / "v6" / "stage_4.json")
    base_by_id = {l["lessonId"]: l for l in baseline["lessons"]}

    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []
    mr_wcs: List[int] = []
    mcq_by_cat: Dict[str, List[Dict[str, Any]]] = {"quickCheck": [], "comprehensionCheck": [], "mcq_single": []}
    cv_lessons_seen: Dict[str, str] = {}

    if len(STAGE_4_V71_LESSONS) != 8:
        errors.append(f"[COUNT] Expected 8 lessons, got {len(STAGE_4_V71_LESSONS)}")

    # Extract L-BANNED regex dynamically from scripts/lint_content.py (never embed literal banned tokens)
    lc_src = (root / "scripts" / "lint_content.py").read_text(encoding="utf-8")
    m_br = re.search(r"banned_re\s*=\s*re\.compile\(\s*\n?\s*r\"([^\"]+)\"", lc_src)
    banned_re = re.compile(m_br.group(1)) if m_br else None
    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")
    hint_re = re.compile(r"\(\s*Hint\s*:|（\s*Hint\s*[：:]|找[^，。；\n\"']{0,12}原词", re.I)

    # Check L-BANNED on both serialized lesson data AND this source file itself
    if banned_re is not None:
        raw_dump = json.dumps(STAGE_4_V71_LESSONS, ensure_ascii=False)
        for m_b in banned_re.finditer(raw_dump):
            errors.append(f"[L-BANNED] Data hit banned term {m_b.group(0)!r}")
        self_txt = Path(__file__).read_text(encoding="utf-8")
        for m_b in banned_re.finditer(self_txt):
            errors.append(f"[L-BANNED] Source file hit banned term {m_b.group(0)!r}")

    # Load upstream_refs if present
    up_path = root / "scripts" / "resources" / "fetch" / "cache" / "upstream" / "upstream_refs.json"
    up_pairs = set()
    up_ew: List[str] = []
    if up_path.exists():
        up_refs = load_json(up_path)
        up_pairs = {tuple(p) for p in up_refs.get("my_ielts_pairs", [])}
        up_ew = up_refs.get("earthworm_sentences", [])

    def norm_up(s: str) -> str:
        s = re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))
        return re.sub(r"\s+", " ", s).strip()

    def tok_jacc(a: str, b: str) -> float:
        sa, sb = set(a.split()), set(b.split())
        return (len(sa & sb) / len(sa | sb)) if sa and sb else 0.0

    for l in STAGE_4_V71_LESSONS:
        lid = l["lessonId"]
        bl = base_by_id.get(lid)
        if not bl:
            errors.append(f"[META] Unexpected lessonId {lid}")
            continue

        # 1. Preserve metadata & baseline drill count
        for fld in ("stageId", "order", "skillTag", "arenaJumpModule", "estimatedMinutes", "practiceMinutes"):
            if l.get(fld) != bl.get(fld):
                errors.append(f"[META] {lid}.{fld}={l.get(fld)!r} != baseline {bl.get(fld)!r}")
        if len(l["scaffoldedDrills"]) < len(bl["scaffoldedDrills"]):
            errors.append(f"[QTY] {lid} drills={len(l['scaffoldedDrills'])} < baseline {len(bl['scaffoldedDrills'])}")

        # L-KIND check
        if lid in lc.STAGE_4_EXPECTED_KINDS:
            exp_k = lc.STAGE_4_EXPECTED_KINDS[lid]
            matched = sum(1 for d in l["scaffoldedDrills"] if d["kind"] in exp_k)
            if matched < 2:
                errors.append(f"[L-KIND] {lid} matched {matched} < 2 for {sorted(exp_k)}")

        # 2. Check vocabWords (syllables, cmudict stress, affix whitelist, pos/zh consistency)
        glossed = {v["word"].strip().lower() for v in l["vocabWords"]}
        for v in l["vocabWords"]:
            w = v["word"].strip()
            wl_w = w.lower()
            if "".join(v["syllables"]).lower() != wl_w.replace("-", "").replace("'", ""):
                errors.append(f"[SYL-JOIN] {lid} {w}: {v['syllables']}")
            variants = []
            for c in uk_to_us_candidates(wl_w):
                if c in cmu:
                    variants.extend(cmu[c])
            if not variants:
                errors.append(f"[CMU-MISS] {lid} {w} not in cmudict")
            else:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL] {lid} {w}: {len(v['syllables'])} vs cmu {sorted({x[0] for x in variants})}")
                idx = ipa_primary_stress_index(v["phonetic"])
                if idx is None or idx not in {x[1] for x in variants}:
                    errors.append(f"[STRESS] {lid} {w}: ipa={v['phonetic']} idx={idx} vs cmu {sorted({x[1] for x in variants})}")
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

        # 3. Check slides & quickCheck
        for s in l["slides"]:
            ve = s["visualExample"]["sentence"]
            r_ve = eval_text_cefr(ve, "B2", cefr, glossed)
            if r_ve["unglossedOorRatio"] > 0.05:
                errors.append(f"[CEFR] {lid}/{s['slideId']} visualExample: {r_ve['unglossedOorRatio']*100:.1f}% > 5% ({r_ve['uniqueUnglossed']})")
            qc = s["quickCheck"]
            if hint_re.search(qc["question"]):
                errors.append(f"[L-HINT] {lid}/{s['slideId']} quickCheck stem hit")
            for oi, opt in enumerate(qc["options"]):
                if paren_re.search(opt):
                    errors.append(f"[L-PAREN] {lid}/{s['slideId']} opt{oi}: {opt!r}")
            mcq_by_cat["quickCheck"].append({"id": f"{lid}/{s['slideId']}", "options": qc["options"], "ci": qc["correctIndex"]})

        # 4. Check microReading (WC, CEFR <= 5%, verbatim quotes, roles)
        mr = l["microReading"]
        segs = mr["segments"]
        roles = {seg["grammarRole"] for seg in segs}
        if not {"subject", "verb", "modifier"}.issubset(roles):
            errors.append(f"[MR-ROLE] {lid} missing core roles: {roles}")
        if sum(1 for seg in segs if seg.get("isTargetVocab")) < 3:
            errors.append(f"[MR-VOCAB] {lid} < 3 target vocab segments")
        mr_text = " ".join(seg["text"] for seg in segs)
        mr_wcs.append(count_en_words(mr_text))
        res_mr = eval_text_cefr(mr_text, "B2", cefr, glossed)
        if res_mr["unglossedOorRatio"] > 0.05:
            errors.append(f"[CEFR] {lid} microReading: {res_mr['unglossedOorRatio']*100:.1f}% > 5% ({res_mr['uniqueUnglossed']})")
        cc = mr["comprehensionCheck"]
        if hint_re.search(cc["question"]):
            errors.append(f"[L-HINT] {lid}/microReading cc stem hit")
        for oi, opt in enumerate(cc["options"]):
            if paren_re.search(opt):
                errors.append(f"[L-PAREN] {lid}/microReading opt{oi}: {opt!r}")
        mcq_by_cat["comprehensionCheck"].append({"id": f"{lid}/mr", "options": cc["options"], "ci": cc["correctIndex"]})
        # Check verbatim English quotes inside comprehensionCheck.explanation
        for qm in re.findall(r"“([A-Za-z][^”]{8,})”", cc["explanation"]):
            if qm.strip() not in mr_text:
                errors.append(f"[QUOTE] {lid}/mr explanation quote not verbatim in microReading: {qm!r}")

        # 5. Check drills (validate_drill, CEFR <= 5%, L-CHUNK, L-LEAK, L-HINT, L-PAREN, listening lexicon, Common Voice)
        for d_idx, d in enumerate(l["scaffoldedDrills"]):
            did = f"{lid}/d{d_idx}:{d['kind']}"
            try:
                bvc.validate_drill(lid, d)
            except AssertionError as exc:
                errors.append(f"[SCHEMA] {did}: {exc}")
            k = d["kind"]

            # L-SRC check
            src_obj = d.get("contentSource") if isinstance(d.get("source"), str) else d.get("source")
            if not isinstance(src_obj, dict) or not src_obj.get("origin") or not src_obj.get("license"):
                errors.append(f"[L-SRC] {did}: missing valid source/contentSource")

            # L-HINT check
            for fld in ("prompt", "zhPrompt", "statement", "template"):
                val = d.get(fld)
                if isinstance(val, str) and hint_re.search(val):
                    errors.append(f"[L-HINT] {did}:{fld}")

            # Check CEFR on spoken scripts / sentences
            texts_to_cefr: List[tuple[str, str]] = []
            if d.get("audioScript"):
                texts_to_cefr.append(("audioScript", " ".join(t["text"] for t in d["audioScript"])))
            if d.get("speakText"):
                texts_to_cefr.append(("speakText", d["speakText"]))
            if d.get("fullSentence"):
                texts_to_cefr.append(("fullSentence", d["fullSentence"]))
            for tag, txt in texts_to_cefr:
                rc = eval_text_cefr(txt, "B2", cefr, glossed)
                if rc["unglossedOorRatio"] > 0.05:
                    errors.append(f"[CEFR] {did} {tag}: {rc['unglossedOorRatio']*100:.1f}% > 5% ({rc['uniqueUnglossed']})")

            if k == "sentence_dictation":
                tip = d.get("phoneticTip", "")
                for ans_w in d.get("expectedWords", []):
                    for vf in lc.word_variants(ans_w):
                        if len(vf) >= 4 and lc.contains_word_ci(tip, vf):
                            errors.append(f"[L-LEAK] {did}: phoneticTip contains {vf!r} (ans={ans_w!r})")
                if isinstance(src_obj, dict) and src_obj.get("origin") == "common_voice_17":
                    cid = src_obj.get("id", "")
                    if cid not in cv_by_id:
                        errors.append(f"[CV] {did}: clipId {cid!r} not in common_voice_screened.json")
                    else:
                        cmeta = cv_by_id[cid]
                        if d["speakText"].strip() != cmeta["sentence"].strip():
                            errors.append(f"[CV] {did}: speakText mismatch vs screened clip {cid}")
                        if src_obj.get("license") != "CC0-1.0" or src_obj.get("audioType") != "human":
                            errors.append(f"[CV] {did}: license/audioType mismatch")
                        hclip = d.get("humanAudioClip") or {}
                        wav_p = root / hclip.get("localAudio", "")
                        if not wav_p.exists():
                            errors.append(f"[CV] {did}: missing local WAV {wav_p}")
                        cv_lessons_seen[lid] = f"{cid} ({hclip.get('accent')})"

            elif k == "guided_listening_cloze":
                gtip = d.get("grammarTip", "")
                for ans_w in d.get("answers", []):
                    for vf in lc.word_variants(ans_w):
                        if len(vf) >= 4 and lc.contains_word_ci(gtip, vf):
                            errors.append(f"[L-LEAK] {did}: grammarTip contains {vf!r} (ans={ans_w!r})")

            elif k == "gap_completion":
                tmpl = d.get("template", "")
                for b_idx, acc_list in enumerate(d.get("answers", [])):
                    prim = acc_list[0].strip()
                    for ans_w in acc_list:
                        if len(ans_w.strip()) >= 4 and lc.contains_word_ci(tmpl, ans_w):
                            errors.append(f"[L-LEAK] {did}:gap{b_idx}: template contains {ans_w!r}")
                    if d.get("source") == "listening":
                        if not (prim.isdigit() or prim.lower() in approved_lex):
                            errors.append(f"[LEXICON] {did}:gap{b_idx}: {prim!r} NOT in listening_lexicon_approved.json")

            elif k == "mcq_single":
                for qi, q in enumerate(d["questions"]):
                    if hint_re.search(q["prompt"]):
                        errors.append(f"[L-HINT] {did}:q{qi}")
                    for oi, opt in enumerate(q["options"]):
                        if paren_re.search(opt):
                            errors.append(f"[L-PAREN] {did}:q{qi}:opt{oi}: {opt!r}")
                    mcq_by_cat["mcq_single"].append({"id": f"{did}:q{qi}", "options": q["options"], "ci": q["correctIndex"]})

            elif k == "mcq_multi":
                for oi, opt in enumerate(d["options"]):
                    if paren_re.search(opt):
                        errors.append(f"[L-PAREN] {did}:opt{oi}: {opt!r}")

            elif k == "svo_spotter":
                if "请仅点选" not in d["prompt"]:
                    errors.append(f"[AMBIG-SVO] {did}: prompt must explicitly specify '请仅点选 N 个单个词'")

            elif k == "dual_mode_sentence_builder":
                for c_type, clist in (("chunk", d["chunks"]), ("distractor", d["distractorChunks"])):
                    for ci, ct in enumerate(clist):
                        s = ct.strip()
                        first_tok = re.split(r"[\s/]+", s)[0].strip("“”\"'()[]").rstrip(",.;:!?")
                        if s and s[0].isupper() and first_tok not in lc.PROPER_NOUN_PREFIXES:
                            errors.append(f"[L-CHUNK] {did} {c_type}[{ci}] capitalized: {s!r}")
                        if s and s[-1] in {".", "?", "!"}:
                            errors.append(f"[L-CHUNK] {did} {c_type}[{ci}] trailing punct: {s!r}")
                if up_ew:
                    ns = norm_up(d["fullSentence"])
                    best = max((tok_jacc(ns, u) for u in up_ew), default=0.0)
                    if best >= 0.70:
                        errors.append(f"[L-UPSTREAM] {did}: earthworm similarity {best:.2f} >= 0.70")

            elif k == "paraphrase_reflex" and up_pairs:
                for p in d["pairs"]:
                    a, b = norm_up(p["stem"]), norm_up(p["paraphrase"])
                    if a and b and (min(a, b), max(a, b)) in up_pairs:
                        errors.append(f"[L-UPSTREAM] {did}: my-ielts pair collision {a!r} <-> {b!r}")

        # 6. Collect exact English texts using extract_items.lesson_items for Harper
        compiled_like = {**l, "vocabDrills": l["vocabWords"]}
        for it in ei.lesson_items(compiled_like):
            for t_idx, txt in enumerate(it.get("english", [])):
                clean = txt.strip()
                if not clean or "[0]" in clean or "___" in clean or len(clean.split()) < 3:
                    continue
                harper_records.append({"id": f"{it['itemId']}#t{t_idx}", "text": clean})

    # Verify Common Voice in L4.5-L4.8
    for req_lid in ("L4.5", "L4.6", "L4.7", "L4.8"):
        if req_lid not in cv_lessons_seen:
            errors.append(f"[CV] Missing Common Voice 17.0 real human clip in {req_lid}")

    # Verify L-WC for stage_4: [150, 300]
    mr_med = statistics.median(mr_wcs) if mr_wcs else 0
    if not (150 <= mr_med <= 300):
        errors.append(f"[L-WC] stage_4 microReading median {mr_med} outside [150, 300]")

    # Verify L-LEN, L-LEN2, L-POS per MCQ category
    pos_summary: Dict[str, str] = {}
    for cat, items in mcq_by_cat.items():
        if not items:
            continue
        strict_longest = 0
        cnt = Counter()
        for it in items:
            opts = it["options"]
            ci = it["ci"]
            cnt[ci] += 1
            cl = len(opts[ci])
            dl = [len(o) for j, o in enumerate(opts) if j != ci]
            if cl > max(dl):
                strict_longest += 1
            med = statistics.median(dl)
            if med > 0 and (cl / med) > 1.3 + 1e-9:
                errors.append(f"[L-LEN2] {it['id']}: len={cl} / med={med:.1f} = {cl/med:.2f} > 1.30")
        ratio = strict_longest / len(items)
        if ratio > 0.43:
            errors.append(f"[L-LEN] {cat}: uniquely longest {strict_longest}/{len(items)} ({ratio:.1%}) > 43%")
        for pos in range(3):
            pct = cnt[pos] / len(items)
            if pct < 0.15 or pct > 0.40:
                errors.append(f"[L-POS] {cat} pos={pos}: {cnt[pos]}/{len(items)} ({pct:.1%}) outside [15%, 40%]")
        pos_summary[cat] = f"0:{cnt[0]}, 1:{cnt[1]}, 2:{cnt[2]} (longest={strict_longest}/{len(items)})"

    # Run Harper British on ALL extracted Stage 4 English texts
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
            f"[HARPER] {iss['id']}: {iss['kind']} -> {iss['problemText']!r} ({iss['message']}) sug={iss['suggestions']}"
        )

    print(
        f"Stage 4 V7.1 Candidate Preflight: lessons={len(STAGE_4_V71_LESSONS)}, "
        f"vocab={sum(len(l['vocabWords']) for l in STAGE_4_V71_LESSONS)}, "
        f"drills={sum(len(l['scaffoldedDrills']) for l in STAGE_4_V71_LESSONS)}"
    )
    print(f"  microReading WC: {mr_wcs} (median={mr_med})")
    print(f"  MCQ distribution: {pos_summary}")
    print(f"  Common Voice human clips: {cv_lessons_seen}")
    print(f"  Harper British: checked={hres['checkedCount']}, issues={hres['totalIssues']}")
    if errors:
        print(f"  ERRORS ({len(errors)}):")
        for e in errors:
            print("   ", e)
        return 1
    print("  ALL PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())

