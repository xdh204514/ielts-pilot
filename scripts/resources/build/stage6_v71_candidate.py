#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V7.1 Stage 6 (L6.1 - L6.8) Rebuilt Open-Resources Mock & Exam Mastery Curriculum Candidate.

Exports:
  STAGE_6_V71_LESSONS: List[Dict[str, Any]]

Integrates:
  - 10 verified open-resource reading articles (Simple English Wikipedia CC BY-SA 4.0 &
    VOA Learning English Public Domain) adapted into 8 microReadings (800-900w median)
    and 8 timed reading_endurance_sprint passages (750-860w, 1200s each), including a
    complete 3-passage 40-question 60-minute IELTS Academic Reading Mock across L6.6-L6.8.
  - Complete 4-part IELTS Listening Mock coverage (Parts 1-4, speakers A/B/C, natural UK
    English, 100% listening gap_completion single-word answers in listening_lexicon_approved.json)
    plus clean UK audio cues across all 8 lessons for Kokoro TTS sprite generation.
  - Zero Harper British errors, 100% CEFR B2 <= 5% unglossed on every text, 0/0 cmudict
    syllable/stress mismatches, 0 affix-whitelist violations, 24/24 objective coverage,
    anti-leak symmetric options, 0 ambiguity, 100% back-translation fidelity, and balanced
    L-TFNG / L-POS / L-LEN distributions.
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


def sw_src(page_id: int, revid: int, title: str, slug: str) -> Dict[str, Any]:
    return {
        "origin": "simple_wikipedia",
        "id": f"page:{page_id}:rev:{revid}",
        "url": f"https://simple.wikipedia.org/wiki/{slug}",
        "revid": revid,
        "license": "CC-BY-SA-4.0",
        "attribution": f"Wikipedia contributors, '{title}', Simple English Wikipedia (CC BY-SA 4.0, revid {revid})",
    }


def voa_src(vid: str, title: str, url: str) -> Dict[str, Any]:
    return {
        "origin": "voa_learning_english",
        "id": f"voa:{vid}",
        "url": url,
        "license": "Public-Domain",
        "attribution": f"VOA Learning English, '{title}' (U.S. Government Work, Public Domain; non-wire verified)",
    }


def self_src(tag: str, audio: bool = False) -> Dict[str, Any]:
    out: Dict[str, Any] = {
        "origin": "self_generated",
        "id": tag,
        "license": "CC-BY-SA-4.0",
        "attribution": "IELTS Pilot V7.1 Curriculum (self_generated, CC BY-SA 4.0)",
    }
    if audio:
        out["audioType"] = "synthetic"
    return out


SRC_VOA_SHADOW = voa_src(
    "3339007",
    "Improve Your Pronunciation By 'Shadowing' Others",
    "https://learningenglish.voanews.com/a/improve-your-english-pronunciation-shadowing-others/3339007.html",
)
SRC_VOA_GOALS = voa_src(
    "3637982",
    "Start New Year by Setting Reasonable Learning Goals",
    "https://learningenglish.voanews.com/a/start-the-new-year-by-setting-reasonable-learning-goals-/3637982.html",
)
SRC_VOA_GAMES = voa_src(
    "6474764",
    "Teachers Use Games for More Enjoyable Learning",
    "https://learningenglish.voanews.com/a/teachers-use-games-for-more-enjoyable-learning/6474764.html",
)
SRC_VOA_QUESTIONS = voa_src(
    "3303557",
    "Learning How to Ask Questions",
    "https://learningenglish.voanews.com/a/education-tips-improve-critical-thinking-ask-questions/3303557.html",
)
SRC_SW_SLEEP = sw_src(22224, 10975894, "Sleep", "Sleep")
SRC_SW_RECYCLING = sw_src(30844, 10350072, "Recycling", "Recycling")
SRC_SW_GLACIER = sw_src(34576, 10989793, "Glacier", "Glacier")
SRC_SW_LIBRARY = sw_src(446, 10901378, "Library", "Library")
SRC_SW_RENEWABLE = sw_src(55907, 11103921, "Renewable energy", "Renewable_energy")
SRC_SW_ANTIBIOTIC = sw_src(366966, 11062273, "Antibiotic resistance", "Antibiotic_resistance")


