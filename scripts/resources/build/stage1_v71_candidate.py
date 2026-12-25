#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 1 (L1.1 - L1.8) Rebuilt Open-Resources Curriculum Candidate.

Integrates:
  - cmudict + ipa-dict en_UK minimal pairs (`minimal_pair` drill kind)
  - Tatoeba (CC BY 2.0 FR) CEFR-J A1-A2 sentences (<= 50% of sentence builders per lesson)
  - Ascending pattern & length ladder on every lesson's sentence builders
  - Dictionary-clean syllables/stress & affix-whitelisted morpheme tips (zero folk etymologies)
  - Strictly A1-A2 + lesson-glossed vocabulary (CEFR unglossed <= 2% on every text)
  - Options-only anti-leak MCQs (parallel factual/value choices, balanced correctIndex)
  - 100% objective coverage (>= 2 items per board slide objective)
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any, Dict, List


def tatoeba_src(tid: int, author: str) -> Dict[str, Any]:
    return {
        "origin": "tatoeba",
        "id": f"tatoeba:{tid}",
        "url": f"https://tatoeba.org/en/sentences/show/{tid}",
        "license": "CC-BY-4.0",
        "attribution": f"Tatoeba author {author} (CC BY 2.0 FR)",
    }


def mp_src(cid: str) -> Dict[str, Any]:
    return {
        "origin": "cmudict_ipa_dict",
        "id": f"mp:{cid}",
        "url": "https://github.com/cmusphinx/cmudict",
        "license": "MIT",
        "attribution": "CMU Pronouncing Dictionary (BSD-2-Clause), ipa-dict en_UK (MIT) & Kokoro-82M (Apache-2.0)",
        "audioType": "synthetic",
    }


def self_src(tag: str) -> Dict[str, Any]:
    return {
        "origin": "self_generated",
        "id": tag,
        "license": "CC-BY-SA-4.0",
        "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
    }


