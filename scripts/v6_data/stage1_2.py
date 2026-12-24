# -*- coding: utf-8 -*-
"""IELTS Pilot V6 — Self-Contained Interactive Curriculum Data: Stage 1 (L1.1–L1.8) & Stage 2 (L2.1–L2.12).

Stage 1 (order 1–8, stage_1): 语音、音节与简单句破冰期 ——「打通连读辨音、切碎长词、一眼揪出句子脊椎骨」
Stage 2 (order 9–20, stage_2): 学术复合句全图谱与五大生活听力场景期 ——「剥穿 20~30 词嵌套复合句、吃透五大高频生存场景」
"""

from __future__ import annotations

LESSONS_STAGE_1_2_V6: list[dict] = [
    # =========================================================================
    # STAGE 1: 语音、音节与简单句破冰期 (L1.1 – L1.8, order 1–8)
    # =========================================================================
    {
        "lessonId": "L1.1",
        "stageId": "stage_1",
        "order": 1,
        "skillTag": "listening",
        "title": "听说语音底盘：连读失爆、重音移位与 -s / -ed 尾音辨析",
        "subtitle": "破解中国考生“看词全认识、一听成糊音”的三大语音盲区，打通听说第一公里",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.01 语境冠词、连读弱读与 -s/-ed 尾音初识 25 词跟打/听写",
        "slides": [
            {
                "slideId": "L1.1_s1",
                "badge": "语音破冰 1/3",
                "headline": "为什么每个词都背过，老外连起来读却像“外星语”？",
                "explanation": "中国学生习惯把单词一颗颗蹦出来（pick · it · up），但英语母语者说话像“连笔字”！考场最核心的两条语流铁律：①【辅元连读】：前词以辅音结尾、后词以元音开头时，直接拼成一个音节（如 pick an option 读作 pi-ka-nop-tion）；②【失去爆破】：当 /p, b, t, d, k, g/ 撞上另一个辅音时，只做口型停顿半拍而不喷气（如 next day 里的 t 只憋住不读出来）！",
                "visualExample": {
                    "sentence": "Students pick up an application pack at the front desk.",
                    "highlights": [
                        {"text": "Students", "role": "subject", "label": "主语"},
                        {"text": "pick up an", "role": "signal", "label": "辅元连读(pi-ku-pan)"},
                        {"text": "application pack", "role": "object", "label": "宾语"},
                        {"text": "front desk", "role": "signal", "label": "t 遇 d 失去爆破(fron_desk)"},
                    ],
                    "zhTranslation": "学生们在前台领取一份申请资料包。"
                },
                "quickCheck": {
                    "question": "在雅思听力原速音频里，“an English advisor” 听起来最接近哪种切分节奏？",
                    "options": [
                        "a-nEng-li-shad-vi-sor 辅元连读成顺滑语流",
                        "an-Eng-lish-ad-vi-sor 三个词之间逐个停顿断开读",
                        "an-En-lish-a-vi-sor 吞掉词中全部辅音字母"
                    ],
                    "correctIndex": 0,
                    "why": "an 的尾辅音 /n/ 会自动贴上下一个词开头的元音 /ɪ/，English 的尾音 /ʃ/ 又会贴上 advisor 开头的 /ə/，形成 a-nEng-li-shad-vi-sor 的丝滑连读语流，而非逐词停顿或吞掉词中正常发音的辅音。"
                }
            },
            {
                "slideId": "L1.1_s2",
                "badge": "语音破冰 2/3",
                "headline": "功能词“隐身术”与派生词重音大挪移",
                "explanation": "英语是【重音计时节奏】语言：实义词（名词、核心动词、形容词）读得重而清晰，而语法小词（a / an / of / to / for / and）会被严重压缩成极轻极短的央元音 /ə/（比如 a cup of tea 读作 ə-CUP-əv-TEA）。同时要高度警惕同根词的【重音移位】：PHO·to·graph（重音在首）变成 pho·TOG·ra·phy（重音跳到中间 tog），没听过重音移位考场根本认不出是熟词！",
                "visualExample": {
                    "sentence": "A keen club member recorded a dialogue on photography.",
                    "highlights": [
                        {"text": "A keen club member", "role": "subject", "label": "A 弱读为 /ə/"},
                        {"text": "recorded", "role": "verb", "label": "核心动作(重读)"},
                        {"text": "a dialogue", "role": "object", "label": "宾语"},
                        {"text": "on photography", "role": "signal", "label": "重音移位 pho·TOG·ra·phy"},
                    ],
                    "zhTranslation": "一位热心的社团成员录制了一段关于摄影的对话。"
                },
                "quickCheck": {
                    "question": "听力词汇 pronunciation（发音）不仅重音后移，拼写更是高频陷阱！下面哪个拼写完全正确？",
                    "options": [
                        "pronounciation",
                        "pronuncation",
                        "pronunciation"
                    ],
                    "correctIndex": 2,
                    "why": "动词是 pronounce（含 oun），但变名词后重音移位至 /prəˌnʌnsiˈeɪʃn/，中间音节缩减为 nun（没有字母 o），后面保留 ci-a-tion；误多写 o 成 pronounciation 或漏写 i 成 pronuncation 均判零分！"
                }
            },
            {
                "slideId": "L1.1_s3",
                "badge": "考场必杀 3/3",
                "headline": "决定 0.5 分生死的尾巴：-s 与 -ed 的三种变音规律",
                "explanation": "为什么你总漏听过去时 -ed 和复数 -s？因为它们会根据前一个音“变色”！以过去式 -ed 为例：① 清辅音后读轻促的 **/t/**（如 booked / checked，极易在后面辅音前失爆隐身）；② 浊辅音或元音后读 **/d/**（如 stayed / confirmed）；③ 只有遇到 **/t/ 或 /d/ 结尾**时，才会多读出一个清晰音节 **/ɪd/**（如 `rented / guided / recorded`——听力考 a guided tour 时，这个 /ɪd/ 绝对听得见，千万别漏写 ed）！",
                "visualExample": {
                    "sentence": "Visitors booked a guided tour and practiced local accents.",
                    "highlights": [
                        {"text": "Visitors", "role": "subject", "label": "复数尾音读 /z/"},
                        {"text": "booked", "role": "verb", "label": "清辅音后 -ed 读轻音 /t/"},
                        {"text": "a guided tour", "role": "signal", "label": "d 结尾加 -ed 多读一拍 /ɪd/!"},
                        {"text": "practiced local accents", "role": "object", "label": "-ed 读 /t/ + 复数 -s 读 /s/"},
                    ],
                    "zhTranslation": "游客们预订了一场导览游，并练习了当地口音。"
                },
                "quickCheck": {
                    "question": "录音里导游说 “Every guest joined a guided tour.”，其中 joined 和 guided 的尾音 -ed 分别发什么音？",
                    "options": [
                        "joined 与 guided 尾音都多读一拍 /ɪd/",
                        "joined 尾音读 /d/，guided 多读一拍 /ɪd/",
                        "joined 尾音读 /t/，guided 尾音只读轻音 /d/"
                    ],
                    "correctIndex": 1,
                    "why": "join 以浊鼻音 /n/ 结尾，加 -ed 直接顺滑发 /d/（不增加音节）；guide 以 /d/ 结尾，加 -ed 必须多读一拍 /ɪd/（/ˈɡaɪdɪd/），掌握这条规则再也不会把 guided tour 漏写成 guide tour！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "pronunciation",
                "syllables": ["pro", "nun", "ci", "a", "tion"],
                "morphemeTip": "pro(向前发出) + nun(注意没有字母 o！) + ciation ➔ 单词与句子的标准发音",
                "phonetic": "/prəˌnʌnsiˈeɪʃn/",
                "pos": "n.",
                "zh": "发音，读音"
            },
            {
                "word": "accent",
                "syllables": ["ac", "cent"],
                "morphemeTip": "ac(强调) + cent(唱诵腔调) ➔ 不同地区的说话腔调 ➔ 口音、重音（雅思常含英澳美多国口音）",
                "phonetic": "/ˈæksent/",
                "pos": "n.",
                "zh": "口音，腔调；重音符号"
            },
            {
                "word": "syllable",
                "syllables": ["syl", "la", "ble"],
                "morphemeTip": "syl(合在一起) + la + ble ➔ 一个元音撑起的一拍声音积木 ➔ 音节（注意双写 l）",
                "phonetic": "/ˈsɪləbl/",
                "pos": "n.",
                "zh": "音节"
            },
            {
                "word": "rhythm",
                "syllables": ["rhy", "thm"],
                "morphemeTip": "rhy(流动) + thm ➔ 英语强弱交替的说话节拍与节奏（拼写硬核词：rh 开头 + y + thm！）",
                "phonetic": "/ˈrɪðəm/",
                "pos": "n.",
                "zh": "节奏，韵律，节拍"
            },
            {
                "word": "photography",
                "syllables": ["pho", "tog", "ra", "phy"],
                "morphemeTip": "photo(光影) + graphy(记录术) ➔ 摄影术、摄影课（重音落在第二音节 tog 上！）",
                "phonetic": "/fəˈtɒɡrəfi/",
                "pos": "n.",
                "zh": "摄影，摄影术"
            },
            {
                "word": "dialogue",
                "syllables": ["di", "a", "logue"],
                "morphemeTip": "dia(在两个人之间) + logue(说话) ➔ 双人对话（英式拼作 dialogue，美式亦作 dialog）",
                "phonetic": "/ˈdaɪəlɒɡ/",
                "pos": "n.",
                "zh": "对话，对白"
            },
            {
                "word": "fluent",
                "syllables": ["flu", "ent"],
                "morphemeTip": "flu(像水流一样顺畅，同源 fluid) + ent(形容词) ➔ 说话行云流水的 ➔ 流利的、流畅的",
                "phonetic": "/ˈfluːənt/",
                "pos": "adj.",
                "zh": "流利的，流畅的"
            }
        ],
        "microReading": {
            "title": "Cracking Connected Speech in the Language Lab（语音室连读与节奏破冰记）",
            "segments": [
                {"text": "At the campus audio center,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "new learners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improve", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their English", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pronunciation", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "pronunciation"},
                {"text": "through daily listening drills.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a tutor", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plays", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a short", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dialogue", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dialogue"},
                {"text": "about urban", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "photography", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "photography"},
                {"text": "in a British", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accent.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accent"},
                {"text": "Then,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every student", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "repeats", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "key phrases", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in small practice pairs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Instead of reading single words,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mark", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every stressed", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "syllable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "syllable"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "copy", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the natural sentence", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rhythm", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "rhythm"},
                {"text": "until their speech sounds", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fluent.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "fluent"}
            ],
            "fullZhTranslation": "在校园语音中心，新学员们通过每日听力训练改善他们的英语发音。首先，导师会播放一段带有英式口音的关于城市摄影的简短对话。接着，每位学生在练习小组中跟读关键短语。学生们不再逐个蹦读单词，而是标出每一个重读音节并模仿自然的句子节奏，直到自己的口语听起来流畅自然。",
            "comprehensionCheck": {
                "question": "根据短文，学员们是如何让口语变得流利自然（fluent）的？",
                "options": [
                    "标出每个重读音节并跟读模仿整句的自然说话节奏",
                    "反复孤立朗读单个生词并背诵英式发音的书面语法规则",
                    "先默写城市摄影对话全文再逐词核对词典重音符号"
                ],
                "correctIndex": 0,
                "explanation": "原文最后一句指出 “Instead of reading single words, students mark every stressed syllable and copy the natural sentence rhythm until their speech sounds fluent.”"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【辅元连读 + 重音移位】注意动词短语与不定冠词之间的辅元连读弱读，以及四音节学科名词的重音落在第二音节上。",
                "speakText": "Students pick up an entry form for the photography club.",
                "template": "Students pick up [0] entry form for the [1] club.",
                "expectedWords": ["an", "photography"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【-ed 尾音与复数 -s 听辨】注意清辅音后的过去式词尾 -ed 轻读为 /t/，以 /d/ 结尾的动词加 -ed 多读一拍 /ɪd/，以及句尾名词的清辅音复数词尾 /s/。",
                "speakText": "Visitors booked a guided tour and recorded local accents.",
                "template": "Visitors [0] a [1] tour and recorded local [2].",
                "expectedWords": ["booked", "guided", "accents"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【词性预判：形容词 + 不可数名词】空前有形容词 Clear，空后由 and 并列另一个名词短语 natural rhythm，此处必填单数抽象名词，注意重音后移后的元音弱化拼写。",
                "contextBefore": "Clear",
                "contextAfter": "and natural rhythm help candidates score higher in speaking.",
                "answers": ["pronunciation"],
                "speakText": "Clear pronunciation and natural rhythm help candidates score higher in speaking."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "新学员通过跟读简短对话来改善他们的英语发音。",
                "grammarHint": "先立主谓宾骨架（New learners improve their English pronunciation），再用介词短语（by repeating short dialogues）挂在句尾表方式。",
                "chunks": [
                    "new learners",
                    "improve",
                    "their English pronunciation",
                    "by repeating",
                    "short dialogues"
                ],
                "distractorChunks": ["their English pronounciation", "repeat short dialogues"],
                "fullSentence": "New learners improve their English pronunciation by repeating short dialogues."
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "口语与听力同步破冰——大声跟读下面三句带【辅元连读】与【-ed 过去时尾音】的地道短句：",
                "shortSentences": [
                    {
                        "en": "I picked up an audio guide at the museum entrance.",
                        "zh": "我在博物馆入口领了一个语音导览器。（连读：picked_up_an_audio）"
                    },
                    {
                        "en": "We joined a guided tour and listened to a short dialogue.",
                        "zh": "我们参加了一场导览游，并听了一段简短对话。（尾音：joined /d/ vs guided /ɪd/）"
                    },
                    {
                        "en": "Copying sentence rhythm makes my speaking much more fluent.",
                        "zh": "模仿句子节奏让我的口语流利多了。（重读实词：Copying · rhythm · fluent）"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["英语连读弱读 失去爆破 零基础", "英语过去式 ed 发音规则 三种读法"]
    },

    {
        "lessonId": "L1.2",
        "stageId": "stage_1",
        "order": 2,
        "skillTag": "grammar_vocab",
        "title": "专治单词“又长又臭”：元音切音节法与四大词性后缀",
        "subtitle": "掌握元音切块法与 -tion / -ment / -able / -ive 词性雷达，13 字母长词一眼看穿",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "fsrs_review",
        "star3Homework": "完成本课多音节核心词音节拆解记忆与 FSRS 词库 25 词首次排期",
        "slides": [
            {
                "slideId": "L1.2_s1",
                "badge": "核心概念 1/3",
                "headline": "长单词不是乱码，而是拼在一起的“拼音积木”",
                "explanation": "千万别再“a-c-c-o-m-m-o-d-a-t-i-o-n”这样死背字母表了！英文是表音文字，只要盯住 5 个元音字母（a, e, i, o, u），每个元音带着它前面的辅音切一刀，13 个字母的恐怖长词就会碎成 5 个超好读的小音节：ac · com · mo · da · tion。会读音节，拼写自然就顺着声音写出来了！",
                "visualExample": {
                    "sentence": "Campus accommodation requires an early application.",
                    "highlights": [
                        {"text": "Campus accommodation", "role": "subject", "label": "主语(ac·com·mo·da·tion)"},
                        {"text": "requires", "role": "verb", "label": "核心动词"},
                        {"text": "an early application", "role": "object", "label": "宾语(ap·pli·ca·tion)"},
                    ],
                    "zhTranslation": "校内住宿需要尽早提交申请。"
                },
                "quickCheck": {
                    "question": "按照“跟着发音切音节”的方法，environment（环境）最自然的音节切分是哪一组？",
                    "options": [
                        "env · ir · onm · ent",
                        "en · vir · on · me · nt",
                        "en · vi · ron · ment"
                    ],
                    "correctIndex": 2,
                    "why": "顺着每个元音切分为 en · vi · ron · ment 四块后，不仅一口气就能顺畅读出来，还能清楚提醒第三块是 ron，彻底治好 80% 考生漏写中间字母 n 的老毛病！"
                }
            },
            {
                "slideId": "L1.2_s2",
                "badge": "核心概念 2/3",
                "headline": "名词两大金牌尾巴：-tion 与 -ment",
                "explanation": "就算考场上遇到没背过的长词，只要看一眼尾巴就能猜出它在句子里演什么角色！以 -tion / -sion 或 -ment 结尾的词，99% 都是【名词】（表示某种行为、结果或事物），在句中专门充当【主语】或【宾语】。",
                "visualExample": {
                    "sentence": "Strict requirement protects our natural environment.",
                    "highlights": [
                        {"text": "Strict requirement", "role": "subject", "label": "-ment 名词作主语"},
                        {"text": "protects", "role": "verb", "label": "核心动词"},
                        {"text": "our natural environment", "role": "object", "label": "-ment 名词作宾语"},
                    ],
                    "zhTranslation": "严格的要求保护着我们的自然环境。"
                },
                "quickCheck": {
                    "question": "看到生词 “implementation” 站在句首，虽然不确定具体词义，你能立刻断定它是什么词性吗？",
                    "options": [
                        "名词，带 -tion 后缀且常在句首充当主语核心词",
                        "动词，位于句首第一个位置通常充当核心谓语动作",
                        "副词，放在句首主要用来修饰整句话发生的时间背景"
                    ],
                    "correctIndex": 0,
                    "why": "-tion 是英文最标准的名词后缀，站在句首紧跟谓语动词前，妥妥就是主语核心词！"
                }
            },
            {
                "slideId": "L1.2_s3",
                "badge": "核心概念 3/3",
                "headline": "形容词两大高频尾巴：-able（能…的）与 -ive（有…性质的）",
                "explanation": "看到词尾挂着 -able / -ible（表示“可以…的、值得…的”，如 affordable 买得起的）或者 -ive（表示“具有某种属性”，如 effective 有效的），它们通常是【形容词】，专门站在名词前面给名词“化妆”，自己不单独当主语！（唯一高频特例：alternative 既可作形容词“替代的”，也可直接当名词“替代方案”！）",
                "visualExample": {
                    "sentence": "Solar buses offer an affordable sustainable transport option.",
                    "highlights": [
                        {"text": "Solar buses", "role": "subject", "label": "主语"},
                        {"text": "offer", "role": "verb", "label": "核心动词"},
                        {"text": "affordable sustainable", "role": "modifier", "label": "双 -able 形容词修饰"},
                        {"text": "transport option", "role": "object", "label": "宾语核心名词"},
                    ],
                    "zhTranslation": "太阳能公交车提供了一种实惠且可持续的出行选择。"
                },
                "quickCheck": {
                    "question": "在短语 “an effective requirement” 中，哪一个词才是被修饰的核心名词？",
                    "options": [
                        "带 -ive 后缀位于中间位置的 effective",
                        "带 -ment 后缀位于短语末尾的 requirement",
                        "位于最前端引出整个名词结构的冠词组合 an effective"
                    ],
                    "correctIndex": 1,
                    "why": "effective 带 -ive 尾巴是形容词（“有效的”），用来修饰后面带 -ment 尾巴的核心名词 requirement（“要求”）。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "accommodation",
                "syllables": ["ac", "com", "mo", "da", "tion"],
                "morphemeTip": "ac(去) + commod(便利空间) + ation(名词尾巴) ➔ 住宿空间（牢记：双写 c 和 m，且不可数！）",
                "phonetic": "/əˌkɒməˈdeɪʃn/",
                "pos": "n.",
                "zh": "住宿，膳宿（不可数名词）"
            },
            {
                "word": "application",
                "syllables": ["ap", "pli", "ca", "tion"],
                "morphemeTip": "ap + plic(折叠/投递表格) + ation(名词尾巴) ➔ 递交上去的申请表、申请",
                "phonetic": "/ˌæplɪˈkeɪʃn/",
                "pos": "n.",
                "zh": "申请，申请表；应用"
            },
            {
                "word": "environment",
                "syllables": ["en", "vi", "ron", "ment"],
                "morphemeTip": "en(在…里) + viron(环绕四周) + ment(名词尾巴) ➔ 环绕我们的自然与生活环境（别漏写中间 n！）",
                "phonetic": "/ɪnˈvaɪrənmənt/",
                "pos": "n.",
                "zh": "环境，自然环境"
            },
            {
                "word": "requirement",
                "syllables": ["re", "quire", "ment"],
                "morphemeTip": "require(要求/需要) + ment(名词尾巴) ➔ 硬性要求、必要条件",
                "phonetic": "/rɪˈkwaɪəmənt/",
                "pos": "n.",
                "zh": "要求，必要条件"
            },
            {
                "word": "affordable",
                "syllables": ["af", "ford", "a", "ble"],
                "morphemeTip": "afford(买得起/承担得起) + able(能够…的) ➔ 价格亲民的、负担得起的",
                "phonetic": "/əˈfɔːdəbl/",
                "pos": "adj.",
                "zh": "负担得起的，价格实惠的"
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "sus(在下面撑住) + tain(保持) + able(能…的) ➔ 能长久维持不枯竭的 ➔ 可持续的",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，环保长效的"
            },
            {
                "word": "effective",
                "syllables": ["ef", "fec", "tive"],
                "morphemeTip": "effect(效果) + ive(形容词尾巴) ➔ 能真正产生效果的 ➔ 有效的",
                "phonetic": "/ɪˈfektɪv/",
                "pos": "adj.",
                "zh": "有效的，起作用的"
            },
            {
                "word": "alternative",
                "syllables": ["al", "ter", "na", "tive"],
                "morphemeTip": "源自拉丁语 alternus（轮流的、另一选择的，与词根 alter『另一个』同源）+ 形容词后缀 -ative，与 native 无关",
                "phonetic": "/ɔːlˈtɜːnətɪv/",
                "pos": "n.",
                "zh": "替代方案，备选办法（亦可作 adj.）"
            }
        ],
        "microReading": {
            "title": "Finding Student Housing（挑选大学环保宿舍攻略）",
            "segments": [
                {"text": "Finding", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "affordable", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "affordable"},
                {"text": "accommodation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "accommodation"},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an urgent", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "requirement", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "requirement"},
                {"text": "for international students", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in big cities.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Every spring,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "early applicants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "complete", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an online", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "application", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "application"},
                {"text": "before May.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Many modern dormitories", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "use", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "effective", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "effective"},
                {"text": "solar heating", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to build", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sustainable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "campus", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "environment.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "environment"},
                {"text": "Shared flats", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "near subway lines", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also provide", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a practical", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "alternative", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "alternative"},
                {"text": "for budget travelers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during summer terms.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Careful planning", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "newcomers", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "settle into campus life smoothly.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在大城市里，寻找价格实惠的住宿对国际学生来说是一项迫切要求。每年春天，提早申请的学生都会在五月前完成线上申请。许多现代化宿舍使用高效的太阳能供暖来建设可持续的校园环境。地铁线附近的合租公寓也在暑期学期为注重预算的出行者提供了一个实用的替代方案。周密的规划能帮助新生顺利安顿下来融入校园生活。",
            "comprehensionCheck": {
                "question": "短文中现代学生宿舍采用太阳能供暖的目的是什么？",
                "options": [
                    "降低暑期合租公寓的押金并简化五月前的线上申请",
                    "为地铁线周边的国际旅客提供短期低预算住宿选择",
                    "通过高效清洁能源供暖来建设可持续的环保校园环境"
                ],
                "correctIndex": 2,
                "explanation": "原文第三句明确指出 “use effective solar heating to build a sustainable campus environment”，即打造可持续的环保校园环境。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【不可数名词预判】空前有形容词 affordable 且无不定冠词 a/an，空后接介词 for，此处必填表示住宿空间的不可数抽象名词（词尾不加复数 -s）。",
                "contextBefore": "The university guarantees affordable",
                "contextAfter": "for all first-year overseas students.",
                "answers": ["accommodation"],
                "speakText": "The university guarantees affordable accommodation for all first-year overseas students."
            },
            {
                "kind": "svo_spotter",
                "prompt": "利用词性尾巴雷达（-tion 是名词，-able 是形容词），点击找出这句话的【主语核心名词】与【核心谓语动词】（共 2 个词）：",
                "tokens": ["Early", "application", "secures", "an", "affordable", "dormitory", "room."],
                "targetIndices": [1, 2],
                "explanation": "application 带 -tion 尾巴是主语核心名词（申请），secures（确保拿到）是核心谓语动词；affordable 带 -able 尾巴是修饰 room 的形容词。"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "校内住宿需要一份提早提交的线上申请表。",
                "grammarHint": "注意 accommodation 不可数（谓语动词配三单 requires），形容词 early 和 online 站在名词 application 前面修饰它。",
                "chunks": [
                    "campus accommodation",
                    "requires",
                    "an early",
                    "online application"
                ],
                "distractorChunks": ["require", "campus accommodations"],
                "fullSentence": "Campus accommodation requires an early online application."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "合租公寓为国际学生提供了一个价格实惠的替代方案。",
                "grammarHint": "形容词 affordable（-able 尾巴）修饰名词 alternative（替代方案），对象用 for international students 挂在句尾。",
                "chunks": [
                    "shared flats",
                    "provide",
                    "an affordable alternative",
                    "for international students"
                ],
                "distractorChunks": ["an affordably alternative", "provides"],
                "fullSentence": "Shared flats provide an affordable alternative for international students."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "affordable",
                        "paraphrase": "reasonably priced",
                        "zh": "负担得起的 ⇄ 价格合理亲民的",
                        "ruleType": "听力阅读同义释义"
                    },
                    {
                        "stem": "sustainable",
                        "paraphrase": "environmentally friendly",
                        "zh": "可持续的 ⇄ 环保长效的",
                        "ruleType": "近义换词"
                    },
                    {
                        "stem": "alternative",
                        "paraphrase": "another option",
                        "zh": "替代方案 ⇄ 另一种选择",
                        "ruleType": "近义释义"
                    },
                    {
                        "stem": "requirement",
                        "paraphrase": "compulsory condition",
                        "zh": "硬性要求 ⇄ 强制必要条件",
                        "ruleType": "词性/上下义改写"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["英语自然拼读 音节划分法", "雅思高频词根词缀 tion ment able"]
    },

    {
        "lessonId": "L1.3",
        "stageId": "stage_1",
        "order": 3,
        "skillTag": "grammar_vocab",
        "title": "高频词根词缀倍增器：12 个核心前缀后缀秒猜生词词义与正负色彩",
        "subtitle": "吃透 re- / de- / dis- / un- / over- / under- 方向密码，考场遇到超纲生词也能一秒判褒贬",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "完成阅读认知词库 Unit 01 派生词群 25 词初识与同义替换快反热身",
        "slides": [
            {
                "slideId": "L1.3_s1",
                "badge": "倍增密码 1/3",
                "headline": "考场猜词第一神技：四大否定/反向前缀秒定“正负感情色彩”！",
                "explanation": "做雅思阅读判断题和态度题时，很多生词根本不用查字典，只要认出它的前缀是“唱反调”家族，就能直接锁定负向或反转逻辑：① **un- / in-（im- / ir-）**：表示“不、缺乏”（如 `insufficient` 不足的）；② **dis-**：表示“否定、拆散”（如 `disapprove` 不赞成）；③ **mis-**：表示“搞错、误导”（如 `misleading` 误导人的）。前缀定方向，词根定领域！",
                "visualExample": {
                    "sentence": "Misleading advertisements hide insufficient safety data from buyers.",
                    "highlights": [
                        {"text": "Misleading advertisements", "role": "subject", "label": "mis-(错误引导) ➔ 误导广告"},
                        {"text": "hide", "role": "verb", "label": "核心动词(隐瞒)"},
                        {"text": "insufficient safety data", "role": "object", "label": "in-(不/缺乏) ➔ 不足的数据"},
                        {"text": "from buyers", "role": "modifier", "label": "介词挂件"},
                    ],
                    "zhTranslation": "具有误导性的广告向买家隐瞒了并不充分的安全数据。"
                },
                "quickCheck": {
                    "question": "阅读中遇到没背过的长词 “irreversible environmental damage”，靠前缀 ir- 和后缀 -ible 能瞬间猜出什么意思？",
                    "options": [
                        "周期性反复出现且容易在短期内修复的环境损耗",
                        "无法逆转恢复原状、已经造成永久后果的环境破坏",
                        "尚未被官方环境监测报告充分证实的潜在局部生态风险"
                    ],
                    "correctIndex": 1,
                    "why": "ir- 是 in- 在 r 开头词根前的变体（表否定“不”），revers 是翻转/逆转，-ible 是“能够…的”，三块一拼立刻得出“无法翻回来的、不可逆转的环境破坏”！"
                }
            },
            {
                "slideId": "L1.3_s2",
                "badge": "倍增密码 2/3",
                "headline": "程度与方向四兄弟：over- vs under-，re- vs de-",
                "explanation": "剑桥真题最爱考“过度”与“低估”的精准对比：\n• **over-（超过/过度）** vs **under-（在下面/不足）**：如 `overcrowded`（过度拥挤的）vs `underestimate`（低估，等于 fail to recognize the true scale）；\n• **re-（重新/再次）** vs **de-（向下/去掉）**：如 `renewable`（可再生的：re 再 + new 新 + able）vs `deforestation`（滥伐森林：de 砍掉去除 + forest 森林 + ation）！",
                "visualExample": {
                    "sentence": "Planners must not underestimate severe deforestation near overcrowded cities.",
                    "highlights": [
                        {"text": "Planners", "role": "subject", "label": "主语(规划者)"},
                        {"text": "must not underestimate", "role": "verb", "label": "under-(偏低) ➔ 绝不可低估"},
                        {"text": "severe deforestation", "role": "object", "label": "de-(去除森林) ➔ 森林砍伐"},
                        {"text": "near overcrowded cities", "role": "modifier", "label": "over-(过度) ➔ 过度拥挤城市"},
                    ],
                    "zhTranslation": "城市规划者绝不能低估过度拥挤城市周边的严重森林砍伐问题。"
                },
                "quickCheck": {
                    "question": "如果文章说 “Many factory owners underestimate the cost of water treatment.”，对应判断题哪种意思？",
                    "options": [
                        "许多工厂主对水处理所需成本的预估低于实际水平",
                        "许多工厂主把水处理所需成本预估得比实际支出水平更高",
                        "许多工厂主因水处理费用过高而削减日常治污预算"
                    ],
                    "correctIndex": 0,
                    "why": "under- 代表“在标准之下/低于实际水平”（underestimate = 低估），而认为成本比实际更高则是 overestimate（高估）；看清这两个前缀就能躲开 90% 的程度反转陷阱！"
                }
            },
            {
                "slideId": "L1.3_s3",
                "badge": "倍增密码 3/3",
                "headline": "四大高频造词后缀：-ify / -ize（动词化）、-less vs -ful、-ist（专家）",
                "explanation": "背一个词根顺手收割一串家族词：\n1. **-ify / -ize**：把简单词变成【动词“使变成…”】（如 `pure` 纯净 ➔ `purify` 净化；`modern` ➔ `modernize` 使现代化）；\n2. **-ful（充满…的）** vs **-less（毫无…的）**：如 `harmful`（有害的）vs `harmless`（无害的）；\n3. **-ist / -er / -or**：专门指【研究某领域的学者或从业者】（如 `ecology` 生态学 ➔ `ecologist` 生态学家）！",
                "visualExample": {
                    "sentence": "Ecologists use renewable solar devices to purify polluted river water.",
                    "highlights": [
                        {"text": "Ecologists", "role": "subject", "label": "-ist 专家名词(生态学家)"},
                        {"text": "use", "role": "verb", "label": "核心动词"},
                        {"text": "renewable solar devices", "role": "object", "label": "re-new-able(可再生太阳能装置)"},
                        {"text": "to purify polluted river water", "role": "modifier", "label": "-ify 动词化(去净化河水)"},
                    ],
                    "zhTranslation": "生态学家使用可再生太阳能装置来净化受污染的河水。"
                },
                "quickCheck": {
                    "question": "看到句子 “Wetland plants naturally purify agricultural wastewater.” 中间的 purify 是什么词性和含义？",
                    "options": [
                        "形容词，修饰后面的农业废水并表示水质已经十分纯净",
                        "名词，指代湿地植物分泌出的一种天然水体过滤物",
                        "动词，表示使受污染的农业废水变纯净并充当谓语"
                    ],
                    "correctIndex": 2,
                    "why": "-ify 是典型的使动动词后缀（pure + ify ➔ purify 使纯净/净化），在主语 Wetland plants 后面充当核心谓语动词。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "renewable",
                "syllables": ["re", "new", "a", "ble"],
                "morphemeTip": "re(再次不断) + new(更新补充) + able(能…的) ➔ 用不完可循环补充的 ➔ 可再生的（搭配 renewable energy）",
                "phonetic": "/rɪˈnjuːəbl/",
                "pos": "adj.",
                "zh": "可再生的，可更新的"
            },
            {
                "word": "deforestation",
                "syllables": ["de", "for", "es", "ta", "tion"],
                "morphemeTip": "de(向下砍掉/去除) + forest(森林) + ation(名词尾巴) ➔ 把整片森林砍光 ➔ 滥伐森林、森林开伐",
                "phonetic": "/ˌdiːˌfɒrɪˈsteɪʃn/",
                "pos": "n.",
                "zh": "滥伐森林，森林砍伐"
            },
            {
                "word": "overcrowded",
                "syllables": ["o", "ver", "crowd", "ed"],
                "morphemeTip": "over(超出限度/过度) + crowd(人群拥挤) + ed(形容词) ➔ 人满为患的、过度拥挤的",
                "phonetic": "/ˌəʊvəˈkraʊdɪd/",
                "pos": "adj.",
                "zh": "过度拥挤的，人满为患的"
            },
            {
                "word": "underestimate",
                "syllables": ["un", "der", "es", "ti", "mate"],
                "morphemeTip": "under(低于真实水位) + estimate(评估估计) ➔ 把难度或风险往小了看 ➔ 低估、轻视",
                "phonetic": "/ˌʌndərˈestɪmeɪt/",
                "pos": "v.",
                "zh": "低估，对…估计不足"
            },
            {
                "word": "misleading",
                "syllables": ["mis", "lead", "ing"],
                "morphemeTip": "mis(走错方向) + lead(引导带领) + ing(形容词) ➔ 把读者带进沟里的 ➔ 误导性的、引入歧途的",
                "phonetic": "/ˌmɪsˈliːdɪŋ/",
                "pos": "adj.",
                "zh": "误导性的，使人误解的"
            },
            {
                "word": "insufficient",
                "syllables": ["in", "suf", "fi", "cient"],
                "morphemeTip": "in(不/否定前缀) + sufficient(充足的) ➔ 数量或资金不够用的 ➔ 不足的、不充分的（替换 not enough！）",
                "phonetic": "/ˌɪnsəˈfɪʃnt/",
                "pos": "adj.",
                "zh": "不足的，不够的，不充分的"
            },
            {
                "word": "purify",
                "syllables": ["pu", "ri", "fy"],
                "morphemeTip": "pur(纯净 pure) + ify(动词后缀：使变成…) ➔ 使脏水或空气变干净 ➔ 净化、提纯",
                "phonetic": "/ˈpjʊərɪfaɪ/",
                "pos": "v.",
                "zh": "净化，使纯净，提纯"
            },
            {
                "word": "ecologist",
                "syllables": ["e", "col", "o", "gist"],
                "morphemeTip": "eco(生态家园) + log(学科研究) + ist(专家学者尾巴) ➔ 研究生态系统的专家 ➔ 生态学家",
                "phonetic": "/iˈkɒlədʒɪst/",
                "pos": "n.",
                "zh": "生态学家"
            }
        ],
        "microReading": {
            "title": "Reversing Forest Loss Near Growing Cities（遏制大城市周边的森林退化）",
            "segments": [
                {"text": "For many years,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "misleading", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "misleading"},
                {"text": "economic reports", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "caused", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "officials", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "underestimate", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "underestimate"},
                {"text": "the damage of", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deforestation.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "deforestation"},
                {"text": "In", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overcrowded", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "overcrowded"},
                {"text": "regions,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clean water supplies", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "soon became", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "insufficient", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "insufficient"},
                {"text": "for daily life", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during dry summers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ecologist", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "ecologist"},
                {"text": "advises", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "growing towns", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to plant native trees", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that naturally", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purify", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "purify"},
                {"text": "polluted rainwater", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "expand", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "renewable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "renewable"},
                {"text": "wind power", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across local hills.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "These green projects", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "restore", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "healthy habitats", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for wild birds.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "多年来，具有误导性的经济报告导致官员们低估了滥伐森林的危害。在过度拥挤的地区，在干旱夏季清洁水源供应很快变得不足以满足日常生活。如今，每位生态学家都建议不断发展的城镇种植能够自然净化受污染雨水的本土树木，并在当地山丘扩大可再生风力发电。这些环保工程为野生鸟类恢复了健康的栖息地。",
            "comprehensionCheck": {
                "question": "根据短文第一句，是什么原因导致官员们低估（underestimate）了森林砍伐的破坏力？",
                "options": [
                    "过度拥挤的城市地区在干旱夏季出现了严重缺水危机",
                    "长期以来具有误导性的经济报告掩盖了真实生态代价",
                    "当地山丘扩建可再生风力发电站占用了原有的林地空间"
                ],
                "correctIndex": 1,
                "explanation": "首句主干清晰指出 “misleading economic reports caused officials to underestimate the damage of deforestation”，即误导性的经济报告造成了低估。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "用前缀后缀雷达判别词性（-ist 是人物主语，-ing 是修饰语，de-...-tion 是名词宾语），点击找出句中的【核心主语名词】与【核心谓语动词】（共 2 个词）：",
                "tokens": ["Leading", "ecologists", "condemn", "rapid", "deforestation", "in", "tropical", "forests."],
                "targetIndices": [1, 2],
                "explanation": "ecologists 带 -ist 尾巴是发出动作的专家主语（生态学家们），condemn（谴责）是核心谓语动词，deforestation 带 -tion 尾巴是宾语名词。"
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "insufficient",
                        "paraphrase": "not enough",
                        "zh": "不足的 ⇄ 数量不够的",
                        "ruleType": "否定前缀同义改写"
                    },
                    {
                        "stem": "underestimate",
                        "paraphrase": "fail to realize the true scale",
                        "zh": "低估 ⇄ 未能认识到真实规模",
                        "ruleType": "前缀方向释义"
                    },
                    {
                        "stem": "misleading",
                        "paraphrase": "give a false impression",
                        "zh": "误导性的 ⇄ 给人错误印象",
                        "ruleType": "词根拆解改写"
                    },
                    {
                        "stem": "deforestation",
                        "paraphrase": "clearing of trees",
                        "zh": "滥伐森林 ⇄ 大片砍伐清除树木",
                        "ruleType": "词根解构同义替换"
                    }
                ]
            },
            {
                "kind": "causal_chain_builder",
                "theme": "生态保护与清洁能源前缀派生造句",
                "zhChain": ["严禁低估森林砍伐的生态代价", "种植湿地植被自然净化河水", "同步推广可再生清洁能源"],
                "sentenceTemplate": "Cities must never [0] forest loss, while wetlands [1] river water alongside [2] solar power.",
                "wordBank": ["underestimate", "purify", "renewable", "misleading", "overcrowded"],
                "expectedSlots": ["underestimate", "purify", "renewable"],
                "fullModelSentence": "Cities must never underestimate forest loss, while wetlands purify river water alongside renewable solar power."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "许多规划者低估了过度拥挤城市里的住房压力。",
                "grammarHint": "主语 Many planners + 核心动词 underestimate（低估）+ 宾语 housing pressure + 地点挂件 in overcrowded cities。",
                "chunks": [
                    "many planners",
                    "underestimate",
                    "housing pressure",
                    "in overcrowded cities"
                ],
                "distractorChunks": ["overestimate", "in overcrowd cities"],
                "fullSentence": "Many planners underestimate housing pressure in overcrowded cities."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "现代化过滤设备利用可再生太阳能来净化受污染的河水。",
                "grammarHint": "主谓宾先站稳（Modern filters purify polluted river water），工具方式（with renewable solar energy）挂在句尾。",
                "chunks": [
                    "modern filters",
                    "purify",
                    "polluted river water",
                    "with renewable",
                    "solar energy"
                ],
                "distractorChunks": ["pure", "insufficient solar energy"],
                "fullSentence": "Modern filters purify polluted river water with renewable solar energy."
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 高频前缀后缀 re de dis un over under", "英语词根词缀 猜词法"]
    },

    {
        "lessonId": "L1.4",
        "stageId": "stage_1",
        "order": 4,
        "skillTag": "grammar_vocab",
        "title": "英文句子的脊椎骨：五大基本句型与一眼揪出 [主语 + 核心动词 + 宾语]",
        "subtitle": "告别逐词硬凑中文，3 分钟看穿五大句型骨架与 to do 假发动机陷阱",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #01~#08 基础五大句型主干精拆与回译",
        "slides": [
            {
                "slideId": "L1.4_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么单词都眼熟，连成句却像天书？先抓五大句型脊椎骨！",
                "explanation": "很多零基础同学看英文习惯“从左往右挨个词硬凑中文”，一旦句子超过 12 个词就乱成一锅粥。其实所有英文句子脱掉修饰外衣后，都逃不出【五大基本句型】——其中 85% 都是【主谓宾（SVO：谁 + 做了什么 + 对象）】和【主系表（SVP：谁 + 是/保持 + 什么状态）】。先抓这根铁签子脊椎骨，句意一秒就通！",
                "visualExample": {
                    "sentence": "International students confirm their campus schedule.",
                    "highlights": [
                        {"text": "International students", "role": "subject", "label": "主语(谁)"},
                        {"text": "confirm", "role": "verb", "label": "核心动词"},
                        {"text": "their campus schedule", "role": "object", "label": "宾语(对象)"},
                    ],
                    "zhTranslation": "国际学生确认他们的校园日程表。"
                },
                "quickCheck": {
                    "question": "在句子 “New freshmen register online courses.” 中，哪一个词是整句话的【核心动作（谓语动词）】？",
                    "options": [
                        "freshmen",
                        "courses",
                        "register"
                    ],
                    "correctIndex": 2,
                    "why": "register（注册/选课）表示主语发出的核心动作；左边 New freshmen 是发出动作的人（主语），右边 online courses 是注册的对象（宾语）。"
                }
            },
            {
                "slideId": "L1.4_s2",
                "badge": "核心概念 2/3",
                "headline": "拆句第一步：一山不容二虎，先找唯一「真谓语发动机」！",
                "explanation": "英文铁律：没有并列连词（and/but）或从句引导词时，一句完整的话【只能有一个】真正的谓语动词发动机！找准了这个动作，往左一看就能揪出“是谁干的（主语）”，往右一看就能揪出“作用在谁身上（宾语/双宾语/宾补）”。记住：形容词和名词不当发动机，只有时态完整的动词才是发动机！",
                "visualExample": {
                    "sentence": "Academic advisors check every written assignment.",
                    "highlights": [
                        {"text": "Academic advisors", "role": "subject", "label": "主语(动作发出者)"},
                        {"text": "check", "role": "verb", "label": "唯一发动机(谓语)"},
                        {"text": "every written assignment", "role": "object", "label": "宾语(被检查对象)"},
                    ],
                    "zhTranslation": "学业导师检查每一份书面作业。"
                },
                "quickCheck": {
                    "question": "为什么上面句中的 “written” 不是整句话的核心谓语动词？",
                    "options": [
                        "因为 written 是过去时动词，不能和复数主语 advisors 搭配",
                        "因为 written 只是修饰 assignment 的分词定语，真谓语是 check",
                        "因为英文简单句允许同时并列 check 和 written 两个核心谓语动词"
                    ],
                    "correctIndex": 1,
                    "why": "check（检查）才是导师发出的核心动作；written 放在名词 assignment 前面只是过去分词作定语（“书面的”）。"
                }
            },
            {
                "slideId": "L1.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "警惕“假发动机”：戴上小帽子 to 的动词绝不是主干谓语！",
                "explanation": "新手拆句和写作文最容易踩的大坑，就是把 “to + 动词原形”（比如 `to submit / to confirm`）当成句子的主谓语！记住黄金铁律：一旦动词前面戴上了小帽子 **to**（不定式），它就退化成了表示“目的或计划要去做的事”的配件（充当宾语、宾补或目的状语），绝对不能当整句话的主发动机！",
                "visualExample": {
                    "sentence": "Undergraduate students plan to submit essays tomorrow.",
                    "highlights": [
                        {"text": "Undergraduate students", "role": "subject", "label": "主语(谁)"},
                        {"text": "plan", "role": "verb", "label": "真谓语(核心动作)"},
                        {"text": "to submit essays", "role": "object", "label": "宾语(计划要做的事)"},
                        {"text": "tomorrow", "role": "modifier", "label": "时间挂件"},
                    ],
                    "zhTranslation": "本科生计划明天提交论文。"
                },
                "quickCheck": {
                    "question": "读句子 “Applicants need to confirm their email.” 谁才是真正的【主干谓语动词】？",
                    "options": [
                        "主语后直接表达当前需求的 need",
                        "句中表达具体确认动作的 confirm",
                        "句尾表示被确认对象的词 email"
                    ],
                    "correctIndex": 0,
                    "why": "confirm 前面戴了小帽子 to，属于 need 的宾语部分（需要去确认…）；真正代表主语当前核心动作的谓语动词是 need！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "register",
                "syllables": ["reg", "is", "ter"],
                "morphemeTip": "reg(规则/名册) + is + ter ➔ 把名字正式记入名册 ➔ 注册、登记、选课",
                "phonetic": "/ˈredʒɪstə(r)/",
                "pos": "v.",
                "zh": "注册，登记，选（课）"
            },
            {
                "word": "confirm",
                "syllables": ["con", "firm"],
                "morphemeTip": "con(完全) + firm(坚定/稳固) ➔ 彻底敲定不改了 ➔ 确认、证实",
                "phonetic": "/kənˈfɜːm/",
                "pos": "v.",
                "zh": "确认，证实"
            },
            {
                "word": "submit",
                "syllables": ["sub", "mit"],
                "morphemeTip": "sub(在下面向上递) + mit(送出) ➔ 呈递上去 ➔ 提交（作业、报告或申请）",
                "phonetic": "/səbˈmɪt/",
                "pos": "v.",
                "zh": "提交，呈递"
            },
            {
                "word": "schedule",
                "syllables": ["sched", "ule"],
                "morphemeTip": "sched(时间清单) + ule ➔ 排好的日程表、课表（英音读 /ˈʃedjuːl/，美音读 /ˈskedʒuːl/，听力两种都要认出！）",
                "phonetic": "/ˈʃedjuːl/",
                "pos": "n.",
                "zh": "日程安排，时刻表，课表"
            },
            {
                "word": "campus",
                "syllables": ["cam", "pus"],
                "morphemeTip": "camp(场地/营地) + us ➔ 大学教学与生活的一整片园区 ➔ 大学校园（搭配 on campus）",
                "phonetic": "/ˈkæmpəs/",
                "pos": "n.",
                "zh": "（大学）校园"
            },
            {
                "word": "assignment",
                "syllables": ["as", "sign", "ment"],
                "morphemeTip": "assign(分配任务，注意双写 s 且 g 不发音！) + ment(名词尾巴) ➔ 导师布置的课业作业",
                "phonetic": "/əˈsaɪnmənt/",
                "pos": "n.",
                "zh": "（布置的）作业，任务"
            },
            {
                "word": "advisor",
                "syllables": ["ad", "vi", "sor"],
                "morphemeTip": "advis(给建议 advise) + or(表示人) ➔ 为选课和论文提建议的学业导师、顾问",
                "phonetic": "/ədˈvaɪzə(r)/",
                "pos": "n.",
                "zh": "学业导师，顾问"
            }
        ],
        "microReading": {
            "title": "First Week on Campus（大学开学第一周行动指南）",
            "segments": [
                {"text": "Every September,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "excited freshmen", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "explore", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their new university", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "campus", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "campus"},
                {"text": "with upperclassmen.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "register", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "register"},
                {"text": "four core courses", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the departmental website.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Next,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a patient academic", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advisor", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "advisor"},
                {"text": "helps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "each student", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "confirm", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "confirm"},
                {"text": "a balanced weekly", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "schedule.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "schedule"},
                {"text": "Before Friday afternoon,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all learners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "submit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "submit"},
                {"text": "their first reading", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "assignment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "assignment"},
                {"text": "through the digital portal.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Clear study habits", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "bring", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steady progress", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during autumn term.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年九月，兴奋的新生们都会和高年级学长一起探索新的大学校园。首先，他们在院系网站上注册四门核心课程。接着，一位耐心的学业导师会帮助每位学生确认均衡的每周课表。在周五下午之前，所有学生都必须通过数字门户提交他们的第一份阅读作业。清晰的学习习惯会在秋季学期带来稳步的进步。",
            "comprehensionCheck": {
                "question": "根据短文，新生在学业导师（academic advisor）的帮助下完成了哪件事？",
                "options": [
                    "确认一份兼顾各门功课、安排均衡的每周课程日程表",
                    "在院系选课网站上自行独立注册四门大一必修的核心课程",
                    "在周五下午截止前通过数字门户提交首份阅读课作业"
                ],
                "correctIndex": 0,
                "explanation": "原文第三句主干为 “advisor helps each student to confirm a balanced weekly schedule”，即导师协助每位学生确认每周课表。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "点击找出这句话里的【核心主语名词】和【核心谓语动词】（共需点选 2 个词）：",
                "tokens": ["Experienced", "advisors", "review", "every", "student", "schedule", "carefully."],
                "targetIndices": [1, 2],
                "explanation": "advisors（导师们）是发出动作的核心主语，review（审阅）是核心谓语动词；schedule 是被审阅的宾语，carefully 是修饰动作的副词。"
            },
            {
                "kind": "svo_spotter",
                "prompt": "避开带 to 的假谓语陷阱！点击找出这句话唯一真正的【主干谓语动词】（只点选 1 个词）：",
                "tokens": ["International", "freshmen", "decide", "to", "submit", "their", "assignment", "early."],
                "targetIndices": [2],
                "explanation": "decide（决定）才是整句话真正的谓语发动机！后面的 to submit 戴了小帽子 to，只是 decide 的宾语内容（决定去提交作业）。"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "国际新生在校园网站上注册他们的核心课程。",
                "grammarHint": "严格按英文【主语 + 核心谓语 + 宾语 + 地点状语】语序组装，千万别把“在校园网站上”像中文一样塞到动词前面！",
                "chunks": [
                    "international freshmen",
                    "register",
                    "their core courses",
                    "on the campus website"
                ],
                "distractorChunks": ["to register", "registers"],
                "fullSentence": "International freshmen register their core courses on the campus website."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "学业导师帮助新生在周五前确认每周课表。",
                "grammarHint": "主语 Academic advisors（复数配原形动词 help）+ 宾语 new students + 宾补 to confirm a weekly schedule + 时间 before Friday。",
                "chunks": [
                    "academic advisors",
                    "help",
                    "new students",
                    "to confirm",
                    "a weekly schedule",
                    "before Friday"
                ],
                "distractorChunks": ["helps", "confirming"],
                "fullSentence": "Academic advisors help new students to confirm a weekly schedule before Friday."
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大学选课与作业提交流程",
                "zhChain": ["新生在线注册必修课程", "与导师沟通确认每周课表", "按时在门户网站提交首份作业"],
                "sentenceTemplate": "Freshmen [0] core courses online, confirm their weekly [1], and [2] every assignment on time.",
                "wordBank": ["register", "schedule", "submit", "advisor", "campus"],
                "expectedSlots": ["register", "schedule", "submit"],
                "fullModelSentence": "Freshmen register core courses online, confirm their weekly schedule, and submit every assignment on time."
            }
        ],
        "optionalSearchKeywords": ["英语简单句 五大基本句型 零基础", "英语核心谓语动词 vs 不定式 to do"]
    },

    {
        "lessonId": "L1.5",
        "stageId": "stage_1",
        "order": 5,
        "skillTag": "grammar_vocab",
        "title": "句子的“括号挂件”：剥离时间/地点/方式介词短语，秒懂 20 词长句",
        "subtitle": "看到 in / during / by / across / without 先打括号折叠，瞬间现出 4 词脊椎主干",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #09~#15 介词挂件括号剥离与后置修饰造句",
        "slides": [
            {
                "slideId": "L1.5_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么 20 个词的简单句看起来像迷宫？全是“介词挂件”搞的鬼！",
                "explanation": "什么是介词短语？就是【介词（in / on / at / during / from / by / across / without / of）+ 名词短语】。它们在句子里只负责补充“什么时间、哪个地点、通过什么方式、属于谁”，就像挂在树枝上的小装饰品。拆句第一铁律：**被介词管着的名词，永远不可能当整句话的主语！**",
                "visualExample": {
                    "sentence": "During rush hours, commuters from quiet suburbs travel across the city by subway.",
                    "highlights": [
                        {"text": "During rush hours,", "role": "modifier", "label": "时间挂件(折叠)"},
                        {"text": "commuters", "role": "subject", "label": "★唯一真正主语"},
                        {"text": "from quiet suburbs", "role": "modifier", "label": "来源挂件(折叠)"},
                        {"text": "travel", "role": "verb", "label": "★核心谓语动词"},
                        {"text": "across the city by subway", "role": "modifier", "label": "路线+方式挂件(折叠)"},
                    ],
                    "zhTranslation": "在高峰时段，来自安静郊区的通勤族乘地铁穿城出行。（剥掉四个介词挂件后，骨架仅剩 2 词：commuters travel！）"
                },
                "quickCheck": {
                    "question": "把上面例句里的四个介词短语（During... / from... / across... / by...）全部打括号拿掉后，剩下的句子主干是什么？",
                    "options": [
                        "Commuters travel.",
                        "Rush hours travel.",
                        "Suburbs by subway."
                    ],
                    "correctIndex": 0,
                    "why": "rush hours 在 During 后、suburbs 在 from 后、city 在 across 后、subway 在 by 后，统统是介词宾语挂件；剥离后全句主谓骨架仅剩 Commuters travel（通勤族出行）！"
                }
            },
            {
                "slideId": "L1.5_s2",
                "badge": "核心概念 2/3",
                "headline": "专治主谓分离：主语和动词中间插了一长串 of / in / near 怎么办？",
                "explanation": "剑桥阅读和听力填空最阴险的招数，就是在【主语】和【谓语动词】中间硬塞两三个介词短语，让你读到动词时早忘了主语是单数还是复数！破解招数：从主语后的第一个介词（of / in / near / with）画左括号 `(`, 一直画到真谓语动词前画右括号 `)`，主谓一致永远只看【括号左边那个真主语】！",
                "visualExample": {
                    "sentence": "The sports facility near central subway stations attracts many pedestrians.",
                    "highlights": [
                        {"text": "The sports facility", "role": "subject", "label": "真主语(单数!)"},
                        {"text": "near central subway stations", "role": "modifier", "label": "方位挂件(括号跳过)"},
                        {"text": "attracts", "role": "verb", "label": "单数谓语(配 facility)"},
                        {"text": "many pedestrians", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "靠近市中心地铁站的那座体育设施吸引了许多行人。"
                },
                "quickCheck": {
                    "question": "为什么例句里的动词用的是单数 “attracts”，而不是跟着紧挨着它的复数 “stations” 用 attract？",
                    "options": [
                        "因为宾语 many pedestrians 是复数名词，谓语动词需要反向用单数形式",
                        "因为地点名词 stations 表示公共场所整体时在语法上只能搭配单数谓语动词",
                        "因为 stations 属于介词 near 的修饰挂件，真正的主语是单数 facility"
                    ],
                    "correctIndex": 2,
                    "why": "主谓一致永远只看【没被介词管辖的真正主语】！stations 在介词 near 短语内部，绝不能决定主句谓语单复数。"
                }
            },
            {
                "slideId": "L1.5_s3",
                "badge": "写作提分 3/3",
                "headline": "告别中式语序病句：英文永远「先立主谓宾，后挂方式地点时间」！",
                "explanation": "中文习惯把时间、地点、方式全塞在动词前面：“上班族 每天早上 在城郊 坐火车 去商业区通勤”。如果你照字面写成 `Workers every morning in suburbs by train commute ❌`，写作直接跌破 5.0！地道英文必须反过来：**先把主谓宾立稳，再按【方向/地点 ➔ 方式 ➔ 时间】依次挂在句尾！**",
                "visualExample": {
                    "sentence": "Office workers commute to the business district by train every morning.",
                    "highlights": [
                        {"text": "Office workers", "role": "subject", "label": "1.主语"},
                        {"text": "commute", "role": "verb", "label": "2.核心动词"},
                        {"text": "to the business district", "role": "modifier", "label": "3.方向地点挂件"},
                        {"text": "by train", "role": "modifier", "label": "4.方式挂件"},
                        {"text": "every morning", "role": "modifier", "label": "5.时间挂件"},
                    ],
                    "zhTranslation": "上班族每天早上坐火车通勤去商业区。"
                },
                "quickCheck": {
                    "question": "想用英文地道表达“行人在没有红绿灯的情况下穿过繁忙街道很危险”中的“行人在没有交通信号的情况下穿过街道”，哪句语序最地道？",
                    "options": [
                        "Pedestrians without traffic signals across busy streets walk.",
                        "Pedestrians walk across busy streets without traffic signals.",
                        "Without traffic signals walk pedestrians across busy streets."
                    ],
                    "correctIndex": 1,
                    "why": "主谓干脆利落地摆在最前面（Pedestrians walk），随后顺畅挂上路线介词短语（across busy streets）和条件介词短语（without traffic signals）。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "suburb",
                "syllables": ["sub", "urb"],
                "morphemeTip": "sub(在周边外围) + urb(城市 urban) ➔ 大城市外围安静的住宅区 ➔ 郊区、城郊",
                "phonetic": "/ˈsʌbɜːb/",
                "pos": "n.",
                "zh": "郊区，城郊住宅区"
            },
            {
                "word": "outskirts",
                "syllables": ["out", "skirts"],
                "morphemeTip": "out(外围) + skirts(裙摆边缘) ➔ 城市最外圈的边缘地带 ➔ 市郊（听力铁律：on the outskirts 永远带复数 s！）",
                "phonetic": "/ˈaʊtskɜːts/",
                "pos": "n.",
                "zh": "市郊，城市边缘（常作复数）"
            },
            {
                "word": "commute",
                "syllables": ["com", "mute"],
                "morphemeTip": "com(来回) + mute(移动变换) ➔ 每天在郊区住处与市中心公司之间往返奔波 ➔ 通勤",
                "phonetic": "/kəˈmjuːt/",
                "pos": "v.",
                "zh": "上下班往返，通勤（亦可作 n.）"
            },
            {
                "word": "facility",
                "syllables": ["fa", "cil", "i", "ty"],
                "morphemeTip": "facil(容易便利) + ity(名词尾巴) ➔ 让市民生活便利的场馆与器材 ➔ 设施（复数 y 变 ies：facilities）",
                "phonetic": "/fəˈsɪləti/",
                "pos": "n.",
                "zh": "设施，场所，设备"
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "ped(脚，联想到脚踏板 pedal) + estrian(…的人) ➔ 靠双脚走路出行的人 ➔ 行人（地图题高频词 pedestrian zone 步行街）",
                "phonetic": "/pəˈdestriən/",
                "pos": "n.",
                "zh": "行人，步行者"
            },
            {
                "word": "district",
                "syllables": ["dis", "trict"],
                "morphemeTip": "dis(划分开) + trict(拉出界限) ➔ 城市里按功能划分出的片区 ➔ 区、行政区（如 financial district 金融区）",
                "phonetic": "/ˈdɪstrɪkt/",
                "pos": "n.",
                "zh": "地区，区域，行政区"
            },
            {
                "word": "convenient",
                "syllables": ["con", "ve", "ni", "ent"],
                "morphemeTip": "con(汇聚) + veni(来到) + ent(形容词) ➔ 交通四通八达省时省力的 ➔ 便利的（切记主语常是事物/交通，别写 I am convenient！）",
                "phonetic": "/kənˈviːniənt/",
                "pos": "adj.",
                "zh": "方便的，便利的"
            }
        ],
        "microReading": {
            "title": "Daily Commute from the Suburbs（城郊快轨通勤与步行街区改造）",
            "segments": [
                {"text": "During weekday mornings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "thousands of residents", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outskirts", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "outskirts"},
                {"text": "and in a quiet", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suburb", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "suburb"},
                {"text": "commute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "commute"},
                {"text": "to the central financial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "district", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "district"},
                {"text": "by express train", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "without traffic delays.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Near the terminal,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a public sports", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "facility", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "facility"},
                {"text": "with", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "convenient", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "convenient"},
                {"text": "showers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "busy office workers.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shaded walkways", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across the main square", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedestrian", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "from noisy vehicles.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "At dusk,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local families", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "relax", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in riverside parks nearby.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在工作日的早晨，居住在市郊和安静郊区的数千名居民乘坐快轨列车前往市中心金融区通勤，免受堵车延误之苦。在终点站附近，一座配有便利淋浴间的公共体育设施服务着忙碌的上班族。与此同时，穿过主广场的林荫步道保护每一位行人免受嘈杂车辆的干扰。黄昏时分，当地家庭在附近的河畔公园里放松休息。",
            "comprehensionCheck": {
                "question": "把短文第二句 “Near the terminal, a public sports facility with convenient showers serves busy office workers.” 的介词挂件全剥掉后，真正的主谓宾主干是？",
                "options": [
                    "The terminal with showers serves busy office workers.",
                    "Convenient showers near the terminal serve office workers.",
                    "A public sports facility serves busy office workers."
                ],
                "correctIndex": 2,
                "explanation": "Near the terminal（方位挂件）和 with convenient showers（特征挂件）都是介词短语；真正的主干是 facility（单数主语）+ serves（单数谓语）+ busy office workers（宾语）。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "剥洋葱实战（一）：跳过句中 2 个介词短语挂件（of... / in...），点击揪出真正决定单复数的【主语核心名词】和【谓语动词】（共 2 个词）：",
                "tokens": ["The", "cost", "of", "public", "facilities", "in", "outer", "suburbs", "remains", "affordable."],
                "targetIndices": [1, 8],
                "explanation": "of public facilities 和 in outer suburbs 全是介词短语挂件！真正的主语是单数名词 cost（成本），所以谓语动词用的是单数 remains。"
            },
            {
                "kind": "svo_spotter",
                "prompt": "剥洋葱实战（二）：句中塞了 3 个介词挂件（on... / across... / without...），请精准点出全句唯一的【主语核心名词】和【核心谓语动词】（共 2 个词）：",
                "tokens": ["Commuters", "on", "the", "outskirts", "travel", "across", "the", "district", "without", "delay."],
                "targetIndices": [0, 4],
                "explanation": "on the outskirts 修饰人，across the district 表路线，without delay 表方式；剥去三串挂件后，核心骨架只有两个词：Commuters travel！"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "安静郊区的居民每天早上乘地铁前往商业区通勤。",
                "grammarHint": "主语 Residents + 后置介词定语 in quiet suburbs + 谓语 commute + 方向 to the business district + 方式 by subway + 时间 every morning。",
                "chunks": [
                    "residents",
                    "in quiet suburbs",
                    "commute",
                    "to the business district",
                    "by subway",
                    "every morning"
                ],
                "distractorChunks": ["commutes", "every morning by subway commute"],
                "fullSentence": "Residents in quiet suburbs commute to the business district by subway every morning."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "地铁站附近的新健身设施吸引了许多行人。",
                "grammarHint": "先摆单数主语 The new fitness facility，紧跟方位挂件 near the subway station，再用单数谓语 attracts 接宾语 many pedestrians。",
                "chunks": [
                    "the new fitness facility",
                    "near the subway station",
                    "attracts",
                    "many pedestrians"
                ],
                "distractorChunks": ["attract", "many pedestrian"],
                "fullSentence": "The new fitness facility near the subway station attracts many pedestrians."
            },
            {
                "kind": "causal_chain_builder",
                "theme": "城郊通勤与公共设施升级",
                "zhChain": ["市郊开通便捷快轨车站", "居民每天乘火车高效通勤", "中心商业区保护行人安全"],
                "sentenceTemplate": "With a [0] train station on the [1], residents [2] smoothly to the central district.",
                "wordBank": ["convenient", "outskirts", "commute", "pedestrian", "facility"],
                "expectedSlots": ["convenient", "outskirts", "commute"],
                "fullModelSentence": "With a convenient train station on the outskirts, residents commute smoothly to the central district."
            }
        ],
        "optionalSearchKeywords": ["英语介词短语 后置定语 拆解", "长难句括号法 剥洋葱"]
    },

    {
        "lessonId": "L1.6",
        "stageId": "stage_1",
        "order": 6,
        "skillTag": "grammar_vocab",
        "title": "雅思三大生死时态：一般现在、一般过去与现在完成",
        "subtitle": "吃透「图表客观规律 · 历史往事经历 · 持续至今影响」，搞定 90% 考场写作与口语时态",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "fsrs_review",
        "star3Homework": "完成听力与口语过去时态/完成时态高频动词 25 词造句巩固",
        "slides": [
            {
                "slideId": "L1.6_s1",
                "badge": "核心概念 1/3",
                "headline": "一般现在时（do / does）：讲客观规律、普遍现象与无年份流程图",
                "explanation": "千万别看到中文没写时间词就滥用 be 动词（写出 `people are commute ❌` 这种中式病句）！只要描述客观事实、大作文普遍社会规律、或小作文循环流程图，直接上【一般现在时实义动词】。唯一生死线：主语是第三人称单数或不可数名词时，动词尾巴必须加 `-s / -es`！",
                "visualExample": {
                    "sentence": "Public transport reduces fuel consumption in major cities.",
                    "highlights": [
                        {"text": "Public transport", "role": "subject", "label": "不可数单数主语"},
                        {"text": "reduces", "role": "verb", "label": "一般现在时(必加 -s)"},
                        {"text": "fuel consumption", "role": "object", "label": "宾语"},
                        {"text": "in major cities", "role": "modifier", "label": "地点挂件"},
                    ],
                    "zhTranslation": "公共交通能减少大城市的燃料消耗。（客观普遍规律 ➔ 一般现在时）"
                },
                "quickCheck": {
                    "question": "在大作文里表达“现代科技彻底改变了日常沟通（客观常态）”，哪一句语法完全正确？",
                    "options": [
                        "Modern technology is transform daily communication.",
                        "Modern technology transform daily communication.",
                        "Modern technology transforms daily communication."
                    ],
                    "correctIndex": 2,
                    "why": "transform 本身就是实义动词，绝不能在前面乱加 is；且主语 Modern technology 是第三人称单数，动词必须加 -s 变成 transforms。"
                }
            },
            {
                "slideId": "L1.6_s2",
                "badge": "核心概念 2/3",
                "headline": "一般过去时（did）：历史年份图表与口语 Part 2 讲往事的唯一主力！",
                "explanation": "中国考生口语和写作第一大扣分重灾区，就是“嘴上讲着 `last year / in 2015 / when I was a child` 的事，动词却全用原形现在时”。记住铁律：只要时间点已经彻底成为历史、与现在断开，100% 切换成【一般过去时（-ed 或不规则过去式如 `overtook`）】！",
                "visualExample": {
                    "sentence": "In 2015, online sales overtook traditional store revenue.",
                    "highlights": [
                        {"text": "In 2015,", "role": "signal", "label": "历史时间信号"},
                        {"text": "online sales", "role": "subject", "label": "主语"},
                        {"text": "overtook", "role": "verb", "label": "overtake 的过去式"},
                        {"text": "traditional store revenue", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "在 2015 年，线上销售额反超了传统门店收入。"
                },
                "quickCheck": {
                    "question": "小作文折线图横轴是 1995 年到 2015 年，写“煤炭使用量在 2008 年下降了”，该选哪个词形？",
                    "options": [
                        "declined — 2008 年属于已完结的过去时间点",
                        "declines — 图表题描述客观统计数据一律用一般现在时",
                        "has declined — 2008 年的降幅持续至今"
                    ],
                    "correctIndex": 0,
                    "why": "in 2008 是明确完结的过去时间点，严禁用现在完成时 has declined，必须用一般过去时 declined。"
                }
            },
            {
                "slideId": "L1.6_s3",
                "badge": "核心概念 3/3",
                "headline": "现在完成时（have / has + done）：连接“过去 ➔ 现在”的时间大桥",
                "explanation": "什么时候才用 `have / has + 过去分词`？只有当一个动作【从过去某刻开始一直持续到今天】或【对当前仍有直接影响】！看到三大金牌路标词：**since + 过去年份**（自…以来）、**over the past decade**（在过去十年间）、**in recent years**（近年来），闭眼上现在完成时！",
                "visualExample": {
                    "sentence": "Over the past decade, digital libraries have expanded rapidly.",
                    "highlights": [
                        {"text": "Over the past decade,", "role": "signal", "label": "贯通至今信号词"},
                        {"text": "digital libraries", "role": "subject", "label": "复数主语"},
                        {"text": "have expanded", "role": "verb", "label": "现在完成时(have+done)"},
                        {"text": "rapidly", "role": "modifier", "label": "程度副词"},
                    ],
                    "zhTranslation": "在过去的十年间，数字图书馆迅速扩张（从十年前一直持续扩到现在）。"
                },
                "quickCheck": {
                    "question": "看到句首写着 “Since 2018, the city government ___ three new metro lines.” 空格该填哪个？",
                    "options": [
                        "built — 2018 年是明确的过去年份，直接用一般过去时",
                        "has built — Since 贯通至今，单数主语配现在完成时",
                        "have built — 修建了三条地铁线属于复数概念，配 have"
                    ],
                    "correctIndex": 1,
                    "why": "Since 2018 表示“从 2018 年算起直到今天”，主语 government 视为单数整体，标准答案是 has built。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "expand",
                "syllables": ["ex", "pand"],
                "morphemeTip": "ex(向外) + pand(摊开伸展) ➔ 向外扩张、扩大规模（过去式/过去分词：expanded）",
                "phonetic": "/ɪkˈspænd/",
                "pos": "v.",
                "zh": "扩大，扩张，拓展"
            },
            {
                "word": "decline",
                "syllables": ["de", "cline"],
                "morphemeTip": "de(向下) + cline(倾斜) ➔ 曲线往斜下方走 ➔ 下降、减少（小作文核心词，过去式：declined）",
                "phonetic": "/dɪˈklaɪn/",
                "pos": "v.",
                "zh": "下降，减少，衰退（亦可作 n.）"
            },
            {
                "word": "transform",
                "syllables": ["trans", "form"],
                "morphemeTip": "trans(跨越转换) + form(形态) ➔ 彻底改头换面 ➔ 改造、改变（过去式：transformed）",
                "phonetic": "/trænsˈfɔːm/",
                "pos": "v.",
                "zh": "彻底改变，使改观"
            },
            {
                "word": "overtake",
                "syllables": ["o", "ver", "take"],
                "morphemeTip": "over(越过) + take(拿下) ➔ 从后面追上并反超！（不规则变化必背：overtook / overtaken）",
                "phonetic": "/ˌəʊvəˈteɪk/",
                "pos": "v.",
                "zh": "超过，反超（折线图交点王牌词）"
            },
            {
                "word": "maintain",
                "syllables": ["main", "tain"],
                "morphemeTip": "main(手) + tain(握住) ➔ 稳稳握住不滑落 ➔ 维持、保持（过去式：maintained）",
                "phonetic": "/meɪnˈteɪn/",
                "pos": "v.",
                "zh": "维持，保持；维修保养"
            },
            {
                "word": "gradually",
                "syllables": ["grad", "u", "al", "ly"],
                "morphemeTip": "grad(台阶步子 grade) + ual + ly(副词尾巴) ➔ 一步一个台阶平缓变化 ➔ 逐渐地、逐步地",
                "phonetic": "/ˈɡrædʒuəli/",
                "pos": "adv.",
                "zh": "逐渐地，逐步地"
            },
            {
                "word": "decade",
                "syllables": ["dec", "ade"],
                "morphemeTip": "dec(十) + ade ➔ 十年的时间跨度 ➔ 十年（写作高频词伙：over the past decade 在过去十年间）",
                "phonetic": "/ˈdekeɪd/",
                "pos": "n.",
                "zh": "十年，十年期"
            }
        ],
        "microReading": {
            "title": "How Digital Reading Changed Libraries（十年间公共图书馆的数字化变迁）",
            "segments": [
                {"text": "In 2012,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paper book borrowing", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "declined", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "decline"},
                {"text": "gradually", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "gradually"},
                {"text": "across municipal libraries,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "electronic downloads", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "finally", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overtook", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overtake"},
                {"text": "printed loans", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in 2018.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Over the past", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "decade,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "decade"},
                {"text": "public libraries", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "expanded", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "expand"},
                {"text": "their audio archives", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transformed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "transform"},
                {"text": "quiet reading halls", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into creative study hubs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these modern centers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "still", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintain", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "maintain"},
                {"text": "strong community popularity", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "among young readers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Weekend workshops", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also attract", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "curious children", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "from neighboring schools.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "2012 年，全市各图书馆的纸质书借阅量逐渐下降，而电子下载量最终在 2018 年反超了纸质借阅。在过去十年间，公共图书馆扩大了有声档案库，并将安静的阅览室改造成了创意学习中心。如今，这些现代化中心在年轻读者中依然保持着很高的人气。周末工作坊也吸引着来自周边学校的好奇儿童。",
            "comprehensionCheck": {
                "question": "为什么短文第一句用一般过去时 “overtook”，而第二句却改用现在完成时 “have expanded”？",
                "options": [
                    "首句绑定已结束的历史年份 2018，次句时间状语贯通过去十年至今",
                    "首句主语电子下载量属于不可数抽象概念，次句主语公共图书馆属于复数名词",
                    "首句描述数据短暂波动用过去时，次句描述长期客观规律必须用完成时"
                ],
                "correctIndex": 0,
                "explanation": "in 2018 是彻底结束的历史时间点，必用一般过去时 overtook；Over the past decade（过去十年至今）连接过去与现在，必用现在完成时 have expanded。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "识别现在完成时复合谓语！跳过句首时间状语，点击找出这句话的【核心主语名词】以及由【助动词 + 过去分词】组成的完整谓语（共点选 3 个词）：",
                "tokens": ["Over", "the", "past", "decade,", "city", "libraries", "have", "expanded", "online", "services."],
                "targetIndices": [5, 6, 7],
                "explanation": "libraries 是核心复数主语，have expanded（助动词 have + 过去分词 expanded）共同构成现在完成时谓语发动机！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "图表趋势与三大时态精准匹配",
                "zhChain": ["2016年清洁能源发电反超煤炭", "过去十年风力发电场稳步扩张", "如今电网保持可靠电力供应"],
                "sentenceTemplate": "In 2016, clean power [0] coal, and wind farms [1] steadily over the past decade.",
                "wordBank": ["overtook", "have expanded", "overtakes", "expand"],
                "expectedSlots": ["overtook", "have expanded"],
                "fullModelSentence": "In 2016, clean power overtook coal, and wind farms have expanded steadily over the past decade."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在 2018 年，电子下载量最终反超了纸质书借阅量。",
                "grammarHint": "看到明确历史年份 In 2018，核心动词 overtake 必须变成不规则过去式 overtook！",
                "chunks": [
                    "in 2018,",
                    "electronic downloads",
                    "finally",
                    "overtook",
                    "printed book loans"
                ],
                "distractorChunks": ["overtake", "have overtaken"],
                "fullSentence": "In 2018, electronic downloads finally overtook printed book loans."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在过去十年间，公共图书馆逐渐扩大了它们的数字数据库。",
                "grammarHint": "看到贯通至今的信号词 Over the past decade，复数主语 public libraries 必须配现在完成时 have gradually expanded！",
                "chunks": [
                    "over the past decade,",
                    "public libraries",
                    "have gradually expanded",
                    "their digital databases"
                ],
                "distractorChunks": ["gradually expand", "has gradually expanded"],
                "fullSentence": "Over the past decade, public libraries have gradually expanded their digital databases."
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "口语 Part 1/2 聊“家附近的图书馆怎么变了”——用对比时态讲出零语病三句短话：",
                "shortSentences": [
                    {
                        "en": "Five years ago, our local library only offered old printed books.",
                        "zh": "五年前，我们当地图书馆只提供旧纸质书。（过去时间点 ➔ offered）"
                    },
                    {
                        "en": "Over the past few years, the council has transformed the whole building.",
                        "zh": "在过去几年里，市政厅彻底改造了整栋楼。（持续至今 ➔ has transformed）"
                    },
                    {
                        "en": "Now it maintains quiet study rooms and fast wireless internet.",
                        "zh": "现在它保持着安静的自习室和高速无线网络。（当前常态 ➔ 三单 maintains）"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思小作文 时态选择 过去时 完成时", "雅思口语 过去时态 纠偏训练"]
    },

    {
        "lessonId": "L1.7",
        "stageId": "stage_1",
        "order": 7,
        "skillTag": "listening",
        "title": "听力生存底盘（一）：数字 13 vs 30、金额小数、电话 double/triple 与英式两段邮编",
        "subtitle": "听重音拍子秒分 -teen 与 -ty，零失误拿下 Part 1 金额、连号电话与英式混合邮编送分题",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.07 数字日期、金额电话与英式邮编 25 组专项听写",
        "slides": [
            {
                "slideId": "L1.7_s1",
                "badge": "核心概念 1/3",
                "headline": "彻底治好 14 和 40 傻傻分不清：别光听鼻音 n，要听【重音拍子】！",
                "explanation": "语速一快，十几（-teen）尾巴的鼻音 /n/ 常被连读吞得很轻，光靠听有没有 n 必栽跟头！真正的母语者辨音秘诀是听【重音砸在哪半拍】：“十几（-teen）”重音在后半拍且长元音拖长（four-TEEN ━）；“几十（-ty）”重音狠狠砸在第一音节，尾巴极短促干脆（FOR-ty ·，注意 forty 拼写没有字母 u）！",
                "visualExample": {
                    "sentence": "Tenants pay a minimum deposit of forty pounds, plus a fourteen percent fee.",
                    "highlights": [
                        {"text": "minimum deposit", "role": "object", "label": "最低押金"},
                        {"text": "forty pounds", "role": "signal", "label": "首音节重读 FOR-ty (40)"},
                        {"text": "fourteen percent", "role": "signal", "label": "尾音节拖长 four-TEEN (14)"},
                    ],
                    "zhTranslation": "租客需支付最低 40 英镑的押金，外加 14% 的手续费。"
                },
                "quickCheck": {
                    "question": "录音里重音狠狠砸在前半拍、后半拍一闪而过：“FIF-ty dollars”，你应该写多少？",
                    "options": [
                        "15",
                        "50",
                        "55"
                    ],
                    "correctIndex": 1,
                    "why": "FIF-ty 重音落在第一音节，代表 50；如果是 15，录音会把重音拖在后面的 -TEEN 上（fif-TEEN）。"
                }
            },
            {
                "slideId": "L1.7_s2",
                "badge": "核心概念 2/3",
                "headline": "电话号码与金额小数：0 读作“oh”，连号必听 double / triple",
                "explanation": "雅思听力报电话号码与金额有三大铁律：① 数字 0 在号码串里 90% 读成英文字母 O 的音“oh”；② 两个相同数字连报读 **double**（double seven = 77），三个连报读 **triple**（triple eight = 888）；③ 报带小数的英镑金额 £16.50 时，常省略 pence 直接连读作 **“sixteen pounds fifty”**！",
                "visualExample": {
                    "sentence": "Call zero seven double eight three oh nine for a student discount.",
                    "highlights": [
                        {"text": "double eight", "role": "signal", "label": "连写两个8 (88)"},
                        {"text": "oh", "role": "signal", "label": "电话里的数字 0"},
                        {"text": "student discount", "role": "object", "label": "学生折扣"},
                    ],
                    "zhTranslation": "拨打 0788 309 即可咨询学生折扣。"
                },
                "quickCheck": {
                    "question": "听到预约参考号（reference number）报出：“R - F - oh - triple four - nine”，正确写法是？",
                    "options": [
                        "RF04449",
                        "RFO3449",
                        "RF04499"
                    ],
                    "correctIndex": 0,
                    "why": "前两位是字母 RF，数字串里的 oh 是 0，triple four 是三个 4（444），最后跟上 9，合起来是 RF04449。"
                }
            },
            {
                "slideId": "L1.7_s3",
                "badge": "考场必杀 3/3",
                "headline": "英式邮编（Postcode）标准长相：「字母数字 + 空格 + 数字字母」",
                "explanation": "中国邮编是 6 位纯数字，但英国雅思 Part 1 的 Postcode 几乎永远是【两段混合码】（例如 `SW18 4PB` 或 `MK14 7RJ`）：前半段“1~2个大写字母 + 1~2个数字”，中间空一格，后半段“1个数字 + 2个大写字母”。拼写字母时，高度警惕易混双胞胎：**B vs P、M vs N、G vs J、A (/eɪ/) vs 8 (eight)**！",
                "visualExample": {
                    "sentence": "Write the hostel address as Oak Avenue, postcode SW18 4PB.",
                    "highlights": [
                        {"text": "Oak Avenue", "role": "object", "label": "街道专名(首字母大写)"},
                        {"text": "postcode", "role": "signal", "label": "邮编题眼"},
                        {"text": "SW18 4PB", "role": "object", "label": "标准英式两段邮编"},
                    ],
                    "zhTranslation": "请将旅舍地址填写为橡树大道，邮政编码 SW18 4PB。"
                },
                "quickCheck": {
                    "question": "如果题目写着 “Postcode: ______”，下面哪一个格式最符合地道英式邮编规范？",
                    "options": [
                        "10008420",
                        "gl52-9at",
                        "GL52 9AT"
                    ],
                    "correctIndex": 2,
                    "why": "英式邮编由大写字母与阿拉伯数字组成两段结构（如 GL52 9AT），字母一律大写，数字直接写阿拉伯数字即可。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "postcode",
                "syllables": ["post", "code"],
                "morphemeTip": "post(邮政) + code(编码) ➔ 英式英语最常考的“邮政编码”（合成词连写无空格！）",
                "phonetic": "/ˈpəʊstkəʊd/",
                "pos": "n.",
                "zh": "邮政编码"
            },
            {
                "word": "deposit",
                "syllables": ["de", "pos", "it"],
                "morphemeTip": "de(放下来) + posit(放置) ➔ 预订或租房先押在那儿的担保金 ➔ 押金、订金",
                "phonetic": "/dɪˈpɒzɪt/",
                "pos": "n.",
                "zh": "押金，订金；存款"
            },
            {
                "word": "surname",
                "syllables": ["sur", "name"],
                "morphemeTip": "sur(传承自家族之上) + name(名字) ➔ 家族姓氏（等于 last name / family name，Part 1 第一题常考拼写！）",
                "phonetic": "/ˈsɜːneɪm/",
                "pos": "n.",
                "zh": "姓，姓氏"
            },
            {
                "word": "minimum",
                "syllables": ["min", "i", "mum"],
                "morphemeTip": "mini(最小) + mum ➔ 最低限度、最少金额（反义词 maximum 最高限额）",
                "phonetic": "/ˈmɪnɪməm/",
                "pos": "n.",
                "zh": "最低限度，最小值（亦可作 adj. 最低的）"
            },
            {
                "word": "discount",
                "syllables": ["dis", "count"],
                "morphemeTip": "dis(减掉一截) + count(计算金额) ➔ 结账时扣掉一部分 ➔ 折扣（常考 student discount / group discount）",
                "phonetic": "/ˈdɪskaʊnt/",
                "pos": "n.",
                "zh": "折扣，优惠"
            },
            {
                "word": "avenue",
                "syllables": ["av", "e", "nue"],
                "morphemeTip": "av + e + nue ➔ 城市宽阔的林荫大道（听力地址填空高频词，作路名专名时写 Avenue）",
                "phonetic": "/ˈævənjuː/",
                "pos": "n.",
                "zh": "大街，林荫大道"
            },
            {
                "word": "reference",
                "syllables": ["ref", "er", "ence"],
                "morphemeTip": "refer(查阅核对) + ence(名词尾巴) ➔ 供核对订单的查询参考编号（booking reference）；亦可指推荐信",
                "phonetic": "/ˈrefrəns/",
                "pos": "n.",
                "zh": "查询编号，参考号；推荐信"
            }
        ],
        "microReading": {
            "title": "Youth Hostel Booking Confirmation（青年旅舍预订登记确认单）",
            "segments": [
                {"text": "Before arrival,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every guest", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "spells", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surname", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "surname"},
                {"text": "clearly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the registration card", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "at the front desk.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Our riverside hostel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stands", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on Park", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Avenue", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "avenue"},
                {"text": "under the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "postcode", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "postcode"},
                {"text": "MK14 7PB.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "minimum", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "minimum"},
                {"text": "deposit", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "of thirty pounds,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "college students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "claim", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a fifteen percent", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discount", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "discount"},
                {"text": "with their online booking", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reference.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reference"},
                {"text": "Reception staff", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "answer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urgent phone calls", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "until midnight daily.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在抵达之前，每位客人都要在前台的登记卡上清晰拼写出自己的姓氏。我们的河畔旅舍位于公园大道，邮政编码为 MK14 7PB。访客需支付最低 30 英镑的押金，大学生凭线上预订参考编号可享受 15% 的折扣。前台工作人员每天接听紧急电话直至午夜。",
            "comprehensionCheck": {
                "question": "根据确认单，旅客需要支付的最低押金（minimum deposit）与大学生折扣（discount）分别是多少？",
                "options": [
                    "最低押金 13 英镑，大学生预订折扣 50%",
                    "最低押金 15 英镑，大学生预订折扣 30%",
                    "最低押金 30 英镑，大学生预订折扣 15%"
                ],
                "correctIndex": 2,
                "explanation": "原文明确区分了 -ty 与 -teen：minimum deposit of thirty (30) pounds，以及 a fifteen (15) percent discount。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【-ty vs -teen 重音拍子精听】注意辨别重音砸在首音节、尾音短促的整十数词（勿与尾音节拖长的十几混淆），以及冠词 a 后面的形容词与单数名词连读。",
                "speakText": "Guests pay a minimum deposit of forty pounds before check-in.",
                "template": "Guests pay a [0] [1] of [2] pounds before check-in.",
                "expectedWords": ["minimum", "deposit", "forty"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【口误修正 + 后重音数词精听】注意捕捉转折改口词之后的最终有效数字（重音落在后半拍长元音），以及句中与句尾的单数双音节与三音节名词。",
                "speakText": "Students get a ten—sorry, fifteen percent discount with a booking reference.",
                "template": "Students get a ten—sorry, [0] percent [1] with a booking [2].",
                "expectedWords": ["fifteen", "discount", "reference"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有不定冠词 a 和形容词 refundable（可退还的），表示入住前先交的一笔担保金，必填可数单数名词。",
                "contextBefore": "Every guest must pay a refundable",
                "contextAfter": "of thirty pounds upon arrival.",
                "answers": ["deposit"],
                "speakText": "Every guest must pay a refundable deposit of thirty pounds upon arrival."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "注意听重音落在后半拍拖长的 -teen 还是前半拍短促的 -ty（可填阿拉伯数字或英文数词）。",
                "contextBefore": "Full-time university students receive a",
                "contextAfter": "percent discount on weekly railcards.",
                "answers": ["15", "fifteen"],
                "speakText": "Full-time university students receive a fifteen percent discount on weekly railcards."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "每位客人必须在登记表上清晰拼写他们的姓氏和邮政编码。",
                "grammarHint": "主语 Every guest + 情态动词加原形 must spell + 宾语 their surname and postcode + 方式副词 clearly + 地点挂件 on the registration form。",
                "chunks": [
                    "every guest",
                    "must spell",
                    "their surname and postcode",
                    "clearly",
                    "on the registration form"
                ],
                "distractorChunks": ["must spells", "post code"],
                "fullSentence": "Every guest must spell their surname and postcode clearly on the registration form."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 Part1 数字 13 30 辨音", "雅思听力 英国邮编 postcode 电话号码"]
    },

    {
        "lessonId": "L1.8",
        "stageId": "stage_1",
        "order": 8,
        "skillTag": "listening",
        "title": "听力生存底盘（二） & 第一阶通关考：星期月份拼写、不可数名词铁律与字数红线",
        "subtitle": "攻克 Wednesday / February 哑音死角，死记 equipment / luggage 零复数红线并完成第一阶总验收",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.08~09 星期月份、双写词与不可数必拼词 30 词满星通关",
        "slides": [
            {
                "slideId": "L1.8_s1",
                "badge": "拼写死角 1/3",
                "headline": "考场最冤枉的 0 分：明明听懂了“周三/二月”，却漏掉一个哑音字母！",
                "explanation": "雅思听力拼错一个字母或漏大写专有名词直接归零！星期和月份是 Part 1 必考送分题，最容易栽在两大“吃音怪兽”上：① 星期三 **Wed·nes·day**（中间藏着不发音的 `d`，按音节默念“歪德-尼斯-得”永不漏写！）；② 二月 **Feb·ru·ar·y**（前有 `r` 后也有 `r`，绝不能写成 Febuary！）。所有星期和月份**首字母必须大写**！",
                "visualExample": {
                    "sentence": "The annual photography exhibition opens on Wednesday, 14 February.",
                    "highlights": [
                        {"text": "annual photography exhibition", "role": "subject", "label": "年度摄影展"},
                        {"text": "opens", "role": "verb", "label": "核心动词"},
                        {"text": "Wednesday", "role": "signal", "label": "必记哑音 d (Wed·nes·day)"},
                        {"text": "February", "role": "signal", "label": "必记双 r (Feb·ru·ar·y)"},
                    ],
                    "zhTranslation": "年度摄影展将于 2 月 14 日星期三开幕。"
                },
                "quickCheck": {
                    "question": "下面哪一组星期与月份的拼写 100% 零瑕疵、能在雅思机考直接拿分？",
                    "options": [
                        "Wednesday, February",
                        "Wednsday, Feburary",
                        "wednesday, february"
                    ],
                    "correctIndex": 0,
                    "why": "星期与月份属于专有名词，首字母必须大写（小写判零分）；同时 Wednesday 中间不发音的 d 与 e、February 前后的两个 r 缺一不可。"
                }
            },
            {
                "slideId": "L1.8_s2",
                "badge": "不可数红线 2/3",
                "headline": "多写一个 s 直接暴毙！第一阶必背“永远不可数”听力天王",
                "explanation": "中文说“三件行李、两套器材、一处住宿”，听起来全像可数名词——但在英文里，**accommodation（住宿）、equipment（设备器材）、luggage / baggage（行李）、information（信息）** 全部是【抽象总称不可数名词】！请刻进骨子里：**它们前面永远不加 `a / an`，词尾永远不加 `-s`**！",
                "visualExample": {
                    "sentence": "Visitors leave heavy luggage in lockers and rent audio equipment at the entrance.",
                    "highlights": [
                        {"text": "Visitors", "role": "subject", "label": "主语"},
                        {"text": "leave", "role": "verb", "label": "寄存"},
                        {"text": "heavy luggage", "role": "signal", "label": "不可数! 双写 g 零复数"},
                        {"text": "audio equipment", "role": "signal", "label": "不可数! 严禁加 s"},
                        {"text": "at the entrance", "role": "modifier", "label": "在入口处"},
                    ],
                    "zhTranslation": "访客将大件行李寄存在储物柜里，并在入口处租用语音设备。"
                },
                "quickCheck": {
                    "question": "听力卷面印着 “Campers must carry their own cooking ______.” 录音说 “cooking equipment”，下面哪个写法能得分？",
                    "options": [
                        "equipments",
                        "equipment",
                        "equippment"
                    ],
                    "correctIndex": 1,
                    "why": "equipment 是雅思听力阅读写作通考的头号不可数名词，永远只写单数原形 equipment；词尾误加 -s、前面乱加冠词 an 或中间误双写 p 均直接判零分！"
                }
            },
            {
                "slideId": "L1.8_s3",
                "badge": "通关红线 3/3",
                "headline": "播音前看冠词 a / an 预判，严守 ONE WORD ONLY 字数生死线！",
                "explanation": "听音前扫一眼空格左边：① 印着 **a** ➔ 答案必是辅音开头的【可数单数名词】（如 `a brochure`）；② 印着 **an** ➔ 答案必是元音音素开头的【单数名词】（如 `an exhibition`，中间 h 不发音，千万别在框里重复抄一遍 an！）。同时盯紧题头：**ONE WORD ONLY** 遇到 `main entrance` 时必须砍掉修饰词，只填核心灵魂名词 `entrance`！",
                "visualExample": {
                    "sentence": "Tourists collect a free brochure at the north entrance before an exhibition.",
                    "highlights": [
                        {"text": "Tourists", "role": "subject", "label": "主语"},
                        {"text": "collect", "role": "verb", "label": "领取"},
                        {"text": "a free brochure", "role": "object", "label": "a 锁定辅音单数名词"},
                        {"text": "at the north entrance", "role": "modifier", "label": "ONE WORD 只填 entrance"},
                        {"text": "before an exhibition", "role": "modifier", "label": "an 锁定元音单数名词"},
                    ],
                    "zhTranslation": "游客在看展览前可在北入口领取一份免费宣传册。"
                },
                "quickCheck": {
                    "question": "题目要求 ONE WORD ONLY，卷面印着 “pick up tickets at the ______”，录音说 “at the main entrance”，你该填什么？",
                    "options": [
                        "连带形容词写 main entrance",
                        "连带定冠词写 the entrance",
                        "仅填写单个核心名词 entrance"
                    ],
                    "correctIndex": 2,
                    "why": "在 ONE WORD ONLY 铁律下，写 main entrance 或重复抄写 the entrance 都因超过一词上限直接判零分；砍掉修饰词保留核心名词 entrance 即为满分答案。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "Wednesday",
                "syllables": ["Wed", "nes", "day"],
                "morphemeTip": "三块切分法：Wed + nes + day ➔ 牢牢锁死中间不发音的字母 d，且首字母必须大写！",
                "phonetic": "/ˈwenzdeɪ/",
                "pos": "n.",
                "zh": "星期三"
            },
            {
                "word": "February",
                "syllables": ["Feb", "ru", "ar", "y"],
                "morphemeTip": "Feb + ru + ar + y ➔ 两个 r 前后对称呼应（ru + ar），彻底治好漏写第一个 r 的老毛病！",
                "phonetic": "/ˈfebruəri/",
                "pos": "n.",
                "zh": "二月"
            },
            {
                "word": "October",
                "syllables": ["Oc", "to", "ber"],
                "morphemeTip": "Octo(古罗马历八月) + ber ➔ 现行公历十月（首字母大写！）",
                "phonetic": "/ɒkˈtəʊbə(r)/",
                "pos": "n.",
                "zh": "十月"
            },
            {
                "word": "exhibition",
                "syllables": ["ex", "hi", "bi", "tion"],
                "morphemeTip": "ex(向外摆出) + hibi(展示，注意 h 不发音！) + tion ➔ 展览会（元音 /e/ 开头，空前常配冠词 an！）",
                "phonetic": "/ˌeksɪˈbɪʃn/",
                "pos": "n.",
                "zh": "展览，展览会"
            },
            {
                "word": "brochure",
                "syllables": ["bro", "chure"],
                "morphemeTip": "bro + chure(ch 发 /ʃ/，千万别错写成 sh！) ➔ 景点、博物馆或酒店印制的精美宣传小册子",
                "phonetic": "/ˈbrəʊʃə(r)/",
                "pos": "n.",
                "zh": "资料手册，宣传小册子"
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "entr(进入 enter) + ance(名词尾巴) ➔ 展馆大门入口；亦可指入场费（entrance fee）",
                "phonetic": "/ˈentrəns/",
                "pos": "n.",
                "zh": "入口，大门；入场权"
            },
            {
                "word": "luggage",
                "syllables": ["lug", "gage"],
                "morphemeTip": "lug(拖拉) + gage ➔ 出行随身携带的行李总称（铁律：双写 g，且不可数永不加 s！）",
                "phonetic": "/ˈlʌɡɪdʒ/",
                "pos": "n.",
                "zh": "行李（不可数名词）"
            },
            {
                "word": "equipment",
                "syllables": ["e", "quip", "ment"],
                "morphemeTip": "e + quip(配备) + ment(名词尾巴) ➔ 语音、摄影或运动设备器材（铁律：不可数名词，永不加 s！）",
                "phonetic": "/ɪˈkwɪpmənt/",
                "pos": "n.",
                "zh": "设备，器材（不可数名词）"
            }
        ],
        "microReading": {
            "title": "City Museum Exhibition & Visitor Rules（市博物馆特展日程与入馆须知）",
            "segments": [
                {"text": "Every", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "February,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "February"},
                {"text": "the municipal gallery", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hosts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an international sculpture", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exhibition", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "exhibition"},
                {"text": "in the central hall.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "On", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Wednesday", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "Wednesday"},
                {"text": "mornings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a printed guide", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "brochure", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "brochure"},
                {"text": "at the north", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entrance.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "For safety reasons,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tourists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must store", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavy", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "luggage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "luggage"},
                {"text": "in basement lockers,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "amateur photographers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can borrow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "lighting", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "equipment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "equipment"},
                {"text": "during the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "October", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "October"},
                {"text": "workshop.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Friendly curators", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "welcome", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "school groups", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into the sunny courtyard.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年二月，市美术馆都会在中央大厅举办一场国际雕塑展览。每逢周三上午，访客可以在北入口领取一份纸质导览宣传册。出于安全原因，游客必须将沉重的行李寄存在地下室储物柜里，而业余摄影爱好者可以在十月工作坊期间借用照明设备。热情的策展人员欢迎学校团体步入阳光充足的庭院。",
            "comprehensionCheck": {
                "question": "观察短文第三句中的 luggage（行李）与 equipment（设备），它们在语法形式上遵守了哪条听力铁律？",
                "options": [
                    "两个词前面都必须加上不定冠词 a 或 an 来表示单件物品",
                    "两个词均属不可数名词，前面不加 a/an 且词尾不加复数 -s",
                    "两个词被形容词修饰时必须在词尾加上复数 -s 来表示多件行李与器材"
                ],
                "correctIndex": 1,
                "explanation": "heavy luggage 与 lighting equipment 严格遵守不可数名词零冠词 a/an、零复数 -s 的核心语法规则。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【专有名词弱读与哑音听辨】注意法语借词中辅音字母组合发 /ʃ/ 的摩擦音，以及星期与月份专有名词在语流中的不发音辅音与弱读元音（专有名词首字母需大写）。",
                "speakText": "Visitors collect a free brochure on Wednesday, fourteenth February.",
                "template": "Visitors collect a free [0] on [1], fourteenth [2].",
                "expectedWords": ["brochure", "Wednesday", "February"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【不可数名词零尾音与定冠词变音】注意句中两个集合不可数名词词尾均无复数摩擦音，以及定冠词 the 在元音开头名词前变读为 /ði/ 的连读现象。",
                "speakText": "Guests leave heavy luggage downstairs and borrow audio equipment at the entrance.",
                "template": "Guests leave heavy [0] downstairs and borrow audio [1] at the [2].",
                "expectedWords": ["luggage", "equipment", "entrance"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【元音冠词预判】空前印有不定冠词 an，答案必是元音音素开头的单数可数名词（注意词中不发音的辅音字母，切勿重复抄写冠词 an）。",
                "contextBefore": "The gallery will organize an",
                "contextAfter": "of modern wildlife photographs next month.",
                "answers": ["exhibition"],
                "speakText": "The gallery will organize an exhibition of modern wildlife photographs next month."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【专有名词预判】空前有频率词 every，空后接时间名词 morning，此处必填星期专有名词（首字母必须大写，注意词中不发音的塞音字母）。",
                "contextBefore": "Guided museum tours are free every",
                "contextAfter": "morning for overseas students.",
                "answers": ["Wednesday"],
                "speakText": "Guided museum tours are free every Wednesday morning for overseas students."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在周三上午，游客必须在美术馆北入口寄存沉重的行李。",
                "grammarHint": "【第一阶通关验收】时间挂件 On Wednesday mornings 放句首加逗号 + 主语谓语宾语 tourists must store heavy luggage（不可数零复数！）+ 地点挂件 at the north entrance。",
                "chunks": [
                    "on Wednesday mornings,",
                    "tourists",
                    "must store",
                    "heavy luggage",
                    "at the north entrance"
                ],
                "distractorChunks": ["heavy luggages", "on Wensday mornings,"],
                "fullSentence": "On Wednesday mornings, tourists must store heavy luggage at the north entrance."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 星期月份 高频拼写易错词", "雅思听力 不可数名词 ONE WORD ONLY"]
    },

    # =========================================================================
    # STAGE 2: 剑桥长难句全图谱与五大生活听力场景期 (L2.1 – L2.12, order 9–20)
    # =========================================================================
    {
        "lessonId": "L2.1",
        "stageId": "stage_2",
        "order": 9,
        "skillTag": "grammar_vocab",
        "title": "名词后的“解释拖车”：which / that / who / where 定语从句拆解与组装",
        "subtitle": "锁定先行词、分清有无逗号的限制与非限制定从，括起拖车一秒揪出主句真谓语",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #16~#28 定语从句先行词锁定与双模回译",
        "slides": [
            {
                "slideId": "L2.1_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么英文总爱把解释放到名词屁股后面？认识“定语小拖车”！",
                "explanation": "中文习惯把一长串修饰语全堆在名词前面：“【住在高速公路旁饱受尾气困扰的】居民”。英文极度厌恶头重脚轻！它会先干脆抛出核心名词（**先行词 Residents**），再紧跟挂钩词 **who / which / that / where** 拖一节小车厢在后面慢慢补充。读句秘诀：顺着往右读，不用倒回去硬翻成中文大定语！",
                "visualExample": {
                    "sentence": "Local authorities introduced a policy which reduces traffic congestion.",
                    "highlights": [
                        {"text": "Local authorities", "role": "subject", "label": "主句主语"},
                        {"text": "introduced", "role": "verb", "label": "主句真谓语"},
                        {"text": "a policy", "role": "object", "label": "先行词(被钩住的名词)"},
                        {"text": "which reduces traffic congestion", "role": "modifier", "label": "定语拖车(解释 policy)"},
                    ],
                    "zhTranslation": "地方当局出台了一项政策——（什么样的政策？）能缓解交通拥堵的政策。"
                },
                "quickCheck": {
                    "question": "在例句 “Local authorities introduced a policy which reduces traffic congestion.” 中，挂钩词 which 指代前面的哪一个词？",
                    "options": [
                        "句首发出出台动作的 Local authorities",
                        "句尾充当从句宾语的 traffic congestion",
                        "主句动词后面表示新政策的宾语词组 a policy"
                    ],
                    "correctIndex": 2,
                    "why": "定语从句挂钩词（which/that/who）默认钩住紧挨在它左边的核心名词（先行词 a policy），整节车厢都在说明这项政策的作用。"
                }
            },
            {
                "slideId": "L2.1_s2",
                "badge": "核心概念 2/3",
                "headline": "四大挂钩分工 & 写作黄金铁律：逗号后面严禁用 that！",
                "explanation": "看到这四个词紧贴在名词后面，立刻启动拖车雷达：\n• 先行词是人 ➔ **who / that**；是物 ➔ **which / that**；是地点且从句不缺主宾 ➔ **where**（如 `habitats where birds breed`）。\n• 区分有无逗号：无逗号叫【限制性定从】（锁定到底是哪一类）；有逗号叫【非限制性定从】（顺带补充额外信息，**写作铁律：逗号后面只能用 `, which` 或 `, who`，绝对禁止写 `, that ❌`**）！",
                "visualExample": {
                    "sentence": "Scientists protect coastal habitats where endangered birds breed.",
                    "highlights": [
                        {"text": "Scientists", "role": "subject", "label": "主语"},
                        {"text": "protect", "role": "verb", "label": "核心动词"},
                        {"text": "coastal habitats", "role": "object", "label": "地点先行词"},
                        {"text": "where endangered birds breed", "role": "modifier", "label": "where 地点定语拖车"},
                    ],
                    "zhTranslation": "科学家保护沿海栖息地——（那里是）濒危鸟类繁衍的地方。"
                },
                "quickCheck": {
                    "question": "大作文想写非限制性定语从句：“政府投资了地铁网络，这缓解了交通拥堵。” 逗号后面该选哪个？“The government invested in metro networks, ______ eased traffic congestion.”",
                    "options": [
                        "which — 逗号后引导非限制性定语从句指代前文事物或整件事",
                        "that — 定语从句万能关系词，可直接放在逗号后面指代地铁网",
                        "where — 前面地铁网络属于城市地点概念，逗号后必用关系副词"
                    ],
                    "correctIndex": 0,
                    "why": "英文语法严禁在非限制性定语从句的逗号后面使用 that；同时从句 eased traffic congestion 缺少主语，不能用关系副词 where，用 , which 既可作主语指代地铁网也可指代整件事！"
                }
            },
            {
                "slideId": "L2.1_s3",
                "badge": "考场必杀 3/3",
                "headline": "最凶险的位置：主语后面直接挂拖车，跳过第一个动词抓【第二个真谓语】！",
                "explanation": "当拖车挂在句尾宾语后时很好懂；但剑桥阅读最爱把拖车直接插在【句首主语】和【主句谓语】中间！这时句中会出现两个动词：第一个动词被关在 `who/which/that` 拖车里打工，**跳过拖车后的第二个动词，才是整句话真正的谓语发动机**！",
                "visualExample": {
                    "sentence": "Urban residents who live near busy highways suffer from air pollution.",
                    "highlights": [
                        {"text": "Urban residents", "role": "subject", "label": "整句真主语"},
                        {"text": "who live near busy highways", "role": "modifier", "label": "定语拖车(括号跳过!)"},
                        {"text": "suffer", "role": "verb", "label": "★第二个动词才是真谓语!"},
                        {"text": "from air pollution", "role": "object", "label": "承受的结果"},
                    ],
                    "zhTranslation": "（住在繁忙高速公路附近的）城市居民饱受空气污染之苦。[主干：Urban residents suffer from air pollution.]"
                },
                "quickCheck": {
                    "question": "在句子 “Vehicles that burn diesel fuel produce harmful emissions.” 中，整句话真正的【主句谓语动词】是哪个？",
                    "options": [
                        "burn — 紧跟在 that 后面最先出现的实义动作",
                        "produce — 跳过定语从句后统领全句的主干谓语",
                        "harmful — 位于句尾排放物前面描述危害程度的核心词"
                    ],
                    "correctIndex": 1,
                    "why": "把 “[that burn diesel fuel]” 括起来跳过，主干一清二楚：Vehicles（车辆）+ produce（产生）+ harmful emissions（有害排放物）！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "resident",
                "syllables": ["res", "i", "dent"],
                "morphemeTip": "resid(居住 reside) + ent(表示人) ➔ 长期居住在某地的人 ➔ 居民、住户",
                "phonetic": "/ˈrezɪdənt/",
                "pos": "n.",
                "zh": "居民，住户"
            },
            {
                "word": "emission",
                "syllables": ["e", "mis", "sion"],
                "morphemeTip": "e(向外) + miss(发送排出) + ion(名词) ➔ 排向大气的废气 ➔ 排放物（环保题常考复数 emissions）",
                "phonetic": "/ɪˈmɪʃn/",
                "pos": "n.",
                "zh": "排放物，尾气，气体排放"
            },
            {
                "word": "pollution",
                "syllables": ["pol", "lu", "tion"],
                "morphemeTip": "pollut(污染 pollute) + ion(名词尾巴) ➔ 污染（牢记不可数，绝不加 s！）",
                "phonetic": "/pəˈluːʃn/",
                "pos": "n.",
                "zh": "污染（不可数名词）"
            },
            {
                "word": "congestion",
                "syllables": ["con", "ges", "tion"],
                "morphemeTip": "con(全挤在一起) + gest(堆积) + ion ➔ 车辆堵成一团 ➔ 交通拥堵（高级替换 traffic jam，不可数）",
                "phonetic": "/kənˈdʒestʃən/",
                "pos": "n.",
                "zh": "（交通）拥堵，塞车"
            },
            {
                "word": "authority",
                "syllables": ["au", "thor", "i", "ty"],
                "morphemeTip": "author(制定规则者) + ity ➔ 官方管理机构、当局（写作高频词伙 local authorities 替代 government）",
                "phonetic": "/ɔːˈθɒrəti/",
                "pos": "n.",
                "zh": "当局，官方机构；权威"
            },
            {
                "word": "policy",
                "syllables": ["pol", "i", "cy"],
                "morphemeTip": "polic(治理城邦) + y ➔ 政府出台的治理政策、方针（复数 y 变 ies：policies）",
                "phonetic": "/ˈpɒləsi/",
                "pos": "n.",
                "zh": "政策，方针"
            },
            {
                "word": "habitat",
                "syllables": ["hab", "i", "tat"],
                "morphemeTip": "habit(栖息居住) + at ➔ 野生动植物繁衍生息的自然家园 ➔ 栖息地",
                "phonetic": "/ˈhæbɪtæt/",
                "pos": "n.",
                "zh": "（动植物的）栖息地"
            },
            {
                "word": "preserve",
                "syllables": ["pre", "serve"],
                "morphemeTip": "pre(在破坏发生之前提前) + serve(守护保存) ➔ 原汁原味保护自然生态或历史古迹 ➔ 保护、保存",
                "phonetic": "/prɪˈzɜːv/",
                "pos": "v.",
                "zh": "保护，维护，保存"
            }
        ],
        "microReading": {
            "title": "Clean Air Zones & Urban Wildlife（城市低排放区与生态栖息地新政）",
            "segments": [
                {"text": "City", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "authorities", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "authority"},
                {"text": "that manage crowded capitals", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have introduced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a green transport", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "policy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "policy"},
                {"text": "which limits severe road", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "congestion.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "congestion"},
                {"text": "Older trucks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which release toxic", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emissions", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "emission"},
                {"text": "now pay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily charges", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in central streets", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "where electronic sensors monitor traffic flow.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urban", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "residents", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "resident"},
                {"text": "who cycle along dedicated lanes", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "breathe", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cleaner air", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with far less", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pollution", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pollution"},
                {"text": "during busy morning commutes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "freight companies initially complained about extra costs,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "municipal funds", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collected from congestion fees", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now upgrade", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "electric bus routes.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suburban rangers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "supported by local volunteers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "successfully", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "preserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "preserve"},
                {"text": "coastal wetland", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "habitats", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "habitat"},
                {"text": "where migratory birds nest throughout cold winters.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "管理拥挤首都的城市当局出台了一项能限制严重道路拥堵的绿色交通政策。排放有毒尾气的旧卡车如今在电子传感器监测车流的中心街道需缴纳每日费用。因此，沿着专用车道骑行的城市居民在繁忙的早高峰通勤期间呼吸着污染少得多的洁净空气。尽管货运公司起初抱怨额外开支，但从拥堵费中筹集的市政资金如今正用于升级电动公交线路。与此同时，在当地志愿者支持下的城郊护林员也成功保护了候鸟在整个寒冬筑巢栖息的沿海湿地栖息地。",
            "comprehensionCheck": {
                "question": "用定语从句剥离法看短文第二句 “Older trucks which release toxic emissions now pay daily charges...”，旧卡车（Older trucks）发出的主句核心动作是什么？",
                "options": [
                    "release — 紧跟关系词向街道排放有毒尾气",
                    "limits — 限制首都中心街道的严重道路拥堵",
                    "pay — 在市中心街道按规定缴纳每日通行费用"
                ],
                "correctIndex": 2,
                "explanation": "把 “[which release toxic emissions]” 括起来跳过，主句主谓宾清晰浮现：Older trucks now pay daily charges！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "括起 who 定语从句小拖车！点击找出整句话真正的【主句核心主语】和【主句谓语动词】（别点拖车内部的动词，共 2 个词）：",
                "tokens": ["Local", "residents", "who", "commute", "along", "crowded", "highways", "demand", "cleaner", "buses."],
                "targetIndices": [1, 7],
                "explanation": "who commute along crowded highways 整串都是挂在 residents 后面的定语拖车！跳过拖车后，第二个动词 demand 才是主句真谓语。"
            },
            {
                "kind": "svo_spotter",
                "prompt": "锁定先行词微练：点击指出句中挂钩词 “where” 正在补充说明前面哪一个【核心地点名词】（只点选 1 个词）：",
                "tokens": ["Rangers", "preserve", "coastal", "habitats", "where", "migratory", "birds", "breed", "safely."],
                "targetIndices": [3],
                "explanation": "where 紧跟在地点先行词 habitats（栖息地）后面，引导定语从句说明“候鸟在那里安全繁衍的栖息地”。"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "地方当局出台了一项限制严重道路拥堵的交通政策。",
                "grammarHint": "先写主句（Local authorities introduced a transport policy），再在先行词 policy 后面紧跟 which 引导的定语拖车（which limits severe road congestion）。",
                "chunks": [
                    "local authorities",
                    "introduced",
                    "a transport policy",
                    "which limits",
                    "severe road congestion"
                ],
                "distractorChunks": ["who limits", "severe road congestions"],
                "fullSentence": "Local authorities introduced a transport policy which limits severe road congestion."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "居住在繁忙高速公路附近的城市居民饱受严重空气污染之苦。",
                "grammarHint": "主语 Urban residents 后面直接挂上 who 定语从句（who live near busy highways），再接主句谓语 suffer from 与不可数宾语 heavy air pollution。",
                "chunks": [
                    "urban residents",
                    "who live",
                    "near busy highways",
                    "suffer from",
                    "heavy air pollution"
                ],
                "distractorChunks": ["which live", "heavy air pollutions"],
                "fullSentence": "Urban residents who live near busy highways suffer from heavy air pollution."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "preserve habitats",
                        "paraphrase": "protect natural homes from damage",
                        "zh": "保护栖息地 ⇄ 守护自然家园免遭破坏",
                        "ruleType": "阅读高频核心替换"
                    },
                    {
                        "stem": "toxic emissions",
                        "paraphrase": "harmful exhaust gases",
                        "zh": "有毒排放物 ⇄ 有害尾气气体",
                        "ruleType": "近义换词"
                    },
                    {
                        "stem": "traffic congestion",
                        "paraphrase": "heavy road jams",
                        "zh": "交通拥堵 ⇄ 严重的道路塞车",
                        "ruleType": "近义换词"
                    },
                    {
                        "stem": "local authorities",
                        "paraphrase": "city council or government",
                        "zh": "地方当局 ⇄ 市政厅或地方政府",
                        "ruleType": "上下义替换"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 定语从句 先行词 拆解", "非限制性定语从句 逗号后不能用that"]
    },

    {
        "lessonId": "L2.2",
        "stageId": "stage_2",
        "order": 10,
        "skillTag": "grammar_vocab",
        "title": "把句子塞进主语和宾语槽：that / whether / what 名词性从句与同位语从句",
        "subtitle": "看穿剑桥学术文章里的抽象观点同位语（the notion/assumption that...），一秒分清它和定语从句",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #29~#40 名词性从句与抽象观点同位语从句精拆",
        "slides": [
            {
                "slideId": "L2.2_s1",
                "badge": "核心概念 1/3",
                "headline": "当一个词不够表达时：用 that / whether / what 把整句话打包塞进主语或宾语槽！",
                "explanation": "简单句用单个名词当主语或宾语，而学术长句常把【整件复杂的事】打包塞进名词槽位，这就是【名词性从句】！牢记三大打包袋分工：\n• **that + 完整句**：纯透明打包袋，本身无词义，打包“一条确定的事实或观点”；\n• **whether + 完整句**：打包“是否…”的疑问悬念（常跟在 `investigate / debate` 后面）；\n• **what + 残缺句**：等于 `the thing that`，自带成分，翻译成“所…的东西/发现”（如 `What scientists found shocked the public.`）！",
                "visualExample": {
                    "sentence": "Psychologists investigate whether excessive screen time harms adolescent memory.",
                    "highlights": [
                        {"text": "Psychologists", "role": "subject", "label": "主句主语"},
                        {"text": "investigate", "role": "verb", "label": "主句谓语(调查研究)"},
                        {"text": "whether", "role": "signal", "label": "宾语从句引导词(是否)"},
                        {"text": "excessive screen time harms adolescent memory", "role": "object", "label": "整句话充当调查的宾语!"},
                    ],
                    "zhTranslation": "心理学家调查研究【过度看屏幕的时间是否会损害青少年记忆力】。"
                },
                "quickCheck": {
                    "question": "读句首主语从句：“______ researchers discovered in the ice core challenged earlier climate models.”（研究人员在冰芯中所发现的东西挑战了早期的气候模型），句首该填哪个引导词？",
                    "options": [
                        "What — 引导主语从句并兼作 discovered 的宾语",
                        "That — 引导主语从句打包研究人员在冰芯中的既定发现事实",
                        "Whether — 引导主语从句表达冰芯发现是否挑战旧模型"
                    ],
                    "correctIndex": 0,
                    "why": "从句里谓语 discovered 后面缺宾语（that 不能充当宾语成分），必须派自带名词成分的 What 上场（What = the data that，意为“研究人员所发现的事物”）。"
                }
            },
            {
                "slideId": "L2.2_s2",
                "badge": "阅读必杀 2/3",
                "headline": "剑桥阅读观点题密码：抽象名词 + that 同位语从句（中间直接画等号 =）！",
                "explanation": "阅读配对题和判断题最爱出现：`the notion that...`（…的观念）、`the assumption that...`（…的假设）、`the consensus that...`（…的共识）、`the controversy over whether...`。这种跟在抽象思想名词后面、**直接揭示该观念具体内容**的从句就叫【同位语从句】！读的时候直接在名词和 that 从句中间画个等号 `=`，核心论点一眼看穿！",
                "visualExample": {
                    "sentence": "Recent trials challenge the assumption that multitasking improves study outcomes.",
                    "highlights": [
                        {"text": "Recent trials", "role": "subject", "label": "主句主语"},
                        {"text": "challenge", "role": "verb", "label": "主句态度动词(质疑/挑战)"},
                        {"text": "the assumption", "role": "object", "label": "抽象观点外壳(假设)"},
                        {"text": "that multitasking improves study outcomes", "role": "modifier", "label": "同位语从句(=假设的具体内容!)"},
                    ],
                    "zhTranslation": "近期的实验挑战了【一心多用能提升学习成果】这一假设。"
                },
                "quickCheck": {
                    "question": "在例句 “Recent trials challenge the assumption that multitasking improves study outcomes.” 中，实验结果到底支不支持“一心多用能提升学习成果”？",
                    "options": [
                        "明确支持，因为从句直接写出了能提升学习成果的正面结论",
                        "尚未定论，因为实验只提出了假设而并未给出正反验证结果",
                        "明确反对，因为主句动词直接质疑并推翻了这一流行假设"
                    ],
                    "correctIndex": 2,
                    "why": "这就是雅思阅读最经典的同位语陷阱！that 从句只是摆出靶子观点（假设的内容），主句谓语 challenge 才是作者和实验对这个靶子的否定态度！"
                }
            },
            {
                "slideId": "L2.2_s3",
                "badge": "高分进阶 3/3",
                "headline": "三秒鉴定“同位语从句” vs “定语从句”：只看 that 后面缺不缺零件！",
                "explanation": "同样是 `名词 + that...`，怎么一秒分清？\n• **定语从句**：`that` 在从句里要兼职当主语或宾语，去掉 `that` 后面的句子是**残缺的**（如 `the assumption [that misled the public]` 缺主语 ➔ 误导公众的那个假设）；\n• **同位语从句**：`that` 只当纯打包袋，去掉 `that` 后面的句子依然**主谓宾齐全**（如 `the assumption [that the earth is flat]` 主系表完整 ➔ “地球是平的”这一假设）！",
                "visualExample": {
                    "sentence": "Scientists reached a consensus that early intervention shapes cognitive outcomes.",
                    "highlights": [
                        {"text": "Scientists", "role": "subject", "label": "主语"},
                        {"text": "reached", "role": "verb", "label": "谓语"},
                        {"text": "a consensus", "role": "object", "label": "抽象名词(共识)"},
                        {"text": "that early intervention shapes cognitive outcomes", "role": "modifier", "label": "主谓宾完整 ➔ 同位语从句!"},
                    ],
                    "zhTranslation": "科学家们达成了一项共识，即早期干预会塑造认知成果。"
                },
                "quickCheck": {
                    "question": "判断句子 “Many linguists remain skeptical about the notion that AI will replace human translators.” 中的 `that AI will replace human translators` 是什么从句？",
                    "options": [
                        "定语从句，关系代词 that 在从句内部充当动词 replace 的宾语成分",
                        "同位语从句，that 后主谓宾完整并直接揭示抽象名词 notion 的内容",
                        "宾语从句，直接跟在形容词 skeptical 后面充当整句话的受事动作对象"
                    ],
                    "correctIndex": 1,
                    "why": "去掉 that 后，“AI（主）will replace（谓）human translators（宾）”结构 100% 完整，专门揭示 notion（观念）的具体命题内容，是标准的同位语从句！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "notion",
                "syllables": ["no", "tion"],
                "morphemeTip": "not(知晓认识 note) + ion(名词) ➔ 人们脑海里的某种观念、看法（同位语高频词：the notion that...）",
                "phonetic": "/ˈnəʊʃn/",
                "pos": "n.",
                "zh": "观念，看法，概念"
            },
            {
                "word": "assumption",
                "syllables": ["as", "sump", "tion"],
                "morphemeTip": "as + sump(拿来假定 assume) + tion ➔ 未经充分证实就默认成立的“假定、臆断”（the assumption that...）",
                "phonetic": "/əˈsʌmpʃn/",
                "pos": "n.",
                "zh": "假定，假设，臆断"
            },
            {
                "word": "consensus",
                "syllables": ["con", "sen", "sus"],
                "morphemeTip": "con(共同一致) + sens(感觉看法 sense) + us ➔ 大家看法达成一致 ➔ 共识、一致意见（搭配 reach a consensus）",
                "phonetic": "/kənˈsensəs/",
                "pos": "n.",
                "zh": "共识，一致的意见"
            },
            {
                "word": "controversy",
                "syllables": ["con", "tro", "ver", "sy"],
                "morphemeTip": "contro(针锋相对 contra) + vers(转向) + y ➔ 各方观点对着干 ➔ 公开争论、争议",
                "phonetic": "/ˈkɒntrəvɜːsi/",
                "pos": "n.",
                "zh": "争论，争议，论战"
            },
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "phenomen(显现出来的迹象) + on ➔ 社会或自然现象（特殊复数必记：phenomena！）",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "现象，迹象"
            },
            {
                "word": "investigate",
                "syllables": ["in", "ves", "ti", "gate"],
                "morphemeTip": "in(深入进去) + vestig(追踪脚印痕迹) + ate(动词) ➔ 顺着线索深入调查研究（后面常接 whether 宾语从句）",
                "phonetic": "/ɪnˈvestɪɡeɪt/",
                "pos": "v.",
                "zh": "调查，研究，侦查"
            },
            {
                "word": "skeptical",
                "syllables": ["skep", "ti", "cal"],
                "morphemeTip": "skept(仔细审视怀疑) + ical(形容词) ➔ 持怀疑态度的（英式亦拼作 sceptical，阅读态度题必考词！）",
                "phonetic": "/ˈskeptɪkl/",
                "pos": "adj.",
                "zh": "持怀疑态度的，怀疑的"
            },
            {
                "word": "outcome",
                "syllables": ["out", "come"],
                "morphemeTip": "out(出来) + come(走出来的结果) ➔ 实验、教育或谈判的最终结果、成果（写作高级替换 result！）",
                "phonetic": "/ˈaʊtkʌm/",
                "pos": "n.",
                "zh": "结果，成果，结局"
            }
        ],
        "microReading": {
            "title": "Debating Digital Multitasking in Classrooms（课堂数字多任务处理的学界之争）",
            "segments": [
                {"text": "In recent years,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this classroom", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phenomenon", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "observed across secondary schools", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has sparked", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "intense", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "controversy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "controversy"},
                {"text": "among digital curriculum educators.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Cognitive scientists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conducting controlled memory trials", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "investigate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "investigate"},
                {"text": "whether", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "constant tablet notifications", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "weaken deep reading during evening study sessions.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Many experts", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "skeptical", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "skeptical"},
                {"text": "about the popular", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "assumption", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "assumption"},
                {"text": "that teenagers process multiple screens effortlessly,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "even though software vendors praise interactive apps.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Instead,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "researchers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have reached", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a clear", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consensus", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "consensus"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "uninterrupted focus", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "produces stronger academic", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outcomes", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "outcome"},
                {"text": "than outdated", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "notions", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "notion"},
                {"text": "of rapid multitasking.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Teachers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who silence classroom alerts", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also report", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "what motivates adolescents to complete demanding chapters without constant digital distractions.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "近年来，在各中学观察到的这种课堂现象在数字化课程教育工作者中引发了激烈争议。开展受控记忆实验的认知科学家目前正在调查频繁的平板电脑通知是否会在晚间自习时段削弱深度阅读。尽管软件供应商大力赞扬互动应用程序，许多专家对“青少年能毫不费力地同时处理多块屏幕”这一流行假设依然持怀疑态度。相反，研究人员已经达成明确共识，即不受打扰的专注比过时的快速多任务观念更能产出优异的学业成果。关闭课堂弹窗提醒的教师们也报告了是什么激励青少年在没有持续数字干扰的情况下读完高难度章节。",
            "comprehensionCheck": {
                "question": "根据短文第三句，专家们对 “teenagers process multiple screens effortlessly”（青少年能轻松同时处理多块屏幕）这一假设持什么态度？",
                "options": [
                    "持怀疑与否定态度，认为不受干扰的专注才能带来更佳学业成果",
                    "持赞同与推广态度，认为当代青少年已具备高效处理多块屏幕的能力",
                    "持中立观望态度，认为平板电脑通知对深度阅读的影响尚无共识"
                ],
                "correctIndex": 0,
                "explanation": "主句明确写出 “Many experts remain skeptical about the popular assumption that...”，skeptical（怀疑的）直接否定了后面同位语从句里的流行臆断。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "剥离主语后面的长同位语从句！在 “The widespread notion [that...] ignores...” 中，点击找出整句话真正的【主句核心主语名词】与【主句谓语动词】（共 2 个词）：",
                "tokens": ["The", "widespread", "notion", "that", "smartphones", "boost", "multitasking", "ignores", "clinical", "facts."],
                "targetIndices": [2, 7],
                "explanation": "that smartphones boost multitasking 整句都是解释 notion 具体内容的同位语从句！跳过它之后，主句真正的主干是 notion（观念）+ ignores（无视）+ clinical facts！"
            },
            {
                "kind": "svo_spotter",
                "prompt": "当 What 主语从句站在句首时，整串 “What scientists observed in the lab” 相当于一个单数大主语！请点击找出紧随其后的【主句核心谓语动词】（只点选 1 个词）：",
                "tokens": ["What", "scientists", "observed", "in", "the", "lab", "challenged", "traditional", "assumptions."],
                "targetIndices": [6],
                "explanation": "observed 是被关在 What 主语从句内部的动词；整个从句结束后，challenged（挑战了）才是整句话真正的谓语发动机！"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "研究人员调查了早期的音乐训练是否能改善学习成果。",
                "grammarHint": "主语谓语 Researchers investigated + 悬念引导词 whether（是否）+ 完整宾语从句 early music training improves learning outcomes。",
                "chunks": [
                    "researchers",
                    "investigated",
                    "whether",
                    "early music training",
                    "improves",
                    "learning outcomes"
                ],
                "distractorChunks": ["what", "improve"],
                "fullSentence": "Researchers investigated whether early music training improves learning outcomes."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "科学家们达成了一项明确共识，即充足的睡眠能保护记忆力。",
                "grammarHint": "用 reach a clear consensus that... 同位语从句结构，that 后面接主谓宾完整的客观事实句 sufficient sleep protects memory。",
                "chunks": [
                    "scientists",
                    "reached",
                    "a clear consensus",
                    "that",
                    "sufficient sleep",
                    "protects memory"
                ],
                "distractorChunks": ["which", "protect memory"],
                "fullSentence": "Scientists reached a clear consensus that sufficient sleep protects memory."
            },
            {
                "kind": "causal_chain_builder",
                "theme": "学术文章“质疑旧假设 ➔ 调查求证 ➔ 达成新共识”逻辑链",
                "zhChain": ["学者对未经证实的旧假设持怀疑态度", "深入调查屏幕习惯是否影响专注度", "最终达成限制课堂通知的明确共识"],
                "sentenceTemplate": "Scholars remain [0] about the old [1], investigate whether screens harm focus, and reach a new [2].",
                "wordBank": ["skeptical", "assumption", "consensus", "controversy", "phenomenon"],
                "expectedSlots": ["skeptical", "assumption", "consensus"],
                "fullModelSentence": "Scholars remain skeptical about the old assumption, investigate whether screens harm focus, and reach a new consensus."
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 同位语从句与定语从句区别", "英语名词性从句 what whether that"]
    },

    {
        "lessonId": "L2.3",
        "stageId": "stage_2",
        "order": 11,
        "skillTag": "grammar_vocab",
        "title": "雅思第一黄金逻辑：Although / While / Whereas 让步对比（逗号后主句永远是重心）",
        "subtitle": "戒掉 Although...but 致命语病，一秒锁定阅读作者真实底牌与大作文让步转折重心",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #41~#52 让步转折与双边对比逻辑句精拆",
        "slides": [
            {
                "slideId": "L2.3_s1",
                "badge": "核心概念 1/3",
                "headline": "第一铁律：用了 Although / While，逗号后面绝不能再写 but！",
                "explanation": "受中文“虽然…但是…”惯性影响，无数考生顺手写出 `Although electric cars are clean, but they are expensive ❌`——这在雅思考官眼里是直接把语法分压到 5.5 的硬伤！英文规定两分句之间只能有一个连词老板：前半句既然用了 **Although / While / Even though**，逗号后面直接摆干净的主句，严禁画蛇添足加 `but`！",
                "visualExample": {
                    "sentence": "Although electric buses require high initial investment, cities save maintenance costs.",
                    "highlights": [
                        {"text": "Although", "role": "signal", "label": "让步连词(严禁配 but!)"},
                        {"text": "electric buses require high initial investment,", "role": "modifier", "label": "次要让步从句(退一步承认)"},
                        {"text": "cities", "role": "subject", "label": "★主句主语"},
                        {"text": "save", "role": "verb", "label": "★主句核心动词"},
                        {"text": "maintenance costs", "role": "object", "label": "★主句宾语"},
                    ],
                    "zhTranslation": "虽然电动公交需要高昂的初期投资，（但是）城市能省下长期的维护成本。"
                },
                "quickCheck": {
                    "question": "下面哪一句是零语法错误、能直接写进大作文的 7 分让步句？",
                    "options": [
                        "Although remote work is flexible, but teamwork may suffer.",
                        "Although remote work is flexible, teamwork may suffer.",
                        "Although remote work is flexible, however teamwork suffers."
                    ],
                    "correctIndex": 1,
                    "why": "Although 是从属连词，本身已完成主从两分句的连接；逗号后面若再叠加并列连词 but 或无分号隔开的副词 however 均属语法硬伤，直接接干净主句才是满分写法。"
                }
            },
            {
                "slideId": "L2.3_s2",
                "badge": "核心概念 2/3",
                "headline": "阅读主旨与态度题神器：看到 While / Although A, B ➔ 重心 100% 在【B】！",
                "explanation": "想象老板对你说：“虽然你这个月加班很辛苦（A），但方案客户还是不满意（B）。”老板真正想说的是 A 还是 B？当然是 **B**！剑桥阅读考段落大意和作者态度时，最喜欢拿前半句 `While/Although A` 编造诱饵干扰项——记住：**逗号后面的主句 B 才是作者真正的底牌！**",
                "visualExample": {
                    "sentence": "While tourism boosts local income, fragile ecosystems deteriorate rapidly.",
                    "highlights": [
                        {"text": "While tourism boosts local income,", "role": "modifier", "label": "诱饵铺垫(常见错误选项!)"},
                        {"text": "fragile ecosystems", "role": "subject", "label": "★作者真正担忧的主语"},
                        {"text": "deteriorate", "role": "verb", "label": "★重心核心谓语(恶化)"},
                        {"text": "rapidly", "role": "modifier", "label": "程度副词"},
                    ],
                    "zhTranslation": "尽管旅游业能增加当地收入，脆弱的生态系统却在迅速恶化。"
                },
                "quickCheck": {
                    "question": "读完例句 “While tourism boosts local income, fragile ecosystems deteriorate rapidly.”，作者对当地无节制旅游业的真正态度是？",
                    "options": [
                        "担忧与警示，论述重心落在逗号后主句“脆弱生态系统正在迅速恶化”",
                        "赞赏与肯定，论述重心落在句首从句“旅游业显著增加了当地居民收入”",
                        "客观折中，认为当地旅游创收与生态环境恶化两方面重要程度完全对等"
                    ],
                    "correctIndex": 0,
                    "why": "While 放在句首等于 Although（尽管），只做礼貌让步；逗号后的主句 “fragile ecosystems deteriorate rapidly” 才是作者真正敲响的警钟！"
                }
            },
            {
                "slideId": "L2.3_s3",
                "badge": "高分进阶 3/3",
                "headline": "对比双子星：句中对称反差用 whereas，句间强转折用 nevertheless",
                "explanation": "除了句首的 Although / While，再把两个高频高分逻辑词收入囊中：\n1. **`, whereas`**（然而/反观）：专门在句中连接两个截然相反的对比群体（小作文静态对比神词：甲方偏爱 X，`, whereas` 乙方依赖 Y）；\n2. **`Nevertheless,`**（然而/尽管如此）：高级学术版 `However,`，独立放在第二句句首加逗号，转折气场瞬间拉满！",
                "visualExample": {
                    "sentence": "Older citizens prefer printed newspapers, whereas young adults rely on mobile feeds.",
                    "highlights": [
                        {"text": "Older citizens prefer printed newspapers,", "role": "modifier", "label": "对比甲方"},
                        {"text": "whereas", "role": "signal", "label": "对称强对比连词"},
                        {"text": "young adults", "role": "subject", "label": "对比乙方主语"},
                        {"text": "rely", "role": "verb", "label": "核心动词"},
                        {"text": "on mobile feeds", "role": "object", "label": "对比乙方对象"},
                    ],
                    "zhTranslation": "年长市民偏爱纸质报纸，反观年轻人则依赖手机信息流。"
                },
                "quickCheck": {
                    "question": "小作文对比两类能源数据时：“法国核电占比高达 70%，______ 邻国德国更依赖风能与太阳能。” 空格填哪个词最地道？",
                    "options": [
                        "because — 引出法国核电占比偏高的深层原因",
                        "therefore — 顺势推导邻国发展风光能源的结果",
                        "whereas — 在句中连接两类对象的对称反差对比"
                    ],
                    "correctIndex": 2,
                    "why": "法国重核电 vs 德国重风光，属于典型的双边对称反差，用逗号加 whereas 连接既紧凑又极具剑桥学术感。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "although",
                "syllables": ["al", "though"],
                "morphemeTip": "al(全部) + though(尽管) ➔ 虽然、尽管（语法死规矩：用了它，后半句绝不再写 but！）",
                "phonetic": "/ɔːlˈðəʊ/",
                "pos": "conj.",
                "zh": "虽然，尽管"
            },
            {
                "word": "whereas",
                "syllables": ["where", "as"],
                "morphemeTip": "where(在…处) + as(正如) ➔ 反观另一方则是… ➔ 然而、鉴于（小作文双组数据对比王牌连词）",
                "phonetic": "/ˌweərˈæz/",
                "pos": "conj.",
                "zh": "然而，鉴于（用于前后对称对比）"
            },
            {
                "word": "nevertheless",
                "syllables": ["nev", "er", "the", "less"],
                "morphemeTip": "三词拼合零失误：never + the + less ➔ 一点也不减弱转折力度 ➔ 然而、尽管如此（句首后必打逗号）",
                "phonetic": "/ˌnevəðəˈles/",
                "pos": "adv.",
                "zh": "然而，不过，尽管如此"
            },
            {
                "word": "investment",
                "syllables": ["in", "vest", "ment"],
                "morphemeTip": "in(投进去) + vest(资金装备) + ment(名词尾巴) ➔ 资金或基础设施的投入、投资",
                "phonetic": "/ɪnˈvestmənt/",
                "pos": "n.",
                "zh": "投资，投入"
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "源自 maintain（维持），听力写作超级拼写坑：变名词后中间音节缩为 **te**（main·te·nance），绝不是 tain！",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养；维持"
            },
            {
                "word": "deteriorate",
                "syllables": ["de", "te", "ri", "o", "rate"],
                "morphemeTip": "de(一路往下滑) + terio(更糟) + rate ➔ 状况不断变糟 ➔ 恶化、退化（阅读与写作替换 get worse 头号高分动词！）",
                "phonetic": "/dɪˈtɪəriəreɪt/",
                "pos": "v.",
                "zh": "恶化，变坏，退化"
            },
            {
                "word": "beneficial",
                "syllables": ["ben", "e", "fi", "cial"],
                "morphemeTip": "bene(好，同源 benefit) + ficial(形容词) ➔ 带来益处的 ➔ 有益的（搭配 be beneficial to，彻底告别小学生词 good！）",
                "phonetic": "/ˌbenɪˈfɪʃl/",
                "pos": "adj.",
                "zh": "有益的，有利的"
            },
            {
                "word": "initial",
                "syllables": ["in", "i", "tial"],
                "morphemeTip": "in(刚迈入) + it(走) + ial ➔ 起步阶段的 ➔ 最初的、初期的（常搭配 initial investment 初期投资）",
                "phonetic": "/ɪˈnɪʃl/",
                "pos": "adj.",
                "zh": "最初的，初期的，开始的"
            }
        ],
        "microReading": {
            "title": "Electric Buses: Short-Term Cost vs Long-Term Value（电动公交的前期成本与长远价值）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "although"},
                {"text": "battery buses demand substantial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "initial", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "initial"},
                {"text": "investment", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "investment"},
                {"text": "from municipal budgets,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clean public fleets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prove", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "highly", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "beneficial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "beneficial"},
                {"text": "for crowded metropolitan capitals.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Traditional diesel engines", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "operating in congested streets", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "require", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "expensive mechanical", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintenance,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "whereas", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "whereas"},
                {"text": "electric motors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far fewer moving parts.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "While", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "some veteran drivers still question winter charging speed,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "depot engineers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "installing rapid chargers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have shortened", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "turnaround times significantly.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Passengers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who commute along busy avenues", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also appreciate", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that quieter cabins reduce street noise near residential apartment blocks.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "nevertheless"},
                {"text": "urban air quality", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across industrial basins", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "will", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deteriorate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deteriorate"},
                {"text": "rapidly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "without zero-emission transit networks replacing aging diesel vehicles.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "虽然电池电动公交需要市政预算提供可观的初期投资，清洁公共交通车队对拥挤的大都市首都而言依然证明极为有益。在拥堵街道运行的传统柴油发动机需要昂贵的机械维护，反观电动机包含的活动零件则少得多。尽管一些老司机仍然质疑冬季充电速度，但安装快速充电桩的场站工程师已大幅缩短了周转时间。沿着繁忙大道通勤的乘客也很赞赏更安静的车厢减少了居民公寓楼附近的街道噪音。然而，如果没有取代老旧柴油车辆的零排放公交网络，工业盆地的城市空气质量将会迅速恶化。",
            "comprehensionCheck": {
                "question": "综合全文的 Although 与 Nevertheless 两大转折重心，作者对推广电动公交车的核心立场是？",
                "options": [
                    "反对盲目推广，认为前期电池采购投入过高且冬季充电速度仍遭司机质疑",
                    "坚定支持推广，认为电动公交维护成本更低且能防止城市空气质量迅速恶化",
                    "主张暂缓替换，建议保留传统柴油车队直到冬季快充技术彻底成熟之后再议"
                ],
                "correctIndex": 1,
                "explanation": "首句 Although 让步完前期投入后，主句立刻亮明核心判断 “prove highly beneficial”；末句更在 Nevertheless 后强调没有它空气质量将迅速恶化（deteriorate）。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "重心捕捉实战：跳过句首 While 引导的次要让步从句，点击找出代表作者真正立场的【主句核心主语】和【主句谓语动词】（共 2 个词）：",
                "tokens": ["While", "highway", "expansion", "demands", "heavy", "investment,", "rail", "networks", "prevent", "severe", "congestion."],
                "targetIndices": [7, 8],
                "explanation": "逗号前的 While highway expansion demands heavy investment 只是让步铺垫；逗号后的主句主干 networks（主语核心词）+ prevent（主句谓语）才是整句重心！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大作文双边让步转折高分造句",
                "zhChain": ["退一步承认：绿色设施需要高昂初期投资", "主句立重心：大幅削减长期维护开支", "最终定性：对城市可持续发展极为有益"],
                "sentenceTemplate": "[0] green facilities require high [1] investment, they cut maintenance costs and prove highly [2].",
                "wordBank": ["Although", "initial", "beneficial", "whereas", "deteriorate"],
                "expectedSlots": ["Although", "initial", "beneficial"],
                "fullModelSentence": "Although green facilities require high initial investment, they cut maintenance costs and prove highly beneficial."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "虽然电动公交车需要高昂的初期投资，但城市能省下长期的维护成本。",
                "grammarHint": "牢记铁律：前半句用了 Although，逗号后面直接写主句 cities save long-term maintenance costs，严禁加 but！",
                "chunks": [
                    "although",
                    "electric buses",
                    "require",
                    "high initial investment,",
                    "cities save",
                    "long-term maintenance costs"
                ],
                "distractorChunks": ["but cities save", "long-term maintainance costs"],
                "fullSentence": "Although electric buses require high initial investment, cities save long-term maintenance costs."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "年长市民偏爱纸质报纸，反观年轻人则依赖数字新闻信息流。",
                "grammarHint": "对称反差对比：前半句写甲方，打逗号后用 whereas（反观/然而）引出乙方 young adults rely on digital news feeds。",
                "chunks": [
                    "older citizens",
                    "prefer",
                    "printed newspapers,",
                    "whereas",
                    "young adults",
                    "rely on digital news feeds"
                ],
                "distractorChunks": ["nevertheless", "relies on digital news feeds"],
                "fullSentence": "Older citizens prefer printed newspapers, whereas young adults rely on digital news feeds."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "deteriorate",
                        "paraphrase": "become progressively worse",
                        "zh": "恶化 ⇄ 状况持续变糟",
                        "ruleType": "阅读高频核心替换"
                    },
                    {
                        "stem": "beneficial",
                        "paraphrase": "have a positive effect",
                        "zh": "有益的 ⇄ 产生积极正面影响",
                        "ruleType": "词性转换改写"
                    },
                    {
                        "stem": "initial",
                        "paraphrase": "at the very beginning",
                        "zh": "最初的 ⇄ 在最开始起步阶段",
                        "ruleType": "近义释义"
                    },
                    {
                        "stem": "nevertheless",
                        "paraphrase": "despite this fact",
                        "zh": "然而/尽管如此 ⇄ 尽管存在上述事实",
                        "ruleType": "逻辑信号替换"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 让步转折 Although While 定位", "雅思大作文 让步段写法 whereas"]
    },

    {
        "lessonId": "L2.4",
        "stageId": "stage_2",
        "order": 12,
        "skillTag": "grammar_vocab",
        "title": "高分无连词浓缩器：-ing 主动分词与 -ed 被动分词作后置定语及伴随状语",
        "subtitle": "读懂删掉 which/who 连接词的浓缩学术长句，学会用句尾 , doing... 自然结果分词冲刺写作 7 分",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #53~#66 非谓语主动与被动分词浓缩句精拆",
        "slides": [
            {
                "slideId": "L2.4_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么一句话没连词却冒出两个 -ed？揭秘“定语从句瘦身术”！",
                "explanation": "很多同学读剑桥阅读最崩溃的瞬间：`The components manufactured in Asia passed the test.`——怎么没连词就冒出两个动词？！真相是：第一个 `manufactured in Asia` 原本是 `which were manufactured in Asia`，作者嫌 `which were` 啰嗦直接删掉了！铁律：**名词后紧跟【-ed + 介词短语】，99% 是“被…的”修饰挂件，跳过它，后面那个才是唯一真谓语！**",
                "visualExample": {
                    "sentence": "Electronic components manufactured in automated plants require strict inspection.",
                    "highlights": [
                        {"text": "Electronic components", "role": "subject", "label": "整句真主语"},
                        {"text": "manufactured in automated plants", "role": "modifier", "label": "-ed 被动挂件(被工厂制造的)"},
                        {"text": "require", "role": "verb", "label": "★整句唯一真谓语!"},
                        {"text": "strict inspection", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "（在自动化工厂里被制造出来的）电子零部件需要经过严格检验。"
                },
                "quickCheck": {
                    "question": "读句子 “Products designed by innovative engineers attract global buyers.” 谁才是整句话真正的【主干谓语动词】？",
                    "options": [
                        "designed — 紧接主语之后最先出现的过去式核心动作",
                        "innovative — 决定产品能否赢得全球买家的关键特征词",
                        "attract — 跳过后置被动分词短语之后的唯一主句真谓语"
                    ],
                    "correctIndex": 2,
                    "why": "如果 designed 是真谓语，后面的 attract 就没有连词和主语了；designed by innovative engineers 等于 which are designed by...（后置被动分词挂件），括起跳过后主干即 Products attract global buyers！"
                }
            },
            {
                "slideId": "L2.4_s2",
                "badge": "核心概念 2/3",
                "headline": "-ing 主动 vs -ed 被动一秒口诀：看前面的名词是“自己干”还是“被别人干”！",
                "explanation": "同样是删掉 `who/which + be` 浓缩出来的后置挂件，到底用 `-ing` 还是 `-ed`？只需问自己一句：前面被修饰的名词（逻辑主语）跟这个动作是什么关系？\n• 名词**自己主动发出动作** ➔ 用 **`-ing`**（如 `enterprises adopting clean tech` 主动采用清洁技术的企业）；\n• 名词**被动承受动作** ➔ 用 **`-ed`**（如 `energy generated by wind` 被风力发出来的能源）！",
                "visualExample": {
                    "sentence": "Companies adopting innovative software boost workforce productivity.",
                    "highlights": [
                        {"text": "Companies", "role": "subject", "label": "真主语(主动发出采用动作)"},
                        {"text": "adopting innovative software", "role": "modifier", "label": "-ing 主动挂件(采用软件的)"},
                        {"text": "boost", "role": "verb", "label": "真谓语(提升)"},
                        {"text": "workforce productivity", "role": "object", "label": "宾语(员工生产力)"},
                    ],
                    "zhTranslation": "（主动采用创新软件的）公司提升了员工生产力。"
                },
                "quickCheck": {
                    "question": "想表达“由智能机器人组装的汽车”，空格该填哪个分词形式？“vehicles ______ by smart robots”",
                    "options": [
                        "assembling — 用现在分词修饰汽车正在持续进行的生产过程",
                        "assembled — 汽车被动承受组装动作，用过去分词作定语",
                        "assemble — 跟在复数名词后面直接使用动词原形表示常态"
                    ],
                    "correctIndex": 1,
                    "why": "汽车（vehicles）与组装（assemble）是被动承受关系，且后面有明显的被动施动者 by smart robots，果断用 assembled。"
                }
            },
            {
                "slideId": "L2.4_s3",
                "badge": "写作提分 3/3",
                "headline": "句尾 “, doing...” 结果伴随挂件：大作文和小作文丝滑衔接的秘密武器",
                "explanation": "写完一个完整主句后，想顺势写出“这件事自然带来的结果”或“小作文数据最终达到的数值”，不用另起短句写 `And this improves...`，直接在句尾打逗号加 **`, doing...`**（如 `, eliminating human errors.` 或小作文 `, overtaking coal in 2018.`），彻底杜绝逗号粘连句（Comma Splice），句式档次立涨 0.5 分！",
                "visualExample": {
                    "sentence": "Factories automate assembly lines, eliminating repetitive manual tasks.",
                    "highlights": [
                        {"text": "Factories", "role": "subject", "label": "主语"},
                        {"text": "automate", "role": "verb", "label": "核心动词"},
                        {"text": "assembly lines,", "role": "object", "label": "宾语"},
                        {"text": "eliminating repetitive manual tasks", "role": "modifier", "label": ", doing 自然结果伴随状语"},
                    ],
                    "zhTranslation": "工厂使流水线实现自动化，从而消除了重复性的体力任务。"
                },
                "quickCheck": {
                    "question": "用句尾分词升级大作文句子：“Cities expand metro lines, ______ severe road congestion.”（从而缓解了严重的道路拥堵），该填哪个？",
                    "options": [
                        "reducing — 逗号后用现在分词顺势引出自然伴随的结果",
                        "reduce — 逗号后直接跟动词原形与前面主句构成并列谓语动作",
                        "reduced — 逗号后用过去分词表示道路拥堵已被彻底消除"
                    ],
                    "correctIndex": 0,
                    "why": "单靠逗号连两个谓语属于严重语法错误（Comma Splice）；改用现在分词 reducing 充当自然结果状语，语法严丝合缝！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "automate",
                "syllables": ["au", "to", "mate"],
                "morphemeTip": "auto(自动) + mate(动词化) ➔ 用机器软件取代纯手工 ➔ 使自动化",
                "phonetic": "/ˈɔːtəmeɪt/",
                "pos": "v.",
                "zh": "使自动化"
            },
            {
                "word": "efficiency",
                "syllables": ["ef", "fi", "cien", "cy"],
                "morphemeTip": "ef(出成果) + fic(做) + iency(名词) ➔ 投入最少产出最多的运作效率（注意双写 f）",
                "phonetic": "/ɪˈfɪʃnsi/",
                "pos": "n.",
                "zh": "效率，效能"
            },
            {
                "word": "productivity",
                "syllables": ["pro", "duc", "tiv", "i", "ty"],
                "morphemeTip": "product(产出) + iv + ity(名词尾巴) ➔ 员工或工厂单位时间的产出能力 ➔ 生产力、生产率",
                "phonetic": "/ˌprɒdʌkˈtɪvəti/",
                "pos": "n.",
                "zh": "生产力，生产率"
            },
            {
                "word": "manufacture",
                "syllables": ["man", "u", "fac", "ture"],
                "morphemeTip": "manu(手) + fact(制作 factory) + ure ➔ 工厂工业化批量制造、生产（常考过去分词 manufactured in...）",
                "phonetic": "/ˌmænjuˈfæktʃə(r)/",
                "pos": "v.",
                "zh": "（大规模）制造，生产"
            },
            {
                "word": "component",
                "syllables": ["com", "po", "nent"],
                "morphemeTip": "com(共同) + pon(组合放置) + ent ➔ 组成机器或体系的零部件、核心要素",
                "phonetic": "/kəmˈpəʊnənt/",
                "pos": "n.",
                "zh": "零部件，组成部分，要素"
            },
            {
                "word": "innovative",
                "syllables": ["in", "no", "va", "tive"],
                "morphemeTip": "in(引入) + nov(新颖 novel) + ative(形容词) ➔ 推陈出新的 ➔ 创新的（注意双写 n，科技母题必背！）",
                "phonetic": "/ˈɪnəveɪtɪv/",
                "pos": "adj.",
                "zh": "创新的，采用新方法的"
            },
            {
                "word": "workforce",
                "syllables": ["work", "force"],
                "morphemeTip": "work(工作) + force(力量队伍) ➔ 一个企业或国家的全体员工、劳动力群体（合成词连写）",
                "phonetic": "/ˈwɜːkfɔːs/",
                "pos": "n.",
                "zh": "劳动力，全体员工"
            },
            {
                "word": "eliminate",
                "syllables": ["e", "lim", "i", "nate"],
                "morphemeTip": "e(向外清出) + limin(门槛界限) + ate ➔ 彻底扫地出门 ➔ 消除、根除（高级替换 remove / get rid of！）",
                "phonetic": "/ɪˈlɪmɪneɪt/",
                "pos": "v.",
                "zh": "消除，根除，剔除"
            }
        ],
        "microReading": {
            "title": "Smart Factories & Skilled Workers（智能工厂自动化与劳动力升级）",
            "segments": [
                {"text": "Precision", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "components", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "component"},
                {"text": "manufactured", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "manufacture"},
                {"text": "in modern robotics plants", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "meet", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strict international standards", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "required by global aviation clients.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Enterprises", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "adopting", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "innovative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "innovative"},
                {"text": "optical sensors", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "automate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "automate"},
                {"text": "hazardous assembly lines,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eliminating", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "costly human errors during overnight production shifts.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "some union representatives feared sudden layoffs,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "factories", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "introducing collaborative robots", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "actually reassigned", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "technicians", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to higher-paid supervisory roles.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "operational", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "efficiency", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "efficiency"},
                {"text": "rises", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sharply", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "across regional branches that integrate automated warehouses with digital inventory tracking systems.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "practical workshops", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "led by senior engineers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "help", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the existing", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "workforce", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "workforce"},
                {"text": "achieve higher", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "productivity", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "productivity"},
                {"text": "across every technical department", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "without losing jobs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在现代机器人制造厂里生产出的精密零部件符合全球航空客户所要求的严格国际标准。采用创新光学传感器的企业能够使高危装配流水线实现自动化，从而消除通宵生产班次中代价高昂的人为失误。尽管一些工会代表曾担心突然裁员，但引入协作机器人的工厂实际上将技术人员重新分配到了薪水更高的监管岗位。因此，在将自动化仓库与数字库存追踪系统整合起来的各区域分厂中，运营效率大幅上升。与此同时，由资深工程师带领的实操培训工坊也帮助现有员工队伍在各个技术部门在不失业的前提下实现更高的生产力。",
            "comprehensionCheck": {
                "question": "在短文第一句 “Precision components manufactured in modern robotics plants meet strict international standards...” 中，整句话真正的谓语动词是哪个？",
                "options": [
                    "meet — 跳过后置被动分词修饰语之后统领全句的主干谓语",
                    "manufactured — 紧跟主语核心词后表示生产动作的谓语",
                    "strict — 限定国际工业检测标准严格程度的核心表语词"
                ],
                "correctIndex": 0,
                "explanation": "manufactured in modern robotics plants 是后置被动分词短语（= which are manufactured...），整句主谓宾主干是 Precision components meet strict international standards！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "火眼金睛识破 -ed 与 -ing 连环双挂件！在下面无连词长句中，点击揪出唯一真正的【主干谓语动词】（只点选 1 个词）：",
                "tokens": ["Software", "developed", "by", "engineers", "working", "in", "Berlin", "improves", "factory", "efficiency."],
                "targetIndices": [7],
                "explanation": "developed by engineers（被工程师开发的）是 -ed 被动挂件，working in Berlin（在柏林工作的）是 -ing 主动挂件；两串挂件剥掉后，主干即 Software improves factory efficiency！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "科技自动化高分分词浓缩造句",
                "zhChain": ["企业采用本土团队设计的创新系统", "自动接管繁琐的数据核对工作", "从而消除人为失误并大幅提升生产力"],
                "sentenceTemplate": "Firms adopt [0] systems designed by local teams, [1] manual errors and boosting [2].",
                "wordBank": ["innovative", "eliminating", "productivity", "eliminate", "manufactured"],
                "expectedSlots": ["innovative", "eliminating", "productivity"],
                "fullModelSentence": "Firms adopt innovative systems designed by local teams, eliminating manual errors and boosting productivity."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在自动化工厂里制造的电子零部件符合严格的全球标准。",
                "grammarHint": "主语 Electronic components 后面紧跟 -ed 被动分词短语 manufactured in automated plants（被制造的），再接主句谓语宾语 meet strict global standards。",
                "chunks": [
                    "electronic components",
                    "manufactured",
                    "in automated plants",
                    "meet",
                    "strict global standards"
                ],
                "distractorChunks": ["manufacturing", "meets"],
                "fullSentence": "Electronic components manufactured in automated plants meet strict global standards."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "现代化工厂使危险的装配线实现自动化，从而消除了代价高昂的人为失误。",
                "grammarHint": "主句写完（Modern factories automate dangerous assembly lines,），句尾打逗号接现在分词伴随结果（eliminating costly human errors.）。",
                "chunks": [
                    "modern factories",
                    "automate",
                    "dangerous assembly lines,",
                    "eliminating",
                    "costly human errors"
                ],
                "distractorChunks": ["eliminate", "eliminated"],
                "fullSentence": "Modern factories automate dangerous assembly lines, eliminating costly human errors."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "eliminate",
                        "paraphrase": "completely remove",
                        "zh": "消除/根除 ⇄ 彻底移除",
                        "ruleType": "阅读高频核心替换"
                    },
                    {
                        "stem": "innovative",
                        "paraphrase": "novel and original",
                        "zh": "创新的 ⇄ 新颖独创的",
                        "ruleType": "近义换词"
                    },
                    {
                        "stem": "workforce",
                        "paraphrase": "all staff employed",
                        "zh": "全体劳动力/员工 ⇄ 受雇的全部职员",
                        "ruleType": "上下义释义"
                    },
                    {
                        "stem": "boost productivity",
                        "paraphrase": "increase output per hour",
                        "zh": "提升生产力 ⇄ 增加单位时间产出",
                        "ruleType": "学术概念释义"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 过去分词 后置定语 拆解", "雅思写作 分词作伴随结果状语"]
    },

    {
        "lessonId": "L2.5",
        "stageId": "stage_2",
        "order": 13,
        "skillTag": "grammar_vocab",
        "title": "客观学术腔的秘密：被动语态、It is argued that... 形式主语与 to do 目的状语",
        "subtitle": "告别满篇 I think / People say 口语大白话，用剑桥标准科研句壳稳拿学术语体高分",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #67~#78 被动语态与形式主语客观学术句精拆",
        "slides": [
            {
                "slideId": "L2.5_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么剑桥文章极少写“我们做了实验”？被动语态 + to do 目的状语！",
                "explanation": "日常聊天会说 `We did three trials to test the idea.`，但学术论文与雅思大小作文更关注【研究对象与工序本身】！把受事对象提到主语位，套上 **【be 动词 + 过去分词 (-ed)】**，再搭配句首或句尾的 **`To + 动词原形`（为了…目的状语）**，口语大白话一秒变身地道剑桥科研腔！",
                "visualExample": {
                    "sentence": "To test the hypothesis, controlled experiments were conducted in a university laboratory.",
                    "highlights": [
                        {"text": "To test the hypothesis,", "role": "modifier", "label": "To do 目的状语(为了检验假说)"},
                        {"text": "controlled experiments", "role": "subject", "label": "受事主语(对照实验)"},
                        {"text": "were conducted", "role": "verb", "label": "被动谓语(被实施)"},
                        {"text": "in a university laboratory", "role": "modifier", "label": "地点挂件"},
                    ],
                    "zhTranslation": "为了检验这项假说，对照实验在一所大学实验室里进行（被实施）。"
                },
                "quickCheck": {
                    "question": "小作文工业流程图写“废玻璃首先在工厂里被分类和清洗”，下面哪一句被动语态完全正确？",
                    "options": [
                        "Waste glass is first sorted and cleaned in the plant.",
                        "Waste glass first sorts and cleans inside the plant.",
                        "Workers are first sorted waste glass inside the plant."
                    ],
                    "correctIndex": 0,
                    "why": "废玻璃（waste glass）是不可数名词且为动作承受者（被分类、被清洗），必须搭配单数被动语态 is first sorted and cleaned。"
                }
            },
            {
                "slideId": "L2.5_s2",
                "badge": "核心概念 2/3",
                "headline": "大作文万能客观开场白：It is + 被动过去分词 + that 从句（形式主语）！",
                "explanation": "当你想引出普遍共识或学界观点时，别再千篇一律写 `Many people think...`！英文派“形式假主语” **It** 先占住句首，把真正的主语大从句甩到 **that** 后面：\n• **It is widely acknowledged that...**（人们普遍公认…）\n• **It is frequently argued that...**（常有观点认为…）\n• **It has been demonstrated that...**（已有研究证实…）\n阅读遇到它，目光直接跳到 `that` 后面抓核心命题！",
                "visualExample": {
                    "sentence": "It is widely acknowledged that early childhood education shapes lifelong habits.",
                    "highlights": [
                        {"text": "It", "role": "signal", "label": "形式假主语(占位替身)"},
                        {"text": "is widely acknowledged", "role": "verb", "label": "客观被动句壳(普遍公认)"},
                        {"text": "that early childhood education shapes lifelong habits", "role": "subject", "label": "★真正的核心命题主语"},
                    ],
                    "zhTranslation": "人们普遍公认，幼儿早期教育塑造终身习惯。"
                },
                "quickCheck": {
                    "question": "在阅读长句中看到 “It is often argued by urban economists that...”，最快抓住全句核心观点的读法是？",
                    "options": [
                        "立即回读上一段末尾句子，确认形式代词 It 具体指代哪座目标城市",
                        "重点分析介词 by 后的学者头衔，略过 that 后的次要举例",
                        "认出形式主语固定外壳，目光直接跳到 that 后面抓主谓宾命题"
                    ],
                    "correctIndex": 2,
                    "why": "形式主语 It 并不指代上文某件物品，只是给后面的 that 从句占位置；真正的核心观点 100% 在 that 从句内部！"
                }
            },
            {
                "slideId": "L2.5_s3",
                "badge": "考场避坑 3/3",
                "headline": "学术写作两大红线：evidence 永远不可数，不及物动词永远无被动！",
                "explanation": "用客观学术腔时务必避开两个中国考生高频扣分雷区：\n1. **evidence（证据 / 依据）** 是纯正的【不可数名词】！严禁写 `an evidence` 或 `evidences`，表达“有力证据”请写 `compelling / significant evidence`（配单数谓语 `demonstrates / was found`）；\n2. 像 `occur / happen（发生）`、`disappear（消失）`、`deteriorate（恶化）` 这类不及物动词，**永远不能写成被动语态**（严禁写 `was happened ❌`）！",
                "visualExample": {
                    "sentence": "Significant evidence demonstrates that sleep loss impairs memory.",
                    "highlights": [
                        {"text": "Significant evidence", "role": "subject", "label": "不可数主语(动词配单数!)"},
                        {"text": "demonstrates", "role": "verb", "label": "核心动词(证明)"},
                        {"text": "that sleep loss impairs memory", "role": "object", "label": "宾语从句(证明的结论)"},
                    ],
                    "zhTranslation": "确凿有力的证据表明，睡眠不足会损害记忆力。"
                },
                "quickCheck": {
                    "question": "下面哪一句是符合剑桥学术规范的零语病句子？",
                    "options": [
                        "Many new evidences were happened inside the laboratory.",
                        "Significant evidence was collected to test the hypothesis.",
                        "An important evidence clearly demonstrates this hypothesis."
                    ],
                    "correctIndex": 1,
                    "why": "evidence 永远不可数（严禁加 an 或复数 -s），且不及物动词 happen 绝无被动语态 were happened；用 Significant evidence 搭配单数被动谓语 was collected 与目的状语 to test the hypothesis 才严谨地道。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "acknowledge",
                "syllables": ["ac", "knowl", "edge"],
                "morphemeTip": "ac(去) + knowledge(知晓) ➔ 公开知晓并认可 ➔ 承认、公认（写作王牌句壳：It is widely acknowledged that...）",
                "phonetic": "/əkˈnɒlɪdʒ/",
                "pos": "v.",
                "zh": "承认，公认；致谢"
            },
            {
                "word": "conduct",
                "syllables": ["con", "duct"],
                "morphemeTip": "con(共同组织) + duct(引导) ➔ 组织开展（实验、调查、研究）➔ 黄金词伙 conduct research / experiments",
                "phonetic": "/kənˈdʌkt/",
                "pos": "v.",
                "zh": "实施，进行（实验或调查）"
            },
            {
                "word": "analyze",
                "syllables": ["an", "a", "lyze"],
                "morphemeTip": "ana(拆开) + lyze(松解) ➔ 把复杂样本和数据逐层剖析 ➔ 分析（英式亦拼作 analyse）",
                "phonetic": "/ˈænəlaɪz/",
                "pos": "v.",
                "zh": "分析，剖析"
            },
            {
                "word": "demonstrate",
                "syllables": ["dem", "on", "strate"],
                "morphemeTip": "de + monstr(展示) + ate ➔ 用实验数据清晰展示并证实（写作替换 show / prove 的学术首选词）",
                "phonetic": "/ˈdemənstreɪt/",
                "pos": "v.",
                "zh": "证明，证实；演示"
            },
            {
                "word": "evidence",
                "syllables": ["ev", "i", "dence"],
                "morphemeTip": "e(出来) + vid(看见) + ence(名词) ➔ 摆在眼前的凭据 ➔ 证据（铁律：不可数名词，零复数！）",
                "phonetic": "/ˈevɪdəns/",
                "pos": "n.",
                "zh": "证据，根据（不可数名词）"
            },
            {
                "word": "hypothesis",
                "syllables": ["hy", "poth", "e", "sis"],
                "morphemeTip": "hypo(在底层) + thesis(论题) ➔ 实验求证前先立下的“科学假说、假设”（Part 3 科研讨论高频词）",
                "phonetic": "/haɪˈpɒθəsɪs/",
                "pos": "n.",
                "zh": "假说，假设，前提"
            },
            {
                "word": "laboratory",
                "syllables": ["la", "bor", "a", "to", "ry"],
                "morphemeTip": "labor(实验劳作) + atory(场所后缀) ➔ 实验室（英音重音在 bor，千万别漏写中间的 or 和 a，复数 laboratories！）",
                "phonetic": "/ləˈbɒrətri/",
                "pos": "n.",
                "zh": "实验室"
            },
            {
                "word": "significant",
                "syllables": ["sig", "nif", "i", "cant"],
                "morphemeTip": "sign(显著标志) + ific + ant ➔ 有明显统计或现实意义的 ➔ 显著的、重大的（替换 big / important 必背！）",
                "phonetic": "/sɪɡˈnɪfɪkənt/",
                "pos": "adj.",
                "zh": "显著的，重大的，有意义的"
            }
        ],
        "microReading": {
            "title": "Sleep Deprivation Research Findings（睡眠剥夺与大脑注意力实验室报告）",
            "segments": [
                {"text": "It is widely", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "acknowledged", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "acknowledge"},
                {"text": "by cognitive researchers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "regular nighttime rest", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protects", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "human memory", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consolidated during deep sleep.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "To test", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a clinical", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hypothesis,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hypothesis"},
                {"text": "three controlled trials", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conducted", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "conduct"},
                {"text": "in a university", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "laboratory", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "laboratory"},
                {"text": "over six weeks.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "After brain scans", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recorded from sixty volunteers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were carefully", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "analyzed", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "analyze"},
                {"text": "by neurologists,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "significant", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "significant"},
                {"text": "evidence", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "evidence"},
                {"text": "linking blue light to fatigue", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "was obtained.", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "participants believed that brief social media checks were harmless,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reaction tests", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "revealed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "slower recall", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "during morning lectures.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The published findings", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clearly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demonstrate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "demonstrate"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "late-night screen habits", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reduce", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daytime concentration", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "among undergraduates preparing for demanding academic examinations.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "认知研究人员普遍公认，规律的夜间休息能保护在深度睡眠中得到巩固的人类记忆力。为了验证一项临床假说，研究人员在六周时间里在一所大学实验室进行了三次对照实验。在从六十名志愿者身上采集的脑部扫描结果由神经科专家仔细分析之后，获得了将蓝光与疲劳关联起来的显著证据。尽管参与者原本以为简短查看社交媒体并无害处，但反应测试显示早间讲座时的记忆提取速度变慢了。已发表的研究结果清晰地证明，深夜看屏幕的习惯会降低正在备战高难度学业考试的本科生白天的注意力。",
            "comprehensionCheck": {
                "question": "短文第二句为了保持客观严谨的科研语体，是如何表达“为了验证临床假说，在大学实验室进行了三次对照实验”的？",
                "options": [
                    "We did three controlled trials in a university laboratory because we wanted to test it.",
                    "A clinical hypothesis actively conducted three controlled trials in a university lab.",
                    "To test a clinical hypothesis, three controlled trials were conducted in a university laboratory."
                ],
                "correctIndex": 2,
                "explanation": "原文采用句首 To do 目的状语搭配标准学术被动句 were conducted，既简练严谨又避免了主观第一人称。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "穿透形式主语外壳！在 “It is widely acknowledged that...” 句型中，点击找出 that 从句内部真正陈述事实的【核心主语名词】与【谓语动词】（共 2 个词）：",
                "tokens": ["It", "is", "widely", "acknowledged", "that", "balanced", "diets", "prevent", "chronic", "illness."],
                "targetIndices": [6, 7],
                "explanation": "It is widely acknowledged that 是客观引出共识的句壳；that 后面真正的核心命题主干是 diets（核心主语）+ prevent（核心谓语动词）！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "口语大白话一键升级剑桥客观学术句",
                "zhChain": ["用形式主语引出普遍公认的教育常识", "说明全国性调查已被实施", "收集到显著证据支撑结论"],
                "sentenceTemplate": "It is widely [0] that daily reading benefits children, after national surveys were [1] and [2] evidence was gathered.",
                "wordBank": ["acknowledged", "conducted", "significant", "acknowledge", "evidences"],
                "expectedSlots": ["acknowledged", "conducted", "significant"],
                "fullModelSentence": "It is widely acknowledged that daily reading benefits children, after national surveys were conducted and significant evidence was gathered."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "人们普遍公认，充足的休息能保护大脑健康。",
                "grammarHint": "套用大作文万能形式主语开场句壳 It is widely acknowledged that...，后面接完整客观事实句 sufficient rest protects brain health。",
                "chunks": [
                    "it is",
                    "widely acknowledged",
                    "that",
                    "sufficient rest",
                    "protects",
                    "brain health"
                ],
                "distractorChunks": ["widely acknowledge", "protect"],
                "fullSentence": "It is widely acknowledged that sufficient rest protects brain health."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "为了验证这项假说，三次记忆实验在一所大学实验室里被实施。",
                "grammarHint": "句首放目的状语 To test this hypothesis, 主句采用复数过去时被动语态 three memory trials were conducted + 地点 in a university laboratory。",
                "chunks": [
                    "to test this hypothesis,",
                    "three memory trials",
                    "were conducted",
                    "in a university laboratory"
                ],
                "distractorChunks": ["conducted", "was conducted"],
                "fullSentence": "To test this hypothesis, three memory trials were conducted in a university laboratory."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "demonstrate",
                        "paraphrase": "clearly prove or show",
                        "zh": "证明/证实 ⇄ 清晰地证实或展示",
                        "ruleType": "阅读高频核心替换"
                    },
                    {
                        "stem": "conduct experiments",
                        "paraphrase": "carry out scientific trials",
                        "zh": "实施实验 ⇄ 开展科学测试",
                        "ruleType": "高频词伙替换"
                    },
                    {
                        "stem": "widely acknowledged",
                        "paraphrase": "generally accepted by most people",
                        "zh": "普遍公认 ⇄ 被大众普遍接受",
                        "ruleType": "学术句壳释义"
                    },
                    {
                        "stem": "significant evidence",
                        "paraphrase": "strong and meaningful proof",
                        "zh": "显著有力的证据 ⇄ 强有力且有意义的凭据",
                        "ruleType": "近义换词"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思写作 被动语态 形式主语 It is widely acknowledged", "雅思小作文流程图 被动语态"]
    },

    {
        "lessonId": "L2.6",
        "stageId": "stage_2",
        "order": 14,
        "skillTag": "grammar_vocab",
        "title": "多层复合句拆解综合课：定语从句 + 让步状从 + 分词伴随的 25 词长句嵌套",
        "subtitle": "串联前五课语法利器，用“外切状从、中括定从、尾剥分词”三步法秒懂 20~30 词剑桥学术复合句",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "sentences100",
        "star3Homework": "完成百句长难句专库 #79~#100 多层从句与非谓语分词嵌套复合长句精拆",
        "slides": [
            {
                "slideId": "L2.6_s1",
                "badge": "多层嵌套 1/3",
                "headline": "三步剥洋葱法：当「让步状语从句」撞上「主语后定语拖车」",
                "explanation": "前五课我们分别攻克了定从、名从、让步状从和分词，而真实雅思阅读最爱把它们叠进同一句 20~25 词复合句！遇到【Although 让步状从 + 主语 + which/that 定从 + 主句谓语】时，牢记前两刀：① 先在逗号处一刀切掉句首 `Although / While / Even though` 让步外皮；② 在主句主语后给 `which / that / who` 定语从句打上括号跳过，紧随其后的动词才是统领全句的【主句真谓语】！",
                "visualExample": {
                    "sentence": "Although coastal wetlands face rapid urban expansion, regional policies which restrict commercial logging effectively protect fragile marine biodiversity.",
                    "highlights": [
                        {"text": "Although coastal wetlands face rapid urban expansion,", "role": "modifier", "label": "第1刀: 切掉句首让步状从"},
                        {"text": "regional policies", "role": "subject", "label": "★主句核心主语"},
                        {"text": "which restrict commercial logging", "role": "modifier", "label": "第2刀: 括起后置定语拖车"},
                        {"text": "effectively protect", "role": "verb", "label": "★主句真谓语"},
                        {"text": "fragile marine biodiversity", "role": "object", "label": "主句核心宾语"},
                    ],
                    "zhTranslation": "尽管沿海湿地面临快速的城市扩张，（限制商业伐木的）区域政策依然有效地保护了脆弱的海洋生物多样性。"
                },
                "quickCheck": {
                    "question": "在复合句 “While older dams disrupt fish migration, modern turbines that monitor river flow preserve aquatic habitats.” 中，统领主句的核心主谓结构是哪一组？",
                    "options": [
                        "older dams 与 disrupt 构成统领全句的主句核心主谓",
                        "modern turbines 与 preserve 构成主句真主谓",
                        "modern turbines 与 monitor 构成统领全句的主谓"
                    ],
                    "correctIndex": 1,
                    "why": "逗号前 While older dams disrupt... 是让步状语从句，that monitor river flow 是修饰 turbines 的定语从句；括起这两层修饰后，主句主谓即 modern turbines + preserve！"
                }
            },
            {
                "slideId": "L2.6_s2",
                "badge": "多层嵌套 2/3",
                "headline": "叠加第三层挂件：句中 -ed 被动分词 + 句尾 , -ing 结果伴随状语",
                "explanation": "剑桥学术复合句还常在主句内部塞进无连词的【非谓语分词】：① 名词后紧跟 `-ed` 过去分词短语（如 `treaties endorsed by coastal nations`），相当于省略了 `which were` 的被动定语；② 主句末尾用逗号挂上 `, mitigating... / , accelerating...` 现在分词短语，表示主句动作自然引发的**伴随结果**（译为“从而减轻了… / 进而加速了…”）。拆句时先把句中 `-ed` 括起来，读完主干再顺着逗号读句尾 `-ing` 结果！",
                "visualExample": {
                    "sentence": "Climate agreements endorsed by coastal nations strictly regulate industrial emissions, mitigating unprecedented threats across fragile coral reefs.",
                    "highlights": [
                        {"text": "Climate agreements", "role": "subject", "label": "主句核心主语"},
                        {"text": "endorsed by coastal nations", "role": "modifier", "label": "句中 -ed 被动分词定语"},
                        {"text": "strictly regulate", "role": "verb", "label": "★主句核心谓语"},
                        {"text": "industrial emissions,", "role": "object", "label": "主句核心宾语"},
                        {"text": "mitigating unprecedented threats across fragile coral reefs", "role": "modifier", "label": "句尾 -ing 分词表自然结果"},
                    ],
                    "zhTranslation": "（由沿海国家签署认可的）气候协议严格监管工业排放，从而减轻了脆弱珊瑚礁面临的史无前例的威胁。"
                },
                "quickCheck": {
                    "question": "在长句 “Clean transit systems funded by municipal bonds reduce road traffic, lowering toxic exhaust in crowded suburbs.” 中，句尾 `, lowering...` 承担什么语法功能？",
                    "options": [
                        "现在分词短语作伴随状语，补充说明主句动作带来的自然结果",
                        "动名词短语作并列主语，与句首公共交通系统共同发出谓语动作",
                        "过去分词短语作后置定语，就近修饰紧邻的名词短语道路交通"
                    ],
                    "correctIndex": 0,
                    "why": "funded by municipal bonds 是修饰 systems 的过去分词定语，reduce 是主句真谓语；逗号后的 lowering... 没有连词连接，是由主句事件自然引发的 -ing 结果伴随状语！"
                }
            },
            {
                "slideId": "L2.6_s3",
                "badge": "实战总装 3/3",
                "headline": "25 词三层复合句满级合体：让步状从 + 定语从句 + 分词伴随一气呵成！",
                "explanation": "把三大模块拼在一起，你就掌握了第二阶最高频的 25 词学术复合句全景模板——**【句首 Although/If 状从 + 主句主语 + which/that 定从（或 -ed 分词）+ 主句谓语宾语 + 句尾 , -ing 结果伴随】**！无论是阅读扫读还是写作造句，只要盯准“一个主句只能有一个真谓语，其余动词全靠连词或分词降级”，25 词嵌套复合句也能三秒拆穿！",
                "visualExample": {
                    "sentence": "Although rapid urban expansion seems inevitable in developing regions, metropolitan councils that upgrade electric rail networks can curb fuel consumption, preventing severe habitat degradation.",
                    "highlights": [
                        {"text": "Although rapid urban expansion seems inevitable in developing regions,", "role": "modifier", "label": "第1层: Although 让步状从"},
                        {"text": "metropolitan councils", "role": "subject", "label": "★主句核心主语"},
                        {"text": "that upgrade electric rail networks", "role": "modifier", "label": "第2层: that 定语从句"},
                        {"text": "can curb fuel consumption,", "role": "verb", "label": "★主句核心谓语+宾语"},
                        {"text": "preventing severe habitat degradation", "role": "modifier", "label": "第3层: -ing 结果伴随状语"},
                    ],
                    "zhTranslation": "尽管在发展中地区快速的城市扩张看似不可避免，（升级电动轨道网络的）大都市议会依然能够遏制燃料消耗，从而防止严重的栖息地退化。"
                },
                "quickCheck": {
                    "question": "上面这句 24 词三层嵌套长句中一共出现了四个动词形式（seems / upgrade / can curb / preventing），哪一个才是统领全句的【主句顶层谓语】？",
                    "options": [
                        "seems — 位于句首第一分句内最先出现的系动词谓语结构",
                        "upgrade — 紧跟主句名词后面表示升级轨道的实义动词",
                        "can curb — 跳过前两层从句后统领全句的主句真谓语"
                    ],
                    "correctIndex": 2,
                    "why": "seems 归句首 Although 让步状从管辖，upgrade 归 that 定语从句管辖，preventing 是降级后的句尾现在分词伴随状语；唯有情态动词短语 can curb 是主句顶层谓语！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "accelerate",
                "syllables": ["ac", "cel", "er", "ate"],
                "morphemeTip": "ac(不断加强) + celer(速度极快) + ate(动词) ➔ 踩油门提速 ➔ 加速、加快（注意双写 c！）",
                "phonetic": "/əkˈseləreɪt/",
                "pos": "v.",
                "zh": "加速，加快，促进"
            },
            {
                "word": "jeopardize",
                "syllables": ["jeop", "ard", "ize"],
                "morphemeTip": "jeopard(危险危局) + ize(动词后缀) ➔ 把…推入险境 ➔ 危及、损害（写作替换 harm / endanger 的学术高分词！）",
                "phonetic": "/ˈdʒepədaɪz/",
                "pos": "v.",
                "zh": "危及，危害，损害"
            },
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(没有) + precedent(先例) + ed ➔ 历史上从未有过先例的 ➔ 史无前例的、空前的",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的"
            },
            {
                "word": "biodiversity",
                "syllables": ["bi", "o", "di", "ver", "si", "ty"],
                "morphemeTip": "bio(生命生物) + divers(多种多样) + ity ➔ 地球或生态圈的生物多样性（听力 Part 4 与环境大作文头号核心词！）",
                "phonetic": "/ˌbaɪəʊdaɪˈvɜːsəti/",
                "pos": "n.",
                "zh": "生物多样性"
            },
            {
                "word": "inevitable",
                "syllables": ["in", "ev", "i", "ta", "ble"],
                "morphemeTip": "in(无法) + evit(躲避 evade) + able(能…的) ➔ 躲不掉的 ➔ 不可避免的、必然发生的（同义替换 bound to happen！）",
                "phonetic": "/ɪnˈevɪtəbl/",
                "pos": "adj.",
                "zh": "不可避免的，必然发生的"
            },
            {
                "word": "mitigate",
                "syllables": ["mit", "i", "gate"],
                "morphemeTip": "mitig(使变温和轻缓) + ate(动词) ➔ 减轻、缓和（负面冲击、气候风险或污染，写作替换 reduce 的高分神词！）",
                "phonetic": "/ˈmɪtɪɡeɪt/",
                "pos": "v.",
                "zh": "减轻，缓和（风险或危害）"
            },
            {
                "word": "degradation",
                "syllables": ["deg", "ra", "da", "tion"],
                "morphemeTip": "de(向下走低) + grad(等级步阶 grade) + ation(名词) ➔ 土壤、森林或环境品质持续恶化 ➔ 退化、恶化",
                "phonetic": "/ˌdeɡrəˈdeɪʃn/",
                "pos": "n.",
                "zh": "退化，恶化，降解"
            },
            {
                "word": "fragile",
                "syllables": ["frag", "ile"],
                "morphemeTip": "frag(易碎折断 fragment) + ile(易于…的) ➔ 一碰就受损的 ➔ 脆弱的（黄金词伙 fragile ecosystems 脆弱的生态系统）",
                "phonetic": "/ˈfrædʒaɪl/",
                "pos": "adj.",
                "zh": "脆弱的，易受损的"
            }
        ],
        "microReading": {
            "title": "Confronting Unprecedented Ecological Shifts（多层拆解：应对史无前例的沿海生态退化）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coastal industrialization seems", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inevitable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "inevitable"},
                {"text": "in developing regions,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unchecked factory discharge", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accelerate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "accelerate"},
                {"text": "habitat", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "degradation", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "degradation"},
                {"text": "across estuaries where migratory birds breed every winter.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Marine biologists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "analyzing satellite data", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warn", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "warming currents", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "facing", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unprecedented", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "unprecedented"},
                {"text": "heatwaves", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "seriously", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "jeopardize", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "jeopardize"},
                {"text": "fragile", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "fragile"},
                {"text": "coral ecosystems", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that shelter thousands of reef species.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "If", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "municipal authorities enforce wetland treaties backed by independent scientists,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coastal communities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can restore", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "natural mangrove buffers,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protecting rich marine", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "biodiversity", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "biodiversity"},
                {"text": "along vulnerable shorelines.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Even though", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "restoration budgets remain tight,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "regional initiatives", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that reward clean manufacturing", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demonstrate", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coordinated policies effectively", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mitigate", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "mitigate"},
                {"text": "long-term environmental risks for future generations.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "尽管在发展中地区沿海工业化看似不可避免，但未经管控的工厂排污会加速候鸟每年冬季繁衍的河口地区的栖息地退化。分析卫星数据的海洋生物学家警告称，面临史无前例热浪的变暖洋流会严重危及庇护着数千种礁石物种的脆弱珊瑚生态系统。如果市政当局执行有独立科学家支持的湿地条约，沿海社区就能恢复天然红树林缓冲带，从而保护脆弱海岸线沿线丰富的海洋生物多样性。尽管生态修复预算依然紧张，但奖励清洁制造的区域举措证明，协同一致的政策能够为后代有效减轻长期环境风险。",
            "comprehensionCheck": {
                "question": "用本课“多层复合句拆解法”剖析末句（“Even though restoration budgets remain tight, regional initiatives that reward clean manufacturing demonstrate that...”），作者表达的主句核心结论是？",
                "options": [
                    "生态修复预算持续紧缺，奖励清洁制造的区域举措难以遏制沿海生态退化",
                    "奖励清洁制造的区域举措证明，协同政策能够有效减轻长期的环境风险",
                    "只有彻底关停沿海工业排污企业，才能恢复红树林缓冲带与珊瑚礁生态"
                ],
                "correctIndex": 1,
                "explanation": "砍掉句首 Even though 让步状语从句，再括起 initiatives 后面的 that reward clean manufacturing 定语拖车，主句核心主谓宾即 regional initiatives demonstrate that coordinated policies effectively mitigate long-term environmental risks！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【三层嵌套剥洋葱 1】下面复合句同时包含 Although 让步状从、which 定语从句和句尾 -ing 分词伴随！请点击找出【主句核心主语名词】与【主句核心谓语动词】（共 2 个词）：",
                "tokens": [
                    "Although", "budgets", "remain", "tight,",
                    "treaties", "which", "restrict", "logging", "protect", "fragile", "wetlands,",
                    "mitigating", "coastal", "flood", "risks."
                ],
                "targetIndices": [4, 8],
                "explanation": "剥掉逗号前 Although...tight 让步状语从句，括起 which restrict logging 定语拖车与句尾 mitigating... 分词伴随状语，主句核心主谓即 treaties + protect！"
            },
            {
                "kind": "svo_spotter",
                "prompt": "【三层嵌套剥洋葱 2】下面复合句叠加了 If 条件状从、-ed 被动分词定语与 that 宾语从句！请点击找出统领全句的【顶层主句核心主语】与【顶层主句谓语动词】（共 2 个词）：",
                "tokens": [
                    "If", "cities", "enforce", "clean", "rules,",
                    "studies", "funded", "by", "universities", "show",
                    "that", "transit", "upgrades", "mitigate", "pollution."
                ],
                "targetIndices": [5, 9],
                "explanation": "逗号前 If...rules 是条件状语从句；主句主语 studies 后的 funded by universities 是 -ed 被动分词后置定语；show 才是顶层主句谓语，后面跟着 that 宾语从句！"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管快速的城市扩张看似不可避免，但升级绿色公共交通的城市能够减少碳排放，从而减轻空气污染。",
                "grammarHint": "三层嵌套组装：① 句首 although 让步状从（严禁加 but！）➔ ② 主语 cities + that 定语从句 + 谓语 can reduce... ➔ ③ 句尾逗号加 mitigating... 现在分词表伴随结果。",
                "chunks": [
                    "although rapid urban expansion",
                    "seems inevitable,",
                    "cities that upgrade green transit",
                    "can reduce carbon emissions,",
                    "mitigating air pollution"
                ],
                "distractorChunks": ["but cities that upgrade", "mitigate air pollution"],
                "fullSentence": "Although rapid urban expansion seems inevitable, cities that upgrade green transit can reduce carbon emissions, mitigating air pollution."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "由沿海国家支持的保护政策限制工业污染，从而保护了脆弱的海洋生物多样性。",
                "grammarHint": "在主语 conservation policies 后紧贴过去分词短语 backed by coastal nations 作后置定语，主句谓语用复数 restrict，句尾用 , protecting... 作结果伴随状语。",
                "chunks": [
                    "conservation policies",
                    "backed by coastal nations",
                    "restrict industrial pollution,",
                    "protecting fragile",
                    "marine biodiversity"
                ],
                "distractorChunks": ["restricts industrial pollution,", "backing by coastal nations"],
                "fullSentence": "Conservation policies backed by coastal nations restrict industrial pollution, protecting fragile marine biodiversity."
            },
            {
                "kind": "causal_chain_builder",
                "theme": "环境议论文“工业排污加速退化 + 协同政策减轻风险”多层复合句逻辑链",
                "zhChain": ["尽管工业增长看似不可避免，但失控排污会加速栖息地退化", "进而严重危及脆弱的海洋生物多样性", "因此绿色监管政策对于减轻长期生态风险至关重要"],
                "sentenceTemplate": "Although industrial growth seems inevitable, unchecked waste can [0] habitat loss and [1] marine wildlife, so green policies must [2] ecological risks.",
                "wordBank": ["accelerate", "jeopardize", "mitigate", "accelerates", "fragile"],
                "expectedSlots": ["accelerate", "jeopardize", "mitigate"],
                "fullModelSentence": "Although industrial growth seems inevitable, unchecked waste can accelerate habitat loss and jeopardize marine wildlife, so green policies must mitigate ecological risks."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "inevitable",
                        "paraphrase": "bound to happen",
                        "zh": "不可避免的 ⇄ 必然会发生的",
                        "ruleType": "阅读高频同义替换"
                    },
                    {
                        "stem": "mitigate ecological risks",
                        "paraphrase": "alleviate environmental threats",
                        "zh": "减轻生态风险 ⇄ 缓解环境威胁",
                        "ruleType": "写作阅读高分词伙"
                    },
                    {
                        "stem": "jeopardize biodiversity",
                        "paraphrase": "endanger biological variety",
                        "zh": "危及生物多样性 ⇄ 威胁物种多样性",
                        "ruleType": "动词+名词双替换"
                    },
                    {
                        "stem": "habitat degradation",
                        "paraphrase": "ecosystem decline and damage",
                        "zh": "栖息地退化 ⇄ 生态系统衰退与受损",
                        "ruleType": "学术名词同义释义"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["剑桥雅思阅读 多层复合句 定语从句 分词伴随 拆解", "雅思写作 although 让步状语从句 现在分词伴随状语"]
    },

    {
        "lessonId": "L2.7",
        "stageId": "stage_2",
        "order": 15,
        "skillTag": "listening",
        "title": "生存听力（一）租房与住宿场景：房型押金、水电家电、维修投诉高频语境精听",
        "subtitle": "吃透 tenant / landlord / furniture / appliance / vacuum 核心词群，攻克 Part 1 看房签约与报修对话",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.02 租房住宿与家具家电必拼词 30 词盲打通关",
        "slides": [
            {
                "slideId": "L2.7_s1",
                "badge": "租房全景 1/3",
                "headline": "Part 1 十考四中头号场景：三大房型、角色对称与水电煤账单",
                "explanation": "留学租房是雅思听力 Part 1 出镜率第一的绝对霸主！先把角色和房型关系网一次锁死：\n• **角色对称**：房东 **`landlord` / `landlady`**（录音常换词说 `the owner of the property`）⇄ 租客 **`tenant`**；\n• **三大房型**：寄宿家庭 `homestay`、单人套间 `studio flat`、合租公寓 `shared apartment`；\n• **费用包干**：水电燃气总称 **`utilities` / `bills`**，带全套家具叫 **`furnished`**！",
                "visualExample": {
                    "sentence": "Each tenant signs a lease with the landlord for a furnished flat.",
                    "highlights": [
                        {"text": "Each tenant", "role": "subject", "label": "每位租客"},
                        {"text": "signs", "role": "verb", "label": "签署"},
                        {"text": "a lease", "role": "object", "label": "租房契约(同 contract)"},
                        {"text": "with the landlord", "role": "modifier", "label": "与房东(合成词连写!)"},
                        {"text": "for a furnished flat", "role": "modifier", "label": "配齐家具的公寓"},
                    ],
                    "zhTranslation": "每位租客都会与房东签订一份带家具公寓的租约。"
                },
                "quickCheck": {
                    "question": "听力卷面问 “Who pays for monthly water and gas bills?” 录音里中介说 “The owner of the flat covers those utilities.” 空格填哪个一词角色？",
                    "options": [
                        "填入单数角色名词 tenant",
                        "填入单数角色名词 housemate",
                        "填入单数角色名词 landlord"
                    ],
                    "correctIndex": 2,
                    "why": "owner of the flat（房屋所有人）正是 landlord（房东）的标准同义释义；tenant 是签约入住的租客，housemate 是合租室友。"
                }
            },
            {
                "slideId": "L2.7_s2",
                "badge": "拼写暗礁 2/3",
                "headline": "家具不可数 vs 家电厨具常考复数！死磕 vacuum 与 mattress 双写坑",
                "explanation": "入住物品清单（Inventory List）填空最爱设下单复数与双写连环套：\n1. **`furniture`（家具总称）** 永远不可数零复数！但 **`appliances`（家用电器，双写 p）** 和 **`utensils`（厨房锅碗器具）** 是可数名词，清单里 90% 考复数 `-s`！\n2. 两大魔鬼拼写：**`mattress`（床垫：双 t + 双 s！）** 与 **`vacuum`（吸尘器：单 c + 双写 uu，`vac·u·um`，千万别写成 vaccum ❌！）**！",
                "visualExample": {
                    "sentence": "The landlord supplies bedroom furniture, a new mattress, and kitchen appliances.",
                    "highlights": [
                        {"text": "The landlord", "role": "subject", "label": "房东"},
                        {"text": "supplies", "role": "verb", "label": "提供"},
                        {"text": "bedroom furniture,", "role": "signal", "label": "不可数! 永不加 s"},
                        {"text": "a new mattress,", "role": "signal", "label": "双写 tt + 双写 ss!"},
                        {"text": "kitchen appliances", "role": "object", "label": "可数复数! 双写 pp"},
                    ],
                    "zhTranslation": "房东提供卧室家具、一张新床垫以及各类厨房电器。"
                },
                "quickCheck": {
                    "question": "录音说 “There is a broken cleaner in the cupboard—we need a new ______ cleaner.”（需要一台新吸尘器），哪个拼写能拿分？",
                    "options": [
                        "vacuum",
                        "vaccum",
                        "vacume"
                    ],
                    "correctIndex": 0,
                    "why": "vacuum（吸尘器）是剑桥听力拼写死亡率最高的生活词之一，按音节 vac·u·um 记忆：一个 c 接两个连写的 u，误写成双 c 单 u 的 vaccum 或 vacume 均直接判零分！"
                }
            },
            {
                "slideId": "L2.7_s3",
                "badge": "报修高频 3/3",
                "headline": "看房方位与设施报修：terrace 露台、central heating 供暖与漏水故障",
                "explanation": "租房后半段对话常转向“房屋亮点或需要维修的小毛病”：\n• **空间亮点**：带阳光露台/排房 **`terrace`**（双写 r）、车库 `garage`、走廊 `corridor`；\n• **常见报修**：英国冬天必考中央供暖 **`central heating`** 不热、厨房水龙头漏水 `leaking tap`、窗户关不严或门锁松动 `loose lock`。",
                "visualExample": {
                    "sentence": "Tenants store cooking utensils near the terrace while engineers fix central heating.",
                    "highlights": [
                        {"text": "Tenants", "role": "subject", "label": "租客们"},
                        {"text": "store", "role": "verb", "label": "存放"},
                        {"text": "cooking utensils", "role": "object", "label": "厨房器皿(常考复数)"},
                        {"text": "near the terrace", "role": "modifier", "label": "露台旁(双写 rr)"},
                        {"text": "fix central heating", "role": "modifier", "label": "修理中央供暖"},
                    ],
                    "zhTranslation": "在工程师修理中央供暖期间，租客们把厨具存放在露台旁。"
                },
                "quickCheck": {
                    "question": "听力笔记写着 “Outdoor area: a sunny ______ overlooking the garden”（俯瞰花园的阳光露台），正确拼写是？",
                    "options": [
                        "terace",
                        "terrace",
                        "terrasse"
                    ],
                    "correctIndex": 1,
                    "why": "terrace 源自词根 terr（土地平台，同 territory），中间必须双写 r。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "tenant",
                "syllables": ["ten", "ant"],
                "morphemeTip": "ten(持有使用) + ant(人) ➔ 交房租居住使用房屋的人 ➔ 租客、房客",
                "phonetic": "/ˈtenənt/",
                "pos": "n.",
                "zh": "租客，房客，承租人"
            },
            {
                "word": "landlord",
                "syllables": ["land", "lord"],
                "morphemeTip": "land(土地房产) + lord(主人) ➔ 房东（女房东为 landlady，两个词均严禁拆开写空格！）",
                "phonetic": "/ˈlændlɔːd/",
                "pos": "n.",
                "zh": "房东"
            },
            {
                "word": "furniture",
                "syllables": ["fur", "ni", "ture"],
                "morphemeTip": "furni(配备 furnish) + ture(名词) ➔ 桌椅床柜总称 ➔ 家具（铁律：不可数名词，永不加 s！）",
                "phonetic": "/ˈfɜːnɪtʃə(r)/",
                "pos": "n.",
                "zh": "家具（不可数名词）"
            },
            {
                "word": "appliance",
                "syllables": ["ap", "pli", "ance"],
                "morphemeTip": "ap + pli(应用 apply) + ance ➔ 洗衣机微波炉等家用电器（双写 p，可数名词常考复数 appliances！）",
                "phonetic": "/əˈplaɪəns/",
                "pos": "n.",
                "zh": "家用电器，器具"
            },
            {
                "word": "mattress",
                "syllables": ["mat", "tress"],
                "morphemeTip": "mat(垫子) + tress ➔ 床上铺的厚床垫（两组双写：tt + ss，租房更换家具高频考点！）",
                "phonetic": "/ˈmætrəs/",
                "pos": "n.",
                "zh": "床垫"
            },
            {
                "word": "vacuum",
                "syllables": ["vac", "u", "um"],
                "morphemeTip": "vac(真空 empty) + u + um ➔ 真空吸尘器（拼写生死劫：单 c + 双写 uu，绝不是 cc！）",
                "phonetic": "/ˈvækjuəm/",
                "pos": "n.",
                "zh": "吸尘器；真空"
            },
            {
                "word": "terrace",
                "syllables": ["ter", "race"],
                "morphemeTip": "ter + race(双写 rr！) ➔ 户外阳光露台、平台；在英式住房里也可指联排住宅",
                "phonetic": "/ˈterəs/",
                "pos": "n.",
                "zh": "露台，阳台；联排房屋"
            },
            {
                "word": "utensil",
                "syllables": ["u", "ten", "sil"],
                "morphemeTip": "u(使用 use) + ten + sil ➔ 厨房锅铲勺叉等实用器皿、用具（合租清单常考复数 utensils！）",
                "phonetic": "/juːˈtensl/",
                "pos": "n.",
                "zh": "（家庭或厨房）用具，器皿"
            }
        ],
        "microReading": {
            "title": "Flat Inspection & Inventory Checklist（校外合租公寓看房与设施交接单）",
            "segments": [
                {"text": "Before moving into off-campus housing,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every new", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tenant", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "tenant"},
                {"text": "meets", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "landlord", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "landlord"},
                {"text": "to inspect", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all wooden", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "furniture", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "furniture"},
                {"text": "listed on the inventory.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Each upstairs bedroom", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "facing the quiet garden", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "includes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a firm", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mattress", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "mattress"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "double glass doors", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "leading to a sunny", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "terrace.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "terrace"},
                {"text": "In the shared kitchen,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern electric", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "appliances", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "appliance"},
                {"text": "and stainless cooking", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "utensils", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "utensil"},
                {"text": "are", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "spotless,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a cordless", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vacuum", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "vacuum"},
                {"text": "stands", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inside the hall cupboard.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "monthly rent covers high-speed broadband,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "residents", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who use electric heaters during winter", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must split", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "quarterly utility bills.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "If", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "any leaking tap requires urgent repair,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should submit", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "photos", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "through the agency portal before calling plumbers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在搬进校外住所之前，每位新租客都会与房东碰面，检查清单上列出的所有木制家具。楼上每间朝向安静花园的卧室都配有一张结实的床垫以及通往阳光露台的双层玻璃门。在共用厨房里，现代化的电器和不锈钢烹饪器皿一尘不染，而一台无线吸尘器则立在门厅储物柜里。虽然每月房租包含高速宽带，但在冬季使用电暖器的住户必须平摊每季度的水电账单。如果任何漏水的水龙头需要紧急维修，学生们在联系水管工之前应先通过中介门户网站提交照片。",
            "comprehensionCheck": {
                "question": "对比短文中的 wooden furniture 与 electric appliances / cooking utensils，为什么只有后两者加了复数 -s？",
                "options": [
                    "furniture 属于不可数集合名词，而电器与厨具均为可数名词故用复数",
                    "公寓内木制家具仅配置了一件单品，而厨房电器与烹饪器皿均配有多套",
                    "形容词 wooden 修饰的名词习惯用单数，分词修饰的名词则必须加复数"
                ],
                "correctIndex": 0,
                "explanation": "furniture 属于抽象集合不可数名词（零复数），而 appliances 与 utensils 为标准可数名词，泛指配齐的各类电器与厨具时使用复数。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【失去爆破与不可数名词听辨】注意复合名词内部的辅音失去爆破、不可数总称名词的弱读词尾 /tʃə/，以及句尾双音节可数名词的短元音重读。",
                "speakText": "The landlord replaced the old furniture and bought a firm mattress.",
                "template": "The [0] replaced the old [1] and bought a firm [2].",
                "expectedWords": ["landlord", "furniture", "mattress"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【复数词尾 /ɪz/ 与 /z/ 听辨】注意并列宾语中两个可数名词分别带多音节复数尾音 /ɪz/ 与浊辅音复数尾音 /z/，以及句尾场所名词的央元音弱读。",
                "speakText": "Tenants clean kitchen appliances and cooking utensils near the terrace.",
                "template": "Tenants clean kitchen [0] and cooking [1] near the [2].",
                "expectedWords": ["appliances", "utensils", "terrace"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【名词定语预判】空前有不定冠词与形容词 a new，空后接核心名词 cleaner 构成固定家电搭配，注意听清双元音连缀的准确拼写。",
                "contextBefore": "The flat needs a new",
                "contextAfter": "cleaner for the living room carpet.",
                "answers": ["vacuum"],
                "speakText": "The flat needs a new vacuum cleaner for the living room carpet."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【单数可数名词预判】空前有冠词与形容词 a comfortable，并与后面的 a wooden desk 并列，此处必填卧室寝具单数可数名词。",
                "contextBefore": "The upstairs bedroom comes with a comfortable",
                "contextAfter": "and a wooden desk.",
                "answers": ["mattress"],
                "speakText": "The upstairs bedroom comes with a comfortable mattress and a wooden desk."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "每位新租客在与房东签订合同前都会检查厨房电器。",
                "grammarHint": "单数主语 Each new tenant 配三单动词 inspects + 复数宾语 the kitchen appliances + 时间介词短语 before signing a contract with the landlord。",
                "chunks": [
                    "each new tenant",
                    "inspects",
                    "the kitchen appliances",
                    "before signing a contract",
                    "with the landlord"
                ],
                "distractorChunks": ["inspect", "the kitchen furnitures"],
                "fullSentence": "Each new tenant inspects the kitchen appliances before signing a contract with the landlord."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 租房场景 高频词 furniture appliances", "雅思听力 Part1 房屋报修与设施拼写"]
    },

    {
        "lessonId": "L2.8",
        "stageId": "stage_2",
        "order": 16,
        "skillTag": "listening",
        "title": "生存听力（二）校园注册、图书馆与论文导师：选课迎新、借阅罚款、延期申请精听",
        "subtitle": "打通 Part 1 图书馆办卡与 Part 3 师生讨论学位论文（dissertation）的学术行政全链条必拼词",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.03 校园注册、图书馆借阅与学术导师场景 30 词盲打通关",
        "slides": [
            {
                "slideId": "L2.8_s1",
                "badge": "校园迎新 1/3",
                "headline": "开学第一周高频路线：大礼堂迎新会 ➔ 领取教学大纲 ➔ 采购文具",
                "explanation": "大学行政与迎新导览是 Part 1/2 的常客，重点锁死三个极易拼错的硬词：\n1. **迎新周 `orientation`**：帮新生熟悉选课与校园设施；讲座常在 **`auditorium`（大礼堂，au 开头）** 举行；\n2. **教学大纲 `syllabus`**：`y` + 双写 `ll`（区分课程体系 `curriculum` 双写 `rr`）；\n3. **文具 `stationery`**：中间是 **`er`**（联想到钢笔 p**e**n ➔ station**e**ry 文具；而带 `ar` 的 `stationary` 是形容词“静止不动的”！）",
                "visualExample": {
                    "sentence": "During orientation in the main auditorium, freshmen collect a printed syllabus and stationery.",
                    "highlights": [
                        {"text": "During orientation", "role": "modifier", "label": "迎新周期间"},
                        {"text": "in the main auditorium,", "role": "modifier", "label": "在大礼堂(au 开头)"},
                        {"text": "freshmen", "role": "subject", "label": "大一新生"},
                        {"text": "collect", "role": "verb", "label": "领取"},
                        {"text": "a printed syllabus and stationery", "role": "object", "label": "教学大纲(yll) + 文具(ery!)"},
                    ],
                    "zhTranslation": "在主礼堂举行的迎新会期间，新生们领取纸质教学大纲和文具。"
                },
                "quickCheck": {
                    "question": "听力题干写着 “Students can buy notebooks and pens at the campus ______ shop.”（校园文具店），哪个拼写完全正确？",
                    "options": [
                        "stationery",
                        "stationary",
                        "stationnery"
                    ],
                    "correctIndex": 0,
                    "why": "记住口诀“钢笔 p-e-n 对应纸笔文具 station-e-ry（不可数零复数）；停车 p-a-rk 对应静止不动的形容词 station-a-ry”，填错字母或双写 n 均判零分！"
                }
            },
            {
                "slideId": "L2.8_s2",
                "badge": "图书馆词包 2/3",
                "headline": "图书馆借还全流程：目录检索、流通柜台与逾期罚款",
                "explanation": "走进大学图书馆对话，必听懂这组业务链条：\n• 查书先搜 **`online catalogue`**（图书检索目录）➔ 去 **`circulation desk`**（借阅流通台）刷学生卡；\n• 书被别人借走了可以预约召回 **`recall / reserve`**，快到期要续借 **`renew`**；\n• 一旦过期（**`overdue`**）未还，必须缴纳每日罚款 **`fine / penalty`**（复数 `penalties`）！",
                "visualExample": {
                    "sentence": "Students check the library catalogue online to avoid overdue penalties.",
                    "highlights": [
                        {"text": "Students", "role": "subject", "label": "主语"},
                        {"text": "check", "role": "verb", "label": "查询"},
                        {"text": "the library catalogue", "role": "object", "label": "图书检索目录"},
                        {"text": "to avoid overdue penalties", "role": "modifier", "label": "避免逾期罚款(y变ies)"},
                    ],
                    "zhTranslation": "学生们在线查询图书馆目录，以免产生逾期罚款。"
                },
                "quickCheck": {
                    "question": "在图书馆场景听到管理员提醒 “You will be charged a daily penalty if the journal is overdue.” 这意味着什么？",
                    "options": [
                        "外借学术期刊每天都可以前往流通柜台免费办理续借手续",
                        "借阅的学术期刊一旦超期未还将会按天收取逾期罚金",
                        "外借热门学术期刊需要提前按天支付固定押金费用"
                    ],
                    "correctIndex": 1,
                    "why": "overdue 表示借阅超期未还，charge a daily penalty / fine 即按天收取逾期罚金。"
                }
            },
            {
                "slideId": "L2.8_s3",
                "badge": "Part 3 必杀 3/3",
                "headline": "导师面谈与赶论文四件套：assessment · dissertation · deadline · extension",
                "explanation": "一到 Part 3 两个学生和导师（tutor / supervisor）开会，90% 围着这四个词转：\n1. **考核评估 `assessment`**：两组双写 `ss + ss`（包括平时测验加期末论文）；\n2. **学位大论文 `dissertation`**：双写 `ss`，本科毕业或硕士必写长篇论文；\n3. **截止死线 `deadline`**：连写成一个词无空格；\n4. **延期宽限 `extension`**：因病有医生证明时，可申请 `grant an extension` 晚交论文！",
                "visualExample": {
                    "sentence": "Tutors review the dissertation draft and grant an extension before the assessment deadline.",
                    "highlights": [
                        {"text": "Tutors", "role": "subject", "label": "导师"},
                        {"text": "review", "role": "verb", "label": "审阅"},
                        {"text": "the dissertation draft", "role": "object", "label": "学位论文初稿(双写 ss)"},
                        {"text": "grant an extension", "role": "object", "label": "批准延期(配冠词 an)"},
                        {"text": "before the assessment deadline", "role": "modifier", "label": "考核截止期前(ss+ss)"},
                    ],
                    "zhTranslation": "导师审阅学位论文初稿，并在考核截止日期前批准延期。"
                },
                "quickCheck": {
                    "question": "拼写大考验：下面哪一组学术考核高频词的双写字母 100% 正确？",
                    "options": [
                        "assesment, disertation",
                        "assessmment, disserttation",
                        "assessment, dissertation"
                    ],
                    "correctIndex": 2,
                    "why": "assess（评估）本身含两组双写 ss，加 -ment 后为 assessment；dissertation 中间有一组双写 ss。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "orientation",
                "syllables": ["o", "ri", "en", "ta", "tion"],
                "morphemeTip": "orient(找准方向) + ation(名词) ➔ 开学帮萌新熟悉校园与制度的“新生迎新介绍会”",
                "phonetic": "/ˌɔːriənˈteɪʃn/",
                "pos": "n.",
                "zh": "（大学新生）迎新周，迎新培训会"
            },
            {
                "word": "syllabus",
                "syllables": ["syl", "la", "bus"],
                "morphemeTip": "syl(第一音节含 y！) + la(双写 ll) + bus ➔ 一门课每堂讲什么、考什么的“课程教学大纲”",
                "phonetic": "/ˈsɪləbəs/",
                "pos": "n.",
                "zh": "教学大纲，课程提纲"
            },
            {
                "word": "dissertation",
                "syllables": ["dis", "ser", "ta", "tion"],
                "morphemeTip": "dis + ser(双写 ss 论述) + tation ➔ 本科毕业或硕士阶段的长篇“学位论文”（Part 3 头号高频词！）",
                "phonetic": "/ˌdɪsəˈteɪʃn/",
                "pos": "n.",
                "zh": "学位论文，专题长篇论文"
            },
            {
                "word": "assessment",
                "syllables": ["as", "sess", "ment"],
                "morphemeTip": "as + sess(两组双写 ss + ss！) + ment ➔ 课程考核、学业评估（如 continuous assessment 平时持续考核）",
                "phonetic": "/əˈsesmənt/",
                "pos": "n.",
                "zh": "评估，考核，评定"
            },
            {
                "word": "deadline",
                "syllables": ["dead", "line"],
                "morphemeTip": "dead(越界即作废) + line(界线) ➔ 交论文或报名表的最后截止期限（铁律：合成词合写，无空格！）",
                "phonetic": "/ˈdedlaɪn/",
                "pos": "n.",
                "zh": "截止日期，最后期限"
            },
            {
                "word": "extension",
                "syllables": ["ex", "ten", "sion"],
                "morphemeTip": "ex(往外) + tens(拉伸) + ion ➔ 论文延期提交；电话分机号；建筑扩建（校园、职场、地图三栖必考词！）",
                "phonetic": "/ɪkˈstenʃn/",
                "pos": "n.",
                "zh": "延期；分机号；扩建部分"
            },
            {
                "word": "auditorium",
                "syllables": ["au", "di", "to", "ri", "um"],
                "morphemeTip": "audi(听 audio) + torium(大型场所后缀) ➔ 能容纳几百人听讲座的“大学大礼堂、报告厅”",
                "phonetic": "/ˌɔːdɪˈtɔːriəm/",
                "pos": "n.",
                "zh": "大礼堂，报告厅，观众席"
            },
            {
                "word": "stationery",
                "syllables": ["sta", "tion", "er", "y"],
                "morphemeTip": "station + ery(记住 e = pen 钢笔！) ➔ 纸张笔记本钢笔等文具总称（不可数名词，零复数！）",
                "phonetic": "/ˈsteɪʃənri/",
                "pos": "n.",
                "zh": "文具，信纸（不可数名词）"
            }
        ],
        "microReading": {
            "title": "Postgraduate Academic Handbook（研究生迎新与学位论文考核须知）",
            "segments": [
                {"text": "During autumn", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "orientation", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "orientation"},
                {"text": "held in the central", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "auditorium,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "auditorium"},
                {"text": "postgraduate students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "download", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their seminar", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "syllabus", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "syllabus"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purchase", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "basic", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stationery", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "stationery"},
                {"text": "from the campus store.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Academic librarians", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "leading afternoon tours", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "explain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "how researchers reserve quiet study cubicles that remain open until midnight during exam weeks.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "introductory lectures are recorded online,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "course", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "assessment", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "assessment"},
                {"text": "combines", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "weekly laboratory reports", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with a final research", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dissertation.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "dissertation"},
                {"text": "Supervisors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who review draft proposals", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advise", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "students", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to verify statistical sources early, preventing last-minute formatting errors before submission.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Every candidate", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must upload", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "chapters", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before the May", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deadline,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "deadline"},
                {"text": "unless", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a formal", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extension", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "extension"},
                {"text": "is granted", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for medical reasons.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在中央大礼堂举行的秋季迎新周期间，研究生们下载研讨课教学大纲，并从校园商店购买基础文具。带领下午参观导览的学术图书馆员讲解研究人员如何预约在考试周期间开放至午夜的安静自习隔间。尽管导论讲座会在线录制，课程考核依然将每周实验报告与最终的研究学位论文结合在一起。审阅论文初稿开题报告的导师建议学生尽早核实统计资料来源，从而避免提交前临时出现格式错误。每位候选人都必须在五月的截止日期前上传论文各章节，除非因医疗原因获批正式延期。",
            "comprehensionCheck": {
                "question": "根据研究生手册，在什么唯一例外情况下学生可以晚于五月截止日期（May deadline）提交学位论文？",
                "options": [
                    "缺席了中央大礼堂举办的秋季迎新周教学大纲说明会",
                    "前期实验报告在平时课程考核中的得分尚未达到及格线",
                    "因医疗健康原因向院系申请并获得了正式批准的延期"
                ],
                "correctIndex": 2,
                "explanation": "末句明确规定 “Every candidate must upload chapters before the May deadline, unless a formal extension is granted for medical reasons.”"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【多音节次重音与定冠词连读】注意五音节抽象名词的重音后移、定冠词 the 在元音音素前的 /ði/ 滑读，以及句尾三音节学术名词的首音节重读。",
                "speakText": "Freshmen attend orientation in the auditorium and receive a course syllabus.",
                "template": "Freshmen attend [0] in the [1] and receive a course [2].",
                "expectedWords": ["orientation", "auditorium", "syllabus"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【辅元连读与复合词首重音】注意不定冠词与元音开头名词的辅元连读、四音节学术名词在重读音节前的弱化央元音，以及句尾合成名词的首音节重读。",
                "speakText": "You must request an extension for your dissertation before the Friday deadline.",
                "template": "You must request an [0] for your [1] before the Friday [2].",
                "expectedWords": ["extension", "dissertation", "deadline"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【不可数集合名词预判】空前由 Folders, pens, and other office 引出总称概念，注意区分同音形容词与不可数集合名词的元音拼写差异。",
                "contextBefore": "Folders, pens, and other office",
                "contextAfter": "are sold on the ground floor of the bookshop.",
                "answers": ["stationery"],
                "speakText": "Folders, pens, and other office stationery are sold on the ground floor of the bookshop."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【主谓一致语法反推】空前有形容词 Continuous 与名词定语 classroom，空后谓语为第三人称单数 accounts for，此处必填单数或不可数抽象名词。",
                "contextBefore": "Continuous classroom",
                "contextAfter": "accounts for forty percent of the final grade.",
                "answers": ["assessment"],
                "speakText": "Continuous classroom assessment accounts for forty percent of the final grade."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "研究生在周五截止日期前与导师讨论他们的学位论文提纲。",
                "grammarHint": "复数主语 Postgraduate students + 原形谓语 discuss + 宾语 their dissertation outline + 对象 with a tutor + 时间挂件 before the Friday deadline。",
                "chunks": [
                    "postgraduate students",
                    "discuss",
                    "their dissertation outline",
                    "with a tutor",
                    "before the Friday deadline"
                ],
                "distractorChunks": ["their disertation outline", "before the Friday dead line"],
                "fullSentence": "Postgraduate students discuss their dissertation outline with a tutor before the Friday deadline."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 校园图书馆场景高频词", "雅思听力 Part3 dissertation assessment extension"]
    },

    {
        "lessonId": "L2.9",
        "stageId": "stage_2",
        "order": 17,
        "skillTag": "listening",
        "title": "生存听力（三）旅游交通、酒店预订与景区导览：航班接驳、房费含餐、退改签精听",
        "subtitle": "吃透 itinerary / passenger / baggage / refreshment / pavilion 拼写暗礁，拿满旅游预订送分题",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.04 旅游交通、酒店预订与景区导览场景 30 词盲打通关",
        "slides": [
            {
                "slideId": "L2.9_s1",
                "badge": "出行票务 1/3",
                "headline": "机场车站与酒店入住：passenger 双 s、baggage 不可数与 reception 前台",
                "explanation": "报团出行与酒店登记是 Part 1 最轻松愉快的送分场景，只要躲开三个字母陷阱就能全对：\n1. **乘客 `passenger`**：中间双写 `ss` + `enger`（别漏写 n！）；\n2. **行李 `baggage`**：和 `luggage` 一样双写 `gg`，且**永远不可数零复数**；\n3. **前台接待处 `reception`**：酒店领房卡、寄存行李、景区集合的万年标准答案！",
                "visualExample": {
                    "sentence": "Every passenger leaves heavy baggage at the hotel reception before boarding the shuttle.",
                    "highlights": [
                        {"text": "Every passenger", "role": "subject", "label": "每位乘客(双写 ss)"},
                        {"text": "leaves", "role": "verb", "label": "寄存"},
                        {"text": "heavy baggage", "role": "signal", "label": "不可数! 双写 gg 零复数"},
                        {"text": "at the hotel reception", "role": "modifier", "label": "酒店前台接待处"},
                    ],
                    "zhTranslation": "每位乘客在登上接驳车之前，都把沉重的行李寄存在酒店前台。"
                },
                "quickCheck": {
                    "question": "听力题干写着 “Free airport bus leaves from outside the main ______.” 录音说 “Wait right outside the main reception.” 该填什么？",
                    "options": [
                        "recieption",
                        "reception",
                        "receptions"
                    ],
                    "correctIndex": 1,
                    "why": "reception（前台接待处）源自 receive 的词根 cep，没有字母 i，且作前台讲时用单数。"
                }
            },
            {
                "slideId": "L2.9_s2",
                "badge": "餐饮导览 2/3",
                "headline": "活动通知万年复数王：refreshments（茶点）与五音节行程表 itinerary！",
                "explanation": "在旅游导览（Part 2）和活动通知里，有两个词逢考必出：\n• **`refreshments`（茶点、饮料小吃）**：指中场休息提供的咖啡果汁和点心，考场填空 **99% 必须带复数 `-s`**（如 `Light refreshments are included in the ticket.`）！\n• **`itinerary`（旅行日程表）**：按五块音节切开记 **`i · tin · er · ar · y`**，再也不会把后面的 `er-ar-y` 写成一团乱麻！",
                "visualExample": {
                    "sentence": "The updated tour itinerary includes light refreshments inside the lakeside pavilion.",
                    "highlights": [
                        {"text": "The updated tour itinerary", "role": "subject", "label": "i·tin·er·ar·y(五音节行程单)"},
                        {"text": "includes", "role": "verb", "label": "包含"},
                        {"text": "light refreshments", "role": "signal", "label": "茶点小吃(活动必考复数 s!)"},
                        {"text": "inside the lakeside pavilion", "role": "modifier", "label": "湖畔展馆亭阁(单 l!)"},
                    ],
                    "zhTranslation": "更新后的旅行日程表包含在湖畔亭阁内享用的轻便茶点。"
                },
                "quickCheck": {
                    "question": "公园地图与导览题常考“展馆/亭阁”（pavilion）与“纪念品”（souvenir），下面哪组拼写完全正确？",
                    "options": [
                        "pavillion, souvenier",
                        "paviloin, souvernir",
                        "pavilion, souvenir"
                    ],
                    "correctIndex": 2,
                    "why": "pavilion 中间只有一个 l（虽与百万 million 押韵但绝不能双写 l！）；souvenir 是法语借词 sou + ve + nir。"
                }
            },
            {
                "slideId": "L2.9_s3",
                "badge": "退改条款 3/3",
                "headline": "预订保险与退改签高频词：travel insurance 保险与 refundable 可退费",
                "explanation": "旅行社对话结尾必谈钱和退改保障：\n• **旅游保险 `travel insurance`**（`in·sur·ance` 不可数，录音常提醒“门票不含个人保险，需自行购买”）；\n• **退改规则**：`fully refundable`（可全额退款的）vs `non-refundable deposit`（不可退的订金）；团体满 12 人常给 `group discount`！",
                "visualExample": {
                    "sentence": "Tourists buy travel insurance online and browse handmade souvenirs at the harbor.",
                    "highlights": [
                        {"text": "Tourists", "role": "subject", "label": "游客"},
                        {"text": "buy", "role": "verb", "label": "购买"},
                        {"text": "travel insurance", "role": "object", "label": "旅游保险(不可数)"},
                        {"text": "handmade souvenirs", "role": "object", "label": "手工纪念品(可数复数)"},
                    ],
                    "zhTranslation": "游客在线购买旅游保险，并在海港浏览手工纪念品。"
                },
                "quickCheck": {
                    "question": "录音里客服说 “Ticket prices cover coach transport and museum entry, but personal travel insurance is extra.” 这说明旅游保险怎么算？",
                    "options": [
                        "不包含在门票总价之内，需要旅客自行额外付费购买",
                        "已经同往返大巴车费及博物馆门票一起免费包含在总价内",
                        "仅对十二人以上的团体旅客免费赠送个人旅游保险"
                    ],
                    "correctIndex": 0,
                    "why": "but... is extra 是剑桥听力旅游预订最经典的排除转换：前面的交通和门票包含在内，但转折后的保险需额外自费！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "itinerary",
                "syllables": ["i", "tin", "er", "ar", "y"],
                "morphemeTip": "五块音节朗朗上口：i + tin(旅途) + er + ar + y ➔ 旅行社打印的每日详细行程单",
                "phonetic": "/aɪˈtɪnərəri/",
                "pos": "n.",
                "zh": "旅行日程表，行程路线"
            },
            {
                "word": "passenger",
                "syllables": ["pas", "sen", "ger"],
                "morphemeTip": "pass(通行经过) + enger(人) ➔ 航班、火车或轮渡上的乘客、旅客（双写 ss + 别漏 n！）",
                "phonetic": "/ˈpæsɪndʒə(r)/",
                "pos": "n.",
                "zh": "乘客，旅客"
            },
            {
                "word": "baggage",
                "syllables": ["bag", "gage"],
                "morphemeTip": "bag(包袋) + gage ➔ 机场托运或随身携带的行李（双写 gg，同 luggage 一样不可数零复数！）",
                "phonetic": "/ˈbæɡɪdʒ/",
                "pos": "n.",
                "zh": "行李（不可数名词）"
            },
            {
                "word": "reception",
                "syllables": ["re", "cep", "tion"],
                "morphemeTip": "re + cep(接待接收 receive) + tion ➔ 酒店、诊所或俱乐部一进门的“前台接待处”",
                "phonetic": "/rɪˈsepʃn/",
                "pos": "n.",
                "zh": "前台，接待处"
            },
            {
                "word": "souvenir",
                "syllables": ["sou", "ve", "nir"],
                "morphemeTip": "sou + ve + nir(重音在尾音节 nir！) ➔ 景区商店卖的旅游纪念品（可数名词，常考复数 souvenirs）",
                "phonetic": "/ˌsuːvəˈnɪə(r)/",
                "pos": "n.",
                "zh": "纪念品，旅游纪念物"
            },
            {
                "word": "pavilion",
                "syllables": ["pa", "vil", "ion"],
                "morphemeTip": "pa + vil(注意只有一个 l！) + ion ➔ 公园、植物园或博览会里的“展馆、亭阁”（地图题常客！）",
                "phonetic": "/pəˈvɪliən/",
                "pos": "n.",
                "zh": "展馆，亭阁，（公园）凉亭"
            },
            {
                "word": "refreshment",
                "syllables": ["re", "fresh", "ment"],
                "morphemeTip": "refresh(使恢复精神) + ment ➔ 活动供应的茶点小吃与饮料（考场几乎永远填复数 refreshments！）",
                "phonetic": "/rɪˈfreʃmənt/",
                "pos": "n.",
                "zh": "茶点，点心和饮料（常作复数）"
            },
            {
                "word": "insurance",
                "syllables": ["in", "sur", "ance"],
                "morphemeTip": "in + sur(确保安全 sure) + ance(名词尾巴) ➔ 医疗、汽车或旅行保险（不可数名词）",
                "phonetic": "/ɪnˈʃʊərəns/",
                "pos": "n.",
                "zh": "保险"
            }
        ],
        "microReading": {
            "title": "Harbor Cruise & Botanical Tour Notice（海港游船与植物园一日游行前须知）",
            "segments": [
                {"text": "Before morning departure,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "each", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "passenger", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "passenger"},
                {"text": "arranges", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "personal travel", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "insurance", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "insurance"},
                {"text": "online", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "leaves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "oversized", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "baggage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "baggage"},
                {"text": "tagged clearly at hotel", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reception.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reception"},
                {"text": "According to our printed", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "itinerary", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "itinerary"},
                {"text": "distributed at check-in,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the harbor ferry", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stops", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "near the glass", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pavilion", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pavilion"},
                {"text": "for guided botanical walks.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coastal winds feel cool in April,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sheltered viewing walkways", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "allow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "visitors", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who photograph seabirds", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to enjoy panoramic ocean scenery.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "If", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sudden rain interrupts outdoor activities,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "certified naturalists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "host", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "indoor orchid workshops", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "inside the heated conservatory near the pier.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Complimentary", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "refreshments", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "refreshment"},
                {"text": "are served", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on the upper deck during the return voyage,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "guests", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can buy", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a ceramic", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "souvenir", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "souvenir"},
                {"text": "before returning downtown.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在清晨出发前，每位乘客需在线自行安排个人旅游保险，并将贴好清晰标签的超大件行李寄存在酒店前台。根据入住时发放的纸质旅行日程表，海港渡轮将停靠在玻璃展馆附近供大家参加植物园导览漫步。尽管四月的海风略显清凉，有遮蔽的观景步道仍能让拍摄海鸟的游客欣赏全景海景。如果突如其来的降雨打断户外活动，持证自然导师会在码头附近的恒温温室里举办室内兰花工作坊。返程航行期间游船上层甲板提供免费茶点，客人们在返回市中心前还可以选购一件陶瓷纪念品。",
            "comprehensionCheck": {
                "question": "根据行前须知，游船上层甲板为旅客免费（Complimentary）提供什么？",
                "options": [
                    "每位旅客出发前所需的个人旅游医疗保险与大件行李寄存服务",
                    "供游船旅客在航行途中享用的免费茶点与饮品轻食服务",
                    "植物园玻璃展馆周边的导览手册与手工陶瓷纪念品礼盒"
                ],
                "correctIndex": 1,
                "explanation": "原文最后一句指出 “Complimentary refreshments are served on the upper deck”，其中 complimentary 是雅思听力高频核心替换词（= free of charge 免费的）！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【弱读音节 /ɪn/ 与 /ɪdʒ/ 听辨】注意三音节人物名词中间的央元音弱化、不可数名词词尾的浊塞擦音 /dʒ/，以及句尾清塞音在辅音前的失去爆破。",
                "speakText": "Each passenger leaves heavy baggage at the hotel reception desk.",
                "template": "Each [0] leaves heavy [1] at the hotel [2] desk.",
                "expectedWords": ["passenger", "baggage", "reception"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【五音节弱读连缀与复数尾音】注意五音节名词后半段的连续弱读音节节奏、可数复数名词词尾的清辅音簇 /ts/，以及句尾三音节名词的第二音节重读。",
                "speakText": "Our tour itinerary includes free refreshments inside the garden pavilion.",
                "template": "Our tour [0] includes free [1] inside the garden [2].",
                "expectedWords": ["itinerary", "refreshments", "pavilion"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【零冠词复数反推】空前为形容词 local handmade 且无冠词 a/an，泛指集市售卖的各类特色物品，必填可数名词复数形式。",
                "contextBefore": "Visitors can purchase local handmade",
                "contextAfter": "at the harbor gift market.",
                "answers": ["souvenirs"],
                "speakText": "Visitors can purchase local handmade souvenirs at the harbor gift market."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【不可数名词预判】空前有形容词短语 personal travel 且无不定冠词，此处必填不可数抽象名词（词尾不加复数 -s）。",
                "contextBefore": "The ferry ticket does not include personal travel",
                "contextAfter": "for overseas tourists.",
                "answers": ["insurance"],
                "speakText": "The ferry ticket does not include personal travel insurance for overseas tourists."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "每位乘客都可以在酒店前台领取一份印好的旅行日程表。",
                "grammarHint": "单数主语 Every passenger + 情态动词加原形 can collect + 宾语 a printed tour itinerary + 地点挂件 at the hotel reception。",
                "chunks": [
                    "every passenger",
                    "can collect",
                    "a printed tour itinerary",
                    "at the hotel reception"
                ],
                "distractorChunks": ["a printed tour itinery", "every passengers"],
                "fullSentence": "Every passenger can collect a printed tour itinerary at the hotel reception."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 旅游酒店场景高频词 itinerary", "雅思听力 refreshments complimentary 同义替换"]
    },

    {
        "lessonId": "L2.10",
        "stageId": "stage_2",
        "order": 18,
        "skillTag": "listening",
        "title": "生存听力（四）医疗健康、膳食营养与运动场馆：症状过敏、预约挂号、会员设施精听",
        "subtitle": "攻克 symptom / prescription / pharmacy / broccoli / hygiene 易错拼写，通关校医院与营养俱乐部对话",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.05 医疗健康、膳食营养与运动场馆场景 30 词盲打通关",
        "slides": [
            {
                "slideId": "L2.10_s1",
                "badge": "诊所看病 1/3",
                "headline": "校医院看病五步闭环：appointment ➔ symptom & allergy ➔ prescription ➔ pharmacy",
                "explanation": "在英国看全科医生（GP）是留学生必修课，也是 Part 1 经典剧本，五个词环环相扣且个个带拼写暗刺：\n1. 提前挂号预约 **`appointment`**（双写 `pp`）；\n2. 报告发烧咳嗽症状 **`symptom`**（`m` 后面藏着轻音 **`p`**！）与坚果/海鲜过敏 **`allergy`**（双写 `ll`）；\n3. 医生开具签字处方 **`prescription`**；\n4. 去街角药房 **`pharmacy`**（**`ph`** 发 `/f/` 音，同英式 `chemist`）领药！",
                "visualExample": {
                    "sentence": "After checking her allergy symptoms, the doctor wrote a prescription for the pharmacy.",
                    "highlights": [
                        {"text": "her allergy symptoms,", "role": "object", "label": "过敏症状(双 l + 中间 p!)"},
                        {"text": "the doctor", "role": "subject", "label": "主语"},
                        {"text": "wrote", "role": "verb", "label": "开具"},
                        {"text": "a prescription", "role": "object", "label": "医生处方"},
                        {"text": "for the pharmacy", "role": "modifier", "label": "去药房(ph 开头!)"},
                    ],
                    "zhTranslation": "检查完她的过敏症状后，医生开了一张去药房拿药的处方。"
                },
                "quickCheck": {
                    "question": "听力笔记写着 “Common flu ______ include high fever and dry cough.”（常见流感症状包括高烧与干咳），哪个拼写完全正确？",
                    "options": [
                        "symtoms",
                        "simptoms",
                        "symptoms"
                    ],
                    "correctIndex": 2,
                    "why": "symptom 中间的 p 在语流中极轻（按音节 symp + tom 记忆绝不漏写 p），且空后谓语动词是复数原形 include，主语必填复数 symptoms。"
                }
            },
            {
                "slideId": "L2.10_s2",
                "badge": "膳食营养 2/3",
                "headline": "餐饮与食品科学三大拼写杀手：broccoli 西兰花、hygiene 卫生与英音 vitamins！",
                "explanation": "健康饮食（Part 1 餐厅预订 / Part 4 营养学讲座）有三个让高分考生都翻车的词：\n• **`broccoli`（西兰花）**：**双写 `cc` + 单个 `l`**（写成 brocolli ❌ 直接 0 分！）；\n• **`hygiene`（卫生清洁）**：`hy + giene`（`i` 在 `e` 前面，食品安全必考 `food hygiene`）；\n• **`vitamins`（维生素）**：美音读 `/ˈvaɪtəmɪnz/`，但剑桥**英音读 `/ˈvɪtəmɪnz/`**（首音节短音 `/ɪ/`，千万别当成没听过的生词）！",
                "visualExample": {
                    "sentence": "Strict kitchen hygiene and fresh broccoli improve daily nutrition for athletes.",
                    "highlights": [
                        {"text": "Strict kitchen hygiene", "role": "subject", "label": "厨房卫生(hy·giene)"},
                        {"text": "fresh broccoli", "role": "subject", "label": "西兰花(双写 cc + 单 l!)"},
                        {"text": "improve", "role": "verb", "label": "改善"},
                        {"text": "daily nutrition", "role": "object", "label": "日常营养"},
                    ],
                    "zhTranslation": "严格的厨房卫生与新鲜西兰花能改善运动员的日常营养。"
                },
                "quickCheck": {
                    "question": "录音里主厨说 “We steam organic ______ to keep all the /ˈvɪtəmɪnz/.” 西兰花的正确拼写是？",
                    "options": [
                        "broccoli",
                        "brocolli",
                        "broccolli"
                    ],
                    "correctIndex": 0,
                    "why": "按三块音节切开：broc + co + li，立刻记住前面两个 c、后面一个 l！"
                }
            },
            {
                "slideId": "L2.10_s3",
                "badge": "运动健康 3/3",
                "headline": "健身俱乐部办卡高频点：会员档位、私教评估与体能恢复",
                "explanation": "运动中心（Sports Center / Fitness Club）办卡对话重点听清：\n• **会员分级**：全时段会员 `full membership` vs 非高峰时段会员 **`off-peak membership`**（通常工作日上午十点到下午四点更便宜）；\n• **配套服务**：首次入会免费体能评估 `initial fitness assessment`、缓解疲劳 `reduce fatigue`、增强免疫力 `boost immunity`。",
                "visualExample": {
                    "sentence": "New members book an appointment with a trainer for a nutrition check.",
                    "highlights": [
                        {"text": "New members", "role": "subject", "label": "新会员"},
                        {"text": "book", "role": "verb", "label": "预约"},
                        {"text": "an appointment", "role": "object", "label": "预约时间(双写 pp)"},
                        {"text": "with a trainer", "role": "modifier", "label": "与健身教练"},
                        {"text": "for a nutrition check", "role": "modifier", "label": "做营养检测"},
                    ],
                    "zhTranslation": "新会员与教练预约时间做一次营养评估检查。"
                },
                "quickCheck": {
                    "question": "健身房前台说 “Off-peak members can use the swimming pool between 10 a.m. and 4 p.m. on weekdays, not on weekends.” 这意味着 off-peak 会员卡：",
                    "options": [
                        "工作日全天及周末下午四点前均可免费使用游泳池",
                        "仅限工作日白天指定非高峰时段使用泳池，周末不可使用",
                        "仅限工作日晚间下班后及周末清晨的非拥挤时段进场游泳"
                    ],
                    "correctIndex": 1,
                    "why": "off-peak（非高峰期）是健身房、火车票、电费最爱考的时间段限定词，避开早晚通勤和周末高峰以换取低价优惠。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "appointment",
                "syllables": ["ap", "point", "ment"],
                "morphemeTip": "ap + point(约定时间点，双写 pp！) + ment ➔ 看医生、见牙医或见导师的正式预约",
                "phonetic": "/əˈpɔɪntmənt/",
                "pos": "n.",
                "zh": "预约，挂号，约会"
            },
            {
                "word": "symptom",
                "syllables": ["symp", "tom"],
                "morphemeTip": "symp(注意 m 后面有字母 p！) + tom ➔ 疾病表现出来的症状、征兆（常考复数 symptoms）",
                "phonetic": "/ˈsɪmptəm/",
                "pos": "n.",
                "zh": "症状，征兆"
            },
            {
                "word": "prescription",
                "syllables": ["pre", "scrip", "tion"],
                "morphemeTip": "pre(取药前预先) + scrip(手写开单 script) + tion ➔ 医生开具的处方、药方",
                "phonetic": "/prɪˈskrɪpʃn/",
                "pos": "n.",
                "zh": "处方，药方"
            },
            {
                "word": "allergy",
                "syllables": ["al", "ler", "gy"],
                "morphemeTip": "al + ler(双写 ll！) + gy ➔ 对花粉、花生、海鲜或青霉素的过敏症（复数 y 变 ies：allergies）",
                "phonetic": "/ˈælədʒi/",
                "pos": "n.",
                "zh": "过敏，过敏症"
            },
            {
                "word": "pharmacy",
                "syllables": ["phar", "ma", "cy"],
                "morphemeTip": "phar(注意 ph 发 /f/ 音，别写成 f 开头！) + ma + cy ➔ 凭处方领药的药房、药店",
                "phonetic": "/ˈfɑːməsi/",
                "pos": "n.",
                "zh": "药房，药店"
            },
            {
                "word": "nutrition",
                "syllables": ["nu", "tri", "tion"],
                "morphemeTip": "nutri(滋养养分) + tion(名词尾巴) ➔ 膳食营养、营养学（不可数名词）",
                "phonetic": "/njuˈtrɪʃn/",
                "pos": "n.",
                "zh": "营养，营养学"
            },
            {
                "word": "broccoli",
                "syllables": ["broc", "co", "li"],
                "morphemeTip": "三拍锁定拼写：broc + co(双写 cc！) + li(单个 l！) ➔ 西兰花（餐饮膳食填空高频杀手词）",
                "phonetic": "/ˈbrɒkəli/",
                "pos": "n.",
                "zh": "西兰花"
            },
            {
                "word": "hygiene",
                "syllables": ["hy", "giene"],
                "morphemeTip": "hy + giene(g 后接 i-e-n-e！) ➔ 个人卫生、食品卫生（不可数名词，搭配 dental / food hygiene）",
                "phonetic": "/ˈhaɪdʒiːn/",
                "pos": "n.",
                "zh": "卫生，清洁"
            }
        ],
        "microReading": {
            "title": "Campus Health Clinic & Sports Nutrition Guide（校医院就诊与运动营养指南）",
            "segments": [
                {"text": "Students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "experiencing flu", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "symptoms", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "symptom"},
                {"text": "that persist beyond two days", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should book", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an online", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "appointment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "appointment"},
                {"text": "at the campus medical center.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During clinic registration,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "new patients", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "report", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "any food", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "allergy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "allergy"},
                {"text": "before collecting", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a signed", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prescription", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "prescription"},
                {"text": "for the local", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pharmacy.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pharmacy"},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mild seasonal colds usually resolve without antibiotics,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nurses", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "monitoring recovery", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advise", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "undergraduates", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to rest in ventilated dormitory rooms.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fitness coaches", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "working at the sports complex", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emphasize", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strict kitchen", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hygiene", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "hygiene"},
                {"text": "and balanced", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nutrition,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "nutrition"},
                {"text": "recommending", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steamed", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "broccoli", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "broccoli"},
                {"text": "and lean protein after workouts.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Members", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who attend evening swimming sessions", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must also bring", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clean towels", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so that locker facilities remain safe for everyone.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "出现持续两天以上流感症状的学生应在校医疗中心预约线上挂号。在诊所登记期间，新患者在领取签字处方前往当地药房取药之前，需报告任何食物过敏史。虽然轻微的季节性感冒通常无需抗生素即可痊愈，但监测康复情况的护士仍建议本科生在通风良好的宿舍房间内休息。与此同时，在体育馆工作的健身教练强调严格的厨房卫生与均衡营养，建议在锻炼后食用清蒸西兰花和瘦肉蛋白。参加晚间游泳课程的会员还必须自带干净毛巾，以便储物柜设施对每个人而言都保持安全卫生。",
            "comprehensionCheck": {
                "question": "根据校医院就诊指南，患者在领取医生签字处方（signed prescription）前需要向诊所报告什么信息？",
                "options": [
                    "本人是否存在任何食物过敏史或相关过敏反应情况",
                    "过去一周每日摄入清蒸西兰花与瘦肉蛋白的具体克数",
                    "在校运动中心办理的健身会员卡档位及体能评估编号"
                ],
                "correctIndex": 0,
                "explanation": "原文第二句明确说明 “patients report any food allergy before collecting a signed prescription for the local pharmacy”。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【辅元连读与鼻音后塞音失爆】注意不定冠词与元音开头词的连读、双音节复数名词内部鼻音后轻塞音 /p/ 的轻微过渡，以及句尾清辅音簇 /pr-/ 与 /-ʃn/ 的发音。",
                "speakText": "Book an appointment if flu symptoms require a medical prescription.",
                "template": "Book an [0] if flu [1] require a medical [2].",
                "expectedWords": ["appointment", "symptoms", "prescription"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【三音节重音位置对比听辨】注意前两个三音节名词均为首音节重读且尾音节弱化，而句尾抽象不可数名词的重音后移至倒数第二音节。",
                "speakText": "Guests without a peanut allergy enjoy steamed broccoli for balanced nutrition.",
                "template": "Guests without a peanut [0] enjoy steamed [1] for balanced [2].",
                "expectedWords": ["allergy", "broccoli", "nutrition"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【场所单数名词预判】空前有定冠词与复合定语 the twenty-four-hour，空后接方位短语 next to the clinic，此处必填单数地点名词（注意发 /f/ 音的字母组合）。",
                "contextBefore": "You can pick up your tablets at the twenty-four-hour",
                "contextAfter": "next to the clinic.",
                "answers": ["pharmacy"],
                "speakText": "You can pick up your tablets at the twenty-four-hour pharmacy next to the clinic."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【名词作定语预判】空前为 a basic food，空后为核心名词 certificate，此处需填修饰证书类别的不可数抽象名词。",
                "contextBefore": "All cafeteria staff must pass a basic food",
                "contextAfter": "certificate before working.",
                "answers": ["hygiene"],
                "speakText": "All cafeteria staff must pass a basic food hygiene certificate before working."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "诊所医生检查了她的过敏症状，并开了一张去药房的处方。",
                "grammarHint": "主语 The clinic doctor + 过去式谓语 checked + 宾语 her allergy symptoms + 并列动作 and wrote a prescription + 方向 for the pharmacy。",
                "chunks": [
                    "the clinic doctor",
                    "checked",
                    "her allergy symptoms",
                    "and wrote",
                    "a prescription",
                    "for the pharmacy"
                ],
                "distractorChunks": ["her alergy symtoms", "for the farmacy"],
                "fullSentence": "The clinic doctor checked her allergy symptoms and wrote a prescription for the pharmacy."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 医疗看病场景 symptom prescription allergy", "雅思听力 饮食营养 broccoli hygiene vitamins"]
    },

    {
        "lessonId": "L2.11",
        "stageId": "stage_2",
        "order": 19,
        "skillTag": "listening",
        "title": "生存听力（五）银行金融、求职面试与商业调研：开户汇款、薪资班次、问卷回访精听",
        "subtitle": "攻克 mortgage / receipt / guarantee 哑音词，掌握用主谓一致反推词尾复数 -s / -ies 的满分成套法",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.06 银行金融、求职面试与商业调研场景 30 词盲打通关",
        "slides": [
            {
                "slideId": "L2.11_s1",
                "badge": "金融哑音 1/3",
                "headline": "银行账单与消费维权三大哑音杀手：receipt · mortgage · budget！",
                "explanation": "去银行开户、租买房贷款或报销差旅费（Part 1/2），这三个词几乎每个都藏着“不发音的隐形字母”：\n1. **收据发票 `re·ceipt`**（读 `/rɪˈsiːt/`：`c` 后面是 **`ei`**，且末尾之前的 **`p` 完全不发音**！）；\n2. **按揭房贷 `mort·gage`**（读 `/ˈmɔːɡɪdʒ/`：中间的 **`t` 完全不发音**！）；\n3. **经费预算 `budg·et`**（读 `/ˈbʌdʒɪt/`：中间的 **`d` 不单独发音**！）；另记两年保修单 **`guarantee`**（`guar` 开头 + 双写 `ee`）！",
                "visualExample": {
                    "sentence": "Customers keep the original receipt and two-year guarantee within their monthly budget.",
                    "highlights": [
                        {"text": "Customers", "role": "subject", "label": "顾客"},
                        {"text": "keep", "role": "verb", "label": "保留"},
                        {"text": "the original receipt", "role": "signal", "label": "c后ei + 哑音 p!"},
                        {"text": "two-year guarantee", "role": "signal", "label": "保修单(guar + 双写 ee)"},
                        {"text": "within their monthly budget", "role": "modifier", "label": "预算内(含字母 d!)"},
                    ],
                    "zhTranslation": "顾客在每月预算范围内保留原始收据和两年保修单。"
                },
                "quickCheck": {
                    "question": "听力报销场景说 “Please attach a paper ______ for every taxi fare.”（每笔出租车费请附上一张纸质收据），正确拼写是？",
                    "options": [
                        "receipt",
                        "reciept",
                        "receit"
                    ],
                    "correctIndex": 0,
                    "why": "英文拼写顺口溜“i before e except after c”（如 receive / receipt / ceiling），加上不发音的 p，拼作 receipt！"
                }
            },
            {
                "slideId": "L2.11_s2",
                "badge": "求职招聘 2/3",
                "headline": "为什么复数尾巴 -s 总被吞掉？用「左右语法夹击法」锁死最后 0.5 分！",
                "explanation": "当录音连读 `current vacancies start in June` 时，`vacancies` 词尾的 `/z/` 撞上下一个词开头的 `/s/` 会合并隐身，光靠耳朵硬听必漏！封卷前必须用【语法反推】：\n• **往左看**：可数名词（`applicant / colleague / vacancy`）前面没有 `a / an / the / each / one`？**95% 必填复数 `-s`**！\n• **往右看**：空格作主语且右边动词是 `are / were / have /原形动词`？**100% 锁死复数**！",
                "visualExample": {
                    "sentence": "Experienced colleagues assist new applicants when part-time vacancies open.",
                    "highlights": [
                        {"text": "Experienced colleagues", "role": "subject", "label": "无 a + 配原形 assist ➔ 复数!"},
                        {"text": "assist", "role": "verb", "label": "复数谓语"},
                        {"text": "new applicants", "role": "object", "label": "泛指求职者(可数无 a 必复数!)"},
                        {"text": "part-time vacancies", "role": "signal", "label": "vacancy 去 y 变 ies!"},
                    ],
                    "zhTranslation": "当兼职空缺职位开放时，经验丰富的同事们会协助新求职者。"
                },
                "quickCheck": {
                    "question": "卷面印着 “All engineering ______ are listed on the company portal.” 录音听到 vacancy（空缺岗位），封卷时该写什么？",
                    "options": [
                        "填入词项 vacancy",
                        "填入词项 vacancys",
                        "填入词项 vacancies"
                    ],
                    "correctIndex": 2,
                    "why": "左有 All、右有复数谓语 are listed，双重铁证锁定复数；vacancy 以辅音字母 + y 结尾，必须变 ies 为 vacancies！"
                }
            },
            {
                "slideId": "L2.11_s3",
                "badge": "职场词库 3/3",
                "headline": "职场薪酬与排班核心词：salary ➔ salaries、colleague 哑音 gue 与按揭 mortgage",
                "explanation": "商业调研（Part 2/4）与兼职面试（Part 1）高频词一次收齐：\n• **固定薪水 `salary`**（复数去 y 变 **`salaries`**）vs 时薪工资 `wages` vs 销售提成 `commission`（双 m 双 s）；\n• **团队同事 `colleague`**（双写 `ll`，词尾 **`gue`** 不发音，复数 `colleagues`）；\n• **银行按揭 `mortgage`**（买房分期贷款，中间 **`t`** 不发音，`mort·gage`）。",
                "visualExample": {
                    "sentence": "Bank advisors help young families compare mortgage rates and starting salaries.",
                    "highlights": [
                        {"text": "Bank advisors", "role": "subject", "label": "银行顾问"},
                        {"text": "help", "role": "verb", "label": "帮助"},
                        {"text": "mortgage rates", "role": "signal", "label": "按揭利率(中间 t 不发音!)"},
                        {"text": "starting salaries", "role": "object", "label": "起薪(salary ➔ salaries)"},
                    ],
                    "zhTranslation": "银行顾问帮助年轻家庭比较按揭贷款利率与起薪水平。"
                },
                "quickCheck": {
                    "question": "下面哪一组金融职场词汇的拼写 100% 零错误？",
                    "options": [
                        "morgage, collegues, salarys",
                        "mortgage, colleagues, salaries",
                        "mortage, coleagues, sallaries"
                    ],
                    "correctIndex": 1,
                    "why": "mortgage 源于古法语 mort（死契）+ gage（抵押），中间的 t 千万不能漏；colleagues 含双 l 与 gue；salaries 去 y 变 ies。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "vacancy",
                "syllables": ["va", "can", "cy"],
                "morphemeTip": "vac(空) + ancy ➔ 公司空出来的待招岗位或旅馆空房 ➔ 空缺职位（复数必变 vacancies！）",
                "phonetic": "/ˈveɪkənsi/",
                "pos": "n.",
                "zh": "（职位的）空缺；空房"
            },
            {
                "word": "applicant",
                "syllables": ["ap", "pli", "cant"],
                "morphemeTip": "applic(申请 apply，双写 pp) + ant(表示人) ➔ 投简历的求职者、申请人",
                "phonetic": "/ˈæplɪkənt/",
                "pos": "n.",
                "zh": "申请人，求职者"
            },
            {
                "word": "colleague",
                "syllables": ["col", "league"],
                "morphemeTip": "col(共同，双写 ll) + league(联盟团队，词尾 ue 不发音！) ➔ 并肩工作的同事",
                "phonetic": "/ˈkɒliːɡ/",
                "pos": "n.",
                "zh": "同事，同僚"
            },
            {
                "word": "salary",
                "syllables": ["sal", "a", "ry"],
                "morphemeTip": "sal(古罗马买盐钱) + ary ➔ 按月或按年发放的固定薪水（复数必变 salaries！）",
                "phonetic": "/ˈsæləri/",
                "pos": "n.",
                "zh": "薪水，工资"
            },
            {
                "word": "budget",
                "syllables": ["budg", "et"],
                "morphemeTip": "budg(牢记中间有字母 d！) + et ➔ 部门经费或个人开支的“预算”",
                "phonetic": "/ˈbʌdʒɪt/",
                "pos": "n.",
                "zh": "预算，经费"
            },
            {
                "word": "receipt",
                "syllables": ["re", "ceipt"],
                "morphemeTip": "re + ceipt(c 后接 ei，且藏着不发音的字母 p！) ➔ 付款后拿到的收据、小票",
                "phonetic": "/rɪˈsiːt/",
                "pos": "n.",
                "zh": "收据，发票"
            },
            {
                "word": "mortgage",
                "syllables": ["mort", "gage"],
                "morphemeTip": "mort(注意中间不发音的 t！) + gage(抵押担保) ➔ 银行房屋按揭贷款",
                "phonetic": "/ˈmɔːɡɪdʒ/",
                "pos": "n.",
                "zh": "按揭贷款，抵押借款"
            },
            {
                "word": "guarantee",
                "syllables": ["guar", "an", "tee"],
                "morphemeTip": "guar(注意 u 在 a 前面！) + an + tee(词尾双写 ee！) ➔ 家电保修单、退款保证",
                "phonetic": "/ˌɡærənˈtiː/",
                "pos": "n.",
                "zh": "保修单，保证，担保（亦可作 v.）"
            }
        ],
        "microReading": {
            "title": "Graduate Banking Scheme & Expense Policy（银行管培生招聘与财务报销规范）",
            "segments": [
                {"text": "Every autumn,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "retail banks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "expanding digital branches", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advertise", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "graduate", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vacancies", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "vacancy"},
                {"text": "that attract", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambitious", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "applicants", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "applicant"},
                {"text": "from economics departments.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During induction training,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "senior", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "colleagues", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "colleague"},
                {"text": "explain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "how young households apply for a home", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mortgage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "mortgage"},
                {"text": "within a realistic monthly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "budget.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "budget"},
                {"text": "Staff members", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who purchase office laptops", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must file", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the printed", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "receipt", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "receipt"},
                {"text": "and hardware", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "guarantee,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "guarantee"},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "starting", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "salaries", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "salary"},
                {"text": "rise", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steadily after six-month probation.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "online transfers process international payments instantly,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clients", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "opening business accounts", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "still attend", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "branch interviews", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to verify tax documents.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Managers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reviewing quarterly surveys", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also reward", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "service teams", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whose clear explanations help elderly savers avoid fraudulent telephone schemes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年秋天，拓展数字网点的零售银行都会发布应届生空缺职位，吸引来自经济院系雄心勃勃的求职者。在入职培训期间，资深同事会讲解年轻家庭如何在切合实际的月度预算内申请房屋按揭贷款。采购办公笔记本电脑的员工必须将纸质收据和硬件保修单归档，而起薪则会在六个月试用期后稳步上调。尽管线上转账能够即时处理国际付款，开设企业账户的客户仍需参加网点面谈以核验税务文件。审阅季度调研问卷的经理们还会奖励那些凭借清晰讲解帮助老年储户避开电话诈骗套路的服务团队。",
            "comprehensionCheck": {
                "question": "根据财务报销规范，员工采购办公电脑后必须归档保存哪两样凭证？",
                "options": [
                    "家庭房屋按揭贷款申请表与银行批准的月度部门预算单",
                    "应届管培生岗位录用通知书与试用期满后的起薪调整单",
                    "采购电脑开具的纸质付款收据与配套的硬件质量保修单"
                ],
                "correctIndex": 2,
                "explanation": "原文第三句明确规定 “Staff members who purchase office laptops must file the printed receipt and hardware guarantee”。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【词尾 -ies / -s 复数语流听辨】注意句中三个三音节可数名词在语流中的复数尾音：两处元音加浊音 /ɪz/（或 /iz/）与一处清辅音簇 /ts/ 在介词前的快速衔接。",
                "speakText": "Current vacancies attract skilled applicants with competitive salaries.",
                "template": "Current [0] attract skilled [1] with competitive [2].",
                "expectedWords": ["vacancies", "applicants", "salaries"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【哑音辅音与尾音节重读听辨】注意语流中含有不发音塞音字母的金融高频词，以及法语来源三音节名词重音落在末音节长元音 /iː/ 上的节奏特征。",
                "speakText": "Keep your receipt and product guarantee to stay within the budget.",
                "template": "Keep your [0] and product [1] to stay within the [2].",
                "expectedWords": ["receipt", "guarantee", "budget"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【单数可数名词预判】空前有 a low-interest bank，空后接期限短语 over twenty years，此处必填单数金融名词（注意词中不发音的塞音字母）。",
                "contextBefore": "First-time home buyers can apply for a low-interest bank",
                "contextAfter": "over twenty years.",
                "answers": ["mortgage"],
                "speakText": "First-time home buyers can apply for a low-interest bank mortgage over twenty years."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【复数主语语法反推】空前仅有形容词 Experienced 而无冠词 a/an，空后谓语动词为复数原形 share，主语必填可数人物名词的复数形式。",
                "contextBefore": "Experienced",
                "contextAfter": "share practical financial advice during the first month.",
                "answers": ["colleagues"],
                "speakText": "Experienced colleagues share practical financial advice during the first month."
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "资深同事教新求职者如何管理严格的部门预算。",
                "grammarHint": "复数主语 Senior colleagues + 谓语 teach + 宾语 new applicants + 疑问词加不定式宾语 how to manage a strict department budget。",
                "chunks": [
                    "senior colleagues",
                    "teach",
                    "new applicants",
                    "how to manage",
                    "a strict department budget"
                ],
                "distractorChunks": ["senior collegues", "a strict department buget"],
                "fullSentence": "Senior colleagues teach new applicants how to manage a strict department budget."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 银行金融求职场景 mortgage receipt", "雅思听力 单复数主谓一致反推法"]
    },

    {
        "lessonId": "L2.12",
        "stageId": "stage_2",
        "order": 20,
        "skillTag": "listening",
        "title": "干扰项排雷总决战 & 第二阶通关考：but / actually / sorry, I meant 自我修正与时态排除",
        "subtitle": "识破剑桥听力三大“先喂毒饵、再改口翻盘”套路，并完成 25 词复合长句拆解总验收",
        "estimatedMinutes": 30,
        "practiceMinutes": 90,
        "arenaJumpModule": "listening",
        "star3Homework": "完成听力语料库 Ch.10~11 综合干扰项排雷听写与百句长难句第二阶综合抽测",
        "slides": [
            {
                "slideId": "L2.12_s1",
                "badge": "排雷决战 1/3",
                "headline": "剑桥听力头号阴招：你听到的第一个答案，80% 是故意喂给你的“毒饵”！",
                "explanation": "为什么很多同学觉得 Part 1/2 听得挺顺，一对答案却错三四个？因为命题组酷爱设计【口误自我修正（Self-Correction）】：说话人先随口报出一个日期、价格或目标，半秒后突然改口！只要听到五大改口警报——**`oh sorry, I meant...` / `wait, make that...` / `actually...` / `or rather...` / `no, hang on...`**，立刻划掉前面的假诱饵，锁死改口后的最终真词！",
                "visualExample": {
                    "sentence": "We scheduled the inspection for Tuesday—oh sorry, I meant Thursday morning.",
                    "highlights": [
                        {"text": "the inspection", "role": "object", "label": "题眼: 检查预约"},
                        {"text": "Tuesday", "role": "modifier", "label": "❌前置假答案(毒饵!)"},
                        {"text": "oh sorry, I meant", "role": "signal", "label": "🚨口误修正强警报!"},
                        {"text": "Thursday morning", "role": "object", "label": "✅最终成交真答案!"},
                    ],
                    "zhTranslation": "我们把检查安排在了周二——噢不好意思，我的意思是周四上午。"
                },
                "quickCheck": {
                    "question": "录音里项目主管说：“The government grant covers thirty percent of costs—wait, sorry, I meant forty percent for rural startups.” 补贴比例该填多少？",
                    "options": [
                        "30%",
                        "40%",
                        "70%"
                    ],
                    "correctIndex": 1,
                    "why": "wait, sorry, I meant 直接宣布前面的 thirty percent 口误作废，最终有效数字是 forty percent (40%)！"
                }
            },
            {
                "slideId": "L2.12_s2",
                "badge": "排雷决战 2/3",
                "headline": "更隐蔽的两大陷阱：「过去老黄历时态排除」与「双人对话同伴否决」！",
                "explanation": "除了自己拍脑袋改口，剑桥还有两把温柔刀：\n1. **时间老黄历陷阱**：题干问【现行政策/今年安排】，录音先说 **`used to / originally / previously / last year`** 怎样，紧接着 **`but now / currently / actually... instead`**——老黄历统统淘汰，只填 `now` 后面的词！\n2. **双人同伴否决**：男方提议 `Shall we target urban stadiums?`，女方回 `That's over budget, so let's prioritize rural infrastructure instead.`——拍板成交的永远是 `instead` 那个方案！",
                "visualExample": {
                    "sentence": "Regional subsidies used to fund stadiums, but actually they prioritize rail infrastructure instead.",
                    "highlights": [
                        {"text": "Regional subsidies", "role": "subject", "label": "区域财政补贴(-ies)"},
                        {"text": "used to fund stadiums,", "role": "modifier", "label": "❌过去老黄历(已废止!)"},
                        {"text": "but actually", "role": "signal", "label": "🚨转折+现行真相信号!"},
                        {"text": "prioritize rail infrastructure", "role": "verb", "label": "✅现行真答案(铁路基建)"},
                        {"text": "instead", "role": "signal", "label": "替代确认词"},
                    ],
                    "zhTranslation": "区域补贴过去常用来资助体育场馆，但实际上现在改为优先支持铁路基础设施了。"
                },
                "quickCheck": {
                    "question": "题干写着 “Current funding focus: rural ______”，听到上面例句后，为什么绝对不能填 stadiums？",
                    "options": [
                        "因为 stadiums 属于 used to 引出的过去旧做法，现行重点已改为铁路基建",
                        "因为 stadiums 属于可数名词复数形式，语法上不能跟在形容词 rural 后面作宾语",
                        "因为 stadiums 经费超出年度财政预算，双方讨论后决定暂缓一切交通与场馆补贴计划"
                    ],
                    "correctIndex": 0,
                    "why": "题干 Current（当前的）精准对应 but actually... instead 后的现行方案，used to 引导的过去旧做法是标准干扰项！"
                }
            },
            {
                "slideId": "L2.12_s3",
                "badge": "二阶总验收 3/3",
                "headline": "第二阶双线会师封神榜：25 词复合长句三刀剥穿 + 五大听力场景三秒封卷！",
                "explanation": "恭喜迎来第二阶终极 BOSS 战！带走这两套肌肉记忆，正式进军第三阶阅读全题型与第四阶听力进阶：\n• **复合句三刀流**：① 切掉句首 `Although/While/If` 状语外皮 ➔ ② 括起 `which/that` 定语拖车与 `the notion that` 同位语 ➔ ③ 跳过句中 `-ed` 被动分词与句尾 `, -ing` 结果伴随，直取主句真谓语！\n• **听力封卷三查**：① 查改口后真词 ➔ ② 查不可数零复数（`infrastructure/equipment/luggage`）➔ ③ 查可数复数 `-s/-ies`（`subsidies/priorities/strategies`）！",
                "visualExample": {
                    "sentence": "While public subsidies funded by taxpayers face debate, transport strategies that upgrade rural infrastructure remain crucial.",
                    "highlights": [
                        {"text": "While public subsidies funded by taxpayers face debate,", "role": "modifier", "label": "第一刀: While 让步外皮(含 -ed 挂件)"},
                        {"text": "transport strategies", "role": "subject", "label": "★主句核心主语(-ies)"},
                        {"text": "that upgrade rural infrastructure", "role": "modifier", "label": "第二刀: that 定语拖车"},
                        {"text": "remain", "role": "verb", "label": "★主句系动词"},
                        {"text": "crucial", "role": "object", "label": "★主句核心重心(至关重要)"},
                    ],
                    "zhTranslation": "尽管（由纳税人资助的）公共补贴面临争论，（升级农村基础设施的）交通战略依然至关重要。"
                },
                "quickCheck": {
                    "question": "听力卷面印着 “Top national ______ are clean energy and rural railways.” 听到 priority（优先要务），封卷检查时应该写成什么？",
                    "options": [
                        "填入词项 priority",
                        "填入词项 prioritys",
                        "填入词项 priorities"
                    ],
                    "correctIndex": 2,
                    "why": "空后 be 动词是复数 are，锁定复数名词；priority 以辅音 r + y 结尾，变复数必须写成 priorities！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "infrastructure",
                "syllables": ["in", "fra", "struc", "ture"],
                "morphemeTip": "infra(底层支撑) + struct(建造) + ure ➔ 交通水电网等公共基础设施（常作不可数名词，零复数！）",
                "phonetic": "/ˈɪnfrəstrʌktʃə(r)/",
                "pos": "n.",
                "zh": "基础设施，公共建设"
            },
            {
                "word": "regulation",
                "syllables": ["reg", "u", "la", "tion"],
                "morphemeTip": "regul(规则尺度) + ation(名词) ➔ 政府与行业制定的监管法规、规章制度（常考复数 regulations）",
                "phonetic": "/ˌreɡjuˈleɪʃn/",
                "pos": "n.",
                "zh": "规章制度，法规，监管"
            },
            {
                "word": "subsidy",
                "syllables": ["sub", "si", "dy"],
                "morphemeTip": "sub(在底下托底扶持) + sid + y ➔ 政府发放的财政补贴、补助金（复数必变 subsidies！）",
                "phonetic": "/ˈsʌbsədi/",
                "pos": "n.",
                "zh": "政府补贴，津贴，补助金"
            },
            {
                "word": "priority",
                "syllables": ["pri", "or", "i", "ty"],
                "morphemeTip": "prior(更优先的) + ity(名词) ➔ 排在首位最优先要办的大事 ➔ 优先事项、当务之急（复数 priorities）",
                "phonetic": "/praɪˈɒrəti/",
                "pos": "n.",
                "zh": "优先事项，重点，优先权"
            },
            {
                "word": "financial",
                "syllables": ["fi", "nan", "cial"],
                "morphemeTip": "financ(财政金融 finance) + ial(形容词尾巴) ➔ 财政的、金融的、财务上的",
                "phonetic": "/faɪˈnænʃl/",
                "pos": "adj.",
                "zh": "财政的，金融的，财务的"
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "im(使进入) + ple(落实填满) + ment ➔ 把政策法规真正落地执行 ➔ 实施、贯彻（写作替换 carry out！）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，执行，贯彻（政策或计划）"
            },
            {
                "word": "strategy",
                "syllables": ["strat", "e", "gy"],
                "morphemeTip": "strat(统筹谋略) + e + gy ➔ 长远规划的战略、策略方案（复数必变 strategies！）",
                "phonetic": "/ˈstrætədʒi/",
                "pos": "n.",
                "zh": "策略，战略，规划方案"
            },
            {
                "word": "crucial",
                "syllables": ["cru", "cial"],
                "morphemeTip": "cruc(十字路口) + ial ➔ 决定成败的关键点 ➔ 至关重要的（替换 very important 的全科王牌词！）",
                "phonetic": "/ˈkruːʃl/",
                "pos": "adj.",
                "zh": "至关重要的，决定性的"
            }
        ],
        "microReading": {
            "title": "National Transit Renewal & Policy Audit（国家公共交通基建更新与补贴审计报告）",
            "segments": [
                {"text": "Regional authorities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "originally planned", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "luxury highway tunnels across coastal hills,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "but", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "actually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "public rail", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "infrastructure", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "infrastructure"},
                {"text": "became", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their top", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "priority", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "priority"},
                {"text": "instead.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generous", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "financial", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "financial"},
                {"text": "subsidies", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidy"},
                {"text": "allocated to clean trains", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strain", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual budgets,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ministers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recognize", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that modernized railways reduce freight delays significantly.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "it remains", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crucial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "crucial"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transport departments", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "a long-term", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strategy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "strategy"},
                {"text": "backed by strict safety", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "regulations", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "regulation"},
                {"text": "across every provincial corridor.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Commuters", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who previously drove private cars", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now prefer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "express rail passes,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "saving substantial fuel expenses during winter months.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rural stations connect remote mountain towns with regional employment hubs,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local small businesses", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reliable access", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to wider markets.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "区域当局原本规划在沿海山丘修建豪华高速公路隧道，但实际上公共铁路基础设施反而成了他们的头号优先事项。尽管拨给清洁列车的慷慨财政补贴给年度预算带来了压力，但部长们认识到现代化铁路能显著减少货运延误。因此，交通部门在每条省级走廊实施一项有严格安全法规支撑的长期战略，依然至关重要。以前开私家车的通勤族如今更青睐快轨通票，在冬季月份节省了可观的燃油开支。当乡村车站将偏远山区城镇与区域就业中心连接起来时，当地小微企业便获得了通往更广阔市场的可靠渠道。",
            "comprehensionCheck": {
                "question": "识破首句的 originally... but actually... instead 转折排雷结构！区域当局最终确定的头号优先事项（top priority）是什么？",
                "options": [
                    "按最初规划动工修建连接偏远山区城镇的豪华高速公路隧道工程",
                    "放弃原定公路隧道方案，改为优先升级建设公共铁路基础设施",
                    "大幅削减清洁列车财政补贴并放宽现行公共交通的安全监管法规"
                ],
                "correctIndex": 1,
                "explanation": "originally planned luxury highway tunnels 是典型的前置废弃计划干扰项，but actually... instead 明确锁定最终优先事项为 public rail infrastructure！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【口误自我修正与四音节次重音】注意捕捉改口信号词之后的更正专有名词（区分齿间摩擦音 /θ/ 与塞音 /t/），以及句尾四音节不可数名词的首音节主重音。",
                "speakText": "Submit the Tuesday—sorry, I meant Thursday report on rural infrastructure.",
                "template": "Submit the Tuesday—sorry, I meant [0] report on rural [1].",
                "expectedWords": ["Thursday", "infrastructure"]
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【转折重音突显与复数尾音】注意转折副词后说话人自然加重语调的实义词组：形容词词尾 /-ʃl/ 与紧随其后的三音节名词复数尾音 /-iz/。",
                "speakText": "Firms used to seek loans, but actually they receive financial subsidies now.",
                "template": "Firms used to seek loans, but actually they receive [0] [1] now.",
                "expectedWords": ["financial", "subsidies"]
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【复数谓语语法反推】空前有最高级定语 top funding，空后系动词为复数 are，主语必填可数名词复数形式（辅音字母加 -y 结尾需变 -ies）。",
                "contextBefore": "Our top funding",
                "contextAfter": "are rural railways and clean clinics rather than city stadiums.",
                "answers": ["priorities"],
                "speakText": "We originally considered building city stadiums, but actually our top funding priorities are rural railways and clean clinics rather than city stadiums."
            },
            {
                "kind": "svo_spotter",
                "prompt": "【第二阶 BOSS 长难句快拆】这句 16 词复合句同时包含 While 让步从句、-ed 被动分词与 that 定语从句！请点击揪出【主句核心主语名词】与【主句核心谓语动词】（共 2 个词）：",
                "tokens": [
                    "While", "subsidies", "approved", "last", "year", "helped", "farmers,",
                    "new", "strategies", "that", "upgrade", "rural", "infrastructure", "deliver", "lasting", "benefits."
                ],
                "targetIndices": [8, 13],
                "explanation": "逗号前 While...farmers 是让步从句（内含 approved last year 被动分词）；主句中 that upgrade rural infrastructure 是修饰 strategies 的定语拖车；主句脊椎骨即 strategies + deliver！"
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "虽然财政补贴给年度预算带来压力，但升级铁路基础设施依然是一项国家优先事项。",
                "grammarHint": "【第二阶通关造句】Although 让步从句（严禁加 but！）+ 动名词短语主语 upgrading rail infrastructure（配单数系动词 remains）+ 表语 a national priority。",
                "chunks": [
                    "although",
                    "financial subsidies",
                    "strain annual budgets,",
                    "upgrading rail infrastructure",
                    "remains",
                    "a national priority"
                ],
                "distractorChunks": ["but upgrading rail infrastructure", "remain"],
                "fullSentence": "Although financial subsidies strain annual budgets, upgrading rail infrastructure remains a national priority."
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {
                        "stem": "top priority",
                        "paraphrase": "the most important issue",
                        "zh": "头号优先事项 ⇄ 最重要核心的议题",
                        "ruleType": "听说读写高频共考"
                    },
                    {
                        "stem": "implement regulations",
                        "paraphrase": "enforce official rules",
                        "zh": "实施监管法规 ⇄ 执行官方规章",
                        "ruleType": "高频词伙替换"
                    },
                    {
                        "stem": "originally planned",
                        "paraphrase": "intended at first",
                        "zh": "原本计划的 ⇄ 起初打算的（听力干扰信号）",
                        "ruleType": "听力时态陷阱转换"
                    },
                    {
                        "stem": "crucial",
                        "paraphrase": "of vital importance",
                        "zh": "至关重要的 ⇄ 具有生死攸关的重要性",
                        "ruleType": "词性转换改写"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思听力 转折干扰项 sorry I meant actually used to", "剑桥雅思阅读 25词复合长句三刀拆解法"]
    },
]