STAGE_6_V71_LESSONS: List[Dict[str, Any]] = [
    # =========================================================================
    # L6.1: 口语破冰底盘：短句接力、自然路标与过去时自我监控
    # =========================================================================
    {
        "lessonId": "L6.1",
        "stageId": "stage_6",
        "order": 53,
        "skillTag": "speaking",
        "title": "口语破冰底盘：为什么背书面长句必拿 5.0？地道短句连接词与过去时肌肉纠偏",
        "subtitle": "真人口语不是朗诵大作文！掌握「自然口语缓冲垫 + 10 词短句接力 + 过去时动作嘴巴肌肉」松弛拿稳 6.5+",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "speaking",
        "star3Homework": "在口语模考室完成 3 段过去经历 45 秒自然短句跟读与自录，戴耳机回放检查过去时动词零漏变",
        "slides": [
            {
                "slideId": "L6.1_s1",
                "badge": "评分真相 1/3",
                "headline": "真人口语不是背诵大作文！用 8~14 词鲜活短句自然接力",
                "explanation": "很多考生误以为口语高分必须背诵长达三十词的书面长难句，结果一旦卡词就语调僵硬、陷入冷场。\n其实考官更看重自然流畅的即时表达：**把复杂经历拆成 8~14 词的清晰短句**，用具体生活动词配合真实语调起伏，既好控制语法又能展现地道交流感。",
                "visualExample": {
                    "sentence": "Honestly, my old computer froze before the final talk, so I borrowed a spare laptop.",
                    "highlights": [
                        {"text": "Honestly,", "role": "signal", "label": "自然口语起手路标"},
                        {"text": "my old computer", "role": "subject", "label": "简短主语"},
                        {"text": "froze", "role": "verb", "label": "过去时动词"},
                        {"text": "before the final talk", "role": "modifier", "label": "时间状语"},
                        {"text": "a spare laptop", "role": "object", "label": "具体宾语"},
                    ],
                    "zhTranslation": "说实话，我的旧电脑在最终汇报前死机了，所以我借了一台备用笔记本电脑。",
                },
                "quickCheck": {
                    "question": "为了避免考场背诵三十词长难句导致语调僵硬或冷场，本课建议将口语经历拆分为每句大约多少词的清晰短句自然接力？",
                    "options": [
                        "8~14 词",
                        "18~24 词",
                        "26~32 词",
                    ],
                    "correctIndex": 0,
                    "why": "板书核心原则是将复杂经历拆成 8~14 词的鲜活短句自然接力，既好控制语法又能保留真实交流语调。",
                },
            },
            {
                "slideId": "L6.1_s2",
                "badge": "口语缓冲垫 2/3",
                "headline": "三大母语级「自然路标短语」，帮你边说边想告别卡顿",
                "explanation": "考场需要一两秒组织思路时，不要僵硬停顿说 `uh... um...`，而应熟练使用三类真实口语路标：\n1. 坦诚开篇表态：**`Honestly,`**；客观让步评价：**`To be fair,`**\n2. 转折引出应对动作：**`Instead of panicking,`**\n3. 结尾回想并总结收获：**`Looking back,`**（回想起来…）",
                "visualExample": {
                    "sentence": "Looking back, solving that problem gave me genuine confidence for later talks.",
                    "highlights": [
                        {"text": "Looking back,", "role": "signal", "label": "回忆复盘路标"},
                        {"text": "solving that problem", "role": "subject", "label": "动名词短语主语"},
                        {"text": "gave", "role": "verb", "label": "过去时谓语动词"},
                        {"text": "genuine confidence", "role": "object", "label": "直接宾语"},
                        {"text": "for later talks", "role": "modifier", "label": "介词短语状语"},
                    ],
                    "zhTranslation": "回想起来，解决那个问题给了我之后做汇报的真正自信。",
                },
                "quickCheck": {
                    "question": "根据板书对三大母语级自然路标短语的分类，专门用于表达“平心而论/客观让步评价”的短语是哪一个？",
                    "options": [
                        "Honestly,",
                        "Looking back,",
                        "To be fair,",
                    ],
                    "correctIndex": 2,
                    "why": "To be fair 专门用于客观让步评价；Honestly 多用于坦诚开篇，Looking back 多用于结尾回忆并总结收获。",
                },
            },
            {
                "slideId": "L6.1_s3",
                "badge": "过去时肌肉 3/3",
                "headline": "讲个人往事的第一保分点：锁定过去时动词并学会顺口自纠",
                "explanation": "叙述过去经历时，中文母语者最常因为紧张而在第一句之后滑回动词原形（如 `Last year I go there and I feel nervous`）。\n训练时要大声跟读并监控核心过去时动词（`checked / restarted / felt`）；万一考场口误说出原形，立刻自然微修 **`I go — sorry, I went`**，及时自纠能体现积极的语法监控能力。",
                "visualExample": {
                    "sentence": "After I checked a short guide online, I restarted the laptop and felt relieved.",
                    "highlights": [
                        {"text": "After I checked a short guide online,", "role": "modifier", "label": "时间状语从句"},
                        {"text": "I", "role": "subject", "label": "主句主语"},
                        {"text": "restarted", "role": "verb", "label": "过去时谓语动词 1"},
                        {"text": "the laptop", "role": "object", "label": "直接宾语"},
                        {"text": "felt", "role": "verb", "label": "并列过去时系动词 2"},
                    ],
                    "zhTranslation": "我在网上查看了一篇简短指南后，重启了笔记本并感到如释重负。",
                },
                "quickCheck": {
                    "question": "板书例句里，先在从句里出现、表示“查看指南”这一准备动作的过去时动词是哪一个？",
                    "options": [
                        "felt",
                        "restarted",
                        "checked",
                    ],
                    "correctIndex": 2,
                    "why": "例句按时间先后依次使用 checked（查看）、restarted（重启）和 felt（感到）三个过去时动词。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "spontaneous",
                "syllables": ["spon", "ta", "ne", "ous"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈteɪ/，表示未预先背稿、自然即兴的表达或决定",
                "phonetic": "/spɒnˈteɪniəs/",
                "pos": "adj.",
                "zh": "随性的，即兴自发的",
            },
            {
                "word": "intonation",
                "syllables": ["in", "to", "na", "tion"],
                "morphemeTip": "4 音节名词，主重音在第 3 音节 /ˈneɪ/，指说话时声音的高低起伏与语调变化",
                "phonetic": "/ˌɪntəˈneɪʃn/",
                "pos": "n.",
                "zh": "语调，声调起伏",
            },
            {
                "word": "panic",
                "syllables": ["pan", "ic"],
                "morphemeTip": "2 音节词，主重音在首音节 /ˈpæ/；注意变过去式和动名词时须先加 k：panicked / panicking",
                "phonetic": "/ˈpænɪk/",
                "pos": "v.",
                "zh": "惊慌，慌张",
            },
            {
                "word": "relieved",
                "syllables": ["re", "lieved"],
                "morphemeTip": "2 音节形容词，主重音在第 2 音节 /ˈliːvd/，注意拼写顺序为 ie（先 i 后 e）",
                "phonetic": "/rɪˈliːvd/",
                "pos": "adj.",
                "zh": "如释重负的，放心的",
            },
            {
                "word": "awkward",
                "syllables": ["awk", "ward"],
                "morphemeTip": "2 音节形容词，主重音在首音节 /ˈɔːk/，常搭 an awkward pause 或 an awkward spot",
                "phonetic": "/ˈɔːkwəd/",
                "pos": "adj.",
                "zh": "尴尬的，别扭的",
            },
            {
                "word": "genuine",
                "syllables": ["gen", "u", "ine"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈdʒen/，尾音读 /ɪn/，常替代 real 或 true 表达真正的、由衷的",
                "phonetic": "/ˈdʒenjuɪn/",
                "pos": "adj.",
                "zh": "真正的，由衷的，真诚的",
            },
            {
                "word": "rewarding",
                "syllables": ["re", "ward", "ing"],
                "morphemeTip": "reward（回报）+ -ing（形容词后缀）➔ 虽付出努力但收获满满、有成就感的",
                "phonetic": "/rɪˈwɔːdɪŋ/",
                "pos": "adj.",
                "zh": "有成就感的，值得的",
            },
        ],
        "microReading": {
            "title": "跟读模仿、语调起伏与自然短句口语（Pronunciation Shadowing, Intonation & Spoken Fluency）",
            "attributionNote": "改编自 VOA Learning English 公开课文章 'Improve Your Pronunciation By Shadowing Others' (Public Domain)",
            "source": SRC_VOA_SHADOW,
            "keyVocab": [
                {"word": "exclusively", "zh": "仅仅，专门地"},
                {"word": "phrasing", "zh": "措辞断句，句法节奏"},
                {"word": "shadowing", "zh": "影子跟读法"},
                {"word": "backfires", "zh": "适得其反"},
                {"word": "glitch", "zh": "小故障"},
                {"word": "authentic", "zh": "真实自然的"},
                {"word": "persuasive", "zh": "有说服力的"},
            ],
            "segments": [
                {"text": "Many English learners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improve", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their spoken clarity", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "when they listen closely to fluent speakers and match the natural rise and fall of real conversation.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "According to a specialist English teacher at the University of California, learners often miss crucial spoken signals because they focus exclusively on individual vowels and consonants.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In daily communication, fluent speakers rely heavily on well-placed pauses, clear sentence stress, and expressive", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "intonation", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "intonation"},
                {"text": "to highlight new ideas and guide listeners through each point.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Even if a candidate pronounces every single sound accurately, speaking in a flat voice with unnatural breaks can still make an answer tiring to follow during a speaking interview.\n\nTraditional classroom habits rarely close this gap because students are simply told to listen to a recording and repeat each line once. As the California teacher notes, passive listen-and-repeat drills often fail because the listener's brain automatically filters incoming English through the rhythm of their first language. When learners repeat from memory without active observation, they reproduce their own familiar melody rather than the speaker's actual phrasing, stress placement, and breath groups. Overcoming that mental filter requires a more focused training method known as shadowing, which trains both listening attention and mouth coordination at the same time. In a practical shadowing routine, learners choose a short audio or video recording that lasts between thirty seconds and two minutes on a topic they genuinely enjoy. Before saying a single word aloud, they listen to the clip two or three times to grasp the full meaning clearly. On the next listen, they mark where the speaker pauses, which key words receive extra force, and where the voice rises or falls. After those sounds feel familiar, the learner begins speaking along with the recording, aiming to copy the exact timing, melody, and energy rather than merely reciting a text from paper.\n\nResearch on English sentence rhythm shows that speakers frequently place the strongest emphasis near the end of a clause, because that position usually carries the fresh information that the listener needs most. English speakers also use a comparatively wide vocal range, moving smoothly between higher pitch on stressed syllables and lower pitch on unstressed grammar words. When learners restrict their voice to a narrow band, important contrasts disappear and listeners have to work harder to identify the main message. Connecting this shadowing method directly to formal speaking exam preparation reveals why memorising long written paragraphs backfires so severely in the exam room. Candidates who try to recite thirty-five-word essay sentences almost always lose natural phrasing, rush past clause boundaries, and freeze in", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "awkward", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "awkward"},
                {"text": "silence whenever a single prepared phrase slips from memory. By contrast, effective candidates chain clear eight-to-fourteen-word clauses together so that each breath group carries one vivid action or feeling.\n\nConsider how a confident speaker might describe a sudden problem before a university seminar.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Honestly,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "my old laptop stopped working the evening before my final talk, which left me in a stressful situation. Instead of starting to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "panic", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "panic"},
                {"text": "and give up, I searched for a short repair guide on my phone, restarted the system step by step, and checked my slides carefully. When the screen came back to life, I felt hugely", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "relieved", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "relieved"},
                {"text": "because all my notes were still safe. Looking back, solving that technical glitch myself gave me", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "genuine", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "genuine"},
                {"text": "confidence and turned a frightening evening into a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rewarding", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "rewarding"},
                {"text": "experience that I still remember clearly. Notice how conversational markers such as honestly, to be fair, and looking back perform two vital tasks during live speech. First, they replace hesitant fillers with natural chunks that buy two seconds of calm planning time at the start of a clause. Second, keeping each sentence compact leaves enough mental space to control past-tense verb endings accurately instead of drifting back into present forms under exam stress. If a speaker accidentally says go instead of went, a quick self-correction followed immediately by the right past form shows active grammatical awareness rather than weak fluency.\n\nWhen learners practise forty-five-second recordings at home using short shadowed clips and natural discourse markers, their speech sounds", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "spontaneous", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "spontaneous"},
                {"text": "and engaging from the opening question. On the first headphone replay, candidates can check strictly whether every past action uses the correct past-tense ending; on the second replay, they can check whether pauses fall cleanly between meaningful chunks rather than breaking phrases in half. Over several weeks of steady fifteen-minute sessions, clear rhythm, varied pitch, accurate past-tense verbs, and relaxed conversational signposts combine to replace anxious memorisation with authentic, persuasive dialogue across every part of the speaking test. As teachers around the world have demonstrated with shadowing and short oral summaries, listening deeply to real speech patterns trains the ear and voice together until expressive spoken English becomes a reliable daily habit. Students who record brief personal stories three evenings a week quickly notice that their pauses become calmer and their verb tenses stay accurate from beginning to end. Over time, this simple routine builds true speaking confidence for both university classes and formal English interviews.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "许多英语学习者在仔细聆听流利说话者并模仿真实对话的自然起伏后，口语清晰度显著提高。据加州大学一位资深英语教师介绍，学习者常常错过关键的口语信号，因为他们只盯着单个元音和辅音。在日常交流中，流利说话者十分依赖恰当的停顿、清晰的句子重音以及富有表现力的语调起伏来突出新信息并引导听众。哪怕考生每个单音都发得准确，如果在口语面试中声音平直、断句生硬，听众依然会听得十分吃力。\n\n传统的课堂习惯很难弥合这一差距，因为学生往往只被要求听录音并逐句复述一遍。正如这位加州教师指出的，被动听后复述常常收效甚微，因为听者大脑会自动用母语节奏过滤输入的英语声音。学习者在不主动观察的情况下凭记忆重复，往往只会复现自己熟悉的母语旋律，而非说话者真实的断句、重音位置和意群换气。要突破这道心理滤网，需要一种更专注的训练法——“影子跟读法”，它能同时训练听力专注度与口腔协调性。在实际跟读流程中，学习者先挑选一段三十秒至两分钟、自己真正感兴趣的短音频或视频；在开口前先听两三遍充分理解大意，下一遍标出停顿点、重读关键词与句尾升降调，待声音熟悉后再同步跟读，力求复刻原声的节奏、旋律和精气神，而不只是照纸念字。\n\n关于英语句子节奏的研究表明，说话者常把最强重音放在分句末尾，因为那里通常承载着听众最需要的新信息；同时英语说话者声调起伏幅度较大，在重读音节与轻读语法词间自然切换。若学习者把声音压在极窄音域内，重要对比就会消失，听众便更难抓出主旨。把影子跟读与正式口语考试备考结合起来，就能看出为何死背长段书面作文在考场上会适得其反：试图背诵三十五词书面长句的考生几乎总会失去自然断句，一忘词就陷入尴尬冷场。相反，表现优秀的考生会串联八到十四词的清晰短句，让每个意群承载一个鲜活的动作或感受。\n\n想象一位自信的说话者如何描述大学研讨会前的一次突发故障：说实话，我的旧笔记本在最终汇报前一晚坏了，让我陷入紧张处境；我没有开始惊慌并放弃，而是用手机查了篇简短维修指南，一步步重启系统并仔细核对幻灯片；当屏幕恢复正常时，我因为笔记安然无恙而倍感放心。回想起来，自己修好那次技术小故障给了我真正的自信，也把可怕的夜晚变成了至今难忘的有成就感经历。注意 honestly、to be fair 和 looking back 这类口语路标在真实发言中发挥着双重作用：一方面用自然语块替代犹豫语气词，在句首赢得两秒冷静构思时间；另一方面紧凑短句能留出充足大脑带宽，精准监控过去时动词词尾而不致在压力下退回一般现在时。哪怕不小心把 went 说成 go，立即自然自纠也体现出积极的语法监控能力。\n\n当学习者在家结合短音频跟读与自然路标练习四十五秒自录时，开口便显得随性自然、富有感染力。第一遍戴耳机回放时严查每个过去动作的动词词尾，第二遍检查停顿是否干净落在意群边界而非把短语切碎。坚持数周每天十五分钟稳步训练，清晰节奏、起伏语调、准确过去时与自然路标便能共同取代紧张背稿，带来真实有说服力的交流。世界各地教师通过跟读与简短口头总结证明，深度聆听真实语音模式能同步训练耳朵与嗓音，让富有表现力的英语口语成为可靠日常习惯。每周三个晚上录制简短个人故事的学生很快会发现，自己的停顿更从容、动词时态自始至终保持准确，久而久之无论面对大学课堂还是正式英语面试都能建立起真正的口语自信。",
            "comprehensionCheck": {
                "question": "根据文章对影子跟读（shadowing）训练步骤的介绍，学习者挑选练习音频时最推荐的片段时长是多少？",
                "options": [
                    "30 秒至 2 分钟",
                    "5 分钟至 8 分钟",
                    "10 分钟至 15 分钟",
                ],
                "correctIndex": 0,
                "explanation": "原文明确提到选择约 30 秒至 2 分钟的短音频或视频片段（between thirty seconds and two minutes），便于反复听辨停顿、重音与语调。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "用 3 句 10 词左右的自然短句与过去时动词，流畅讲出『汇报前自己修好故障笔记本的经历』：",
                "shortSentences": [
                    {"en": "Honestly, my old laptop froze the night before my final talk.", "zh": "说实话，我的旧笔记本在最终汇报前一晚死机了。"},
                    {"en": "Instead of panicking, I checked a short repair guide on my phone.", "zh": "我并没有惊慌，而是用手机查看了一篇简短的维修指南。"},
                    {"en": "Looking back, fixing it myself felt genuinely rewarding.", "zh": "回想起来，自己把它修好真的很有成就感。"},
                ],
                "source": self_src("L6.1_d0"),
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "自然口语缓冲垫跟读：用 3 句松弛短句表达『工作日行程紧张，周末喜欢随性放松』：",
                "shortSentences": [
                    {"en": "To be fair, my weekdays follow a very strict timetable.", "zh": "平心而论，我的工作日遵循非常严格的日程表。"},
                    {"en": "So on weekends, I prefer keeping my plans spontaneous and light.", "zh": "所以到了周末，我更喜欢让安排保持随性轻松。"},
                    {"en": "Walking into a quiet bookshop without a plan always cheers me up.", "zh": "毫无计划地走进一家安静的书店总能让我心情愉快。"},
                ],
                "source": self_src("L6.1_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "说实话，我的旧笔记本在最终汇报前死机了，这让我陷入了尴尬的境地。",
                "grammarHint": "口语缓冲垫（Honestly,）+ 过去时主句 + 非限制性定语从句（which left me in an awkward spot）。",
                "chunks": ["honestly,", "my old laptop froze", "before the final talk,", "which left me", "in an awkward spot"],
                "distractorChunks": ["freezes yesterday", "in a awkward spot"],
                "fullSentence": "Honestly, my old laptop froze before the final talk, which left me in an awkward spot.",
                "source": self_src("L6.1_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我并没有惊慌，而是查看了一篇简短指南，并在重启笔记本后感到非常放心。",
                "grammarHint": "Instead of panicking, + 并列过去时动作（checked... and felt hugely relieved after restarting...）。",
                "chunks": ["instead of panicking,", "I checked a short guide", "and felt hugely relieved", "after restarting the laptop"],
                "distractorChunks": ["instead of panic", "feel hugely relieved"],
                "fullSentence": "Instead of panicking, I checked a short guide and felt hugely relieved after restarting the laptop.",
                "source": self_src("L6.1_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "thinking back on a past event", "paraphrase": "looking back", "zh": "回想起来", "ruleType": "口语自然化"},
                    {"stem": "avoiding sudden fear under stress", "paraphrase": "instead of panicking", "zh": "没有惊慌", "ruleType": "口语自然化"},
                    {"stem": "natural and unplanned", "paraphrase": "spontaneous", "zh": "随性即兴的", "ruleType": "近义替换"},
                    {"stem": "the rise and fall of vocal pitch", "paraphrase": "intonation", "zh": "语调起伏", "ruleType": "释义改写"},
                ],
                "source": self_src("L6.1_d4"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "听清两处核心词：第一空为表示“真正的/由衷的”三音节形容词，第二空为表示“如释重负的”双音节形容词。",
                "speakText": "Looking back, solving the problem myself gave me genuine pride and left me deeply relieved.",
                "template": "Looking back, solving the problem myself gave me [0] pride and left me deeply [1].",
                "expectedWords": ["genuine", "relieved"],
                "source": self_src("L6.1_d5", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "睡眠结构、记忆巩固与跨文化午休传统（Sleep Architecture, Memory & Napping）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Sleep' (revid 10975894, CC BY-SA 4.0)",
                "source": SRC_SW_SLEEP,
                "keyVocab": [
                    {"word": "hibernation", "zh": "冬眠"},
                    {"word": "coma", "zh": "昏迷"},
                    {"word": "nocturnal", "zh": "夜间活动的"},
                    {"word": "drowsiness", "zh": "困倦，嗜睡"},
                    {"word": "irritability", "zh": "易怒，烦躁"},
                    {"word": "inflammation", "zh": "炎症"},
                    {"word": "skeletal", "zh": "骨骼肌的"},
                    {"word": "procedural", "zh": "程序性的（技能记忆）"},
                    {"word": "siesta", "zh": "传统午休"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "Sleep is a regular state of physical rest and reduced awareness that occurs across nearly all animals with complex nervous systems, including humans, mammals, birds, and many fish and reptiles. During deep nightly rest, voluntary muscles become largely inactive so the body can restore energy supplies needed for the following day. Although a sleeping person cannot respond immediately to ordinary surrounding events, sleep differs sharply from hibernation or a medical coma because a sleeper can be woken rapidly by a loud sound or gentle shake. In humans, healthy sleep normally aligns with night hours when darkness signals the brain to slow down. Across the animal world, however, timing varies greatly: some species rest during daylight and stay alert after sunset, a pattern known as nocturnal behaviour that early mammals used widely to avoid daytime predators.",
                    },
                    {
                        "label": "B",
                        "text": "Although scientists still debate every biological reason why sleep evolved, medical evidence proves that missing regular rest quickly impairs daily performance. Adults who stay awake for long periods struggle to recall recent facts, maintain steady concentration, or keep a balanced mood. Because reaction speed drops sharply when someone is exhausted, safety authorities warn drivers and operators of heavy machinery never to work while fighting drowsiness. Extended lack of sleep can also cause physical discomfort such as headaches, sore shoulders, and heightened irritability. Inside the body, insufficient rest disrupts vital repair work: muscle tissue recovers more slowly, and hormone signals that guide physical growth and daily appetite become unstable. In addition, the immune system relies on sleep to release protective proteins that help fight inflammation and defend organs against infection.",
                    },
                    {
                        "label": "C",
                        "text": "Laboratory recordings show that human night sleep does not stay at a single steady depth; instead, the brain cycles through four distinct stages several times before morning. The first three stages belong to non-rapid eye movement sleep, starting with a very light transition where a person drifts away from waking thought. In the second stage, heart rate and breathing settle into a calm rhythm while core body temperature drops slightly and awareness of the room fades. The third stage brings deep slow-wave rest characterised by large delta waves on brain monitors. Waking someone during this deep phase is unusually difficult, and common nighttime events such as talking aloud or walking while asleep tend to happen here. Deep slow-wave cycles are particularly important for physical restoration and strengthening newly learned factual memories.",
                    },
                    {
                        "label": "D",
                        "text": "The fourth stage of each cycle is rapid eye movement sleep, first identified by researchers in the early 1950s. During this phase, the eyes shift swiftly behind closed eyelids and brain waves look nearly as active as they do during alert daylight hours, while skeletal muscles stay relaxed to stop sleepers from acting out their dreams. Most vivid dreaming takes place during this stage, and sleepers wake up from it much more easily than from deep slow-wave rest. A healthy adult normally enters the first rapid eye movement phase roughly ninety minutes after falling asleep, and the cycle repeats at similar ninety-minute intervals across the night. Notably, these dreaming periods grow progressively longer during the second half of the night, supporting creative problem-solving, emotional regulation, and smooth procedural skills.",
                    },
                    {
                        "label": "E",
                        "text": "While most humans concentrate their sleep into a single overnight block, short daytime rest plays an important role in many routines and cultures. Sleep specialists observe that a brief early-afternoon nap lasting between fifteen and thirty minutes refreshes attention without dragging the brain into deep slow-wave sleep. By contrast, sleeping for thirty to sixty minutes in the afternoon often leaves people feeling confused and heavy-headed upon waking, and it can reduce sleep pressure enough to make falling asleep at night harder. In warmer regions such as Spain and parts of Latin America, a traditional afternoon rest called a siesta developed as a practical response to fierce midday heat. Local shops and offices historically closed during the hottest hours so residents could finish work in the cooler morning and early evening.",
                    },
                    {
                        "label": "F",
                        "text": "Sleep habits also vary markedly across species and have even left curious traces in everyday language. Unlike humans who usually sleep once every twenty-four hours, domestic cats take multiple brief rest periods spread throughout day and night, totalling fifteen hours or more in a single day. Many social animals also display clear behavioural cues before resting; yawning, for example, often signals to nearby group members that a shift towards rest is approaching. Linguists note that the modern English word sleep comes from ancient Germanic roots linked to physical softness and relaxation. Over centuries, English speakers also developed polite indirect expressions built around the word, such as describing the painless death of an elderly pet as putting an animal to sleep, showing how deeply rest shapes both biology and human culture.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.1_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Midday rest customs and daytime nap timing",
                            "Cognitive and physical effects of sleep shortage",
                            "Animal rest schedules and language history of sleep",
                            "How night sleep differs from hibernation and coma",
                            "Timing and mental benefits of dreaming sleep",
                            "Brain wave stages during non-dreaming sleep",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段集中阐述睡眠不足在记忆、注意力、情绪、肌肉修复、激素及免疫防护方面带来的负面后果。",
                    },
                    {
                        "qId": "L6.1_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Midday rest customs and daytime nap timing",
                            "Cognitive and physical effects of sleep shortage",
                            "Animal rest schedules and language history of sleep",
                            "How night sleep differs from hibernation and coma",
                            "Timing and mental benefits of dreaming sleep",
                            "Brain wave stages during non-dreaming sleep",
                        ],
                        "correctIndex": 4,
                        "explanation": "D 段专门说明快速眼动睡眠的发现年代、90 分钟周期、后半夜延长特征及其对创造力和情绪的益处。",
                    },
                    {
                        "qId": "L6.1_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Midday rest customs and daytime nap timing",
                            "Cognitive and physical effects of sleep shortage",
                            "Animal rest schedules and language history of sleep",
                            "How night sleep differs from hibernation and coma",
                            "Timing and mental benefits of dreaming sleep",
                            "Brain wave stages during non-dreaming sleep",
                        ],
                        "correctIndex": 0,
                        "explanation": "E 段分析 15–30 分钟理想午睡与 30–60 分钟过长午睡的差别，并介绍温暖地区的传统午休习俗。",
                    },
                    {
                        "qId": "L6.1_sp_q4",
                        "subKind": "tfng",
                        "statement": "People can be woken from normal sleep more quickly than from hibernation or a coma.",
                        "answer": "TRUE",
                        "explanation": "A 段第三句明确指出睡眠与冬眠或昏迷截然不同，因为人可以被声音或轻摇迅速唤醒。",
                    },
                    {
                        "qId": "L6.1_sp_q5",
                        "subKind": "tfng",
                        "statement": "Rapid eye movement sleep periods become shorter during the second half of the night.",
                        "answer": "FALSE",
                        "explanation": "D 段末句指出这些做梦阶段在后半夜会逐渐变长（grow progressively longer），与题干的变短直接矛盾。",
                    },
                    {
                        "qId": "L6.1_sp_q6",
                        "subKind": "tfng",
                        "statement": "Domestic cats experience deeper slow-wave sleep than wild mammals of similar body weight.",
                        "answer": "NOT GIVEN",
                        "explanation": "F 段只提到家猫每天分段累计睡 15 小时以上，从未将其慢波睡眠深度与同等体重野生哺乳动物作对比。",
                    },
                    {
                        "qId": "L6.1_sp_q7",
                        "subKind": "tfng",
                        "statement": "The traditional siesta originally helped residents avoid working during the hottest part of the day.",
                        "answer": "TRUE",
                        "explanation": "E 段最后两句指出传统午休是对正午酷热的实用应对，让居民得以在较凉爽的清晨和傍晚完成工作。",
                    },
                    {
                        "qId": "L6.1_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Early mammals often followed a [0] routine of resting in daylight to avoid daytime predators.",
                        "acceptedAnswers": ["nocturnal"],
                        "explanation": "定位 A 段末句“a pattern known as nocturnal behaviour that early mammals used widely to avoid daytime predators”，填原词 nocturnal。",
                    },
                    {
                        "qId": "L6.1_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Lack of sleep interferes with hormones that control physical growth and daily [0].",
                        "acceptedAnswers": ["appetite"],
                        "explanation": "定位 B 段倒数第二句“hormone signals that guide physical growth and daily appetite become unstable”，填原词 appetite。",
                    },
                    {
                        "qId": "L6.1_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Among social animals, [0] can serve as a visible cue to nearby group members before resting.",
                        "acceptedAnswers": ["yawning"],
                        "explanation": "定位 F 段第三句“yawning, for example, often signals to nearby group members that a shift towards rest is approaching”，填原词 yawning。",
                    },
                    {
                        "qId": "L6.1_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph B, which internal body process depends on regular nightly sleep?",
                        "options": [
                            "The immune system releases protective proteins against illness.",
                            "Skeletal muscles stay relaxed to stop acting out vivid dreams.",
                            "Core body temperature drops slightly as room awareness fades.",
                            "Early mammals rest in daylight to avoid active daytime hunters.",
                        ],
                        "correctIndex": 0,
                        "explanation": "B 段末句指出免疫系统依赖睡眠释放有助于对抗炎症和感染的保护性蛋白质。",
                    },
                    {
                        "qId": "L6.1_sp_q12",
                        "subKind": "mcq",
                        "prompt": "What happens during the second stage of sleep described in Paragraph C?",
                        "options": [
                            "The eyes shift swiftly behind closed eyelids while dreaming.",
                            "Heart rate and breathing settle into a calm rhythm.",
                            "Large delta waves appear and sleepwalking often takes place.",
                            "Reaction speed drops sharply after missing regular night rest.",
                        ],
                        "correctIndex": 1,
                        "explanation": "C 段第三句明确指出在第二阶段心率与呼吸趋于平缓（heart rate and breathing settle into a calm rhythm），同时核心体温微降、对房间声音的感知减弱；其余三项分别对应第四阶段、第三阶段与睡眠不足后果。",
                    },
                    {
                        "qId": "L6.1_sp_q13",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph E, what happens after taking a 45-minute afternoon nap?",
                        "options": [
                            "A short nap refreshes attention without entering deep sleep.",
                            "Local shops traditionally close during the hottest hours.",
                            "People feel heavy-headed on waking and sleep worse at night.",
                            "Domestic cats spread multiple short rests across the full day.",
                        ],
                        "correctIndex": 2,
                        "explanation": "E 段指出 30 至 60 分钟的午睡会让人醒来昏沉困惑，并削弱晚间睡眠压力导致夜间入睡困难。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 自然连接词", "影子跟读法 shadowing", "过去时口语自纠"],
        "source": self_src("L6.1"),
    },
    # =========================================================================
    # L6.2: Part 1 必考日常话题快答法：20 秒节奏、换词表态与今昔对比
    # =========================================================================
    {
        "lessonId": "L6.2",
        "stageId": "stage_6",
        "order": 54,
        "skillTag": "speaking",
        "title": "Part 1 必考日常话题快答法：「直接表态 + 1 句具象细节/今昔对比」20 秒黄金公式",
        "subtitle": "通杀工作学习、家乡住所与日常休闲！既拒绝 Yes/No 一字蹦答，也拒绝长篇背诵的松弛 3 句快反闭环",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "speaking",
        "star3Homework": "在口语模考室完成『学习工作』『家乡住所』『周末休闲』3 组 Part 1 三连问 20 秒限时快答自录",
        "slides": [
            {
                "slideId": "L6.2_s1",
                "badge": "20秒黄金律 1/3",
                "headline": "Part 1 是破冰快问快答！最佳长度 = 15~22 秒（2~3 句短话）",
                "explanation": "Part 1 考官会在 4~5 分钟内问完 3 个日常话题（约 10~12 小题）。\n作答过短（只答 `Yes, every day`）无法展示语言广度；一口气说一分钟又会打乱考官节奏。\n最稳妥的 **20 秒公式** 是：**1 句自然程度表态 + 1~2 句具体日常画面或场景细节**，说完干脆收尾。",
                "visualExample": {
                    "sentence": "Definitely, grabbing an iced coffee before my morning commute helps me through a hectic day.",
                    "highlights": [
                        {"text": "Definitely,", "role": "signal", "label": "鲜活程度表态"},
                        {"text": "grabbing an iced coffee", "role": "subject", "label": "动名词短语主语"},
                        {"text": "before my morning commute", "role": "modifier", "label": "时间状语"},
                        {"text": "helps", "role": "verb", "label": "谓语动词"},
                        {"text": "a hectic day", "role": "object", "label": "介词宾语高频词伙"},
                    ],
                    "zhTranslation": "那是肯定的，早间通勤前买一杯冰咖啡能帮我扛过忙碌紧凑的一天。",
                },
                "quickCheck": {
                    "question": "在 Part 1 四至五分钟连问十余道日常小题的节奏下，如果考生对一道普通小题一口气讲述整整一分钟，按照本课 20 秒节奏规律会造成什么直接后果？",
                    "options": [
                        "难以在有限时间内展示词汇广度",
                        "容易打乱考官原本的提问推进节奏",
                        "容易在过去与现在时态间发生滑移",
                    ],
                    "correctIndex": 1,
                    "why": "Part 1 最佳长度为 15~22 秒（2~3 句短话）：只答两三词会显得词汇广度不足，而一口气说满一分钟则会打乱考官在 4~5 分钟内推进三个话题的节奏。",
                },
            },
            {
                "slideId": "L6.2_s2",
                "badge": "表态不复读 2/3",
                "headline": "首句表态避免原词复读题干！正反三组高频态度壳张口就来",
                "explanation": "考官问 *Do you like listening to music?* 时，直接答 *Yes, I like listening to music* 无法展现词汇灵活性。\n立刻切换到三组自然态度壳：\n- **非常喜欢**：`It is my go-to way to unwind after work.`\n- **偶尔/看情况**：`Only occasionally, when my timetable allows.`\n- **不太感冒**：`Not really, loud venues are not quite my cup of tea.`",
                "visualExample": {
                    "sentence": "Listening to quiet music helps me unwind in a cosy room after work.",
                    "highlights": [
                        {"text": "Listening to quiet music", "role": "subject", "label": "动名词短语主语"},
                        {"text": "helps", "role": "verb", "label": "谓语动词"},
                        {"text": "me", "role": "object", "label": "直接宾语"},
                        {"text": "in a cosy room", "role": "modifier", "label": "室内地点状语"},
                        {"text": "after work", "role": "modifier", "label": "时间状语"},
                    ],
                    "zhTranslation": "下班后在温馨舒适的房间里听轻音乐能帮我放松解压。",
                },
                "quickCheck": {
                    "question": "当考官问到你不感兴趣的休闲活动时，下列哪一句态度表达专门用于委婉说明“不太合我胃口”？",
                    "options": [
                        "It is my go-to way to unwind.",
                        "Only occasionally, when time allows.",
                        "It is not quite my cup of tea.",
                    ],
                    "correctIndex": 2,
                    "why": "not quite my cup of tea 表示“不太合胃口/不太感冒”；go-to way 表示首选方式，only occasionally 表示偶尔。",
                },
            },
            {
                "slideId": "L6.2_s3",
                "badge": "今昔对比钩 3/3",
                "headline": "Part 1 自然秀多时态：用「I used to..., whereas nowadays I prioritise...」",
                "explanation": "在作息、阅读、购物或社交等日常习惯题里，只要顺手加入一句今昔对比或场景分层：\n**`I used to + 过去习惯, whereas nowadays I prioritise + 当下习惯`**，\n无需强行编造深奥理由，就能在一句话中自然展示过去习惯 `used to`、对比连词 `whereas` 与现在时高分动词 `prioritise`。",
                "visualExample": {
                    "sentence": "I used to watch short clips late at night, whereas nowadays I prioritise going to bed early.",
                    "highlights": [
                        {"text": "I", "role": "subject", "label": "主语"},
                        {"text": "used to watch", "role": "verb", "label": "过去习惯谓语"},
                        {"text": "short clips", "role": "object", "label": "宾语"},
                        {"text": "whereas nowadays", "role": "signal", "label": "今昔对比路标"},
                        {"text": "going to bed early", "role": "object", "label": "动名词宾语"},
                    ],
                    "zhTranslation": "我以前常在深夜看短视频，而如今我会优先保证早睡。",
                },
                "quickCheck": {
                    "question": "当考官问 'Have your weekend dining habits changed in recent years?' 时，下列哪一句最准确运用了本课“过去习惯 + 对比连词 + 当下优先习惯”的多时态结构？",
                    "options": [
                        "I prefer cooking simple meals at home because eating out every week feels pricey.",
                        "I used to eat out every Friday, whereas nowadays I prioritise home cooking.",
                        "Although I enjoy meeting close friends, I rarely visit noisy downtown venues.",
                    ],
                    "correctIndex": 1,
                    "why": "第二项完整运用了 I used to + 过去习惯, whereas nowadays I prioritise + 当下习惯，在单一长短句中自然展现过去时与现在时对比；其余两项均为纯现在时因果或让步句。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "hectic",
                "syllables": ["hec", "tic"],
                "morphemeTip": "2 音节形容词，主重音在首音节 /ˈhek/，常搭 a hectic schedule 或 a hectic week",
                "phonetic": "/ˈhektɪk/",
                "pos": "adj.",
                "zh": "忙碌紧凑的",
            },
            {
                "word": "unwind",
                "syllables": ["un", "wind"],
                "morphemeTip": "un-（解开）+ wind（缠绕/上紧）➔ 松开紧绷状态 ➔ 放松解压，常替换 relax",
                "phonetic": "/ˌʌnˈwaɪnd/",
                "pos": "v.",
                "zh": "放松，解压",
            },
            {
                "word": "cosy",
                "syllables": ["co", "sy"],
                "morphemeTip": "2 音节英式拼写（美式为 cozy），主重音在首音节 /ˈkəʊ/，多形容温暖舒适的室内空间",
                "phonetic": "/ˈkəʊzi/",
                "pos": "adj.",
                "zh": "温馨舒适的，惬意的",
            },
            {
                "word": "vibrant",
                "syllables": ["vi", "brant"],
                "morphemeTip": "2 音节形容词，主重音在首音节 /ˈvaɪ/，形容街区、市场或色彩生机勃勃、充满活力",
                "phonetic": "/ˈvaɪbrənt/",
                "pos": "adj.",
                "zh": "充满活力的，热闹生动的",
            },
            {
                "word": "commute",
                "syllables": ["com", "mute"],
                "morphemeTip": "2 音节词（可作名词或动词），主重音在第 2 音节 /ˈmjuːt/，指规律往返于住所与工作地之间的日常通勤",
                "phonetic": "/kəˈmjuːt/",
                "pos": "n./v.",
                "zh": "通勤路程；上下班往返",
            },
            {
                "word": "prioritise",
                "syllables": ["pri", "or", "i", "tise"],
                "morphemeTip": "4 音节英式动词，主重音在第 2 音节 /ˈɒr/，由 priority（优先事项）加动词后缀构成",
                "phonetic": "/praɪˈɒrətaɪz/",
                "pos": "v.",
                "zh": "优先考虑，优先保证",
            },
            {
                "word": "reasonable",
                "syllables": ["rea", "son", "a", "ble"],
                "morphemeTip": "reason（理性/原因）+ -able（可…的）➔ 合情合理的、切合实际的",
                "phonetic": "/ˈriːznəbl/",
                "pos": "adj.",
                "zh": "合理的，切合实际的",
            },
        ],
        "microReading": {
            "title": "设定切合实际的口语与发音学习目标（Setting Reasonable Speaking & Pronunciation Goals）",
            "attributionNote": "改编自 VOA Learning English 公开课文章 'Start New Year by Setting Reasonable Learning Goals' (Public Domain)",
            "source": SRC_VOA_GOALS,
            "keyVocab": [
                {"word": "sustained", "zh": "持续的"},
                {"word": "linguistics", "zh": "语言学"},
                {"word": "flexibility", "zh": "灵活性"},
                {"word": "delivery", "zh": "口语表达方式"},
                {"word": "strain", "zh": "吃力，紧张"},
                {"word": "adverts", "zh": "广告"},
                {"word": "rehearsed", "zh": "背诵排练痕迹重的"},
            ],
            "segments": [
                {"text": "Clear,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reasonable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reasonable"},
                {"text": "study goals", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "guide", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "language learners", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "through long periods of steady skill building.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Learning to speak a second language comfortably takes sustained effort over months and years, so choosing practical targets matters enormously.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When students set unrealistic aims, early enthusiasm often fades into frustration after just a few weeks. According to language specialists in the United States, one of the most common traps is assuming that adult learners must erase every trace of their regional accent and sound identical to a native speaker. A university linguistics professor at Seattle Pacific University explains that age plays a clear physical role in how speech habits form. Before children become teenagers, the developing brain keeps enough muscle flexibility to adjust tongue and lip movements with remarkable ease when exposed to a new sound system. Once physical growth finishes, the brain gradually loses part of that automatic flexibility, which explains why almost all adult learners keep a clear accent even when their grammar and vocabulary reach an advanced standard.\n\nCrucially, the Seattle professor stresses that having an accent has no direct link with weak language ability. As a native Russian speaker who teaches graduate courses in English education, she observes that clear ideas, accurate phrasing, and confident delivery earn full academic respect regardless of a speaker's accent. A senior language teacher at the University of California, Irvine, agrees that trying to copy a native accent completely is unnecessary for everyday communication or formal testing. Instead, she recommends a far healthier goal: speaking clearly enough that listeners understand you smoothly on the first attempt without strain. Ordering a hot drink in a busy cafe, explaining a schedule change at work, or answering personal questions in an interview all depend on clear rhythm and easy understanding rather than hiding your background. The California teacher compares practical pronunciation work to choosing a sensible eating plan. People who attempt extreme overnight changes almost always abandon them within days, whereas learners who choose one or two concrete sounds to practise steadily make lasting progress. For instance, an adult learner who confuses the opening sounds in light and right can dedicate two weeks to short daily drills on those specific pairs before moving on to final consonant endings. She also warns students not to believe bold adverts promising to remove an accent in five quick lessons, because mouth muscles follow habits formed over decades and change only through patient repetition.\n\nApplying this steady habit to Part 1 exam preparation helps busy candidates build natural twenty-second replies without burning out during a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hectic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hectic"},
                {"text": "workweek. Rather than memorising fifty strict scripts after a tiring daily", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commute,", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "commute"},
                {"text": "candidates can focus on three simple habits that lift word choice and sentence variety together. First, they can stop repeating the exact words of the examiner's question and open with a natural degree phrase such as definitely, quite a lot, or not really. Second, they can ground each brief answer in one lively detail from real life, such as describing a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vibrant", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vibrant"},
                {"text": "weekend street market near home or explaining how reading in a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cosy", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "cosy"},
                {"text": "bedroom corner helps them", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unwind", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "unwind"},
                {"text": "after evening classes. Third, whenever a question touches on personal habits, learners can weave in a short past-versus-present comparison using used to alongside whereas nowadays. Saying that you used to watch short videos past midnight, whereas nowadays you", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prioritise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "prioritise"},
                {"text": "going to bed early before weekday work displays both past habit and present routine in a single smooth sentence.\n\nEqually helpful is splitting broad questions by context: explaining that you rely on online apps for heavy household supplies while browsing local shops for fresh fruit sounds natural and balanced within twenty seconds. Because every Part 1 exchange lasts only a few breaths, aiming for steady ease, real personal details, and one or two focused sound goals each month produces far stronger exam results than chasing impossible overnight success. Over a single term of calm daily practice, small reachable steps grow into clear delivery, relaxed pacing, and dependable speaking scores across every daily topic. Even ten focused minutes of speaking aloud before breakfast or during an evening walk can strengthen useful phrases, train smoother transitions, and keep daily language progress steady throughout a busy season without draining mental energy or joy. When learners measure success by how comfortably listeners follow their everyday answers, speaking practice turns into a calm habit they actually enjoy continuing month after month. That relaxed focus allows ordinary students to speak naturally about study routines, local streets, family meals, and weekend hobbies without ever sounding stiff or rehearsed. Practising these brief exchanges with a friend for fifteen minutes twice a week soon makes natural opening phrases feel automatic. You can pick any common topic such as weather, public parks, local food, or transport, answer in three calm sentences, and check the clock immediately. When one sound causes hesitation, simply note that single word in a small notebook and practise it calmly the following morning. Over a few short weeks, reasonable daily targets replace test anxiety with steady fluency and genuine enjoyment.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "清晰且切合实际的学习目标能引导语言学习者稳步度过漫长的提升过程。熟练自如地讲好一门第二语言需要数月乃至数年的持续投入，因此选对务实目标至关重要。当学生定下不切实际的指标时，最初的热情往往短短几周就会沦为挫败。据美国语言专家指出，成年学习者最容易陷入的误区之一是认为必须抹去所有地域口音、听起来与母语者毫无二致。西雅图太平洋大学的一位语言学教授解释，年龄在语音习惯形成中扮演明确的生理角色：青春期前的大脑具备足够肌肉灵活性，在接触新语音系统时能轻松调整舌唇动作；身体发育完成后，这种自动调节能力逐步减弱，这正是为何绝大多数成年学习者即便语法与词汇达到高阶水准，依然保留清晰口音的原因。\n\n更重要的是，这位西雅图教授强调有口音与语言能力弱毫无直接关联。作为在美国教授英语教育研究生课程的俄语母语者，她发现清晰的观点、准确的措辞与自信的表达无论口音如何都能赢得充分的学术尊重。加州大学欧文分校的一位资深英语老师同样认同，日常交流与正式考试都无需彻底模仿母语口音；相反，她建议树立更健康的目标——说得足够清晰，让听众第一遍就能毫不费力地听懂。无论是在繁忙咖啡馆点热饮、解释工作日程变动还是回答面试中的个人问题，都靠清晰节奏和易于理解，而非隐藏背景。这位加州教师将发音练习比作选择稳健的饮食计划：追求一夜巨变的人大多几天就放弃，而每次专注一两个具体音素稳步练习的学习者能收获持久进步；例如容易混淆 light 与 right 首音的成年人，可以先花两周每天做简短对比练习，再转向词尾辅音。她还提醒学生别轻信宣称五节课根除口音的夸张广告，因为口腔肌肉延续的是几十年形成的习惯，唯有耐心重复才能改变。\n\n把这种稳健习惯用在 Part 1 考前准备中，能帮助忙碌的考生在紧凑工作周里打造自然的二十秒快答，而不必在疲惫的日常通勤后死背五十篇僵硬逐字稿。考生只需聚焦三个简单习惯就能同步提升选词与句式多样性：第一，告别原词复读考官题干，改用 definitely、quite a lot 或 not really 等自然程度短语开篇；第二，用一处鲜活的生活细节落地，例如描绘家附近充满活力的周末街市，或说明在温馨的卧室角落看书如何帮自己在晚课后放松解压；第三，只要题目涉及个人习惯，就用 used to 搭配 whereas nowadays 嵌入一句简短今昔对比，例如说明过去常熬夜看短视频而如今工作日优先早睡，一句就能自然展示过去习惯与当下作息。\n\n同样实用的是按场景拆分宽泛问题：说明自己用网购应用买沉重日用品、逛本地小店买新鲜水果，二十秒内既自然又平衡。因为每道 Part 1 问答只需短短几口气，追求稳定松弛、真实生活细节以及每月攻克一两个发音目标，比追逐不可能的一夜速成更能收获高分。经过一学期平静规律的日常练习，小小的可行步骤会成长为清晰的表达、松弛的节奏以及各个日常话题下稳定的口语成绩。哪怕早餐前或晚间散步时大声朗读十分钟，也能强化实用短语、磨顺衔接过渡，在忙碌季节里持续进步而不耗竭精力与乐趣。当学习者以听众听懂自己日常回答的舒适度衡量进步时，口语练习就会变成乐于长期坚持的平静习惯。每周两次和朋友花十五分钟互相练习三句简短快答并计时，随手记下卡顿单词并在次日清晨练习，几周之内务实的每日目标便会用稳步流利与真正愉悦取代考试焦虑。",
            "comprehensionCheck": {
                "question": "根据文章关于按场景拆分宽泛 Part 1 问题的示范，作者建议用“逛本地小店”来对应购买哪一类日常物品？",
                "options": [
                    "沉重的家庭日用大件",
                    "当季的本地新鲜水果",
                    "高频的个人通勤鞋服",
                ],
                "correctIndex": 1,
                "explanation": "原文第四段明确举例：用网购应用购买沉重的家庭日用品，同时逛本地小店挑选新鲜水果（browsing local shops for fresh fruit），能在二十秒内自然拆分作答。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "践行 Part 1「20 秒三句公式」（第 1 句程度表态 + 第 2~3 句日常场景细节，干脆收尾不超时）跟读『Do you have a busy daily routine?』：",
                "shortSentences": [
                    {"en": "Definitely, my weekday timetable is pretty hectic from eight until six.", "zh": "那是肯定的，我工作日从早八点到晚六点的日程非常紧凑。"},
                    {"en": "After my evening commute, I like reading in a cosy room at home.", "zh": "晚间通勤回到家后，我喜欢在温馨舒适的房间里看书。"},
                    {"en": "It is my go-to way to unwind before dinner.", "zh": "这是我晚饭前首选的放松解压方式。"},
                ],
                "source": self_src("L6.2_d0"),
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "践行 Part 1「今昔对比多时态公式」（used to + 过去习惯 ⇄ nowadays prioritise + 当下习惯）跟读『Have your sleeping habits changed in recent years?』：",
                "shortSentences": [
                    {"en": "Quite a bit, actually, because my weekday workload grew heavier.", "zh": "其实变化挺大的，因为我工作日的任务变得更重了。"},
                    {"en": "I used to stay up past midnight playing online games.", "zh": "我以前经常熬夜过午夜玩网络游戏。"},
                    {"en": "Nowadays, I prioritise going to bed early to stay sharp at work.", "zh": "而现在我会优先保证早睡，以便工作时保持清醒敏锐。"},
                ],
                "source": self_src("L6.2_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在忙碌紧凑的一天结束后，坐在温馨的咖啡馆里是我首选的解压方式。",
                "grammarHint": "结构提示：时间状语置前 + 动名词短语作主语（注意单数谓语，排除复数干扰项 are）+ 固定搭配 way to do（不定式后须接动词原形，排除动名词干扰项 to unwinding）。",
                "chunks": ["after a hectic day,", "sitting in a cosy cafe", "is my go-to way", "to unwind"],
                "distractorChunks": ["are my go-to way", "to unwinding"],
                "fullSentence": "After a hectic day, sitting in a cosy cafe is my go-to way to unwind.",
                "source": self_src("L6.2_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "当然，在早间通勤前买一杯冰咖啡能让忙碌的工作日顺畅开启。",
                "grammarHint": "Part 1 20 秒开篇公式：程度表态（definitely,）+ 含时间短语的动名词主语（须配单数动词 starts，排除复数 start）+ 宾语与副词（排除形容词 smooth）。",
                "chunks": ["definitely,", "grabbing an iced coffee before my morning commute", "starts a hectic workday", "smoothly"],
                "distractorChunks": ["start a hectic workday", "smooth"],
                "fullSentence": "Definitely, grabbing an iced coffee before my morning commute starts a hectic workday smoothly.",
                "source": self_src("L6.2_d2b"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我以前常在深夜看电影，而如今我会优先保证早睡以应对早间通勤。",
                "grammarHint": "结构提示：过去习惯须用 used to + 动词原形（排除错误词形 use to watching）+ 对比连词 whereas + 当下一般现在时谓语（排除缺助动词的 prioritising）+ 动名词宾语。",
                "chunks": ["I used to watch films", "late at night,", "whereas nowadays I prioritise", "going to bed early", "for my morning commute"],
                "distractorChunks": ["I use to watching", "whereas nowadays I prioritising"],
                "fullSentence": "I used to watch films late at night, whereas nowadays I prioritise going to bed early for my morning commute.",
                "source": self_src("L6.2_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我以前常在周末阅读纸质杂志，而如今我优先在通勤路上听播客。",
                "grammarHint": "Part 1 今昔对比句型：过去习惯 used to read（排除错误词形 used to reading）+ whereas nowadays I prioritise + 动名词短语 listening to podcasts（排除不定式 to listen）。",
                "chunks": ["I used to read printed magazines", "on weekends,", "whereas nowadays I prioritise", "listening to podcasts on my commute"],
                "distractorChunks": ["I used to reading printed magazines", "to listen to podcasts on my commute"],
                "fullSentence": "I used to read printed magazines on weekends, whereas nowadays I prioritise listening to podcasts on my commute.",
                "source": self_src("L6.2_d3b"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "a very busy daily routine full of urgent tasks", "paraphrase": "a hectic daily schedule", "zh": "忙碌紧凑的日常安排", "ruleType": "近义替换"},
                    {"stem": "to relax calmly after a long and exhausting workday", "paraphrase": "to unwind after tiring work", "zh": "在劳累工作后放松解压", "ruleType": "近义替换"},
                    {"stem": "a warm, quiet, and comfortable small room indoors", "paraphrase": "a cosy indoor living space", "zh": "温馨舒适的室内空间", "ruleType": "近义替换"},
                    {"stem": "a lively local market full of bright energy", "paraphrase": "a vibrant street market", "zh": "充满活力的街头集市", "ruleType": "近义替换"},
                ],
                "source": self_src("L6.2_d4"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "注意两处高频日常词：第一空为双音节“通勤”，第二空为英式 -ise 结尾的四音节动词“优先考虑”。",
                "speakText": "After a long morning commute, I always prioritise setting reasonable goals for the afternoon.",
                "template": "After a long morning [0], I always [1] setting reasonable goals for the afternoon.",
                "expectedWords": ["commute", "prioritise"],
                "source": self_src("L6.2_d5", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "废弃物回收、塑料分类与工业再生流程（Waste Recovery, Plastic Sorting & Reprocessing）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Recycling' (revid 10350072, CC BY-SA 4.0)",
                "source": SRC_SW_RECYCLING,
                "keyVocab": [
                    {"word": "scrap", "zh": "废料，边角料"},
                    {"word": "composting", "zh": "堆肥"},
                    {"word": "rigid", "zh": "坚硬的，刚性的"},
                    {"word": "flexible", "zh": "柔软可弯折的"},
                    {"word": "pellets", "zh": "塑料颗粒"},
                    {"word": "moulds", "zh": "模具"},
                    {"word": "timber", "zh": "木材"},
                    {"word": "weatherproof", "zh": "防风雨耐候的"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "Recycling is the industrial process of recovering scrap materials and transforming waste into new useful products rather than throwing them away permanently. Across modern towns and cities, collection schemes routinely handle glass bottles, cardboard, office paper, household plastics, and metals such as aluminium and steel. Natural garden waste, including fallen leaves and kitchen vegetable scraps, can also be returned to productive use through composting, which turns plant waste into rich soil for gardens and farms. Waste experts stress that recycling should not be confused with simple reuse. When someone gives an old wool coat to a charity shop or turns a glass jar into a pencil holder, the item keeps its original physical form without factory processing. Recycling, by contrast, breaks a used material down completely so factories can manufacture a fresh product from it.",
                    },
                    {
                        "label": "B",
                        "text": "Communities invest in city recycling programmes for two closely linked environmental and economic reasons. First, keeping recoverable paper, metal, and plastic away from rubbish dumps lowers the total volume of solid waste dumped underground or burnt in waste plants, saving scarce urban land and reducing local air pollution. Second, making goods from recovered scrap normally demands much less raw metal, wood, or oil and uses far less electricity than producing items from fresh natural resources. Economic reports note that in most cases processing used packaging uses less total energy than throwing materials away and mining new supplies. Together, these savings help households and factories shrink their overall carbon footprint while keeping valuable materials moving within the local economy for many years.",
                    },
                    {
                        "label": "C",
                        "text": "Public education campaigns often summarise responsible waste habits through three simple action words: reduce, reuse, and recycle. Reducing comes first because avoiding extra packaging prevents waste from entering the system at all. Reusing comes second because keeping strong goods in active service requires almost no extra industrial energy, while recycling serves as the vital third step once an item reaches the end of its first life. Household waste studies suggest that an average urban resident generates roughly two kilograms of rubbish every day, and approximately seven percent of that daily total consists of plastic containers and wrappings suitable for recovery. When collected properly, recovered plastics no longer end up buried underground. Instead, factories convert them into strong outdoor items including park benches, picnic tables, garden pots, and sturdy children's chairs.",
                    },
                    {
                        "label": "D",
                        "text": "Before plastic waste can become new furniture or pipes, it must travel from street bins to a dedicated sorting centre. Because plastics differ widely in melting temperature and chemical strength, mixing different types ruins the quality of the recycled batch. Historically, sorting teams separated containers by hand, which required manufacturers to print small identification symbols on the base of every recyclable bottle and tub. Today, automatic camera machines scan moving belts and blow separate plastic categories into different channels at high speed. Common household varieties include heavy plastic used for milk jugs and shampoo bottles, and softer thin films used for shopping bags and toothpaste tubes. Sorting plants also separate strong plastic used for household buckets and plant pots from the clear plastic used for bottled water and soft drinks.",
                    },
                    {
                        "label": "E",
                        "text": "Once sorted properly by category, recovered plastics enter a strict mechanical cleaning and cutting stage. Thick rigid items such as milk bottles are fed into heavy cutting machines that chop the containers into fine powder or small bits. Thin flexible films behave differently inside standard blades, so soft wrappings require specialised cutting equipment designed to slice flexible sheets without blocking the machine. Next, both streams undergo thorough washing in hot water mixed with industrial soap to strip away food oil, soil, glue marks, and paper labels. Clean separation at this washing stage is crucial because even tiny traces of paper fibre or dirt can weaken the finished product. Immediately after rinsing, powerful streams of heated air dry the clean plastic pieces thoroughly before further factory processing begins.",
                    },
                    {
                        "label": "F",
                        "text": "After drying, recycling plants have two main commercial pathways for the recovered material. In some markets, clean dried powder is bagged and sold directly to specialist workshops. More frequently, the powder is heated, blended with chosen colour shades, and fed into a shaping machine that forms uniform small pellets. Uniform pellets flow smoothly through factory moulds and are easy to store, weigh, and ship in large loads. Manufacturing companies buy these recycled pellets and melt them into thick boards often called plastic wood. Unlike natural timber that can rot in wet soil, recycled plastic wood resists damp conditions and insects, making it widely popular for water pipes, rubbish bins, floor covers, playground equipment, and weatherproof park seating across public gardens.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.2_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Manual and automated sorting of household plastic types",
                            "Commercial pathways for dried powder and recycled pellets",
                            "Why communities save land and energy through recycling",
                            "Cutting, hot-water washing, and air-drying stages",
                            "Defining recycling and distinguishing it from reuse",
                            "Daily household waste levels and the three-step ladder",
                        ],
                        "correctIndex": 0,
                        "explanation": "D 段说明不同塑料不可混炼的原因，对比过去人工按标识分拣与现代光学机器自动分拣以及常见塑料类别。",
                    },
                    {
                        "qId": "L6.2_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Manual and automated sorting of household plastic types",
                            "Commercial pathways for dried powder and recycled pellets",
                            "Why communities save land and energy through recycling",
                            "Cutting, hot-water washing, and air-drying stages",
                            "Defining recycling and distinguishing it from reuse",
                            "Daily household waste levels and the three-step ladder",
                        ],
                        "correctIndex": 2,
                        "explanation": "B 段说明社区投资回收体系的两大原因：节省稀缺土地与减少污染，以及明显降低原材料与电力消耗。",
                    },
                    {
                        "qId": "L6.2_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "Manual and automated sorting of household plastic types",
                            "Commercial pathways for dried powder and recycled pellets",
                            "Why communities save land and energy through recycling",
                            "Cutting, hot-water washing, and air-drying stages",
                            "Defining recycling and distinguishing it from reuse",
                            "Daily household waste levels and the three-step ladder",
                        ],
                        "correctIndex": 1,
                        "explanation": "F 段介绍干燥碎片的两大商业去向：直接售卖干粉或制成均匀塑料颗粒并模塑为防潮防虫的塑料木材及户外制品。",
                    },
                    {
                        "qId": "L6.2_sp_q4",
                        "subKind": "tfng",
                        "statement": "Donating an old coat to a charity shop is classified as industrial recycling rather than reuse.",
                        "answer": "FALSE",
                        "explanation": "A 段明确把捐赠旧外套归为保留原物理形态的 reuse（再利用），与需要工厂重新加工的 recycling 区分开。",
                    },
                    {
                        "qId": "L6.2_sp_q5",
                        "subKind": "tfng",
                        "statement": "Making items from recovered scrap generally uses less electricity than manufacturing from fresh raw materials.",
                        "answer": "TRUE",
                        "explanation": "B 段指出利用回收废料制造商品比用新开采自然资源消耗更少的原材料和明显更少的电力。",
                    },
                    {
                        "qId": "L6.2_sp_q6",
                        "subKind": "tfng",
                        "statement": "Automated optical sorting machines cost less to maintain than manual sorting teams in European cities.",
                        "answer": "NOT GIVEN",
                        "explanation": "D 段只提到现代光学分拣机速度很快，但全文从未比较机器维护成本与欧洲城市人工分拣团队的费用高低。",
                    },
                    {
                        "qId": "L6.2_sp_q7",
                        "subKind": "tfng",
                        "statement": "Thin flexible plastic bags are cut inside the exact same standard machines used for rigid milk jugs.",
                        "answer": "FALSE",
                        "explanation": "E 段明确说明薄而柔软的塑料薄膜在普通刀片中表现不同，需要专用切割设备（specialised cutting equipment）以防卡机。",
                    },
                    {
                        "qId": "L6.2_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Garden leaves and vegetable waste can be transformed into nutrient-rich soil through [0].",
                        "acceptedAnswers": ["composting"],
                        "explanation": "定位 A 段第三句“can also be returned to productive use through composting, which turns plant waste into rich soil”，填原词 composting。",
                    },
                    {
                        "qId": "L6.2_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "When sorting was done manually, factories had to print small [0] on plastic containers.",
                        "acceptedAnswers": ["symbols"],
                        "explanation": "定位 D 段第三句“required manufacturers to print small identification symbols on the base of every recyclable bottle and tub”，填原词 symbols。",
                    },
                    {
                        "qId": "L6.2_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Heated powder is coloured and shaped into uniform [0] that flow smoothly into factory moulds.",
                        "acceptedAnswers": ["pellets"],
                        "explanation": "定位 F 段第三句“fed into a shaping machine that forms uniform small pellets”，填原词 pellets。",
                    },
                    {
                        "qId": "L6.2_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph C, what proportion of an average urban resident's daily rubbish is recyclable plastic?",
                        "options": [
                            "Roughly twenty percent of daily household waste.",
                            "Nearly half of all discarded kitchen containers.",
                            "Close to fifteen percent of total municipal trash.",
                            "About seven percent of the daily waste total.",
                        ],
                        "correctIndex": 3,
                        "explanation": "C 段指出每人每天约产生两公斤垃圾，其中约 7%（approximately seven percent）为可回收塑料包装与容器。",
                    },
                    {
                        "qId": "L6.2_sp_q12",
                        "subKind": "mcq",
                        "prompt": "Why does Paragraph E stress thorough hot-water washing after plastics are cut?",
                        "options": [
                            "Remaining traces of paper or dirt weaken the final item.",
                            "Mixing different plastic types ruins a recycled batch.",
                            "Avoiding extra packaging prevents waste entering bins.",
                            "Uniform pellets flow smoothly through factory moulds.",
                        ],
                        "correctIndex": 0,
                        "explanation": "E 段指出洗涤阶段彻底分离至关重要，因为哪怕极少量纸纤维或污垢也会削弱成品的强度。",
                    },
                    {
                        "qId": "L6.2_sp_q13",
                        "subKind": "mcq",
                        "prompt": "What benefit of recycled plastic wood over natural timber is noted in Paragraph F?",
                        "options": [
                            "It keeps old wool coats in use without factory work.",
                            "It resists damp ground conditions and insect damage.",
                            "It turns garden leaves into rich soil for city farms.",
                            "It lowers the amount of raw oil needed for packaging.",
                        ],
                        "correctIndex": 1,
                        "explanation": "F 段末句指出与在潮湿土壤中易腐烂的天然木材不同，再生塑料木材抗潮湿且防虫害。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 1 答题公式", "今昔对比 used to whereas", "英语合理学习目标"],
        "source": self_src("L6.2"),
    },
    # =========================================================================
    # L6.3: Part 2 四大母题串讲工程、60 秒白板关键词与两分钟续航
    # =========================================================================
    {
        "lessonId": "L6.3",
        "stageId": "stage_6",
        "order": 55,
        "skillTag": "speaking",
        "title": "Part 2 四大母题（人物/地点/物品/事件）一卡串多题工程与 60 秒草稿纸十字法",
        "subtitle": "拒绝死背 50 篇逐字稿！打磨 4 个核心真故事改头尾通杀题库，考场 60 秒只在草稿纸画「十字四格 10 个关键词」",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "speaking",
        "star3Homework": "打磨个人专属『人/地/物/事』4 张草稿纸十字关键词卡，并在口语模考室完成 3 组 Part 2 120 秒脱稿自录",
        "slides": [
            {
                "slideId": "L6.3_s1",
                "badge": "四大母题串讲 1/3",
                "headline": "用 4 张真实母题故事卡「改头换尾」，灵活串讲高频 Part 2 题卡",
                "explanation": "当季 Part 2 题卡超过五十道，逐篇背诵既耗时又易显生硬。\n更高效的策略是打磨 **人物、地点、物品、事件** 四张真实核心故事卡：中间复用真实五感画面细节，**只在开头首句和结尾总结显式换壳扣题**。\n例如用一次『暴雨改道走进静谧临江茶馆』的故事串讲地点、意外经历或平价休闲题卡时，核心法则始终不变。",
                "visualExample": {
                    "sentence": "That sudden detour turned out to be pure serendipity because we discovered a tranquil riverside village.",
                    "highlights": [
                        {"text": "That sudden detour", "role": "subject", "label": "名词短语主语"},
                        {"text": "turned out to be", "role": "verb", "label": "系动词短语"},
                        {"text": "pure serendipity", "role": "object", "label": "表语"},
                        {"text": "because we discovered a tranquil riverside village", "role": "modifier", "label": "原因状语从句"},
                    ],
                    "zhTranslation": "那次突如其来的改道竟然成了一次纯粹的意外惊喜，因为我们发现了一座宁静的临江村落。",
                },
                "quickCheck": {
                    "question": "根据板书第二句关于四张核心故事卡的串讲法则，每次切换新题卡时最需要显式换壳改写的是哪一部分？",
                    "options": [
                        "中间暴雨与茶香的五感细节",
                        "故事发生时的天气背景年份",
                        "开头首句与结尾总结扣题",
                    ],
                    "correctIndex": 2,
                    "why": "板书第二句明确规定母题串讲法则：中间复用真实五感画面细节，只在开头首句和结尾总结显式换壳扣题。",
                },
            },
            {
                "slideId": "L6.3_s2",
                "badge": "60秒十字笔记 2/3",
                "headline": "考场 1 分钟准备期别写完整句！在草稿纸画「十字四格 10 个关键词」并锁住过去式",
                "explanation": "Part 2 考前只有 60 秒笔记时间，写完整长句最多写两三行，开口后更容易卡壳。\n正确做法是在考场草稿纸上画出十字四格，分别快速写下约 10 个英文关键词：① 背景人物与地点；② 3~4 个过去式核心动词（如 `rained / turned / found / shared`，专门用于在开口时稳住过去时态）；③ 2 个五感形容词（`tranquil / memorable`）；④ 结尾扣题收获词。",
                "visualExample": {
                    "sentence": "Jotting down four past-tense action verbs on notepaper helps you improvise smoothly during Part 2.",
                    "highlights": [
                        {"text": "Jotting down four past-tense action verbs", "role": "subject", "label": "动名词短语主语"},
                        {"text": "on notepaper", "role": "modifier", "label": "地点状语（考场草稿纸）"},
                        {"text": "helps", "role": "verb", "label": "谓语动词"},
                        {"text": "you", "role": "object", "label": "直接宾语"},
                    ],
                    "zhTranslation": "在草稿纸上快速记下四个过去式动作词，能帮助你在 Part 2 中顺畅即兴发挥。",
                },
                "quickCheck": {
                    "question": "按照板书十字四格草稿纸笔记的明确分工，第 ③ 格专门用来为故事增添画面感与细节层次的内容是什么？",
                    "options": [
                        "过去式核心动词",
                        "五感画面形容词",
                        "故事背景人地名",
                    ],
                    "correctIndex": 1,
                    "why": "十字四格分工为：① 背景人物与地点；② 3~4 个过去式核心动词；③ 2 个五感画面形容词（如 tranquil / memorable）；④ 结尾扣题收获词。",
                },
            },
            {
                "slideId": "L6.3_s3",
                "badge": "被叫停别慌 3/3",
                "headline": "两分钟收尾续航钩：备好「未来展望句」，讲满两分钟从容收尾",
                "explanation": "Part 2 要求持续陈述 1~2 分钟。若讲到 2 分钟整考官微笑说 `Thank you` 打断你，说明你已完整达到两分钟的考场计时上限，属于正常程序打断，完全不必慌张。\n如果讲到 1 分 35 秒发现四格笔记已经说完，立刻顺滑接上一句 **未来展望延伸钩**：**`If I get another chance next summer, I would love to bring my mentor back...`**，轻松自然续航至两分钟。",
                "visualExample": {
                    "sentence": "If I get another chance next summer, I would love to bring my mentor back to that memorable village.",
                    "highlights": [
                        {"text": "If I get another chance next summer,", "role": "modifier", "label": "未来条件从句（主将从现）"},
                        {"text": "I", "role": "subject", "label": "主句主语"},
                        {"text": "would love to bring", "role": "verb", "label": "展望愿望谓语"},
                        {"text": "my mentor", "role": "object", "label": "直接宾语"},
                    ],
                    "zhTranslation": "如果明年夏天还有机会，我非常想带我的导师回到那座难忘的村落。",
                },
                "quickCheck": {
                    "question": "如果 Part 2 讲到 1 分 35 秒笔记已用完、需要自然续航最后 25 秒，下列三个地道结尾句中，哪一句属于本课示范的“未来重游展望钩”？",
                    "options": [
                        "Looking back, that quiet trip taught me patience.",
                        "If I get another chance next summer, I would love to return.",
                        "Overall, spending time outdoors helps people unwind.",
                    ],
                    "correctIndex": 1,
                    "why": "使用“If I get another chance next summer, I would love to return.”未来展望句既能自然补齐最后 25 秒，又能顺势展示条件句语法。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "detour",
                "syllables": ["de", "tour"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈdiː/，常搭 take a detour（临时绕道、改道）",
                "phonetic": "/ˈdiːtʊə(r)/",
                "pos": "n.",
                "zh": "绕道，临时改道",
            },
            {
                "word": "serendipity",
                "syllables": ["ser", "en", "dip", "i", "ty"],
                "morphemeTip": "5 音节名词，主重音在第 3 音节 /ˈdɪp/，指无意中撞见的意外美好惊喜",
                "phonetic": "/ˌserənˈdɪpəti/",
                "pos": "n.",
                "zh": "机缘巧合，意外惊喜",
            },
            {
                "word": "commercialised",
                "syllables": ["com", "mer", "cial", "ised"],
                "morphemeTip": "commercial（商业的）+ -ise + -ed ➔ 商业化的，常搭 overly commercialised（英式 -ised）",
                "phonetic": "/kəˈmɜːʃəlaɪzd/",
                "pos": "adj.",
                "zh": "商业化的",
            },
            {
                "word": "tranquil",
                "syllables": ["tran", "quil"],
                "morphemeTip": "2 音节形容词，主重音在首音节 /ˈtræŋ/，多用于形容乡村、湖畔或花园的静谧祥和",
                "phonetic": "/ˈtræŋkwɪl/",
                "pos": "adj.",
                "zh": "宁静的，静谧祥和的",
            },
            {
                "word": "improvise",
                "syllables": ["im", "pro", "vise"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈɪm/，表示不依赖逐字稿、临场即兴组织表达或应对",
                "phonetic": "/ˈɪmprəvaɪz/",
                "pos": "v.",
                "zh": "即兴发挥，临时应变",
            },
            {
                "word": "mentor",
                "syllables": ["men", "tor"],
                "morphemeTip": "2 音节名词，主重音在首音节 /ˈmen/，指在学业或职场中给予长期指导的导师或前辈",
                "phonetic": "/ˈmentɔː(r)/",
                "pos": "n.",
                "zh": "导师，良师益友",
            },
            {
                "word": "memorable",
                "syllables": ["mem", "o", "ra", "ble"],
                "morphemeTip": "4 音节形容词，主重音在首音节 /ˈmem/，由 memory 同源词根 mem（记忆）+ -able 构成",
                "phonetic": "/ˈmemərəbl/",
                "pos": "adj.",
                "zh": "难忘的，值得纪念的",
            },
        ],
        "microReading": {
            "title": "课堂游戏化学习、即兴词汇提取与口语叙事迁移（Educational Games, Active Recall & Part 2 Storytelling）",
            "attributionNote": "改编自 VOA Learning English 公开课文章 'Teachers Use Games for More Enjoyable Learning' (Public Domain)",
            "source": SRC_VOA_GAMES,
            "keyVocab": [
                {"word": "deduce", "zh": "推断，猜出"},
                {"word": "concise", "zh": "简短精炼的"},
                {"word": "absorbing", "zh": "引人入胜的"},
                {"word": "spreadsheets", "zh": "电子表格"},
                {"word": "agility", "zh": "思维敏捷度"},
                {"word": "monologue", "zh": "个人独白"},
                {"word": "sensory", "zh": "感官的"},
            ],
            "segments": [
                {"text": "Creative teachers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "use", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "structured classroom games", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to make language revision lively and active.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over the past few years, daily online word puzzles have captured the attention of millions of players around the world by giving each participant six chances to deduce a hidden five-letter English word.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Because friends eagerly share their colour-coded score grids on social networks, simple vocabulary practice quickly becomes a rewarding social ritual. Educators noticed that this playful structure fits directly into a well-established teaching principle: turning routine review into brief, low-stress challenges keeps students alert far longer than silent textbook drills.\n\nInspired by the popularity of daily word puzzles, teachers, writers, and developers rapidly built similar games for other academic subjects. In London, a British data scientist named Richard Mann talked with his daughter about why five-letter word guessing felt so absorbing. Inspired by that conversation, he designed a daily mathematics puzzle in which players have six tries to solve a complete equation. Mathematics teachers point out that solving number puzzles strengthens careful logical reasoning in much the same way that guessing letter positions sharpens spelling awareness. Around the same time, a French video game developer created a geography puzzle that shows only the outline of a country and gives users six attempts to identify the nation using distance and direction clues. Within a single month of its launch in January, that geography page attracted roughly two million visits every day, proving how quickly concise puzzles spark curiosity across age groups.\n\nLanguage teachers also adopt free digital quiz tools to transform ordinary vocabulary lists into friendly classroom competitions. Using simple online spreadsheets, instructors can generate flash cards, memory matching boards, spelling quizzes, and word searches in minutes, while students can even design original review games for their classmates. Yet effective game-based learning does not depend on laptops or high-speed internet. When an English teacher asked colleagues working in classrooms without computers to share their favourite low-tech activities, educators from different continents contributed clever spoken games that need only paper and voices. In Western Australia, a teacher named Danielle Horne leads an energetic listening activity called hot or cold. While one student waits briefly outside the room, the class hides a small object somewhere indoors. Once the searcher steps back inside, classmates repeat a target English phrase continuously, raising their voices whenever the searcher walks closer to the hidden item and lowering their voices when the searcher moves farther away. Although the classroom becomes lively and noisy, students repeat natural phrasing dozens of times without feeling bored. In Denmark, a secondary schoolteacher builds rapid speaking fluency through a timed team game called questions and answers. She writes target words on slips of paper and divides pupils into groups of four. Inside each group, one student draws a slip and gives quick spoken clues to guide a partner to say the exact hidden word without naming it directly. For the word milk, for example, the clue giver might ask what people pour over breakfast cereal every morning. Each pair races against a sixty-second clock to solve as many slips as possible before the other two teammates take their turn, and the team with the highest score wins.\n\nRemarkably, that sixty-second clue game trains the exact mental agility required in Part 2 speaking tests. Instead of memorising fifty stiff scripts before exam day, high-scoring candidates prepare four flexible personal stories covering a person, a place, an object, and an event. During the one-minute preparation window, they rely on ten past-tense action words to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improvise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "improvise"},
                {"text": "fluently for two full minutes. Suppose a candidate builds one rich narrative around taking an unexpected", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detour", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "detour"},
                {"text": "during a summer rainstorm with a supportive university", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mentor.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "mentor"},
                {"text": "By pure", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serendipity,", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "serendipity"},
                {"text": "they left the noisy highway behind and walked into a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tranquil", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "tranquil"},
                {"text": "riverside town completely free of overly", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commercialised", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "commercialised"},
                {"text": "souvenir streets. Because that single genuine memory holds concrete people, places, sensory details, and a clear emotional lesson, shifting just the opening sentence and final reflection allows the speaker to answer multiple different cue cards naturally. If the speaker finishes all four note boxes twenty seconds early, adding a short future wish about returning next summer keeps the answer flowing smoothly until the examiner signals time.\n\nJust like playful classroom games that turn vocabulary into active spontaneous speech, structured keyword planning transforms a stressful two-minute monologue into a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "memorable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "memorable"},
                {"text": "and persuasive conversation. Candidates who rehearse timed sixty-second planning drills with a study partner soon find that concise keywords unlock vivid sensory storytelling much more reliably than any memorised essay page ever could. Practising aloud with a timer also trains students to hear when a story feels too short or too rushed. Within a few weeks, building four real personal stories and revising ten simple action words on paper makes any two-minute topic card feel calm, familiar, and genuinely enjoyable to deliver. Recording one timed two-minute answer every weekend lets learners notice how easily natural details flow once the fear of forgetting memorised sentences disappears completely.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "富有创意的教师常借助结构化课堂游戏让语言复习生动活跃。过去几年里，每日在线猜词游戏给每位玩家六次机会推断一个隐藏的五字母英语单词，吸引了全球数百万用户。由于朋友们热衷在社交网络分享彩色成绩网格，原本简单的词汇复习很快变成富有成就感的社交仪式。教育工作者发现，这种趣味结构正契合一条成熟的教学原则：把常规复习变成简短、低压力的小挑战，能比沉默做课本习题更持久地保持学生专注。\n\n受每日猜词热潮启发，教师、作者和开发者迅速为其他学科打造了类似游戏。在伦敦，英国数据科学家理查德·曼恩在与女儿讨论为何五字母猜词如此引人入胜后，设计了一款每日数学谜题，玩家有六次机会解出完整算式；数学老师指出，解数字谜题对严谨逻辑推理的锻炼，正如猜字母位置对拼写意识的磨砺。大约同一时期，一位法国游戏开发者推出了一款地理谜题，只展示国家轮廓，让用户凭距离和方向线索在六次内猜出国名；一月上线后短短一个月内，该页面日访问量就达到约两百万次，证明精炼谜题能迅速激发不同年龄段的好奇心。\n\n语言教师也善用免费数字测验工具把普通词表变成友好的课堂竞赛，通过简单在线电子表格几分钟内就能生成抽认卡、配对板、拼写测验与找词游戏，学生甚至能为同学设计原创复习游戏。不过，高效的游戏化学习并不依赖电脑或高速网络。当一位英语老师邀请没有电脑教室的同行分享最喜爱的低技术活动时，各大洲教师贡献了只需纸和声音的巧妙口语游戏：在西澳大利亚，教师丹妮尔·霍恩带领名为“冷热提示”的活力听力活动——一名学生暂时在门外等候，全班在教室内藏好一件小物品，待寻找者回到室内后，同学们不断重复目标英语短语，离目标越近音量越高、越远音量越低，课堂虽热闹却让学生毫不枯燥地重复地道表达数十遍；在丹麦，一位中学老师通过名为“问答猜词”的限时小组游戏锻炼快速口语流利度——她把目标词写在纸条上并将学生四人分组，每组一人抽条并给出快速口头线索，引导搭档在不直接说出该词的情况下猜中答案（例如针对 milk 可问人们每天早晨往麦片里倒什么），每对搭档在六十秒计时内争分夺秒解题，再由同组另两人接力，得分最高的小组获胜。\n\n值得注意的是，这种六十秒线索游戏训练的正是口语 Part 2 所需的思维敏捷度。高分考生不会在考前死背五十篇僵硬逐字稿，而是打磨涵盖人物、地点、物品与事件的四张灵活个人故事卡，在考场一分钟准备期内依托十个过去式动作词流畅即兴讲述整整两分钟。例如围绕夏日暴雨中与热心大学导师临时改道的经历构思故事：机缘巧合下离开喧闹高速，走进一座完全没有过度商业化纪念品街的宁静临江小镇。由于这段真实记忆同时包含具体人物、地点、五感细节与清晰情感收获，只需调整首句和结尾反思就能自然应对多张不同题卡；若提前二十秒讲完四格笔记，顺势补上一句明年夏天想再重游的未来愿望，即可平稳流畅讲到考官叫停。\n\n正如把词汇转化为积极自发口语的课堂游戏一样，结构化关键词规划能将紧张的两分钟独白变成难忘且有说服力的交流。与学伴反复演练六十秒限时构思的考生很快会发现，精炼关键词比背诵任何书面长篇都更能激活生动五感叙事；对着计时器大声练习还能训练耳朵察觉讲述是否偏短或仓促。短短几周内，打磨四个真实个人故事并在纸上温习十个简单动作词，就能让任何两分钟题卡都显得从容熟悉、乐在其中；每周末录制一次两分钟限时回答，更能让学习者在摆脱忘词恐惧后，亲身感受到自然细节倾泻而出的顺畅。",
            "comprehensionCheck": {
                "question": "在丹麦中学教师设计的“问答猜词”课堂游戏中，每组两人轮流进行限时猜词的单轮时间是多长？",
                "options": [
                    "30 秒",
                    "45 秒",
                    "60 秒",
                ],
                "correctIndex": 2,
                "explanation": "原文明确提到每对搭档在 60 秒（a sixty-second clock / one minute）计时内尽可能多地猜出纸条上的目标词，随后由组内另外两人接力一分钟。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 2 母题「改头换尾」实战跟读（第 1 句换壳扣题卡 + 第 2 句复用五感核心画面 + 第 3 句扣题收束）：",
                "shortSentences": [
                    {"en": "To describe an unexpected journey I still remember, a rainstorm forced us to take a detour.", "zh": "要说起一次我至今难忘的意外旅程，那场暴雨迫使我们临时绕道而行。"},
                    {"en": "By pure serendipity, we discovered a tranquil riverside village away from commercialised streets.", "zh": "机缘巧合之下，我们发现了一座远离商业化街区的宁静临江村落。"},
                    {"en": "That unplanned detour showed me why flexible travel creates the most memorable stories.", "zh": "那次计划外的绕道让我明白，随性的旅途往往能造就最难忘的故事。"},
                ],
                "source": self_src("L6.3_d0"),
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 2 两分钟未来展望续航钩跟读（1 分 35 秒笔记用完时，用未来重游愿望句自然续航至两分钟）：",
                "shortSentences": [
                    {"en": "Working alongside such a patient mentor made that summer genuinely memorable.", "zh": "与这样一位耐心的导师并肩合作，让那个夏天变得格外难忘。"},
                    {"en": "If I get another chance next summer, I would love to bring my parents back there.", "zh": "如果明年夏天还有机会，我非常想带父母再回到那里。"},
                    {"en": "I know they would enjoy the quiet river breeze just as much as I did.", "zh": "我知道他们一定会和我一样喜欢那里的静谧江风。"},
                ],
                "source": self_src("L6.3_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "当时雨下得很大，所以我们拐离高速公路，找到一家宁静的茶馆并分享了热茶。",
                "grammarHint": "十字四格第 ② 格过去式动词串联实战（rained / turned / found / shared）：叙述过去故事须全程锁定一般过去时，排除现在时干扰项 turn off 与 find。",
                "chunks": ["it rained heavily,", "so we turned off the highway,", "found a tranquil tea house,", "and shared warm tea"],
                "distractorChunks": ["so we turn off the highway,", "find a tranquil tea house,"],
                "fullSentence": "It rained heavily, so we turned off the highway, found a tranquil tea house, and shared warm tea.",
                "source": self_src("L6.3_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "要描述一个难忘的地方，那次意外绕道带我们避开了过度商业化的街区。",
                "grammarHint": "四大母题故事卡「开头换壳扣题」句型：不定式扣题壳（to describe a memorable place,）+ 过去时叙事谓语 led（排除原形 lead）+ 过去分词形容词 commercialised（排除动词原形 commercialise）。",
                "chunks": ["to describe a memorable place,", "taking that unexpected detour", "led us away from", "overly commercialised streets"],
                "distractorChunks": ["lead us away from", "overly commercialise streets"],
                "fullSentence": "To describe a memorable place, taking that unexpected detour led us away from overly commercialised streets.",
                "source": self_src("L6.3_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "如果明年夏天还有机会，我非常想带我的导师回到那座宁静的临江村落。",
                "grammarHint": "Part 2 两分钟未来展望续航结构：if 条件从句遵循主将从现（用一般现在时 get，排除 will get）+ 主句 would love to + 动词原形（排除 would love bringing）+ 地点状语。",
                "chunks": ["if I get another chance next summer,", "I would love to bring", "my mentor back", "to that tranquil riverside village"],
                "distractorChunks": ["if I will get another chance next summer,", "I would love bringing"],
                "fullSentence": "If I get another chance next summer, I would love to bring my mentor back to that tranquil riverside village.",
                "source": self_src("L6.3_d4"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "a lucky and unexpected pleasant discovery during travel", "paraphrase": "a moment of pure serendipity", "zh": "纯粹的意外惊喜时刻", "ruleType": "近义替换"},
                    {"stem": "a calm, peaceful, and quiet riverside place without crowds", "paraphrase": "a tranquil riverside country village", "zh": "宁静的临江乡村村落", "ruleType": "近义替换"},
                    {"stem": "to speak naturally in Part 2 without memorised scripts", "paraphrase": "to improvise smoothly from keywords", "zh": "依托关键词顺畅即兴发挥", "ruleType": "释义改写"},
                    {"stem": "a knowledgeable, supportive, and patient guide offering clear advice", "paraphrase": "a patient supportive university mentor", "zh": "耐心且支持学生的大学导师", "ruleType": "近义替换"},
                ],
                "source": self_src("L6.3_d5"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "听清两处 Part 2 关键词法核心词：第一空为表示“即兴发挥”的三音节动词，第二空为表示“难忘的”四音节形容词。",
                "speakText": "Writing ten past-tense keywords on paper helps candidates improvise a memorable personal story.",
                "template": "Writing ten past-tense keywords on paper helps candidates [0] a [1] personal story.",
                "expectedWords": ["improvise", "memorable"],
                "source": self_src("L6.3_d6", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "冰川形成机制、地貌侵蚀与古气候蓝冰档案（Glacier Formation, Erosion & Climate Archives）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Glacier' (revid 10989793, CC BY-SA 4.0)",
                "source": SRC_SW_GLACIER,
                "keyVocab": [
                    {"word": "glacier", "zh": "冰川"},
                    {"word": "gravity", "zh": "重力"},
                    {"word": "continental", "zh": "大陆的"},
                    {"word": "icebergs", "zh": "冰山"},
                    {"word": "bedrock", "zh": "基岩"},
                    {"word": "basins", "zh": "盆地，宽谷"},
                    {"word": "dissolved", "zh": "溶解的"},
                    {"word": "shade", "zh": "色度，色调"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "A glacier is a huge, slow-moving mass of dense ice and packed snow that builds up across land rather than freezing on open water. Large ice sheets form only in cold regions that receive heavy winter snowfall and stay cool enough through summer so that a layer of snow survives every year. As fresh winter layers pile up season after season, the growing weight presses down steadily on the buried snow underneath. That persistent downward pressure pushes out trapped pockets of air and gradually turns soft snow into hard solid ice. Building a mature ice field is never a quick event; depending on local temperature and snowfall, the process frequently takes decades or even centuries. Once the ice mass becomes thick and heavy enough, gravity pulls the entire frozen body slowly down the slope.",
                    },
                    {
                        "label": "B",
                        "text": "Despite appearing completely solid to the human eye, a moving ice mass behaves much like an extremely thick river flowing down a valley floor. Many ice streams advance at an average speed of roughly fifty metres per year, although steep hills or liquid water underneath the base can speed up local movement. As ice glides away from the upper slopes, fresh winter snowfall continually refills the upper snow zone near the peaks, allowing a healthy ice sheet to maintain its overall balance. Globally, frozen ice fields play a vital role in the global water supply because they form the largest reserves of fresh water on Earth, whereas the oceans hold the planet's largest reserves of salty water. Hundreds of millions of people living in lower valleys depend on steady seasonal ice melt to feed rivers used for drinking water, farming, and electric power.",
                    },
                    {
                        "label": "C",
                        "text": "Earth scientists classify frozen ice fields into two main types based on their size and surrounding landscape: continental ice sheets and mountain glaciers. Continental sheets spread across vast stretches of flat or gently rolling land and date back largely to ancient ice ages. Today, huge continental ice sheets still cover most of Greenland and Antarctica. Where their outer edges slide down into coastal seas, massive blocks break along deep cracks and float away into open water as icebergs. By contrast, mountain glaciers form inside high rocky valleys and cover much smaller areas than continental sheets. Mountain ice streams slide slowly through steep valleys until they reach warmer lower ground where summer temperatures melt the ice completely into running streams.",
                    },
                    {
                        "label": "D",
                        "text": "Because moving ice is both extremely heavy and packed with sharp pieces of rock torn from valley walls, shifting ice sheets act as powerful forces that wear away land. As a mountain glacier moves down a slope over thousands of years, frozen stones trapped inside its base scrape against solid bedrock like giant sheets of rough paper. Over time, this steady grinding widens narrow river valleys into broad U-shaped basins and smooths steep mountain ridges. When the ice later pulls back during warmer periods, it leaves behind clear lakes, smooth marked rock surfaces, and long hills of mixed stones and sand. In this way, slow rivers of ice shaped many famous mountain landscapes across Europe, North America, and Asia long before human towns ever appeared in those valleys.",
                    },
                    {
                        "label": "E",
                        "text": "Beyond changing continents, deep ice fields serve as priceless frozen records for climate scientists. Because each annual snow layer was pressed down and sealed long ago, deep ice cores protect ancient snow grains alongside tiny air bubbles trapped directly from prehistoric skies. By drilling long round samples from deep ice sheets and testing the trapped gases in laboratories, researchers can study past air temperatures and carbon levels stretching back hundreds of thousands of years. In recent decades, however, field surveys and satellite pictures have shown that ice fields across the world are melting noticeably faster than historical records show. Most climate researchers link this rapid global loss directly to rising average temperatures driven by modern climate change.",
                    },
                    {
                        "label": "F",
                        "text": "Visitors standing beside a deep crack or a freshly broken iceberg are often struck by the bright blue colour shining from within the ice. This vivid shade is not caused by dissolved minerals or tiny water plants, but by the simple physics of how pure water absorbs sunlight. Sunlight contains a full range of colours carrying different energy levels. Red and yellow light carries lower energy and is absorbed rapidly as it enters thick, dense ice with very few air bubbles. Blue light carries higher energy and travels much deeper without being absorbed, allowing it to reflect back towards the viewer's eye. Therefore, thin snowy ice looks white because tiny bubbles reflect every colour evenly, whereas the thicker and denser an ice field becomes, the deeper its blue colour appears.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.3_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "C",
                        "options": [
                            "Geological carving and reshaping of mountain valleys",
                            "Why dense glacial ice displays a bright blue shade",
                            "Flow rates and glaciers as major freshwater reserves",
                            "Prehistoric climate clues and recent faster melting",
                            "How snow build-up and pressure form moving ice",
                            "Continental ice sheets compared with mountain glaciers",
                        ],
                        "correctIndex": 5,
                        "explanation": "C 段对比大陆冰盖（覆盖格陵兰与南极、崩解成冰山）与高山冰川（沿高山谷地流向低海拔融化）两大类别。",
                    },
                    {
                        "qId": "L6.3_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Geological carving and reshaping of mountain valleys",
                            "Why dense glacial ice displays a bright blue shade",
                            "Flow rates and glaciers as major freshwater reserves",
                            "Prehistoric climate clues and recent faster melting",
                            "How snow build-up and pressure form moving ice",
                            "Continental ice sheets compared with mountain glaciers",
                        ],
                        "correctIndex": 3,
                        "explanation": "E 段说明深层冰芯如何封存远古空气样本帮助研究古气候，并指出近期全球冰川正在加速融化。",
                    },
                    {
                        "qId": "L6.3_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "Geological carving and reshaping of mountain valleys",
                            "Why dense glacial ice displays a bright blue shade",
                            "Flow rates and glaciers as major freshwater reserves",
                            "Prehistoric climate clues and recent faster melting",
                            "How snow build-up and pressure form moving ice",
                            "Continental ice sheets compared with mountain glaciers",
                        ],
                        "correctIndex": 1,
                        "explanation": "F 段从光线能量与纯水吸收角度解释致密冰川呈现鲜艳蓝色而非白色的光学原理。",
                    },
                    {
                        "qId": "L6.3_sp_q4",
                        "subKind": "tfng",
                        "statement": "Glaciers hold more of the Earth's fresh water than any other natural source.",
                        "answer": "TRUE",
                        "explanation": "B 段明确指出冰川构成地球上最大的淡水储备（they form the largest reserves of fresh water on Earth）。",
                    },
                    {
                        "qId": "L6.3_sp_q5",
                        "subKind": "tfng",
                        "statement": "Greenland's continental ice sheet is currently thicker than the ice sheet covering Antarctica.",
                        "answer": "NOT GIVEN",
                        "explanation": "C 段只提到大陆冰盖目前仍覆盖格陵兰和南极大部分地区，从未对比两地冰盖哪一个更厚。",
                    },
                    {
                        "qId": "L6.3_sp_q6",
                        "subKind": "tfng",
                        "statement": "Satellite pictures of melting glaciers are more expensive to produce than on-site field surveys.",
                        "answer": "NOT GIVEN",
                        "explanation": "E 段仅并列提到实地调查和卫星图像都显示全球冰川正在加速融化，全文从未比较卫星图像与实地调查的成本高低，故判 NOT GIVEN。",
                    },
                    {
                        "qId": "L6.3_sp_q7",
                        "subKind": "tfng",
                        "statement": "The bright blue colour of dense glacial ice is produced primarily by tiny minerals trapped in the ice.",
                        "answer": "FALSE",
                        "explanation": "F 段第二句明确否定这一说法（not caused by dissolved minerals or tiny water plants），指出其源于纯水对不同能量光线的物理吸收。",
                    },
                    {
                        "qId": "L6.3_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Once stacked layers of ice grow heavy enough, [0] causes the massive glacier to move downhill.",
                        "acceptedAnswers": ["gravity"],
                        "explanation": "定位 A 段末句“Once the ice mass becomes thick and heavy enough, gravity pulls the entire frozen body slowly down the slope”，填原词 gravity。",
                    },
                    {
                        "qId": "L6.3_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Large sections that break off coastal continental glaciers and drift into the sea are called [0].",
                        "acceptedAnswers": ["icebergs"],
                        "explanation": "定位 C 段第四句“massive blocks break along deep cracks and float away into open water as icebergs”，填原词 icebergs。",
                    },
                    {
                        "qId": "L6.3_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Rock fragments frozen inside a glacier's base grind across [0] to widen narrow valleys.",
                        "acceptedAnswers": ["bedrock"],
                        "explanation": "定位 D 段第二句“frozen stones trapped inside its base scrape against solid bedrock like giant sheets of rough paper”，填原词 bedrock。",
                    },
                    {
                        "qId": "L6.3_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph B, how does a healthy ice sheet stay balanced as ice flows downhill?",
                        "options": [
                            "Moving stones scrape bedrock into wide U-shaped basins.",
                            "Coastal ice breaks along deep cracks to form icebergs.",
                            "Fresh winter snow continually refills the upper zone.",
                            "Deep ice cores seal tiny air bubbles from ancient skies.",
                        ],
                        "correctIndex": 2,
                        "explanation": "B 段第三句明确指出当冰层滑离高坡时，新的冬季降雪不断补充上部的积雪区（fresh winter snowfall continually refills the upper snow zone）。",
                    },
                    {
                        "qId": "L6.3_sp_q12",
                        "subKind": "mcq",
                        "prompt": "What stops most mountain glaciers from advancing forever down a valley in Paragraph C?",
                        "options": [
                            "Heavy pressure forces trapped air out of buried snow.",
                            "Seasonal ice melt feeds valley rivers used for farming.",
                            "Red and yellow sunlight is absorbed swiftly by dense ice.",
                            "Warmer summer air on lower ground melts the ice away.",
                        ],
                        "correctIndex": 3,
                        "explanation": "C 段末句说明高山冰川沿山谷下滑，直到进入夏季气温足以将冰完全融化的低海拔温暖地带。",
                    },
                    {
                        "qId": "L6.3_sp_q13",
                        "subKind": "mcq",
                        "prompt": "Why does thin snowy ice look white rather than blue according to Paragraph F?",
                        "options": [
                            "Tiny air bubbles inside thin snow reflect every colour.",
                            "High-energy blue light travels far deeper through ice.",
                            "Steep mountain slopes speed up the flow of valley ice.",
                            "Satellite pictures show ice fields melting much faster.",
                        ],
                        "correctIndex": 0,
                        "explanation": "F 段末句指出薄而疏松的雪冰呈现白色，是因为其中的微小气泡均匀反射所有颜色的光线。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 2 串题", "60秒白板关键词法", "课堂游戏化语言学习"],
        "source": self_src("L6.3"),
    },
    # =========================================================================
    # L6.4: Part 3 抽象追问升维：社会群体视角、代际对比与即兴缓冲
    # =========================================================================
    {
        "lessonId": "L6.4",
        "stageId": "stage_6",
        "order": 56,
        "skillTag": "speaking",
        "title": "Part 3 六大抽象追问升维：跳出个人故事，用社会群体、代际差异与缓冲救场拿 7.0+",
        "subtitle": "消除 Part 2 流利、Part 3 卡壳被判背稿的断层！把主语升维成社会群体，遇冷门怪题先用地道缓冲句买 3 秒思考时间",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "speaking",
        "star3Homework": "在口语模考室完成 1 轮完整的 14 分钟 Part 1 + Part 2 + Part 3 三段连续抗压模考录音并自检语调起伏",
        "slides": [
            {
                "slideId": "L6.4_s1",
                "badge": "Part 3 禁令 1/3",
                "headline": "Part 3 语域升维：跳出个人经历，把主语换成宏观社会群体",
                "explanation": "Part 1 与 Part 2 聊“我自己的故事”，而 Part 3 考查围绕社会现象的双向思辨。\n如果考官问社会趋势原因，你仍只讲“我和室友上周去玩”，就无法体现抽象讨论能力。\n立刻将主语升维为 **`young urban commuters` / `working parents` / `older residents`**，并用 **`This phenomenon largely stems from...`** 引出清晰社会成因。",
                "visualExample": {
                    "sentence": "This social phenomenon largely stems from rising disposable income and heavy work pressure among young urban commuters.",
                    "highlights": [
                        {"text": "This social phenomenon", "role": "subject", "label": "宏观抽象主语"},
                        {"text": "stems from", "role": "verb", "label": "成因动词短语"},
                        {"text": "rising disposable income and heavy work pressure", "role": "object", "label": "并列介词宾语"},
                        {"text": "among young urban commuters", "role": "modifier", "label": "社会群体范围状语"},
                    ],
                    "zhTranslation": "这一社会现象很大程度上源于年轻城市通勤族不断增长的可支配收入与沉重的工作压力。",
                },
                "quickCheck": {
                    "question": "在板书 Part 3 语域升维示范句中，负责取代个人经历、在句首充当宏观抽象主语的是哪一个表达？",
                    "options": [
                        "this social phenomenon",
                        "rising disposable income",
                        "young urban commuters",
                    ],
                    "correctIndex": 0,
                    "why": "板书例句以宏观抽象名词短语 This social phenomenon 作主语，再用 stems from 引出年轻城市通勤族的收入与压力成因。",
                },
            },
            {
                "slideId": "L6.4_s2",
                "badge": "代际对比法 2/3",
                "headline": "Part 3 万能 45 秒展开器：用「代际分群对比法」轻松打开层次",
                "explanation": "被问到“人们更喜欢纸质书还是电子书”“人们为何偏好不同旅行方式”等宽泛问题时，不要只给单一结论。\n立刻切出 **`There is a clear generational divide:`**，对比 **年轻群体（追求效率、新鲜感或便捷检索）** 与 **年长群体（珍视传统社区氛围、纸质质感或慢节奏体验）**，瞬间撑起立体思辨深度。",
                "visualExample": {
                    "sentence": "There is a clear generational divide because younger travellers seek novelty while older residents feel nostalgic for historic streets.",
                    "highlights": [
                        {"text": "a clear generational divide", "role": "signal", "label": "代际对比总起核心"},
                        {"text": "younger travellers", "role": "subject", "label": "群体主语 1"},
                        {"text": "seek", "role": "verb", "label": "谓语动词 1"},
                        {"text": "novelty", "role": "object", "label": "宾语 1"},
                        {"text": "older residents", "role": "subject", "label": "群体主语 2"},
                    ],
                    "zhTranslation": "存在明显的代际差异，因为年轻旅行者追求新奇体验，而年长居民对历史老街心怀怀旧之情。",
                },
                "quickCheck": {
                    "question": "根据板书例句展示的代际分群视角，例句明确指出“年轻旅行者”在出行时更倾向于追求什么？",
                    "options": [
                        "seeking novelty during their travels",
                        "feeling nostalgic for historic streets",
                        "preserving traditional local heritage",
                    ],
                    "correctIndex": 0,
                    "why": "板书例句将年轻旅行者追求新奇体验（younger travellers seek novelty）与年长居民对历史老街怀旧（older residents feel nostalgic for historic streets）形成清晰代际对比。",
                },
            },
            {
                "slideId": "L6.4_s3",
                "badge": "冷门救场 3/3",
                "headline": "遇到抽象冷门未来题：先用地道缓冲句买 3 秒时间，再做让步辩证",
                "explanation": "考官问到“实体博物馆或纸质书未来会不会彻底过时”这类突发难题时，沉默冷场最伤流利度。\n先自然抛出缓冲短语 **`Off the top of my head,`**（凭第一直觉来说）赢得三秒构思时间，随后用 **`..., yet ...`** 做平衡让步：先肯定数字互动预览的便利，再指出真实可触的实体文物难以被完全取代。",
                "visualExample": {
                    "sentence": "Off the top of my head, virtual tours offer interactive previews, yet tangible objects are unlikely to become obsolete.",
                    "highlights": [
                        {"text": "Off the top of my head,", "role": "signal", "label": "3秒即兴思考缓冲"},
                        {"text": "virtual tours", "role": "subject", "label": "主语 1"},
                        {"text": "offer", "role": "verb", "label": "谓语动词 1"},
                        {"text": "interactive previews", "role": "object", "label": "直接宾语 1"},
                        {"text": "yet", "role": "signal", "label": "转折连词"},
                    ],
                    "zhTranslation": "凭我第一直觉来说，虚拟导览能提供互动式预览，但真实可触的实体物品不太可能过时。",
                },
                "quickCheck": {
                    "question": "在板书冷门预测示范句中，用来在开口瞬间赢得三秒思考缓冲的地道口语短语是哪一个？",
                    "options": [
                        "From a wider standpoint,",
                        "Speaking from experience,",
                        "Off the top of my head,",
                    ],
                    "correctIndex": 2,
                    "why": "Off the top of my head（凭第一反应/即兴来说）是 Part 3 遇到陌生抽象题时最自然地道的即时缓冲表达。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "4 音节名词，主重音在第 2 音节 /ˈnɒm/；注意复数形式为不规则变化 phenomena",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "（社会或自然）现象",
            },
            {
                "word": "generational",
                "syllables": ["gen", "er", "a", "tion", "al"],
                "morphemeTip": "generation（一代人）+ -al（形容词后缀）➔ 代际的、两代人之间的，常搭 generational divide",
                "phonetic": "/ˌdʒenəˈreɪʃənl/",
                "pos": "adj.",
                "zh": "代际的，两代人之间的",
            },
            {
                "word": "nostalgic",
                "syllables": ["nos", "tal", "gic"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈstæl/，常搭 feel nostalgic for（对…感到怀旧）",
                "phonetic": "/nɒˈstældʒɪk/",
                "pos": "adj.",
                "zh": "怀旧的，念旧的",
            },
            {
                "word": "disposable",
                "syllables": ["dis", "pos", "a", "ble"],
                "morphemeTip": "dis-（分开）+ pos（放置/支配）+ -able ➔ 可自由支配的（disposable income）；也可指一次性的",
                "phonetic": "/dɪˈspəʊzəbl/",
                "pos": "adj.",
                "zh": "可自由支配的；一次性的",
            },
            {
                "word": "interactive",
                "syllables": ["in", "ter", "ac", "tive"],
                "morphemeTip": "inter-（相互）+ act（行动）+ -ive（形容词后缀）➔ 交互式的、互动体验强的",
                "phonetic": "/ˌɪntərˈæktɪv/",
                "pos": "adj.",
                "zh": "互动的，交互式的",
            },
            {
                "word": "tangible",
                "syllables": ["tan", "gi", "ble"],
                "morphemeTip": "tang（触碰）+ -ible（可…的）➔ 真实可触的、有形实在的，常与虚拟数字体验对比",
                "phonetic": "/ˈtændʒəbl/",
                "pos": "adj.",
                "zh": "真实可触的，有形的",
            },
            {
                "word": "obsolete",
                "syllables": ["ob", "so", "lete"],
                "morphemeTip": "3 音节形容词，主重音在首音节 /ˈɒb/（英式），指因新技术出现而过时淘汰的",
                "phonetic": "/ˈɒbsəliːt/",
                "pos": "adj.",
                "zh": "过时的，被淘汰的",
            },
        ],
        "microReading": {
            "title": "学会深度提问、批判性思维与 Part 3 抽象思辨（Asking Questions, Critical Thinking & Part 3 Reasoning）",
            "attributionNote": "改编自 VOA Learning English 公开课文章 'Learning How to Ask Questions' (Public Domain)",
            "source": SRC_VOA_QUESTIONS,
            "keyVocab": [
                {"word": "memorisation", "zh": "机械背诵"},
                {"word": "analytical", "zh": "分析性的"},
                {"word": "inquiry", "zh": "探究，主动发问"},
                {"word": "assumptions", "zh": "假设，先入之见"},
                {"word": "canteen", "zh": "学校食堂"},
                {"word": "anecdotes", "zh": "个人趣事"},
                {"word": "anticipate", "zh": "预判，预料"},
            ],
            "segments": [
                {"text": "Strong questioning habits", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "build", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "critical thinking", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across university seminars and speaking interviews.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "According to Suzanne Meyer, assistant director of the English Language Institute at the University of Tennessee, modern students need far more than passive memorisation to succeed in academic and professional settings.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In her view, critical thinking means learning to gather reliable evidence, judge its value carefully, and apply those conclusions to unfamiliar situations. Rather than waiting until advanced degree programmes to practise analytical thought, Meyer argues that learners should engage in active inquiry right from early intermediate classes. One of the most effective ways to develop this skill is encouraging students to design creative questions of their own instead of merely answering worksheets written by a teacher. When instructors control every question on the page, learners focus narrowly on finding a single expected line and rarely stretch their imagination. By contrast, crafting original questions forces learners to examine causes, test assumptions, and view an issue from several competing angles.\n\nQuestion-asking also brings clear social benefits for second-language learners entering new communities. As Meyer observes, a good opening question shapes the entire depth of a conversation: if a speaker asks only a brief factual question, the exchange stops quickly, whereas a thoughtful follow-up invites meaningful dialogue. Learners who feel confident forming clear questions participate in more real-world conversations, and that extra", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "interactive", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "interactive"},
                {"text": "exchange accelerates both linguistic fluency and deeper integration into campus or workplace life.\n\nTo make this approach practical in the classroom, Meyer recommends a clear three-step ladder that moves smoothly from concrete facts toward abstract reasoning. Imagine a class reading a short science article about how everyday food choices affect brain health. At the first stage, students compose concrete detail questions asking what specific foods appear in the passage or when researchers measured performance. At the second stage, they connect ideas across sections by asking how diet interacts with study habits or why two groups reacted differently. At the third stage, they step back into abstract evaluation, asking whether public schools should regulate canteen menus or how nutrition policies might evolve over the next twenty years. After drafting their three-level list, students check grammatical accuracy with a teacher and test those questions aloud with classmates.\n\nNotice how directly this concrete-to-abstract staircase mirrors the transition between Part 2 and Part 3 of an academic speaking test. In Part 2, candidates narrate a concrete personal experience; once Part 3 begins, however, the examiner immediately lifts the discussion to the third step of Meyer's ladder, asking about wider social patterns, economic drivers, and long-term predictions. Candidates who remain trapped in personal stories about their own relatives suddenly struggle to extend their answers beyond two short sentences. Shifting smoothly to macro social groups resolves that problem at once. For instance, when asked why quiet small towns attract growing weekend crowds, a strong speaker explains that this", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phenomenon", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "stems from rising", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disposable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "disposable"},
                {"text": "income alongside intense weekday pressure among young urban office workers. Whenever a question invites broad social comparison, dividing the public across age groups offers an immediate analytical structure. Pointing out a clear", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generational", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "generational"},
                {"text": "divide—noting that younger citizens prize digital convenience while older residents feel deeply", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nostalgic", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "nostalgic"},
                {"text": "for familiar community shops—gives any forty-five-second response clear balance and maturity. Even when an examiner introduces an unexpected future question, such as whether online galleries will replace physical museums, candidates trained in critical questioning do not freeze. Opening with a natural thinking phrase like 'off the top of my head' buys three calm seconds to frame a balanced view. Online displays broaden global access, yet standing in front of real", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tangible", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "tangible"},
                {"text": "paintings and historic tools creates an emotional connection that keeps physical venues from becoming", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "obsolete.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "obsolete"},
                {"text": "\n\nPractising concrete-to-abstract questioning with a partner every week trains candidates to anticipate Part 3 follow-ups naturally. Whenever you finish a two-minute Part 2 story, write two abstract social questions linked to your topic—one comparing age groups and one weighing future technology—and answer each aloud in forty seconds. Over time, active inquiry turns the final stage of the speaking test from an intimidating surprise into a calm, balanced exchange of thoughtful ideas. Teachers who run weekly discussion circles notice another major advantage of asking open social questions. When students stop searching for one textbook answer, they begin listening closely to different viewpoints and supporting their own claims with clear everyday examples. That habit builds genuine analytical confidence for university seminars as well as formal speaking interviews. By combining broad social subjects, fair age-group contrasts, and calm opening phrases, learners can discuss unfamiliar policies, transport habits, or digital education smoothly without ever repeating personal anecdotes. Steady practice with just three abstract questions each week soon turns higher-level discussion into a natural and rewarding skill. Students who compare how younger workers and older citizens view public transport, green parks, or digital libraries quickly discover that they never run out of clear points. Rather than hunting for rare academic expressions, expressing sensible social observations in clean, balanced sentences consistently earns strong marks in every speaking interview.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "良好的提问习惯能在大学研讨课与口语面试中培养批判性思维。田纳西大学英语学院副主任苏珊·迈耶认为，现代学生在学术与职场环境中取得成功，绝不能仅靠被动背诵。在她看来，批判性思维意味着学会收集可靠证据、审慎判断其价值并将结论应用到陌生情境中。迈耶主张学习者不应等到高阶学位课程才练习分析思考，而应从初中级班起就投身主动探究。培养这一能力最有效的方法之一，是鼓励学生自主设计有创意的问题，而不是只做老师出好的练习纸：教师控制全部问题时，学生只会紧盯单一标准答案；自主设问则促使学生审视成因、检验假设并从多元角度看待议题。\n\n善于提问还为融入新社区的第二语言学习者带来明显社交益处。迈耶发现，一个好的开场问题决定整段对话的深度：如果说话者只问简短事实问题，对话很快戛然而止；而有深度的追问则会引出有意义的交流。有信心清晰提问的学习者会参与更多真实对话，这种额外的互动交流既加速语言流利度提升，也加深对校园或职场生活的融入。\n\n为了让这一方法在课堂落地，迈耶推荐了一套从具体事实迈向抽象推理的三步阶梯。设想班级阅读一篇关于日常饮食如何影响大脑健康的短科普文：第一阶段，学生围绕具体细节提问，例如文章提到哪些食物或研究者何时测量表现；第二阶段，跨段落建立联系，询问饮食如何与学习习惯互动或两组人反应为何不同；第三阶段，退后一步进行抽象评价，探讨公立学校应否规范食堂菜单，或营养政策未来二十年可能如何演变。列出三层问题清单后，学生请老师核对语法准确性并与同学大声演练。\n\n这条由具体迈向抽象的阶梯恰好直接对应学术口语考试从 Part 2 到 Part 3 的跨越：Part 2 讲述具体个人经历，进入 Part 3 后考官立刻将讨论拉升至迈耶阶梯的第三步，追问宏观社会趋势、经济动因与长期预测。若考生仍局限于自家亲友的个人琐事，便很难把回答撑过两句；顺畅切换到宏观社会群体就能立刻化解困局。例如被问及宁静小镇为何周末游客激增时，高分考生会说明这一现象源于年轻城市上班族不断增长的可支配收入与紧绷的工作日压力；遇到宽泛社会对比时，点出代际差异——年轻市民看重数字便利，而年长居民对熟悉的社区老店深怀怀旧之情——能让四十五秒回答兼具平衡感与成熟度。即便考官抛出意外未来题（如线上画廊会否取代实体博物馆），先用 'off the top of my head' 赢得三秒缓冲，再辩证指出线上展示虽拓展全球访问，但站在真实可触的画作与历史器物面前的感情共鸣让实体场馆不致过时。\n\n每周和搭档练习由具体到抽象的提问能帮助考生自然预判 Part 3 追问：每讲完一段两分钟 Part 2 故事，就围绕该话题写下两道抽象社会问题（一题比较代际群体，一题权衡未来科技）并各用四十秒大声作答。开展每周讨论圈的老师还发现，当学生不再只找唯一标准答案，便会学会倾听多元观点并用日常例证支撑主张，为大学研讨课和正式口语面试都筑牢真正的分析自信。把宏观社会主语、公允的代际对比与从容起手短语结合起来，每周稳步练习三道抽象题，无需生搬冷僻学术词，用清晰平衡的句子表达务实社会观察，就能在每场口语面试中持续赢得高分。",
            "comprehensionCheck": {
                "question": "在苏珊·迈耶（Suzanne Meyer）的三步提问阶梯中，询问“文章提到了哪些具体食物以及研究何时测量了表现”属于哪一步？",
                "options": [
                    "第一阶的具体细节提问",
                    "第二阶的跨段关联提问",
                    "第三阶的抽象评价提问",
                ],
                "correctIndex": 0,
                "explanation": "原文明确指出第一阶（the first stage）由学生围绕文本中的具体食物名称或测量时间设计具体细节问题。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 社会群体与代际对比跟读：用 3 句短句对比年轻上班族与年长居民对老街的不同诉求：",
                "shortSentences": [
                    {"en": "There is a clear generational divide in how people enjoy historic areas.", "zh": "人们欣赏历史街区的方式存在明显的代际差异。"},
                    {"en": "Younger commuters visit small towns to escape intense weekday work pressure.", "zh": "年轻通勤族造访小镇是为了暂别紧绷的工作日压力。"},
                    {"en": "Older residents, however, often feel deeply nostalgic for traditional community life.", "zh": "然而，年长居民往往对传统社区生活怀有深厚的怀旧之情。"},
                ],
                "source": self_src("L6.4_d0"),
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 冷门未来题即兴救场跟读：『数字屏幕会让实体博物馆或纸质书彻底过时吗？』：",
                "shortSentences": [
                    {"en": "Off the top of my head, I do not think physical museums will disappear.", "zh": "凭我第一直觉来说，我认为实体博物馆不会消失。"},
                    {"en": "Virtual platforms provide convenient interactive tours for remote students.", "zh": "虚拟平台为偏远地区的学生提供了便捷的互动导览。"},
                    {"en": "Yet standing before tangible historic objects creates a feeling screens cannot replace.", "zh": "然而站在真实可触的历史文物面前所产生的感受，屏幕无法替代。"},
                ],
                "source": self_src("L6.4_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "这一社会现象很大程度上源于年轻城市通勤族不断增长的可支配收入与沉重的工作压力。",
                "grammarHint": "Part 3 宏观升维结构：单数抽象主语须配三单谓语（stems from，排除原形 stem from）+ 形容词修饰不可数名词 income（排除错误复数形容词 disposables）+ 社会群体范围短语。",
                "chunks": ["this social phenomenon", "largely stems from", "rising disposable income", "and heavy work pressure", "among young urban commuters"],
                "distractorChunks": ["stem from", "disposables income"],
                "fullSentence": "This social phenomenon largely stems from rising disposable income and heavy work pressure among young urban commuters.",
                "source": self_src("L6.4_d2"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "凭我第一直觉来说，虚拟导览能提供互动式预览，但真实可触的文物永远不会过时。",
                "grammarHint": "即兴缓冲垫（off the top of my head,）+ 前分句（virtual tours offer interactive previews,）+ yet + 后分句（tangible historic objects will never become obsolete）。",
                "chunks": ["off the top of my head,", "virtual tours offer interactive previews,", "yet tangible historic objects", "will never become obsolete"],
                "distractorChunks": ["offers interactive preview", "never becoming obsolete"],
                "fullSentence": "Off the top of my head, virtual tours offer interactive previews, yet tangible historic objects will never become obsolete.",
                "source": self_src("L6.4_d3"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "money left to spend freely after tax", "paraphrase": "disposable income", "zh": "可自由支配收入", "ruleType": "释义改写"},
                    {"stem": "a difference in attitudes between age groups", "paraphrase": "generational divide", "zh": "代际差异", "ruleType": "释义改写"},
                    {"stem": "real and able to be touched", "paraphrase": "tangible", "zh": "真实可触的", "ruleType": "近义替换"},
                    {"stem": "no longer used because newer tools exist", "paraphrase": "obsolete", "zh": "过时淘汰的", "ruleType": "近义替换"},
                ],
                "source": self_src("L6.4_d4"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "注意两处高阶词汇：第一空为四音节名词“现象”，第二空为三音节形容词“怀旧的”。",
                "speakText": "This social phenomenon explains why older residents often feel nostalgic for quiet neighbourhood shops.",
                "template": "This social [0] explains why older residents often feel [1] for quiet neighbourhood shops.",
                "expectedWords": ["phenomenon", "nostalgic"],
                "source": self_src("L6.4_d5", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "成年外语发音科学、口音认知与务实学习目标（Adult Pronunciation, Accents & Realistic Goals）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 VOA Learning English 公开课文章 'Start New Year by Setting Reasonable Learning Goals' (Public Domain)",
                "source": SRC_VOA_GOALS,
                "keyVocab": [
                    {"word": "persistence", "zh": "坚持不懈"},
                    {"word": "maturation", "zh": "（生理）发育成熟"},
                    {"word": "authority", "zh": "权威，威信"},
                    {"word": "intelligibility", "zh": "清晰可懂度"},
                    {"word": "contrasts", "zh": "（语音）对立差异"},
                    {"word": "adverts", "zh": "广告"},
                    {"word": "gradual", "zh": "循序渐进的"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "Mastering a foreign language is a lengthy journey that rewards patient persistence rather than brief bursts of enthusiasm. Education researchers consistently observe that learners who define clear, achievable goals stay motivated far longer than those who study without direction. Goals provide a practical plan, helping students choose daily listening or speaking materials and measure real progress over each semester. Yet goal-setting carries a hidden risk when targets are completely unrealistic. If an adult beginner promises to speak like a lifelong native resident within six months, the inevitable gap between expectation and reality can quickly breed disappointment and cause the learner to quit altogether. Setting steady, step-by-step targets therefore protects both daily confidence and long-term study enjoyment across every stage of learning. Teachers also remind new learners to review their monthly progress calmly rather than comparing themselves with people who started studying English in primary school.",
                    },
                    {
                        "label": "B",
                        "text": "A university linguistics professor at Seattle Pacific University points out that biological age strongly influences whether a learner can acquire an identical native accent. Children who begin studying a second language before their teenage years still possess remarkable physical and brain flexibility. During those early years, the developing brain can rapidly train tiny mouth, tongue, and jaw muscles to reproduce unfamiliar speech sounds with ease. Once physical growth into adulthood ends, however, the brain loses a significant share of that early muscle flexibility. According to the Seattle professor, retaining a clear regional accent as an adult learner is not a sign of laziness or poor talent; rather, it is a completely normal outcome of natural human maturation that affects nearly all older students.",
                    },
                    {
                        "label": "C",
                        "text": "Despite that physical limit, educators strongly warn students never to confuse having an accent with possessing weak English skills. The Seattle professor stresses that there is no meaningful link between the accuracy of a speaker's ideas and the presence of a foreign accent. Drawing from her own career as a native Russian speaker teaching graduate courses in English education in the United States, she notes that her accent has never harmed her classroom authority. On the contrary, students recognise that she has personally mastered a challenging second language, which strengthens their trust in her practical teaching advice. Clear grammar, rich vocabulary, and logical organisation carry far greater communicative weight than hiding where a speaker grew up. Across international universities and global companies, listeners judge speakers by how clearly they explain ideas, answer follow-up questions, and connect with an audience rather than by whether their accent sounds British or American.",
                    },
                    {
                        "label": "D",
                        "text": "A senior language teacher at the University of California, Irvine, reinforces this realistic view by changing how students think about pronunciation success. Rather than chasing native-like imitation, the California teacher urges adult learners to aim for clear speech. In practical daily terms, successful pronunciation means speaking clearly enough that listeners understand you smoothly without asking you to repeat yourself. Whether you are giving your name at a busy coffee counter, ordering lunch, or explaining a work report to colleagues, clear delivery keeps everyday interaction comfortable. While sounding native can be a pleasant bonus for the small minority who achieve it, she emphasises that intelligibility is the essential standard every adult learner can genuinely reach through patient practice.",
                    },
                    {
                        "label": "E",
                        "text": "When asked how busy adults can improve spoken delivery step by step, the California teacher compares pronunciation training to adopting a balanced healthy diet. Strict extreme plans that demand instant perfection almost always collapse under daily pressure, whereas sensible, focused adjustments tend to last for years. She advises learners to identify just one or two specific sound contrasts that regularly cause confusion—such as separating the opening sounds in light and right—and dedicate several weeks of careful practice to those sounds alone. Once those mouth movements feel automatic and relaxed, the student can shift attention to another problem area, such as word endings or sentence rhythm. Breaking a large skill into manageable steps turns a hard task into visible monthly gains.",
                    },
                    {
                        "label": "F",
                        "text": "Finally, pronunciation teachers urge learners to approach commercial quick fixes with healthy caution. Because every adult has spent decades moving their tongue and lips according to the habits of their native language, changing those deeply fixed mouth patterns inevitably takes sustained time and repetition. The California teacher warns students not to be fooled by online adverts claiming that a software app or five-lesson course can permanently erase an accent. No miracle programme can replace years of physical habit in a single week. Learners who accept gradual progress, choose realistic targets, and practise aloud every day build clear, confident speech that serves them reliably across university studies, workplace meetings, and international careers.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.4_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Defining pronunciation success through listener ease",
                            "Evaluating commercial claims about rapid accent change",
                            "Biological age limits on acquiring a native accent",
                            "The role of realistic targets in long-term motivation",
                            "Comparing gradual sound training with sensible habits",
                            "Why an accent does not indicate weak language skill",
                        ],
                        "correctIndex": 2,
                        "explanation": "B 段援引西雅图太平洋大学教授的观点，解释青春期前后的大脑与口腔肌肉灵活性变化如何决定了成年人保留口音的生理原因。",
                    },
                    {
                        "qId": "L6.4_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "C",
                        "options": [
                            "Defining pronunciation success through listener ease",
                            "Evaluating commercial claims about rapid accent change",
                            "Biological age limits on acquiring a native accent",
                            "The role of realistic targets in long-term motivation",
                            "Comparing gradual sound training with sensible habits",
                            "Why an accent does not indicate weak language skill",
                        ],
                        "correctIndex": 5,
                        "explanation": "C 段以俄语母语教授的执教经历为例，论证有口音与英语水平薄弱毫无关联，清晰语法、丰富词汇与严密逻辑更具交流分量。",
                    },
                    {
                        "qId": "L6.4_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "Defining pronunciation success through listener ease",
                            "Evaluating commercial claims about rapid accent change",
                            "Biological age limits on acquiring a native accent",
                            "The role of realistic targets in long-term motivation",
                            "Comparing gradual sound training with sensible habits",
                            "Why an accent does not indicate weak language skill",
                        ],
                        "correctIndex": 1,
                        "explanation": "F 段剖析商业速成去口音广告为何不切实际，并强调唯有接受循序渐进与每日朗读才能改变数十年形成的口腔习惯。",
                    },
                    {
                        "qId": "L6.4_sp_q4",
                        "subKind": "tfng",
                        "statement": "Children who begin learning English before their teenage years can adapt their mouth muscles more easily than adults.",
                        "answer": "TRUE",
                        "explanation": "B 段明确指出青春期前开始学第二语言的儿童仍具显著的身体和大脑灵活性，能轻松训练口腔肌肉发出陌生音素。",
                    },
                    {
                        "qId": "L6.4_sp_q5",
                        "subKind": "tfng",
                        "statement": "The Seattle linguistics professor believes that her Russian accent has weakened her authority when teaching graduate students.",
                        "answer": "FALSE",
                        "explanation": "C 段明确说明她的口音从未损害课堂权威，相反学生因看到她成功掌握第二语言而更加信任她的实用教学建议。",
                    },
                    {
                        "qId": "L6.4_sp_q6",
                        "subKind": "tfng",
                        "statement": "University students in California spend more weekly hours on pronunciation than on academic writing.",
                        "answer": "NOT GIVEN",
                        "explanation": "全文仅提及加州大学欧文分校的英语教师，从未比较加州大学生每周花在发音与学术写作上的学时。",
                    },
                    {
                        "qId": "L6.4_sp_q7",
                        "subKind": "tfng",
                        "statement": "Changing speech habits in adulthood requires time because native mouth movements have been practised for decades.",
                        "answer": "TRUE",
                        "explanation": "F 段第二句明确指出由于成年人数十年来按母语习惯活动舌唇，改变根深蒂固的肌肉动作模式必然需要持续时间与重复。",
                    },
                    {
                        "qId": "L6.4_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "According to the Seattle professor, retaining a regional accent in adulthood is a normal outcome of human [0].",
                        "acceptedAnswers": ["maturation"],
                        "explanation": "定位 B 段末句“it is a completely normal outcome of natural human maturation”，填原词 maturation。",
                    },
                    {
                        "qId": "L6.4_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "The California teacher emphasises that [0] is the essential pronunciation standard every adult can reach.",
                        "acceptedAnswers": ["intelligibility"],
                        "explanation": "定位 D 段末句“she emphasises that intelligibility is the essential standard every adult learner can genuinely reach”，填原词 intelligibility。",
                    },
                    {
                        "qId": "L6.4_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "The California teacher compares gradual pronunciation training to adopting a balanced healthy [0].",
                        "acceptedAnswers": ["diet"],
                        "explanation": "定位 E 段首句“compares pronunciation training to adopting a balanced healthy diet”，填原词 diet。",
                    },
                    {
                        "qId": "L6.4_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph D, what does the California teacher say about achieving a native-like accent?",
                        "options": [
                            "It depends on preserving flexible tongue muscles before the teenage years.",
                            "It can be a pleasant bonus for the small minority who happen to achieve it.",
                            "It carries far less communicative weight than clear grammar and rich vocabulary.",
                            "It requires breaking pronunciation practice into manageable monthly sound goals.",
                        ],
                        "correctIndex": 1,
                        "explanation": "D 段末句指出听起来像母语者对少数做到的人而言只是锦上添花（a pleasant bonus for the small minority who achieve it），而清晰可懂才是核心标准；其余三项分别为 B、C、E 段内容。",
                    },
                    {
                        "qId": "L6.4_sp_q12",
                        "subKind": "mcq",
                        "prompt": "In Paragraph E, why does the California teacher warn against strict extreme pronunciation plans?",
                        "options": [
                            "Focusing on one or two tricky sounds first takes several weeks of repetition.",
                            "Adult speakers keep a clear regional accent after physical maturation ends.",
                            "Plans demanding instant perfection usually collapse under daily pressure.",
                            "Ordinary listeners care more about clear logical ideas than regional origins.",
                        ],
                        "correctIndex": 2,
                        "explanation": "E 段第二句指出苛求立刻完美的极端计划在日常压力下几乎总会半途而废（almost always collapse under daily pressure），因此应采取循序渐进的微调；其余三项分别为 E 段正向建议、B 段与 C 段内容。",
                    },
                    {
                        "qId": "L6.4_sp_q13",
                        "subKind": "mcq",
                        "prompt": "Why does Paragraph F warn learners against five-lesson accent-removal adverts?",
                        "options": [
                            "Unrealistic six-month aims often breed early burnout.",
                            "Adult brains lose part of their early muscle flexibility.",
                            "Listeners judge speakers by clear ideas and grammar.",
                            "Decades of fixed mouth habits cannot shift in a week.",
                        ],
                        "correctIndex": 3,
                        "explanation": "F 段指出成年人的口腔肌肉习惯经过几十年形成，没有任何“奇迹课程”能在一周五节课内彻底改变。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 3 代际对比", "社会群体宏观视角", "批判性思维提问法"],
        "source": self_src("L6.4"),
    },
    # =========================================================================
    # L6.5: 考前冲刺（一）听力 1.2x 压测、黄金 30 秒抢读与听力全真 Part 1 & Part 2
    # =========================================================================
    {
        "lessonId": "L6.5",
        "stageId": "stage_6",
        "order": 57,
        "skillTag": "listening",
        "title": "考前冲刺（一）听力 1.2x 盲打压测、黄金 30 秒抢读与剑桥四步精听复盘 SOP",
        "subtitle": "平时练 1.2 倍速首键反应 < 1.5 秒，上考场听原速就像慢动作！死守机考最后 2 分钟拼写、单复数与字数红线排查",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "listening",
        "star3Homework": "在听力语料盲打舱开启 1.2x 倍速压测完成 50 个双写易错必拼词零错闯关，确保首键反应时间低于 1.5 秒",
        "slides": [
            {
                "slideId": "L6.5_s1",
                "badge": "降维压测 1/3",
                "headline": "冲刺 1.2x 盲打压测：把双写与易错高频听力词练成指尖反射",
                "explanation": "很多考生在家 1.0x 能听懂，上考场却在拼写长词时手忙脚乱漏听下一题。\n冲刺期用 **1.2x 倍速听写** 高频校园、住宿与会议词汇（如 `accommodation`、`maintenance`、`itinerary`、`auditorium`），逼出无思考延迟的盲打节奏，回到考场原速就会游刃有余。",
                "visualExample": {
                    "sentence": "Campus accommodation requires advance confirmation, while routine maintenance occurs every Tuesday.",
                    "highlights": [
                        {"text": "Campus accommodation", "role": "subject", "label": "不可数主语（双c双m）"},
                        {"text": "requires", "role": "verb", "label": "单数谓语动词"},
                        {"text": "advance confirmation", "role": "object", "label": "直接宾语"},
                        {"text": "routine maintenance", "role": "subject", "label": "高频易错主语"},
                        {"text": "every Tuesday", "role": "modifier", "label": "时间状语"},
                    ],
                    "zhTranslation": "校内住宿需要提前确认，而常规维护在每周二进行。",
                },
                "quickCheck": {
                    "question": "在板书例句提及的高频听力词中，表示“常规维护保养”、且中间拼写容易把 ten 误写成 tain 的词是哪一个？",
                    "options": [
                        "reimbursement",
                        "maintenance",
                        "accommodation",
                    ],
                    "correctIndex": 1,
                    "why": "maintenance（维护、保养，不可数名词）源自 maintain，但中间拼写变为 ten 且以 -ance 结尾，极易因受动词拼写干扰而失分。",
                },
            },
            {
                "slideId": "L6.5_s2",
                "badge": "黄金30秒 2/3",
                "headline": "播音前黄金 30 秒三步锁定：字数上限 ➔ 语法槽位 ➔ 读音预演",
                "explanation": "每个 Part 播音前都有约 30 秒读题时间，千万不要从头逐字精翻题干，而是迅速完成三件事：\n1. **盯紧字数要求**（如 `ONE WORD ONLY`）；\n2. **按空前冠词与修饰词预判词性单复数**（如 `a valid ____` 锁定单数可数名词，`several ____` 锁定复数名词）；\n3. **在心里默读关键定位词的英文发音**，防止音频一闪而过认不出。",
                "visualExample": {
                    "sentence": "Completing a safety course is a mandatory prerequisite before accessing confidential archive files.",
                    "highlights": [
                        {"text": "Completing a safety course", "role": "subject", "label": "动名词短语主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "a mandatory", "role": "signal", "label": "单数名词预判信号"},
                        {"text": "before accessing confidential archive files", "role": "modifier", "label": "时间状语"},
                    ],
                    "zhTranslation": "在查阅机密档案文件前，完成一门安全课程是强制性的先决条件。",
                },
                "quickCheck": {
                    "question": "播音前读题看到空格句为 'Each delegate must show a valid ____ at the main reception desk.'，根据空前冠词与形容词 a valid，空格应优先预判哪类词？",
                    "options": [
                        "单数可数名词",
                        "复数可数名词",
                        "不可数抽象名词",
                    ],
                    "correctIndex": 0,
                    "why": "空前带有不定冠词 a 与形容词 valid，明确锁定单数可数名词（如 badge / passport），不可填复数或不可数名词。",
                },
            },
            {
                "slideId": "L6.5_s3",
                "badge": "急救与复盘 3/3",
                "headline": "机考最后 2 分钟三项排查（字数/拼写/单复数）与同义替换、改口复盘",
                "explanation": "雅思听力官方评分**不考查大小写**（全大写或全小写均同样判对，不必在大小写上浪费纠结时间），但**拼写错误、漏写复数 `-s` 以及超出字数限制会直接扣分**！\n因此机考最后 2 分钟应专查：**① 字数上限；② 拼写双写与元音；③ 主谓与冠词对应的单复数**。\n同时注意捕捉播音员**临场改口修正**与**题干同义替换对**，课后通过脱稿重听、摘录替换对与盲拼易错词完成闭环。",
                "visualExample": {
                    "sentence": "Friday's opening lecture has been moved from the main library to the central auditorium.",
                    "highlights": [
                        {"text": "Friday's opening lecture", "role": "subject", "label": "名词短语主语"},
                        {"text": "has been moved", "role": "verb", "label": "现在完成时被动谓语"},
                        {"text": "from the main library", "role": "modifier", "label": "作废旧地点干扰项"},
                        {"text": "to the central auditorium", "role": "modifier", "label": "最终变更地点"},
                    ],
                    "zhTranslation": "周五的开幕讲座已从主图书馆改至中央大礼堂举行。",
                },
                "quickCheck": {
                    "question": "根据雅思听力官方评分规则与本课最后 2 分钟排查原则，下列哪一项差异官方评分不扣分、无需在交卷前耗费时间反复修改？",
                    "options": [
                        "题干规定的字数上限",
                        "答案字母的大小写格式",
                        "名词复数与双写拼写",
                    ],
                    "correctIndex": 1,
                    "why": "雅思听力官方评分不考查英文字母大小写（全大写或全小写均判对），最后 2 分钟应全部投入核对字数上限、拼写准确性与名词单复数。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "accommodation",
                "syllables": ["ac", "com", "mo", "da", "tion"],
                "morphemeTip": "5 音节不可数名词，主重音在第 4 音节 /ˈdeɪ/；拼写牢记双 c 双 m，绝不加复数 -s",
                "phonetic": "/əˌkɒməˈdeɪʃn/",
                "pos": "n.",
                "zh": "住宿，住处（不可数）",
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "3 音节不可数名词，主重音在首音节 /ˈmeɪn/；注意中间是 ten 而非 tain，后缀为 -ance",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养",
            },
            {
                "word": "itinerary",
                "syllables": ["i", "tin", "er", "a", "ry"],
                "morphemeTip": "5 音节名词，主重音在第 2 音节 /ˈtɪn/，常用于旅游与会议听力中的行程单与日程安排",
                "phonetic": "/aɪˈtɪnərəri/",
                "pos": "n.",
                "zh": "行程单，旅行日程",
            },
            {
                "word": "confidential",
                "syllables": ["con", "fi", "den", "tial"],
                "morphemeTip": "4 音节形容词，主重音在第 3 音节 /ˈden/，与 confident 同源，指须严格保密的档案或信息",
                "phonetic": "/ˌkɒnfɪˈdenʃl/",
                "pos": "adj.",
                "zh": "机密的，保密的",
            },
            {
                "word": "prerequisite",
                "syllables": ["pre", "req", "ui", "site"],
                "morphemeTip": "pre-（预先）+ requisite（必需条件）➔ 选课、入场或申请报销前的先决条件",
                "phonetic": "/ˌpriːˈrekwɪzɪt/",
                "pos": "n.",
                "zh": "先决条件，前提要求",
            },
            {
                "word": "reimbursement",
                "syllables": ["re", "im", "burse", "ment"],
                "morphemeTip": "reimburse（报销、偿还费用）+ -ment（名词后缀）➔ 差旅或会议费用报销",
                "phonetic": "/ˌriːɪmˈbɜːsmənt/",
                "pos": "n.",
                "zh": "报销，费用偿还",
            },
            {
                "word": "auditorium",
                "syllables": ["au", "di", "to", "ri", "um"],
                "morphemeTip": "5 音节名词，主重音在第 3 音节 /ˈtɔː/，与 audio 同源（aud 表示听），指学术报告厅或大礼堂",
                "phonetic": "/ˌɔːdɪˈtɔːriəm/",
                "pos": "n.",
                "zh": "大礼堂，学术报告厅",
            },
        ],
        "microReading": {
            "title": "图书馆类型、知识保存演进与校园学术会议导览（Libraries, Knowledge Preservation & Campus Briefings）",
            "attributionNote": "改编自 Simple English Wikipedia 条目 'Library' (revid 10901378, CC BY-SA 4.0)",
            "source": SRC_SW_LIBRARY,
            "keyVocab": [
                {"word": "warehouse", "zh": "仓库"},
                {"word": "rotating", "zh": "定期轮换的"},
                {"word": "brisk", "zh": "明快紧凑的"},
                {"word": "vault", "zh": "安全档案库，密室"},
                {"word": "penalise", "zh": "扣分，惩罚"},
                {"word": "pinpoint", "zh": "精准定位"},
                {"word": "signposting", "zh": "路标提示词"},
            ],
            "segments": [
                {"text": "Modern libraries", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "provide", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "structured access", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to printed books, recordings, and verified research records.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although many newcomers casually picture a library as a quiet warehouse lined with wooden shelves, a library is fundamentally different from a commercial bookshop because its central mission is shared public access rather than retail sales.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Across communities worldwide, libraries preserve cultural memory and pass reliable knowledge from earlier generations to future readers. Alongside traditional printed volumes, modern collections routinely hold maps, historic photographs, educational software, films, music recordings, and searchable online databases.\n\nPublic libraries serve entire towns and cities without charging local residents for a basic membership card, allowing families to borrow fiction and reference books for several weeks at a time. To help visitors find titles easily, staff arrange stories in alphabetical order by the author's family name, while factual study books follow clear numbered subject codes so related topics sit side by side. In quiet rural areas far from town centres, mobile book vans carry rotating shelves directly to villages so country readers still enjoy steady educational services. Beyond local branches, universities operate large academic libraries specifically designed for students, teachers, and scientific researchers. Unlike general town branches, university libraries rarely stock light children's stories unless education staff are studying them; instead, their tall buildings can hold over one million specialist books and research reports covering fields from space science to history. A third type consists of special libraries run by private companies, museums, medical centres, or historical groups. Such centres often remain closed to the general public and focus strictly on one specific subject, such as early printed plays or company engineering records. Every branch depends on trained staff, many of whom hold a university degree in library studies, who organise new books, help readers with difficult searches, and supervise building", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintenance", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "so careful temperature controls protect old paper.\n\nHistorically, organised libraries began more than five thousand years ago in ancient Iraq, where writers stored official and literary records pressed onto clay tablets rather than paper sheets. Centuries later, the famous Library of Alexandria in Egypt grew into the greatest centre of learning in the ancient world before its destruction around thirty years before the common era. Ancient Rome later opened twenty-eight public libraries across the city. After the western empire declined, surviving handwritten books travelled east to Byzantium and spread across Islamic cities where scholars translated, copied, and preserved works of science and philosophy. In recent years, the global health crisis forced libraries everywhere to rethink which physical counters to close for a limited period and how to expand digital lending.\n\nThat same blend of organised campus services and rapid spoken notices appears constantly in academic English listening exams, especially when visiting guests attend a university conference hosted at a library centre. Consider a realistic conference briefing delivered at a brisk pace by a coordinator welcoming international guests. During check-in, delegates first need to verify their campus", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accommodation", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "accommodation"},
                {"text": "before collecting their printed three-day", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "itinerary", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "itinerary"},
                {"text": "at the north desk. Completing a short digital records workshop is an essential", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prerequisite", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "prerequisite"},
                {"text": "for scholars wishing to inspect rare", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "confidential", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "confidential"},
                {"text": "files held inside the secure vault. Guests travelling from partner universities are also reminded to keep every original train and hotel receipt if they plan to apply for official travel", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reimbursement", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "reimbursement"},
                {"text": "after the closing session. Moreover, speakers frequently revise details mid-sentence during live announcements. If an announcer first mentions that Friday's opening talk was planned for the old reading hall, pay close attention to any repair update. When the speaker adds that heating repairs moved the event to the main", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "auditorium,", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "auditorium"},
                {"text": "attentive listeners immediately drop the cancelled room and write the single target noun required by the word limit.\n\nDuring the final two minutes of a computer-based listening test, checking spelling accuracy, singular-versus-plural agreement, and exact word limits protects valuable marks across all four parts. Official listening marking does not penalise differences in capital letters, so candidates should spend their final check checking for missing plural endings and tricky double consonants instead. Pairing thirty seconds of focused slot prediction before each recording with steady spelling practice at a slightly faster speed prepares candidates to capture every campus announcement cleanly under real test conditions. Whenever a student misses an answer during timed training, replaying that exact sentence without reading the script helps pinpoint weak sounds immediately. Listing the speaker's exact wording beside the question phrasing and spelling each missed noun aloud builds fast auditory memory. Over several weeks of careful four-step review, realistic campus tours, library notices, and student discussions become clear, familiar, and much easier to answer accurately on exam day. Practising with full four-part recordings in a quiet room also teaches learners how to stay calm when one answer slips past. Instead of freezing on a missed blank and losing the next three questions, strong candidates move their eyes straight to the following line and catch the next signposting word cleanly. That calm discipline turns listening from a stressful guessing contest into a steady, reliable strength across every section of the test.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "现代图书馆为公众提供接触纸质图书、音像资料与可靠研究档案的系统渠道。虽然许多新手常随口把图书馆想象成摆满木质书架的安静仓库，但图书馆与商业书店有着本质区别，因为其核心使命是公共知识共享而非零售。在世界各地的社区中，图书馆保存着文化记忆并将可靠知识代代相传；除传统印刷书籍外，现代馆藏还常规收录地图、历史照片、教育软件、电影、音乐录音和可检索在线数据库。\n\n公共图书馆面向整个城镇免费提供基础借阅卡，允许家庭一次借阅数周小说与工具书。为方便读者查找，馆员按作者姓氏字母顺序排列虚构故事书，而纪实学科类学习图书则遵循清晰的学科主题数字编号，使相关主题并置一处；在远离市中心的偏远乡村，流动图书车把定期轮换的书架直接送进村落。除地方分馆外，高校运营着面向师生与科研人员的大型学术图书馆，除非教育研究者正在分析儿童读物，否则很少收藏轻阅读童书，反而常坐拥逾百万册专业典籍与研究报告。第三类是由私企、博物馆、医疗中心或历史协会运营的专业图书馆，往往不对公众开放且专精单一领域。每座分馆都离不开受过图书馆学专业训练的馆员，他们整理新书、协助复杂检索并监管建筑维护，以借由精细温控保护旧纸张。\n\n从历史演进看，有组织的图书馆始于五千多年前的古伊拉克地区，当时书吏将官方和文学记录刻压在黏土泥板而非纸张上。数百年后，埃及著名的亚历山大图书馆成长为古代世界最大的学术中心，直至公元前约三十年遭毁；古罗马随后在城内开设了二十八座公共图书馆；西帝国衰落后，存世手抄本东传拜占庭并扩散至伊斯兰城市，学者在那里翻译、抄录并保存了科学与哲学典籍。近年来，全球卫生危机促使各地图书馆重新权衡实体服务台的临时关闭方案并扩大数字借阅。\n\n这种井然有序的校园服务与快速口头通知的结合，频繁出现在学术英语听力考试中，尤其是外宾参加图书馆中心举办的高校会议时。设想一位协调员以明快语速向国际来宾作会议简报：报到时代表需先核对校内住宿，再到北侧服务台领取印刷版三日行程单；希望查阅安全档案库内珍稀机密文件的学者，必须先完成简短的数字档案培训这一强制先决条件；来自合作高校的嘉宾也需妥善保留所有原始火车票和酒店收据，以便闭幕后申请差旅报销。此外，播音员常在实时通知中临场改口：若先提到周五开幕报告原定在旧阅览室举行，务必留意随后的维修更新，一旦对方补充供暖维修已将活动移至主大礼堂，专注的听者应立刻舍弃作废房间，按字数要求填下唯一目标名词。\n\n在机考听力的最后两分钟里，核查拼写准确性、单复数一致与严格字数上限能守住四个部分的宝贵分数。官方听力评分不对字母大小写差异扣分，因此考生应把最后排查用来检查漏写的复数词尾和易错双写辅音。在每段录音前做好三十秒槽位预判，并配合略快语速的日常拼写训练，能帮考生在真实考场上利落捕捉各类校园通知。平时限时训练中一旦漏听答案，脱稿重放原句能立刻锁定薄弱语音；将说话人原词与题干措辞并列对照，并大声拼读每个错词，能迅速建立听觉记忆。经过数周扎实的四步精听复盘，逼真的校园导览、图书馆通知与学生讨论都会变得清晰熟悉；在安静环境里完整演练四段录音还能教会考生在漏掉一空时保持冷静——不因一题卡壳丢掉后续三题，而是立刻将视线移至下一行并稳稳抓住下一个路标词，把听力从紧张的猜测变成全卷最稳定的强项。",
            "comprehensionCheck": {
                "question": "根据文章对古代图书馆演进史的记载，古罗马后来在城内一共开设了多少座公共图书馆？",
                "options": [
                    "十二座分馆",
                    "二十座分馆",
                    "二十八座分馆",
                ],
                "correctIndex": 2,
                "explanation": "原文第三段明确记载古罗马后来在城内开设了二十八座公共图书馆（Ancient Rome later opened twenty-eight public libraries across the city）。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "gap_completion",
                "title": "全真听力模考 Part 1（校园住宿登记与会议报到表单 · 1 词原词填空）",
                "variant": "note",
                "source": "listening",
                "contentSource": self_src("L6.5_d0", audio=True),
                "audioScript": [
                    {"speaker": "A", "text": "Good morning, University Conference Desk. How can I help you today?"},
                    {"speaker": "B", "text": "Hello, I am calling to confirm my registration for next week's Education Forum. My name is David Green."},
                    {"speaker": "A", "text": "Let me check your file, David. Yes, your seminar booking is confirmed, and we have reserved your campus accommodation in North Hall from Tuesday to Friday."},
                    {"speaker": "B", "text": "Wonderful. Do I need to pay the full room fee right now by card?"},
                    {"speaker": "A", "text": "No, we only ask for a refundable deposit of forty pounds when you collect your key at reception."},
                    {"speaker": "B", "text": "Got it. Will we receive full details of our campus visits and guided city tours by email before travelling?"},
                    {"speaker": "A", "text": "We have prepared a printed travel itinerary covering every campus visit and excursion, and it will be inside your welcome pack at the main desk."},
                    {"speaker": "B", "text": "Great, and my university will cover my train fare if I show proof of payment."},
                    {"speaker": "A", "text": "No problem at all. Make sure you keep your original rail receipt because our finance office requires it for every claim."},
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": "Education Forum Delegate Notes\n• Campus [0] booked in North Hall (Tuesday to Friday)\n• Pay a £40 refundable [1] upon collecting the room key\n• Collect a printed travel [2] inside the welcome pack\n• Keep the original train [3] to claim travel expenses",
                "answers": [
                    ["accommodation"],
                    ["deposit"],
                    ["itinerary"],
                    ["receipt"],
                ],
                "explanation": "Part 1 四处原词答案全部对应音频核心单数/不可数名词：accommodation（校内住宿）、deposit（押金）、itinerary（旅行行程单，对应 a printed travel itinerary）与 receipt（收据票据），均严格满足 ONE WORD ONLY。",
            },
            {
                "kind": "mcq_single",
                "title": "全真听力模考 Part 2（校园图书馆与报告厅开放导览 · 3 题单选）",
                "audioScript": [
                    {"speaker": "A", "text": "Welcome everyone to Central University Library. Before we tour the upper floors, I want to clarify three practical updates for visiting speakers."},
                    {"speaker": "B", "text": "Excuse me, is Friday morning's keynote talk still scheduled in the Old Reading Room on level one?"},
                    {"speaker": "A", "text": "Good question. We originally booked the Old Reading Room, and we also considered the West Pavilion, but routine heating maintenance forced us to move Friday's keynote into the main auditorium near the east gate."},
                    {"speaker": "B", "text": "Thank you. What about visiting researchers who want to inspect the rare nineteenth-century map collection?"},
                    {"speaker": "A", "text": "Entry is free for conference delegates, so you do not need to pay an entrance fee. Our ten-minute handling workshop is only for new student volunteers; visiting researchers instead need to submit a signed letter from a department head as a mandatory prerequisite before staff unlock the archive room."},
                    {"speaker": "B", "text": "That sounds sensible. Finally, which service has the library decided to extend during the summer break?"},
                    {"speaker": "A", "text": "We used to run extra evening shuttle buses to the station, though summer demand dropped sharply after eight. This summer, we are extending late-night opening hours for the library cafe while keeping shuttle buses on their standard timetable and pausing weekend printing workshops until autumn."},
                ],
                "questions": [
                    {
                        "prompt": "Where will Friday morning's keynote lecture take place?",
                        "options": [
                            "In the Old Reading Room on the first floor.",
                            "In the main auditorium near the east gate.",
                            "In the West Pavilion behind the library.",
                        ],
                        "correctIndex": 1,
                        "explanation": "播音员明确说明原定的 Old Reading Room 与备选 West Pavilion 均未采用，因供暖维修已改至东门附近的主报告厅（main auditorium）。",
                    },
                    {
                        "prompt": "What must visiting researchers do before viewing the rare map collection?",
                        "options": [
                            "Pay a ten-pound entrance fee at the archive desk.",
                            "Attend a ten-minute handling workshop with staff.",
                            "Submit a signed letter from a department head.",
                        ],
                        "correctIndex": 2,
                        "explanation": "音频明确说明会议代表免收入场费，十分钟文献拿取培训仅面向新生志愿者，而到访学者须提交院系负责人签字信（submit a signed letter from a department head）作为进入档案室的先决条件。",
                    },
                    {
                        "prompt": "Which campus service is being extended over the summer break?",
                        "options": [
                            "Late-night opening hours for the library cafe.",
                            "Weekend printing workshops for guest delegates.",
                            "Evening shuttle buses running to the station.",
                        ],
                        "correctIndex": 0,
                        "explanation": "音频明确指出晚间车站班车维持常规时刻表、周末打印课暂停至秋季，今年夏季延长开放的是图书馆咖啡馆的夜间营业时间（extending late-night opening hours for the library cafe）。",
                    },
                ],
                "source": self_src("L6.5_d1", audio=True),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "四步精听复盘与最后两分钟拼写排查：先脱稿听清第一空三音节不可数名词“维护保养”与第二空五音节名词“大礼堂”，并核对准确拼写。",
                "speakText": "Because of routine heating maintenance, Friday's keynote lecture has been moved to the central auditorium.",
                "template": "Because of routine heating [0], Friday's keynote lecture has been moved to the central [1].",
                "expectedWords": ["maintenance", "auditorium"],
                "source": self_src("L6.5_d2", audio=True),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有不定冠词 a 与形容词 mandatory，填入表示“先决条件”的四音节单数可数名词。",
                "contextBefore": "Passing the safety quiz is a mandatory",
                "contextAfter": "for all first-year chemistry students.",
                "answers": ["prerequisite"],
                "speakText": "Please remember that passing the safety quiz is a mandatory prerequisite for all first-year chemistry students.",
                "source": self_src("L6.5_d3", audio=True),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "最后 2 分钟单复数与易错拼写排查：空前有复数物主代词 their，须听清词尾复数 -s 并注意含不发音字母 p 的“收据”原词（限填 1 词）。",
                "contextBefore": "Visiting delegates must hand in their original travel",
                "contextAfter": "before claiming conference expenses.",
                "answers": ["receipts"],
                "speakText": "Before leaving the forum, please remember that visiting delegates must hand in their original travel receipts before claiming conference expenses.",
                "source": self_src("L6.5_d3b", audio=True),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "a required official condition before starting an activity", "paraphrase": "a mandatory prerequisite", "zh": "强制先决条件", "ruleType": "释义改写"},
                    {"stem": "a printed day-by-day plan for campus visits", "paraphrase": "a printed travel itinerary", "zh": "印刷版旅行行程单", "ruleType": "近义替换"},
                    {"stem": "private archive documents restricted to approved staff", "paraphrase": "confidential archive files", "zh": "机密档案文件", "ruleType": "近义替换"},
                    {"stem": "repaying approved train and hotel travel costs", "paraphrase": "official travel reimbursement", "zh": "官方差旅费用报销", "ruleType": "释义改写"},
                ],
                "source": self_src("L6.5_d4"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "保留你的原始酒店收据依然是差旅报销的严格先决条件。",
                "grammarHint": "动名词短语主语视为单数，须配单数谓语 remains（排除复数 remain）+ 单数可数表语须带不定冠词 a（排除复数 strict prerequisites）+ 介词短语。",
                "chunks": ["keeping your original hotel receipt", "remains", "a strict prerequisite", "for travel reimbursement"],
                "distractorChunks": ["remain", "strict prerequisites"],
                "fullSentence": "Keeping your original hotel receipt remains a strict prerequisite for travel reimbursement.",
                "source": self_src("L6.5_d5"),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "声音韵律、语调起伏与影子跟读训练科学（Vocal Rhythm, Intonation & Speech Shadowing）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 VOA Learning English 公开课文章 'Improve Your Pronunciation By Shadowing Others' (Public Domain)",
                "source": SRC_VOA_SHADOW,
                "keyVocab": [
                    {"word": "melodic", "zh": "抑扬顿挫的，有韵律感的"},
                    {"word": "monotone", "zh": "平调的，单调的"},
                    {"word": "imitation", "zh": "模仿"},
                    {"word": "shadowing", "zh": "影子跟读法"},
                    {"word": "auditory", "zh": "听觉的"},
                    {"word": "rhythmic", "zh": "有节奏的"},
                    {"word": "prepositions", "zh": "介词"},
                    {"word": "transcripts", "zh": "文字稿，听力原文"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "When second-language learners try to improve their spoken English, most begin by drilling individual consonant and vowel sounds in isolation. Yet communication specialists point out that clear pronunciation involves far more than producing single sounds accurately. A senior English teacher at the University of California, Irvine, explains that native speakers convey much of their intended meaning through higher-level vocal patterns. These crucial features include where a speaker chooses to pause, which key words receive extra vocal force, and how the pitch of the voice rises and falls across a sentence. Because listeners rely automatically on these melodic signals to follow a conversation, a learner who pronounces every individual consonant correctly can still sound difficult to understand if their overall rhythm feels flat or misplaced. Learning to hear these musical clues is therefore an essential step for advanced students.",
                    },
                    {
                        "label": "B",
                        "text": "Traditional language classrooms often address spoken delivery through a simple technique known as listen and repeat, where students hear a short recorded line and then echo it aloud. According to the California teacher, however, routine listen-and-repeat exercises frequently produce disappointing results. The difficulty lies not in a lack of effort, but in how human hearing processes unfamiliar speech. As incoming English sounds enter the brain, the listener's mind automatically filters them through the familiar sound system of their native tongue. Consequently, when learners repeat a line passively, they rarely hear every subtle rise in pitch or brief pause that the original speaker produced. Instead, they quietly substitute the stress habits of their first language without noticing what disappeared from the original recording.",
                    },
                    {
                        "label": "C",
                        "text": "To move beyond that automatic native-language filter, learners need to train their ears to notice three specific musical elements in natural speech. The first element is pausing and breathing: fluent speakers group related words into meaningful chunks separated by crisp breaths rather than pausing randomly between words. The second element is sentence emphasis, whereby speakers give extra length, volume, and clarity to words carrying crucial meaning. The third element is intonation, defined as the smooth upward and downward movement of vocal pitch across a phrase. English speakers typically employ a comparatively wide pitch range when speaking naturally. When learners restrict their voice to a narrow monotone band or apply unfamiliar pitch patterns, native listeners must work considerably harder to decode the speaker's attitude and main point during a busy conversation.",
                    },
                    {
                        "label": "D",
                        "text": "As a practical alternative to passive repetition, the California teacher recommends an active imitation method called shadowing. Rather than starting with a full twenty-minute lecture, a student selects a short audio or video clip lasting between thirty seconds and two minutes on a subject they enjoy. During the first stage, the learner does not speak at all; instead, they listen to the recording two or three times to grasp the message fully. On the next listen, they mark on a written script where the speaker pauses, which syllables stand out strongly, and where pitch rises or falls. Only after listening several additional times—allowing those genuine speech patterns to settle deeply into auditory memory—does the learner begin speaking along with the clip, trying to match the speaker's exact timing and expression.",
                    },
                    {
                        "label": "E",
                        "text": "Linguistic studies of written and spoken English sentences reveal predictable placement patterns that learners can spot easily during shadowing preparation. Drawing on established academic grammar research, teachers note that English sentences consistently build rhythmic weight towards the end of a clause. While routine grammar words such as articles and prepositions stay quick and lightly stressed, key content words placed near the final boundary typically receive strong emphasis followed by a clear falling tone. This end-focus pattern serves a clear communicative purpose: English speakers normally place already known background information early in a sentence and reserve the final position for fresh information that the listener most needs to notice. Recognising this natural stress rule helps students predict where speakers will slow down and place vocal energy.",
                    },
                    {
                        "label": "F",
                        "text": "Because free educational broadcasts and public talks routinely include both clear audio recordings and matching printed scripts, almost any motivated learner can adopt shadowing outside a formal classroom. Printing out a short passage, underlining stressed syllables while listening, and speaking alongside the recording for ten minutes a day turns passive listening into active vocal training. University educators working in Japan have also expanded the technique by pairing shadowing with brief spoken summaries, asking students to imitate a short clip first and then retell the main points in their own words. Over regular sessions, attentive shadowing sharpens listening comprehension and spoken fluency together, bridging the gap between textbook rules and authentic human speech for learners of every background.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.5_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Three melodic features that shape clear English speech",
                            "Why English places strong emphasis near clause endings",
                            "Why isolated sound drills miss key spoken signals",
                            "Combining self-study transcripts with spoken summaries",
                            "How the native-language filter weakens passive repetition",
                            "Step-by-step preparation for active shadowing practice",
                        ],
                        "correctIndex": 4,
                        "explanation": "B 段解释为何传统听后复述收效甚微：大脑会自动透过母语语音系统过滤输入声音，导致学习者漏听重音与停顿。",
                    },
                    {
                        "qId": "L6.5_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Three melodic features that shape clear English speech",
                            "Why English places strong emphasis near clause endings",
                            "Why isolated sound drills miss key spoken signals",
                            "Combining self-study transcripts with spoken summaries",
                            "How the native-language filter weakens passive repetition",
                            "Step-by-step preparation for active shadowing practice",
                        ],
                        "correctIndex": 5,
                        "explanation": "D 段分步骤介绍影子跟读法的实操准备：先选 30 秒至 2 分钟短片段静听理解、再在文稿标注停顿与语调，最后再开口同步跟读。",
                    },
                    {
                        "qId": "L6.5_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Three melodic features that shape clear English speech",
                            "Why English places strong emphasis near clause endings",
                            "Why isolated sound drills miss key spoken signals",
                            "Combining self-study transcripts with spoken summaries",
                            "How the native-language filter weakens passive repetition",
                            "Step-by-step preparation for active shadowing practice",
                        ],
                        "correctIndex": 1,
                        "explanation": "E 段从英语信息结构出发，说明为何已知背景常放句首而新信息与强重音通常落在分句末尾（end-focus pattern）。",
                    },
                    {
                        "qId": "L6.5_sp_q4",
                        "subKind": "tfng",
                        "statement": "Pronouncing every consonant and vowel accurately guarantees that native listeners will easily understand a speaker.",
                        "answer": "FALSE",
                        "explanation": "A 段倒数第二句明确否定这一说法：即便每个单音都发准，若整体节奏平直或错位，听众依然难以理解。",
                    },
                    {
                        "qId": "L6.5_sp_q5",
                        "subKind": "tfng",
                        "statement": "During the very first playback of a shadowing clip, learners are advised to speak aloud immediately.",
                        "answer": "FALSE",
                        "explanation": "D 段明确说明第一阶段学习者完全不开口（does not speak at all），需先听两三遍理解大意并标注停顿与重音。",
                    },
                    {
                        "qId": "L6.5_sp_q6",
                        "subKind": "tfng",
                        "statement": "In English sentences, fresh information is commonly placed near the end of a clause.",
                        "answer": "TRUE",
                        "explanation": "E 段倒数第二句明确指出英语说话者通常将已知背景放句首，把听众最需注意的新信息保留在分句末尾位置。",
                    },
                    {
                        "qId": "L6.5_sp_q7",
                        "subKind": "tfng",
                        "statement": "University students in Japan achieved higher speaking scores after shadowing news broadcasts than after shadowing dramatic films.",
                        "answer": "NOT GIVEN",
                        "explanation": "F 段仅提及在日本高校任教的教育工作者将跟读与简短口头总结结合，全文从未比较新闻广播与戏剧电影在日本大学生口语提分上的效果差异。",
                    },
                    {
                        "qId": "L6.5_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "When repeating passively, the brain filters foreign speech through the familiar sound system of the learner's [0] tongue.",
                        "acceptedAnswers": ["native"],
                        "explanation": "定位 B 段第四句“filters them through the familiar sound system of their native tongue”，填原词 native。",
                    },
                    {
                        "qId": "L6.5_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "English speakers tend to use a wide vocal [0] range rather than speaking in a narrow monotone.",
                        "acceptedAnswers": ["pitch"],
                        "explanation": "定位 C 段倒数第二句“English speakers typically employ a comparatively wide pitch range when speaking naturally”，填原词 pitch。",
                    },
                    {
                        "qId": "L6.5_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "University educators in Japan pair active shadowing with short spoken [0] in students' own words.",
                        "acceptedAnswers": ["summaries"],
                        "explanation": "定位 F 段第三句“pairing shadowing with brief spoken summaries, asking students to imitate a short clip first and then retell the main points”，填原词 summaries。",
                    },
                    {
                        "qId": "L6.5_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph C, what happens when a learner speaks with a narrow monotone pitch range?",
                        "options": [
                            "Native listeners must work much harder to grasp the speaker's main point.",
                            "Learners quietly substitute the familiar stress habits of their first language.",
                            "Speakers normally reserve the final clause position for fresh key information.",
                            "Students mark natural breathing pauses and pitch shifts on a printed script.",
                        ],
                        "correctIndex": 0,
                        "explanation": "C 段末句明确指出当学习者把声音限制在窄平调范围时，母语听众必须付出显著更多精力去解码说话者的态度和要点；其余三项分别为 B、E、D 段内容。",
                    },
                    {
                        "qId": "L6.5_sp_q12",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph D, how should a learner begin the first stage of shadowing practice?",
                        "options": [
                            "Letting genuine pauses and pitch shifts settle deeply into auditory memory.",
                            "Choosing a short clip under two minutes and listening without speaking yet.",
                            "Underlining stressed syllables while imitating the recording for ten minutes.",
                            "Grouping related words into clear chunks separated by crisp breathing pauses.",
                        ],
                        "correctIndex": 1,
                        "explanation": "D 段第二、三句指出影子跟读第一阶段应挑选 30 秒至 2 分钟的短片段且完全不开口（does not speak at all），先静听两三遍掌握大意；其余三项分别为后续阶段及 F、C 段内容。",
                    },
                    {
                        "qId": "L6.5_sp_q13",
                        "subKind": "mcq",
                        "prompt": "How are routine grammar words such as articles and prepositions usually spoken in Paragraph E?",
                        "options": [
                            "With strong vocal emphasis followed closely by a clear falling pitch.",
                            "With extra vocal volume and length to highlight crucial sentence meaning.",
                            "At a rapid pace and with noticeably light vocal stress throughout.",
                            "With brief silent pauses placed carefully between meaningful word groups.",
                        ],
                        "correctIndex": 2,
                        "explanation": "E 段第三句说明冠词、介词等常规语法词通常读得快速且轻读（stay quick and lightly stressed），而句末关键实词才承载强重音与降调。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思听力 1.2倍速精听", "听力考前30秒读题", "四步精听复盘SOP"],
        "source": self_src("L6.5"),
    },
    # =========================================================================
    # L6.6: 考前冲刺（二）阅读 60 分钟配速纪律与全真阅读模考 Passage 1 (13q/20m)
    # =========================================================================
    {
        "lessonId": "L6.6",
        "stageId": "stage_6",
        "order": 58,
        "skillTag": "reading",
        "title": "考前冲刺（二）阅读 60 分钟三篇配速纪律（18+20+22）与“保 7 争 8”科学止损法",
        "subtitle": "机考阅读零额外誊写时间！严守「18 + 20 + 22 分钟」梯度止损线，单题死磕禁超 90 秒，用平行阅读一遍清盘",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "reading",
        "star3Homework": "在双栏学术阅读舱开启严苛倒计时连刷 2 篇高阶学术阅读，严格践行 90 秒打标止损与无比较词秒判 NG 纪律",
        "slides": [
            {
                "slideId": "L6.6_s1",
                "badge": "铁血配速 1/3",
                "headline": "机考阅读 60 分钟零誊写缓冲！严守「18 + 20 + 22 分钟」分段红线",
                "explanation": "雅思阅读共 3 篇 40 题、总限时 60 分钟且**没有任何额外填答题卡时间**。\n因为三篇文章难度递增，建议分配 **Passage 1 用 18 分钟、Passage 2 用 20 分钟、Passage 3 用 22 分钟**。\n遇到耗时超过 **90 秒** 仍无头绪的乱序配对难题，先选最可能项并点亮复查标记，绝不因一题拖垮整套卷子。",
                "visualExample": {
                    "sentence": "Arranged in chronological order, Passage 1 gap tasks reward fast scanning rather than slow translation.",
                    "highlights": [
                        {"text": "Arranged in chronological order,", "role": "modifier", "label": "过去分词短语状语"},
                        {"text": "Passage 1 gap tasks", "role": "subject", "label": "主语"},
                        {"text": "reward", "role": "verb", "label": "谓语动词"},
                        {"text": "fast scanning", "role": "object", "label": "直接宾语"},
                    ],
                    "zhTranslation": "按时间顺序排列的第一篇填空题更看重快速扫读定位，而非逐词慢译。",
                },
                "quickCheck": {
                    "question": "按照本课推荐的 18 + 20 + 22 分钟阅读配速纪律，分配给难度最高的 Passage 3 的目标时间是多少？",
                    "options": [
                        "18 分钟",
                        "20 分钟",
                        "22 分钟",
                    ],
                    "correctIndex": 2,
                    "why": "阅读三篇按难度递增分配 18 分钟（P1）、20 分钟（P2）和 22 分钟（P3），确保高难度的第三篇拥有最充足的解题窗口。",
                },
            },
            {
                "slideId": "L6.6_s2",
                "badge": "平行清盘 2/3",
                "headline": "平行阅读与让步句速判：花 45 秒打包锚点，一眼抓出主句核心实证",
                "explanation": "学术阅读高分关键在于**平行扫读 + 识别让步转折句骨架**：\n读段落前先花 45 秒扫清本篇两大题型的首题关键词，顺读一段同时解决多道题。\n遇到 `Although / While` 引导的长难句时，**先跳过逗号前的旧质疑，直接锁死主句实证（`empirical`）谓语动词**（`corroborate` 证实 / `contradict` 反驳），作者的真实立场一目了然。",
                "visualExample": {
                    "sentence": "Although early critics remained sceptical, deep ice measurements clearly corroborate rapid warming.",
                    "highlights": [
                        {"text": "Although early critics remained sceptical,", "role": "modifier", "label": "让步从句（非主观点）"},
                        {"text": "deep ice measurements", "role": "subject", "label": "主句主语"},
                        {"text": "corroborate", "role": "verb", "label": "主句核心谓语（证实）"},
                        {"text": "rapid warming", "role": "object", "label": "主句直接宾语"},
                    ],
                    "zhTranslation": "尽管早期批评者持怀疑态度，但深层冰芯测量数据清晰印证了快速变暖。",
                },
                "quickCheck": {
                    "question": "在板书让步长难句中，代表最新实证数据核心动作、表达“印证/证实”的主句谓语动词是哪一个？",
                    "options": [
                        "corroborate",
                        "contradict",
                        "question",
                    ],
                    "correctIndex": 0,
                    "why": "主句谓语动词 corroborate（印证、证实）直接交代深层冰芯测量数据的核心结论；contradict 表示反驳，question 表示质疑。",
                },
            },
            {
                "slideId": "L6.6_s3",
                "badge": "最后2分钟 3/3",
                "headline": "终场前 2 分钟 TFNG 核验：区分直接矛盾（FALSE）与信息缺失（NOT GIVEN）",
                "explanation": "终场前 2 分钟复核不确定的判断题时，紧盯核心区分界线：\n- **TRUE**：原文有清晰同义改写支撑；\n- **FALSE**：原文明确给出反义词、相反方向或否定词，直接反驳题干；\n- **NOT GIVEN**：原文提到了相关对象或模棱两可的（`ambiguous`）线索，但对题干强加的**比较关系、排名、费用或未提及原因**完全只字未提。",
                "visualExample": {
                    "sentence": "This ambiguous record neither confirms nor contradicts the historical timeline proposed by earlier scholars.",
                    "highlights": [
                        {"text": "This ambiguous record", "role": "subject", "label": "主语"},
                        {"text": "neither confirms nor contradicts", "role": "verb", "label": "并列否定谓语"},
                        {"text": "the historical timeline", "role": "object", "label": "直接宾语"},
                        {"text": "proposed by earlier scholars", "role": "modifier", "label": "后置过去分词定语"},
                    ],
                    "zhTranslation": "这份模棱两可的记录既未证实也未反驳早期学者提出的历史时间线。",
                },
                "quickCheck": {
                    "question": "当原文明确指出深层冰芯实证数据直接反驳（contradict）了旧教科书假设，而题干却声称冰芯数据支持（support）旧假设时，按照板书核验标准应判为哪一项？",
                    "options": [
                        "与原文表述一致，判 TRUE",
                        "与原文表述矛盾，判 FALSE",
                        "原文未提供依据，判 NG",
                    ],
                    "correctIndex": 1,
                    "why": "原文主句明确使用反驳（contradict），与题干中的支持（support）形成直接反义冲突，符合直接矛盾标准，应判 FALSE。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "chronological",
                "syllables": ["chron", "o", "log", "i", "cal"],
                "morphemeTip": "chron（时间）+ log（学说/记述，源自 -logy）+ -ical（形容词后缀）➔ 按时间先后顺序记述或排列的",
                "phonetic": "/ˌkrɒnəˈlɒdʒɪkl/",
                "pos": "adj.",
                "zh": "按时间先后顺序的",
            },
            {
                "word": "corroborate",
                "syllables": ["cor", "rob", "o", "rate"],
                "morphemeTip": "4 音节动词，主重音在第 2 音节 /ˈrɒb/，学术阅读高频词，指用新证据印证或证实某一假设",
                "phonetic": "/kəˈrɒbəreɪt/",
                "pos": "v.",
                "zh": "（用证据）证实，印证",
            },
            {
                "word": "contradict",
                "syllables": ["con", "tra", "dict"],
                "morphemeTip": "contra-（相反）+ dict（说）➔ 唱反调 ➔ 与…相矛盾、直接反驳",
                "phonetic": "/ˌkɒntrəˈdɪkt/",
                "pos": "v.",
                "zh": "与…矛盾，反驳",
            },
            {
                "word": "ambiguous",
                "syllables": ["am", "big", "u", "ous"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈbɪɡ/，指证据或措辞模棱两可、存在多种解读",
                "phonetic": "/æmˈbɪɡjuəs/",
                "pos": "adj.",
                "zh": "模棱两可的，含糊不清的",
            },
            {
                "word": "empirical",
                "syllables": ["em", "pir", "i", "cal"],
                "morphemeTip": "4 音节形容词，主重音在第 2 音节 /ˈpɪr/，指基于实际观测与实验数据而非纯推测的",
                "phonetic": "/ɪmˈpɪrɪkl/",
                "pos": "adj.",
                "zh": "实证的，以实验观测为据的",
            },
            {
                "word": "sceptical",
                "syllables": ["scep", "ti", "cal"],
                "morphemeTip": "3 音节英式形容词（美式为 skeptical），主重音在首音节 /ˈskep/，表示持怀疑或质疑态度的",
                "phonetic": "/ˈskeptɪkl/",
                "pos": "adj.",
                "zh": "怀疑的，持质疑态度的",
            },
            {
                "word": "glacier",
                "syllables": ["gla", "cier"],
                "morphemeTip": "名词，英式常见两音节读音 /ˈɡlæsjə(r)/（亦读三音节 /ˈɡlæsiə(r)/），主重音在首音节 /ˈɡlæs/，自然地理与古气候阅读高频词，指陆地上缓慢流动的冰川",
                "phonetic": "/ˈɡlæsjə(r)/",
                "pos": "n.",
                "zh": "冰川",
            },
        ],
        "microReading": {
            "title": "冰川形成、古气候实证与学术阅读平行清盘策略（Glacier Science, Empirical Evidence & Timed Reading）",
            "attributionNote": "改编自 Simple English Wikipedia 条目 'Glacier' (revid 10989793, CC BY-SA 4.0)",
            "source": SRC_SW_GLACIER,
            "keyVocab": [
                {"word": "prehistoric", "zh": "史前的"},
                {"word": "reserves", "zh": "储备，储量"},
                {"word": "continental", "zh": "大陆的"},
                {"word": "icebergs", "zh": "冰山"},
                {"word": "concession", "zh": "让步（从句）"},
                {"word": "endurance", "zh": "耐力，持久力"},
                {"word": "unsupported", "zh": "无依据支撑的"},
            ],
            "segments": [
                {"text": "A thick", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "glacier", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "glacier"},
                {"text": "preserves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ancient air bubbles", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in clear", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "chronological", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "chronological"},
                {"text": "layers beneath polar snow.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Understanding how natural ice sheets grow, move, and record prehistoric weather provides both a clear lesson in Earth science and an ideal training ground for sixty-minute academic reading endurance.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "A glacier begins whenever winter snowfall in a cold region fails to melt away completely during the following summer. Year after year, fresh snow adds weight on top of older buried layers. That steady downward pressure squeezes soft snow pieces into dense solid ice over decades or centuries. Once the frozen mass grows deep and heavy enough, gravity pulls it slowly along slopes like an extraordinarily slow river. Many valley glaciers move roughly fifty metres per year, while fresh snow falling near high peaks continually replaces ice lost at the lower edge. Across the entire planet, glaciers store Earth's largest reserves of fresh water, contrasting sharply with the oceans that hold salty water.\n\nEarth scientists divide glaciers into two major classes: continental ice sheets and mountain glaciers. Continental glaciers spread across huge land areas, dating largely from ancient ice ages and still covering vast regions of Greenland and Antarctica today. Where continental sheets slide down into coastal seas, huge frozen sections crack off and float away as icebergs. Mountain glaciers, which are considerably smaller, form inside high mountain valleys and flow slowly until lower, warmer areas cause the summer ice to melt away completely. Because moving ice carries sharp stones torn from valley walls, glaciers have strong cutting power, wearing down rough rock slopes and shaping mountain valleys over thousands of years.\n\nEven more valuable to modern science, deep ice layers seal away ancient snow and tiny air pockets exactly as they fell long ago. Although early twentieth-century scholars remained", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sceptical", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "sceptical"},
                {"text": "about whether shallow surface snow could reveal reliable climate history, modern deep drilling delivers hard", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "empirical", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "empirical"},
                {"text": "measurements from hundreds of metres underground. Where early surface observations once looked", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambiguous,", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "ambiguous"},
                {"text": "detailed laboratory readings of ancient trapped air bubbles now", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "corroborate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "corroborate"},
                {"text": "evidence of rapid past climate shifts and directly", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contradict", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contradict"},
                {"text": "older textbook assumptions that ancient temperatures always changed slowly and evenly. Field surveys over recent decades also demonstrate that glaciers across multiple continents are melting noticeably faster than historical measurements recorded, a trend widely linked by climate researchers to global warming. Equally striking is the famous blue glow visible inside deep glacial cracks. Water absorbs lower-energy colours such as red and yellow swiftly as sunlight enters dense ice, whereas high-energy blue light travels much deeper before reflecting back out. Because fewer air bubbles survive inside older pressed ice, the thicker a glacier becomes, the deeper its blue shade appears.\n\nNotice how reading a dense scientific passage like this mirrors real exam conditions in a sixty-minute academic reading paper. Because candidates receive zero extra time to transfer answers in computer-based testing, steady pacing of eighteen minutes on Passage 1, twenty minutes on Passage 2, and twenty-two minutes on Passage 3 prevents late-exam panic. Before reading paragraph A, spending forty-five seconds scanning the opening clues of both question groups allows a candidate to read each paragraph once and clear multiple question types together. When an academic sentence opens with a concession clause such as although or while, trained readers skip past the earlier sceptical view and focus directly on the main clause verb to capture what modern empirical evidence actually confirms or denies. Likewise, if a single matching item takes ninety seconds without a clear clue, marking it for quick review and moving forward immediately protects ten easier gap-fill and true-false marks waiting further down the screen. Finally, during the closing two minutes, checking whether every single-word gap matches the exact passage spelling and confirming that unstated regional comparisons are marked not given rather than false secures strong reading accuracy.\n\nApplying these calm, organised habits across three timed passages trains steady visual scanning and turns dense science texts into a dependable scoring routine on exam day. Students who practise timed reading in quiet morning sessions soon discover how quickly key nouns and contrast words jump off the screen. Rather than translating every long clause into their first language, they track dates, scientific names, and evidence verbs smoothly from paragraph to paragraph. By combining strict timing discipline with clear structural reading, learners finish all forty questions calmly with two precious minutes left to verify every answer before time expires. Building this reading endurance takes regular timed practice with full-length passages rather than short single paragraphs. During each weekly practice session, students can set a strict twenty-minute alarm for one passage, underline only dates, names, and contrast words, and review every wrong item once the timer stops. Checking whether an error came from a missed synonym, a careless word count, or an unsupported comparison reveals clear patterns within just three tests. Once readers recognise how academic articles organise evidence paragraph by paragraph, even unfamiliar science and history topics feel structured, manageable, and fair under real test timing.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "厚重的冰川在极地积雪之下以清晰的时间先后层次保存着远古气泡。理解自然冰盖如何生长、移动并记录史前气候，既是一堂清晰的地球科学课，也是锤炼六十分钟学术阅读耐力的理想演练场。只要寒冷地区的冬季降雪在次年夏季未能完全融化，年复一年的新雪就会叠加在旧雪层之上，持续向下的压力在数十年至数百年间将松软雪粒压实为致密坚冰。当冻结冰体足够厚重时，重力便牵引它如极缓之河沿坡下滑：许多山谷冰川每年大约移动五十米，而高处的新降雪不断补充低处融失的冰量。放眼全球，冰川储存着地球最大的淡水储量，与充满咸水的海洋形成鲜明对比。\n\n地球科学家将冰川分为大陆冰盖与高山冰川两大类。大陆冰川横跨广阔陆地，多源于远古冰期，至今仍覆盖格陵兰与南极洲的大片区域；当大陆冰盖滑入近海时，巨大冰块崩裂漂浮而去，成为冰山。体积小得多的高山冰川形成于高山谷地，缓慢流向海拔更低、气温更暖的区域直至夏季完全融化。由于移动的冰体裹挟着从谷壁剥落的锋利岩块，冰川具备强劲的侵蚀切割力，数千年来不断打磨陡峭岩坡并塑造山谷地貌。\n\n对现代科学更具价值的是，深层冰层完好封存了远古积雪与微小气囊。尽管二十世纪初的学者对浅层表雪能否揭示可靠气候史仍持怀疑态度，但现代深钻带来了数百米地下确凿的实证测量数据。原本显得模棱两可的早期表层观测，如今已被远古气泡的精细实验室读数所澄清——这些数据清晰印证了古代气候曾发生骤变，并直接反驳了古代气温总是平稳缓变的旧教科书假设。近数十年的实地调查还表明，多洲冰川的融化速度明显快于历史记录，气候研究者普遍将这一趋势与全球变暖相连。同样引人注目的是深冰裂缝中著名的幽蓝光泽：阳光射入致密冰层时，水会迅速吸收红黄等低能量色光，唯有高能量蓝光穿透更深并反射出来；老冰气泡更少，因此冰川越厚，蓝色越深邃。\n\n阅读这样一篇高密度科普文章，正贴合六十分钟学术阅读考场的真实节奏。机考阅读没有任何额外誊写答题卡时间，因此严守第一篇十八分钟、第二篇二十分钟、第三篇二十二分钟的稳健配速能杜绝终场恐慌。读 A 段前花四十五秒扫清两组题型的开篇线索，便能顺读一段同时拿下多类题目。遇到 although 或 while 引导的让步长句时，训练有素的读者会跳过旧质疑，直抓主句动词看清现代实证究竟证实还是反驳了什么；若某道配对题耗时九十秒仍无头绪，果断打标跳过就能保住后文十道更易拿分的填空与判断题；最后两分钟再复查单词填空拼写及未提及的地区比较是否标为 NG，即可稳锁准确率。\n\n将这套冷静有序的习惯贯彻到三篇限时阅读中，能练出稳健扫读能力。坚持清晨静室限时练习的学生很快会发现核心名词与转折词跃然屏上，不必逐句翻译就能顺畅追踪年份、科技术语与证据动词，最终从容答完四十题并留出宝贵两分钟复核。每周对完整长篇设二十分钟严格闹钟，只划年份、专名与转折词，并在铃响后按漏认同义词、字数疏漏或无依据比较归因复盘，往往只需三套题就能看清失分规律，让再陌生的科普与历史题材在考场时限内都变得条理清晰、游刃有余。",
            "comprehensionCheck": {
                "question": "根据文章对高山谷地冰川移动速度的介绍，许多山谷冰川每年大约沿斜坡缓慢移动多少米？",
                "options": [
                    "每年约五十米",
                    "每年约一百五十米",
                    "每年约三百米",
                ],
                "correctIndex": 0,
                "explanation": "原文第一段明确提到许多山谷冰川每年大约移动五十米（Many valley glaciers move roughly fifty metres per year），同时高处的新降雪不断补充低处融化的冰量。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "confirm with fresh evidence", "paraphrase": "corroborate", "zh": "用证据印证", "ruleType": "近义替换"},
                    {"stem": "prove the opposite of", "paraphrase": "contradict", "zh": "反驳，相矛盾", "ruleType": "近义替换"},
                    {"stem": "unclear and open to two readings", "paraphrase": "ambiguous", "zh": "模棱两可的", "ruleType": "释义改写"},
                    {"stem": "based on real observation and experiments", "paraphrase": "empirical", "zh": "实证的", "ruleType": "释义改写"},
                ],
                "source": self_src("L6.6_d0"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Continental glaciers still cover large parts of Greenland and Antarctica today, and deep ice cores drilled in both regions preserve ancient air bubbles from prehistoric atmospheres.",
                "statement": "Ice cores drilled in Antarctica provide more accurate climate data than ice cores drilled in Greenland.",
                "step1Hint": "先核对原文是否比较了南极与格陵兰两地冰芯数据的准确度高低。",
                "answer": "NOT GIVEN",
                "evidencePhrase": "deep ice cores drilled in both regions preserve ancient air bubbles",
                "explanation": "原文仅并列说明格陵兰和南极两地的深层冰芯均保存了远古气泡，从未对比哪一地区的数据更准确，故判 NOT GIVEN。",
                "source": self_src("L6.6_d1"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Although initial shallow observations looked ambiguous, modern empirical readings from deep ice cores directly contradict older textbook assumptions that ancient temperatures always shifted gradually.",
                "statement": "Modern empirical readings from deep ice cores support the older assumption that ancient temperatures always changed slowly.",
                "step1Hint": "定位让步从句之后的主句谓语动词，核对深层冰芯数据与旧假设之间的关系。",
                "answer": "FALSE",
                "evidencePhrase": "directly contradict older textbook assumptions that ancient temperatures always shifted gradually",
                "explanation": "原文主句明确使用 directly contradict（直接反驳），与题干中的 support（支持）形成直接反义冲突，故判 FALSE。",
                "source": self_src("L6.6_d2"),
            },
            {
                "kind": "svo_spotter",
                "prompt": "请仅点选 3 个单个中心词（不含冠词与修饰词），依次对应主句的【主语中心词】和【两个并列谓语动词】：",
                "tokens": [
                    "Although",
                    "early",
                    "critics",
                    "remained",
                    "sceptical,",
                    "deep",
                    "ice",
                    "records",
                    "clearly",
                    "corroborate",
                    "recent",
                    "findings",
                    "and",
                    "contradict",
                    "older",
                    "models.",
                ],
                "targetIndices": [7, 9, 13],
                "explanation": "逗号前为让步从句；主句核心主语中心词为 records（索引 7），两个并列谓语动词为 corroborate（索引 9）和 contradict（索引 13）。",
                "source": self_src("L6.6_d3"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管早期学者持怀疑态度，但近期的实证数据清晰印证了快速变暖。",
                "grammarHint": "让步从句（early scholars 为复数且叙述过去，须用 remained，排除一般现在时单数 remains）+ 主句（复数数据 data 配一般现在时谓语动词 corroborate，排除非谓语分词 corroborating）。",
                "chunks": ["although early scholars", "remained sceptical,", "recent empirical data", "clearly corroborate", "rapid warming"],
                "distractorChunks": ["remains sceptical", "clearly corroborating"],
                "fullSentence": "Although early scholars remained sceptical, recent empirical data clearly corroborate rapid warming.",
                "source": self_src("L6.6_d4"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "机考阅读没有额外的答题卡誊写时间，因此严守分段配速能防止最后题目做不完。",
                "grammarHint": "阅读 18+20+22 配速纪律结构：单数主语（computer-based reading）须配单数动词 offers（排除复数 computer-based reading offer）+ so 结果分句，单数主语（strict passage pacing）须配单数动词 prevents（排除复数 prevent）。",
                "chunks": ["computer-based reading offers", "zero extra transfer time,", "so strict passage pacing", "prevents unfinished final questions"],
                "distractorChunks": ["computer-based reading offer", "prevent unfinished final questions"],
                "fullSentence": "Computer-based reading offers zero extra transfer time, so strict passage pacing prevents unfinished final questions.",
                "source": self_src("L6.6_d4b"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "对应阅读 18+20+22 配速纪律：听清第一空五音节形容词“按时间顺序的”与第二空四音节形容词“实证的”。",
                "speakText": "Scanning chronological dates inside Passage 1 saves time for harder empirical questions in Passage 3.",
                "template": "Scanning [0] dates inside Passage 1 saves time for harder [1] questions in Passage 3.",
                "expectedWords": ["chronological", "empirical"],
                "source": self_src("L6.6_d5", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "全真阅读模考 Passage 1（单篇上限 20 分钟 · 冲刺建议 18 分钟完卷 · 13 题）：从泥板档案到现代图书馆体系（Libraries Across History）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Library' (revid 10901378, CC BY-SA 4.0)",
                "source": SRC_SW_LIBRARY,
                "keyVocab": [
                    {"word": "accessible", "zh": "易于获取的，可使用的"},
                    {"word": "biographies", "zh": "人物传记"},
                    {"word": "alphabetical", "zh": "按字母顺序的"},
                    {"word": "legal deposit", "zh": "法定缴存本"},
                    {"word": "safeguarded", "zh": "妥善保护，守护"},
                    {"word": "contactless", "zh": "无接触式的"},
                    {"word": "catalogues", "zh": "馆藏目录"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "A library is an organised collection of books, records, and learning media maintained for reading, study, and reference. Although libraries and bookshops both display long rows of printed titles, they perform completely separate social roles. A bookshop sells books for private ownership, whereas a library lends materials repeatedly to a wide community so knowledge stays affordable and accessible to everyone. Beyond traditional printed volumes, modern branches regularly store newspapers, maps, photographs, music recordings, films, learning software, and digital research databases. By guarding cultural records and sharing them openly, libraries create a lasting bridge linking historical memory, present scholarship, and future generations. Public officials, workplace researchers, schoolchildren, and retired residents alike rely on these quiet public spaces to build steady reading habits and check reliable facts every single day.",
                    },
                    {
                        "label": "B",
                        "text": "The most familiar branch to ordinary citizens is the local public library, which any local resident can join without paying a registration fee. With a free library card, local readers can take novels, biographies, or language courses home for several weeks before returning them to the desk. To ensure visitors can find any book without searching randomly across crowded aisles, librarians follow clear sorting systems. Fictional stories are normally placed on shelves in alphabetical order using the author's family name, whereas factual study books receive structured subject numbers under the Dewey system so related topics sit side by side. In quiet countryside districts located far from busy city streets, specially fitted vans known as mobile libraries deliver rotating book collections directly to remote village squares each week.",
                    },
                    {
                        "label": "C",
                        "text": "Colleges and universities operate a separate category known as academic libraries, built to serve undergraduates, professors, and specialist researchers. Because academic libraries exist primarily to support higher education and original research—covering subjects from space science to earthquake engineering—their shelves look very different from those of neighbourhood lending branches. They seldom stock general picture books or popular children's stories unless education scholars are studying them as research data. Major university libraries often hold well over one million books alongside specialist journals and rare historical papers. Some nations also name select copyright libraries, which receive one legal deposit copy of every single book published inside that country so the entire national printed heritage survives complete for future scholars.",
                    },
                    {
                        "label": "D",
                        "text": "A third group includes special libraries, which are neither general town branches nor broad university collections. Usually modest in physical size, a special library concentrates tightly on a single subject area, famous author, or private organisation. Some rare-book centres safeguard only centuries-old printed editions or complete works linked to classic writers such as William Shakespeare. Others belong directly to commercial businesses, hospitals, or government departments and remain closed to outside tourists. For instance, major entertainment parks and engineering firms maintain private internal libraries exclusively for their own designers, writers, and technical staff. Regardless of collection size, running a complex library demands specialist training: professional librarians commonly complete a graduate university degree in library science to master sorting, preservation, and information search guidance.",
                    },
                    {
                        "label": "E",
                        "text": "Early discoveries reveal that structured libraries began long before the invention of modern paper. The earliest known library was uncovered in ancient Iraq, where writers recorded laws, business accounts, and stories on baked clay tablets more than five thousand years ago. In ancient times, Egypt's celebrated Library of Alexandria grew into the largest learning centre of the Mediterranean world until it suffered destruction during Roman rule around thirty years before the common era. Soon afterwards, Rome established its own first public library under a Roman military leader, eventually expanding to twenty-eight public halls across the capital. Following the shift of government power eastward after 330 AD, scholars safeguarded precious handwritten books in Byzantium and across thriving Islamic cities, where scientists and philosophers preserved and exchanged texts with Christian religious centres.",
                    },
                    {
                        "label": "F",
                        "text": "Like every major public service, twenty-first-century libraries face continuous practical change. Rapid growth in home internet access prompted libraries to expand public computer terminals, electronic book lending, and digital reading support for citizens who lack personal devices. More recently, the global pandemic of 2020 presented a sudden operational test across every continent. Forced to protect public health while serving quiet communities, library directors faced difficult choices over which indoor reading rooms to close for a period and which contactless pickup or online services to speed up. Today, combining welcoming physical community halls with round-the-clock online catalogues enables libraries to remain vital engines of lifelong learning and public trust across towns and universities worldwide. A young student can borrow an introductory history textbook for a weekend assignment, while a retired citizen can attend a quiet afternoon reading group. In both cases, shared public libraries continue to offer equal educational opportunity to every member of society regardless of personal income.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.6_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Digital services and operational choices during recent crises",
                            "Ancient archives from clay tablets to Islamic scholarship",
                            "The core public mission separating libraries from bookshops",
                            "University research holdings and national copyright collections",
                            "Focused special collections and professional librarian training",
                            "Free community lending, shelf systems, and rural book vans",
                        ],
                        "correctIndex": 5,
                        "explanation": "B 段介绍免费社区借阅卡、虚构与学科图书分类排架规则，以及深入偏远乡村广场的流动图书车。",
                    },
                    {
                        "qId": "L6.6_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Digital services and operational choices during recent crises",
                            "Ancient archives from clay tablets to Islamic scholarship",
                            "The core public mission separating libraries from bookshops",
                            "University research holdings and national copyright collections",
                            "Focused special collections and professional librarian training",
                            "Free community lending, shelf systems, and rural book vans",
                        ],
                        "correctIndex": 4,
                        "explanation": "D 段介绍聚焦单一主题或企业内部使用的专业图书馆（special libraries），并说明专业图书馆员所需的硕士学位训练。",
                    },
                    {
                        "qId": "L6.6_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Digital services and operational choices during recent crises",
                            "Ancient archives from clay tablets to Islamic scholarship",
                            "The core public mission separating libraries from bookshops",
                            "University research holdings and national copyright collections",
                            "Focused special collections and professional librarian training",
                            "Free community lending, shelf systems, and rural book vans",
                        ],
                        "correctIndex": 1,
                        "explanation": "E 段按时间顺序追溯从古伊拉克泥板、亚历山大图书馆、古罗马公共图书馆到拜占庭与伊斯兰城市的古代典籍保存史。",
                    },
                    {
                        "qId": "L6.6_sp_q4",
                        "subKind": "tfng",
                        "statement": "Local public libraries allow local residents to obtain a borrowing card free of charge.",
                        "answer": "TRUE",
                        "explanation": "B 段前两句明确指出当地居民可以免注册费加入当地公共图书馆并领取免费借书卡（free library card）。",
                    },
                    {
                        "qId": "L6.6_sp_q5",
                        "subKind": "tfng",
                        "statement": "Fictional novels in public libraries are usually arranged on shelves according to numbered Dewey subject codes.",
                        "answer": "FALSE",
                        "explanation": "B 段明确说明虚构故事按作者姓氏字母顺序排架（alphabetical order using the author's family name），杜威编号用于非虚构类学科图书。",
                    },
                    {
                        "qId": "L6.6_sp_q6",
                        "subKind": "tfng",
                        "statement": "Some private company libraries restrict entry to their own employees rather than admitting the general public.",
                        "answer": "TRUE",
                        "explanation": "D 段指出部分专业图书馆隶属企业并向外部游客关闭，仅供内部设计师、作者与技术人员使用。",
                    },
                    {
                        "qId": "L6.6_sp_q7",
                        "subKind": "tfng",
                        "statement": "Ancient Rome's twenty-eight public libraries stored more scrolls in total than the Library of Alexandria.",
                        "answer": "NOT GIVEN",
                        "explanation": "E 段分别提及亚历山大图书馆规模最大及古罗马建有二十八座公共图书馆，但从未对比两者的总藏卷数量。",
                    },
                    {
                        "qId": "L6.6_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Certain national [0] libraries receive a copy of every single book published within that country.",
                        "acceptedAnswers": ["copyright"],
                        "explanation": "定位 C 段末句“Some nations also name select copyright libraries, which receive one legal deposit copy of every single book published inside that country”，填原词 copyright。",
                    },
                    {
                        "qId": "L6.6_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "More than five thousand years ago, writers in ancient Iraq pressed written records onto baked [0] tablets.",
                        "acceptedAnswers": ["clay"],
                        "explanation": "定位 E 段第二句“writers recorded laws, business accounts, and stories on baked clay tablets more than five thousand years ago”，填原词 clay。",
                    },
                    {
                        "qId": "L6.6_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "During the 2020 health crisis, many branches balanced temporary closures with [0] pickup services.",
                        "acceptedAnswers": ["contactless"],
                        "explanation": "定位 F 段第四句“which indoor reading rooms to close for a period and which contactless pickup or online services to speed up”，填原词 contactless。",
                    },
                    {
                        "qId": "L6.6_sp_q11",
                        "subKind": "mcq",
                        "prompt": "Why does Paragraph B mention specially fitted mobile libraries operating in countryside districts?",
                        "options": [
                            "To show how shared lending keeps reliable knowledge affordable for everyone.",
                            "To show how national legal deposits preserve every newly published volume.",
                            "To show how public computer terminals assist citizens who lack home devices.",
                            "To show how rotating book collections reach remote rural villages each week.",
                        ],
                        "correctIndex": 3,
                        "explanation": "B 段末句指出在远离城市街区的偏远乡村，改装流动图书车（mobile libraries）每周把轮换图书直接送达乡村广场；其余三项分别为 A、C、F 段内容。",
                    },
                    {
                        "qId": "L6.6_sp_q12",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph C, what is the primary purpose of national copyright libraries?",
                        "options": [
                            "Preserving one legal deposit copy of every book published in the country.",
                            "Allowing education researchers to study children's books as academic data.",
                            "Arranging factual study volumes under numbered Dewey subject categories.",
                            "Restricting rare specialist technical archives strictly to company employees.",
                        ],
                        "correctIndex": 0,
                        "explanation": "C 段末句明确说明部分国家设立版权图书馆（copyright libraries），接收本国出版的每一本书的一份法定缴存本以完整保存国家印刷遗产；其余三项分别为 C 段前文、B 段与 D 段内容。",
                    },
                    {
                        "qId": "L6.6_sp_q13",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph E, what library system developed in ancient Rome soon after the destruction of Alexandria?",
                        "options": [
                            "A system of baked clay tablets for storing early laws and trade records.",
                            "A network that eventually grew to twenty-eight public halls in the capital.",
                            "A scholarly network safeguarding handwritten books across Islamic cities.",
                            "A digital lending programme offering contactless pickup during public crises.",
                        ],
                        "correctIndex": 1,
                        "explanation": "E 段第四句指出古罗马随后建立起首座公共图书馆，并最终在首都扩展至二十八座公共阅览馆（expanding to twenty-eight public halls across the capital）；其余三项分别对应古伊拉克、拜占庭/伊斯兰城市与现代分馆。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 18+20+22配速", "平行阅读法", "TFNG FALSE与NG区分"],
        "source": self_src("L6.6"),
    },
    # =========================================================================
    # L6.7: 考前冲刺（三）机考写作 20m+40m 时间轴与全真阅读模考 Passage 2 (13q/20m)
    # =========================================================================
    {
        "lessonId": "L6.7",
        "stageId": "stage_6",
        "order": 59,
        "skillTag": "writing",
        "title": "考前冲刺（三）机考写作 20m + 40m 盲打时间轴与交卷前 3 分钟语法排雷清单",
        "subtitle": "死守右上角 40:00 强切大作文生死线！最后 3 分钟倒序专杀「主谓不一致、可数裸奔、逗号粘连与主语错位」四大硬伤",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台开启 60 分钟无暂停倒计时完成 Task 1 + Task 2 全真连写，预留最后 3 分钟执行五大语法排雷",
        "slides": [
            {
                "slideId": "L6.7_s1",
                "badge": "20+40生死线 1/3",
                "headline": "写作总分大作文占三分之二！倒计时 40:00 必须坚决切换至 Task 2",
                "explanation": "雅思写作总分按 `(Task 1 × 1 + Task 2 × 2) ÷ 3` 折算，大作文权重是小作文的两倍。\n因此考场严格执行 **20 分钟 Task 1 + 40 分钟 Task 2** 配速：一旦小作文已写满 150 词且四段完整，右上角倒计时到 `40:00` 必须立刻切换。\n大作文动笔前花 **5 分钟列四行简明提纲（concise outline）**，能防止中途偏题返工并省出最后 3~4 分钟排雷时间。",
                "visualExample": {
                    "sentence": "Drafting a concise four-line outline within five minutes ensures coherent progression across each main paragraph.",
                    "highlights": [
                        {"text": "Drafting a concise four-line outline", "role": "subject", "label": "动名词短语主语"},
                        {"text": "within five minutes", "role": "modifier", "label": "时间状语"},
                        {"text": "ensures", "role": "verb", "label": "单数谓语动词"},
                        {"text": "coherent progression", "role": "object", "label": "直接宾语"},
                    ],
                    "zhTranslation": "在五分钟内拟好简明的四行提纲，能确保各主体段之间的逻辑连贯推进。",
                },
                "quickCheck": {
                    "question": "在雅思写作的 60 分钟总时长里，为了给占总分三分之二的大作文留足时间，本课推荐分配给 Task 1 小作文的上限时长是多少？",
                    "options": [
                        "40 分钟",
                        "30 分钟",
                        "20 分钟",
                    ],
                    "correctIndex": 2,
                    "why": "大作文占写作总分的三分之二，因此小作文必须严控在 20 分钟内完成（倒计时到达 40:00 坚决切题），把 40 分钟完整留给大作文。",
                },
            },
            {
                "slideId": "L6.7_s2",
                "badge": "四大抓虫单 2/3",
                "headline": "交卷前最后 3 分钟「倒序逐句扫描法」，专杀四大语法扣分硬伤",
                "explanation": "写完立刻正序重读容易顺着惯性滑过错误；**从最后一句倒序往前扫描** 3 分钟，能精准抓出四大 GRA 硬伤：\n1. **逗号粘连**：两套主谓绝不能只靠逗号连接，须改为 `; consequently,` 或 `, so`；\n2. **可数单数名词裸奔**：补上冠词 `a / the` 或改为复数；\n3. **动名词主语漏单三 `-s`**；\n4. **小作文主语错位**：用 `the share of solar power` 而不是 `solar power was 48%`。",
                "visualExample": {
                    "sentence": "Rectifying comma splices and singular noun errors before submission reliably improves your grammatical accuracy.",
                    "highlights": [
                        {"text": "Rectifying comma splices and singular noun errors", "role": "subject", "label": "动名词短语主语"},
                        {"text": "before submission", "role": "modifier", "label": "时间状语"},
                        {"text": "improves", "role": "verb", "label": "单数谓语动词"},
                        {"text": "your grammatical accuracy", "role": "object", "label": "直接宾语"},
                    ],
                    "zhTranslation": "在提交前纠正逗号粘连和单数名词错误，能可靠提升你的语法准确度。",
                },
                "quickCheck": {
                    "question": "倒序排雷发现句子写了 'Drafting four-line outlines help candidates avoid off-topic essays.'，这属于本课四大抓虫清单中的哪一类语法硬伤？",
                    "options": [
                        "动名词主语单复数错误",
                        "独立分句之间的逗号粘连",
                        "可数单数名词漏加冠词",
                    ],
                    "correctIndex": 0,
                    "why": "动名词短语 Drafting four-line outlines 作主语视为单数概念，谓语动词须用第三人称单数 helps，不可误用复数 help。",
                },
            },
            {
                "slideId": "L6.7_s3",
                "badge": "机考与预测时态 3/3",
                "headline": "榨干机考编辑优势 & 锁死 Task 1 预测从句「主将从现」铁律",
                "explanation": "机考写作自带**实时字数统计、自由空行分段与无痕增删过渡词**三大优势，写完提纲记得删去草稿行。\n在 Task 1 未来预测图表中，主句使用客观预测结构 **`is projected / forecast to + 动词原形`**，而在 `before / when / once / until` 引导的未来时间状语从句中必须遵循**主将从现**（如 `before demand stabilises in 2035`，不用 `will stabilise`）。",
                "visualExample": {
                    "sentence": "Clean power is projected to narrow the wide disparity between solar and coal before demand stabilises in 2035.",
                    "highlights": [
                        {"text": "Clean power", "role": "subject", "label": "主句主语"},
                        {"text": "is projected to narrow", "role": "verb", "label": "将来预测谓语"},
                        {"text": "the wide disparity between solar and coal", "role": "object", "label": "直接宾语"},
                        {"text": "before demand stabilises in 2035", "role": "modifier", "label": "时间状语从句（主将从现）"},
                    ],
                    "zhTranslation": "清洁能源预计将在 2035 年需求趋于稳定前缩小太阳能与煤炭之间的巨大差距。",
                },
                "quickCheck": {
                    "question": "撰写 Task 1 预测图句子 'Solar output is forecast to overtake coal before overall demand ____ in 2035.' 时，按照板书预测时间从句“主将从现”语法规则，空格应填入哪一项？",
                    "options": [
                        "has stabilised",
                        "will stabilise",
                        "stabilises",
                    ],
                    "correctIndex": 2,
                    "why": "主句使用将来预测结构 is forecast to overtake，而在 before 引导的未来时间状语从句中须遵循“主将从现”铁律，使用一般现在时 stabilises 表将来，不可误用 will stabilise。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "concise",
                "syllables": ["con", "cise"],
                "morphemeTip": "2 音节形容词，主重音在第 2 音节 /ˈsaɪs/，意为简明扼要、无冗余废话的",
                "phonetic": "/kənˈsaɪs/",
                "pos": "adj.",
                "zh": "简明扼要的，精炼的",
            },
            {
                "word": "coherent",
                "syllables": ["co", "her", "ent"],
                "morphemeTip": "3 音节形容词，主重音在第 2 音节 /ˈhɪə/，首音节读 /kəʊ/，指文章或论证条理清晰、逻辑连贯",
                "phonetic": "/kəʊˈhɪərənt/",
                "pos": "adj.",
                "zh": "条理清晰的，逻辑连贯的",
            },
            {
                "word": "eliminate",
                "syllables": ["e", "lim", "i", "nate"],
                "morphemeTip": "4 音节动词，主重音在第 2 音节 /ˈlɪm/，常用于写作与科技语境表示彻底消除弊端或错误",
                "phonetic": "/ɪˈlɪmɪneɪt/",
                "pos": "v.",
                "zh": "消除，剔除，根除",
            },
            {
                "word": "rectify",
                "syllables": ["rec", "ti", "fy"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈrek/，与词根 rect（正确、笔直）同源，意为纠正错误或缺陷",
                "phonetic": "/ˈrektɪfaɪ/",
                "pos": "v.",
                "zh": "纠正，矫正（错误或弊端）",
            },
            {
                "word": "disparity",
                "syllables": ["dis", "par", "i", "ty"],
                "morphemeTip": "dis-（不同）+ par（平等）+ -ity（名词后缀）➔ 两者之间的显著差距或落差（常搭 disparity between A and B）",
                "phonetic": "/dɪˈspærəti/",
                "pos": "n.",
                "zh": "差距，显著落差",
            },
            {
                "word": "surpass",
                "syllables": ["sur", "pass"],
                "morphemeTip": "sur-（超过）+ pass（通过）➔ 超过、超越（小作文数据超越高频动词）",
                "phonetic": "/səˈpɑːs/",
                "pos": "v.",
                "zh": "超越，超过",
            },
            {
                "word": "stabilise",
                "syllables": ["sta", "bi", "lise"],
                "morphemeTip": "3 音节英式动词（美式为 stabilize），主重音在首音节 /ˈsteɪ/，表示数据或需求趋于稳定",
                "phonetic": "/ˈsteɪbəlaɪz/",
                "pos": "v.",
                "zh": "趋于稳定，使稳固",
            },
        ],
        "microReading": {
            "title": "循环回收逻辑、能源差距数据与机考写作 60 分钟排雷体系（Recycling Systems, Forecast Data & Timed Writing）",
            "attributionNote": "改编自 Simple English Wikipedia 条目 'Recycling' (revid 10350072, CC BY-SA 4.0)",
            "source": SRC_SW_RECYCLING,
            "keyVocab": [
                {"word": "intact", "zh": "完好无损的"},
                {"word": "scarce", "zh": "稀缺的，紧缺的"},
                {"word": "landfill", "zh": "垃圾填埋场"},
                {"word": "uniform", "zh": "均匀一致的"},
                {"word": "weatherproof", "zh": "耐候的，防风雨的"},
                {"word": "progression", "zh": "递进推进，行文脉络"},
                {"word": "semicolons", "zh": "分号"},
            ],
            "segments": [
                {"text": "Structured city recycling", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recovers", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "valuable used materials", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while cutting waste sent to urban landfill sites.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Environmental policy topics such as urban waste recovery and clean electricity generation appear constantly in academic writing exams, making clear subject knowledge doubly rewarding.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In practical waste management, recycling means collecting used glass, paper, aluminium, steel, and household plastics and turning them into fresh commercial goods. Natural kitchen waste and fallen garden leaves follow a similar biological path called natural plant breakdown, which transforms plant scraps into rich soil for gardens. Policy writers always separate recycling carefully from simple reuse: giving away a sound winter coat or refilling a sturdy bottle keeps the existing item intact, whereas recycling melts or breaks scrap down inside a factory before making something new.\n\nEconomic reports highlight two clear gains from urban recovery programmes. First, keeping recoverable waste away from landfill sites and waste-burning plants saves scarce public land. Second, producing containers from recycled stock typically requires far less raw metal and less electricity than extracting fresh minerals or oil, cutting national carbon gases over time. Public campaigns express this priority ladder in three memorable words: reduce, reuse, and recycle. Because an average urban citizen produces roughly two kilograms of rubbish daily—around seven percent of which consists of recyclable plastic—efficient sorting centres have become vital public services. Years ago, workers sorted bottles manually by reading stamped symbols on the base, whereas modern camera scanners classify heavy milk jugs, soft shopping bags, rigid buckets, and clear water bottles automatically along fast moving belts. After sorting, heavy cutting machines chop rigid bottles into fine powder while specialist blades slice thin flexible sheets. Both streams then enter hot water mixed with soap to remove oil, dirt, and paper labels before heated air dries the clean material thoroughly. Finally, factories either sell the dried powder directly or melt and colour it into uniform small plastic balls used to shape strong pipes, garden pots, picnic tables, and weatherproof park benches.\n\nNotice how turning detailed practical processes like recycling or energy forecasts into Band 7.5 essays demands steady sixty-minute time management rather than sudden inspiration. Because Task 2 carries twice the scoring weight of Task 1, careful candidates guard the forty-minute limit without exception. Once a Task 1 report reaches one hundred and sixty words with a clear overview and two data paragraphs, switching immediately to Task 2 protects the majority of the writing score. Before typing the opening sentence of an academic essay, spending five quiet minutes drafting a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concise", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "concise"},
                {"text": "four-line outline locks down each paragraph's main claim and supporting reason. That small early investment prevents mid-essay confusion, ensures", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coherent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "coherent"},
                {"text": "progression from introduction to conclusion, and preserves three to four calm minutes at the end for systematic checking. On computer-based exams, candidates should use the editor's clear advantages wisely: leave a blank line between paragraphs for clean layout, watch the live word counter instead of counting manually, and delete every outline note before submitting.\n\nWhen reporting historical and projected charts in Task 1—such as a widening or narrowing", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disparity", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "disparity"},
                {"text": "between coal and renewable energy—precise verb control makes a major difference. Past figures require past-tense reporting, whereas future years rely on objective forecast verbs showing that wind and solar output is expected to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surpass", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "surpass"},
                {"text": "coal before overall power demand begins to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stabilise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "stabilise"},
                {"text": "in 2035. Crucially, inside future time clauses introduced by before, when, or until, standard English requires the present simple rather than will. Finally, during the closing three minutes, reading backwards sentence by sentence from the final full stop helps writers", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rectify", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "rectify"},
                {"text": "overlooked errors before the clock runs out. Reverse checking breaks automatic reading speed so the eye immediately catches missing articles before singular nouns, wrong verb endings after action-word subjects, and mismatched chart subjects. Most importantly, replacing weak commas between independent clauses with semicolons or proper linking words helps candidates", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eliminate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "comma errors that frequently hold strong ideas down at Band 6.0.\n\nCombining concrete knowledge from environmental science with steady five-minute outlining, exact forecast grammar, and calm reverse checking turns the sixty-minute writing section into a structured, reliable high-band routine. Learners who practise full sixty-minute writing tests once each week soon build comfortable typing speed and sharp grammatical awareness. Knowing exactly when to move from the chart report to the main essay removes panic and leaves quiet space to verify every subject, verb, and linking phrase with complete confidence. Strong exam writers also keep their vocabulary clear and natural rather than forcing rare long words into awkward places. Choosing accurate verbs for chart trends, stating a clear position in the opening paragraph of an essay, and supporting each claim with one realistic everyday example consistently earn strong scores across all four marking areas. When a candidate practises full timed writing under quiet exam conditions once every week, planning, drafting, and final checking fit together into one smooth sixty-minute rhythm that feels steady and dependable on test day.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "规范的城市回收体系既能回收有价值的废料，又能减少送往城市填埋场的垃圾。城市垃圾回收与清洁能源发电等环保政策议题频繁出现在学术写作考试中，掌握扎实背景知识可谓一举两得。在实际废物管理中，回收指收集废旧玻璃、纸张、铝、钢和家用塑料并加工为全新商品，而厨余和落叶则通过自然植物分解转化为肥沃园土。政策作者始终将回收与简单再利用清晰区分：转赠完好冬衣或重复灌装结实水瓶让原物保持完好，而回收则是在工厂内将废料熔化或分解后再造新物。\n\n经济报告指出了城市回收项目的两大收益：其一，让可回收垃圾远离填埋场与焚烧厂，节约稀缺的公共土地；其二，用再生原料制造容器通常比开采新矿或石油消耗更少原金属与电力，长期降低国家碳排放。公益宣传用“减量、复用、回收”三词概括这一优先级阶梯。由于普通城市居民日均产生约两公斤垃圾（其中约百分之七为可回收塑料），高效分拣中心已成为关键公共服务。过去工人靠读取瓶底印章符号手工分类，如今摄像头扫描仪沿高速传送带自动区分厚奶壶、软购物袋、硬塑料桶和透明水瓶；分拣后切割机将硬瓶粉碎成细粉、专用刀片切碎软膜，两股料流进入肥皂热水彻底清洗油污纸签再经热风烘干，最终直接售出或熔融着色制成均匀塑料颗粒，压制成坚固管道、花盆、野餐桌和耐候公园长椅。\n\n把回收流程或能源预测这类扎实素材写进 7.5 分作文，靠的不是突发灵感，而是稳健的六十分钟时间管理。由于大作文权重是小作文的两倍，审慎的考生绝不越过四十分钟切换红线：小作文写满约一百六十词且结构完整便立刻切入大作文。动笔前花五分钟拟好简明四行提纲，锁定各段主论点与理由，不仅避免中途偏题，还能保障首尾连贯推进，并在结尾省出三到四分钟系统检查。机考时应善用段间空行、实时字数统计，并在交卷前删净提纲草稿。\n\n撰写小作文历史与预测图表（如煤炭与可再生能源差距的扩缩）时，精准动词控制尤为关键：历史数据用过去时，未来年份用客观预测动词表明风光发电预计在 2035 年总需求趋于稳定前超越煤炭；在 before、when、until 引导的未来时间从句中须遵循主将从现。最后三分钟从最后一个句号倒序逐句回查，能打破惯性阅读，及时纠正单数名词漏冠词、动名词主语错谓语、图表主语错位，并用分号或连词彻底消除拉低分数的逗号粘连。\n\n每周在安静环境下完成一次六十分钟全真写作，能让打字速度与语法敏锐度同步提升。明确切题节点能消除慌乱，留足冷静核对主语、动词与衔接词的窗口；优秀考生同样注重选词自然准确而非生搬冷僻词，精准描绘数据趋势、开篇亮明立场并用贴近生活的例子论证，便能把构思、成文与排雷融合成考场上从容可靠的六十分钟稳态节奏。",
            "comprehensionCheck": {
                "question": "根据文章提供的城市垃圾统计数据，普通城市居民每天大约产生两公斤垃圾，其中可回收塑料约占总量的多少？",
                "options": [
                    "约百分之一",
                    "约百分之三",
                    "约百分之七",
                ],
                "correctIndex": 2,
                "explanation": "原文明确给出数据：普通城市居民平均每天产生约两公斤垃圾，其中约百分之七属于可回收塑料（around seven percent of which consists of recyclable plastic）。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "城市房价急剧上涨；因此，年轻毕业生面临沉重的经济压力。",
                "grammarHint": "消除逗号粘连结构：复数主语 prices 须配 have risen（排除单数 has 与逗号粘连）+ ; consequently, + 复数主语 graduates 须配 face（排除单数 faces）。",
                "chunks": ["urban housing prices", "have risen sharply;", "consequently,", "young graduates face", "heavy financial pressure"],
                "distractorChunks": ["has risen sharply,", "young graduates faces"],
                "fullSentence": "Urban housing prices have risen sharply; consequently, young graduates face heavy financial pressure.",
                "source": self_src("L6.7_d0"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在交卷前纠正逗号粘连和单数名词错误，能显著提升你的语法准确度。",
                "grammarHint": "动名词短语主语视为单数，须配第三人称单数谓语 improves（排除复数 improve）；形容词性物主代词 your 后接名词短语 grammatical accuracy（排除形容词 accurate）。",
                "chunks": ["rectifying comma splices and", "singular noun errors before submission", "significantly improves", "your grammatical accuracy"],
                "distractorChunks": ["significantly improve", "grammatical accurate"],
                "fullSentence": "Rectifying comma splices and singular noun errors before submission significantly improves your grammatical accuracy.",
                "source": self_src("L6.7_d1"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "清洁能源缩小了与煤炭之间的差距，并预计在 2035 年需求趋于稳定前实现超越。",
                "grammarHint": "历史+预测复合句：过去时 narrowed + 并列被动预测谓语 is projected to surpass（排除主动进行 is projecting）+ 主将从现时间从句 before demand stabilises in 2035（排除将来时 will stabilise）。",
                "chunks": ["clean power narrowed", "the disparity with coal", "and is projected to surpass it", "before demand stabilises in 2035"],
                "distractorChunks": ["is projecting to surpass it", "before demand will stabilise in 2035"],
                "fullSentence": "Clean power narrowed the disparity with coal and is projected to surpass it before demand stabilises in 2035.",
                "source": self_src("L6.7_d2"),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "brief and free of extra words", "paraphrase": "concise", "zh": "简明扼要的", "ruleType": "近义替换"},
                    {"stem": "logically connected and clear", "paraphrase": "coherent", "zh": "逻辑连贯的", "ruleType": "近义替换"},
                    {"stem": "correct a flaw or mistake", "paraphrase": "rectify", "zh": "纠正，矫正", "ruleType": "近义替换"},
                    {"stem": "remove completely", "paraphrase": "eliminate", "zh": "彻底消除", "ruleType": "近义替换"},
                ],
                "source": self_src("L6.7_d3"),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "听清三处写作排雷高频词：两处形容词分别表“简明的”与“连贯的”，第三空为动词“纠正”。",
                "speakText": "Drafting a concise outline ensures a coherent essay and leaves three minutes to rectify spelling slips.",
                "template": "Drafting a [0] outline ensures a [1] essay and leaves three minutes to [2] spelling slips.",
                "expectedWords": ["concise", "coherent", "rectify"],
                "source": self_src("L6.7_d4", audio=True),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "全真阅读模考 Passage 2（20 分钟 · 13 题）：全球风电、光伏扩张与电网波动管理（Renewable Energy Expansion）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Renewable energy' (revid 11103921, CC BY-SA 4.0)",
                "source": SRC_SW_RENEWABLE,
                "keyVocab": [
                    {"word": "gigawatts", "zh": "吉瓦（十亿瓦，装机容量单位）"},
                    {"word": "megawatts", "zh": "兆瓦（百万瓦，发电容量单位）"},
                    {"word": "turbines", "zh": "涡轮机，风力发电机"},
                    {"word": "variable", "zh": "波动的，可变的"},
                    {"word": "fluctuating", "zh": "起伏波动的"},
                    {"word": "sugarcane", "zh": "甘蔗"},
                    {"word": "ethanol", "zh": "乙醇（生物燃料）"},
                    {"word": "self-sufficiency", "zh": "自给自足"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "Clean renewable energy comes from natural resources that renew continuously, including moving air, sunlight, flowing rivers, organic plant fuels, and deep underground heat. Unlike coal, oil, and natural gas, renewable sources release far fewer greenhouse gases and air pollutants during daily operation. Human societies have used windmills, water wheels, wood fuel, and simple solar heating for many centuries across every continent. What changed dramatically in the twenty-first century is industrial scale: generating large-scale electricity from clean resources has moved from small experiments into mainstream power engineering. From late 2004 onward, worldwide clean energy capacity grew rapidly at annual rates between ten and sixty percent across multiple technologies, with commercial solar panels posting the highest average annual growth rate near sixty percent.",
                    },
                    {
                        "label": "B",
                        "text": "Modern wind engineering represents one of the strongest pillars of this global shift toward cleaner power. By 2020, installed wind power capacity worldwide climbed to roughly 743 gigawatts, supplying approximately five percent of global electricity consumption and continuing to rise steadily. Countries in Europe led early commercial adoption, followed swiftly by major expansions across the United States and Asia. National electricity shares illustrate how substantial wind output has grown: tall turbines supply close to nineteen percent of total power generation in Denmark, about eleven percent in Spain and Portugal, and roughly nine percent in Ireland. A commercial wind farm groups dozens or hundreds of individual machines across one windy region, either at sea near the coast or on land where farmers can continue feeding farm animals and growing crops on the open fields between towers.",
                    },
                    {
                        "label": "C",
                        "text": "Solar cell technology converts sunlight directly into electric current using engineered flat panels. Following early power stations built largely across Europe, solar power grew into one of the fastest-expanding energy sectors on Earth, jumping roughly sixty percent from 2013 to reach massive global capacity by 2018. In sunny desert and dry high regions across China, India, the United Arab Emirates, Mexico, and the United States, utility builders have constructed huge solar parks generating hundreds of megawatts of clean power each. Several modern solar rows combine electricity generation directly with farming in the shade beneath the panels. Other stations employ automatic tracking mounts that slowly turn panels to follow the sun across the sky, producing noticeably more power than fixed panels with zero fuel costs during daily operation.",
                    },
                    {
                        "label": "D",
                        "text": "Alongside flat solar panels, engineers also construct large solar heat stations that use rows of mirrors to focus sunlight, boil liquid, and drive steam turbines to generate power. Notable commercial stations have operated across sunny parts of the southwestern United States and southern Spain, where bright skies deliver strong direct sunlight year-round. Industry reports recorded substantial global investment in solar heat construction during the late 2000s, with Spain serving as an early regional centre hosting over twenty active projects under construction at once. Beyond wealthy economies, international agencies such as the World Bank approved combined solar heat and gas-engine projects in developing nations including Egypt, Mexico, and Morocco, pairing daytime mirror heat with reliable evening backup output.",
                    },
                    {
                        "label": "E",
                        "text": "Because winds die down and clouds pass overhead, engineers classify wind and solar as variable clean sources whose output rises and falls naturally. By contrast, water dams, wood-fuel plants, and steady underground heat stations can supply predictable power on demand. Critics frequently warn that unpredictable weather could upset national electricity networks. However, real-world network experience in Denmark and Spain—alongside studies by the International Energy Agency—shows that modern systems can manage variable output effectively. According to energy analysts, weather variation rarely blocks clean energy expansion on its own. Its practical effect depends on how high clean sources sit in the total power mix, how widely neighbouring regional networks connect to share electricity, and how flexibly factories and households adjust peak demand.",
                    },
                    {
                        "label": "F",
                        "text": "Clean energy transformation extends well beyond power lines into road transport fuels. In South America, Brazil operates one of the world's largest plant fuel programmes, producing liquid ethanol directly from domestic sugarcane crops. Today, sugarcane ethanol supplies roughly eighteen percent of Brazil's road fuel market, enabling a country that once imported huge volumes of foreign oil to achieve complete domestic self-sufficiency in oil. Meanwhile, in the United States, standard petrol cars already run safely on fuel mixes containing up to ten percent ethanol, and car makers build flexible-fuel models designed for much higher clean shares. Together, advances across wind farms, solar parks, network sharing, and transport plant fuels demonstrate why researchers have proposed bold long-term pathways toward fully clean global energy systems. As factory costs drop and storage technology improves each year, cleaner power and cleaner transport continue moving steadily into everyday life across both wealthy and developing regions.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.7_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Mirror-based solar thermal plants across sunny regions",
                            "Sugar-cane transport fuels and national oil independence",
                            "Managing fluctuating wind and solar output on grids",
                            "Rapid modern growth compared with traditional clean power",
                            "Desert solar parks and sun-tracking panel technology",
                            "Global wind capacity and dual use of farmland",
                        ],
                        "correctIndex": 5,
                        "explanation": "B 段展示全球风电装机量、欧洲国家风电占比，以及风塔之间土地仍可用于畜牧和耕种的复合利用模式。",
                    },
                    {
                        "qId": "L6.7_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Mirror-based solar thermal plants across sunny regions",
                            "Sugar-cane transport fuels and national oil independence",
                            "Managing fluctuating wind and solar output on grids",
                            "Rapid modern growth compared with traditional clean power",
                            "Desert solar parks and sun-tracking panel technology",
                            "Global wind capacity and dual use of farmland",
                        ],
                        "correctIndex": 0,
                        "explanation": "D 段介绍以镜阵聚光烧沸液体并驱动蒸汽涡轮机发电的光热电站，以及美国西南部、西班牙和发展中国家的光热项目布局。",
                    },
                    {
                        "qId": "L6.7_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Mirror-based solar thermal plants across sunny regions",
                            "Sugar-cane transport fuels and national oil independence",
                            "Managing fluctuating wind and solar output on grids",
                            "Rapid modern growth compared with traditional clean power",
                            "Desert solar parks and sun-tracking panel technology",
                            "Global wind capacity and dual use of farmland",
                        ],
                        "correctIndex": 2,
                        "explanation": "E 段将风电与光伏界定为波动型可再生能源，并援引丹麦、西班牙电网经验及国际能源署评估说明如何通过联网与需求弹性有效管理波动。",
                    },
                    {
                        "qId": "L6.7_sp_q4",
                        "subKind": "tfng",
                        "statement": "Commercial solar panels recorded a faster annual growth rate than other clean energy technologies after 2004.",
                        "answer": "TRUE",
                        "explanation": "A 段末句明确指出 2004 年底之后商用太阳能板创下了所有清洁能源技术中最高的年均增速，接近 60%。",
                    },
                    {
                        "qId": "L6.7_sp_q5",
                        "subKind": "tfng",
                        "statement": "Fields located between individual towers on a land wind farm can no longer be used for farming.",
                        "answer": "FALSE",
                        "explanation": "B 段末句明确指出在陆上风电场风塔之间的开阔田地上，农民依然可以继续饲养农场动物和种植农作物。",
                    },
                    {
                        "qId": "L6.7_sp_q6",
                        "subKind": "tfng",
                        "statement": "Solar heat stations in Morocco produce cheaper electricity per unit than sea wind farms in Denmark.",
                        "answer": "NOT GIVEN",
                        "explanation": "D 段提到世界银行批准摩洛哥光热燃气一体化项目，B 段提及丹麦风电占比，但全文从未比较两者的度电成本。",
                    },
                    {
                        "qId": "L6.7_sp_q7",
                        "subKind": "tfng",
                        "statement": "Energy analysts believe that weather variation makes expanding wind and solar power impossible.",
                        "answer": "FALSE",
                        "explanation": "E 段明确指出能源分析师认为天气波动本身极少阻碍清洁能源扩张（rarely blocks clean energy expansion on its own），现代电网完全可以有效应对。",
                    },
                    {
                        "qId": "L6.7_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Some solar farms use automatic [0] mounts that turn panels toward the sun to raise power output.",
                        "acceptedAnswers": ["tracking"],
                        "explanation": "定位 C 段末句“employ automatic tracking mounts that slowly turn panels to follow the sun across the sky”，填原词 tracking。",
                    },
                    {
                        "qId": "L6.7_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Solar heat power stations focus sunlight using rows of [0] to boil liquid and drive steam turbines.",
                        "acceptedAnswers": ["mirrors"],
                        "explanation": "定位 D 段首句“use rows of mirrors to focus sunlight, boil liquid, and drive steam turbines”，填原词 mirrors。",
                    },
                    {
                        "qId": "L6.7_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Brazil produces liquid [0] from domestic sugarcane to supply roughly eighteen percent of its road fuel.",
                        "acceptedAnswers": ["ethanol"],
                        "explanation": "定位 F 段第二、三句“producing liquid ethanol directly from domestic sugarcane crops... ethanol supplies roughly eighteen percent”，填原词 ethanol。",
                    },
                    {
                        "qId": "L6.7_sp_q11",
                        "subKind": "mcq",
                        "prompt": "According to Paragraph B, how did commercial wind power expand across major world regions?",
                        "options": [
                            "Farmers kept feeding livestock and growing crops between tall wind towers.",
                            "Utility builders installed sun-tracking solar arrays across dry desert plains.",
                            "European countries led early adoption before major growth in America and Asia.",
                            "Brazil refined domestic sugarcane crops to achieve national oil independence.",
                        ],
                        "correctIndex": 2,
                        "explanation": "B 段第三句明确指出欧洲国家率先开启商业化应用，随后美国与亚洲迎来大规模扩张（Countries in Europe led early commercial adoption, followed swiftly by major expansions across the United States and Asia）；其余三项分别为 B 段末句、C 段与 F 段内容。",
                    },
                    {
                        "qId": "L6.7_sp_q12",
                        "subKind": "mcq",
                        "prompt": "According to energy analysts in Paragraph E, which factor helps determine the practical effect of weather variation on a power network?",
                        "options": [
                            "How rapidly solar panel capacity expanded globally after late 2004.",
                            "How effectively desert mirror stations boil liquid for evening backup.",
                            "How efficiently automatic mounts turn flat solar panels toward sunlight.",
                            "How flexibly factories and households adjust their peak electricity demand.",
                        ],
                        "correctIndex": 3,
                        "explanation": "E 段末句指出天气波动的实际影响取决于清洁能源占比、相邻电网互联共享以及工厂与家庭调整峰谷用电需求的弹性（how flexibly factories and households adjust peak demand）；其余三项分别为 A、D、C 段内容。",
                    },
                    {
                        "qId": "L6.7_sp_q13",
                        "subKind": "mcq",
                        "prompt": "What major national energy milestone did Brazil achieve partly through its sugarcane fuel programme in Paragraph F?",
                        "options": [
                            "Achieving complete domestic self-sufficiency in national oil supplies.",
                            "Serving as an early regional hub hosting over twenty solar heat projects.",
                            "Generating close to nineteen percent of national electricity from wind.",
                            "Running standard petrol vehicles safely on ten percent ethanol fuel blends.",
                        ],
                        "correctIndex": 0,
                        "explanation": "F 段第三句指出甘蔗乙醇满足了巴西约 18% 的道路燃料需求，帮助巴西实现了国内石油完全自给自足（complete domestic self-sufficiency in oil）；其余三项分别对应西班牙（D 段）、丹麦（B 段）与美国（F 段）。",
                    },
                ],
            },
            {
                "kind": "paragraph_writing",
                "title": "全真限时模考（一）Task 1 完整图表小作文（20 分钟 · 150+ 词）",
                "taskType": "task1_full",
                "prompt": "开启 20 分钟严格倒计时，根据下方某欧洲国家四种发电来源占比动态及折线预测图（2010–2035 Forecast），独立完成一篇四段式完整小作文（首段改写 + 无碎数字 Overall + 两段历史与预测分组对比），交卷前留 3 分钟执行主谓、冠词与主将从现排雷。",
                "chartSpec": {
                    "chartType": "line",
                    "title": "National Electricity Generation by Source, 2010–2035 Forecast (%)",
                    "xLabels": ["2010", "2018", "2024", "2035 (Proj.)"],
                    "series": [
                        {"name": "Solar & Wind", "values": [12, 29, 48, 62]},
                        {"name": "Coal", "values": [54, 38, 19, 7]},
                        {"name": "Natural Gas", "values": [22, 21, 21, 19]},
                        {"name": "Hydropower", "values": [12, 12, 12, 12]},
                    ],
                    "steps": [],
                },
                "mustUse": ["disparity", "surpass", "stabilise"],
                "minWords": 150,
                "maxWords": 240,
                "timeLimitMinutes": 20,
                "modelParagraph": "The line graph illustrates historical and projected shifts in the proportion of national electricity generated from four energy sources between 2010 and 2035.\n\nOverall, combined solar and wind power follows a dramatic upward trend, overtaking coal to become the primary electricity source, whereas reliance on coal falls continuously. Meanwhile, natural gas and hydropower remain broadly stable throughout the twenty-five-year period.\n\nIn 2010, a wide disparity existed between coal and solar-and-wind power: coal accounted for 54% of national power output, while solar and wind contributed merely 12%. Over the next fourteen years, however, the share of solar and wind power surged fourfold to reach 48% in 2024, allowing clean energy to surpass declining coal output as the figure for coal dropped to 19%.\n\nLooking ahead, the solar and wind share is projected to climb further to 62% by 2035, whereas coal output is forecast to shrink to a marginal 7%. By contrast, the proportion of natural gas edged down from 22% in 2010 to 21% in 2018, managed to stabilise at 21% in 2024, and is expected to dip gently to 19% in 2035, while the hydropower share remains unchanged at 12% across the entire timeline.",
                "checklist": [
                    "严格控制在 20 分钟内完稿，总词数达 150–240 词且四段结构清晰（含无碎数字 Overall 段）",
                    "2010–2024 历史数据稳用过去时，2035 预测数据切换为 is projected / forecast to，杜绝捏造图表外信息",
                    "已执行最后 3 分钟倒序排雷：零主语错位、零逗号粘连、零冠词遗漏",
                ],
                "source": self_src("L6.7_d6"),
            },
            {
                "kind": "paragraph_writing",
                "title": "全真限时模考（二）Task 2 完整学术大作文（40 分钟 · 250+ 词）",
                "taskType": "task2_full",
                "prompt": "开启 40 分钟严格倒计时（前 5 分钟拟四行提纲 + 31 分钟盲打四段正文 + 最后 4 分钟倒序抓语法虫）：Some people argue that city governments should spend most transport budgets on expanding high-speed metro networks, while others believe maintaining and widening urban roads for cars is more practical. Discuss both these views and give your own opinion.",
                "mustUse": ["coherent", "eliminate", "rectify"],
                "minWords": 250,
                "maxWords": 360,
                "timeLimitMinutes": 40,
                "modelParagraph": "City planners frequently debate whether local transport budgets should prioritise expanding underground rail networks or upgrading urban roads for private vehicles. While regular road upkeep remains necessary for freight deliveries and outer suburbs, I firmly believe that channelling primary funding into high-capacity metro systems offers a far more sustainable mobility strategy.\n\nOn the one hand, supporters of road investment argue that widening busy lanes and repairing worn bridges deliver immediate relief for daily drivers and commercial vans. In sprawling cities where low-density districts sit kilometres away from train stations, tradespeople carrying heavy tools, emergency ambulances, and night-shift staff rely heavily on flexible door-to-door road links. From this perspective, neglecting road maintenance can worsen traffic delays and safety risks across outer areas.\n\nOn the other hand, advocates of metro expansion point out that adding extra highway lanes rarely cures downtown congestion permanently; instead, wider roads quickly attract more private car trips within a few years. By contrast, a coherent underground and commuter-rail network can transport tens of thousands of passengers per hour completely independent of surface weather or traffic signals. Electric rail lines sharply cut exhaust emissions and eliminate exhausting peak-hour jams along crowded commercial streets, freeing valuable public space for walkers and cyclists. Cities that combine dense rail corridors with affordable suburban parking hubs consistently record shorter average commute times and cleaner air than car-dependent regions.\n\nIn conclusion, although city authorities must maintain safe streets and rectify chronic traffic bottlenecks along key freight routes, major capital investment should primarily support metro expansion. Investing in high-capacity rail balances economic productivity with cleaner urban air for future generations.",
                "checklist": [
                    "动笔前已花 5 分钟锁死四段因果提纲（完稿后已删去草稿行），总词数稳居 250–360 词",
                    "公允讨论了修路派与地铁派双方机制，并在首尾鲜明亮出个人立场",
                    "已执行最后 4 分钟倒序逐句扫描：消除了逗号粘连、动名词主语漏单三与可数单数名词裸奔",
                ],
                "source": self_src("L6.7_d7"),
            },
        ],
        "optionalSearchKeywords": ["雅思写作 20+40控时", "逗号粘连语法排雷", "Task 1 预测时态主将从现"],
        "source": self_src("L6.7"),
    },
    # =========================================================================
    # L6.8: 考前冲刺（四）全真限时模考飞轮、听力 Part 3 & Part 4 与阅读模考 Passage 3 (14q/20m)
    # =========================================================================
    {
        "lessonId": "L6.8",
        "stageId": "stage_6",
        "order": 60,
        "skillTag": "overview",
        "title": "考前冲刺（四）全真限时模考飞轮与错题 30 秒回流遗忘曲线",
        "subtitle": "六阶 60 课圆满收官！建立「上午 9:00 三科连考生物钟 ➔ 四维错因精准归档 ➔ FSRS 记忆飞轮保温」一战分手闭环",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "cambridge",
        "star3Homework": "按上午 09:00–11:40 严格限时无暂停完成 1 套全真三科连考，并将筛出的 8 组同义替换对录入错题回流舱",
        "slides": [
            {
                "slideId": "L6.8_s1",
                "badge": "真题铁律 1/3",
                "headline": "按上午 9:00 生物钟严格限时三科连考：把脑力耐力与配速练成习惯",
                "explanation": "零散分段刷题无法模拟考场连续近三小时的高强度脑力消耗。\n冲刺阶段每周安排 1~2 次**上午 09:00–11:40 听读写三科无暂停连考**：听力 30 分钟 ➔ 阅读 60 分钟 ➔ 写作 60 分钟，全面锻造临场耐力（`stamina`），同时精准校准（`calibrate`）每一篇阅读与大小作文的真实配速。",
                "visualExample": {
                    "sentence": "Simulating full morning exams builds mental stamina and helps candidates calibrate their pacing across three modules.",
                    "highlights": [
                        {"text": "Simulating full morning exams", "role": "subject", "label": "动名词短语主语"},
                        {"text": "builds", "role": "verb", "label": "谓语动词 1"},
                        {"text": "mental stamina", "role": "object", "label": "直接宾语 1"},
                        {"text": "helps", "role": "verb", "label": "并列谓语动词 2"},
                        {"text": "across three modules", "role": "modifier", "label": "范围状语"},
                    ],
                    "zhTranslation": "模拟完整的上午全科考试能够锻造脑力耐力，并帮助考生校准三个科目的配速。",
                },
                "quickCheck": {
                    "question": "冲刺阶段为锻造近三小时脑力耐力并避免过度疲劳，板书建议每周安排几次上午 09:00–11:40 听读写三科无暂停全真连考？",
                    "options": [
                        "每周 1~2 次",
                        "每周 3~4 次",
                        "每周 5~6 次",
                    ],
                    "correctIndex": 0,
                    "why": "板书建议冲刺阶段每周安排 1~2 次上午 09:00–11:40 听读写三科无暂停连考，既锻造耐力并校准配速，又留出充分时间做高质量错题复盘。",
                },
            },
            {
                "slideId": "L6.8_s2",
                "badge": "四维病根 2/3",
                "headline": "四维错因诊断：专攻同义替换识别、精准拼写与字数/TFNG 边界",
                "explanation": "只对分数不找病根，刷十套卷子成绩依然原地踏步。每道错题必须归入以下四类精准诊断标签之一：\n1. **同义替换盲区**（未认出原文与题干的同义改写，如 `corroborate ⇄ confirm`）；\n2. **语音或拼写失误**（连读漏听、双写漏字母或漏复数 `-s`）；\n3. **审题或字数越界**（忽视 `ONE WORD ONLY` 或过度脑补把 NG 判成 FALSE）；\n4. **时间失控**（单题卡死超 90 秒导致后文来不及读）。",
                "visualExample": {
                    "sentence": "Methodical diagnostic review reveals whether a mistake stemmed from missed synonymous phrasing or poor time control.",
                    "highlights": [
                        {"text": "Methodical diagnostic review", "role": "subject", "label": "主语"},
                        {"text": "reveals", "role": "verb", "label": "谓语动词"},
                        {"text": "missed synonymous phrasing", "role": "object", "label": "介词宾语 1"},
                        {"text": "poor time control", "role": "object", "label": "并列介词宾语 2"},
                    ],
                    "zhTranslation": "系统严谨的诊断式复盘能揭示错题究竟源于漏认同义替换表达，还是时间控制失当。",
                },
                "quickCheck": {
                    "question": "复盘听力模考发现：录音清楚读出 'campus maintenance'，你听懂了词义却把中间字母误拼成 'maintanance' 而丢分。按照板书四维诊断体系，这道题应贴上哪张标签？",
                    "options": [
                        "审题或字数越界",
                        "语音或拼写失误",
                        "同义替换盲区",
                    ],
                    "correctIndex": 1,
                    "why": "听懂原词却在元音或双写拼写上出错（将 ten 误拼为 tan），属于四维诊断标签中的“语音或拼写失误”，应加入拼写复核清单。",
                },
            },
            {
                "slideId": "L6.8_s3",
                "badge": "决胜48小时 3/3",
                "headline": "考前 48 小时高频词与作文骨架巩固：借间隔复习与睡眠实现长期留存",
                "explanation": "考前最后 48 小时的核心不是通宵狂背全新生词，而是每天安排约 **60 分钟轻量保温复习**，让已掌握的知识处于最佳提取状态：\n1. 清空记忆库到期的**个人高频错词与同义替换卡**，巩固长期记忆留存（`retention`）；\n2. 复习大小作文四段骨架与 4 张口语母题关键词卡；\n3. 保证每晚 7.5~8 小时完整睡眠周期，让大脑在深睡眠与快速眼动期自动完成记忆巩固，次日上午 9 点头脑清醒上场！",
                "visualExample": {
                    "sentence": "Feeding real exam mistakes into spaced review strengthens long-term retention and lets steady habits culminate in confident performance.",
                    "highlights": [
                        {"text": "Feeding real exam mistakes into spaced review", "role": "subject", "label": "动名词短语主语"},
                        {"text": "strengthens", "role": "verb", "label": "谓语动词 1"},
                        {"text": "long-term retention", "role": "object", "label": "直接宾语 1"},
                        {"text": "lets", "role": "verb", "label": "并列谓语动词 2"},
                    ],
                    "zhTranslation": "把真实模考错题录入间隔复习能强化长期记忆留存，并让稳健习惯最终导向从容自信的考场发挥。",
                },
                "quickCheck": {
                    "question": "根据板书关于考前最后 48 小时稳态作息的建议，每天安排轻量保温复习（清空到期错题卡并温习写说骨架）的目标时长控制在多少分钟左右？",
                    "options": [
                        "约 60 分钟",
                        "约 120 分钟",
                        "约 180 分钟",
                    ],
                    "correctIndex": 0,
                    "why": "考前最后 48 小时重在轻量保温而非高强度刷题，每天约 60 分钟清空到期错词卡并回顾作文四段骨架与 4 张口语卡，其余时间保证平稳作息与充足睡眠。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "diagnostic",
                "syllables": ["di", "ag", "nos", "tic"],
                "morphemeTip": "4 音节形容词，主重音在第 3 音节 /ˈnɒs/，意为诊断性的、帮助找准核心病根的",
                "phonetic": "/ˌdaɪəɡˈnɒstɪk/",
                "pos": "adj.",
                "zh": "诊断性的，找准病根的",
            },
            {
                "word": "synonymous",
                "syllables": ["syn", "on", "y", "mous"],
                "morphemeTip": "syn-（相同）+ onym（名称/词）+ -ous（形容词后缀）➔ 同义的、含义等同的",
                "phonetic": "/sɪˈnɒnɪməs/",
                "pos": "adj.",
                "zh": "同义的；等同于…的",
            },
            {
                "word": "retention",
                "syllables": ["re", "ten", "tion"],
                "morphemeTip": "re-（保持/回）+ ten（握住）+ -tion（名词后缀）➔ 记忆留存、长期保持",
                "phonetic": "/rɪˈtenʃn/",
                "pos": "n.",
                "zh": "记忆留存；保持，保留",
            },
            {
                "word": "stamina",
                "syllables": ["stam", "i", "na"],
                "morphemeTip": "3 音节不可数名词，主重音在首音节 /ˈstæm/，指连续多小时脑力或体力抗压的耐力与精力",
                "phonetic": "/ˈstæmɪnə/",
                "pos": "n.",
                "zh": "耐力，持久力，精力",
            },
            {
                "word": "calibrate",
                "syllables": ["cal", "i", "brate"],
                "morphemeTip": "3 音节动词，主重音在首音节 /ˈkæl/，原指校准精密仪器，引申为精确调整考试配速或标准",
                "phonetic": "/ˈkælɪbreɪt/",
                "pos": "v.",
                "zh": "校准，精确调整",
            },
            {
                "word": "methodical",
                "syllables": ["me", "thod", "i", "cal"],
                "morphemeTip": "method（方法）+ -ical（形容词后缀）➔ 有条不紊的、系统严谨的",
                "phonetic": "/məˈθɒdɪkl/",
                "pos": "adj.",
                "zh": "有条不紊的，系统严谨的",
            },
            {
                "word": "culminate",
                "syllables": ["cul", "mi", "nate"],
                "morphemeTip": "3 音节中性动词，主重音在首音节 /ˈkʌl/，常搭 culminate in（经过长期积累达到顶点或最终导致某结果）",
                "phonetic": "/ˈkʌlmɪneɪt/",
                "pos": "v.",
                "zh": "达到顶点，最终导致（中性词）",
            },
        ],
        "microReading": {
            "title": "睡眠记忆巩固科学、全真模考耐力与四维错因复盘飞轮（Sleep Consolidation, Exam Stamina & Error Review）",
            "attributionNote": "改编自 Simple English Wikipedia 条目 'Sleep' (revid 10975894, CC BY-SA 4.0)",
            "source": SRC_SW_SLEEP,
            "keyVocab": [
                {"word": "coma", "zh": "昏迷状态"},
                {"word": "durable", "zh": "持久牢固的"},
                {"word": "siesta", "zh": "午睡（西班牙语借词）"},
                {"word": "endurance", "zh": "持久耐力"},
                {"word": "unrecognised", "zh": "未识别出的"},
                {"word": "vivid", "zh": "清晰生动的"},
                {"word": "lifelong", "zh": "终身的"},
            ],
            "segments": [
                {"text": "Regular nightly sleep", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protects", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "long-term memory", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for sharp exam concentration across every timed section.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In the final weeks before a major English exam, many candidates wrongly trade sleep for late-night study, unaware that biological rest is the exact process that converts daily practice into lasting recall.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Sleep is an essential state of physical rest and reduced outward awareness shared by humans, warm-blooded animals, birds, and many fish and reptiles. Unlike winter sleep or a medical coma, normal sleep allows rapid waking when an alarm rings, yet during those quiet night hours muscles relax while the brain carries out vital repair work. Medical research demonstrates that even moderate sleep shortage harms mental performance rapidly. Tired students struggle to remember recently revised vocabulary, lose steady focus across long academic passages, and react slowly under strict clock pressure. Sleep loss also brings bad moods, neck pain, back tension, and weaker body defences because the body normally releases key protective proteins during deep rest to fight illness and infection.\n\nInside the brain, nightly rest unfolds across four repeating stages grouped into quiet sleep and rapid eye movement sleep. Stage one begins with light tiredness, and stage two slows breathing and heart rate while lowering body temperature and turning the mind away from background room noise. Stage three delivers deep slow-wave sleep marked by large electrical waves, when waking a person becomes difficult and the body repairs muscle tissue while storing newly learned facts. Roughly ninety minutes after falling asleep, the brain enters stage four—rapid eye movement sleep—discovered by scientists in the early 1950s. During these vivid dreaming periods, which repeat every ninety minutes and grow longer during the second half of the night, brainwaves turn active again to strengthen creative problem-solving, practical skills, and durable memory", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "retention.", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "retention"},
                {"text": "\n\nDaytime rest follows equally clear physical rules. Sleep specialists advise keeping an early-afternoon nap between fifteen and thirty minutes so the mind refreshes without sinking into deep slow-wave sleep. By contrast, napping for thirty to sixty minutes frequently leaves learners feeling confused and less alert upon waking and can make falling asleep on time that night much harder. Historically, warm regions such as Spain and parts of Latin America turned early-afternoon rest into a formal cultural habit called a siesta so people could pause during peak midday heat and resume work in cooler evening hours.\n\nUnderstanding this science explains why the final stage of exam preparation should combine realistic morning test simulation with steady recovery rather than rushed overnight drills. Sitting a complete morning sequence from nine in the morning—listening for thirty minutes, reading for sixty minutes, and writing for sixty minutes—trains steady exam endurance. Running all three sections without unplanned breaks builds genuine mental", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stamina", "grammarRole": "normal", "isTargetVocab": True, "vocabWord": "stamina"},
                {"text": "and lets candidates", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "calibrate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "calibrate"},
                {"text": "their exact pacing across every question type. Completing a mock paper, however, delivers only half of its potential value unless it is followed by a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "methodical", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "methodical"},
                {"text": "afternoon review. Rather than writing vague excuses like 'careless mistake' in the margin, high-scoring candidates run a structured", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "diagnostic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "diagnostic"},
                {"text": "check on every missed item to find its true root cause. Each error receives one clear label: an unrecognised", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "synonymous", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "synonymous"},
                {"text": "phrase, a double-letter spelling slip, a missed word limit, or a ninety-second stall. Logging each real missed synonym pair or spelling trap into a spaced-review queue ensures that study cards return right before forgetting occurs. Sleeping a full seven to eight hours afterwards then lets both deep slow-wave and dreaming stages lock those exact fixes into quick automatic recall.\n\nOver the final forty-eight hours before exam day, wise candidates stop chasing rare new vocabulary lists and clear their due review cards calmly. They also warm up four flexible speaking story notes, check essay paragraph plans, and guard a steady morning wake-up hour. When strict timed practice, accurate error review, spaced revision, and healthy nightly sleep work in harmony, months of steady effort naturally", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "culminate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "culminate"},
                {"text": "in calm, dependable Band 7.0+ performance across all four test sections. Trusting this complete preparation cycle replaces last-minute exam anxiety with quiet focus, allowing candidates to enter the hall rested, alert, and fully ready to perform at their genuine best. After finishing sixty structured lessons across six stages, students carry not only strong vocabulary and clear grammar, but also a practical, healthy study routine they can trust in any future university course or international workplace. Even after the formal examination ends, keeping regular sleep hours, reviewing real mistakes methodically, and speaking aloud with calm rhythm will continue supporting lifelong learning. Every timed practice session completed during this final stage proves that clear habits, patient review, and healthy daily rest always outperform rushed midnight study when it matters most. When learners trust steady preparation, review every real error calmly, and protect a full night of rest before test morning, their listening accuracy, reading speed, writing structure, and spoken ease rise together naturally. That balanced routine gives candidates genuine confidence from the first morning listening track right through the final spoken answer.", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": "规律的夜间睡眠保护长期记忆，为每个限时考试科目提供敏锐专注力。考前最后几周里，许多考生错误地用牺牲睡眠换取深夜刷题，殊不知生理休息正是把日常练习转化为牢固回忆的核心机制。睡眠是人类、恒温动物、鸟类以及许多鱼类和爬行动物共有的身体休整与对外警觉降低状态；与冬眠或医学昏迷不同，正常睡眠在闹钟响起时可迅速苏醒，同时肌肉在安静夜晚得到放松、大脑执行关键修复工作。医学研究证实，即便是中度睡眠不足也会迅速损害脑力表现：疲惫的学生难以记起刚复习的词汇、在长篇学术阅读中难以稳住专注力，并在严格计时压力下反应变慢，同时引发情绪低落、颈背酸痛及免疫力减弱（因为深度休息时身体会释放关键保护蛋白抵御感染）。\n\n在大脑内部，夜间睡眠按四个循环阶段展开，分为安静睡眠与快速眼动睡眠：第一阶段以轻度困倦开始；第二阶段放缓呼吸心率、降低体温并屏蔽环境杂音；第三阶段进入以大幅慢波为特征的深睡眠，此时难以被唤醒，身体修复肌肉组织并存储新学事实；入睡约九十分钟后进入科学家于二十世纪五十年代初发现的第四阶段——快速眼动睡眠，这些每九十分钟循环且在后半夜不断延长的生动做梦期让脑波重趋活跃，强化创造性解题、实用技能与持久的记忆留存。\n\n白天的休息同样遵循清晰的生理规律。睡眠专家建议将午后小睡控制在十五至三十分钟，使头脑提神又不至于陷入深慢波睡眠；相反，午睡三十至六十分钟往往让人醒来后昏沉困惑、警觉下降，并让当晚更难按时入睡。历史上西班牙及拉美部分温暖地区曾把午后休息发展为正式文化习惯（siesta），让人们在正午酷热时稍作停顿并在凉爽傍晚继续工作。\n\n理解这一科学便不难明白，冲刺收官阶段应将逼真的上午全真模拟与稳态恢复相结合，而非仓促熬夜刷题。从上午九点起按真实顺序连续完成三十分钟听力、六十分钟阅读与六十分钟写作，不设无计划停顿，能锻造真正的脑力耐力并帮助考生校准各题型的精准配速。不过，做完模考若不跟进有条不紊的下午复盘，其价值便只发挥了一半：高分考生绝不在页边笼统写下“粗心失误”敷衍了事，而是逐题执行结构化诊断，为每道错题贴上精准标签——漏认的同义表达、双写拼写失误、字数超限或九十秒卡壳。将真实错题录入间隔复习队列，再配合七至八小时完整夜间睡眠，深睡眠与做梦期便会把修正结果牢牢固化为快速自动提取。\n\n考前最后四十八小时，明智的考生不再追逐冷僻生词表，而是从容清空到期复习卡、温习四张灵活口语故事卡与作文段落框架，并守住固定的早晨起床时间。当严格限时训练、精准错因复盘、间隔复习与健康睡眠协同发力，数月稳健积累便会自然导向四个科目从容可靠的 7.0+ 分表现。完成六阶六十课系统学习后，你收获的不仅是扎实词汇与清晰语法，更是一套可伴随未来大学课程与国际职场终身受用的科学学习节律，让你从清晨第一段听力录音起直到最后一句口语作答都胸有成竹。",
            "comprehensionCheck": {
                "question": "根据文章关于午间小睡时长的说明，哪一种午睡时长容易让人醒来后感到昏沉困惑并更难在夜间入睡？",
                "options": [
                    "15 至 30 分钟",
                    "30 至 60 分钟",
                    "5 至 10 分钟",
                ],
                "correctIndex": 1,
                "explanation": "原文明确指出 15 至 30 分钟的短暂午睡有助于提神，而 30 至 60 分钟的午睡（thirty to sixty minutes）往往让人醒后昏沉并影响夜间按时入睡。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "mcq_single",
                "title": "全真听力模考 Part 3（学术三人讨论：沿海电网升级研究课题 · 3 题单选）",
                "audioScript": [
                    {"speaker": "A", "text": "Good afternoon. Maya and Liam, let's review your draft dissertation proposal on coastal wind power and regional electricity grids before you start field work."},
                    {"speaker": "B", "text": "Thanks, Dr Evans. Originally, I wanted to measure how coastal battery stations smooth winter wind drops, and Liam suggested tracking how offshore turbine blades wear down in sea salt."},
                    {"speaker": "C", "text": "Actually, after checking recent International Energy Agency reports, those two topics looked overcrowded, so we decided to examine what it costs to modernise electricity networks across five northern ports."},
                    {"speaker": "A", "text": "That focus is far sharper and more original for a twelve-week project. What did you find in the North Harbour archive yesterday?"},
                    {"speaker": "B", "text": "All the hourly wind-speed logs and harbour battery tables were complete, which surprised us. However, the annual maintenance records from 2021 lacked equipment dates after a database update."},
                    {"speaker": "C", "text": "So instead of guessing when each transformer was fitted, we want to match the 2021 maintenance files against invoices held by the port council."},
                    {"speaker": "A", "text": "Very methodical. Before next Thursday's seminar, please leave testing your calibration script for later and skip checking offshore turbine sensors. Your immediate priority is interviewing two harbour technicians about cable replacement delays."},
                ],
                "questions": [
                    {
                        "prompt": "What specific focus have Maya and Liam finally chosen for their twelve-week dissertation?",
                        "options": [
                            "Measuring how coastal battery stations smooth winter wind drops.",
                            "Comparing regional grid-upgrade costs across five northern ports.",
                            "Tracking how offshore turbine blades wear down in sea salt.",
                        ],
                        "correctIndex": 1,
                        "explanation": "两位同学先排除了研究已较饱和的储能电池平滑风速波动与海上叶片盐蚀磨损，最终确定对比五个北方港口的区域电网升级成本（compare regional grid-upgrade costs across five northern ports）。",
                    },
                    {
                        "prompt": "What flaw did the students discover inside the North Harbour archive?",
                        "options": [
                            "Two years of hourly wind-speed logs were completely missing.",
                            "The harbour battery logs contained mismatched daytime totals.",
                            "Annual maintenance records from 2021 lacked equipment dates.",
                        ],
                        "correctIndex": 2,
                        "explanation": "Maya 明确提到逐小时风速日志与港口电池表都完整无缺，但 2021 年年度维护记录在数据库更新后缺少设备日期（lacked equipment dates）。",
                    },
                    {
                        "prompt": "What does Dr Evans ask the students to prioritise before next Thursday's seminar?",
                        "options": [
                            "Interviewing two harbour technicians about cable replacement delays.",
                            "Testing their calibration script on one week of wind sample data.",
                            "Checking whether offshore turbine sensors survived the winter gales.",
                        ],
                        "correctIndex": 0,
                        "explanation": "导师要求暂缓校准脚本测试、跳过海上风力传感器检查，当务之急是访谈两位港口技师了解电缆更换延误原因（interviewing two harbour technicians about cable replacement delays）。",
                    },
                ],
                "source": self_src("L6.8_d0", audio=True),
            },
            {
                "kind": "gap_completion",
                "title": "全真听力模考 Part 4（学术独白讲座：清洁能源并网与智能电网 · 1 词原词填空）",
                "variant": "note",
                "source": "listening",
                "contentSource": self_src("L6.8_d1", audio=True),
                "audioScript": [
                    {"speaker": "A", "text": "Today's engineering lecture examines how national power networks integrate expanding wind and solar capacity without losing reliability."},
                    {"speaker": "A", "text": "In the first generation of clean power projects, engineers concentrated mainly on building taller offshore turbines capable of capturing stronger coastal winds throughout winter."},
                    {"speaker": "A", "text": "As clean energy shares climbed past thirty percent, however, grid operators needed fast storage to save surplus midday electricity. Modern utility plants therefore install large industrial batteries alongside solar parks to release power after sunset."},
                    {"speaker": "A", "text": "Real-time network monitoring has become equally essential. Across transmission cables and substations, thousands of digital sensors track voltage changes every second so software can reroute electricity before a local fault spreads."},
                    {"speaker": "A", "text": "Finally, policy decisions continue to shape the pace of innovation. While construction costs have fallen sharply over the past decade, targeted government subsidies still encourage smaller regional utilities to upgrade older distribution equipment."},
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": "Lecture Notes: Integrating Renewable Power into Modern Grids\n• Early offshore projects built taller [0] to capture stronger coastal winds.\n• Utility solar parks pair panels with large industrial [1] to store midday power.\n• Thousands of digital [2] monitor voltage across cables every second.\n• Targeted government [3] help regional utilities upgrade older grid hardware.",
                "answers": [
                    ["turbines"],
                    ["batteries"],
                    ["sensors"],
                    ["subsidies"],
                ],
                "explanation": "听力定位与同义替换解析：① 题干 Early offshore projects 对应音频 first generation ... offshore，空前 taller 锁定复数名词 turbines（涡轮机）；② 题干 pair panels with 对应 install ... alongside solar parks，空前 large industrial 锁定 batteries（蓄电池）；③ 题干 monitor voltage 对应 track voltage changes，空前 thousands of digital 锁定 sensors（传感器）；④ 题干 Targeted government 对应原词 targeted government subsidies（财政补贴），四空均严格满足 ONE WORD ONLY。",
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "听清两处全真模考核心词：第一空为三音节不可数名词“耐力”，第二空为三音节动词“校准”。",
                "speakText": "Simulating full morning exams builds mental stamina and helps candidates calibrate their exam pacing.",
                "template": "Simulating full morning exams builds mental [0] and helps candidates [1] their exam pacing.",
                "expectedWords": ["stamina", "calibrate"],
                "source": self_src("L6.8_d2", audio=True),
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "words or phrases carrying the exact same meaning", "paraphrase": "synonymous academic phrasing", "zh": "同义学术表达", "ruleType": "近义替换"},
                    {"stem": "adjust and fine-tune exam pacing very accurately", "paraphrase": "calibrate exam pacing", "zh": "精确校准考试配速", "ruleType": "近义替换"},
                    {"stem": "systematic, disciplined, and carefully organised in approach", "paraphrase": "a methodical review", "zh": "有条不紊的复盘", "ruleType": "近义替换"},
                    {"stem": "eventually build up to a final exam outcome", "paraphrase": "culminate in target scores", "zh": "最终导向目标高分", "ruleType": "释义改写"},
                ],
                "source": self_src("L6.8_d3"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Logging real exam mistakes into a spaced-repetition schedule and sleeping a full seven to eight hours each night help the brain consolidate missed synonym pairs into reliable long-term retention.",
                "statement": "Combining spaced error review with adequate nightly sleep helps strengthen long-term memory of missed synonyms.",
                "step1Hint": "核对原文关于间隔错题复盘与每晚完整睡眠对记忆留存的共同作用。",
                "answer": "TRUE",
                "evidencePhrase": "spaced-repetition schedule and sleeping a full seven to eight hours each night help the brain consolidate missed synonym pairs into reliable long-term retention",
                "explanation": "原文明确指出间隔错题复习与每晚七至八小时睡眠结合有助于巩固漏认的同义替换并转化为长期记忆留存，与题干完全等义，判 TRUE。",
                "source": self_src("L6.8_d4"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Exam tutors explicitly advise candidates never to label mock-test errors simply as 'careless mistake' because vague notes hide the real cause. Instead, methodical learners assign every error one of four diagnostic labels: a missed paraphrase, a spelling slip, an ignored word limit, or a ninety-second stall.",
                "statement": "Exam tutors advise candidates to label mock-test errors simply as careless mistakes.",
                "step1Hint": "核对原文关于考官导师对把模考错题简单标为“粗心失误”的明确建议态度。",
                "answer": "FALSE",
                "evidencePhrase": "Exam tutors explicitly advise candidates never to label mock-test errors simply as 'careless mistake'",
                "explanation": "原文明确指出考官导师告诫考生绝不要把模考错题简单标为“粗心失误”（explicitly advise candidates never to label...），与题干说法直接矛盾，判 FALSE。",
                "source": self_src("L6.8_d4b"),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "During the final forty-eight hours before exam day, disciplined candidates stop memorising unfamiliar vocabulary lists, clear their due spaced-review cards calmly, and protect seven to eight hours of nightly sleep.",
                "statement": "Candidates who clear their due review cards in the morning achieve higher listening scores than those who review them in the evening.",
                "step1Hint": "核对原文是否比较了考前在早晨与晚间清空到期复习卡对听力分数的影响。",
                "answer": "NOT GIVEN",
                "evidencePhrase": "clear their due spaced-review cards calmly, and protect seven to eight hours of nightly sleep",
                "explanation": "原文仅建议考前四十八小时从容清空到期复习卡并保障七至八小时睡眠，从未比较早晨与晚间复习对听力分数的影响差异，故判 NOT GIVEN。",
                "source": self_src("L6.8_d4c"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "有条不紊的诊断式复盘能帮助考生准确捕捉漏认的同义表达。",
                "grammarHint": "四维错因诊断结构：复数主语（methodical diagnostic reviews）须配复数动词 help（排除单数 helps）+ 宾语 candidates + 副词修饰动词原形 accurately capture（排除动名词 accurately capturing）。",
                "chunks": ["methodical diagnostic reviews", "help candidates", "accurately capture", "missed synonymous expressions"],
                "distractorChunks": ["helps candidates", "accurately capturing"],
                "fullSentence": "Methodical diagnostic reviews help candidates accurately capture missed synonymous expressions.",
                "source": self_src("L6.8_d5"),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "把真实模考错题录入间隔复习能强化长期记忆留存，并帮助稳健练习最终导向目标分数。",
                "grammarHint": "考前间隔巩固结构：动名词短语主语视为单数，须配并列单数谓语 strengthens（排除复数 strengthen）与 helps；help + 宾语后接动词原形 culminate（排除动名词 culminating）。",
                "chunks": ["feeding real mock-exam mistakes", "into spaced review", "strengthens long-term retention", "and helps steady practice", "culminate in target scores"],
                "distractorChunks": ["strengthen long-term retention", "culminating in target scores"],
                "fullSentence": "Feeding real mock-exam mistakes into spaced review strengthens long-term retention and helps steady practice culminate in target scores.",
                "source": self_src("L6.8_d6"),
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "全真阅读模考 Passage 3（20 分钟 · 14 题）：细菌演化、抗生素耐药性与现代医学风险（Antibiotic Resistance）",
                "timeLimitSeconds": 1200,
                "attributionNote": "改编自 Simple English Wikipedia 条目 'Antibiotic resistance' (revid 11062273, CC BY-SA 4.0)",
                "source": SRC_SW_ANTIBIOTIC,
                "keyVocab": [
                    {"word": "malaria", "zh": "疟疾"},
                    {"word": "mutations", "zh": "基因突变，变异"},
                    {"word": "penicillin", "zh": "青霉素"},
                    {"word": "transplant", "zh": "器官移植"},
                    {"word": "radiation", "zh": "放射治疗，辐射"},
                    {"word": "prescribe", "zh": "开具处方"},
                    {"word": "reserve", "zh": "应急储备，保留"},
                    {"word": "viral", "zh": "病毒性的"},
                ],
                "paragraphs": [
                    {
                        "label": "A",
                        "text": "Antibiotics are vital medicines designed to kill harmful germs or stop them from multiplying inside the human body. Over recent decades, however, growing numbers of bacteria have changed so that standard drugs no longer destroy them—a major health challenge known as antibiotic resistance. Medical leaders now rank this trend among the most serious threats facing modern medical care and hospital surgery, as well as one of the clearest real-world examples of natural evolution in action. According to global health research published in The Lancet, resistant infections directly caused at least 1.2 million deaths worldwide in 2019, passing annual deaths recorded from either HIV or malaria. Crucially, resistance has spread far more quickly than early health scientists expected, leaving hospital doctors with fewer working choices for once-curable illnesses.",
                    },
                    {
                        "label": "B",
                        "text": "The natural causes of resistance were noticed almost as soon as modern germ-fighting medicine began. Ever since Alexander Fleming discovered penicillin in 1928, doctors have relied on targeted drugs to cure deadly infections. Because any large group of germs contains wide natural variety caused by random mutations, a small share of cells may survive slightly stronger drug doses than their neighbours. When a patient stops treatment early or takes too little medicine, those tougher changed cells survive, multiply freely, and pass protective traits forward—sometimes even sharing resistance traits directly between neighbouring types. In his 1945 Nobel Prize lecture, Fleming clearly warned that exposing tiny germs to weak doses of penicillin in clinics or shops would train resistant types rapidly.",
                    },
                    {
                        "label": "C",
                        "text": "Modern hospital surgery depends quietly on effective medicines every single day. Any operation that opens internal body tissue—from routine joint repairs to complex open-heart surgery—carries high risk of serious infection. Giving patients protective drugs before and after an operation enables surgeons to perform life-saving procedures that were often deadly a century ago. Equally at risk are cancer patients receiving strong cancer drugs or radiation treatment, both of which weaken the body's natural defences for a time. The same danger faces organ transplant patients who must take daily drugs that prevent the body from rejecting the new organ. Without dependable medicines acting as a protective shield, minor hospital infections could quickly turn life-threatening for both groups of patients.",
                    },
                    {
                        "label": "D",
                        "text": "Public health laboratories across Britain and abroad report troubling climbs in resistant hospital infections. Specialist monitoring teams documented cases resistant to one of medicine's strongest emergency drug groups climbing from just a few in 2003 to over three hundred by 2010, including rare types untouched by almost every available drug. Worldwide, diseases once nearly brought under control are growing noticeably harder to cure. Severe resistant lung disease now fails to respond to the two strongest first-choice treatments in many clinics, forcing doctors toward longer, harsher backup medicines. Inside British hospital wards, elderly patients face rising danger from common stomach germs that show steadily climbing resistance levels. Overall, the World Health Organisation notes that acute chest infections, malaria, lung disease, and similar infections account for over eighty-five percent of global infection deaths.",
                    },
                    {
                        "label": "E",
                        "text": "Developing fresh replacements to stay ahead of changing germs has proved remarkably difficult both in science and in business. Health scientists point out that no genuinely new main class of germ-fighting drugs has been discovered and brought into wide hospital use since the 1980s. Even when laboratory teams find a promising new medicine, strict safety trials, government checks, and factory expansion create an average delay of roughly eight years before doctors can prescribe it widely, at huge financial cost. Because hospitals rightly keep brand-new drugs locked in emergency reserve to slow further resistance, medicine makers are unable to recover research spending through high sales volumes. To solve that market problem, Britain's National Health Service launched a new fixed annual payment scheme paying medicine firms up to twenty million pounds each year for vital new drugs regardless of how many packs are ordered.",
                    },
                    {
                        "label": "F",
                        "text": "National emergency planners and global health agencies agree that tackling resistance demands joint action beyond hospital laboratories alone. Official risk reports issued by the British Cabinet Office warn that without effective medicines, even minor routine operations could turn into high-risk procedures, lengthening hospital stays and raising early deaths over the next twenty years. Similarly, World Health Organisation reviews stress that seventy years of misuse and unnecessary prescribing—both in human clinics and across farming—have pushed resistance upward while driving up medical care costs and hitting poorer regions hardest. Protecting modern medicine therefore requires pairing fresh funding rewards for new drug research with strict prescribing rules, complete patient treatment courses, and cleaner hospital wards worldwide. Educating patients never to share leftover pills or demand antibiotics for simple viral colds also slows the spread of resistant germs across local communities.",
                    },
                ],
                "questions": [
                    {
                        "qId": "L6.8_sp_q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Slow drug discovery and new public payment incentives",
                            "Why modern surgery and cancer care depend on antibiotics",
                            "Government risk warnings and global prevention priorities",
                            "Global death toll and rapid spread of drug resistance",
                            "Returning hospital infections and resistant lung disease",
                            "Natural selection, weak doses, and Fleming's early warning",
                        ],
                        "correctIndex": 5,
                        "explanation": "B 段从自然随机突变解释耐药性成因，并援引弗莱明 1945 年诺贝尔奖演讲中关于弱剂量青霉素诱发耐药的早期警告。",
                    },
                    {
                        "qId": "L6.8_sp_q2",
                        "subKind": "heading",
                        "paragraphLabel": "C",
                        "options": [
                            "Slow drug discovery and new public payment incentives",
                            "Why modern surgery and cancer care depend on antibiotics",
                            "Government risk warnings and global prevention priorities",
                            "Global death toll and rapid spread of drug resistance",
                            "Returning hospital infections and resistant lung disease",
                            "Natural selection, weak doses, and Fleming's early warning",
                        ],
                        "correctIndex": 1,
                        "explanation": "C 段说明开胸手术、癌症治疗与器官移植患者为何高度依赖有效抗生素作为抵御致命感染的防线。",
                    },
                    {
                        "qId": "L6.8_sp_q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "Slow drug discovery and new public payment incentives",
                            "Why modern surgery and cancer care depend on antibiotics",
                            "Government risk warnings and global prevention priorities",
                            "Global death toll and rapid spread of drug resistance",
                            "Returning hospital infections and resistant lung disease",
                            "Natural selection, weak doses, and Fleming's early warning",
                        ],
                        "correctIndex": 0,
                        "explanation": "E 段剖析 1980 年代以来新药研发缓慢与市场回报困局，并介绍英国 NHS 按年支付固定费用的公共激励新机制。",
                    },
                    {
                        "qId": "L6.8_sp_q4",
                        "subKind": "tfng",
                        "statement": "In 2019, resistant infections caused more deaths across Europe than across Asia.",
                        "answer": "NOT GIVEN",
                        "explanation": "A 段第四句仅报道 2019 年全球耐药感染直接导致至少 120 万人死亡，从未比较欧洲与亚洲之间的死亡人数高低，故判 NOT GIVEN。",
                    },
                    {
                        "qId": "L6.8_sp_q5",
                        "subKind": "tfng",
                        "statement": "Alexander Fleming warned in 1945 that weak penicillin doses could quickly train resistant germs.",
                        "answer": "TRUE",
                        "explanation": "B 段末句明确指出弗莱明在 1945 年诺贝尔奖演讲中警告，让细菌接触弱剂量青霉素会迅速催生耐药类型。",
                    },
                    {
                        "qId": "L6.8_sp_q6",
                        "subKind": "tfng",
                        "statement": "Resistant stomach germs in British hospital wards became common earlier in Scotland than in Wales.",
                        "answer": "NOT GIVEN",
                        "explanation": "D 段第四句仅说明英国医院病房中的老年患者面临常见胃肠道耐药菌风险上升，从未比较苏格兰与威尔士两地的出现早晚，故判 NOT GIVEN。",
                    },
                    {
                        "qId": "L6.8_sp_q7",
                        "subKind": "tfng",
                        "statement": "Britain's National Health Service pays medicine firms strictly according to how many new drug packs hospitals order.",
                        "answer": "FALSE",
                        "explanation": "E 段末句明确说明英国国家医疗服务体系按年支付最高两千万英镑固定费用，无论实际订购多少盒（regardless of how many packs are ordered），与题干直接矛盾。",
                    },
                    {
                        "qId": "L6.8_sp_q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "In 2019, resistant infections caused more deaths worldwide than either HIV or [0].",
                        "acceptedAnswers": ["malaria"],
                        "explanation": "定位 A 段第四句“passing annual deaths recorded from either HIV or malaria”，填原词 malaria。",
                    },
                    {
                        "qId": "L6.8_sp_q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Large groups of germs naturally show wide variety arising from random [0].",
                        "acceptedAnswers": ["mutations"],
                        "explanation": "定位 B 段第三句“contains wide natural variety caused by random mutations”，填原词 mutations。",
                    },
                    {
                        "qId": "L6.8_sp_q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Patients who receive an organ [0] rely on daily medicines that stop the body from rejecting it.",
                        "acceptedAnswers": ["transplant"],
                        "explanation": "定位 C 段第五句“organ transplant patients who must take daily drugs that prevent the body from rejecting the new organ”，填原词 transplant。",
                    },
                    {
                        "qId": "L6.8_sp_q11",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Even after scientists find a promising new medicine, an average delay of roughly eight years passes before doctors can [0] it widely.",
                        "acceptedAnswers": ["prescribe"],
                        "explanation": "定位 E 段第三句“Even when laboratory teams find a promising new medicine, ... create an average delay of roughly eight years before doctors can prescribe it widely”，填原词 prescribe。",
                    },
                    {
                        "qId": "L6.8_sp_q12",
                        "subKind": "mcq",
                        "prompt": "Why does Paragraph C describe cancer patients undergoing radiation therapy as especially vulnerable to hospital infections?",
                        "options": [
                            "Daily anti-rejection medicines keep transplant patients dependent on antibiotics.",
                            "Strong radiation treatment temporarily weakens the body's natural defences.",
                            "Common stomach bacteria inside hospital wards show rising drug resistance.",
                            "Weak penicillin doses in clinics allow tougher bacterial cells to multiply.",
                        ],
                        "correctIndex": 1,
                        "explanation": "C 段第四句明确解释接受强效抗癌药物或放射治疗的癌症患者同样面临高感染风险，因为两者都会暂时削弱身体的天然防御机制（weaken the body's natural defences for a time）；其余三项分别为器官移植患者、D 段与 B 段内容。",
                    },
                    {
                        "qId": "L6.8_sp_q13",
                        "subKind": "mcq",
                        "prompt": "How did Britain's National Health Service attempt to solve the commercial funding problem in Paragraph E?",
                        "options": [
                            "Doctors kept newly approved drugs locked in reserve, limiting sales income.",
                            "Regulators enforced safety checks across clinics, delaying wide prescriptions.",
                            "Health authorities offered fixed annual payments regardless of pack volumes.",
                            "Public hospitals monitored emergency drug cases, tracking over three hundred cases.",
                        ],
                        "correctIndex": 2,
                        "explanation": "E 段末句指出英国 NHS 推出了固定年度支付计划，无论医院订购多少盒都按年向药企支付最高两千万英镑（fixed annual payment scheme ... regardless of how many packs are ordered）；其余三项分别为 E 段困境与 D 段数据。",
                    },
                    {
                        "qId": "L6.8_sp_q14",
                        "subKind": "mcq",
                        "prompt": "What key driver of rising resistance and healthcare costs do World Health Organisation reviews highlight in Paragraph F?",
                        "options": [
                            "Even minor routine operations could turn into high-risk surgical procedures.",
                            "Strict safety trials and checks delay new medicines by roughly eight years.",
                            "Resistant infections already surpass annual deaths from HIV and malaria.",
                            "Decades of unnecessary prescribing in clinics and farming drove resistance up.",
                        ],
                        "correctIndex": 3,
                        "explanation": "F 段第三句明确引用世卫组织评估：临床与农业领域长达七十年的滥用和过度处方推高了耐药率并抬升医疗成本（seventy years of misuse and unnecessary prescribing ... pushed resistance upward）；其余三项分别为英国内阁办公室警告、E 段与 A 段内容。",
                    },
                ],
            },
            {
                "kind": "paragraph_writing",
                "title": "第 6 阶收官大考：Task 2 跨学科教育科技 40 分钟盲打通关",
                "taskType": "task2_full",
                "prompt": "六阶 60 课终极写作验收（40 分钟无暂停盲打）：In many countries, secondary schools increasingly replace traditional handwritten note-taking and paper textbooks with personal tablets and digital study platforms. Do the advantages of this shift outweigh the disadvantages?",
                "mustUse": ["methodical", "retention", "culminate"],
                "minWords": 250,
                "maxWords": 360,
                "timeLimitMinutes": 40,
                "modelParagraph": "Secondary schools around the world are increasingly replacing printed textbooks and paper notebooks with personal tablets running adaptive learning platforms. Although unsupervised screen access creates real distraction risks for teenagers, I firmly believe that the personalised feedback and educational equity provided by structured classroom technology substantially outweigh these manageable drawbacks.\n\nAdmittedly, giving internet-connected tablets to adolescents introduces genuine problems whenever schools neglect sensible boundaries. Frequent social messages can break student concentration during challenging lessons, while passive tapping through prepared slides may weaken the deeper memory processing linked to handwriting key summaries, alongside causing mild eye tiredness after long afternoon classes. Nevertheless, these risks remain controllable when schools block entertainment applications on campus networks and preserve pen-and-paper drafting for core mathematics steps and essay outlines.\n\nMore importantly, such manageable hurdles are strongly outweighed by the diagnostic and accessibility gains of modern study software. Unlike static printed workbooks that push thirty students of varying ability at the same fixed pace, adaptive platforms conduct methodical checks on each learner's quiz answers and schedule spaced review right before forgetting occurs. Such targeted feedback strengthens long-term memory retention for struggling pupils while letting faster peers explore interactive science simulations independently. Furthermore, digital textbooks remove heavy schoolbags and allow underfunded rural schools to update scientific content immediately without waiting years for costly print editions. When paired with attentive teacher guidance, these structured digital routines culminate in narrower urban-rural learning gaps and stronger independent study habits across diverse classrooms.\n\nIn conclusion, provided educators enforce clear screen rules and retain selective handwriting practice, the personalised retention benefits and broader resource equality delivered by tablet platforms far outweigh their transitional flaws.",
                "checklist": [
                    "准确采用利弊权重题结构：第 2 段客观交代分心与浅阅读两弊端并标注可控，第 3 段拉开优势量级差距",
                    "完整使用 methodical / retention / culminate 且搭配地道自然",
                    "交卷前完成最后 3 分钟倒序语法排雷，四段顶格空行排版清晰，总词数达 250–360 词",
                ],
                "source": self_src("L6.8_d8"),
            },
        ],
        "optionalSearchKeywords": ["雅思全真模考生物钟", "四维错因诊断法", "睡眠与间隔重复记忆巩固"],
        "source": self_src("L6.8"),
    },
]


def run_preflight() -> int:
    """Comprehensive local pre-flight check on STAGE_6_V71_LESSONS against all V7.1 quality gates."""
    root = Path(__file__).resolve().parents[3]
    sys.path.insert(0, str(root / "scripts" / "resources" / "quality"))
    sys.path.insert(0, str(root / "scripts"))

    import lint_content  # type: ignore
    from extract_items import en_prose_of  # type: ignore
    from objective_metrics import (  # type: ignore
        eval_text_cefr,
        find_node_bin,
        ipa_primary_stress_index,
        load_cefr_map,
        load_cmudict,
        uk_to_us_candidates,
    )
    from qlib import QUALITY_DIR, count_en_words, load_json, split_sentences  # type: ignore

    cmu = load_cmudict()
    cefr = load_cefr_map()
    wl = load_json(QUALITY_DIR / "affix_whitelist.json")
    prefixes = {p.rstrip("-").lower() for p in wl["prefixes"]}
    suffixes = {s.lstrip("-").lower() for s in wl["suffixes"]}
    roots = {r.lower() for r in wl["roots"]}
    known_words = set(cmu.keys()) | set(cefr.keys())

    # Load approved listening lexicon
    ll_path = root / "scripts" / "resources" / "build" / "listening_lexicon_approved.json"
    ll_data = load_json(ll_path)
    approved_listening_words = set()
    for sc in ll_data.get("scenes", []):
        for it in sc.get("items", []):
            w = (it.get("word") or "").strip().lower()
            if w:
                approved_listening_words.add(w)
            for a in it.get("answers", []):
                al = (a or "").strip().lower()
                if al:
                    approved_listening_words.add(al)

    # Extract L-BANNED regex dynamically from scripts/lint_content.py (never hardcoding literals here)
    lc_text = (root / "scripts" / "lint_content.py").read_text(encoding="utf-8")
    m_br = re.search(r'banned_re\s*=\s*re\.compile\(\s*r"([^"]+)"\s*\)', lc_text)
    banned_re = re.compile(m_br.group(1)) if m_br else None

    baseline_pack = load_json(root / "web" / "public" / "packs" / "v6" / "stage_6.json")
    baseline_meta = {l["lessonId"]: l for l in baseline_pack["lessons"]}

    errors: List[str] = []
    harper_records: List[Dict[str, str]] = []
    mr_wcs: List[int] = []
    sent_lens: List[int] = []
    cefr_pass = 0
    cefr_total = 0

    mcq_groups: Dict[tuple, List[Dict[str, Any]]] = {}
    tfng_counter: Counter = Counter()
    paren_re = re.compile(r"（[^）]{2,}）|\([^)]{2,}\)")
    hint_re = re.compile(r"\(\s*Hint\s*:|（\s*Hint\s*[：:]|找[^，。；\n\"']{0,12}原词", re.I)
    tfng_leak_re = re.compile(
        r"\b(TRUE|FALSE|NOT\s+GIVEN)\b|选\s*(TRUE|FALSE|NG)|还算不算没提|终极绝对词检验|终极强加比较检验",
        re.I,
    )
    m_leg = re.search(r'legacy_re\s*=\s*re\.compile\(\s*r"([^"]+)"\s*\)', lc_text)
    legacy_re = re.compile(m_leg.group(1)) if m_leg else None
    allowed_licenses = {
        "CC0", "CC0-1.0", "CC BY", "CC-BY-4.0", "CC BY 4.0",
        "CC BY-SA", "CC-BY-SA-4.0", "CC BY-SA 4.0",
        "MIT", "Apache-2.0", "Public-Domain", "公有领域", "CEFR-J-Citation",
    }

    def add_mcq(cat: str, item_id: str, prompt: str, opts: List[str], ci: int) -> None:
        if not (0 <= ci < len(opts)):
            errors.append(f"[MCQ] {item_id}: invalid correctIndex {ci}")
            return
        mcq_groups.setdefault((cat, len(opts)), []).append(
            {"id": item_id, "prompt": prompt, "options": opts, "ci": ci}
        )
        for oi, o in enumerate(opts):
            if paren_re.search(o):
                errors.append(f"[L-PAREN] {item_id}#opt{oi}: {o!r}")
        if hint_re.search(prompt):
            errors.append(f"[L-HINT] {item_id}: {prompt!r}")

    def check_source(item_id: str, obj: Dict[str, Any]) -> None:
        src = obj.get("source")
        if isinstance(src, str):
            src = obj.get("contentSource")
        if not isinstance(src, dict):
            errors.append(f"[L-SRC] {item_id}: missing structured source/contentSource")
            return
        lic = str(src.get("license") or "")
        origin = str(src.get("origin") or "")
        if not origin or lic not in allowed_licenses:
            errors.append(f"[L-SRC] {item_id}: invalid origin={origin!r} license={lic!r}")
        if origin != "self_generated" and not (src.get("url") or src.get("id")):
            errors.append(f"[L-SRC] {item_id}: external source missing url/id")

    def add_harper(rec_id: str, *vals: Any) -> None:
        for idx, txt in enumerate(en_prose_of(*vals)):
            harper_records.append({"id": f"{rec_id}#t{idx}", "text": txt})

    def norm_sent(raw: str) -> str:
        return " ".join(raw.strip().rstrip(".?!").split()).lower()

    # Check own source file for L-BANNED, and lesson payload for L-STAGE
    own_text = Path(__file__).read_text(encoding="utf-8")
    if banned_re:
        for m in banned_re.finditer(own_text):
            errors.append(f"[L-BANNED] literal match in file: {m.group(0)!r}")
    lessons_json = json.dumps(STAGE_6_V71_LESSONS, ensure_ascii=False)
    if legacy_re:
        for m in legacy_re.finditer(lessons_json):
            errors.append(f"[L-STAGE] legacy wording match: {m.group(0)!r}")

    # Load upstream_refs if present for L-UPSTREAM
    up_path = root / "scripts" / "resources" / "fetch" / "cache" / "upstream" / "upstream_refs.json"
    up_pairs = set()
    up_ew: List[str] = []
    if up_path.exists():
        up_refs = load_json(up_path)
        up_pairs = {tuple(p) for p in up_refs.get("my_ielts_pairs", [])}
        up_ew = up_refs.get("earthworm_sentences", [])

    def norm_up(s: str) -> str:
        return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9' ]+", " ", (s or "").lower().replace("’", "'"))).strip()

    def tok_jacc(a: str, b: str) -> float:
        sa, sb = set(a.split()), set(b.split())
        return (len(sa & sb) / len(sa | sb)) if sa and sb else 0.0

    total_drills = 0
    for l in STAGE_6_V71_LESSONS:
        lid = l["lessonId"]
        base = baseline_meta.get(lid)
        if not base:
            errors.append(f"[META] unexpected lessonId {lid}")
        else:
            for k in ("order", "skillTag", "arenaJumpModule", "estimatedMinutes", "practiceMinutes"):
                if l.get(k) != base.get(k):
                    errors.append(f"[META] {lid}.{k}: {l.get(k)!r} != baseline {base.get(k)!r}")
            if len(l["scaffoldedDrills"]) < len(base["scaffoldedDrills"]):
                errors.append(f"[DRILLS] {lid}: {len(l['scaffoldedDrills'])} < baseline {len(base['scaffoldedDrills'])}")

        check_source(lid, l)
        glossed = {v["word"].strip().lower() for v in l["vocabWords"]}
        for seg in l["microReading"]["segments"]:
            if seg.get("vocabWord"):
                glossed.add(seg["vocabWord"].strip().lower())

        # 1. Vocab syllables, stress, morpheme whitelist
        for v in l["vocabWords"]:
            w = v["word"].strip().lower()
            if "".join(v["syllables"]).lower() != w.replace("-", "").replace("'", ""):
                errors.append(f"[SYL-JOIN] {lid} {w}: {v['syllables']}")
            variants = []
            for c in uk_to_us_candidates(w):
                if c in cmu:
                    variants.extend(cmu[c])
            if not variants:
                errors.append(f"[CMU-MISS] {lid} {w}: not in cmudict")
            else:
                if len(v["syllables"]) not in {x[0] for x in variants}:
                    errors.append(f"[SYL] {lid} {w}: {len(v['syllables'])} vs {sorted({x[0] for x in variants})}")
                idx = ipa_primary_stress_index(v["phonetic"])
                if idx is not None and idx not in {x[1] for x in variants}:
                    errors.append(f"[STRESS] {lid} {w}: ipa={v['phonetic']} idx={idx} vs {sorted({x[1] for x in variants})}")
            head = re.split(r"➔|→|=>", v["morphemeTip"], maxsplit=1)[0]
            if "+" in head:
                cleaned = re.sub(r"（[^）]*）|\([^)]*\)", "", head)
                toks = [
                    re.findall(r"[A-Za-z]+", p)[-1].lower()
                    for p in cleaned.split("+")
                    if re.findall(r"[A-Za-z]+", p)
                ]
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
                            errors.append(f"[MORPH] {lid} {w}: disallowed {tok!r} in {toks}")

        # 2. Slides & quickCheck
        for s in l["slides"]:
            ve = s["visualExample"]["sentence"]
            qc = s["quickCheck"]
            opts = qc["options"]
            ci = qc["correctIndex"]
            add_mcq("quickCheck", f"{lid}#{s['slideId']}", qc["question"], opts, ci)
            c_opt = opts[ci] if 0 <= ci < len(opts) else ""
            qc_en = [c_opt] if (c_opt and c_opt[0].isupper() and c_opt.rstrip()[-1:] in ".?!") else []
            add_harper(f"{lid}/{s['slideId']}", ve, qc_en)
            for h in s["visualExample"].get("highlights", []):
                if h["role"] not in {"subject", "verb", "object", "modifier", "signal"}:
                    errors.append(f"[HIGHLIGHT] {lid}/{s['slideId']}: invalid role {h['role']!r}")

        # 3. microReading WC, CEFR, roles, source, comprehensionCheck
        mr = l["microReading"]
        check_source(f"{lid}/microReading", mr)
        segs = mr["segments"]
        roles = {seg["grammarRole"] for seg in segs}
        if not {"subject", "verb", "modifier"}.issubset(roles):
            errors.append(f"[MR-ROLES] {lid}: missing core roles {roles}")
        if sum(1 for seg in segs if seg.get("isTargetVocab")) < 3:
            errors.append(f"[MR-VOCAB] {lid}: <3 target vocab")
        mr_text = " ".join(seg["text"] for seg in segs)
        mr_wc = count_en_words(mr_text)
        mr_wcs.append(mr_wc)
        if not (800 <= mr_wc <= 900):
            errors.append(f"[L-WC] {lid} microReading={mr_wc} outside [800, 900]")
        for sent in split_sentences(mr_text):
            wc = count_en_words(sent)
            if wc > 0:
                sent_lens.append(wc)
        res_mr = eval_text_cefr(mr_text, "B2", cefr, glossed)
        cefr_total += 1
        if res_mr["unglossedOorRatio"] <= 0.05:
            cefr_pass += 1
        else:
            errors.append(
                f"[CEFR] {lid}/microReading: {res_mr['unglossedOorRatio']*100:.2f}% > 5% ({res_mr['uniqueUnglossed']})"
            )
        cc = mr["comprehensionCheck"]
        add_mcq("comprehensionCheck", f"{lid}#microReading", cc["question"], cc["options"], cc["correctIndex"])
        add_harper(f"{lid}/mr", mr_text, cc["options"])

        # 4. Drills
        has_audio_cue = False
        for d_idx, d in enumerate(l["scaffoldedDrills"]):
            total_drills += 1
            k = d["kind"]
            did = f"{lid}#d{d_idx}:{k}"
            check_source(did, d)
            for field in ("prompt", "zhPrompt", "statement", "template", "sentenceTemplate"):
                val = d.get(field)
                if isinstance(val, str) and hint_re.search(val):
                    errors.append(f"[L-HINT] {did}:{field}: {val!r}")

            if k == "speaking_short_shadow":
                add_harper(did, [ss["en"] for ss in d["shortSentences"]])
            elif k == "dual_mode_sentence_builder":
                if len(d["chunks"]) < 4:
                    errors.append(f"[SB] {did}: <4 chunks")
                if norm_sent(" ".join(d["chunks"])) != norm_sent(d["fullSentence"]):
                    errors.append(f"[SB-JOIN] {did}: chunks != fullSentence")
                for c_type, clist in (("chunk", d["chunks"]), ("distractor", d.get("distractorChunks", []))):
                    for ci_idx, ct in enumerate(clist):
                        s_ct = ct.strip()
                        if not s_ct:
                            continue
                        ft = re.split(r"[\s/]+", s_ct)[0].strip("“”\"'()[]")
                        fc = ft.rstrip(",.;:!?")
                        if s_ct[0].isupper() and ft not in lint_content.PROPER_NOUN_PREFIXES and fc not in lint_content.PROPER_NOUN_PREFIXES:
                            errors.append(f"[L-CHUNK] {did} {c_type}[{ci_idx}] cap {ft!r}")
                        if s_ct[-1] in {".", "?", "!"}:
                            errors.append(f"[L-CHUNK] {did} {c_type}[{ci_idx}] trailing punct {s_ct[-1]!r}")
                if up_ew:
                    ns = norm_up(d["fullSentence"])
                    best = max((tok_jacc(ns, u) for u in up_ew), default=0.0)
                    if best >= 0.70:
                        errors.append(f"[L-UPSTREAM] {did}: earthworm jacc={best:.2f}")
                add_harper(did, d["fullSentence"])
            elif k == "paraphrase_reflex":
                if len(d["pairs"]) != 4:
                    errors.append(f"[PARA] {did}: expected 4 pairs")
                for pair in d["pairs"]:
                    a, b = norm_up(pair["stem"]), norm_up(pair["paraphrase"])
                    if (min(a, b), max(a, b)) in up_pairs:
                        errors.append(f"[L-UPSTREAM] {did}: pair overlap {a!r} <-> {b!r}")
            elif k == "sentence_dictation":
                has_audio_cue = True
                tip = d.get("phoneticTip", "")
                for i, w in enumerate(d["expectedWords"]):
                    if f"[{i}]" not in d["template"]:
                        errors.append(f"[SD] {did}: missing [{i}]")
                    if lint_content.contains_word_ci(tip, w) or any(
                        len(vf) >= 4 and lint_content.contains_word_ci(tip, vf)
                        for vf in lint_content.word_variants(w)
                    ):
                        errors.append(f"[L-LEAK] {did}: phoneticTip leaks {w!r}")
                add_harper(did, d["speakText"])
            elif k == "guided_listening_cloze":
                has_audio_cue = True
                gtip = d.get("grammarTip", "")
                for w in d["answers"]:
                    if any(len(vf) >= 4 and lint_content.contains_word_ci(gtip, vf) for vf in lint_content.word_variants(w)):
                        errors.append(f"[L-LEAK] {did}: grammarTip leaks {w!r}")
                add_harper(did, d["speakText"])
            elif k == "gap_completion":
                if d.get("source") == "listening":
                    has_audio_cue = True
                    script_txt = " ".join(t["text"] for t in d.get("audioScript", []))
                    add_harper(did, d.get("template"), [t["text"] for t in d.get("audioScript", [])])
                    for bi, acc in enumerate(d["answers"]):
                        if f"[{bi}]" not in d["template"]:
                            errors.append(f"[GAP] {did}: missing [{bi}]")
                        for ans in acc:
                            if len(ans.split()) > 1:
                                errors.append(f"[GAP-WC] {did}: multi-word answer {ans!r}")
                            if ans.lower() not in approved_listening_words:
                                errors.append(f"[LL-MISS] {did}: {ans!r} not in listening_lexicon_approved.json")
                            if ans not in script_txt:
                                errors.append(f"[L-ANS] {did}: {ans!r} not verbatim in audioScript")
                            if len(ans) >= 4 and lint_content.contains_word_ci(d["template"], ans):
                                errors.append(f"[L-LEAK] {did}: template leaks {ans!r}")
                elif d.get("source") == "reading":
                    ptxt = d.get("passage", "")
                    res_p = eval_text_cefr(ptxt, "B2", cefr, glossed)
                    cefr_total += 1
                    if res_p["unglossedOorRatio"] <= 0.05:
                        cefr_pass += 1
                    else:
                        errors.append(f"[CEFR] {did}: {res_p['unglossedOorRatio']*100:.2f}% > 5%")
                    add_harper(did, ptxt, d.get("template"))
            elif k == "mcq_single":
                has_audio_cue = True
                add_harper(did, [t["text"] for t in d.get("audioScript", [])])
                for qi, q in enumerate(d["questions"]):
                    add_mcq("mcq_single", f"{did}:q{qi}", q["prompt"], q["options"], q["correctIndex"])
                    add_harper(f"{did}:q{qi}", q["prompt"], q["options"])
            elif k == "tfng_guided":
                tfng_counter[d["answer"]] += 1
                res_t = eval_text_cefr(d["passageSnippet"], "B2", cefr, glossed)
                cefr_total += 1
                if res_t["unglossedOorRatio"] <= 0.05:
                    cefr_pass += 1
                else:
                    errors.append(f"[CEFR] {did}: {res_t['unglossedOorRatio']*100:.2f}% > 5% ({res_t['uniqueUnglossed']})")
                hint = d.get("step1Hint", "")
                if tfng_leak_re.search(hint):
                    errors.append(f"[L-LEAK] {did}: step1Hint leaks direction")
                ev_words = re.findall(r"[A-Za-z]{3,}", d.get("evidencePhrase", ""))
                for j in range(len(ev_words) - 1):
                    bg = f"{ev_words[j]} {ev_words[j + 1]}"
                    if bg.lower() in hint.lower():
                        errors.append(f"[L-LEAK] {did}: step1Hint copies bigram {bg!r}")
                add_harper(did, d["passageSnippet"], d["statement"])
            elif k == "svo_spotter":
                if "请仅点选" not in d.get("prompt", "") or "不含冠词与修饰词" not in d.get("prompt", ""):
                    errors.append(f"[SVO] {did}: prompt missing strict single-head-word instruction")
                for tidx in d["targetIndices"]:
                    if not (0 <= tidx < len(d["tokens"])):
                        errors.append(f"[SVO] {did}: index {tidx} out of range")
                add_harper(did, " ".join(d["tokens"]))
            elif k == "reading_endurance_sprint":
                ptxt = " ".join(p["text"] for p in d["paragraphs"])
                pwc = count_en_words(ptxt)
                if not (750 <= pwc <= 860):
                    errors.append(f"[SPRINT-WC] {did}: {pwc} outside [750, 860]")
                if d.get("timeLimitSeconds") != 1200:
                    errors.append(f"[SPRINT-TIME] {did}: expected 1200s")
                if not (13 <= len(d["questions"]) <= 15):
                    errors.append(f"[SPRINT-Q] {did}: {len(d['questions'])} questions")
                for sent in split_sentences(ptxt):
                    wc = count_en_words(sent)
                    if wc > 0:
                        sent_lens.append(wc)
                res_s = eval_text_cefr(ptxt, "B2", cefr, glossed)
                cefr_total += 1
                if res_s["unglossedOorRatio"] <= 0.05:
                    cefr_pass += 1
                else:
                    errors.append(
                        f"[CEFR] {did}: {res_s['unglossedOorRatio']*100:.2f}% > 5% ({res_s['uniqueUnglossed']})"
                    )
                add_harper(did, [p["text"] for p in d["paragraphs"]])
                for q in d["questions"]:
                    sk = q["subKind"]
                    qid = f"{did}:{q['qId']}"
                    if sk == "tfng":
                        tfng_counter[q["answer"]] += 1
                        add_harper(qid, q["statement"])
                    elif sk == "gap":
                        if q.get("wordLimit") != "ONE WORD ONLY":
                            errors.append(f"[GAP-LIMIT] {qid}: use ONE WORD ONLY, got {q.get('wordLimit')!r}")
                        for ans in q.get("acceptedAnswers", []):
                            if len(ans.split()) > 1:
                                errors.append(f"[L-ANS] {qid}: >1 word {ans!r}")
                            if ans not in ptxt:
                                errors.append(f"[L-ANS] {qid}: {ans!r} not verbatim in passage")
                            if len(ans) >= 4 and lint_content.contains_word_ci(q["promptTemplate"], ans):
                                errors.append(f"[L-LEAK] {qid}: promptTemplate leaks {ans!r}")
                        add_harper(qid, q["promptTemplate"])
                    elif sk == "mcq":
                        add_mcq("endurance_mcq", qid, q["prompt"], q["options"], q["correctIndex"])
                        add_harper(qid, q["prompt"], [o for o in q["options"] if o and o[0].isupper()])
                    elif sk == "heading":
                        add_mcq("endurance_heading", qid, q.get("paragraphLabel", ""), q["options"], q["correctIndex"])
                        add_harper(qid, [o for o in q["options"] if o and o[0].isupper()])
            elif k == "paragraph_writing":
                mw = count_en_words(d["modelParagraph"])
                if not (d["minWords"] <= mw <= d["maxWords"]):
                    errors.append(f"[WRIT-WC] {did}: modelParagraph={mw} outside [{d['minWords']}, {d['maxWords']}]")
                for mu in d["mustUse"]:
                    if not lint_content.contains_word_ci(d["modelParagraph"], mu):
                        errors.append(f"[WRIT-MUST] {did}: modelParagraph missing mustUse {mu!r}")
                add_harper(did, d["modelParagraph"])

        if not has_audio_cue:
            errors.append(f"[AUDIO] {lid}: no listening cue for build_audio_sprite.py --all")

    # 5. Check L-LEN, L-LEN2, L-POS per MCQ category
    thresholds_by_n = {4: 0.35, 3: 0.43, 6: 0.35}
    for (cat, n), grp in sorted(mcq_groups.items()):
        strict_longest = 0
        pos_cnt = Counter(it["ci"] for it in grp)
        for it in grp:
            cl = len(it["options"][it["ci"]])
            dl = [len(o) for j, o in enumerate(it["options"]) if j != it["ci"]]
            if cl > max(dl):
                strict_longest += 1
            med = statistics.median(dl)
            if cat != "endurance_heading" and med > 0 and (cl / med) > 1.30 + 1e-9:
                errors.append(f"[L-LEN2] {it['id']}: {cl}/{med:.1f}={cl/med:.2f} > 1.30")
        if cat != "endurance_heading":
            thr = thresholds_by_n.get(n, 1.0 / n + 0.10)
            if strict_longest / len(grp) > thr:
                errors.append(f"[L-LEN] {cat}({n}): {strict_longest}/{len(grp)} > {thr:.0%}")
            for pos in range(n):
                pct = pos_cnt[pos] / len(grp)
                if pct < 0.15 or pct > 0.40:
                    errors.append(f"[L-POS] {cat}({n}) pos {pos}: {pos_cnt[pos]}/{len(grp)} ({pct:.1%}) outside [15%, 40%]")

    # 6. Check L-TFNG
    tfng_tot = sum(tfng_counter.values())
    for lbl in ("TRUE", "FALSE", "NOT GIVEN"):
        pct = tfng_counter[lbl] / max(tfng_tot, 1)
        if pct < 0.25 or pct > 0.42:
            errors.append(f"[L-TFNG] {lbl}: {tfng_counter[lbl]}/{tfng_tot} ({pct:.1%}) outside [25%, 42%]")

    # 7. Check L-WC median & sentence length median
    mr_med = statistics.median(mr_wcs)
    sl_med = statistics.median(sent_lens)
    if not (800 <= mr_med <= 900):
        errors.append(f"[L-WC] Stage 6 median={mr_med} outside [800, 900]")
    if sl_med < 23:
        errors.append(f"[GRADIENT] Stage 6 sentenceLength median={sl_med} < 23 (Stage 3 baseline)")

    # 8. Run Harper British on all extracted English prose
    proc = subprocess.run(
        [find_node_bin(), str(QUALITY_DIR / "harper_check.mjs")],
        input=json.dumps(harper_records, ensure_ascii=False),
        capture_output=True,
        text=True,
        check=True,
    )
    hres = json.loads(proc.stdout)
    for iss in hres.get("issues", []):
        errors.append(
            f"[HARPER] {iss['id']}: {iss['kind']} -> {iss['message']} ({iss.get('problemText')!r} -> {iss.get('suggestions')})"
        )

    print(
        f"Stage 6 V7.1 Preflight: lessons={len(STAGE_6_V71_LESSONS)}, drills={total_drills} (>=51), "
        f"CEFR={cefr_pass}/{cefr_total} passing <=5%"
    )
    print(f"  microReading WC: {mr_wcs} (median={mr_med:.1f}, target 800-900)")
    print(f"  sentenceLength median: {sl_med:.1f} words (target >=23)")
    print(f"  TFNG dist (total={tfng_tot}): {dict(tfng_counter)}")
    for (cat, n), grp in sorted(mcq_groups.items()):
        pc = Counter(it["ci"] for it in grp)
        sl = sum(
            1
            for it in grp
            if len(it["options"][it["ci"]]) > max(len(o) for j, o in enumerate(it["options"]) if j != it["ci"])
        )
        print(f"  MCQ {cat}({n} opts, n={len(grp)}): pos={dict(sorted(pc.items()))}, strictLongest={sl}/{len(grp)}")
    print(f"  Harper British: checked={hres['checkedCount']}, issues={hres['totalIssues']}")
    if errors:
        print(f"  ERRORS ({len(errors)}):")
        for e in errors:
            print("   ", e)
        return 1
    print("  ALL STAGE 6 V7.1 PREFLIGHT CHECKS PASSED (0 errors)!")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_preflight())