STAGE_1_V71_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L1.1: 听说语音底盘：连读、长短元音与 -ed 尾音辨析
    # =========================================================================
    {
        "lessonId": "L1.1",
        "stageId": "stage_1",
        "order": 1,
        "skillTag": "listening",
        "title": "听说语音底盘：辅元连读、最小对立词与 -ed 尾音辨析",
        "subtitle": "通过最小对立词与连读规则建立英式辨音习惯，打通听力第一公里",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力拼写核心词：三档拼写爬坡初识 15 词（跟打→遮盖→盲打）",
        "slides": [
            {
                "slideId": "L1.1_s1",
                "badge": "语音破冰 1/3",
                "headline": "辅元连读：前词辅音直接滑向后词元音",
                "explanation": "英语母语者在正常语速下不会逐个词停顿，而是把前词结尾的辅音直接连到后词开头的元音上，形成顺滑音节。例如 pick up an apple 听起来接近 pi-ku-pa-napple，学会识别连读才能在听力里快速切分词边界。",
                "visualExample": {
                    "sentence": "Students pick up an old book from the desk.",
                    "highlights": [
                        {"text": "Students", "role": "subject", "label": "主语"},
                        {"text": "pick up", "role": "signal", "label": "辅元连读 /pɪ-kʌp/"},
                        {"text": "an old book", "role": "object", "label": "宾语（含连读 an old）"},
                        {"text": "from the desk", "role": "modifier", "label": "地点状语（无辅元连读）"},
                    ],
                    "zhTranslation": "学生们从书桌上拿起一本旧书。",
                },
                "quickCheck": {
                    "question": "在板书例句 “Students pick up an old book from the desk.” 中，一共有几处紧邻的词发生辅元连读（前词尾辅音 + 后词首元音）？",
                    "options": [
                        "1 处",
                        "2 处",
                        "3 处",
                    ],
                    "correctIndex": 2,
                    "why": "共有 3 处紧邻的辅元连读：pick up（/k/+/ʌ/）、up an（/p/+/ə/）与 an old（/n/+/əʊ/）；其后 book from、from the、the desk 均为辅音接辅音，不构成辅元连读。",
                },
            },
            {
                "slideId": "L1.1_s2",
                "badge": "语音破冰 2/3",
                "headline": "最小对立词：一个音素改变整个词义",
                "explanation": "英文里很多高频词只差一个元音或辅音，称为最小对立词（minimal pairs）。例如短元音 /ɪ/ 与长元音 /iː/（ship 船 vs sheep 绵羊，sit 坐 vs seat 座位），以及咬舌音 /θ/ 与 /s/（think 思考 vs sink 下沉）。练听力必须先分清这组核心音素。",
                "visualExample": {
                    "sentence": "We saw a white sheep near the big ship.",
                    "highlights": [
                        {"text": "We", "role": "subject", "label": "主语"},
                        {"text": "saw", "role": "verb", "label": "谓语动词"},
                        {"text": "a white sheep", "role": "object", "label": "长元音 /ʃiːp/"},
                        {"text": "near the big ship", "role": "signal", "label": "短元音 /ʃɪp/"},
                    ],
                    "zhTranslation": "我们在大船附近看见一只白绵羊。",
                },
                "quickCheck": {
                    "question": "下面三个短元音单音节词中，哪一个词的元音与 ship（/ʃɪp/）同为短元音 /ɪ/？",
                    "options": [
                        "sit",
                        "bed",
                        "cat",
                    ],
                    "correctIndex": 0,
                    "why": "sit 读 /sɪt/，与 ship（/ʃɪp/）同发短元音 /ɪ/；bed 发前元音 /e/，cat 发大口元音 /æ/。",
                },
            },
            {
                "slideId": "L1.1_s3",
                "badge": "语音破冰 3/3",
                "headline": "过去式 -ed 尾音的三种读法",
                "explanation": "规则动词加 -ed 时有三种发音：① 清辅音后读轻促的 /t/（如 worked、helped）；② 浊辅音或元音后读 /d/（如 played、cleaned）；③ 词尾本来就是 /t/ 或 /d/ 时，必须多读出一个清晰音节 /ɪd/（如 needed、wanted）。",
                "visualExample": {
                    "sentence": "The school needed a new teacher and opened a class.",
                    "highlights": [
                        {"text": "The school", "role": "subject", "label": "主语"},
                        {"text": "needed", "role": "signal", "label": "d 后加 -ed 读 /ɪd/"},
                        {"text": "a new teacher", "role": "object", "label": "宾语"},
                        {"text": "opened", "role": "verb", "label": "浊辅音 n 后加 -ed 读 /d/"},
                    ],
                    "zhTranslation": "这所学校需要一位新老师并开设了一个班级。",
                },
                "quickCheck": {
                    "question": "下列哪一个规则动词加上 -ed 后，尾音轻读为清辅音 /t/（不增加音节）？",
                    "options": [
                        "played",
                        "worked",
                        "needed",
                    ],
                    "correctIndex": 1,
                    "why": "work 以清辅音 /k/ 结尾，加 -ed 读清辅音 /t/（/wɜːkt/）；played 读 /d/，needed 读 /ɪd/。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "pronunciation",
                "syllables": ["pro", "nun", "ci", "a", "tion"],
                "morphemeTip": "5 音节词，主重音在第 4 音节 /ˈeɪ/ 上；注意拼写是 nun，不含字母 o",
                "phonetic": "/prəˌnʌnsiˈeɪʃən/",
                "pos": "n.",
                "zh": "发音，读音",
            },
            {
                "word": "accent",
                "syllables": ["ac", "cent"],
                "morphemeTip": "2 音节名词，主重音在第 1 音节，注意双写字母 c",
                "phonetic": "/ˈæksent/",
                "pos": "n.",
                "zh": "口音，腔调",
            },
            {
                "word": "syllable",
                "syllables": ["syl", "la", "ble"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈsɪl/，注意中间双写 l",
                "phonetic": "/ˈsɪləbəl/",
                "pos": "n.",
                "zh": "音节",
            },
            {
                "word": "rhythm",
                "syllables": ["rhy", "thm"],
                "morphemeTip": "2 音节名词，主重音在首音节，注意 rh 开头与 y 字母拼写",
                "phonetic": "/ˈrɪðəm/",
                "pos": "n.",
                "zh": "节奏，节拍",
            },
            {
                "word": "dialogue",
                "syllables": ["di", "a", "logue"],
                "morphemeTip": "3 音节名词，主重音在首音节，英式常用结尾 -logue",
                "phonetic": "/ˈdaɪəlɒɡ/",
                "pos": "n.",
                "zh": "对话",
            },
            {
                "word": "repeat",
                "syllables": ["re", "peat"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈpiːt/，ea 发长元音 /iː/",
                "phonetic": "/rɪˈpiːt/",
                "pos": "v.",
                "zh": "重复，跟读",
            },
            {
                "word": "practice",
                "syllables": ["prac", "tice"],
                "morphemeTip": "2 音节词，主重音在首音节；英式名词写作 practice，动词写作 practise",
                "phonetic": "/ˈpræktɪs/",
                "pos": "n.",
                "zh": "练习，训练",
            },
        ],
        "microReading": {
            "title": "Daily Listening Practice in Room Four（四号教室的每日辨音练习）",
            "segments": [
                {"text": "Every morning at nine,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our class", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "meets", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in Room Four", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for daily listening", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "practice.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "practice"},
                {"text": "Our teacher", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plays", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a short", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dialogue", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dialogue"},
                {"text": "in a clear British", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accent"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gives", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "us", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a clear sheet.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mark", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "each first", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "syllable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "syllable"},
                {"text": "with a pencil.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Next,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "we", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "repeat", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "repeat"},
                {"text": "every line", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "twice.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "After two weeks,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our clear", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pronunciation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pronunciation"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rhythm", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "rhythm"},
                {"text": "sound", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "much better", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in class.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "每天上午九点，我们班在四号教室集合进行日常听力练习。老师会播放一段清晰英式口音的简短对话并给我们发一张清晰的练习纸。首先，所有学生用铅笔标出每个单词的首音节，然后我们把每一句跟读两遍。两周之后，我们清晰的发音和节奏在课堂上听起来好多了。",
            "comprehensionCheck": {
                "question": "根据短文，学生们用哪一种文具在练习纸上标出音节？",
                "options": [
                    "铅笔",
                    "钢笔",
                    "红笔",
                ],
                "correctIndex": 0,
                "explanation": "短文第三句原文为 “First, all students mark each first syllable with a pencil.”，说明学生使用铅笔标记音节。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "minimal_pair",
                "title": "长短元音最小对立词辨音",
                "contrastLabel": "短元音 /ɪ/ vs 长元音 /iː/",
                "tip": "短元音 /ɪ/ 口型放松、发音短促；长元音 /iː/ 嘴角向两侧拉开、声音拉长。",
                "audioType": "synthetic",
                "items": [
                    {"wordA": "ship", "ipaA": "/ʃɪp/", "zhA": "船", "wordB": "sheep", "ipaB": "/ʃiːp/", "zhB": "绵羊", "targetSide": 1},
                    {"wordA": "sit", "ipaA": "/sɪt/", "zhA": "坐", "wordB": "seat", "ipaB": "/siːt/", "zhB": "座位", "targetSide": 0},
                    {"wordA": "fill", "ipaA": "/fɪl/", "zhA": "装满", "wordB": "feel", "ipaB": "/fiːl/", "zhB": "感觉", "targetSide": 1},
                ],
                "source": mp_src("IH_IY"),
            },
            {
                "kind": "minimal_pair",
                "title": "咬舌音最小对立词辨音",
                "contrastLabel": "咬舌音 /θ/ vs 齿龈音 /s/",
                "tip": "发 /θ/ 时舌尖轻触上下齿之间送气，不要发成平舌的 /s/。",
                "audioType": "synthetic",
                "items": [
                    {"wordA": "think", "ipaA": "/θɪŋk/", "zhA": "思考", "wordB": "sink", "ipaB": "/sɪŋk/", "zhB": "下沉", "targetSide": 0},
                    {"wordA": "thick", "ipaA": "/θɪk/", "zhA": "厚的", "wordB": "sick", "ipaB": "/sɪk/", "zhB": "生病的", "targetSide": 1},
                    {"wordA": "thing", "ipaA": "/θɪŋ/", "zhA": "事情", "wordB": "sing", "ipaB": "/sɪŋ/", "zhB": "唱歌", "targetSide": 0},
                ],
                "source": mp_src("TH_S"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【辅元连读】注意动词短语与不定冠词之间连读形成的顺滑音流。",
                "speakText": "Please pick up an apple at the shop.",
                "template": "Please pick [0] [1] apple at the shop.",
                "expectedWords": ["up", "an"],
                "source": self_src("L1.1_d2"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【-ed 过去式尾音】注意清辅音后读 /t/，/d/ 结尾后多读一拍 /ɪd/。",
                "speakText": "We worked hard and needed more practice.",
                "template": "We [0] hard and [1] more practice.",
                "expectedWords": ["worked", "needed"],
                "source": self_src("L1.1_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "那所学校当时需要一位新老师。",
                "grammarHint": "主语 + 过去式动词（-ed 读 /ɪd/）+ 宾语，按英文主谓宾顺序拼出整句。",
                "chunks": ["the school", "needed", "a new teacher"],
                "distractorChunks": ["need", "new teachers"],
                "fullSentence": "The school needed a new teacher.",
                "pattern": "主语 + 过去式动词 + 宾语",
                "length": 6,
                "source": tatoeba_src(48955, "wondersz1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "学生们每天在课堂上一起重复简短的对话。",
                "grammarHint": "固定语序：主语 + 动词 + 宾语 + 地点短语 + 时间短语。",
                "chunks": ["students", "repeat", "short dialogues", "together in class", "every day"],
                "distractorChunks": ["repeats", "short dialogue"],
                "fullSentence": "Students repeat short dialogues together in class every day.",
                "pattern": "主谓宾 + 地点 + 时间",
                "length": 9,
                "source": self_src("L1.1_d5"),
            },
        ],
        "optionalSearchKeywords": ["英语连读弱读", "最小对立词 英语发音"],
    },

    # =========================================================================
    # L1.2: 音节切分与四大高频词性后缀（-tion / -ment / -able / -ive）
    # =========================================================================
    {
        "lessonId": "L1.2",
        "stageId": "stage_1",
        "order": 2,
        "skillTag": "grammar_vocab",
        "title": "长词音节切分与四大词性后缀（-tion / -ment / -able / -ive）",
        "subtitle": "按元音切开多音节词，并用名词与形容词后缀一眼判词性",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "fsrs_review",
        "star3Homework": "完成本课核心词汇 FSRS 复习队列，按三档拼写爬坡完成首次跟打",
        "slides": [
            {
                "slideId": "L1.2_s1",
                "badge": "构词基础 1/3",
                "headline": "数清元音音节，把长词拆成好读的小块",
                "explanation": "记忆多音节词不要逐个死记字母，而是按发音里的元音把单词切成 2 到 4 个音节。例如 apartment 切成 a · part · ment 三拍，重音落在第 2 拍 part 上，边读音节边拼写更不容易漏字母。",
                "visualExample": {
                    "sentence": "Her small apartment is near the train station.",
                    "highlights": [
                        {"text": "Her small apartment", "role": "subject", "label": "3音节 a·part·ment"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "near the train station", "role": "modifier", "label": "2音节 sta·tion"},
                    ],
                    "zhTranslation": "她的小公寓靠近火车站。",
                },
                "quickCheck": {
                    "question": "按照词典读音，板书例句中的单词 “station”（/ˈsteɪʃən/）一共有几个音节？",
                    "options": [
                        "2 个音节",
                        "3 个音节",
                        "4 个音节",
                    ],
                    "correctIndex": 0,
                    "why": "station 读作 /ˈsteɪʃən/，按发音包含 sta · tion 共 2 个音节。",
                },
            },
            {
                "slideId": "L1.2_s2",
                "badge": "构词基础 2/3",
                "headline": "名词高频后缀：-tion 与 -ment",
                "explanation": "以 -tion（如 station、question）或 -ment（如 movement、apartment）结尾的英文词绝大多数是名词，在句子中常站在冠词 a/an/the 后面，充当主语或宾语。",
                "visualExample": {
                    "sentence": "Any student can answer that simple question.",
                    "highlights": [
                        {"text": "Any student", "role": "subject", "label": "主语"},
                        {"text": "can answer", "role": "verb", "label": "情态动词 + 动词"},
                        {"text": "that simple question", "role": "object", "label": "-tion 名词作宾语"},
                    ],
                    "zhTranslation": "任何学生都能回答那个简单的问题。",
                },
                "quickCheck": {
                    "question": "在短语 “a quick movement” 中，后缀 -ment 说明 movement 的词性是什么？",
                    "options": [
                        "动词",
                        "名词",
                        "副词",
                    ],
                    "correctIndex": 1,
                    "why": "动词 move 加上名词后缀 -ment 构成名词 movement（移动、动作），且位于冠词 a 和形容词 quick 之后。",
                },
            },
            {
                "slideId": "L1.2_s3",
                "badge": "构词基础 3/3",
                "headline": "形容词高频后缀：-able / -ible 与 -ive",
                "explanation": "以 -able / -ible（如 comfortable、possible）或 -ive（如 active、effective）结尾的词通常是形容词，专门用来修饰名词或跟在 be 动词后面描述事物特征。",
                "visualExample": {
                    "sentence": "This study plan is simple and effective.",
                    "highlights": [
                        {"text": "This study plan", "role": "subject", "label": "主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "simple and effective", "role": "modifier", "label": "-ive 形容词作表语"},
                    ],
                    "zhTranslation": "这个学习计划简单又有效。",
                },
                "quickCheck": {
                    "question": "在句子 “This study plan is simple and effective.” 中，以 -ive 结尾并表示“有效的”形容词是哪一个？",
                    "options": [
                        "comfortable",
                        "possible",
                        "effective",
                    ],
                    "correctIndex": 2,
                    "why": "三个选项都是本页所学的形容词，其中 effective 由名词 effect 加形容词后缀 -ive 构成，意为“有效的”。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "station",
                "syllables": ["sta", "tion"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈsteɪ/，后缀 -tion 标示名词",
                "phonetic": "/ˈsteɪʃən/",
                "pos": "n.",
                "zh": "车站",
            },
            {
                "word": "question",
                "syllables": ["ques", "tion"],
                "morphemeTip": "2 音节名词，主重音在首音节，注意 qu 组合与 -tion 结尾",
                "phonetic": "/ˈkwestʃən/",
                "pos": "n.",
                "zh": "问题",
            },
            {
                "word": "apartment",
                "syllables": ["a", "part", "ment"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈpɑːt/，后缀 -ment 标示名词",
                "phonetic": "/əˈpɑːtmənt/",
                "pos": "n.",
                "zh": "公寓套房",
            },
            {
                "word": "movement",
                "syllables": ["move", "ment"],
                "morphemeTip": "move + ment ➔ 移动、运动（动词加名词后缀 -ment）",
                "phonetic": "/ˈmuːvmənt/",
                "pos": "n.",
                "zh": "移动，运动",
            },
            {
                "word": "comfortable",
                "syllables": ["com", "fort", "a", "ble"],
                "morphemeTip": "comfort + able ➔ 舒适的（名词加形容词后缀 -able）",
                "phonetic": "/ˈkʌmftəbəl/",
                "pos": "adj.",
                "zh": "舒适的",
            },
            {
                "word": "possible",
                "syllables": ["pos", "si", "ble"],
                "morphemeTip": "3 音节形容词，主重音在首音节，注意双写 s 与 -ible 结尾",
                "phonetic": "/ˈpɒsəbəl/",
                "pos": "adj.",
                "zh": "可能的",
            },
            {
                "word": "active",
                "syllables": ["ac", "tive"],
                "morphemeTip": "act + ive ➔ 活跃的、积极的（动词加形容词后缀 -ive）",
                "phonetic": "/ˈæktɪv/",
                "pos": "adj.",
                "zh": "活跃的，积极的",
            },
            {
                "word": "effective",
                "syllables": ["ef", "fec", "tive"],
                "morphemeTip": "effect + ive ➔ 有效的（名词加形容词后缀 -ive）",
                "phonetic": "/ɪˈfektɪv/",
                "pos": "adj.",
                "zh": "有效的",
            },
        ],
        "microReading": {
            "title": "A Comfortable Room Near the Station（车站附近的舒适房间）",
            "segments": [
                {"text": "My sister", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lives", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in a quiet", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "apartment", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "apartment"},
                {"text": "near the south", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "station", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "station"},
                {"text": "with two", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "old friends.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Her wooden chair", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "simple", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "but", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "very", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comfortable.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "comfortable"},
                {"text": "She", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "meets", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "active", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "active"},
                {"text": "study group", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in the school hall", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every evening.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "someone", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "asks", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a hard", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "question,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "question"},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "find", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "effective", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "effective"},
                {"text": "answer", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "together.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "With daily", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "movement", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "movement"},
                {"text": "and good sleep,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "real success", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "always", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "possible.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "possible"},
            ],
            "fullZhTranslation": "我姐姐和两位老朋友住在南站附近一间安静的公寓里。她的木椅简单但非常舒适。她每天晚上都在学校礼堂和一个活跃的学习小组碰面。当有人提出难题时，大家会一起找到有效的答案。配合每天的适度活动和良好睡眠，真正的成功总是可能的。",
            "comprehensionCheck": {
                "question": "根据短文，作者姐姐住的公寓位于哪一座车站附近？",
                "options": [
                    "北站附近",
                    "西站附近",
                    "南站附近",
                ],
                "correctIndex": 2,
                "explanation": "短文第一句原文为 “My sister lives in a quiet apartment near the south station with two old friends.”，即南站附近。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "minimal_pair",
                "title": "前元音最小对立词辨音",
                "contrastLabel": "前元音 /e/ vs 大口 /æ/",
                "tip": "发 /e/ 时嘴角微开；发 /æ/ 时下巴明显向下张开，声音更饱满。",
                "audioType": "synthetic",
                "items": [
                    {"wordA": "bed", "ipaA": "/bed/", "zhA": "床", "wordB": "bad", "ipaB": "/bæd/", "zhB": "坏的", "targetSide": 0},
                    {"wordA": "head", "ipaA": "/hed/", "zhA": "头", "wordB": "had", "ipaB": "/hæd/", "zhB": "有(过去式)", "targetSide": 1},
                    {"wordA": "beg", "ipaA": "/beɡ/", "zhA": "恳求", "wordB": "bag", "ipaB": "/bæɡ/", "zhB": "包", "targetSide": 1},
                ],
                "source": mp_src("EH_AE"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【音节拆拼与 -ment 名词后缀】空前有冠词与形容词，听音按 3 个音节拆拼填入以 -ment 结尾的单数可数名词（限填 1 词）。",
                "contextBefore": "My sister rented a quiet",
                "contextAfter": "near the south station.",
                "answers": ["apartment"],
                "speakText": "My sister rented a quiet apartment near the south station.",
                "source": self_src("L1.2_d1"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词 The/the 与时间短语），依次对应【主语核心名词】【谓语动词】【宾语核心名词】：",
                "tokens": ["The", "train", "leaves", "the", "station", "at", "noon."],
                "targetIndices": [1, 2, 4],
                "explanation": "仅选 3 个中心词：主语核心名词 train，谓语动词 leaves，-tion 宾语核心名词 station。",
                "source": self_src("L1.2_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "这张椅子非常舒适。",
                "grammarHint": "主系表结构：主语 + is + 副词 + -able 形容词。",
                "chunks": ["this chair", "is", "very comfortable"],
                "distractorChunks": ["are", "very comfort"],
                "fullSentence": "This chair is very comfortable.",
                "pattern": "主语 + be + -able 形容词",
                "length": 5,
                "source": tatoeba_src(61330, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "任何学生都可以回答那个简单的问题。",
                "grammarHint": "固定语序：主语 + 情态动词短语 + 宾语（含 -tion 名词）。",
                "chunks": ["any student", "can answer", "that simple question"],
                "distractorChunks": ["can answers", "those simple question"],
                "fullSentence": "Any student can answer that simple question.",
                "pattern": "主语 + can + 动词 + -tion 宾语",
                "length": 7,
                "source": self_src("L1.2_d4"),
            },
            {
                "kind": "paraphrase_reflex",
                "title": "本课词性后缀与近义配对",
                "pairs": [
                    {"stem": "effective", "paraphrase": "working well", "zh": "有效的", "ruleType": "形容词释义"},
                    {"stem": "comfortable", "paraphrase": "nice to sit on", "zh": "舒适的", "ruleType": "-able 释义"},
                    {"stem": "possible", "paraphrase": "able to happen", "zh": "可能的", "ruleType": "-ible 释义"},
                    {"stem": "movement", "paraphrase": "change of position", "zh": "移动", "ruleType": "-ment 释义"},
                ],
                "source": self_src("L1.2_d5"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【音节切分与名词后缀 -ment/-tion】先数清元音音节，再依次拼出句中缺失的 3 音节名词与 2 音节名词（各填 1 词）。",
                "speakText": "Her apartment is near the south station.",
                "template": "Her [0] is near the south [1].",
                "expectedWords": ["apartment", "station"],
                "source": self_src("L1.2_d6"),
            },
        ],
        "optionalSearchKeywords": ["英语音节切分", "英语名词后缀 形容词后缀"],
    },

    # =========================================================================
    # L1.3: 公认高频前缀与后缀（un- / re- / -ful / -less / -er）
    # =========================================================================
    {
        "lessonId": "L1.3",
        "stageId": "stage_1",
        "order": 3,
        "skillTag": "grammar_vocab",
        "title": "公认高频词缀：否定前缀 un-、重复前缀 re- 与三大形容词/人物后缀",
        "subtitle": "只用词典公认的高频前后缀扩展词汇量，拒绝牵强拆词",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "fsrs_review",
        "star3Homework": "完成本课派生词 FSRS 卡片复习并复习 10 个核心词",
        "slides": [
            {
                "slideId": "L1.3_s1",
                "badge": "词缀核心 1/3",
                "headline": "否定前缀 un-：直接把形容词翻成反义",
                "explanation": "前缀 un- 是英语里最透明的否定前缀，加在常见形容词前表示“不……”，例如 happy → unhappy（不开心的），usual → unusual（不寻常的）。记住：只拆分词典公认的真实词缀，不强行拆开无法还原的词。",
                "visualExample": {
                    "sentence": "The quiet boy looked unhappy about the unusual storm.",
                    "highlights": [
                        {"text": "The quiet boy", "role": "subject", "label": "主语"},
                        {"text": "looked", "role": "verb", "label": "系动词"},
                        {"text": "unhappy", "role": "signal", "label": "un- + happy（不开心）"},
                        {"text": "unusual", "role": "signal", "label": "un- + usual（不寻常的）"},
                    ],
                    "zhTranslation": "这个安静的男孩对这场反常的风暴显得很不开心。",
                },
                "quickCheck": {
                    "question": "要给形容词 usual（寻常的）加上否定前缀构成“不寻常的”，应该选用下面哪一个前缀？",
                    "options": [
                        "re-",
                        "dis-",
                        "un-",
                    ],
                    "correctIndex": 2,
                    "why": "前缀 un- 是英语最常见的否定前缀，加在 usual 前构成 unusual（不寻常的）。",
                },
            },
            {
                "slideId": "L1.3_s2",
                "badge": "词缀核心 2/3",
                "headline": "动词前缀 re-：表示“再一次”或“回到原处”",
                "explanation": "加在动词前面的 re- 常见两种意思：① 表示“重新、再做一遍”，如 write → rewrite（重写）；② 表示“返回、归还”，如 return（返回、归还图书）。",
                "visualExample": {
                    "sentence": "Please rewrite the short note and return the book.",
                    "highlights": [
                        {"text": "rewrite", "role": "signal", "label": "re- + write（重写）"},
                        {"text": "the short note", "role": "object", "label": "宾语 1"},
                        {"text": "return", "role": "signal", "label": "re- 表示归还"},
                        {"text": "the book", "role": "object", "label": "宾语 2"},
                    ],
                    "zhTranslation": "请重写这张简短的便条并归还那本书。",
                },
                "quickCheck": {
                    "question": "在板书例句 “Please rewrite the short note and return the book.” 中，表示“归还”的 re- 动词是哪一个？",
                    "options": [
                        "repeat",
                        "return",
                        "rewrite",
                    ],
                    "correctIndex": 1,
                    "why": "return 中的 re- 表示“返回、归还”；rewrite 表示“重写”，repeat 表示“重复”。",
                },
            },
            {
                "slideId": "L1.3_s3",
                "badge": "词缀核心 3/3",
                "headline": "正反后缀 -ful / -less 与人物后缀 -er",
                "explanation": "名词加上 -ful 变成“充满……的”（如 care → careful 细心的，use → useful 有用的）；加上 -less 变成“缺乏……的”（如 careless 粗心的）；动词加上 -er 常表示“做这件事的人”（如 teach → teacher 老师）。",
                "visualExample": {
                    "sentence": "A careful teacher gives useful notes to every class.",
                    "highlights": [
                        {"text": "A careful teacher", "role": "subject", "label": "-ful 形容词 + -er 人物名词"},
                        {"text": "gives", "role": "verb", "label": "谓语动词"},
                        {"text": "useful notes", "role": "object", "label": "use + -ful（有用的）"},
                    ],
                    "zhTranslation": "一位细心的老师会给每个班级提供有用的笔记。",
                },
                "quickCheck": {
                    "question": "在 careful 与 careless 这一对派生词中，后缀 -less 表示什么意思？",
                    "options": [
                        "充满……的",
                        "做某事的人",
                        "缺乏……的",
                    ],
                    "correctIndex": 2,
                    "why": "-ful 表示“充满……的”（careful 细心的），而 -less 表示“没有、缺乏……的”（careless 粗心的）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "unhappy",
                "syllables": ["un", "hap", "py"],
                "morphemeTip": "un + happy ➔ 不开心的（否定前缀 un-）",
                "phonetic": "/ʌnˈhæpi/",
                "pos": "adj.",
                "zh": "不开心的",
            },
            {
                "word": "unusual",
                "syllables": ["un", "u", "su", "al"],
                "morphemeTip": "un + usual ➔ 不寻常的（否定前缀 un-）",
                "phonetic": "/ʌnˈjuːʒuəl/",
                "pos": "adj.",
                "zh": "不寻常的，罕见的",
            },
            {
                "word": "rewrite",
                "syllables": ["re", "write"],
                "morphemeTip": "re + write ➔ 重写（重复前缀 re-）",
                "phonetic": "/ˌriːˈraɪt/",
                "pos": "v.",
                "zh": "重写，改写",
            },
            {
                "word": "return",
                "syllables": ["re", "turn"],
                "morphemeTip": "re + turn ➔ 返回，归还",
                "phonetic": "/rɪˈtɜːn/",
                "pos": "v.",
                "zh": "返回，归还",
            },
            {
                "word": "careful",
                "syllables": ["care", "ful"],
                "morphemeTip": "care + ful ➔ 细心的，小心的（后缀 -ful）",
                "phonetic": "/ˈkeəfəl/",
                "pos": "adj.",
                "zh": "细心的，小心的",
            },
            {
                "word": "useful",
                "syllables": ["use", "ful"],
                "morphemeTip": "use + ful ➔ 有用的（后缀 -ful）",
                "phonetic": "/ˈjuːsfəl/",
                "pos": "adj.",
                "zh": "有用的",
            },
            {
                "word": "careless",
                "syllables": ["care", "less"],
                "morphemeTip": "care + less ➔ 粗心的，大意的（否定后缀 -less）",
                "phonetic": "/ˈkeələs/",
                "pos": "adj.",
                "zh": "粗心的，大意的",
            },
            {
                "word": "teacher",
                "syllables": ["teach", "er"],
                "morphemeTip": "teach + er ➔ 教师，老师（人物后缀 -er）",
                "phonetic": "/ˈtiːtʃə/",
                "pos": "n.",
                "zh": "教师，老师",
            },
        ],
        "microReading": {
            "title": "Learning from a Careless Draft（从一份粗心草稿中进步）",
            "segments": [
                {"text": "Last week,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "my friend", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "felt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unhappy", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "unhappy"},
                {"text": "because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "teacher", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "teacher"},
                {"text": "found", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "three", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "careless", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "careless"},
                {"text": "mistakes", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on his short paper.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Such fast work", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "was", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unusual", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "unusual"},
                {"text": "for a good student", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in that class.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "She", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gave", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "him", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "useful", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "useful"},
                {"text": "list", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helped", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "him", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rewrite", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "rewrite"},
                {"text": "the whole page.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "He", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "took", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "careful", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "careful"},
                {"text": "notes", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all evening", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "will", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "return", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "return"},
                {"text": "the library book", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on Friday morning.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "上周，我的朋友很不开心，因为老师在他的短文里发现了三处粗心错误。对那个班里的好学生来说，这么仓促的作业实属反常。老师给了他一张有用的清单，并帮他重写整页。他整个晚上都做了细致的笔记，并将在周五上午归还那本图书馆的书。",
            "comprehensionCheck": {
                "question": "根据短文，老师在这位朋友的短文里一共发现几处粗心错误？",
                "options": [
                    "五处",
                    "四处",
                    "三处",
                ],
                "correctIndex": 2,
                "explanation": "短文第一句原文为 “his teacher found three careless mistakes on his short paper.”，共三处错误。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词 The/the 与频率时间短语），依次对应【主语核心名词】【谓语动词】【宾语核心名词】：",
                "tokens": ["The", "student", "rewrites", "the", "paragraph", "every", "Friday."],
                "targetIndices": [1, 2, 4],
                "explanation": "仅选 3 个中心词：主语核心名词 student，谓语动词 rewrites，宾语核心名词 paragraph。",
                "source": self_src("L1.3_d0"),
            },
            {
                "kind": "paraphrase_reflex",
                "title": "高频前缀与后缀派生词迁移配对",
                "pairs": [
                    {"stem": "unfair", "paraphrase": "not fair", "zh": "不公平的", "ruleType": "前缀 un-"},
                    {"stem": "rebuild", "paraphrase": "build again", "zh": "重建", "ruleType": "前缀 re-"},
                    {"stem": "helpless", "paraphrase": "without help", "zh": "无助的", "ruleType": "后缀 -less"},
                    {"stem": "helpful", "paraphrase": "giving help", "zh": "有帮助的", "ruleType": "后缀 -ful"},
                ],
                "source": self_src("L1.3_d1"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "检查习惯与作业质量",
                "zhChain": ["学生写完后仔细检查", "从而减少粗心错误"],
                "sentenceTemplate": "A [0] student checks every line and avoids [1] mistakes.",
                "wordBank": ["careful", "careless", "unusual"],
                "expectedSlots": ["careful", "careless"],
                "fullModelSentence": "A careful student checks every line and avoids careless mistakes.",
                "source": self_src("L1.3_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我的词典非常有用。",
                "grammarHint": "主系表结构：主语 + is + 程度副词 + -ful 形容词。",
                "chunks": ["my dictionary", "is", "very useful"],
                "distractorChunks": ["are", "very use"],
                "fullSentence": "My dictionary is very useful.",
                "pattern": "主语 + be + -ful 形容词",
                "length": 5,
                "source": tatoeba_src(251056, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "学生们必须向图书馆归还借来的书。",
                "grammarHint": "固定语序：主语 + 情态动词 + re-动词 + 宾语 + 介词短语。",
                "chunks": ["students", "must return", "borrowed books", "to the library"],
                "distractorChunks": ["must returns", "return to"],
                "fullSentence": "Students must return borrowed books to the library.",
                "pattern": "主语 + must + re-动词 + 宾语 + 去向",
                "length": 7,
                "source": self_src("L1.3_d4"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有不定冠词 an，空后有名词 storm，填入以 un- 开头的形容词。",
                "contextBefore": "The weather report warned about an",
                "contextAfter": "storm near the coast.",
                "answers": ["unusual"],
                "speakText": "The weather report warned about an unusual storm near the coast.",
                "source": self_src("L1.3_d5"),
            },
        ],
        "optionalSearchKeywords": ["英语常见前缀后缀", "un- re- -ful -less 构词"],
    },

    # =========================================================================
    # L1.4: 英文句子的脊椎骨：主谓宾 (SVO) 与主系表 (SVC) 基本句型
    # =========================================================================
    {
        "lessonId": "L1.4",
        "stageId": "stage_1",
        "order": 4,
        "skillTag": "grammar_vocab",
        "title": "英文句子的脊椎骨：主谓宾 (SVO) 与主系表 (SVC) 核心语序",
        "subtitle": "一眼抓住主语、动词和宾语/表语，建立稳定英文语序直觉",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句拆解模块前 5 句主干定位与双模造句",
        "slides": [
            {
                "slideId": "L1.4_s1",
                "badge": "句型核心 1/3",
                "headline": "主谓宾（SVO）：谁 + 做什么 + 对象",
                "explanation": "英语最核心的动作句骨架是【主语 + 实义动词 + 宾语】。读句子时先找出“谁发出动作”（主语）和“动作是什么”（动词），再去抓“动作落到谁身上”（宾语），就能迅速看懂句意。",
                "visualExample": {
                    "sentence": "Many students read short books.",
                    "highlights": [
                        {"text": "Many students", "role": "subject", "label": "主语 (S)"},
                        {"text": "read", "role": "verb", "label": "谓语动词 (V)"},
                        {"text": "short books", "role": "object", "label": "宾语 (O)"},
                    ],
                    "zhTranslation": "许多学生阅读简短的书籍。",
                },
                "quickCheck": {
                    "question": "在句子 “The advisor checks our weekly schedule.” 中，哪一个词充当动作的核心宾语？",
                    "options": [
                        "advisor",
                        "checks",
                        "schedule",
                    ],
                    "correctIndex": 2,
                    "why": "advisor 是主语，checks 是谓语动词，schedule 则是动作 checks 的核心宾语。",
                },
            },
            {
                "slideId": "L1.4_s2",
                "badge": "句型核心 2/3",
                "headline": "主系表（SVC）：描述人或事物的状态与特征",
                "explanation": "当句子不是讲“做某个动作”，而是讲“是什么”或“怎么样”时，要用【主语 + 系动词（be / feel / look / become）+ 表语（名词或形容词）】，千万不能漏掉 be 动词！",
                "visualExample": {
                    "sentence": "The campus library is bright and quiet.",
                    "highlights": [
                        {"text": "The campus library", "role": "subject", "label": "主语 (S)"},
                        {"text": "is", "role": "verb", "label": "系动词 (be)"},
                        {"text": "bright and quiet", "role": "modifier", "label": "形容词表语 (C)"},
                    ],
                    "zhTranslation": "校园图书馆明亮又安静。",
                },
                "quickCheck": {
                    "question": "在板书例句 “The campus library is bright and quiet.” 中，位于系动词 is 后面的 “bright and quiet” 充当哪一种句子成分？",
                    "options": [
                        "宾语",
                        "表语",
                        "主语",
                    ],
                    "correctIndex": 1,
                    "why": "系动词 is 后面接形容词 bright and quiet 描述主语状态，构成主系表（SVC）结构中的表语。",
                },
            },
            {
                "slideId": "L1.4_s3",
                "badge": "句型核心 3/3",
                "headline": "第三人称单数一致：单数主语配动词 -s",
                "explanation": "在一般现在时里，只要主语是单数第三人称（he / she / it / a student / the library），后面的实义动词必须加 -s 或 -es（如 opens、studies、finishes）；复数主语则用动词原形。",
                "visualExample": {
                    "sentence": "The library opens early and helps every student.",
                    "highlights": [
                        {"text": "The library", "role": "subject", "label": "单数主语"},
                        {"text": "opens", "role": "verb", "label": "动词加 -s"},
                        {"text": "helps", "role": "verb", "label": "并列动词也加 -s"},
                        {"text": "every student", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "图书馆很早开门并帮助每一位学生。",
                },
                "quickCheck": {
                    "question": "句子 “Many students ___ their homework before five o'clock.” 中主语为复数，一般现在时空白处应填哪一个动词形式？",
                    "options": [
                        "finished",
                        "finish",
                        "finishes",
                    ],
                    "correctIndex": 1,
                    "why": "主语 Many students 是复数，一般现在时应使用动词原形 finish；单数第三人称主语才加 -es 变为 finishes。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "student",
                "syllables": ["stu", "dent"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈstjuː/",
                "phonetic": "/ˈstjuːdənt/",
                "pos": "n.",
                "zh": "学生",
            },
            {
                "word": "library",
                "syllables": ["li", "bra", "ry"],
                "morphemeTip": "3 音节名词，主重音在首音节，注意中间 br 拼写",
                "phonetic": "/ˈlaɪbrəri/",
                "pos": "n.",
                "zh": "图书馆",
            },
            {
                "word": "lesson",
                "syllables": ["les", "son"],
                "morphemeTip": "2 音节名词，主重音在首音节，注意双写 s",
                "phonetic": "/ˈlesən/",
                "pos": "n.",
                "zh": "课程，一节课",
            },
            {
                "word": "schedule",
                "syllables": ["sched", "ule"],
                "morphemeTip": "2 音节名词，英式读 /ˈʃedjuːl/，美式读 /ˈskedʒuːl/",
                "phonetic": "/ˈʃedjuːl/",
                "pos": "n.",
                "zh": "时间表，日程",
            },
            {
                "word": "campus",
                "syllables": ["cam", "pus"],
                "morphemeTip": "2 音节名词，主重音在首音节，常用搭配 on campus（在校园里）",
                "phonetic": "/ˈkæmpəs/",
                "pos": "n.",
                "zh": "大学校园",
            },
            {
                "word": "homework",
                "syllables": ["home", "work"],
                "morphemeTip": "home + work ➔ 家庭作业（不可数名词，不加 -s）",
                "phonetic": "/ˈhəʊmwɜːk/",
                "pos": "n.",
                "zh": "家庭作业（不可数）",
            },
            {
                "word": "advisor",
                "syllables": ["ad", "vi", "sor"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈvaɪ/，表示学业顾问、导师",
                "phonetic": "/ədˈvaɪzə/",
                "pos": "n.",
                "zh": "顾问，学业导师",
            },
        ],
        "microReading": {
            "title": "A Clear Study Plan on Campus（校园里的清晰学习计划）",
            "segments": [
                {"text": "Every new", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "student", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "student"},
                {"text": "meets", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advisor", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "advisor"},
                {"text": "during the first week", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "campus.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "campus"},
                {"text": "Together in a small office,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "make", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a simple weekly", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "schedule", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "schedule"},
                {"text": "for each subject.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The first morning", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lesson", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "lesson"},
                {"text": "starts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at half past eight", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in Building Two.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "After lunch,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the main", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "library", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "library"},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "bright and quiet,", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "finish", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their daily", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "homework", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "homework"},
                {"text": "before five o'clock.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "每位新生在校园第一周都会见一位学业导师。他们在一间小办公室里一起为每门课制定简单的每周时间表。第一节早课八点半在二号楼开始。午饭后，主图书馆明亮又安静，因此所有学生都会在五点前完成当天的家庭作业。",
            "comprehensionCheck": {
                "question": "根据短文，第一节早课在几点开始？",
                "options": [
                    "八点半",
                    "九点整",
                    "九点半",
                ],
                "correctIndex": 0,
                "explanation": "短文第三句原文为 “The first morning lesson starts at half past eight in Building Two.”，即八点半开始。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词 The/the 与副词 clearly），依次对应【主语核心名词】【谓语动词】【宾语核心名词】：",
                "tokens": ["The", "advisor", "explains", "the", "schedule", "clearly."],
                "targetIndices": [1, 2, 4],
                "explanation": "仅选 3 个中心词：主语核心名词 advisor，谓语动词 explains，宾语核心名词 schedule。",
                "source": self_src("L1.4_d0"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词 The、修饰名词 campus 与副词 very），依次对应【主语核心名词】【系动词】【表语形容词】：",
                "tokens": ["The", "campus", "library", "is", "very", "quiet."],
                "targetIndices": [2, 3, 5],
                "explanation": "仅选 3 个中心词：主语核心名词 library，系动词 is，表语形容词 quiet。",
                "source": self_src("L1.4_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "许多人会犯相似的错误。",
                "grammarHint": "主谓宾（SVO）：主语 + 复数动词原形 + 宾语。",
                "chunks": ["many people", "make", "similar mistakes"],
                "distractorChunks": ["makes", "similar mistake"],
                "fullSentence": "Many people make similar mistakes.",
                "pattern": "主谓宾 SVO",
                "length": 5,
                "source": tatoeba_src(2442254, "FeuDRenais2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "那位学生每天完成她的家庭作业。",
                "grammarHint": "固定语序：单数主语 + 三单动词（-es）+ 宾语 + 句末时间状语。",
                "chunks": ["that student", "finishes", "her homework", "every day"],
                "distractorChunks": ["finish", "her homeworks"],
                "fullSentence": "That student finishes her homework every day.",
                "pattern": "单数主语 + 三单动词 + 宾语 + 时间",
                "length": 7,
                "source": self_src("L1.4_d3"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "制定课表与按时交作业",
                "zhChain": ["清晰的每周课表", "帮助学生按时完成作业"],
                "sentenceTemplate": "A clear [0] helps each student finish [1] on time.",
                "wordBank": ["schedule", "homework", "campus"],
                "expectedSlots": ["schedule", "homework"],
                "fullModelSentence": "A clear schedule helps each student finish homework on time.",
                "source": self_src("L1.4_d4"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "单数主语 The library 后接一般现在时动词，听音填入带第三人称单数 -s 的动词。",
                "contextBefore": "The campus library",
                "contextAfter": "at eight o'clock on weekdays.",
                "answers": ["opens"],
                "speakText": "The campus library opens at eight o'clock on weekdays.",
                "source": self_src("L1.4_d5"),
            },
        ],
        "optionalSearchKeywords": ["英语五大基本句型", "主谓宾 主系表 第三人称单数"],
    },

    # =========================================================================
    # L1.5: 介词短语挂件：剥离地点、时间与交通方式状语
    # =========================================================================
    {
        "lessonId": "L1.5",
        "stageId": "stage_1",
        "order": 5,
        "skillTag": "grammar_vocab",
        "title": "句子的“括号挂件”：用介词短语表达地点、时间与出行方式",
        "subtitle": "学会用 in / at / on / by 挂载细节，读长句时一眼剥出主干",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句模块 5 句介词短语剥离与回译练习",
        "slides": [
            {
                "slideId": "L1.5_s1",
                "badge": "介词核心 1/3",
                "headline": "地点介词 in / on / at 的核心分工",
                "explanation": "表达地点时：① in 用于大空间或封闭区域（in the city、in a quiet suburb）；② at 用于具体点位（at the bus stop、at the gate）；③ on 用于表面或某条道路上（on the map、on Park Road）。",
                "visualExample": {
                    "sentence": "Many families live in a quiet suburb near the park.",
                    "highlights": [
                        {"text": "Many families", "role": "subject", "label": "主语"},
                        {"text": "live", "role": "verb", "label": "动词"},
                        {"text": "in a quiet suburb", "role": "modifier", "label": "in + 区域"},
                        {"text": "near the park", "role": "modifier", "label": "位置补充"},
                    ],
                    "zhTranslation": "许多家庭住在公园附近一个安静的郊区。",
                },
                "quickCheck": {
                    "question": "表达“住在安静的郊区”，句子 “Many families live ___ a quiet suburb.” 中空白处应填入哪一个地点介词？",
                    "options": [
                        "in",
                        "on",
                        "at",
                    ],
                    "correctIndex": 0,
                    "why": "suburb 是较大的居住区域，英语固定使用介词 in（in a quiet suburb）。",
                },
            },
            {
                "slideId": "L1.5_s2",
                "badge": "介词核心 2/3",
                "headline": "出行方式介词：by + 交通工具（不加冠词）",
                "explanation": "表达乘坐某种交通工具去某地，用 by 直接接交通工具单数名词，中间不加 a 或 the：by bus（乘公交）、by train（乘火车）、by bike（骑车）；但“步行”固定用 on foot。",
                "visualExample": {
                    "sentence": "Local workers travel to the city centre by train.",
                    "highlights": [
                        {"text": "Local workers", "role": "subject", "label": "主语"},
                        {"text": "travel", "role": "verb", "label": "动词"},
                        {"text": "to the city centre", "role": "modifier", "label": "目的地"},
                        {"text": "by train", "role": "signal", "label": "by + 交通工具(无冠词)"},
                    ],
                    "zhTranslation": "当地上班族乘火车前往市中心。",
                },
                "quickCheck": {
                    "question": "要表达“当地上班族乘火车去市中心”，板书例句中使用了下面哪一个交通方式介词短语？",
                    "options": [
                        "by bus",
                        "by bike",
                        "by train",
                    ],
                    "correctIndex": 2,
                    "why": "三个选项均为规范的“by + 交通工具（无冠词）”短语，板书例句表达乘火车用的是 by train。",
                },
            },
            {
                "slideId": "L1.5_s3",
                "badge": "介词核心 3/3",
                "headline": "时间介词 at / on / in 的三档规律",
                "explanation": "时间介词记住从短到长三档：① at 接具体钟点（at eight o'clock、at noon）；② on 接具体某一天（on Monday、on 10 May）；③ in 接较长时段（in the morning、in June、in 2025）。",
                "visualExample": {
                    "sentence": "The sports facility opens at seven in the morning.",
                    "highlights": [
                        {"text": "The sports facility", "role": "subject", "label": "主语"},
                        {"text": "opens", "role": "verb", "label": "动词"},
                        {"text": "at seven", "role": "signal", "label": "at + 具体钟点"},
                        {"text": "in the morning", "role": "signal", "label": "in + 上午时段"},
                    ],
                    "zhTranslation": "这座体育场馆在早上七点开门。",
                },
                "quickCheck": {
                    "question": "在句子 “The train leaves ___ seven thirty.” 中，具体钟点前应填哪个介词？",
                    "options": [
                        "at",
                        "in",
                        "on",
                    ],
                    "correctIndex": 0,
                    "why": "具体几点几分（seven thirty）前面固定用介词 at；on 接具体某天，in 接较长时段。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "suburb",
                "syllables": ["sub", "urb"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈsʌb/，指城市郊区",
                "phonetic": "/ˈsʌbɜːb/",
                "pos": "n.",
                "zh": "郊区",
            },
            {
                "word": "district",
                "syllables": ["dis", "trict"],
                "morphemeTip": "2 音节名词，主重音在首音节，指城市里的行政区或片区",
                "phonetic": "/ˈdɪstrɪkt/",
                "pos": "n.",
                "zh": "区，片区",
            },
            {
                "word": "facility",
                "syllables": ["fa", "cil", "i", "ty"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节 /ˈsɪl/，复数形式为 facilities",
                "phonetic": "/fəˈsɪlɪti/",
                "pos": "n.",
                "zh": "设施，场馆",
            },
            {
                "word": "journey",
                "syllables": ["jour", "ney"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈdʒɜː/，指一段行程、旅途",
                "phonetic": "/ˈdʒɜːni/",
                "pos": "n.",
                "zh": "行程，旅途",
            },
            {
                "word": "morning",
                "syllables": ["morn", "ing"],
                "morphemeTip": "2 音节名词，主重音在首音节，常用搭配 in the morning",
                "phonetic": "/ˈmɔːnɪŋ/",
                "pos": "n.",
                "zh": "早晨，上午",
            },
            {
                "word": "convenient",
                "syllables": ["con", "ve", "nient"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈviː/，注意结尾 -ient 拼写",
                "phonetic": "/kənˈviːniənt/",
                "pos": "adj.",
                "zh": "方便的，便利的",
            },
            {
                "word": "centre",
                "syllables": ["cen", "tre"],
                "morphemeTip": "2 音节名词，主重音在首音节，英式拼作 centre，美式拼作 center",
                "phonetic": "/ˈsentə/",
                "pos": "n.",
                "zh": "中心",
            },
        ],
        "microReading": {
            "title": "A Short Morning Journey to Town（进城的便捷晨间通勤）",
            "segments": [
                {"text": "My cousin", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lives", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in a quiet", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suburb", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "suburb"},
                {"text": "west of the city", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "centre.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "centre"},
                {"text": "Every weekday,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "morning", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "morning"},
                {"text": "journey", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "journey"},
                {"text": "to the business", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "district", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "district"},
                {"text": "takes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only twenty minutes", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by train.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "He", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "walks", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for five minutes", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from the station", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to his office.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "A new sports", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "facility", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "facility"},
                {"text": "opens", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at six thirty", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "near his street,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily exercise", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "very", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "convenient.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "convenient"},
            ],
            "fullZhTranslation": "我的表哥住在市中心西边一个安静的郊区。每个工作日，他早上乘火车去商业区的行程只要二十分钟。他从火车站步行五分钟就能到办公室。他家街道附近一座新的体育场馆六点半开门，因此每天锻炼非常方便。",
            "comprehensionCheck": {
                "question": "根据短文，作者表哥每个工作日早上乘坐哪种交通工具前往商业区？",
                "options": [
                    "公交车",
                    "火车",
                    "自行车",
                ],
                "correctIndex": 1,
                "explanation": "短文第二句原文为 “Every weekday, his morning journey to the business district takes only twenty minutes by train.”，即乘火车。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "剥离地点与方式介词短语，请仅点选 3 个单个中心词（不含冠词 The 与数词 twenty），依次对应【主语核心名词】【谓语动词】【宾语核心名词】：",
                "tokens": ["The", "journey", "to", "town", "takes", "twenty", "minutes", "by", "bus."],
                "targetIndices": [1, 4, 6],
                "explanation": "仅选 3 个中心词：主语核心名词 journey，谓语动词 takes，宾语核心名词 minutes；to town 和 by bus 是修饰短语。",
                "source": self_src("L1.5_d0"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【地点介词听写】听清并填入句中缺失的两个地点介词（分别对应具体点位与较大居住区域，各填 1 词）。",
                "speakText": "Many students wait at the bus stop in a quiet suburb.",
                "template": "Many students wait [0] the bus stop [1] a quiet suburb.",
                "expectedWords": ["at", "in"],
                "source": self_src("L1.5_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我们乘公共汽车去上学。",
                "grammarHint": "固定语序：主语 + 动词 + 目的地短语 + 交通方式介词短语（交通工具前不加冠词）。",
                "chunks": ["we", "go", "to school", "by bus"],
                "distractorChunks": ["goes", "by a bus"],
                "fullSentence": "We go to school by bus.",
                "pattern": "主谓 + 地点 + 交通方式",
                "length": 6,
                "source": tatoeba_src(248260, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "这座体育场馆早上七点开门。",
                "grammarHint": "固定语序：单数主语 + 三单动词 + 具体钟点短语 + 上午时段短语（小时间在前、大时间在后）。",
                "chunks": ["this sports facility", "opens", "at seven", "in the morning"],
                "distractorChunks": ["open", "on seven"],
                "fullSentence": "This sports facility opens at seven in the morning.",
                "pattern": "主谓 + 具体钟点 + 时段",
                "length": 9,
                "source": self_src("L1.5_d3"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "直达郊区火车与晨间进城通勤",
                "zhChain": ["从郊区进城的直达火车", "让晨间通勤行程十分方便"],
                "sentenceTemplate": "Direct trains from the [0] into town make the morning [1] convenient.",
                "wordBank": ["suburb", "journey", "facility"],
                "expectedSlots": ["suburb", "journey"],
                "fullModelSentence": "Direct trains from the suburb into town make the morning journey convenient.",
                "source": self_src("L1.5_d4"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有形容词 new 与名词 sports，填入表示“场馆、设施”的单数名词。",
                "contextBefore": "A new sports",
                "contextAfter": "opened in the east district.",
                "answers": ["facility"],
                "speakText": "A new sports facility opened in the east district.",
                "source": self_src("L1.5_d5"),
            },
        ],
        "optionalSearchKeywords": ["英语介词 in on at 用法", "交通方式 by 介词短语"],
    },

    # =========================================================================
    # L1.6: 雅思三大核心时态：一般现在、一般过去与现在完成
    # =========================================================================
    {
        "lessonId": "L1.6",
        "stageId": "stage_1",
        "order": 6,
        "skillTag": "grammar_vocab",
        "title": "三大基础时态：一般现在、一般过去与现在完成",
        "subtitle": "用时间信号词准确切换动词时态，打牢读写与口语时态底盘",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句模块 5 句时态对比拆解与整句回译",
        "slides": [
            {
                "slideId": "L1.6_s1",
                "badge": "时态核心 1/3",
                "headline": "一般现在时：日常习惯与客观事实",
                "explanation": "描述经常重复的习惯（every day、usually）或长期成立的事实，使用一般现在时。复数主语用动词原形，单数第三人称主语动词加 -s。",
                "visualExample": {
                    "sentence": "Public parks improve city life all year round.",
                    "highlights": [
                        {"text": "Public parks", "role": "subject", "label": "复数主语"},
                        {"text": "improve", "role": "verb", "label": "一般现在时动词原形"},
                        {"text": "city life", "role": "object", "label": "宾语"},
                        {"text": "all year round", "role": "signal", "label": "长期常态信号"},
                    ],
                    "zhTranslation": "公共公园全年都在改善城市生活。",
                },
                "quickCheck": {
                    "question": "遇到时间词 “every week” 表示固定习惯时，句子 “Our club ___ new books every week.” 应填哪项？",
                    "options": [
                        "bought",
                        "buys",
                        "has bought",
                    ],
                    "correctIndex": 1,
                    "why": "every week 表示每周重复的习惯，且主语 Our club 为单数，应使用一般现在时三单形式 buys。",
                },
            },
            {
                "slideId": "L1.6_s2",
                "badge": "时态核心 2/3",
                "headline": "一般过去时：明确发生在过去的动作",
                "explanation": "只要句子里出现明确的过去时间点（yesterday、last year、in 2018），动作已经结束在过去，必须使用一般过去时（动词过去式，如 travelled、expanded、built）。",
                "visualExample": {
                    "sentence": "The town built a new bridge in 2018.",
                    "highlights": [
                        {"text": "The town", "role": "subject", "label": "主语"},
                        {"text": "built", "role": "verb", "label": "过去式 (build → built)"},
                        {"text": "a new bridge", "role": "object", "label": "宾语"},
                        {"text": "in 2018", "role": "signal", "label": "明确过去年份"},
                    ],
                    "zhTranslation": "这座小镇在 2018 年建了一座新桥。",
                },
                "quickCheck": {
                    "question": "句子 “They ___ to London in 2019.” 中带有过去年份 in 2019，空白处应选哪一项？",
                    "options": [
                        "travel",
                        "travelled",
                        "have travelled",
                    ],
                    "correctIndex": 1,
                    "why": "in 2019 是明确的过去时间点，英语必须使用一般过去时 travelled，不能用现在完成时。",
                },
            },
            {
                "slideId": "L1.6_s3",
                "badge": "时态核心 3/3",
                "headline": "现在完成时：have / has + 过去分词",
                "explanation": "当动作从过去持续到现在，或已完成且对现在仍有结果时（常见信号词：already、since 2020、over the past decade），使用现在完成时 have / has + 过去分词。",
                "visualExample": {
                    "sentence": "The library has expanded its rooms since 2020.",
                    "highlights": [
                        {"text": "The library", "role": "subject", "label": "单数主语"},
                        {"text": "has expanded", "role": "verb", "label": "has + 过去分词"},
                        {"text": "its rooms", "role": "object", "label": "宾语"},
                        {"text": "since 2020", "role": "signal", "label": "持续至今的时间信号"},
                    ],
                    "zhTranslation": "自 2020 年以来，这家图书馆扩建了它的阅览室。",
                },
                "quickCheck": {
                    "question": "句子 “The city ___ three parks since 2020.” 中有持续至今的信号词 since 2020，空白处应选哪一项？",
                    "options": [
                        "opens",
                        "opened",
                        "has opened",
                    ],
                    "correctIndex": 2,
                    "why": "since 2020 表示从 2020 年持续至今，主语 The city 是单数，必须用现在完成时 has opened。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "expand",
                "syllables": ["ex", "pand"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈspænd/，意为扩大、扩建",
                "phonetic": "/ɪkˈspænd/",
                "pos": "v.",
                "zh": "扩大，扩建",
            },
            {
                "word": "improve",
                "syllables": ["im", "prove"],
                "morphemeTip": "2 音节动词，主重音在第 2 音节 /ˈpruːv/，意为改善、提高",
                "phonetic": "/ɪmˈpruːv/",
                "pos": "v.",
                "zh": "改善，提高",
            },
            {
                "word": "change",
                "syllables": ["change"],
                "morphemeTip": "1 音节词，既可作动词也可作名词，过去式为 changed",
                "phonetic": "/tʃeɪndʒ/",
                "pos": "v.",
                "zh": "改变，变化",
            },
            {
                "word": "finish",
                "syllables": ["fin", "ish"],
                "morphemeTip": "2 音节动词，主重音在首音节，过去式与过去分词为 finished",
                "phonetic": "/ˈfɪnɪʃ/",
                "pos": "v.",
                "zh": "完成，结束",
            },
            {
                "word": "travel",
                "syllables": ["trav", "el"],
                "morphemeTip": "2 音节动词，英式过去式双写 l 写作 travelled",
                "phonetic": "/ˈtrævəl/",
                "pos": "v.",
                "zh": "旅行，出行",
            },
            {
                "word": "slowly",
                "syllables": ["slow", "ly"],
                "morphemeTip": "slow + ly ➔ 缓慢地（形容词加副词后缀 -ly）",
                "phonetic": "/ˈsləʊli/",
                "pos": "adv.",
                "zh": "缓慢地",
            },
            {
                "word": "decade",
                "syllables": ["dec", "ade"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈdek/，指十年时间",
                "phonetic": "/ˈdekeɪd/",
                "pos": "n.",
                "zh": "十年",
            },
        ],
        "microReading": {
            "title": "How Our Town Library Grew（我们镇图书馆的十年变化）",
            "segments": [
                {"text": "Our small town library", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hundreds of local readers", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every week.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Ten years ago,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the old building", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "had", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only one small cold room.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In 2019,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local workers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "finished", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "finish"},
                {"text": "a bright new study hall", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the ground floor.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over the past", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "decade,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "decade"},
                {"text": "the library", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "slowly", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "slowly"},
                {"text": "expanded", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "expand"},
                {"text": "its reading room", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improved", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "improve"},
                {"text": "its free classes.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "These", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "changes", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "change"},
                {"text": "help", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "families", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "travel", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "travel"},
                {"text": "from nearby villages.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "我们镇上的小图书馆每周服务数百名本地读者。十年前，这栋老楼只有一个又小又冷的房间。2019 年，当地工人在一楼建成了一间明亮的新自习室。在过去十年里，图书馆缓慢扩建了阅览室并改进了免费课程。这些变化帮助了从附近村庄前来的家庭。",
            "comprehensionCheck": {
                "question": "根据短文，当地工人在哪一年建成了图书馆明亮的新自习室？",
                "options": [
                    "2019 年",
                    "2021 年",
                    "2023 年",
                ],
                "correctIndex": 0,
                "explanation": "短文第三句原文为 “In 2019, local workers finished a bright new study hall on the ground floor.”，即 2019 年。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个词（不含冠词 The 与宾语），依次对应【主语核心名词】【助动词 has】【过去分词核心动词】：",
                "tokens": ["The", "library", "has", "expanded", "its", "rooms", "since", "2020."],
                "targetIndices": [1, 2, 3],
                "explanation": "仅选 3 个词：主语核心名词 library，现在完成时助动词 has，过去分词核心动词 expanded。",
                "source": self_src("L1.6_d0"),
            },
            {
                "kind": "causal_chain_builder",
                "theme": "建成新大厅带来的免费课程改善",
                "zhChain": ["当地工人在 2019 年建成了新大厅", "因此小镇自那时起改善了免费课程"],
                "sentenceTemplate": "Local workers [0] a new hall in 2019, so the town has [1] its free classes since then.",
                "wordBank": ["finished", "improved", "travel"],
                "expectedSlots": ["finished", "improved"],
                "fullModelSentence": "Local workers finished a new hall in 2019, so the town has improved its free classes since then.",
                "source": self_src("L1.6_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我已经完成了我的家庭作业。",
                "grammarHint": "现在完成时：主语 + 助动词 + 过去分词 + 宾语。",
                "chunks": ["I", "have finished", "my homework"],
                "distractorChunks": ["has finished", "have finish"],
                "fullSentence": "I have finished my homework.",
                "pattern": "主语 + have + 过去分词 + 宾语",
                "length": 5,
                "source": tatoeba_src(255026, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "这座小镇在过去十年里缓慢地改善了道路。",
                "grammarHint": "固定语序：单数主语 + 现在完成时动词短语（含副词）+ 宾语 + 句末时间状语。",
                "chunks": ["the town", "has slowly improved", "its roads", "over the past decade"],
                "distractorChunks": ["have slowly improved", "improved slowly"],
                "fullSentence": "The town has slowly improved its roads over the past decade.",
                "pattern": "主语 + has + 副词 + 过去分词 + 宾语 + 时间",
                "length": 11,
                "source": self_src("L1.6_d3"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "句末有明确过去年份 in 2019，空位需填动词的过去式（英式双写 l）。",
                "contextBefore": "My sister",
                "contextAfter": "to Scotland by train in 2019.",
                "answers": ["travelled", "traveled"],
                "speakText": "My sister travelled to Scotland by train in 2019.",
                "source": self_src("L1.6_d4"),
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "大声跟读下面三句分别使用【一般现在】【一般过去】【现在完成】时态的简短口语句：",
                "shortSentences": [
                    {"en": "I study in the local library every Saturday.", "zh": "我每周六在当地图书馆学习。（一般现在时）"},
                    {"en": "Last summer, I travelled to a coastal town.", "zh": "去年夏天，我去了一座海滨小镇旅行。（一般过去时）"},
                    {"en": "Our town has improved its bus service since 2021.", "zh": "自 2021 年以来，我们镇改善了公交服务。（现在完成时）"},
                ],
                "source": self_src("L1.6_d5"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【一般现在时日常习惯】注意时间信号词 every week，填出单数主语对应的一般现在时动词与习惯词。",
                "speakText": "Our local library serves many readers every week.",
                "template": "Our local library [0] many readers [1] week.",
                "expectedWords": ["serves", "every"],
                "source": self_src("L1.6_d6"),
            },
        ],
        "optionalSearchKeywords": ["英语一般过去时与现在完成时区别"],
    },

    # =========================================================================
    # L1.7: 听力数字底盘：十几与几十辨音、金额时间与字母拼读
    # =========================================================================
    {
        "lessonId": "L1.7",
        "stageId": "stage_1",
        "order": 7,
        "skillTag": "listening",
        "title": "听力数字底盘：13 与 30 重音辨析、金额时间与邮编拼读",
        "subtitle": "听清 -teen 与 -ty 重音差，精准速记姓名、电话与英式邮编",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力拼写核心词：数字、货币时间与字母拼读场景 15 词训练",
        "slides": [
            {
                "slideId": "L1.7_s1",
                "badge": "听力数字 1/3",
                "headline": "分清 -teen（十几）与 -ty（几十）的重音与元音",
                "explanation": "听力数字最常丢分的是 13/30、14/40、15/50 等配对。辨别秘诀看两点：① -teen 结尾含长元音 /iː/ 加鼻音 /n/（/tiːn/）且常重读（thir-TEEN）；② -ty 结尾重音一定在前、尾巴短促轻读 /ti/（THIR-ty）。",
                "visualExample": {
                    "sentence": "The discount lasts for fourteen days, not forty.",
                    "highlights": [
                        {"text": "The discount", "role": "subject", "label": "主语"},
                        {"text": "fourteen", "role": "signal", "label": "长尾 /ˌfɔːˈtiːn/"},
                        {"text": "not forty", "role": "signal", "label": "重音在前 /ˈfɔːti/"},
                    ],
                    "zhTranslation": "这项折扣持续十四天，不是四十天。",
                },
                "quickCheck": {
                    "question": "在单词 “forty” 与 “fourteen” 的英式读音中，哪一个词把主要重音落在第一个音节上？",
                    "options": [
                        "fourteen",
                        "forty",
                        "两个词都只重读尾音节",
                    ],
                    "correctIndex": 1,
                    "why": "几十（forty /ˈfɔːti/）重音固定在首音节、词尾短促；十几（fourteen /ˌfɔːˈtiːn/）尾音拉长发 /tiːn/。",
                },
            },
            {
                "slideId": "L1.7_s2",
                "badge": "听力数字 2/3",
                "headline": "电话号码里的 oh、double 与 triple",
                "explanation": "英式听力读电话号码与参考编号时，数字 0 常读作 oh（/əʊ/）；两个相同数字连着出现会读 double（如 double seven = 77）；三个相同数字连着出现会读 triple（如 triple two = 222）。",
                "visualExample": {
                    "sentence": "Please call oh seven double five, triple two.",
                    "highlights": [
                        {"text": "oh seven", "role": "signal", "label": "07"},
                        {"text": "double five", "role": "signal", "label": "55"},
                        {"text": "triple two", "role": "signal", "label": "222"},
                    ],
                    "zhTranslation": "请拨打 0755 222。",
                },
                "quickCheck": {
                    "question": "如果听力录音读出 “oh eight, double three”，你应该写下哪一组数字？",
                    "options": [
                        "8830",
                        "8033",
                        "0833",
                    ],
                    "correctIndex": 2,
                    "why": "oh 表示 0，eight 表示 8，double three 表示两个 3（33），合起来就是 0833。",
                },
            },
            {
                "slideId": "L1.7_s3",
                "badge": "听力数字 3/3",
                "headline": "姓氏拼读与英式两段邮编格式",
                "explanation": "雅思听力 Part 1 常要求记录人名姓氏（surname）、街道名（avenue）和英式邮编（postcode）。英式邮编由前段（字母+数字，如 SW4）和后段（1 位数字 + 2 个字母，如 8NP）两段组成，中间留空格，听字母时务必分清清浊爆破音（P/B、T/D）与 G/J。",
                "visualExample": {
                    "sentence": "Please spell your surname and give your home postcode clearly.",
                    "highlights": [
                        {"text": "your surname", "role": "object", "label": "姓氏逐字母拼读"},
                        {"text": "your home postcode", "role": "signal", "label": "英式两段邮编"},
                    ],
                    "zhTranslation": "请清晰拼出你的姓氏并报出家庭邮编。",
                },
                "quickCheck": {
                    "question": "标准英式两段邮编（如 SW4 8NP）的后半段固定采用哪一种组合顺序？",
                    "options": [
                        "1 位数字 + 2 个字母",
                        "2 个字母 + 1 位数字",
                        "3 位数字 + 1 个字母",
                    ],
                    "correctIndex": 0,
                    "why": "标准英式邮编后半段固定为 1 位数字加 2 个大写字母（如 8NP、4BT），中间与前半段用空格隔开。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "postcode",
                "syllables": ["post", "code"],
                "morphemeTip": "post + code ➔ 邮政编码（英式用 postcode，美式用 zip code）",
                "phonetic": "/ˈpəʊstkəʊd/",
                "pos": "n.",
                "zh": "邮政编码",
            },
            {
                "word": "deposit",
                "syllables": ["de", "pos", "it"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈpɒz/，常考租房或预订押金",
                "phonetic": "/dɪˈpɒzɪt/",
                "pos": "n.",
                "zh": "押金，定金",
            },
            {
                "word": "surname",
                "syllables": ["sur", "name"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈsɜː/，听力 Part 1 高频“姓氏”",
                "phonetic": "/ˈsɜːneɪm/",
                "pos": "n.",
                "zh": "姓氏",
            },
            {
                "word": "number",
                "syllables": ["num", "ber"],
                "morphemeTip": "2 音节名词，主重音在首音节，常搭配 phone number / reference number",
                "phonetic": "/ˈnʌmbə/",
                "pos": "n.",
                "zh": "号码，数字",
            },
            {
                "word": "discount",
                "syllables": ["dis", "count"],
                "morphemeTip": "dis + count ➔ 折扣（常考学生折扣 student discount）",
                "phonetic": "/ˈdɪskaʊnt/",
                "pos": "n.",
                "zh": "折扣",
            },
            {
                "word": "avenue",
                "syllables": ["av", "e", "nue"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈæv/，街道名常考拼写词",
                "phonetic": "/ˈævənjuː/",
                "pos": "n.",
                "zh": "大街，林荫道",
            },
            {
                "word": "minute",
                "syllables": ["min", "ute"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈmɪn/，复数加 -s 为 minutes",
                "phonetic": "/ˈmɪnɪt/",
                "pos": "n.",
                "zh": "分钟",
            },
        ],
        "microReading": {
            "title": "Booking a Bike by Phone（电话预订自行车记）",
            "segments": [
                {"text": "My brother", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "called", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a small bike shop", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on Park", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Avenue", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "avenue"},
                {"text": "on Monday morning.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The shop worker", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "asked for", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "his", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surname,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "surname"},
                {"text": "phone", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "number,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "number"},
                {"text": "and home", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "postcode.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "postcode"},
                {"text": "Customers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paid", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a small", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deposit", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "of fifteen dollars,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "got", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a special spring", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discount", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "discount"},
                {"text": "with a student card.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The whole phone call", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "took", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only five", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "minutes.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "minute"},
            ],
            "fullZhTranslation": "我哥哥周一上午给公园大街的一家小自行车店打了电话。店员询问了他的姓氏、电话号码和家庭邮编。顾客需要支付十五美元的小额押金，学生凭学生卡还能享受春季特别折扣。整通电话只用了五分钟。",
            "comprehensionCheck": {
                "question": "根据短文，作者哥哥是在星期几上午给公园大街的自行车店打电话的？",
                "options": [
                    "星期一",
                    "星期三",
                    "星期五",
                ],
                "correctIndex": 0,
                "explanation": "短文第一句原文为 “My brother called a small bike shop on Park Avenue on Monday morning.”，即星期一上午。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "minimal_pair",
                "title": "清浊爆破音辨音（字母拼读防混）",
                "contrastLabel": "清爆破 /p/ vs 浊爆破 /b/ 与 /t/ vs /d/",
                "tip": "拼读邮编与姓氏时，/p/ 和 /t/ 送气明显，/b/ 和 /d/ 声带振动且送气弱。",
                "audioType": "synthetic",
                "items": [
                    {"wordA": "pay", "ipaA": "/peɪ/", "zhA": "支付", "wordB": "bay", "ipaB": "/beɪ/", "zhB": "海湾", "targetSide": 0},
                    {"wordA": "cap", "ipaA": "/kæp/", "zhA": "帽子", "wordB": "cab", "ipaB": "/kæb/", "zhB": "出租车", "targetSide": 1},
                    {"wordA": "bat", "ipaA": "/bæt/", "zhA": "球拍", "wordB": "bad", "ipaB": "/bæd/", "zhB": "坏的", "targetSide": 1},
                ],
                "source": mp_src("P_B_T_D"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "注意听清十几（-teen）与几十（-ty）的重音与结尾长度差异。",
                "speakText": "The student discount is fifteen percent for thirty days.",
                "template": "The student discount is [0] percent for [1] days.",
                "expectedWords": ["fifteen", "thirty"],
                "source": self_src("L1.7_d1"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【电话号码数字转写】听清英式电话号码中的 0 与连读重复数字，按雅思记号规范直接填写 4 位阿拉伯数字。",
                "speakText": "The shop booking number is oh seven double four.",
                "template": "The shop booking number is [0].",
                "expectedWords": ["0744"],
                "source": self_src("L1.7_d2"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有物主代词 your，听音填入雅思 Part 1 表单高频复合名词（英式两段格式地址项，限填 1 词）。",
                "contextBefore": "Please write your",
                "contextAfter": "at the bottom of the card.",
                "answers": ["postcode"],
                "speakText": "Please write your postcode at the bottom of the card.",
                "source": self_src("L1.7_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "公共汽车每十分钟一班。",
                "grammarHint": "固定语序：复数主语 + 一般现在时动词原形 + 频率时间短语。",
                "chunks": ["the buses", "run", "every ten minutes"],
                "distractorChunks": ["runs", "every ten minute"],
                "fullSentence": "The buses run every ten minutes.",
                "pattern": "主谓 + 频率数字短语",
                "length": 6,
                "source": tatoeba_src(35331, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "请把你的姓氏和家庭邮编写在这张表格上。",
                "grammarHint": "固定语序：礼貌祈使动词 + 并列宾语 + 句末地点短语。",
                "chunks": ["please write", "your surname", "and home postcode", "on this form"],
                "distractorChunks": ["please writes", "home postcodes"],
                "fullSentence": "Please write your surname and home postcode on this form.",
                "pattern": "祈使句 + 姓氏邮编宾语 + 地点",
                "length": 10,
                "source": self_src("L1.7_d5"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【电话号码连读转写】听清英式电话号码中的 0 与三连读重复数字，直接写出 5 位阿拉伯数字。",
                "speakText": "The library help line is oh two triple five.",
                "template": "The library help line is [0].",
                "expectedWords": ["02555"],
                "source": self_src("L1.7_d6"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【Part 1 表单信息听写】听清并依次写出表单最常要求逐字母拼读的两项个人登记信息（各填 1 词）。",
                "speakText": "Please spell your surname and check your home postcode.",
                "template": "Please spell your [0] and check your home [1].",
                "expectedWords": ["surname", "postcode"],
                "source": self_src("L1.7_d7"),
            },
        ],
        "optionalSearchKeywords": ["雅思听力数字 13 30 辨音", "英式邮编 电话号码 double triple"],
    },

    # =========================================================================
    # L1.8: 星期月份拼写、不可数名词铁律与第一阶总结
    # =========================================================================
    {
        "lessonId": "L1.8",
        "stageId": "stage_1",
        "order": 8,
        "skillTag": "listening",
        "title": "星期月份拼写、不可数名词铁律与第一阶总结",
        "subtitle": "拿下易错星期月份拼写与高频不可数名词，巩固第一阶语音与句型底盘",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力拼写核心词：星期月份与场馆场景 15 词三档爬坡达标",
        "slides": [
            {
                "slideId": "L1.8_s1",
                "badge": "拼写铁律 1/3",
                "headline": "高频易错星期与月份：首字母大写 + 隐藏字母",
                "explanation": "英语里星期和月份首字母必须大写，而且有两个词最容易漏写不发音字母：① Wednesday（中间藏着不发音的 d，可按 Wed-nes-day 记形、读两拍 /ˈwenzdeɪ/）；② February（第一个 r 常弱读，切勿漏写成 Febuary）。",
                "visualExample": {
                    "sentence": "The art museum opens every Wednesday in February.",
                    "highlights": [
                        {"text": "The art museum", "role": "subject", "label": "主语"},
                        {"text": "Wednesday", "role": "signal", "label": "含不发音 d，首字母大写"},
                        {"text": "in February", "role": "signal", "label": "含两个 r，首字母大写"},
                    ],
                    "zhTranslation": "这座美术馆二月每周三开放。",
                },
                "quickCheck": {
                    "question": "按照英式读音，包含不发音字母 d 的星期词 Wednesday（/ˈwenzdeɪ/）一共有几个发音音节？",
                    "options": [
                        "2 个音节",
                        "3 个音节",
                        "4 个音节",
                    ],
                    "correctIndex": 0,
                    "why": "Wednesday 虽然拼写包含不发音的 d（Wed-nes-day），但英式标准读音只有 /ˈwenz-deɪ/ 共 2 个音节。",
                },
            },
            {
                "slideId": "L1.8_s2",
                "badge": "拼写铁律 2/3",
                "headline": "听力高频不可数名词：绝不加 -s，不接 a / an",
                "explanation": "advice（建议）、luggage（行李）、information（信息）、furniture（家具）、homework（作业）在英语中都是不可数名词：前面不能直接加 a/an，词尾也绝不能加 -s，作主语时搭配单数动词（如 is）；要表示数量可以用 some 或 a piece of。",
                "visualExample": {
                    "sentence": "Visitors leave heavy luggage near the main entrance.",
                    "highlights": [
                        {"text": "Visitors", "role": "subject", "label": "复数可数主语"},
                        {"text": "leave", "role": "verb", "label": "动词"},
                        {"text": "heavy luggage", "role": "signal", "label": "不可数名词，绝不加 -s"},
                        {"text": "near the main entrance", "role": "modifier", "label": "地点状语"},
                    ],
                    "zhTranslation": "游客们把沉重的行李寄存在主入口附近。",
                },
                "quickCheck": {
                    "question": "不可数名词作主语时搭配单数动词。在一般现在时句子 “The heavy luggage ___ near the north entrance.” 中应填哪一个 be 动词？",
                    "options": [
                        "is",
                        "are",
                        "were",
                    ],
                    "correctIndex": 0,
                    "why": "luggage 是不可数名词，在一般现在时作主语必须搭配单数系动词 is，不能用复数动词 are 或过去式复数 were。",
                },
            },
            {
                "slideId": "L1.8_s3",
                "badge": "第一阶收官 3/3",
                "headline": "辨清 /l/ vs /r/ 与 /s/ vs /z/，收官第一阶语音底盘",
                "explanation": "最后一组高发辨音陷阱是边音 /l/ 与卷舌音 /r/（如 long 长的 vs wrong 错误的），以及名词清尾音 /s/ 与动词浊尾音 /z/（如 advice /s/ 名词建议 vs advise /z/ 动词建议，price 价格 vs prize 奖品）。",
                "visualExample": {
                    "sentence": "The low ticket price pleased visitors in October.",
                    "highlights": [
                        {"text": "The low ticket price", "role": "subject", "label": "price 尾音清音 /s/"},
                        {"text": "pleased", "role": "verb", "label": "过去式动词"},
                        {"text": "in October", "role": "modifier", "label": "in + 月份"},
                    ],
                    "zhTranslation": "低廉的票价让十月的游客们很高兴。",
                },
                "quickCheck": {
                    "question": "在名词 “price（价格）” 与名词 “prize（奖品）” 中，哪一个词以清擦音 /s/ 结尾？",
                    "options": [
                        "prize",
                        "price",
                        "两个词尾音都发 /z/",
                    ],
                    "correctIndex": 1,
                    "why": "price 读 /praɪs/（清擦音 /s/ 结尾），prize 读 /praɪz/（浊擦音 /z/ 结尾）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "Wednesday",
                "syllables": ["Wednes", "day"],
                "morphemeTip": "2 音节词（读 /ˈwenzdeɪ/），字母 d 不发音但拼写绝不能漏",
                "phonetic": "/ˈwenzdeɪ/",
                "pos": "n.",
                "zh": "星期三",
            },
            {
                "word": "February",
                "syllables": ["Feb", "ru", "ar", "y"],
                "morphemeTip": "4 音节词，主重音在首音节，切记拼写中有两个 r",
                "phonetic": "/ˈfebruəri/",
                "pos": "n.",
                "zh": "二月",
            },
            {
                "word": "October",
                "syllables": ["Oc", "to", "ber"],
                "morphemeTip": "3 音节词，主重音在第 2 音节 /ˈtəʊ/，首字母必须大写",
                "phonetic": "/ɒkˈtəʊbə/",
                "pos": "n.",
                "zh": "十月",
            },
            {
                "word": "museum",
                "syllables": ["mu", "se", "um"],
                "morphemeTip": "3 音节名词，主重音在第 2 音节 /ˈziː/，注意 eu 元音顺序",
                "phonetic": "/mjuːˈziːəm/",
                "pos": "n.",
                "zh": "博物馆",
            },
            {
                "word": "gallery",
                "syllables": ["gal", "ler", "y"],
                "morphemeTip": "3 音节名词，主重音在首音节 /ˈɡæl/，注意双写字母 l",
                "phonetic": "/ˈɡæləri/",
                "pos": "n.",
                "zh": "美术馆，画廊",
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "2 音节名词，主重音在首音节，注意后缀 -ance（不是 -ence）",
                "phonetic": "/ˈentrəns/",
                "pos": "n.",
                "zh": "入口",
            },
            {
                "word": "luggage",
                "syllables": ["lug", "gage"],
                "morphemeTip": "2 音节不可数名词，注意双写 g，绝不加复数 -s",
                "phonetic": "/ˈlʌɡɪdʒ/",
                "pos": "n.",
                "zh": "行李（不可数）",
            },
            {
                "word": "advice",
                "syllables": ["ad", "vice"],
                "morphemeTip": "2 音节不可数名词，主重音在第 2 音节，尾音 /s/（动词为 advise /z/）",
                "phonetic": "/ədˈvaɪs/",
                "pos": "n.",
                "zh": "建议（不可数）",
            },
        ],
        "microReading": {
            "title": "Visiting the City Museum in October（十月参观城市博物馆）",
            "segments": [
                {"text": "The city", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "museum", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "museum"},
                {"text": "and art", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gallery", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "gallery"},
                {"text": "welcome", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "many visitors", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "February", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "February"},
                {"text": "to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "October", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "October"},
                {"text": "each year.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Every", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Wednesday morning,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "Wednesday"},
                {"text": "day tickets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "free", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for all local school students.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "All guests", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "leave", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "large bags and", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "luggage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "luggage"},
                {"text": "at the north", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entrance", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "before going inside.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Kind guides", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "give", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "useful", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advice", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "advice"},
                {"text": "about each quiet hall.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "城市博物馆与美术馆每年二月至十月接待许多游客。每周三上午本地在校学生可以免费领票。所有游客入内前都将大包和行李寄存在北入口。热心的导览员会给出关于每个安静展厅的实用建议。",
            "comprehensionCheck": {
                "question": "根据短文，游客需要把大包和行李寄存在博物馆的哪一个入口？",
                "options": [
                    "东入口",
                    "南入口",
                    "北入口",
                ],
                "correctIndex": 2,
                "explanation": "短文第三句原文为 “All guests leave large bags and luggage at the north entrance before going inside.”，即北入口。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "minimal_pair",
                "title": "边音/卷舌音与清浊尾音最小对立词辨音",
                "contrastLabel": "/l/ vs /r/ 与 /s/ vs /z/",
                "tip": "注意区分 /l/（舌尖抵上齿龈）与 /r/（舌尖微卷不碰上颚），以及词尾清音 /s/ 与浊音 /z/。",
                "audioType": "synthetic",
                "items": [
                    {"wordA": "long", "ipaA": "/lɒŋ/", "zhA": "长的", "wordB": "wrong", "ipaB": "/rɒŋ/", "zhB": "错误的", "targetSide": 0},
                    {"wordA": "play", "ipaA": "/pleɪ/", "zhA": "玩耍", "wordB": "pray", "ipaB": "/preɪ/", "zhB": "祈祷", "targetSide": 1},
                    {"wordA": "price", "ipaA": "/praɪs/", "zhA": "价格", "wordB": "prize", "ipaB": "/praɪz/", "zhB": "奖品", "targetSide": 1},
                ],
                "source": mp_src("L_R_S_Z"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "注意星期与月份的首字母大写以及不发音字母拼写。",
                "speakText": "The museum tour runs every Wednesday in February.",
                "template": "The museum tour runs every [0] in [1].",
                "expectedWords": ["Wednesday", "February"],
                "source": self_src("L1.8_d1"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "注意两个高频不可数名词词尾绝不加复数 -s。",
                "speakText": "Please leave your luggage here and ask for some advice.",
                "template": "Please leave your [0] here and ask for some [1].",
                "expectedWords": ["luggage", "advice"],
                "source": self_src("L1.8_d2"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有定冠词 the 与方位词 north，填入以 -ance 结尾表示“入口”的单数名词。",
                "contextBefore": "Meet our guide at the north",
                "contextAfter": "before ten o'clock.",
                "answers": ["entrance"],
                "speakText": "Meet our guide at the north entrance before ten o'clock.",
                "source": self_src("L1.8_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我需要一些好建议。",
                "grammarHint": "主谓宾结构：主语 + 动词 + some + 形容词 + 不可数名词（不加 -s）。",
                "chunks": ["I", "need", "some good advice"],
                "distractorChunks": ["needs", "some good advices"],
                "fullSentence": "I need some good advice.",
                "pattern": "主谓 + some + 不可数名词",
                "length": 5,
                "source": tatoeba_src(25286, "CK"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "游客们在北入口寄存沉重的行李。",
                "grammarHint": "固定语序：主语 + 动词 + 不可数名词宾语 + 地点短语（at the north entrance）。",
                "chunks": ["visitors", "leave", "heavy luggage", "at the north entrance"],
                "distractorChunks": ["leaves", "heavy luggages"],
                "fullSentence": "Visitors leave heavy luggage at the north entrance.",
                "pattern": "主谓 + 不可数名词 + 地点",
                "length": 8,
                "source": self_src("L1.8_d5"),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【月份首字母大写】空前有时间介词 in，听音填入一个秋季月份专有名词（注意首字母大写，限填 1 词）。",
                "contextBefore": "The city art tour starts in",
                "contextAfter": "each autumn.",
                "answers": ["October"],
                "speakText": "The city art tour starts in October each autumn.",
                "source": self_src("L1.8_d6"),
            },
        ],
        "optionalSearchKeywords": ["英语星期月份拼写", "英语高频不可数名词"],
    },
]


def run_preflight() -> int:
    """Deterministic local pre-flight check on STAGE_1_V71_LESSONS before touching repo packs."""
    root = Path(__file__).resolve().parents[3]
    sys.path.insert(0, str(root / "scripts" / "resources" / "quality"))
    import subprocess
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

    errors = []
    harper_records = []
    mr_wcs = []
    ci_counts = {0: 0, 1: 0, 2: 0}

    for l in STAGE_1_V71_LESSONS:
        lid = l["lessonId"]
        glossed = {v["word"].lower() for v in l["vocabWords"]}

        # 1. Check vocab syllables, stress, morpheme whitelist
        for v in l["vocabWords"]:
            w = v["word"].lower()
            variants = []
            for c in uk_to_us_candidates(w):
                if c in cmu:
                    variants.extend(cmu[c])
            if variants:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL] {lid} {w}: {len(v['syllables'])} vs cmu {sorted({x[0] for x in variants})}")
                idx = ipa_primary_stress_index(v["phonetic"])
                if idx is not None and idx not in {x[1] for x in variants}:
                    errors.append(f"[STRESS] {lid} {w}: ipa={v['phonetic']} idx={idx} vs cmu {sorted({x[1] for x in variants})}")
            tip = v["morphemeTip"]
            head = tip.split("➔")[0].split("→")[0]
            if "+" in head:
                import re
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

        # 2. Check microReading WC & CEFR
        mr_text = " ".join(s["text"] for s in l["microReading"]["segments"])
        mr_wcs.append(count_en_words(mr_text))
        res_mr = eval_text_cefr(mr_text, "A2", cefr, glossed)
        if res_mr["unglossedOorRatio"] > 0.02:
            errors.append(f"[CEFR] {lid} microReading: {res_mr['unglossedOorRatio']*100:.1f}% > 2% ({res_mr['uniqueUnglossed']})")
        harper_records.append({"id": f"{lid}/mr", "text": mr_text})

        # 3. Check slides & quickCheck & comprehensionCheck
        for s in l["slides"]:
            ve = s["visualExample"]["sentence"]
            harper_records.append({"id": f"{lid}/{s['slideId']}", "text": ve})
            qc = s["quickCheck"]
            ci_counts[qc["correctIndex"]] += 1
        cc = l["microReading"]["comprehensionCheck"]
        ci_counts[cc["correctIndex"]] += 1

        # 4. Check drills
        for d_idx, d in enumerate(l["scaffoldedDrills"]):
            k = d["kind"]
            if k == "dual_mode_sentence_builder":
                fs = d["fullSentence"]
                harper_records.append({"id": f"{lid}/d{d_idx}", "text": fs})
                r_c = eval_text_cefr(fs, "A2", cefr, glossed)
                if r_c["unglossedOorRatio"] > 0.02:
                    errors.append(f"[CEFR] {lid}/d{d_idx} sb: {r_c['uniqueUnglossed']}")
            elif k in ("sentence_dictation", "guided_listening_cloze"):
                harper_records.append({"id": f"{lid}/d{d_idx}", "text": d["speakText"]})
            elif k == "svo_spotter":
                harper_records.append({"id": f"{lid}/d{d_idx}", "text": " ".join(d["tokens"])})
            elif k == "causal_chain_builder":
                harper_records.append({"id": f"{lid}/d{d_idx}", "text": d["fullModelSentence"]})
            elif k == "speaking_short_shadow":
                for si, ss in enumerate(d["shortSentences"]):
                    harper_records.append({"id": f"{lid}/d{d_idx}_s{si}", "text": ss["en"]})

    # 5. Run Harper British on all Stage 1 texts
    proc = subprocess.run(
        ["/Users/xudehui/.local/node/bin/node", str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(f"[HARPER] {iss['id']}: {iss['kind']} -> {iss['message']} ({iss.get('span')!r})")

    import statistics
    print(f"Stage 1 Candidate Preflight: lessons={len(STAGE_1_V71_LESSONS)}, drills={sum(len(l['scaffoldedDrills']) for l in STAGE_1_V71_LESSONS)}")
    print(f"  microReading WC: {mr_wcs} (median={statistics.median(mr_wcs)})")
    print(f"  MCQ correctIndex dist: {ci_counts}")
    print(f"  Harper checked={hres['checkedCount']}, issues={hres['totalIssues']}")
    if errors:
        print(f"  ERRORS ({len(errors)}):")
        for e in errors:
            print("   ", e)
        return 1
    print("  ALL PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())
