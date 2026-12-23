# -*- coding: utf-8 -*-
"""Stage 3 (L3.1 - L3.12, orders 21 - 32) & Stage 4 (L4.1 - L4.8, orders 33 - 40)
interactive lessons for IELTS Pilot V6 (20 complete lessons).

Stage 3: ALL 8 IELTS Reading Question Types + 538 Synonym Reflex + Parallel Reading.
Stage 4: Listening Part 2 Maps, Flowcharts/Tables, 179 Paraphrase Reflex, Single MCQ,
         Multi-MCQ & Matching, Part 3 Discussion Attitude, Part 4 Signposts & Connected-Speech Boss Exam.
"""

from __future__ import annotations

LESSONS_STAGE_3_4_V6: list[dict] = [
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
        "slides": [
            {
                "slideId": "L3.1_s1",
                "badge": "核心方法 1/3",
                "headline": "变形一 & 二：近义学术词替换 + 同根词性转换",
                "explanation": (
                    "零基础做阅读最大的误区，就是拿着题干里的词去原文找『一模一样的拼写』。剑桥考官的出题铁律是："
                    "题干用常见表达（如 worsen / speed up / a sharp drop），原文必定换成高阶学术词或改变词性"
                    "（如 deteriorated / accelerated / declined sharply）。只要语义内核等价，就是标准答案句！"
                ),
                "visualExample": {
                    "sentence": "Wetland water quality deteriorated rapidly after chemical fertilisers entered nearby streams.",
                    "highlights": [
                        {
                            "text": "Wetland water quality",
                            "role": "subject",
                            "label": "主语（对应题干 marsh water condition）",
                        },
                        {
                            "text": "deteriorated rapidly",
                            "role": "verb",
                            "label": "近义+词性转换（对应 experienced a rapid decline）",
                        },
                        {
                            "text": "after chemical fertilisers entered nearby streams",
                            "role": "modifier",
                            "label": "时间背景状语",
                        },
                    ],
                    "zhTranslation": "在化肥流入附近溪流后，湿地水质迅速恶化。",
                },
                "quickCheck": {
                    "question": "若题干写『experienced a rapid decline in water quality』，上面原文哪处构成了同义替换？",
                    "options": [
                        "entered nearby streams（流入了附近溪流）",
                        "deteriorated rapidly（迅速恶化 = 质量急剧下降）",
                        "chemical fertilisers（化学肥料）",
                    ],
                    "correctIndex": 1,
                    "why": "动词 deteriorated（恶化）近义替换名词 decline（下降），副词 rapidly 同根词性转换对应形容词 rapid——这是剑桥 538 考点词最高频的『近义 + 词性转换』组合拳！",
                },
            },
            {
                "slideId": "L3.1_s2",
                "badge": "核心方法 2/3",
                "headline": "变形三：上下义归纳（具体名单 ➔ 分类大帽子）",
                "explanation": (
                    "原文极爱列举具体物种、交通工具或器物名单（下义词，如 cattle, sheep, and goats 或 trams and ferries），"
                    "而题干绝不照抄名单，而是直接扣上一顶『分类大帽子』（上义词，如 domestic livestock 家畜 或 public transit 公共交通）。"
                    "看到具体实例变所属大类，属于 100% 合法的同义归纳，千万别误判为 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "Indigenous bees, hoverflies, and night moths vanished across pesticide-heavy orchards.",
                    "highlights": [
                        {
                            "text": "Indigenous bees, hoverflies, and night moths",
                            "role": "subject",
                            "label": "具体下义名单（题干常归纳为 native pollinating insects）",
                        },
                        {
                            "text": "vanished",
                            "role": "verb",
                            "label": "近义动词替换（对应 disappeared completely）",
                        },
                        {
                            "text": "across pesticide-heavy orchards",
                            "role": "modifier",
                            "label": "地点范围挂件",
                        },
                    ],
                    "zhTranslation": "本土蜜蜂、食蚜蝇和夜蛾在大量喷洒农药的果园里绝迹了。",
                },
                "quickCheck": {
                    "question": "原文只提到了『cattle, sheep, and goats』，题干写成哪个词属于完全等价的『上义归纳』？",
                    "options": [
                        "marine mammals（海洋哺乳动物）",
                        "wild carnivores（野生食肉猛兽）",
                        "domestic livestock（饲养家畜/牲畜）",
                    ],
                    "correctIndex": 2,
                    "why": "牛、绵羊、山羊统称为家畜（livestock）。把原文具体名单归纳为所属大类，是剑桥阅读 TRUE 与 Summary 摘要填空的招牌动作。",
                },
            },
            {
                "slideId": "L3.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "变形四：反义词 + 否定词（正话反说，极性不变）",
                "explanation": (
                    "很多同学一在原文看到 not / hardly / far from 就条件反射选 FALSE，结果正中圈套！"
                    "考官最爱『否定词 + 反义词』正话反说：did not fluctuate（没有波动）= remained stable（保持稳定）；"
                    "far from negligible（绝非微不足道）= considerable / substantial（相当显著）。负负得正，极性完全一致！"
                ),
                "visualExample": {
                    "sentence": "Coastal mangrove coverage did not fluctuate despite fierce seasonal typhoons.",
                    "highlights": [
                        {
                            "text": "Coastal mangrove coverage",
                            "role": "subject",
                            "label": "核心主语（沿海红树林覆盖面积）",
                        },
                        {
                            "text": "did not fluctuate",
                            "role": "signal",
                            "label": "反义否定替换（负负得正 = remained stable 保持稳定）",
                        },
                        {
                            "text": "despite fierce seasonal typhoons",
                            "role": "modifier",
                            "label": "让步状语挂件",
                        },
                    ],
                    "zhTranslation": "尽管遭遇了猛烈的季节性台风，沿海红树林覆盖面积并未出现波动。",
                },
                "quickCheck": {
                    "question": "原文写某项生态损失『was far from negligible（远非微不足道）』，若题干写『had a minimal impact（影响极小）』，应判什么？",
                    "options": [
                        "FALSE（原文负负得正表示『损失极大』，与题干『影响极小』正面冲突）",
                        "TRUE（negligible 和 minimal 都是微小的意思）",
                        "NOT GIVEN（原文没有给出具体百分比）",
                    ],
                    "correctIndex": 0,
                    "why": "只盯 negligible=minimal 就会掉坑！加上否定词 far from（远非）后，原文意思是『绝不可忽视/影响巨大』，与题干 minimal impact 正面相反，必选 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "deteriorate",
                "syllables": ["de", "te", "ri", "o", "rate"],
                "morphemeTip": "de(向下/变坏) + terior(更差) + ate(动词) ➔ 情况一路恶化（阅读 538 常替换 worsen / decline）",
                "phonetic": "/dɪˈtɪəriəreɪt/",
                "pos": "v.",
                "zh": "恶化，变坏",
            },
            {
                "word": "fluctuate",
                "syllables": ["fluc", "tu", "ate"],
                "morphemeTip": "fluct(波浪流动) + uate(动词) ➔ 像波浪一样上下起伏（did not fluctuate ⇄ remain stable）",
                "phonetic": "/ˈflʌktʃueɪt/",
                "pos": "v.",
                "zh": "波动，起伏不定",
            },
            {
                "word": "negligible",
                "syllables": ["neg", "li", "gi", "ble"],
                "morphemeTip": "neglect(忽视)同源 + ible(可……的) ➔ 小到可忽略不计的（常考 far from negligible = 不可忽视）",
                "phonetic": "/ˈneɡlɪdʒəbl/",
                "pos": "adj.",
                "zh": "微不足道的，可忽略不计的",
            },
            {
                "word": "abundant",
                "syllables": ["a", "bun", "dant"],
                "morphemeTip": "ab(加强) + und(浪涌) + ant ➔ 多得像浪花涌出来（常替换 plentiful / ample）",
                "phonetic": "/əˈbʌndənt/",
                "pos": "adj.",
                "zh": "丰富的，充裕的",
            },
            {
                "word": "livestock",
                "syllables": ["live", "stock"],
                "morphemeTip": "live(活的) + stock(农场存货) ➔ 农场饲养的牛羊等家畜（cattle / sheep 的经典上义词）",
                "phonetic": "/ˈlaɪvstɒk/",
                "pos": "n.",
                "zh": "家畜，牲畜",
            },
            {
                "word": "vanish",
                "syllables": ["van", "ish"],
                "morphemeTip": "van(空无，同 vacant) + ish(动词) ➔ 彻底消失绝迹（常替换 disappear / die out）",
                "phonetic": "/ˈvænɪʃ/",
                "pos": "v.",
                "zh": "突然消失，绝迹",
            },
            {
                "word": "accelerate",
                "syllables": ["ac", "cel", "er", "ate"],
                "morphemeTip": "ac(加强) + celer(速度) + ate ➔ 使速度加快（常替换 speed up / hasten）",
                "phonetic": "/əkˈseləreɪt/",
                "pos": "v.",
                "zh": "加速，促进",
            },
            {
                "word": "indigenous",
                "syllables": ["in", "dig", "e", "nous"],
                "morphemeTip": "indi(内部) + gen(出生) + ous ➔ 当地土生土长的（常替换 native / local）",
                "phonetic": "/ɪnˈdɪdʒɪnəs/",
                "pos": "adj.",
                "zh": "本土的，土生土长的",
            },
        ],
        "microReading": {
            "title": "高山草甸生态变迁（Alpine Meadow Ecology）",
            "segments": [
                {"text": "For centuries,", "grammarRole": "modifier"},
                {"text": "indigenous wildflowers", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "indigenous"},
                {"text": "remained", "grammarRole": "verb"},
                {"text": "abundant", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "abundant"},
                {"text": "across alpine valleys where herds grazed only in late summer.", "grammarRole": "modifier"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "when intensive livestock farming expanded,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "livestock"},
                {"text": "pasture quality", "grammarRole": "subject"},
                {"text": "began to deteriorate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deteriorate"},
                {"text": "rapidly.", "grammarRole": "modifier"},
                {"text": "Heavy hooves", "grammarRole": "subject"},
                {"text": "helped accelerate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "accelerate"},
                {"text": "soil loss", "grammarRole": "object"},
                {"text": "along steep slopes.", "grammarRole": "modifier"},
                {"text": "Today,", "grammarRole": "modifier"},
                {"text": "botanists", "grammarRole": "subject"},
                {"text": "warn", "grammarRole": "verb"},
                {"text": "that pollinator declines are far from negligible,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "negligible"},
                {"text": "because", "grammarRole": "connector"},
                {"text": "rare mountain butterflies", "grammarRole": "subject"},
                {"text": "could vanish", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "vanish"},
                {"text": "within a decade.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "几个世纪以来，在畜群仅于夏末放牧的高山河谷中，本土野花一直十分繁茂。然而，当集约化畜牧养殖扩大后，"
                "草场质量开始迅速恶化。沉重的蹄子加速了陡坡上的水土流失。如今植物学家警告称，传粉昆虫的减少绝非微不足道，"
                "因为珍稀高山蝴蝶可能在十年内绝迹。"
            ),
            "comprehensionCheck": {
                "question": "根据短文同义替换逻辑，下列哪一项陈述与原文意思完全一致？",
                "options": [
                    "Native alpine plants used to be plentiful before intensive grazing spread.",
                    "Pollinator population changes have been too minor to worry scientists.",
                    "Mountain butterfly numbers have remained stable over the past decade.",
                ],
                "correctIndex": 0,
                "explanation": (
                    "A 项完美演绎三大同义替换：Native alpine plants 替换 indigenous wildflowers，plentiful 替换 abundant，"
                    "intensive grazing 替换 intensive livestock farming！B 项把 far from negligible 看反了；C 项与 could vanish 矛盾。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 核心英英同义改写四连配（四大变形总览）",
                "pairs": [
                    {
                        "stem": "indigenous species",
                        "paraphrase": "native wildlife",
                        "zh": "本土物种 / 当地野生生物",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "deteriorated rapidly",
                        "paraphrase": "experienced a sharp decline",
                        "zh": "迅速恶化 / 经历了急剧下滑",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "cattle, sheep, and goats",
                        "paraphrase": "domestic livestock",
                        "zh": "牛、绵羊与山羊 ➔ 饲养家畜",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "did not fluctuate",
                        "paraphrase": "remained stable",
                        "zh": "未出现波动 ➔ 保持稳定",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 高频生态与程度同义快反（进阶组）",
                "pairs": [
                    {
                        "stem": "abundant resources",
                        "paraphrase": "plentiful supplies",
                        "zh": "充裕的资源 / 丰富的供应",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "accelerate soil loss",
                        "paraphrase": "rapid acceleration of erosion",
                        "zh": "加速水土流失（动宾 ⇄ 名词短语）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "bees, moths, and hoverflies",
                        "paraphrase": "pollinating insects",
                        "zh": "蜂、蛾与食蚜蝇 ➔ 传粉昆虫",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "far from negligible",
                        "paraphrase": "substantial and significant",
                        "zh": "绝非微不足道 ➔ 相当可观且显著",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "While seasonal rainfall in the basin did not fluctuate between 1990 and 2020, "
                    "groundwater reserves deteriorated sharply due to unregulated agricultural pumping."
                ),
                "evidencePhrase": "seasonal rainfall in the basin did not fluctuate between 1990 and 2020",
                "statement": "The amount of seasonal rain falling in the basin remained stable over the thirty-year period.",
                "answer": "TRUE",
                "step1Hint": "先定位前半句提及『seasonal rainfall 与 1990–2020』的从句，注意『did not fluctuate』正话反说等于什么？",
                "explanation": (
                    "标准『反义双重否定 + 时间跨度归纳』同义替换！原文 did not fluctuate（没有波动）= 题干 remained stable（保持稳定）；"
                    "between 1990 and 2020 = over the thirty-year period，意思 100% 吻合，选 TRUE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Once invasive cane toads colonised the northern wetlands, native frogs, lizards, and small marsupials "
                    "suffered far from negligible mortality rates."
                ),
                "evidencePhrase": "suffered far from negligible mortality rates",
                "statement": "Invasive cane toads caused only minimal deaths among indigenous wetland wildlife.",
                "answer": "FALSE",
                "step1Hint": "先看原文结尾『far from negligible mortality rates』，检查它是『死亡率极低』还是『死亡率绝不可忽视』？",
                "explanation": (
                    "原文 native frogs, lizards, and small marsupials 上义归纳为 indigenous wetland wildlife，但关键考点写的是 "
                    "far from negligible（绝非微不足道的，即死亡率很高），与题干 only minimal deaths（仅造成极少死亡）正面相反，选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管季节性降雨并未波动，集约化畜牧养殖仍加速了陡坡上的草场恶化。",
                "grammarHint": "Although 让步从句前置 + 反义否定 did not fluctuate + 主句谓语 accelerated。",
                "chunks": [
                    "Although seasonal rainfall",
                    "did not fluctuate,",
                    "intensive livestock farming",
                    "accelerated pasture deterioration",
                    "along steep slopes.",
                ],
                "distractorChunks": [
                    "remained negligible",
                    "because indigenous insects",
                ],
                "fullSentence": "Although seasonal rainfall did not fluctuate, intensive livestock farming accelerated pasture deterioration along steep slopes.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 538 同义替换 四大套路", "IELTS reading paraphrase hypernym"],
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
        "slides": [
            {
                "slideId": "L3.2_s1",
                "badge": "核心方法 1/3",
                "headline": "三级定位锚点：专挑考官『改不掉』的硬骨头划！",
                "explanation": (
                    "为什么你拿着题干去扫读，扫了两遍还找不到在哪一段？因为你划错了定位词！"
                    "【一级铁锚】年代数字（1858 / 35%）、大写专名（Brunel / Lloyds）——视觉跳出，极少改写；"
                    "【二级铜锚】具体器物或带连字符专业名词（gutta-percha / telegraph apparatus）——难以换词；"
                    "【三级废锚】全文主题词与普通动词（history / develop / trade）——满篇都是，拿它定位必迷路！"
                ),
                "visualExample": {
                    "sentence": "In 1858, financier Cyrus Field funded the first transatlantic telegraph apparatus.",
                    "highlights": [
                        {
                            "text": "1858",
                            "role": "signal",
                            "label": "一级铁锚（四位年份数字，扫读 1 秒锁定）",
                        },
                        {
                            "text": "Cyrus Field",
                            "role": "subject",
                            "label": "一级铁锚（大写人名专名，原文绝不改写）",
                        },
                        {
                            "text": "funded",
                            "role": "verb",
                            "label": "考点动词（极易被替换为 financed / backed）",
                        },
                        {
                            "text": "telegraph apparatus",
                            "role": "object",
                            "label": "二级铜锚（具体技术装置名词）",
                        },
                    ],
                    "zhTranslation": "1858 年，金融家赛勒斯·菲尔德资助了第一套跨大西洋电报装置。",
                },
                "quickCheck": {
                    "question": "题干：『Maritime trade expanded rapidly after the Suez Canal opened in 1869.』哪组词是最优的一级铁锚？",
                    "options": [
                        "expanded rapidly（迅速扩张）",
                        "Maritime trade（海事贸易——全文主题词）",
                        "Suez Canal 与 1869（大写专名 + 四位年份数字）",
                    ],
                    "correctIndex": 2,
                    "why": "全文都在讲 Maritime trade，拿它找等于大海捞针；expanded rapidly 随时会被改写；唯有大写专名 Suez Canal 和数字 1869 像钢钉一样钉在原文段落里！",
                },
            },
            {
                "slideId": "L3.2_s2",
                "badge": "核心方法 2/3",
                "headline": "顺序 vs 乱序题型总表：决定考场生死的做题优先级！",
                "explanation": (
                    "剑桥全 8 大阅读题型严格分为两大阵营，做错先后顺序会浪费 10 分钟以上："
                    "【四大顺序题型（优先做，可用三明治夹逼定位）】① 填空题（局部绝大多数顺序）② T/F/NG 判断题 ③ 单选题 ④ 句首配句尾题；"
                    "【四大乱序题型（捆绑平行做或最后收尾）】⑤ List of Headings（按段顺推）⑥ 人名观点配对（全篇圈人名）⑦ 多选题（局部集中）⑧ Which paragraph contains...（全篇乱序恶魔，必须最后做！）。"
                ),
                "visualExample": {
                    "sentence": "Subsequent maritime trials between Bristol and Cork proved that copper cables outperformed iron wires.",
                    "highlights": [
                        {
                            "text": "Subsequent maritime trials",
                            "role": "subject",
                            "label": "主语",
                        },
                        {
                            "text": "Bristol and Cork",
                            "role": "signal",
                            "label": "第 3 题铁锚（锁定下界后，倒推上方夹层即可抓出无铁锚的第 2 题）",
                        },
                        {
                            "text": "proved",
                            "role": "verb",
                            "label": "核心谓语",
                        },
                        {
                            "text": "that copper cables outperformed iron wires",
                            "role": "object",
                            "label": "宾语从句考点",
                        },
                    ],
                    "zhTranslation": "随后在布里斯托尔与科克之间进行的航海试验表明，铜缆性能优于铁线。",
                },
                "quickCheck": {
                    "question": "某篇文章同时配了『Q14-18 段落细节配对（Which paragraph contains...）』和『Q19-23 T/F/NG 判断题』，最高效的策略是？",
                    "options": [
                        "先死磕全乱序的 Q14-18，把全文翻来覆去读五遍",
                        "优先做严格按顺序且带铁锚的 Q19-23 判断题，摸清每段内容后顺手秒杀乱序的 Q14-18",
                        "不看题目直接从头逐字翻译全文",
                    ],
                    "correctIndex": 1,
                    "why": "Which paragraph contains 是全篇乱序题，裸做极慢；先做有铁锚且严格顺序的判断题/填空题，等于免费把各段家底摸清了一遍，回手做段落配对快如闪电！",
                },
            },
            {
                "slideId": "L3.2_s3",
                "badge": "考场避坑 3/3",
                "headline": "分清『定位词找门牌』与『考点词定生死』",
                "explanation": (
                    "找到锚点词所在的那句话，只代表你『敲对了门牌号』，绝不代表这题就选 TRUE 或选该选项！"
                    "句中的专名与具体名词负责定位，而动词极性、形容词状态、比较级与时间先后才是决定答案的【考点词】。"
                    "必须养成两步肌肉记忆：① 铁锚 3 秒锁句 ➔ ② 逐一核对谓语状态是否被偷偷篡改！"
                ),
                "visualExample": {
                    "sentence": "Optical semaphore towers became obsolete shortly after electric telegraphs gained patent protection.",
                    "highlights": [
                        {
                            "text": "Optical semaphore towers",
                            "role": "subject",
                            "label": "二级定位铜锚（光学信号塔）",
                        },
                        {
                            "text": "became obsolete",
                            "role": "verb",
                            "label": "核心考点（变得过时被淘汰——严防题干偷换成 remained popular）",
                        },
                        {
                            "text": "shortly after electric telegraphs gained patent protection",
                            "role": "modifier",
                            "label": "时间先后考点（在电报获得专利保护后不久）",
                        },
                    ],
                    "zhTranslation": "在电报获得专利保护后不久，光学信号塔就被时代淘汰了。",
                },
                "quickCheck": {
                    "question": "上句中若题干写『Optical semaphore towers remained widely used long after electric telegraphs gained patents』，错在哪？",
                    "options": [
                        "定位词错了，原文没提光学信号塔和电报专利",
                        "门牌号全对，但考点词 became obsolete（被淘汰）与 remained widely used（仍广泛使用）正面相反",
                        "原文没提具体年份，所以只能选 NOT GIVEN",
                    ],
                    "correctIndex": 1,
                    "why": "定位词 Optical semaphore towers 与 patent 全都对上了，但核心谓语状态『淘汰』与『仍广泛使用』彻底相反，标准 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "chronological",
                "syllables": ["chron", "o", "log", "i", "cal"],
                "morphemeTip": "chron(时间) + o + log(记录) + ical ➔ 按时间先后顺序排列的",
                "phonetic": "/ˌkrɒnəˈlɒdʒɪkl/",
                "pos": "adj.",
                "zh": "按时间先后顺序的",
            },
            {
                "word": "patent",
                "syllables": ["pat", "ent"],
                "morphemeTip": "pat(公开特许状) + ent ➔ 发明专利权（工业科技史高频二级铜锚词）",
                "phonetic": "/ˈpætnt/",
                "pos": "n.",
                "zh": "专利，专利权",
            },
            {
                "word": "maritime",
                "syllables": ["mar", "i", "time"],
                "morphemeTip": "mari(海洋，同 marine) + time ➔ 海事的、航海贸易的（常替换 naval / sea-going）",
                "phonetic": "/ˈmærɪtaɪm/",
                "pos": "adj.",
                "zh": "海事的，航海的",
            },
            {
                "word": "obsolete",
                "syllables": ["ob", "so", "lete"],
                "morphemeTip": "ob(不再) + solete(习惯使用) ➔ 不再被使用、被淘汰的（常替换 outdated / outmoded）",
                "phonetic": "/ˈɒbsəliːt/",
                "pos": "adj.",
                "zh": "淘汰的，过时的",
            },
            {
                "word": "apparatus",
                "syllables": ["ap", "pa", "ra", "tus"],
                "morphemeTip": "ap(去) + par(准备) + atus(器械) ➔ 整套仪器装置（常替换 equipment / device）",
                "phonetic": "/ˌæpəˈreɪtəs/",
                "pos": "n.",
                "zh": "仪器，装置，器械",
            },
            {
                "word": "pioneer",
                "syllables": ["pi", "o", "neer"],
                "morphemeTip": "开路先锋 + eer ➔ 率先开创某项技术（作动词常替换 initiate / introduce）",
                "phonetic": "/ˌpaɪəˈnɪə(r)/",
                "pos": "v.",
                "zh": "开创，倡导；n. 先驱",
            },
            {
                "word": "merchandise",
                "syllables": ["mer", "chan", "dise"],
                "morphemeTip": "merchant(商人) + dise ➔ 商人运输买卖的货物商品（不可数，常替换 commercial goods）",
                "phonetic": "/ˈmɜːtʃəndaɪs/",
                "pos": "n.",
                "zh": "商品，货物",
            },
        ],
        "microReading": {
            "title": "海底电报与远洋贸易革命（Submarine Telegraphy and Trade）",
            "segments": [
                {"text": "Before 1850,", "grammarRole": "modifier"},
                {"text": "maritime merchants", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "maritime"},
                {"text": "waited", "grammarRole": "verb"},
                {"text": "months", "grammarRole": "object"},
                {"text": "for price updates carried by wooden mail ships.", "grammarRole": "modifier"},
                {"text": "In 1851,", "grammarRole": "modifier"},
                {"text": "British engineers", "grammarRole": "subject"},
                {"text": "helped pioneer", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "pioneer"},
                {"text": "an insulated undersea apparatus", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "apparatus"},
                {"text": "across the English Channel.", "grammarRole": "modifier"},
                {"text": "Once inventors secured", "grammarRole": "modifier"},
                {"text": "crucial patent rights", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "patent"},
                {"text": "for gutta-percha rubber,", "grammarRole": "modifier"},
                {"text": "instant cable dispatches", "grammarRole": "subject"},
                {"text": "transformed", "grammarRole": "verb"},
                {"text": "how ports traded perishable merchandise.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "merchandise"},
                {"text": "As chronological shipping ledgers from Lloyds confirm,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "chronological"},
                {"text": "visual coastal beacons", "grammarRole": "subject"},
                {"text": "rapidly became", "grammarRole": "verb"},
                {"text": "obsolete.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obsolete"},
            ],
            "fullZhTranslation": (
                "1850 年以前，海事商人们要苦等数月才能收到木制邮船捎来的价格动态。1851 年，英国工程师率先在英吉利海峡铺设了"
                "一套绝缘海底电报装置。一旦发明家拿到了古塔胶的关键专利权，即时电缆电报便彻底改变了港口交易易腐货物的方式。"
                "正如劳合社按时间顺序记载的航运账本所证实的那样，沿海视觉灯塔信号很快就淘汰了。"
            ),
            "comprehensionCheck": {
                "question": "假如题干问『gutta-percha rubber（古塔胶）』的作用，你在扫读时应该用什么策略最快锁死答案句？",
                "options": [
                    "从第一句第一个词逐字精读翻译，直到读完全文",
                    "先盯紧 1851 与 English Channel 确定前半段，再紧接着锁定带连字符的专有材料怪词 gutta-percha",
                    "直接搜索常见动词 changed 或 improved",
                ],
                "correctIndex": 1,
                "explanation": (
                    "1851 与大写 English Channel 是一级铁锚，带连字符的具体材料词 gutta-percha 是极佳的二级铜锚，"
                    "两者结合不到 3 秒即可精准锁死第三句！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【一级铁锚点选】请点击选出下面题干里最不容易被改写的 2 个『一级铁锚词』（1 个年份数字 + 1 个大写人名）：",
                "tokens": [
                    "In",
                    "1866,",
                    "engineer",
                    "Brunel",
                    "dramatically",
                    "improved",
                    "transatlantic",
                    "cargo",
                    "efficiency.",
                ],
                "targetIndices": [1, 3],
                "explanation": (
                    "精准锁钉！『1866,』是四位年份数字，『Brunel』是大写人名专名，这两颗铁钉在原文中几乎绝不改写；"
                    "而 dramatically improved / cargo efficiency 则是极易发生同义替换的考点部分。"
                ),
            },
            {
                "kind": "svo_spotter",
                "prompt": "【二级铜锚点选】当题干没有数字和大写时，请选出下面题干中最具辨识度、最难被换掉的 2 个『具体技术器物名词』：",
                "tokens": [
                    "Early",
                    "inventors",
                    "tested",
                    "whether",
                    "copper",
                    "telegraphs",
                    "could",
                    "accelerate",
                    "global",
                    "communication.",
                ],
                "targetIndices": [4, 5],
                "explanation": (
                    "干得漂亮！early inventors / accelerate / global communication 全是宽泛高频词；"
                    "唯有具体金属与器物组合『copper telegraphs（铜制电报机）』是能在段落中一眼抓出来的二级铜锚！"
                ),
            },
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 定位后考点词改写四连配（科技航运篇）",
                "pairs": [
                    {
                        "stem": "became obsolete",
                        "paraphrase": "fell out of use",
                        "zh": "变得过时被淘汰 / 不再被使用",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "helped pioneer",
                        "paraphrase": "the pioneering introduction of",
                        "zh": "率先开创（动词 ⇄ 形容词+名词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "tea, grain, and fresh fruit",
                        "paraphrase": "perishable merchandise",
                        "zh": "茶叶、谷物与鲜果 ➔ 易腐商品货物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "without chronological order",
                        "paraphrase": "arranged randomly across time",
                        "zh": "毫无时间先后顺序 ➔ 跨时期随机排列",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "In 1851, British engineers helped pioneer an insulated undersea apparatus across the English Channel, "
                    "and visual coastal beacons rapidly became obsolete soon afterwards."
                ),
                "evidencePhrase": "visual coastal beacons rapidly became obsolete soon afterwards",
                "statement": "Coastal signal beacons continued to replace undersea cables well after 1851.",
                "answer": "FALSE",
                "step1Hint": "先靠一级铁锚『1851』锁定这句，再看后半句『coastal beacons』到底是取代了电缆，还是自己被淘汰了？",
                "explanation": (
                    "靠 1851 与 coastal beacons 3 秒敲对门牌号后，核对考点词：原文说沿海视觉信号塔『rapidly became obsolete（迅速被淘汰）』，"
                    "题干却说它『继续取代海底电缆』，事实完全颠倒，必选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "一旦发明家获得了古塔胶的专利权，沿海视觉信号塔很快就被时代淘汰了。",
                "grammarHint": "Once 时间条件状语从句前置 + 主句系表结构 rapidly became obsolete。",
                "chunks": [
                    "Once inventors secured",
                    "patent rights",
                    "for gutta-percha rubber,",
                    "visual coastal beacons",
                    "rapidly became obsolete.",
                ],
                "distractorChunks": [
                    "remained chronological",
                    "pioneering maritime ships",
                ],
                "fullSentence": "Once inventors secured patent rights for gutta-percha rubber, visual coastal beacons rapidly became obsolete.",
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
        "slides": [
            {
                "slideId": "L3.3_s1",
                "badge": "核心方法 1/3",
                "headline": "下笔前黄金 5 秒：靠空前空后『语法卡槽』锁死答案长相！",
                "explanation": (
                    "无词库填空题（Summary / Note / Sentence Completion）是雅思阅读最稳的提分粮仓！"
                    "回原文扫读前，必须先给空格贴上【语法身份证】："
                    "① 空前有 `a / an / each` ➔ 必填【可数名词单数】（若 `an ____` 则首字母必发元音！）；"
                    "② 空前有形容词但无 `a/an`（如 `ancient ____ were found`）➔ 必填【复数名词 -s】或【不可数名词】；"
                    "③ 空前有 `to`（不定式）或情态动词 `could` ➔ 必填【动词原形】；空前有 `more / extremely` + 空后名词已有 ➔ 必填【形容词】！"
                ),
                "visualExample": {
                    "sentence": "Dry cave air helped preserve fragile papyrus fragments and vivid mineral pigments for millennia.",
                    "highlights": [
                        {
                            "text": "Dry cave air",
                            "role": "subject",
                            "label": "主语（对应摘要中的 arid underground conditions）",
                        },
                        {
                            "text": "helped preserve",
                            "role": "verb",
                            "label": "核心谓语（对应摘要 protected / kept safe）",
                        },
                        {
                            "text": "fragile papyrus fragments",
                            "role": "object",
                            "label": "宾语 1（易碎的莎草纸残片）",
                        },
                        {
                            "text": "vivid mineral pigments",
                            "role": "object",
                            "label": "宾语 2（鲜艳的矿物颜料——复数名词槽位！）",
                        },
                    ],
                    "zhTranslation": "干燥的洞穴空气帮助将易碎的莎草纸残片与鲜艳的矿物颜料保存了数千年。",
                },
                "quickCheck": {
                    "question": "摘要题干：『Arid cave conditions protected ancient scroll fragments as well as bright mineral ____.』（限填一词），对照上句该填？",
                    "options": [
                        "pigment（漏掉了原文的复数 -s，语法与原文双重失分！）",
                        "pigments（as well as 并列连词对齐 and，bright mineral 对应 vivid mineral，原词直抄复数 pigments！）",
                        "mineral pigments（超出 ONE WORD ONLY 一词上限，直接 0 分！）",
                    ],
                    "correctIndex": 1,
                    "why": "空前 bright mineral 已经把原文的 vivid mineral 换好了，你只需要把核心宾语原词 pigments 连同它的复数尾巴一字不改抄上去！",
                },
            },
            {
                "slideId": "L3.3_s2",
                "badge": "核心方法 2/3",
                "headline": "摘要浓缩定位术：紧盯『并列 / 因果 / 转折』逻辑连接词！",
                "explanation": (
                    "为什么有时候空前那个词在原文找不到？因为 Summary 会把原文 3 句话浓缩成 1 句话！"
                    "破局秘诀是抓摘要空格前后的【逻辑胶水词】："
                    "① 摘要写 `owing to / because of ____` ➔ 去原文定位句附近找表示原因的 `as a result of / triggered by / since`；"
                    "② 摘要写 `despite / although ____` ➔ 去原文找 `even though / regardless of`；"
                    "顺藤摸瓜找到对应分句，缺哪个核心实词就抓哪个！"
                ),
                "visualExample": {
                    "sentence": "Scrolls buried near coastal marshes rotted quickly because damp salt corroded the parchment.",
                    "highlights": [
                        {
                            "text": "Scrolls buried near coastal marshes",
                            "role": "subject",
                            "label": "定位主语（埋在沿海沼泽附近的卷轴）",
                        },
                        {
                            "text": "rotted quickly",
                            "role": "verb",
                            "label": "结果谓语（对应摘要 decayed rapidly）",
                        },
                        {
                            "text": "because",
                            "role": "signal",
                            "label": "因果路标（直接对齐摘要里的 owing to / due to！）",
                        },
                        {
                            "text": "damp salt corroded the parchment",
                            "role": "modifier",
                            "label": "原因从句（可提取不可数核心致损名词 salt 或 moisture）",
                        },
                    ],
                    "zhTranslation": "埋在沿海沼泽附近的卷轴很快就腐烂了，因为潮湿的盐分腐蚀了羊皮纸。",
                },
                "quickCheck": {
                    "question": "若摘要写：『By contrast, manuscripts near coastal marshes decayed rapidly owing to corrosive ____.』（ONE WORD ONLY），应填？",
                    "options": [
                        "salt（owing to 对齐 because，corrosive 由动词 corroded 词性转换而来，精准锁定主语原词 salt！）",
                        "corroded（填了动词过去式，接在形容词 corrosive 后面语法不通）",
                        "parchment（羊皮纸是被腐蚀的受害者，不是导致腐烂的原因！）",
                    ],
                    "correctIndex": 0,
                    "why": "这就是『词性转换逆推法』！考官把原文动词 corroded 改成了摘要里的形容词 corrosive，那么发起腐蚀动作的元凶名词 salt 就是唯一正解！",
                },
            },
            {
                "slideId": "L3.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "两条高压红线：字数上限铁律 & 原词零变形铁律！",
                "explanation": (
                    "每年都有无数考生找对了句子却拿 0 分，全栽在这两条铁律上："
                    "①【原词直抄零变形】无词库填空题要求 `from the passage`，原文是 `inscriptions` 你就绝对不能自己改成单数或动词！如果放进去语法不通，100% 说明你找错了词！"
                    "②【字数红线与连字符】看清 `ONE WORD ONLY` 还是 `NO MORE THAN TWO WORDS AND/OR A NUMBER`。注意：带连字符的合成词（如 `well-preserved` / `carbon-dating`）在雅思官方计分中**算作 1 个单词（ONE WORD）**！"
                ),
                "visualExample": {
                    "sentence": "Archaeologists excavated an intact bronze seal bearing a royal inscription in 1998.",
                    "highlights": [
                        {
                            "text": "Archaeologists",
                            "role": "subject",
                            "label": "主语（考古学家）",
                        },
                        {
                            "text": "excavated",
                            "role": "verb",
                            "label": "谓语（发掘出 = unearthed / dug up）",
                        },
                        {
                            "text": "an intact bronze seal",
                            "role": "object",
                            "label": "宾语（一枚完好无损的青铜印章）",
                        },
                        {
                            "text": "bearing a royal inscription",
                            "role": "modifier",
                            "label": "分词后置定语（刻有一段皇家铭文）",
                        },
                    ],
                    "zhTranslation": "1998 年，考古学家发掘出一枚刻有皇家铭文且完好无损的青铜印章。",
                },
                "quickCheck": {
                    "question": "题目要求 `ONE WORD ONLY`，题干写『In 1998, researchers unearthed an undamaged bronze seal featuring a royal ____.』应填？",
                    "options": [
                        "a inscription（多抄了冠词，既超字数又语法错）",
                        "inscription（unearthed=excavated，undamaged=intact，featuring=bearing，a royal 后直抄单数原词 inscription！）",
                        "inscriptions（擅自给原文单数名词加了 s，违背原词直抄铁律！）",
                    ],
                    "correctIndex": 1,
                    "why": "空前已经有 `a royal`，原文正好是 `a royal inscription`，一字不改直填单数 `inscription`，字数、词性、原词三条红线全部满分过关！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "excavate",
                "syllables": ["ex", "ca", "vate"],
                "morphemeTip": "ex(出) + cav(洞穴，同 cave) + ate ➔ 从地洞里挖出来，即『考古发掘』（常替换 unearth / dig up）",
                "phonetic": "/ˈekskəveɪt/",
                "pos": "v.",
                "zh": "发掘，挖掘",
            },
            {
                "word": "artifact",
                "syllables": ["ar", "ti", "fact"],
                "morphemeTip": "arti(技艺) + fact(制作) ➔ 古人手工制作留下的『出土文物、手工艺品』（英式亦拼作 artefact）",
                "phonetic": "/ˈɑːtɪfækt/",
                "pos": "n.",
                "zh": "文物，人工制品",
            },
            {
                "word": "preserve",
                "syllables": ["pre", "serve"],
                "morphemeTip": "pre(提前) + serve(守护保留) ➔ 完好保存、保护免遭腐坏",
                "phonetic": "/prɪˈzɜːv/",
                "pos": "v.",
                "zh": "保存，保护，维持原状",
            },
            {
                "word": "arid",
                "syllables": ["ar", "id"],
                "morphemeTip": "ar(干枯烤干) + id(形容词) ➔ 极度干旱缺雨的（常替换 bone-dry / waterless）",
                "phonetic": "/ˈærɪd/",
                "pos": "adj.",
                "zh": "干旱的，干燥的",
            },
            {
                "word": "fragment",
                "syllables": ["frag", "ment"],
                "morphemeTip": "frag(打碎，同 fragile 易碎的) + ment ➔ 碎裂下来的『残片、碎片』",
                "phonetic": "/ˈfræɡmənt/",
                "pos": "n.",
                "zh": "碎片，残片，片段",
            },
            {
                "word": "intact",
                "syllables": ["in", "tact"],
                "morphemeTip": "in(未曾) + tact(触碰破坏，同 contact) ➔ 丝毫未受损的，即『完好无损的』（替换 undamaged）",
                "phonetic": "/ɪnˈtækt/",
                "pos": "adj.",
                "zh": "完好无损的，完整的",
            },
            {
                "word": "pigment",
                "syllables": ["pig", "ment"],
                "morphemeTip": "pig/ping(涂色，同 paint) + ment ➔ 壁画或植物里的『天然颜料、色素』",
                "phonetic": "/ˈpɪɡmənt/",
                "pos": "n.",
                "zh": "颜料，色素",
            },
            {
                "word": "inscription",
                "syllables": ["in", "scrip", "tion"],
                "morphemeTip": "in(刻入) + scrip(写，同 script) + tion ➔ 刻在石碑或青铜器上的『铭文、碑文』",
                "phonetic": "/ɪnˈskrɪpʃn/",
                "pos": "n.",
                "zh": "铭文，碑刻，题词",
            },
        ],
        "microReading": {
            "title": "沙漠洞穴卷轴与矿物颜料（Desert Cave Scrolls & Mineral Pigments）",
            "segments": [
                {"text": "In 1996,", "grammarRole": "modifier"},
                {"text": "regional archaeologists", "grammarRole": "subject"},
                {"text": "began to excavate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "excavate"},
                {"text": "deep limestone caves", "grammarRole": "object"},
                {"text": "bordering an arid desert plateau.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "arid"},
                {"text": "Inside tightly sealed clay jars,", "grammarRole": "modifier"},
                {"text": "near-zero cave humidity", "grammarRole": "subject"},
                {"text": "helped preserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "preserve"},
                {"text": "hundreds of fragile linen scroll fragments", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "fragment"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "kept delicate mineral pigments", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "pigment"},
                {"text": "remarkably intact across twenty centuries.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "intact"},
                {"text": "One prized bronze artifact", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "artifact"},
                {"text": "even carried", "grammarRole": "verb"},
                {"text": "a clear royal inscription", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "inscription"},
                {"text": "recording ancient provincial grain taxes.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "1996 年，地区考古学家开始发掘毗邻干旱沙漠高原的深层石灰岩洞穴。在严密密封的陶罐内，接近零湿度的洞穴环境帮助保存了"
                "数百块脆弱的亚麻卷轴残片，并使精细的矿物颜料在两千年间保持得惊人完好。一件珍贵的青铜文物甚至刻有清晰的皇家铭文，记载着古代行省谷物税。"
            ),
            "comprehensionCheck": {
                "question": "摘要填空题（ONE WORD ONLY）：『Sealed jars with no moisture kept delicate mineral colours ____, while a bronze object bore a tax ____.』依次应填？",
                "options": [
                    "intact 与 inscription（mineral colours 替换 mineral pigments，bore 替换 carried，语法与原词完美契合！）",
                    "preserve 与 artifacts（词性与单复数均与空前语法冲突）",
                    "fragments 与 arid（张冠李戴，把前面并列对象填错了槽位）",
                ],
                "correctIndex": 0,
                "explanation": (
                    "第一空 `kept + 宾语 + 形容词宾补` 精准对应原文 `kept delicate mineral pigments remarkably intact`，填 `intact`；"
                    "第二空 `a tax ____` 单数可数名词槽位对应 `a clear royal inscription recording ancient grain taxes`，填 `inscription`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 摘要填空高频同义浓缩四连配",
                "pairs": [
                    {
                        "stem": "unearthed by researchers",
                        "paraphrase": "excavated by archaeologists",
                        "zh": "被研究人员发掘出土",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "corrosive salt damage",
                        "paraphrase": "damp salt corroded the surface",
                        "zh": "腐蚀性盐害（名词短语 ⇄ 主谓宾句）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "coins, pottery, and bronze seals",
                        "paraphrase": "ancient artifacts",
                        "zh": "钱币、陶器与青铜印章 ➔ 古代文物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "remained completely intact",
                        "paraphrase": "escaped any structural damage",
                        "zh": "保持完好无损 ➔ 未遭任何结构损坏",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【词性槽位预判】在摘要句『Sealed clay vessels protected fragile linen ____ from decay.』中，如果回原文找答案，请点击下面原文句中唯一能填入该复数名词槽位的 1 个原词：",
                "tokens": [
                    "Inside",
                    "sealed",
                    "jars,",
                    "dry",
                    "air",
                    "preserved",
                    "fragile",
                    "linen",
                    "fragments",
                    "for",
                    "centuries.",
                ],
                "targetIndices": [8],
                "explanation": (
                    "一击即中！摘要里 `Sealed clay vessels` 替换 `sealed jars`，`protected` 替换 `preserved`，"
                    "`fragile linen` 后紧缺核心复数名词宾语——直取原文原词 `fragments`！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "Summary 与笔记填空实战微靶场：冰川冻土考古（Frozen Steppe Tombs）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "High in the Altai Mountains, rainwater seeping into burial chambers froze into solid underground lenses of ice. "
                            "Unlike humid lowland graves where organic textiles decayed within decades, this natural permafrost vault kept felt carpets, "
                            "carved cedar saddles, and horse harnesses remarkably intact for over two thousand years. "
                            "Russian archaeologists first excavated these frozen timber tombs during the late 1920s, recovering vivid blue dye pigments derived from wild woad plants."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "In recent summers, however, rising alpine temperatures have begun to thaw shallow burial mounds across the high plateau. "
                            "Once warm oxygen and seasonal meltwater penetrate the protective timber walls, soil bacteria rapidly destroy ancient leather and wool artifacts. "
                            "To prevent irreversible cultural loss, international conservation teams now deploy solar-powered ground radar to locate threatened tombs "
                            "before carefully extracting delicate wooden sculptures for climate-controlled museum storage."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "Summary 摘要词性预判填空（ONE WORD ONLY）",
                        "prompt": "In the Altai Mountains, underground ice preserved organic items such as carpets and wooden saddles, whereas textiles in damp lowland graves quickly ____. (Hint: 找动词过去式原词)",
                        "options": ["intact", "decayed", "excavated", "pigments"],
                        "correctIndex": 1,
                        "explanation": "whereas 对比路标对齐 A 段第二句 `Unlike humid lowland graves where organic textiles decayed within decades`，主语 textiles 后缺不及物动词过去式，直填原词 `decayed`！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Note 笔记名词槽位填空（ONE WORD ONLY）",
                        "prompt": "1920s discoveries: tombs yielded bright blue ____ made from wild woad plants.",
                        "options": ["pigments", "harnesses", "lenses", "sculptures"],
                        "correctIndex": 0,
                        "explanation": "靠一级铁锚 `1920s` 与 `wild woad plants` 锁死 A 段末句：`recovering vivid blue dye pigments derived from wild woad plants`，bright blue 后缺复数核心名词 `pigments`！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Sentence 因果逻辑填空（ONE WORD ONLY）",
                        "prompt": "Today, conservation teams use solar-powered ____ to detect endangered burial mounds before bacteria ruin leather goods.",
                        "options": ["oxygen", "timber", "radar", "storage"],
                        "correctIndex": 2,
                        "explanation": "靠 `solar-powered` 连字符合成定语锁死 B 段末句 `deploy solar-powered ground radar to locate threatened tombs`，在 ONE WORD ONLY 限制下填核心器械名词 `radar`！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Once oxygen and meltwater penetrate the timber walls, bacteria rapidly destroy ancient leather and wool artifacts."
                ),
                "evidencePhrase": "bacteria rapidly destroy ancient leather and wool artifacts",
                "statement": "Ancient leather and wool objects remain undamaged even after meltwater enters the timber tombs.",
                "answer": "FALSE",
                "step1Hint": "核对时间条件『Once... penetrate（一旦融水渗入）』之后，皮革与羊毛文物是 remain undamaged 还是被迅速摧毁？",
                "explanation": (
                    "原文明确指出一旦氧气和融水渗入木墓壁，细菌就会『rapidly destroy（迅速摧毁）』皮革和羊毛文物，"
                    "与题干『remain undamaged（依然完好无损）』正面冲突，选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "由于干旱的洞穴内几乎没有湿气，脆弱的亚麻残片得以完好无损地保存下来。",
                "grammarHint": "Owing to 因果介词短语前置 + 主句被动语态 were preserved intact。",
                "chunks": [
                    "Owing to",
                    "minimal moisture",
                    "inside the arid caves,",
                    "fragile linen fragments",
                    "were preserved intact.",
                ],
                "distractorChunks": [
                    "excavated pigments",
                    "although royal inscriptions",
                ],
                "fullSentence": "Owing to minimal moisture inside the arid caves, fragile linen fragments were preserved intact.",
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
        "slides": [
            {
                "slideId": "L3.4_s1",
                "badge": "核心方法 1/3",
                "headline": "什么时候放心选 TRUE？—— 范围对等 + 同义复述",
                "explanation": (
                    "很多同学不敢选 TRUE，总觉得题干和原文长得不像。记住 TRUE 的唯一金标准："
                    "无需脑补任何额外前提，光凭原文那一句话就能 100% 必然推导出题干！"
                    "特别是程度与频率词的对等复述：`predominantly / largely ⇄ mainly / in the majority of cases`；"
                    "`reversible ⇄ can be restored to normal`。"
                ),
                "visualExample": {
                    "sentence": "Mild cognitive fatigue caused by jet lag is predominantly reversible within forty-eight hours.",
                    "highlights": [
                        {
                            "text": "Mild cognitive fatigue",
                            "role": "subject",
                            "label": "主语（轻度认知疲劳）",
                        },
                        {
                            "text": "is",
                            "role": "verb",
                            "label": "系动词",
                        },
                        {
                            "text": "predominantly",
                            "role": "modifier",
                            "label": "程度限定词（绝大多数情况下 = in most cases）",
                        },
                        {
                            "text": "reversible",
                            "role": "object",
                            "label": "核心表语（可逆转恢复的 = can recover）",
                        },
                    ],
                    "zhTranslation": "由时差引起的轻度认知疲劳在绝大多数情况下可在 48 小时内逆转恢复。",
                },
                "quickCheck": {
                    "question": "对照上面例句，若题干写『In most cases, people can recover from mild jet-lag mental tiredness within two days』，应判？",
                    "options": [
                        "TRUE（in most cases=predominantly，recover=reversible，two days=forty-eight hours）",
                        "FALSE（原文没提 people 这个词）",
                        "NOT GIVEN（原文写的是 48 小时，不是两天）",
                    ],
                    "correctIndex": 0,
                    "why": "每一个限定范围和核心概念都实现了严谨的同义复述（48 小时=两天，认知疲劳=脑力疲惫，主要可逆=多数能恢复），妥妥的 TRUE！",
                },
            },
            {
                "slideId": "L3.4_s2",
                "badge": "核心方法 2/3",
                "headline": "FALSE 冲突一 & 二：动作极性反义对撞 + 属性偷换",
                "explanation": (
                    "当原文和题干针对同一件事给出了【水火不容的反义词或互斥状态】时，直接判 FALSE！"
                    "科学、医学与心理阅读最爱考三组反义对撞："
                    "① `inhibit / suppress`（抑制）vs `stimulate / boost`（刺激促进）；"
                    "② `chronic / permanent`（长期慢性的/永久的）vs `temporary / reversible`（短暂可逆的）；"
                    "③ `mandatory / compulsory`（强制的）vs `voluntary / optional`（自愿可选的）。"
                ),
                "visualExample": {
                    "sentence": "Excessive blue-light exposure at midnight inhibits melatonin secretion in adolescents.",
                    "highlights": [
                        {
                            "text": "Excessive blue-light exposure",
                            "role": "subject",
                            "label": "主语（过量蓝光照射）",
                        },
                        {
                            "text": "inhibits",
                            "role": "verb",
                            "label": "极性考点动词（抑制/阻碍 —— 若题干写 stimulates 则必为 FALSE）",
                        },
                        {
                            "text": "melatonin secretion",
                            "role": "object",
                            "label": "宾语（褪黑素分泌）",
                        },
                    ],
                    "zhTranslation": "午夜过量接触蓝光会抑制青少年的褪黑素分泌。",
                },
                "quickCheck": {
                    "question": "若原文说某种疗法带来的神经损伤是『reversible（可逆的）』，而题干说造成了『permanent damage（永久损伤）』，应判？",
                    "options": [
                        "NOT GIVEN",
                        "FALSE（可逆恢复 vs 永久不可逆，正面矛盾）",
                        "TRUE",
                    ],
                    "correctIndex": 1,
                    "why": "reversible（可恢复原状）与 permanent（永久性的）在逻辑上不可能同时为真，正面冲突必选 FALSE！",
                },
            },
            {
                "slideId": "L3.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "FALSE 冲突三 & 四：绝对词杀手（only / exclusively / all）与范围偷换",
                "explanation": (
                    "剑桥学术文章说话极度严谨，常写『受 A 与 B 共同影响』或『主要（predominantly / mainly）取决于 A』。"
                    "一旦题干冒出【exclusively / solely / only（唯独只靠）】【all / every（所有无一例外）】【never / impossible（绝不）】，"
                    "立刻回原文查余地！只要原文明确提到了其他并列因素（`alongside B`）或留了余地（`mainly ≠ only`），直接秒判 FALSE！"
                ),
                "visualExample": {
                    "sentence": "Memory consolidation relies predominantly on deep slow-wave sleep alongside daytime aerobic exercise.",
                    "highlights": [
                        {
                            "text": "Memory consolidation",
                            "role": "subject",
                            "label": "主语（记忆巩固）",
                        },
                        {
                            "text": "relies",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "predominantly",
                            "role": "signal",
                            "label": "严谨限定词（主要地——绝不等于 exclusively 唯一地！）",
                        },
                        {
                            "text": "alongside daytime aerobic exercise",
                            "role": "modifier",
                            "label": "反杀铁证（还有日间有氧运动共同参与！）",
                        },
                    ],
                    "zhTranslation": "记忆巩固主要依赖深度慢波睡眠，同时也离不开日间的有氧运动。",
                },
                "quickCheck": {
                    "question": "根据上面例句，题干：『Memory consolidation depends exclusively on deep slow-wave sleep.』为什么选 FALSE 而不是 NOT GIVEN？",
                    "options": [
                        "因为原文明确说了『主要靠慢波睡眠 + 同时还有日间有氧运动』，题干说『唯一只靠慢波睡眠』直接打脸原文",
                        "只要看到 exclusively 不管原文写了什么都可以闭眼猜 FALSE",
                        "其实应该选 TRUE，因为主要靠它约等于只靠它",
                    ],
                    "correctIndex": 0,
                    "why": "切记不盲猜、凭铁证！原文既有 predominantly（主要而非全部），又明确列出了第二个因素 daytime aerobic exercise，直接粉碎了题干的 exclusively（唯一排他），证据确凿选 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "exclusively",
                "syllables": ["ex", "clu", "sive", "ly"],
                "morphemeTip": "ex(往外) + clus(关门排斥) + ively ➔ 把其他全排斥在外，即『唯一地、排他地』（= solely / only）",
                "phonetic": "/ɪkˈskluːsɪvli/",
                "pos": "adv.",
                "zh": "唯一地，专门地，排他地",
            },
            {
                "word": "inhibit",
                "syllables": ["in", "hib", "it"],
                "morphemeTip": "in(往里) + hibit(按住) ➔ 按住不让发生，即『抑制、阻碍』（反义词 stimulate）",
                "phonetic": "/ɪnˈhɪbɪt/",
                "pos": "v.",
                "zh": "抑制，阻碍",
            },
            {
                "word": "stimulate",
                "syllables": ["stim", "u", "late"],
                "morphemeTip": "stimul(刺/激励) + ate ➔ 刺激生长或激发活力（常替换 boost / trigger）",
                "phonetic": "/ˈstɪmjuleɪt/",
                "pos": "v.",
                "zh": "刺激，激发，促进",
            },
            {
                "word": "chronic",
                "syllables": ["chron", "ic"],
                "morphemeTip": "chron(时间) + ic ➔ 拖延很久的『慢性的、长期的』（反义词 acute 急性的）",
                "phonetic": "/ˈkrɒnɪk/",
                "pos": "adj.",
                "zh": "慢性的，长期的",
            },
            {
                "word": "cognitive",
                "syllables": ["cog", "ni", "tive"],
                "morphemeTip": "cogn(认识/知道) + itive ➔ 与大脑思维感知有关的『认知的』",
                "phonetic": "/ˈkɒɡnətɪv/",
                "pos": "adj.",
                "zh": "认知的，感知的",
            },
            {
                "word": "reversible",
                "syllables": ["re", "vers", "i", "ble"],
                "morphemeTip": "re(往回) + vers(转) + ible ➔ 可恢复原状的（反义词 permanent / irreversible）",
                "phonetic": "/rɪˈvɜːsəbl/",
                "pos": "adj.",
                "zh": "可逆的，可恢复原状的",
            },
            {
                "word": "fatigue",
                "syllables": ["fa", "tigue"],
                "morphemeTip": "fa + tigue(/tiːɡ/) ➔ 极度疲劳、精疲力竭（常替换 exhaustion / tiredness）",
                "phonetic": "/fəˈtiːɡ/",
                "pos": "n.",
                "zh": "疲劳，疲乏",
            },
            {
                "word": "predominantly",
                "syllables": ["pre", "dom", "i", "nant", "ly"],
                "morphemeTip": "pre(在前) + domin(主导) + antly ➔ 绝大多数地、主要地（= mainly，不等于 only！）",
                "phonetic": "/prɪˈdɒmɪnəntli/",
                "pos": "adv.",
                "zh": "主要地，占主导地位地",
            },
        ],
        "microReading": {
            "title": "熬夜疲劳与大脑记忆修复（Sleep Loss and Brain Recovery）",
            "segments": [
                {"text": "Clinical trials show that", "grammarRole": "modifier"},
                {"text": "chronic sleep deprivation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "chronic"},
                {"text": "can inhibit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "inhibit"},
                {"text": "the neural pathways responsible for short-term recall.", "grammarRole": "object"},
                {"text": "Volunteers suffering from daytime fatigue", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "fatigue"},
                {"text": "displayed", "grammarRole": "verb"},
                {"text": "slower cognitive reaction speeds", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "cognitive"},
                {"text": "during laboratory tests.", "grammarRole": "modifier"},
                {"text": "Fortunately,", "grammarRole": "modifier"},
                {"text": "such deficits", "grammarRole": "subject"},
                {"text": "prove", "grammarRole": "verb"},
                {"text": "predominantly reversible", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "reversible"},
                {"text": "when participants resume regular rest schedules.", "grammarRole": "modifier"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "neurologists note that", "grammarRole": "modifier"},
                {"text": "recovery", "grammarRole": "subject"},
                {"text": "does not occur", "grammarRole": "verb"},
                {"text": "exclusively during night sleep,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "exclusively"},
                {"text": "because", "grammarRole": "connector"},
                {"text": "brief afternoon naps", "grammarRole": "subject"},
                {"text": "also stimulate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "stimulate"},
                {"text": "synaptic repair.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "临床试验表明，长期睡眠剥夺会抑制负责短期记忆提取的神经通路。饱受日间疲劳困扰的志愿者在实验室测试中表现出更慢的"
                "认知反应速度。幸运的是，当参与者恢复规律作息时，这类损伤在绝大多数情况下被证明是可逆的。然而神经学家指出，"
                "大脑恢复并非唯独在夜间睡眠中发生，因为短暂的午后小睡同样能刺激突触修复。"
            ),
            "comprehensionCheck": {
                "question": "针对短文内容，如果题干写『Brain synaptic recovery takes place solely during overnight sleep』，正确判断是？",
                "options": [
                    "TRUE（夜间规律作息能逆转损伤）",
                    "FALSE（solely=exclusively，原文明确否定了『唯独在夜间发生』并指出午睡也能刺激修复）",
                    "NOT GIVEN（原文没有比较夜间睡眠与午睡哪个更重要）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "题干中的 solely 正是 exclusively（唯一地）的同义绝对词！原文倒数第二句明确写明 does not occur exclusively during night sleep "
                    "且午睡也能刺激修复，正面否定题干，必选 FALSE！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 判断题程度与极性同义四连配",
                "pairs": [
                    {
                        "stem": "predominantly relies on",
                        "paraphrase": "depends mainly on",
                        "zh": "主要依赖于（留有余地，非唯一）",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "inhibit hormone release",
                        "paraphrase": "inhibition of secretion",
                        "zh": "抑制激素分泌（动宾 ⇄ 名词化）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "exclusively and solely",
                        "paraphrase": "without any other contributing factor",
                        "zh": "唯独排他地 ➔ 没有任何其他参与因素",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "memory, attention, and reasoning",
                        "paraphrase": "cognitive functions",
                        "zh": "记忆、注意力与推理 ➔ 大脑认知功能",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Fortunately, such memory deficits prove predominantly reversible when sleep-deprived participants "
                    "resume regular rest schedules."
                ),
                "evidencePhrase": "prove predominantly reversible",
                "statement": "In the majority of cases, memory impairments linked to sleep loss can be restored to normal.",
                "answer": "TRUE",
                "step1Hint": "先看核心证据短语『predominantly reversible』，核对它与题干『In the majority of cases... can be restored』是否等价？",
                "explanation": (
                    "严丝合缝的同义复述！predominantly = in the majority of cases（在绝大多数情况下），"
                    "reversible = can be restored to normal（可逆转恢复正常），范围与极性完全一致，选 TRUE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Caffeine intake temporarily masks subjective fatigue, yet high evening doses actively inhibit "
                    "deep restorative sleep stages."
                ),
                "evidencePhrase": "high evening doses actively inhibit deep restorative sleep stages",
                "statement": "Consuming large amounts of caffeine in the evening helps stimulate deep restorative sleep.",
                "answer": "FALSE",
                "step1Hint": "定位到后半句『high evening doses』，盯紧谓语动词是 inhibit（抑制）还是题干说的 stimulate（促进）？",
                "explanation": (
                    "典型的动词极性反义对撞！原文明确写晚间高剂量咖啡因会『actively inhibit（显著抑制）』深度睡眠，"
                    "题干却偷换成『stimulate（刺激促进）』，正面矛盾，选 FALSE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Neurologists note that synaptic recovery does not occur exclusively during night sleep, "
                    "because brief afternoon naps also stimulate neural repair."
                ),
                "evidencePhrase": "does not occur exclusively during night sleep",
                "statement": "Neural repair in the brain happens only when a person sleeps at night.",
                "answer": "FALSE",
                "step1Hint": "盯紧题干绝对词『only when... at night』，对照原文『does not occur exclusively』与午睡的作用！",
                "explanation": (
                    "绝对词 only 正面撞上原文的否定 `does not occur exclusively during night sleep` 以及并列补充 `afternoon naps also stimulate`，必选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "长期睡眠不足会抑制短期记忆，但这种认知疲劳在绝大多数情况下是可逆的。",
                "grammarHint": "前半句主谓宾 can inhibit + yet 并列转折 + 系表结构 remains predominantly reversible。",
                "chunks": [
                    "Chronic sleep loss",
                    "can inhibit short-term memory,",
                    "yet such cognitive fatigue",
                    "remains predominantly reversible",
                    "with regular rest.",
                ],
                "distractorChunks": [
                    "stimulates exclusively",
                    "permanent mental deficits",
                ],
                "fullSentence": "Chronic sleep loss can inhibit short-term memory, yet such cognitive fatigue remains predominantly reversible with regular rest.",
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
        "slides": [
            {
                "slideId": "L3.5_s1",
                "badge": "核心方法 1/3",
                "headline": "终极分界尺：把题干塞回原文，看两句话『打不打架』！",
                "explanation": (
                    "为什么你总把 NOT GIVEN 错选成 FALSE？因为你把『原文没说』当成了『原文反对』！"
                    "考场只需做一步【共存测试】：假设题干说的是真话，再读一遍原文——"
                    "① 两句话水火不容、必有一假（打架了！）➔ 选 FALSE；"
                    "② 两句话完全可以同时成立、互不打脸（只是作者压根没聊这茬）➔ 必选 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "Municipal authorities introduced congestion charges in 2018, and commuter cycling rose noticeably.",
                    "highlights": [
                        {
                            "text": "Municipal authorities",
                            "role": "subject",
                            "label": "主语（市政当局）",
                        },
                        {
                            "text": "introduced",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "congestion charges",
                            "role": "object",
                            "label": "宾语（交通拥堵费）",
                        },
                        {
                            "text": "and commuter cycling rose noticeably",
                            "role": "signal",
                            "label": "并列客观事实（未提通勤者『心理更喜欢骑车还是坐公交』！）",
                        },
                    ],
                    "zhTranslation": "市政当局于 2018 年开征拥堵费，通勤骑行人数也随之明显上升。",
                },
                "quickCheck": {
                    "question": "对照上句，若题干写『Commuters preferred cycling because bicycles were cheaper than buses』，做共存测试应判？",
                    "options": [
                        "FALSE（因为是因为收拥堵费才骑车的，不是因为比公交便宜）",
                        "NOT GIVEN（原文压根没提公交票价和通勤者主观偏好，两句话互不冲突，纯属无中生有）",
                        "TRUE（骑车肯定比坐公交省钱，这是生活常识）",
                    ],
                    "correctIndex": 1,
                    "why": "千万收起『生活常识脑补』！原文既没提 bus 票价，也没提通勤者内心更喜欢什么。题干哪怕为真也和原文不打架，标准 NOT GIVEN！",
                },
            },
            {
                "slideId": "L3.5_s2",
                "badge": "核心方法 2/3",
                "headline": "NG 头号杀手：强加比较级（more... than / outweigh / the most）",
                "explanation": (
                    "剑桥考官设计 NOT GIVEN 最爱的套路，没有之一："
                    "原文前半句提到了 A（如过路费收入补贴了电动公交），后半句提到了 B（如新建步行街重振了商铺），"
                    "但原文【自始至终没有把 A 和 B 摆上天平比高低】！"
                    "此时题干只要出现 `more / less / faster than / outweigh / the primary reason`，直接秒选 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "Toll revenue helped subsidise electric buses, while new pedestrian zones revitalised downtown shops.",
                    "highlights": [
                        {
                            "text": "Toll revenue",
                            "role": "subject",
                            "label": "对象 A（过路费财政收入 ➔ 补贴电动公交）",
                        },
                        {
                            "text": "helped subsidise",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "electric buses",
                            "role": "object",
                            "label": "宾语",
                        },
                        {
                            "text": "while new pedestrian zones revitalised downtown shops",
                            "role": "modifier",
                            "label": "对象 B（步行区振兴商铺 —— 全文未比较 A 和 B 谁效益更大！）",
                        },
                    ],
                    "zhTranslation": "过路费收入帮助补贴了电动公交，而新建的步行区则重振了市中心商铺。",
                },
                "quickCheck": {
                    "question": "基于上句，题干：『Pedestrian zones brought greater economic benefits to the city than electric buses.』应选？",
                    "options": [
                        "NOT GIVEN（A 和 B 都在原文出现了，但『greater... than』比较天平纯属题干硬塞！）",
                        "TRUE（因为商铺重振就是经济效益更大）",
                        "FALSE（公交拿了补贴说明公交效益更差）",
                    ],
                    "correctIndex": 0,
                    "why": "A（electric buses）和 B（pedestrian zones）两个定位词全都能在原文找到，最容易诱骗新手瞎推！但原文根本没做经济效益对比，一剑封喉选 NOT GIVEN。",
                },
            },
            {
                "slideId": "L3.5_s3",
                "badge": "考场避坑 3/3",
                "headline": "NG 二号与三号杀手：脑补主观意图 & 时间先后硬凑因果",
                "explanation": (
                    "见到题干出现这两类词，立刻拉响 NOT GIVEN 最高警报："
                    "①【主观意愿/情绪词】`aimed to / intended to`（旨在）、`reluctant`（不情愿）、`regretted`（后悔）——原文若只陈述冷冰冰的客观动作或数字，绝不能替当事人猜心理；"
                    "②【强凑因果词】`triggered / caused / because` ——原文若只用 `and / after` 说两件事先后发生，绝不能强行认爹妈绑成因果！"
                ),
                "visualExample": {
                    "sentence": "Suburban rail fares rose by ten percent in May, and downtown office vacancies increased that autumn.",
                    "highlights": [
                        {
                            "text": "Suburban rail fares rose",
                            "role": "subject",
                            "label": "事件 1（五月郊区火车票涨价 10%）",
                        },
                        {
                            "text": "and",
                            "role": "signal",
                            "label": "仅仅是并列连词（绝不等于 caused / led to 因果关系！）",
                        },
                        {
                            "text": "downtown office vacancies increased that autumn",
                            "role": "modifier",
                            "label": "事件 2（同年秋天市中心写字楼空置率上升）",
                        },
                    ],
                    "zhTranslation": "五月郊区铁路票价上涨了 10%，同年秋天市中心写字楼的空置率有所上升。",
                },
                "quickCheck": {
                    "question": "针对上句，题干写『The May rail fare hike caused downtown office vacancies to rise in autumn』，为什么是 NOT GIVEN？",
                    "options": [
                        "因为五月和秋天隔了几个月，所以肯定是 FALSE",
                        "原文仅用 and 并列陈述先后发生的两件事，完全没说票价上涨『导致（caused）』写字楼空置，强加因果选 NOT GIVEN",
                        "先发生的事肯定导致后发生的事，应该选 TRUE",
                    ],
                    "correctIndex": 1,
                    "why": "『先后发生 ≠ 因果关系』是雅思学术逻辑的铁底线！原文没写明因果链条前，任何替作者脑补的 caused / because 一律判 NOT GIVEN。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "municipal",
                "syllables": ["mu", "nic", "i", "pal"],
                "morphemeTip": "muni(公共职责) + cip(管理) + al ➔ 城市公共管理的『市政的』（替换 city / local council）",
                "phonetic": "/mjuːˈnɪsɪpl/",
                "pos": "adj.",
                "zh": "市政的，地方政府的",
            },
            {
                "word": "subsidise",
                "syllables": ["sub", "si", "dise"],
                "morphemeTip": "sub(在底下) + sid(托住) + ise ➔ 政府拿资金托底，即『补贴、资助』",
                "phonetic": "/ˈsʌbsɪdaɪz/",
                "pos": "v.",
                "zh": "补贴，资助",
            },
            {
                "word": "congestion",
                "syllables": ["con", "ges", "tion"],
                "morphemeTip": "con(挤在一起) + gest(堆积) + ion ➔ 车辆堵成一团，即『交通拥堵』",
                "phonetic": "/kənˈdʒestʃən/",
                "pos": "n.",
                "zh": "拥堵，阻塞",
            },
            {
                "word": "reluctant",
                "syllables": ["re", "luc", "tant"],
                "morphemeTip": "re(反抗) + luct(挣扎) + ant ➔ 心里不乐意的（NG 题高频主观态度词，替换 unwilling）",
                "phonetic": "/rɪˈlʌktənt/",
                "pos": "adj.",
                "zh": "不情愿的，勉强的",
            },
            {
                "word": "revenue",
                "syllables": ["rev", "e", "nue"],
                "morphemeTip": "re(回) + ven(流来) + ue ➔ 流回金库的『财政税收、营业收入』",
                "phonetic": "/ˈrevənjuː/",
                "pos": "n.",
                "zh": "财政收入，税收，收益",
            },
            {
                "word": "commuter",
                "syllables": ["com", "mu", "ter"],
                "morphemeTip": "commute(每日跨区往返上下班) + r ➔ 每天坐车往返的『通勤族』",
                "phonetic": "/kəˈmjuːtə(r)/",
                "pos": "n.",
                "zh": "通勤者",
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "ped(脚) + estrian ➔ 用脚走路的『行人、步行者』（阅读听力双科必背！）",
                "phonetic": "/pəˈdestriən/",
                "pos": "n.",
                "zh": "行人；adj. 步行的",
            },
            {
                "word": "outweigh",
                "syllables": ["out", "weigh"],
                "morphemeTip": "out(胜过) + weigh(称重) ➔ 在天平上压过对方，即『利弊或重要性大于』",
                "phonetic": "/ˌaʊtˈweɪ/",
                "pos": "v.",
                "zh": "（重要性、利益）超过，大于",
            },
        ],
        "microReading": {
            "title": "北欧城市拥堵收费评估（Nordic Congestion Pricing Review）",
            "segments": [
                {"text": "When Stockholm", "grammarRole": "subject"},
                {"text": "launched", "grammarRole": "verb"},
                {"text": "automated congestion tolls", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "congestion"},
                {"text": "in 2006,", "grammarRole": "modifier"},
                {"text": "many suburban drivers", "grammarRole": "subject"},
                {"text": "were initially", "grammarRole": "verb"},
                {"text": "reluctant", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "reluctant"},
                {"text": "to abandon private cars.", "grammarRole": "modifier"},
                {"text": "Within two years,", "grammarRole": "modifier"},
                {"text": "however,", "grammarRole": "connector"},
                {"text": "municipal transport planners", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "municipal"},
                {"text": "used", "grammarRole": "verb"},
                {"text": "annual toll revenue", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "revenue"},
                {"text": "to subsidise twenty express bus routes.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidise"},
                {"text": "Daily rail commuter numbers", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "commuter"},
                {"text": "climbed,", "grammarRole": "verb"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "widened pedestrian plazas", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "attracted", "grammarRole": "verb"},
                {"text": "record weekend shoppers.", "grammarRole": "object"},
                {"text": "Economists concluded that", "grammarRole": "modifier"},
                {"text": "cleaner air benefits", "grammarRole": "subject"},
                {"text": "clearly outweigh", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "outweigh"},
                {"text": "camera operating costs.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "2006 年斯德哥尔摩推出自动拥堵收费时，许多郊区司机起初不情愿放弃私家车。然而不到两年，市政交通规划部门便利用"
                "每年的过路费财政收入补贴了 20 条快速公交线路。每日铁路通勤人数攀升，拓宽的步行广场也吸引了创纪录的周末购物人群。"
                "经济学家总结认为，空气净化带来的收益明显大于摄像头系统的运营成本。"
            ),
            "comprehensionCheck": {
                "question": "仔细核对短文证据，下列哪一道题属于典型的『NOT GIVEN（强加未提及的比较）』？",
                "options": [
                    "Suburban motorists were hesitant at first to stop driving their own vehicles.",
                    "Express buses carried more daily commuters than suburban rail lines after 2006.",
                    "Operating the toll cameras cost more than the environmental benefits achieved.",
                ],
                "correctIndex": 1,
                "explanation": (
                    "B 项把原文分别提到的『补贴 20 条快速公交』和『每日铁路通勤人数上升』强行绑在一起比高低（more daily commuters than），"
                    "原文从未对比两者客流量谁多谁少，是教科书级的 NOT GIVEN！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 比较天平与市政经济同义四连配",
                "pairs": [
                    {
                        "stem": "reluctant to abandon",
                        "paraphrase": "unwilling to give up",
                        "zh": "不情愿放弃",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "subsidise public transit",
                        "paraphrase": "government subsidies for transport",
                        "zh": "补贴公共交通（动词 ⇄ 名词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "drivers, cyclists, and walkers",
                        "paraphrase": "daily urban commuters",
                        "zh": "驾车者、骑行者与步行者 ➔ 城市通勤人群",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "benefits clearly outweigh costs",
                        "paraphrase": "expenses are far smaller than gains",
                        "zh": "收益明显大于成本 ➔ 开支远小于收获",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Municipal transport planners used annual toll revenue to subsidise twenty express bus routes, "
                    "while widened pedestrian plazas attracted record weekend shoppers."
                ),
                "evidencePhrase": "subsidise twenty express bus routes",
                "statement": "More toll revenue was spent on widening pedestrian plazas than on subsidising express bus routes.",
                "answer": "NOT GIVEN",
                "step1Hint": "原文确实既提到了『补贴快速公交』也提到了『拓宽步行广场』，但请检查：原文有没有把两者的『花费金额』摆上天平比大小？",
                "explanation": (
                    "头号 NG 陷阱『强加比较级（More... than）』！原文只说用过路费收入补贴了快速公交，甚至都没提步行广场是不是用过路费建的，"
                    "更没有对比两边谁花钱更多，零脑补必选 NOT GIVEN！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Early electric trams dramatically reduced urban coal soot levels, though daily ticket fares "
                    "remained unaffordable for low-wage factory labourers."
                ),
                "evidencePhrase": "daily ticket fares remained unaffordable for low-wage factory labourers",
                "statement": "Low-wage factory labourers preferred walking to work because they disliked crowded electric trams.",
                "answer": "NOT GIVEN",
                "step1Hint": "看后半句关于『factory labourers』的证据：原文只说了客观经济事实『票价负担不起』，有没有提他们『主观更喜欢走路或嫌电车拥挤』？",
                "explanation": (
                    "典型『无中生有主观偏好与因果』陷阱！坐不起电车（unaffordable）是客观经济条件，绝不等于心里更喜欢走路或嫌电车挤（preferred / disliked），"
                    "两句话共存不打架，果断选 NOT GIVEN！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Independent audits confirmed that cleaner air and faster bus journeys clearly outweigh "
                    "the administrative expenses of operating the toll cameras."
                ),
                "evidencePhrase": "clearly outweigh the administrative expenses of operating the toll cameras",
                "statement": "The administrative costs of running the toll cameras were greater than the transport and environmental gains.",
                "answer": "FALSE",
                "step1Hint": "注意与前两题对比！这回原文【亲口做了高低比较（outweigh 超过）】，题干把天平两头颠倒过来，还算不算没提？",
                "explanation": (
                    "对比顿悟时刻！当原文【没有比较】题干硬比 ➔ NOT GIVEN；当原文【明确比了 A > B（收益 outweigh 成本）】，"
                    "而题干非说 B > A（成本 greater than 收益）➔ 天平正面打脸，必选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "市政规划者利用年度过路费收入来补贴快速公交，且环境收益明显大于运营成本。",
                "grammarHint": "used A to subsidise B 目的结构 + and 并列从句 benefits clearly outweigh costs。",
                "chunks": [
                    "Municipal planners",
                    "used annual toll revenue",
                    "to subsidise express buses,",
                    "and environmental benefits",
                    "clearly outweigh operating costs.",
                ],
                "distractorChunks": [
                    "reluctant pedestrians",
                    "more commuters than rail",
                ],
                "fullSentence": "Municipal planners used annual toll revenue to subsidise express buses, and environmental benefits clearly outweigh operating costs.",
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
        "slides": [
            {
                "slideId": "L3.6_s1",
                "badge": "核心方法 1/3",
                "headline": "段落骨架一 & 二：开门见山首句定调 vs 欲扬先抑转折定乾坤！",
                "explanation": (
                    "做段落标题配对（List of Headings）最忌讳把整段每个词揉在一起瞎猜印象！"
                    "剑桥学术段 80% 属于以下两种经典结构："
                    "①【开门见山】第 1 句直接亮明核心论点，后文全在解释举例（无转折词）；"
                    "②【欲扬先抑】第 1 句先摆靶子（`Conventional wisdom / The prevailing view...` 传统普遍认为……），"
                    "第 2~3 句甩出 `However / Yet` + 实证反驳（`empirical data contradict...`）——转折词后面这句才是全段唯一真主旨！"
                ),
                "visualExample": {
                    "sentence": "Conventional management theory prized strict hierarchy; however, empirical studies show workplace autonomy boosts innovation.",
                    "highlights": [
                        {
                            "text": "Conventional management theory",
                            "role": "modifier",
                            "label": "前半句旧观念靶子（选进 Heading 必错！）",
                        },
                        {
                            "text": "however",
                            "role": "signal",
                            "label": "主旨反转路标（真正的全段灵魂在它后面！）",
                        },
                        {
                            "text": "workplace autonomy",
                            "role": "subject",
                            "label": "全段核心主语（职场自主权）",
                        },
                        {
                            "text": "boosts",
                            "role": "verb",
                            "label": "核心谓语",
                        },
                    ],
                    "zhTranslation": "传统管理理论推崇严格的等级制度；然而实证研究表明，职场自主权能促进创新。",
                },
                "quickCheck": {
                    "question": "假如某段开头就是上面这句，后面举了某软件公司的例子，这段正确的 Heading 应该选？",
                    "options": [
                        "The historical benefits of strict corporate hierarchy（掉进前半句旧靶子陷阱！）",
                        "Evidence challenging traditional views on employee independence（实证推翻旧观念：员工自主更有益）",
                        "How one software company trained its junior engineers（掉进后文局部例子陷阱！）",
                    ],
                    "correctIndex": 1,
                    "why": "A 项抄了转折前被批驳的旧靶子，C 项抄了后文支撑论点的局部例子；唯有 B 项精准概括了『however 之后实证数据推翻传统层级观、肯定员工自主（autonomy=independence）』！",
                },
            },
            {
                "slideId": "L3.6_s2",
                "badge": "核心方法 2/3",
                "headline": "段落骨架三：实验现象铺垫 + 段尾收束句亮底牌！",
                "explanation": (
                    "如果某段第 1 句既不是总论点也没有转折，而是一上来就讲『In 2019, researchers tracked 500 nurses...（某年科学家做了一个实验……）』怎么办？"
                    "记住【实验叙事段铁律】：前文铺陈实验步骤全是铺垫，目光直接跳到【段尾最后一句】！"
                    "紧盯 `These findings indicate / Consequently / Thus, the trial revealed that...`，段尾收束的实验结论就是该段的 Heading！"
                ),
                "visualExample": {
                    "sentence": "Consequently, the three-year hospital trial demonstrated that predictable shift rotation halves staff burnout.",
                    "highlights": [
                        {
                            "text": "Consequently",
                            "role": "signal",
                            "label": "段尾结论收束路标（实验段的主旨底牌在此揭晓！）",
                        },
                        {
                            "text": "the three-year hospital trial",
                            "role": "subject",
                            "label": "实验主语",
                        },
                        {
                            "text": "demonstrated",
                            "role": "verb",
                            "label": "结论揭示动词（表明/证实）",
                        },
                        {
                            "text": "that predictable shift rotation halves staff burnout",
                            "role": "object",
                            "label": "全段核心结论（可预期的排班轮换使员工倦怠减半）",
                        },
                    ],
                    "zhTranslation": "因此，这项为期三年的医院试验表明，可预期的轮班制度能使员工职业倦怠减半。",
                },
                "quickCheck": {
                    "question": "某段前四句都在描述科学家如何给护士发手环测心率，最后一句是上面例句。该段最佳 Heading 是？",
                    "options": [
                        "Technical challenges in designing wrist heart-rate monitors（抓了实验工具细节！）",
                        "A link between stable scheduling and reduced employee exhaustion（排班规律性与员工疲惫下降的关联）",
                        "Why hospitals struggle to recruit young nurses（无中生有！）",
                    ],
                    "correctIndex": 1,
                    "why": "实验过程手环测心率只是手段，段尾 `demonstrated that...` 后的结论才是实验目的与全段中心：predictable shift rotation = stable scheduling，burnout = employee exhaustion！",
                },
            },
            {
                "slideId": "L3.6_s3",
                "badge": "考场避坑 3/3",
                "headline": "Heading 头号毒药：『局部例子原词篡夺全段王位』",
                "explanation": (
                    "一旦在段落中部看到 `For instance / Specifically / To illustrate / In a Dublin survey...`，"
                    "脑海里立刻拉起警戒线：后面所有的具体城市名、具体百分比、具体公司名都只是伺候前面主题句的『小跟班』！"
                    "如果某个 Heading 选项把例子里的局部细节原词抄了上去，99% 是以偏概全的诱饵，当场划掉！"
                ),
                "visualExample": {
                    "sentence": "For instance, Dublin software teams adopting collaborative schedules cut staff turnover by thirty percent.",
                    "highlights": [
                        {
                            "text": "For instance",
                            "role": "signal",
                            "label": "举例警戒线（以下内容皆为局部论据，绝非全段主旨！）",
                        },
                        {
                            "text": "Dublin software teams",
                            "role": "subject",
                            "label": "局部例子主语（Heading 若出现 Dublin software 必是毒饵）",
                        },
                        {
                            "text": "cut",
                            "role": "verb",
                            "label": "例子谓语",
                        },
                        {
                            "text": "staff turnover",
                            "role": "object",
                            "label": "例子宾语（员工流失率）",
                        },
                    ],
                    "zhTranslation": "例如，采用协作排班制的都柏林软件团队将员工流失率降低了 30%。",
                },
                "quickCheck": {
                    "question": "在段落第 4 行看到『To illustrate this effect, researchers studied 400 bakeries in Lyon...』，选 Heading 时该怎么用它？",
                    "options": [
                        "立刻去选项里找含有 French bakeries 或 bread production 的标题",
                        "识别出 To illustrate 是举例信号，直接回看它前一句『this effect』指代的主题句来选 Heading",
                        "例子越长越应该选作全段标题",
                    ],
                    "correctIndex": 1,
                    "why": "To illustrate this effect（为了说明这一效应）明明白白告诉你：真正的段落主旨就是它前一句所讲的『this effect』！例子在 Heading 题里直接跳过。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "conventional",
                "syllables": ["con", "ven", "tion", "al"],
                "morphemeTip": "con(共同) + vent(惯例) + ional ➔ 传统的、常规的（段首出现常作欲扬先抑的『旧观念靶子』）",
                "phonetic": "/kənˈvenʃənl/",
                "pos": "adj.",
                "zh": "传统的，常规的",
            },
            {
                "word": "prevailing",
                "syllables": ["pre", "vail", "ing"],
                "morphemeTip": "pre(在前) + vail(占上风) + ing ➔ 当前普遍盛行的（prevailing view 后常接 however 反转）",
                "phonetic": "/prɪˈveɪlɪŋ/",
                "pos": "adj.",
                "zh": "盛行的，占主流的",
            },
            {
                "word": "contradict",
                "syllables": ["con", "tra", "dict"],
                "morphemeTip": "contra(相反) + dict(说) ➔ 唱反调、直接反驳（常替换 challenge / overturn）",
                "phonetic": "/ˌkɒntrəˈdɪkt/",
                "pos": "v.",
                "zh": "反驳，与……相矛盾",
            },
            {
                "word": "empirical",
                "syllables": ["em", "pir", "i", "cal"],
                "morphemeTip": "empir(实验观察) + ical ➔ 靠真实实验和调查数据说话的『实证的』",
                "phonetic": "/ɪmˈpɪrɪkl/",
                "pos": "adj.",
                "zh": "实证的，以实验数据为依据的",
            },
            {
                "word": "hierarchy",
                "syllables": ["hi", "er", "ar", "chy"],
                "morphemeTip": "hier(高阶) + archy(统治秩序) ➔ 金字塔式的『等级制度、管理层级』",
                "phonetic": "/ˈhaɪərɑːki/",
                "pos": "n.",
                "zh": "等级制度，层级体系",
            },
            {
                "word": "autonomy",
                "syllables": ["au", "ton", "o", "my"],
                "morphemeTip": "auto(自己) + nom(管理法则) + y ➔ 自主决定权、独立性（常替换 independence）",
                "phonetic": "/ɔːˈtɒnəmi/",
                "pos": "n.",
                "zh": "自主权，独立性",
            },
            {
                "word": "collaborative",
                "syllables": ["col", "lab", "o", "ra", "tive"],
                "morphemeTip": "col(共同) + labor(工作) + ative ➔ 团队协作的、合作完成的",
                "phonetic": "/kəˈlæbərətɪv/",
                "pos": "adj.",
                "zh": "协作的，合作的",
            },
        ],
        "microReading": {
            "title": "混合办公与组织层级实证研究（Workplace Autonomy vs Hierarchy）",
            "segments": [
                {"text": "For decades,", "grammarRole": "modifier"},
                {"text": "the prevailing assumption", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "prevailing"},
                {"text": "in corporate sociology", "grammarRole": "modifier"},
                {"text": "held", "grammarRole": "verb"},
                {"text": "that conventional office supervision and rigid hierarchy were essential for productivity.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "conventional"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "large-scale empirical findings", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "empirical"},
                {"text": "now directly contradict", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contradict"},
                {"text": "this top-down hierarchy model.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "hierarchy"},
                {"text": "When employees gain", "grammarRole": "modifier"},
                {"text": "genuine scheduling autonomy,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "autonomy"},
                {"text": "collaborative project teams", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "collaborative"},
                {"text": "consistently deliver", "grammarRole": "verb"},
                {"text": "higher-quality outputs.", "grammarRole": "object"},
                {"text": "For example,", "grammarRole": "connector"},
                {"text": "a three-year audit of Helsinki engineering firms", "grammarRole": "subject"},
                {"text": "recorded", "grammarRole": "verb"},
                {"text": "twenty-four percent fewer patent delays after flexible hours began.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "几十年来，企业社会学界盛行的假设一直认为，传统的办公室监督与森严的等级制度对生产力至关重要。然而，"
                "大规模实证研究结果如今直接反驳了这种自上而下的层级模式。当员工获得真正的排班自主权时，协作项目团队能持续交付"
                "更高质量的成果。例如，对赫尔辛基工程公司为期三年的审计显示，实行弹性工时后，专利延误减少了 24%。"
            ),
            "comprehensionCheck": {
                "question": "如果给上面这一整段配一个 List of Headings（段落标题），哪一项最精准？",
                "options": [
                    "Why Helsinki engineering firms suffered from patent delays",
                    "Research evidence overturning traditional beliefs about strict workplace control",
                    "The enduring necessity of conventional office supervision",
                ],
                "correctIndex": 1,
                "explanation": (
                    "第一句是『prevailing assumption / conventional...（旧观念靶子）』，第二、三句『However, empirical findings contradict... autonomy...』"
                    "才是统领全段的核心主旨，末句『For example, Helsinki...』只是支撑论据。B 项精准命中转折后的灵魂主旨！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【抓段落灵魂微练】在这句『先抑后扬』的中心句里，请点击选出 however 之后真正统领全段的『1 个核心主语名词』和『1 个核心谓语动词』（共 2 个词）：",
                "tokens": [
                    "Traditionally,",
                    "managers",
                    "feared",
                    "slacking;",
                    "however,",
                    "autonomy",
                    "boosts",
                    "team",
                    "output.",
                ],
                "targetIndices": [5, 6],
                "explanation": (
                    "一眼锁魂！前半句 Traditionally... 只是欲扬先抑的垫脚石，转折词 however 后面的主语『autonomy（自主权）』"
                    "与谓语『boosts（促进提升）』才是选 Heading 时唯一要对齐的黄金主干！"
                ),
            },
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 Heading 抽象概括词四连配",
                "pairs": [
                    {
                        "stem": "prevailing belief",
                        "paraphrase": "widespread traditional assumption",
                        "zh": "普遍盛行的观念 / 广泛流传的传统假设",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "directly contradict",
                        "paraphrase": "clear contradiction of",
                        "zh": "直接反驳（动宾 ⇄ 名词短语）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "flexible hours and remote days",
                        "paraphrase": "scheduling autonomy",
                        "zh": "弹性工时与远程办公日 ➔ 排班自主权",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "abandoned rigid hierarchy",
                        "paraphrase": "moved away from strict top-down control",
                        "zh": "摒弃僵化等级制 ➔ 摆脱严苛的自上而下管控",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "multi_question_passage",
                "title": "List of Headings 双段对比靶场：开放式办公室的迷思（Open-Plan Office Myths）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Architects who pioneered open-plan corporate floors in the 1970s assumed that removing interior walls "
                            "would naturally foster spontaneous brainstorming across departments. Yet empirical tracking using wearable "
                            "microphones has overturned this prevailing belief. Face-to-face conversations actually dropped by nearly "
                            "seventy percent after walls came down, as distracted employees retreated behind headphones and instant messaging "
                            "to shield their concentration from constant background chatter."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "To test an alternative layout, acoustic engineers redesigned two floors of an Amsterdam publishing house "
                            "into quiet library zones paired with soundproof collaborative pods. Over six months, staff switched freely "
                            "between solo booths for deep editing and group rooms for lively debates. Consequently, the pilot study "
                            "demonstrated that offering workers spatial autonomy restored both focused productivity and genuine team dialogue."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "List of Headings — Paragraph A 主旨配对",
                        "prompt": "Choose the most suitable heading for Paragraph A:",
                        "options": [
                            "The financial savings of removing interior office walls in the 1970s",
                            "Surprising data refuting the expected social benefits of wall-free offices",
                            "Why modern employees prefer headphones over instant messaging",
                        ],
                        "correctIndex": 1,
                        "explanation": "A 段是标准的『欲扬先抑』结构！首句 1970s 假设拆墙能促进交流是旧靶子，第二句 `Yet empirical tracking... overturned this prevailing belief`（面对面交流反而暴跌 70%）才是核心主旨，故选第 2 项！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "List of Headings — Paragraph B 主旨配对",
                        "prompt": "Choose the most suitable heading for Paragraph B:",
                        "options": [
                            "How an Amsterdam publisher became the largest book firm in Europe",
                            "Acoustic flaws found inside soundproof collaborative pods",
                            "A trial showing how flexible workspace choices improve focus and teamwork",
                        ],
                        "correctIndex": 2,
                        "explanation": "B 段是标准的『实验铺垫 + 段尾收束』结构！阿姆斯特丹出版社只是实验载体，末句 `Consequently, the pilot study demonstrated that offering workers spatial autonomy restored both focused productivity and genuine team dialogue` 直接锁定第 3 项！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN（顺手收细节）",
                        "prompt": "Removing interior office walls caused face-to-face workplace conversations to increase dramatically.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": "A 段第三句明确指出拆墙后面谈交流『actually dropped by nearly seventy percent（反而下降了近 70%）』，与题干 increase dramatically 正面相反，选 FALSE！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Large-scale empirical findings now directly contradict this top-down hierarchy model. "
                    "For example, a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays."
                ),
                "evidencePhrase": "a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays",
                "statement": "Flexible working hours eliminated all patent delays across Helsinki engineering companies.",
                "answer": "FALSE",
                "step1Hint": "靠铁锚『Helsinki』锁死末句，核对『twenty-four percent fewer（减少了 24%）』与绝对词『eliminated all（彻底消除全部）』！",
                "explanation": (
                    "原文说专利延误『减少了 24%（仍有 76% 存在）』，题干用绝对词 eliminated all（消除全部 100% 延误）夸大事实，正面冲突选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "传统管理理论推崇森严的等级制度，然而实证研究反驳了这一盛行假设。",
                "grammarHint": "前半句主谓宾 prized rigid hierarchy + 分号或逗号衔接 however 转折主句。",
                "chunks": [
                    "Conventional management theory",
                    "prized rigid hierarchy;",
                    "however, empirical studies",
                    "directly contradict",
                    "this prevailing assumption.",
                ],
                "distractorChunks": [
                    "for instance Dublin",
                    "collaborative autonomy",
                ],
                "fullSentence": "Conventional management theory prized rigid hierarchy; however, empirical studies directly contradict this prevailing assumption.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 List of Headings 技巧", "段落主旨题 欲扬先抑 局部细节干扰"],
    },

    # =========================================================================
    # L3.7 (Order 27) — 乱序恶魔题（五）段落细节信息配对 Which paragraph contains...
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
        "slides": [
            {
                "slideId": "L3.7_s1",
                "badge": "核心方法 1/3",
                "headline": "为什么它被称为『阅读第一恶魔』？三大凶险特征！",
                "explanation": (
                    "见到 `Which paragraph contains the following information?` 千万别一上来就硬刚！它有三大致命特征："
                    "①【彻底乱序】第 14 题可能在 F 段，第 15 题又跳回 A 段；"
                    "②【同段复选】一旦卷面印着 `NB You may use any letter more than once`，就一定有某一段同时包含 2 道题的答案！"
                    "③【抽象剥皮】题干绝不出现具体数字和专名，全被考官抽干水分换成了高冷抽象概括词（`a financial obstacle / an early origin`）！"
                ),
                "visualExample": {
                    "sentence": "Drilling five-kilometre geothermal wells required an initial capital expenditure exceeding forty million pounds.",
                    "highlights": [
                        {
                            "text": "Drilling five-kilometre geothermal wells",
                            "role": "subject",
                            "label": "动名词主语（钻探五公里深地热井）",
                        },
                        {
                            "text": "required",
                            "role": "verb",
                            "label": "核心谓语",
                        },
                        {
                            "text": "an initial capital expenditure",
                            "role": "object",
                            "label": "资金开支名词（题干常抽象为 a reference to high setup costs）",
                        },
                        {
                            "text": "exceeding forty million pounds",
                            "role": "modifier",
                            "label": "具象金额线索（原文看到 £ / million 立刻联想到 cost / expenditure 题干！）",
                        },
                    ],
                    "zhTranslation": "钻探五公里深的地热井需要超过四千万英镑的初期资本开支。",
                },
                "quickCheck": {
                    "question": "段落细节配对题干写：『a mention of the heavy financial burden of building early plants』。去原文扫读时眼睛该抓什么具象画面？",
                    "options": [
                        "死找 financial 和 burden 这两个单词本身",
                        "扫读货币符号（£ / $）、百万亿数字（forty million）、budget / capital expenditure 等具体砸钱字眼",
                        "只读每一段的第一句，其它句子全跳过",
                    ],
                    "correctIndex": 1,
                    "why": "段落细节配对考的是『局部一句话细节』（绝不是段落主旨，只看首句必漏！），必须把抽象词 financial burden 逆向脑暴还原成钱数与成本词去抓！",
                },
            },
            {
                "slideId": "L3.7_s2",
                "badge": "核心方法 2/3",
                "headline": "破局神技：高频抽象题干词『逆向具象脑暴词典』！",
                "explanation": (
                    "在审题时直接把考官爱用的 5 顶『抽象大帽子』翻译成原文必现的『具象路标』："
                    "① `how X originated / historical background` ➔ 找最早的年份世纪（`1904 / 19th century / first prototype`）；"
                    "② `a technical limitation / drawback / obstacle` ➔ 找负面故障词（`corrosion / crack / failed to / unable`）；"
                    "③ `a contrast / comparison between A and B` ➔ 找 `unlike / whereas / compared with`；"
                    "④ `future prediction / potential application` ➔ 找将来时态词（`will / expected to / upcoming decades`）！"
                ),
                "visualExample": {
                    "sentence": "Acidic underground brine caused severe pipe corrosion, halting the first prototype turbine within months.",
                    "highlights": [
                        {
                            "text": "Acidic underground brine",
                            "role": "subject",
                            "label": "致损主语（酸性地下卤水）",
                        },
                        {
                            "text": "caused",
                            "role": "verb",
                            "label": "因果谓语",
                        },
                        {
                            "text": "severe pipe corrosion",
                            "role": "object",
                            "label": "具象故障细节（直接命中题干 a technical obstacle / limitation！）",
                        },
                        {
                            "text": "halting the first prototype turbine within months",
                            "role": "modifier",
                            "label": "分词结果状语（迫使首台原型涡轮机数月内停机）",
                        },
                    ],
                    "zhTranslation": "酸性地下卤水造成了严重的管道腐蚀，迫使第一台原型涡轮机在数月内停机。",
                },
                "quickCheck": {
                    "question": "上句如果在 C 段第 5 行，它能完美命中下面哪道 `Which paragraph contains` 题干？",
                    "options": [
                        "an explanation of an engineering problem that interrupted early equipment trials",
                        "a comparison of electricity prices across two European countries",
                        "predictions regarding future household heating demand",
                    ],
                    "correctIndex": 0,
                    "why": "完美对号入座！`severe pipe corrosion` 具象对应 `an engineering problem`，`halting the first prototype turbine` 对应 `interrupted early equipment trials`！",
                },
            },
            {
                "slideId": "L3.7_s3",
                "badge": "考场避坑 3/3",
                "headline": "止损铁律：永远排在本篇最后一步『借尸还魂』顺手收割！",
                "explanation": (
                    "遇到同一篇文章既有 `Which paragraph contains (Q14-18)` 又有 `Summary 填空 (Q19-22)` 和 `人名观点配对 (Q23-26)` 时："
                    "第一步：花 20 秒把 Q14-18 的抽象词划出来（脑暴出『钱、最早年份、技术故障、对比』四个标签）；"
                    "第二步：**先去做有硬铁锚的填空和人名题**！在你穿梭各段做填空人名时，眼睛一撞上『四千万英镑』或『管道腐蚀』，顺手就把 Q14-18 填掉了，省下一整遍重读！"
                ),
                "visualExample": {
                    "sentence": "Unlike solar panels that depend on daylight, deep geothermal turbines generate uninterrupted power.",
                    "highlights": [
                        {
                            "text": "Unlike solar panels",
                            "role": "signal",
                            "label": "显式对比路标（一眼命中题干 a contrast with another renewable source！）",
                        },
                        {
                            "text": "deep geothermal turbines",
                            "role": "subject",
                            "label": "核心主语（深层地热涡轮机）",
                        },
                        {
                            "text": "generate",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "uninterrupted power",
                            "role": "object",
                            "label": "优势宾语（全天候不间断电力）",
                        },
                    ],
                    "zhTranslation": "与依赖日照的太阳能电池板不同，深层地热涡轮机能产生不间断的电力。",
                },
                "quickCheck": {
                    "question": "当卷面出现提示语 `NB You may use any letter more than once` 时，以下哪种心态是正确的？",
                    "options": [
                        "这只是客套话，每个段落肯定还是各选一次最安全",
                        "高度警惕！必然有 1~2 个信息密集的长段落会被选两次，且必有某个过渡短段一次都不选",
                        "把所有不会的题全部蒙同一个字母 A",
                    ],
                    "correctIndex": 1,
                    "why": "剑桥真题统计铁律：只要印了 NB，98% 的情况下必有一个字母出现两次（同时有 1~2 个段落是空包弹一次都不选），千万别因为『B 段已经选过了』就不敢再选 B！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "expenditure",
                "syllables": ["ex", "pen", "di", "ture"],
                "morphemeTip": "ex(花出去) + pend(付钱，同 spend) + iture ➔ 巨额经费支出、开支（常替换 cost / spending）",
                "phonetic": "/ɪkˈspendɪtʃə(r)/",
                "pos": "n.",
                "zh": "经费支出，开支，花费",
            },
            {
                "word": "limitation",
                "syllables": ["lim", "i", "ta", "tion"],
                "morphemeTip": "limit(限制) + ation ➔ 局限性、技术短板（段落配对题干最高频抽象词，替换 drawback）",
                "phonetic": "/ˌlɪmɪˈteɪʃn/",
                "pos": "n.",
                "zh": "局限性，限制，缺陷",
            },
            {
                "word": "prototype",
                "syllables": ["pro", "to", "type"],
                "morphemeTip": "proto(原始第一) + type(机型) ➔ 工业发明最早试制的『原型机、试验样机』",
                "phonetic": "/ˈprəʊtətaɪp/",
                "pos": "n.",
                "zh": "原型，雏形，试验样机",
            },
            {
                "word": "geothermal",
                "syllables": ["ge", "o", "ther", "mal"],
                "morphemeTip": "geo(地球地质) + therm(热，同 thermometer) + al ➔ 地球内部热能的，即『地热的』",
                "phonetic": "/ˌdʒiːəʊˈθɜːml/",
                "pos": "adj.",
                "zh": "地热的，地温的",
            },
            {
                "word": "turbine",
                "syllables": ["tur", "bine"],
                "morphemeTip": "turb(旋转涡流) + ine(机器) ➔ 风力、水力或蒸汽驱动旋转发电的『涡轮机、汽轮机』",
                "phonetic": "/ˈtɜːbaɪn/",
                "pos": "n.",
                "zh": "涡轮机，汽轮机",
            },
            {
                "word": "corrosion",
                "syllables": ["cor", "ro", "sion"],
                "morphemeTip": "cor(彻底) + ros(咬蚀) + ion ➔ 金属管道被酸或盐水慢慢锈穿，即『腐蚀、锈蚀』",
                "phonetic": "/kəˈrəʊʒn/",
                "pos": "n.",
                "zh": "腐蚀，侵蚀，生锈",
            },
            {
                "word": "obstacle",
                "syllables": ["ob", "sta", "cle"],
                "morphemeTip": "ob(挡在前面) + sta(站立) + cle ➔ 拦路虎、障碍（常替换 barrier / hurdle）",
                "phonetic": "/ˈɒbstəkl/",
                "pos": "n.",
                "zh": "障碍，阻碍，难关",
            },
            {
                "word": "originate",
                "syllables": ["o", "rig", "i", "nate"],
                "morphemeTip": "origin(起源) + ate(动词) ➔ 发源于、最早诞生于（题干见它立刻回原文找最早年份地名！）",
                "phonetic": "/əˈrɪdʒɪneɪt/",
                "pos": "v.",
                "zh": "起源于，发源，首创",
            },
        ],
        "microReading": {
            "title": "深层地热发电的起源与技术瓶颈（Deep Geothermal Power Trials）",
            "segments": [
                {"text": "Modern geothermal electricity", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "geothermal"},
                {"text": "first began to originate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "originate"},
                {"text": "in Tuscany in 1904,", "grammarRole": "modifier"},
                {"text": "when Prince Conti", "grammarRole": "subject"},
                {"text": "connected", "grammarRole": "verb"},
                {"text": "a tiny steam prototype", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "prototype"},
                {"text": "to five light bulbs.", "grammarRole": "modifier"},
                {"text": "Today,", "grammarRole": "modifier"},
                {"text": "high-pressure underground steam", "grammarRole": "subject"},
                {"text": "spins", "grammarRole": "verb"},
                {"text": "industrial turbines", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "turbine"},
                {"text": "around the clock.", "grammarRole": "modifier"},
                {"text": "Nevertheless,", "grammarRole": "connector"},
                {"text": "one severe technical limitation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "limitation"},
                {"text": "is rapid steel corrosion", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "corrosion"},
                {"text": "triggered by acidic minerals.", "grammarRole": "modifier"},
                {"text": "Moreover,", "grammarRole": "connector"},
                {"text": "massive drilling expenditure", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "expenditure"},
                {"text": "remains", "grammarRole": "verb"},
                {"text": "a major financial obstacle", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obstacle"},
                {"text": "for private investors.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "现代地热发电最早于 1904 年起源于托斯卡纳，当时孔蒂亲王将一台微型蒸汽原型机连上了五盏电灯。如今，高压地下蒸汽"
                "昼夜不停地驱动工业涡轮机旋转。然而，一个严重的技术局限是由酸性矿物质引发的钢材快速腐蚀。此外，庞大的钻探经费开支"
                "依然是私人投资者面临的主要财务障碍。"
            ),
            "comprehensionCheck": {
                "question": "如果把上文拆成不同句子，哪一处细节直接对应抽象题干『an account of the earliest experimental demonstration』？",
                "options": [
                    "1904 年孔蒂亲王用微型蒸汽原型机点亮五盏电灯（Tuscany, 1904, prototype, five light bulbs）",
                    "酸性矿物质引发钢材管道快速腐蚀（对应 technical limitation）",
                    "庞大的钻探经费阻碍私人投资者（对应 financial obstacle）",
                ],
                "correctIndex": 0,
                "explanation": (
                    "抽象词 `earliest experimental demonstration` 逆向具象化就是『最早年份 1904 + 试验样机 prototype + 点亮五盏灯泡的现场演示』！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 抽象概括题干 ⇄ 原文具象画面四连配",
                "pairs": [
                    {
                        "stem": "initial capital expenditure",
                        "paraphrase": "upfront investment of £45 million",
                        "zh": "初期资本开支 ⇄ 四千五百万英镑前期投入",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "where the method originated",
                        "paraphrase": "its historical origin in 1904 Tuscany",
                        "zh": "该方法发源何处（动词从句 ⇄ 名词短语）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "a major technical obstacle",
                        "paraphrase": "a severe engineering barrier",
                        "zh": "重大技术障碍 / 严峻工程壁垒",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "uninterrupted power output",
                        "paraphrase": "electricity generated without daily stops",
                        "zh": "不间断电力输出 ➔ 无需每日停歇的发电",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【逆向脑暴抓核】在段落细节题干『an explanation of a financial obstacle deterring private companies』中，请点击选出你回原文最需要寻找具象金钱线索的 2 个核心词：",
                "tokens": [
                    "an",
                    "explanation",
                    "of",
                    "a",
                    "financial",
                    "obstacle",
                    "deterring",
                    "private",
                    "companies",
                ],
                "targetIndices": [4, 5],
                "explanation": (
                    "抓准靶心！`an explanation of` 只是题干包装壳，`financial obstacle（资金障碍）` 才是你去原文搜寻货币金额、high cost 或 massive expenditure 的雷达信标！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "Which paragraph contains... 逆向还原微靶场：深海潮汐涡轮（Tidal Stream Turbines）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Marine engineers first tested a full-scale seabed tidal prototype off northern Scotland in 2003, bolting a heavy twin-blade rotor "
                            "directly onto solid granite rock thirty metres underwater. Unlike offshore wind farms whose power output fluctuates wildly "
                            "during calm summer weeks, lunar tidal currents surge through narrow coastal straits on a mathematically predictable "
                            "timetable, allowing national grid operators to forecast clean electricity supply decades in advance."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Despite this remarkable predictability, wide commercial rollout has stalled due to punishing offshore maintenance expenditure. "
                            "Saltwater barnacles and fast-moving abrasive sand trigger rapid blade corrosion, yet human divers can safely inspect submerged turbines "
                            "only during brief twenty-minute slack-water windows between violent tides. Hiring specialised heavy crane vessels for emergency repairs "
                            "costs nearly £85,000 per day, making deep tidal arrays far pricier to service than land-based solar parks."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "Which paragraph contains...（抽象对比还原）",
                        "prompt": "Which paragraph contains a contrast between tidal power and a more weather-dependent energy source?",
                        "options": [
                            "Paragraph A（含 Unlike offshore wind farms whose output fluctuates... 显式对比！）",
                            "Paragraph B（对比的是维修租金成本，而非发电受天气波动影响）",
                            "Neither Paragraph A nor B",
                        ],
                        "correctIndex": 0,
                        "explanation": "题干 `weather-dependent energy source` 对应 A 段第二句 `Unlike offshore wind farms whose output fluctuates wildly during calm summer weeks`（无风周波动的海上风电），选 Paragraph A！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Which paragraph contains...（NB 同段复选实战）",
                        "prompt": "NB You may use any letter more than once: Which paragraph mentions a physical hazard that damages underwater machinery AND the daily financial cost of repair ships?",
                        "options": [
                            "Paragraph A",
                            "Paragraph B（同时包含 barnacles/sand blade corrosion 物理腐蚀 + £85,000 per day 维修船日租金！）",
                            "Paragraph A for hazard, Paragraph B for cost",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段信息密度极高：第二句 `Saltwater barnacles and abrasive sand trigger rapid blade corrosion` 命中水下机械物理损坏，第三句 `£85,000 per day` 命中日均维修船开支，双重铁证锁定 Paragraph B！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Repair divers are able to inspect underwater tidal turbines at any hour of the day.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": "B 段第二句明确限制了时间：`only during brief twenty-minute slack-water windows between tides`（仅能在潮汐间隙短短 20 分钟平潮期内检查），与 `at any hour of the day` 正面矛盾，选 FALSE！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Lunar tidal currents surge through narrow straits on a mathematically predictable timetable, "
                    "allowing grid operators to forecast electricity supply decades in advance."
                ),
                "evidencePhrase": "allowing grid operators to forecast electricity supply decades in advance",
                "statement": "Grid operators can accurately predict tidal power generation many years ahead of time.",
                "answer": "TRUE",
                "step1Hint": "核对证据短语里的『forecast... decades in advance』与题干『predict... many years ahead of time』！",
                "explanation": (
                    "完美同义复述！forecast = predict（预测），decades in advance = many years ahead of time（提前数十年/多年），选 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "庞大的钻探经费开支与严重的管道腐蚀仍然是阻碍地热普及的主要障碍。",
                "grammarHint": "并列名词短语作复数主语 + 系动词 remain + 表语 major obstacles deterring...",
                "chunks": [
                    "Massive drilling expenditure",
                    "and severe pipe corrosion",
                    "remain major obstacles",
                    "deterring widespread adoption",
                    "of geothermal turbines.",
                ],
                "distractorChunks": [
                    "originated in prototypes",
                    "unlike solar limitations",
                ],
                "fullSentence": "Massive drilling expenditure and severe pipe corrosion remain major obstacles deterring widespread adoption of geothermal turbines.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 段落细节配对 技巧", "Which paragraph contains NB more than once"],
    },

    # =========================================================================
    # L3.8 (Order 28) — 特殊配对题（六）人名/机构观点配对 Matching Features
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
        "star3Homework": "通关同义替换快反舱 Unit 7~8 + 熟记 24 个剑桥学者态度极性动词",
        "slides": [
            {
                "slideId": "L3.8_s1",
                "badge": "核心方法 1/3",
                "headline": "最爽的乱序提款机：先在全文把所有学者名字『一网打尽』！",
                "explanation": (
                    "人名/机构观点配对（`Match each statement with the correct researcher, A–D`）虽然也是乱序，但它是全卷定位最容易的题！"
                    "【考场铁律第一步】拿笔从第 1 段扫到最后一段，把名单里的 `Dr. Vance / Prof. Sato / Elena Rostova` **出现的所有位置一次性全画上大圈**！"
                    "切记：如果某位学者在 B 段和 E 段出现了两次，**第二次出现（尤其是带 `However, Sato cautions...` 处）往往才是真考点**！"
                ),
                "visualExample": {
                    "sentence": "While Dr. Vance advocates marine cloud brightening, Professor Sato remains sceptical about regional rainfall shifts.",
                    "highlights": [
                        {
                            "text": "Dr. Vance",
                            "role": "subject",
                            "label": "学者 A 铁锚（圈出名字，紧盯后面的正向态度动词 advocates！）",
                        },
                        {
                            "text": "advocates",
                            "role": "verb",
                            "label": "正向支持动词（倡导/主张 = supports / endorses）",
                        },
                        {
                            "text": "Professor Sato",
                            "role": "subject",
                            "label": "学者 B 铁锚（圈出名字，紧盯后面的负向质疑词 remains sceptical！）",
                        },
                        {
                            "text": "remains sceptical",
                            "role": "signal",
                            "label": "负向质疑信号（持怀疑态度 = doubts / questions）",
                        },
                    ],
                    "zhTranslation": "尽管万斯博士倡导海洋云层增亮技术，佐藤教授仍对区域降雨变化持怀疑态度。",
                },
                "quickCheck": {
                    "question": "你在 B 段圈出了某位教授做实验的单位和毕业院校，在 F 段又圈出了他说的『Yet this approach may disrupt monsoons』，哪处会出题？",
                    "options": [
                        "B 段的毕业院校和头衔介绍",
                        "F 段带转折与主观判断的观点句（Matching Features 专考学者的核心主张、质疑或警告！）",
                        "两处都不看，凭姓氏猜国家",
                    ],
                    "correctIndex": 1,
                    "why": "头衔和实验步骤只是背景铺垫，考官永远只把学者『引号内外的核心论断、批评或警告』改写成题干选项！",
                },
            },
            {
                "slideId": "L3.8_s2",
                "badge": "核心方法 2/3",
                "headline": "学者态度动词『红黑榜』：看清一个动词就排掉一半错项！",
                "explanation": (
                    "剑桥阅读专门用高阶学术态度动词来区分学者立场，必须形成一秒条件反射："
                    "【🟢 红榜 · 支持与肯定】`advocate`（倡导）、`endorse`（背书赞同）、`contend / maintain`（坚决主张）、`acknowledge`（承认）；"
                    "【🔴 黑榜 · 质疑与驳斥】`dispute / challenge`（反驳质疑）、`remain sceptical`（持怀疑态度）、`dismiss`（驳回不屑一顾）、`caution against`（警告切勿）！"
                ),
                "visualExample": {
                    "sentence": "Atmospheric chemist Clara Lin dismissed claims that sea-salt spraying could permanently replace carbon cuts.",
                    "highlights": [
                        {
                            "text": "Clara Lin",
                            "role": "subject",
                            "label": "定位人名铁锚",
                        },
                        {
                            "text": "dismissed",
                            "role": "verb",
                            "label": "强烈否定态度动词（直接驳斥/认为不值一提 = rejected completely）",
                        },
                        {
                            "text": "claims that sea-salt spraying could permanently replace carbon cuts",
                            "role": "object",
                            "label": "被驳斥的错误靶子（千万别反过来当成 Clara Lin 赞同的观点！）",
                        },
                    ],
                    "zhTranslation": "大气化学家克拉拉·林驳斥了『喷洒海盐能永久替代碳减排』的说法。",
                },
                "quickCheck": {
                    "question": "上句中 Clara Lin 的真实观点应该配下面哪一个题干陈述？",
                    "options": [
                        "Sea-salt spraying is a permanent substitute for reducing carbon emissions.（反了！这是她 dismissed 驳斥的靶子！）",
                        "Artificial cloud spraying cannot serve as a lasting alternative to cutting emissions.",
                        "Carbon emissions have already stopped rising in coastal cities.",
                    ],
                    "correctIndex": 1,
                    "why": "头号大坑预警！不认识 `dismissed（驳回/否定）` 的同学看到后面原词重现就会误选 A；认准黑榜否定动词 dismissed，就知道她认为『喷海盐绝不能永久替代减排』，秒选 B！",
                },
            },
            {
                "slideId": "L3.8_s3",
                "badge": "考场避坑 3/3",
                "headline": "三步极性配对法：先给题干标 `[+ / - / !]`，再按人名销账！",
                "explanation": (
                    "考场最省脑力的操作：不要按题号 19、20、21 去找人，而要**按你在文章里圈出的人名顺序（从 A 段学者到 F 段学者）反过来去题干销账**！"
                    "预先在题干前标好极性符号：`[+]` 赞美前景、`[-]` 批评缺陷、`[!]` 警告风险。"
                    "读完 A 段 Dr. Vance 的正向主张，直接只在标了 `[+]` 的两道题干里二选一，准确率飙升至 95%+！"
                ),
                "visualExample": {
                    "sentence": "Although early models achieved broad consensus, Dr. Patel cautions against deploying reflectors without international treaties.",
                    "highlights": [
                        {
                            "text": "broad consensus",
                            "role": "object",
                            "label": "群体共识词（广泛共识——非单个人名专属观点）",
                        },
                        {
                            "text": "Dr. Patel",
                            "role": "subject",
                            "label": "目标学者铁锚",
                        },
                        {
                            "text": "cautions against",
                            "role": "signal",
                            "label": " `[!]` 风险警告标志词（警告切勿 = warns of the danger of）",
                        },
                        {
                            "text": "deploying reflectors without international treaties",
                            "role": "object",
                            "label": "具体警告内容（在缺乏国际条约情况下部署反射装置）",
                        },
                    ],
                    "zhTranslation": "尽管早期模型达成了广泛共识，帕特尔博士仍警告切勿在缺乏国际条约的情况下部署反射装置。",
                },
                "quickCheck": {
                    "question": "题干：『Global legal agreements are essential before cooling technologies are put into practice.』应配给上句中的谁？",
                    "options": [
                        "Dr. Patel（cautions against deploying... without international treaties 正话反说 = 部署前必须先有国际法律协议！）",
                        "Early model designers（他们只对早期模型达成共识，未提国际条约）",
                        "无人提及（NOT GIVEN）",
                    ],
                    "correctIndex": 0,
                    "why": "`cautions against doing X without Y`（警告在没有 Y 的情况下切勿做 X）等价转换为 `Y is essential before X is put into practice`（实施 X 前必须先有 Y），精准配对 Dr. Patel！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "sceptical",
                "syllables": ["scep", "ti", "cal"],
                "morphemeTip": "scept(审视怀疑，美式拼 skeptical) + ical ➔ 持怀疑态度的（搭配 remain sceptical about = doubt）",
                "phonetic": "/ˈskeptɪkl/",
                "pos": "adj.",
                "zh": "持怀疑态度的，多疑的",
            },
            {
                "word": "advocate",
                "syllables": ["ad", "vo", "cate"],
                "morphemeTip": "ad(加强) + voc(发声呼吁，同 voice) + ate ➔ 公开呼吁支持，即『倡导、拥护』",
                "phonetic": "/ˈædvəkeɪt/",
                "pos": "v.",
                "zh": "倡导，主张；n. 拥护者",
            },
            {
                "word": "dispute",
                "syllables": ["dis", "pute"],
                "morphemeTip": "dis(不同意) + pute(思考计算) ➔ 对某结论提出异议、反驳（常替换 question / challenge）",
                "phonetic": "/dɪˈspjuːt/",
                "pos": "v.",
                "zh": "对……提出异议，反驳；n. 争端",
            },
            {
                "word": "contend",
                "syllables": ["con", "tend"],
                "morphemeTip": "con(全力) + tend(伸展抗争) ➔ 在学术辩论中据理力争地『声称、坚决主张』（= argue firmly）",
                "phonetic": "/kənˈtend/",
                "pos": "v.",
                "zh": "声称，主张，据理力争",
            },
            {
                "word": "caution",
                "syllables": ["cau", "tion"],
                "morphemeTip": "caut(小心戒备) + ion ➔ 作动词『警告、告诫』（caution against doing = 警告切勿做）",
                "phonetic": "/ˈkɔːʃn/",
                "pos": "v.",
                "zh": "警告，告诫；n. 谨慎",
            },
            {
                "word": "consensus",
                "syllables": ["con", "sen", "sus"],
                "morphemeTip": "con(共同) + sens(感觉看法) + us ➔ 全体学者达成一致看法，即『共识』（搭配 reach a consensus）",
                "phonetic": "/kənˈsensəs/",
                "pos": "n.",
                "zh": "共识，一致意见",
            },
            {
                "word": "dismiss",
                "syllables": ["dis", "miss"],
                "morphemeTip": "dis(打发走) + miss(送) ➔ 把对方的观点直接打发掉，即『驳回、认为不值一提』（= reject）",
                "phonetic": "/dɪsˈmɪs/",
                "pos": "v.",
                "zh": "对……不予理会，驳回；解雇",
            },
            {
                "word": "endorse",
                "syllables": ["en", "dorse"],
                "morphemeTip": "en(在上面) + dorse(支票背面签字背书) ➔ 公开赞同、正式支持某项提议（= back / approve）",
                "phonetic": "/ɪnˈdɔːs/",
                "pos": "v.",
                "zh": "赞同，支持，背书",
            },
        ],
        "microReading": {
            "title": "学者交锋：海洋云层增亮降温工程（Debating Marine Cloud Brightening）",
            "segments": [
                {"text": "Oceanographer Leo Vance", "grammarRole": "subject"},
                {"text": "continues to advocate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "advocate"},
                {"text": "spraying fine seawater mist", "grammarRole": "object"},
                {"text": "to brighten low clouds over coral reefs.", "grammarRole": "modifier"},
                {"text": "Several reef biologists", "grammarRole": "subject"},
                {"text": "openly endorse", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "endorse"},
                {"text": "his local cooling trials", "grammarRole": "object"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "contend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contend"},
                {"text": "that shading reefs buys vital decades.", "grammarRole": "object"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "climatologist Kenji Sato", "grammarRole": "subject"},
                {"text": "remains deeply sceptical,", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "sceptical"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "his simulations dispute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dispute"},
                {"text": "whether regional misting stays harmless.", "grammarRole": "object"},
                {"text": "Meanwhile,", "grammarRole": "modifier"},
                {"text": "UN advisers refuse to dismiss", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dismiss"},
                {"text": "drought risks,", "grammarRole": "object"},
                {"text": "so they caution", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "caution"},
                {"text": "against scaling up before global consensus emerges.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "consensus"},
            ],
            "fullZhTranslation": (
                "海洋学家利奥·万斯继续倡导喷洒细微海水雾滴，以增亮珊瑚礁上空的低云。多位珊瑚礁生物学家公开支持他的局部降温试验，"
                "并坚决主张为珊瑚礁遮阴能争取宝贵的几十年时间。然而，气候学家佐藤健二仍深表怀疑，他的模拟结果对区域喷雾是否无害提出了异议。"
                "与此同时，联合国顾问拒绝忽视干旱风险，因此警告在全球共识达成之前切勿盲目扩大规模。"
            ),
            "comprehensionCheck": {
                "question": "按照人名观点配对规则，陈述『Temporary reef cooling can win precious time for marine ecosystems』应配给谁？",
                "options": [
                    "Kenji Sato（他持 sceptical 怀疑态度并质疑安全性）",
                    "Reef biologists（他们 endorse 降温试验并 contend that shading reefs buys vital decades！）",
                    "UN advisers（他们 caution against 全球共识达成前盲目扩建）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "锁死态度动词 `contend that shading reefs buys vital decades`（主张为珊瑚遮阴能赢得宝贵数十年）= `win precious time`，精准匹配 Reef biologists！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 学者态度极性动词四连配",
                "pairs": [
                    {
                        "stem": "publicly endorse the plan",
                        "paraphrase": "express official support for the scheme",
                        "zh": "公开支持赞同该计划",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "remain sceptical about",
                        "paraphrase": "voice lingering scepticism over",
                        "zh": "对……保持怀疑（系表 ⇄ 动宾名词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "dismiss the hypothesis",
                        "paraphrase": "reject the theory as unconvincing",
                        "zh": "驳回该假说 / 认为该理论缺乏说服力而拒绝",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "droughts, floods, and monsoon shifts",
                        "paraphrase": "unintended climatic disruptions",
                        "zh": "干旱、洪涝与季风偏移 ➔ 意外气候紊乱",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【学者态度排雷】在下面句子中，请点击选出直接暴露学者『强烈否定后面那个观点』的 1 个核心态度动词与 1 个被否定的名词外壳（共 2 个词）：",
                "tokens": [
                    "Professor",
                    "Novak",
                    "firmly",
                    "dismissed",
                    "assertions",
                    "that",
                    "artificial",
                    "reefs",
                    "restore",
                    "deep-sea",
                    "biodiversity.",
                ],
                "targetIndices": [3, 4],
                "explanation": (
                    "火眼金睛！`dismissed assertions（驳斥了……的断言）` 彻底反转了后面 that 从句的极性——说明 Novak 教授坚决【不认为】人工鱼礁能恢复深海生物多样性！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "Matching Features 人名观点配对靶场：史前巨兽灭绝之争（Megafauna Extinction Debate）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Why did giant wombats and marsupial lions vanish across Australia forty-five thousand years ago? "
                            "Palaeontologist Dr. Marcus Webb contends that newly arrived human hunters triggered a rapid blitzkrieg, "
                            "pointing out that extinction dates coincide closely with ancient charcoal campfires. By contrast, "
                            "geologist Dr. Hannah Cole disputes this overkill thesis, noting that fossil sites contain remarkably few "
                            "spear-marked bones to prove widespread hunting."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "A third perspective comes from Melbourne botanist Professor Priya Nair, who strongly cautions against blaming any single historical culprit. "
                            "While she readily acknowledges small-scale human hunting around shrinking inland waterholes, Nair argues that relentless "
                            "continental aridification gradually turned lush eucalyptus woodlands into barren scrub desert, starving giant herbivore herds first. "
                            "Today, growing international archaeological consensus openly endorses Nair's combined climate-and-human pressure model over older single-cause explanations."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "Matching Features — 人名观点配对 1",
                        "prompt": "Which researcher argues that physical fossil evidence is too scarce to confirm mass human hunting?",
                        "options": [
                            "Dr. Marcus Webb",
                            "Dr. Hannah Cole",
                            "Professor Priya Nair",
                        ],
                        "correctIndex": 1,
                        "explanation": "圈出 A 段末句 `Dr. Hannah Cole`：她 `disputes this overkill thesis, noting that fossil sites contain remarkably few spear-marked bones`（带矛痕骨骼化石极少，不足以证实大规模捕猎），秒配 Dr. Hannah Cole！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Matching Features — 人名观点配对 2",
                        "prompt": "Which researcher warns that attributing the extinction to just one factor is misguided?",
                        "options": [
                            "Dr. Marcus Webb",
                            "Dr. Hannah Cole",
                            "Professor Priya Nair",
                        ],
                        "correctIndex": 2,
                        "explanation": "圈出 B 段首句 `Professor Priya Nair`：`who cautions against blaming any single culprit`（警告切勿归咎于单一元凶）= `attributing the extinction to just one factor is misguided`！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN（学者共识核对）",
                        "prompt": "Most contemporary archaeologists now support Dr. Marcus Webb's single-cause hunting theory.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": "B 段末句明确写明 `growing archaeological consensus endorses Nair's combined climate-and-human pressure model`（学界共识支持的是 Nair 的气候+人类双重模型，而非 Webb 的单一捕猎论），正面冲突选 FALSE！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "While she acknowledges small-scale human hunting around shrinking waterholes, Nair argues that relentless "
                    "continental aridification starved herbivore herds first."
                ),
                "evidencePhrase": "she acknowledges small-scale human hunting around shrinking waterholes",
                "statement": "Professor Nair completely denies that early humans hunted any megafauna near waterholes.",
                "answer": "FALSE",
                "step1Hint": "看让步从句里 Nair 的态度动词『acknowledges（承认）』，对比题干『completely denies（完全否认）』！",
                "explanation": (
                    "精准识破极端态度偷换！Nair 明确 `acknowledges small-scale human hunting`（承认水坑周边存在小规模人类捕猎），"
                    "题干说她 `completely denies`（彻底否认任何捕猎），正面打脸选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管数位生物学家支持局部降温试验，气候学家仍对其长期风险深表怀疑。",
                "grammarHint": "While 让步状语从句 + 主句系表结构 remain deeply sceptical about...",
                "chunks": [
                    "While several biologists",
                    "endorse local cooling trials,",
                    "climatologists remain",
                    "deeply sceptical about",
                    "their long-term risks.",
                ],
                "distractorChunks": [
                    "dismissed consensus",
                    "advocating without caution",
                ],
                "fullSentence": "While several biologists endorse local cooling trials, climatologists remain deeply sceptical about their long-term risks.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 人名观点配对 态度词", "IELTS reading matching features researchers"],
    },

    # =========================================================================
    # L3.9 (Order 29) — 选择题（七）阅读单选题（MCQ）：题干定位与三大毒选项排雷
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
        "slides": [
            {
                "slideId": "L3.9_s1",
                "badge": "核心方法 1/3",
                "headline": "阅读单选第一戒律：先锁原文靶区，绝不先读 A/B/C/D 选项！",
                "explanation": (
                    "为什么你做阅读四选一（MCQ）越读越晕？因为四个选项里有 3 个是考官精心编造的假话！你先把 3 句假话读进脑子，回原文看啥都像对的！"
                    "【满分作战顺序】：① **只读题干**（经常直接写明 `In the third paragraph...` 且 100% 按顺序出题）；"
                    "② 回该段用题干锚点锁死那 **1~2 句答案句**，先自己在心里读懂原文在说啥；"
                    "③ 最后拿着原文意思去 A/B/C/D 里找那个穿了同义替换马甲的真命天子！"
                ),
                "visualExample": {
                    "sentence": "Modern engineers initially overlooked tiny white lime clasts in Roman concrete, dismissing them as sloppy mixing.",
                    "highlights": [
                        {
                            "text": "Modern engineers",
                            "role": "subject",
                            "label": "题干定位主语（现代工程师）",
                        },
                        {
                            "text": "initially overlooked",
                            "role": "verb",
                            "label": "时间+动作锚点（起初忽视了 = failed to recognise at first）",
                        },
                        {
                            "text": "tiny white lime clasts",
                            "role": "object",
                            "label": "二级具体铜锚（微小的白色石灰碎屑）",
                        },
                        {
                            "text": "dismissing them as sloppy mixing",
                            "role": "modifier",
                            "label": "核心原因答案区（误以为它们只是搅拌粗糙的失误！）",
                        },
                    ],
                    "zhTranslation": "现代工程师起初忽视了古罗马混凝土中微小的白色石灰碎屑，认为那不过是搅拌粗糙的产物。",
                },
                "quickCheck": {
                    "question": "题干问：『Why did modern engineers pay little attention to white lime clasts at first?』对照上句应选？",
                    "options": [
                        "They assumed the particles resulted from careless preparation.",
                        "The white lime clasts were too microscopic to detect without lasers.",
                        "Roman builders routinely hid the recipe from foreign engineers.",
                    ],
                    "correctIndex": 0,
                    "why": "先读懂原文末半句 `dismissing them as sloppy mixing`（以为是粗糙草率的搅拌），再对选项：`assumed... resulted from careless preparation`（认为是粗心制备所致）完美同义换装！",
                },
            },
            {
                "slideId": "L3.9_s2",
                "badge": "核心方法 2/3",
                "headline": "解剖考官三大毒选项：原词杂糅、频率篡改与无端比较！",
                "explanation": (
                    "当你二选一纠结时，拿放大镜照这三个考官万年造假模具："
                    "①【原词拼贴杂糅（最毒！）】把定位句上半句的词 A 和下一句的词 B 原封不动抄进同一个选项，中间硬塞一个错误的 `caused / prevented`；"
                    "②【频率程度偷换】原文写 `sporadic / occasional`（零星偶尔），选项偷换成 `routinely / consistently`（常规一贯）；"
                    "③【主宾颠倒或未提及比较】选项里突然冒出 `more durable than steel`，原文压根没提钢材！"
                ),
                "visualExample": {
                    "sentence": "When seawater enters sporadic micro-cracks, these lime clasts dissolve and recrystallise, sealing the gap automatically.",
                    "highlights": [
                        {
                            "text": "sporadic micro-cracks",
                            "role": "object",
                            "label": "频率限定词（零星偶发的微裂纹——严防选项改成 routine collapses！）",
                        },
                        {
                            "text": "these lime clasts",
                            "role": "subject",
                            "label": "化学机制核心主语（这些石灰碎屑）",
                        },
                        {
                            "text": "dissolve and recrystallise",
                            "role": "verb",
                            "label": "核心自愈机制谓语",
                        },
                        {
                            "text": "sealing the gap automatically",
                            "role": "modifier",
                            "label": "真实结果（自动封堵裂缝 = self-healing mechanism）",
                        },
                    ],
                    "zhTranslation": "当海水渗入零星的微裂纹时，这些石灰碎屑会溶解并重新结晶，从而自动封堵缝隙。",
                },
                "quickCheck": {
                    "question": "针对上句，为什么干扰项『Seawater routinely dissolves entire Roman piers through wide cracks』必错？",
                    "options": [
                        "它连犯两罪：把零星微裂纹 sporadic micro-cracks 夸大成常规宽缝 routinely... wide，且把『石灰碎屑溶解自愈』嫁接成了『整座码头被海水溶解摧毁』！",
                        "因为原文没有出现 seawater 和 dissolve 这两个词",
                        "其实这个选项是对的，因为原词最多",
                    ],
                    "correctIndex": 0,
                    "why": "这就是典型的『原词拼贴杂糅 + 频率程度夸大』毒选项！虽然 seawater 和 dissolve 全是原文原词，但主宾关系与最终结果完全反了！",
                },
            },
            {
                "slideId": "L3.9_s3",
                "badge": "考场避坑 3/3",
                "headline": "第 40 题全文主旨/作者意图单选：紧盯首尾段与作者语气！",
                "explanation": (
                    "每篇阅读最后一题常问 `What is the writer's main purpose in this passage?` 或 `Which would be the best title?`："
                    "① 排除只涵盖最后一段的【收尾局部项】；"
                    "② 严查【首词动词调性】：剑桥科普文 85% 是客观中立的 `To account for / To illustrate how...`（解释/阐明……机制），"
                    "如果选项开头是极端情绪词 `To condemn / To exaggerate / To demand immediate bans`（谴责/夸大/要求立刻禁止），除非全文在骂街，否则直接秒杀排除！"
                ),
                "visualExample": {
                    "sentence": "Researchers now attribute the endurance of Roman harbours to this subtle self-healing mechanism rather than sheer wall thickness.",
                    "highlights": [
                        {
                            "text": "Researchers",
                            "role": "subject",
                            "label": "主语",
                        },
                        {
                            "text": "attribute",
                            "role": "verb",
                            "label": "核心归因动词（attribute A to B = 把 A 归因于 B）",
                        },
                        {
                            "text": "this subtle self-healing mechanism",
                            "role": "modifier",
                            "label": "全文核心谜底（这种精妙的自愈化学机制）",
                        },
                        {
                            "text": "rather than sheer wall thickness",
                            "role": "signal",
                            "label": "被推翻的流行误解（而非单纯靠墙体够厚）",
                        },
                    ],
                    "zhTranslation": "研究人员如今将古罗马海港的持久寿命归因于这种精妙的自愈机制，而非单纯的墙体厚度。",
                },
                "quickCheck": {
                    "question": "假如全文围绕『揭开古罗马海港混凝土千年不倒的自愈化学奥秘、纠正旧误解』展开，最佳全文标题单选是？",
                    "options": [
                        "Why modern coastal harbours should be demolished immediately（极端呼吁词，跑题！）",
                        "Uncovering the hidden chemical secret behind durable Roman concrete（客观精准概括全文核心谜底！）",
                        "A biography of famous Roman military emperors（无中生有大帽子！）",
                    ],
                    "correctIndex": 1,
                    "why": "B 项既有客观探究调性 `Uncovering the hidden chemical secret`，又精准锁住全文主角 `durable Roman concrete`，不偏不倚正中靶心！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "misconception",
                "syllables": ["mis", "con", "cep", "tion"],
                "morphemeTip": "mis(错误) + concep(观念理解) + tion ➔ 普遍流传的『错误观念、误解』（单选高频词，= false belief）",
                "phonetic": "/ˌmɪskənˈsepʃn/",
                "pos": "n.",
                "zh": "误解，错误观念",
            },
            {
                "word": "attribute",
                "syllables": ["at", "trib", "ute"],
                "morphemeTip": "at(归向) + trib(赋予) + ute ➔ attribute A to B 把果 A 归因于因 B（单选因果题必考搭配！）",
                "phonetic": "/əˈtrɪbjuːt/",
                "pos": "v.",
                "zh": "把……归因于；n. 属性",
            },
            {
                "word": "routinely",
                "syllables": ["rou", "tine", "ly"],
                "morphemeTip": "routine(日常惯例) + ly ➔ 常规地、习以为常地（单选干扰项最爱拿它篡改原文的 occasionally！）",
                "phonetic": "/ruːˈtiːnli/",
                "pos": "adv.",
                "zh": "常规地，例行公事地",
            },
            {
                "word": "sporadic",
                "syllables": ["spo", "rad", "ic"],
                "morphemeTip": "spor(零星撒播，同 spore 孢子) + adic ➔ 零星散发的、偶发的（常替换 occasional / infrequent）",
                "phonetic": "/spəˈrædɪk/",
                "pos": "adj.",
                "zh": "零星的，偶发的，断断续续的",
            },
            {
                "word": "overlook",
                "syllables": ["o", "ver", "look"],
                "morphemeTip": "目光从头顶(over)越过去没看见(look) ➔ 忽略、忽视某关键因素（常替换 fail to notice / neglect）",
                "phonetic": "/ˌəʊvəˈlʊk/",
                "pos": "v.",
                "zh": "忽视，忽略；俯瞰",
            },
            {
                "word": "mechanism",
                "syllables": ["mech", "a", "nism"],
                "morphemeTip": "mechan(机械原理) + ism ➔ 生物或化学内部的『运作机制、机理』",
                "phonetic": "/ˈmekənɪzəm/",
                "pos": "n.",
                "zh": "机制，机理，机械装置",
            },
            {
                "word": "subtle",
                "syllables": ["sub", "tle"],
                "morphemeTip": "注意字母 b 不发音(/ˈsʌtl/)！➔ 微妙的、精细不易察觉的",
                "phonetic": "/ˈsʌtl/",
                "pos": "adj.",
                "zh": "微妙的，精妙的，不易察觉的",
            },
            {
                "word": "exaggerate",
                "syllables": ["ex", "ag", "ger", "ate"],
                "morphemeTip": "ex(超出) + agger(堆积放大) + ate ➔ 夸大、言过其实（单选作者态度排除项常客，= overstate）",
                "phonetic": "/ɪɡˈzædʒəreɪt/",
                "pos": "v.",
                "zh": "夸大，夸张",
            },
        ],
        "microReading": {
            "title": "古罗马海港混凝土千年自愈之谜（Self-Healing Roman Concrete）",
            "segments": [
                {"text": "A popular misconception", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "misconception"},
                {"text": "claims", "grammarRole": "verb"},
                {"text": "that ancient Roman seawalls survived solely through volcanic ash.", "grammarRole": "object"},
                {"text": "For decades,", "grammarRole": "modifier"},
                {"text": "chemists", "grammarRole": "subject"},
                {"text": "tended to overlook", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overlook"},
                {"text": "white lime speckles", "grammarRole": "object"},
                {"text": "embedded inside harbour piers,", "grammarRole": "modifier"},
                {"text": "assuming builders routinely mixed mortar poorly.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "routinely"},
                {"text": "Without trying to exaggerate,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "exaggerate"},
                {"text": "MIT researchers", "grammarRole": "subject"},
                {"text": "now attribute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "attribute"},
                {"text": "this extreme longevity", "grammarRole": "object"},
                {"text": "to a subtle hot-mixing mechanism", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "mechanism"},
                {"text": "that heals sporadic wave cracks", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "sporadic"},
                {"text": "through subtle mineral regrowth.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subtle"},
            ],
            "fullZhTranslation": (
                "一种普遍的误解认为，古罗马海堤仅靠火山灰才得以留存至今。几十年来，化学家们往往忽视了嵌在海港桥墩内的白色石灰斑点，"
                "以为工匠们惯常搅拌砂浆不均。毫不夸张地说，麻省理工学院的研究人员如今将这种超长寿命归因于一种精妙的热拌机制——"
                "它能通过微妙的矿物再结晶修复零星的海浪裂纹。"
            ),
            "comprehensionCheck": {
                "question": "单选题：According to MIT researchers, what enables Roman harbour piers to endure for centuries?",
                "options": [
                    "Roman builders routinely avoided using lime speckles in volcanic mortar.（与原文完全颠倒！）",
                    "A chemical process formed during hot mixing allows minor cracks to repair themselves.（精准同义转换！）",
                    "Chemists exaggerated the role of seawater waves in damaging modern piers.（原词乱拼杂糅！）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "锁死末句 `attribute this extreme longevity to a subtle hot-mixing mechanism that heals sporadic wave cracks through subtle mineral regrowth`："
                    "`endure for centuries` = `extreme longevity`，`repair themselves` = `heals sporadic wave cracks`，B 项零瑕疵胜出！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 单选题正确项同义换装四连配",
                "pairs": [
                    {
                        "stem": "tended to overlook",
                        "paraphrase": "failed to pay attention to",
                        "zh": "往往忽视了 / 未能留意到",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "popular misconception",
                        "paraphrase": "widespread mistaken belief",
                        "zh": "普遍的误解 / 广泛流传的错误看法",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "attribute durability to lime",
                        "paraphrase": "the attribution of longevity to calcium",
                        "zh": "将耐久性归因于石灰（动宾 ⇄ 名词化）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "sporadic hairline fractures",
                        "paraphrase": "occasional minor cracks",
                        "zh": "零星的发丝状细微裂纹 ➔ 偶发小裂缝",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【单选审题抓核】在只读题干不看选项阶段，请点击下面题干中帮你回原文定位的『1 个大写机构铁锚』和决定提问方向的『1 个归因核心动词』（共 2 个词）：",
                "tokens": [
                    "To",
                    "what",
                    "do",
                    "MIT",
                    "scientists",
                    "attribute",
                    "the",
                    "remarkable",
                    "survival",
                    "of",
                    "Roman",
                    "piers?",
                ],
                "targetIndices": [3, 5],
                "explanation": (
                    "快准狠！大写缩写 `MIT` 帮你在段落里 1 秒锁句，动词 `attribute（把……归因于 to）` 提示你去抓原文 `attribute... to...` 介词 `to` 后面的真正原因！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "阅读单选题（MCQ）排雷微靶场：沙漠甲虫集水仿生学（Namib Beetle Biomimicry）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Across the rainless Namib Desert, darkling beetles survive by harvesting dawn coastal fog on their wing shells. "
                            "Early textbook authors held a popular misconception that the beetle's shell was uniformly water-repellent. "
                            "Under electron microscopes, however, zoologist Andrew Parker discovered a subtle patchwork mechanism: "
                            "microscopic hydrophilic bumps attract tiny fog droplets until they grow heavy enough to roll down waxy, "
                            "water-repellent channels straight into the insect's mouth."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Inspired by Parker's findings, materials scientists coated roof meshes in rural Chile with alternating "
                            "water-loving and waxy polymers. While conventional nylon nets lost half their trapped mist to strong winds, "
                            "the biomimetic coating tripled daily freshwater yields during sporadic autumn fogs. Nevertheless, researchers "
                            "caution not to exaggerate immediate commercial prospects, because intense ultraviolet sunlight gradually degrades "
                            "the waxy polymer layer within eighteen months."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "Single MCQ — 细节机制单选",
                        "prompt": "What did Andrew Parker's microscope study reveal about the Namib beetle's shell?",
                        "options": [
                            "Its entire surface repels fog droplets equally in strong winds.",
                            "It combines contrasting surface textures to capture and guide water.",
                            "It absorbs rainwater directly into the beetle's bloodstream.",
                        ],
                        "correctIndex": 1,
                        "explanation": "A 项是首句被推翻的 `popular misconception`（旧靶子陷阱）；B 项精准改写 A 段末句 `a subtle patchwork mechanism: microscopic hydrophilic bumps attract... roll down waxy, water-repellent channels`（亲水凸起+疏水蜡质沟槽两种相反表面纹理协同集水导流）！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Single MCQ — 局限原因单选",
                        "prompt": "Why do scientists warn against overstating the near-term commercial use of biomimetic roof meshes?",
                        "options": [
                            "Conventional nylon nets routinely collect three times more water in autumn.",
                            "Chilean villagers were reluctant to drink water harvested from coastal mist.",
                            "Harsh solar radiation breaks down the special coating in less than two years.",
                        ],
                        "correctIndex": 2,
                        "explanation": "锁死 B 段末句 `caution not to exaggerate immediate commercial prospects, because intense ultraviolet sunlight gradually degrades the waxy polymer layer within eighteen months`：`overstating` = `exaggerate`，`harsh solar radiation` = `intense ultraviolet sunlight`，`breaks down... in less than two years` = `degrades... within eighteen months`！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Single MCQ — 作者全文意图单选",
                        "prompt": "What is the writer's main purpose in this passage?",
                        "options": [
                            "To explain a natural water-harvesting mechanism and its engineering adaptation",
                            "To urge governments to ban conventional nylon fog nets across South America",
                            "To prove that desert insects face imminent extinction from ultraviolet light",
                        ],
                        "correctIndex": 0,
                        "explanation": "A 段揭示甲虫集水自然机理（natural mechanism），B 段展示仿生涂层工程应用与改进空间（engineering adaptation），第 1 项客观全面；B、C 均为极端呼吁与原词张冠李戴毒项！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "While conventional nylon nets lost half their trapped mist to strong winds, "
                    "the biomimetic coating tripled daily freshwater yields during sporadic autumn fogs."
                ),
                "evidencePhrase": "tripled daily freshwater yields during sporadic autumn fogs",
                "statement": "Autumn fogs occur routinely every single morning at the Chilean test site.",
                "answer": "FALSE",
                "step1Hint": "盯紧证据短语里的频率形容词『sporadic（零星偶发的）』与题干『routinely every single morning（每天早上常规出现）』！",
                "explanation": (
                    "单选与判断通用的频率偷换必杀技！原文明确限定是 `sporadic autumn fogs`（零星断续的秋雾），与 `routinely every single morning` 正面冲突，选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "研究人员将该海港的非凡耐久性归因于一种能修复零星裂纹的精妙机制。",
                "grammarHint": "attribute A to B 核心归因框架 + that 定语从句修饰 mechanism。",
                "chunks": [
                    "Researchers attribute",
                    "the harbour's remarkable durability",
                    "to a subtle mechanism",
                    "that heals",
                    "sporadic cracks.",
                ],
                "distractorChunks": [
                    "routinely overlooked",
                    "popular misconceptions",
                ],
                "fullSentence": "Researchers attribute the harbour's remarkable durability to a subtle mechanism that heals sporadic cracks.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 单选题 干扰项排除技巧", "IELTS reading multiple choice traps"],
    },

    # =========================================================================
    # L3.10 (Order 30) — 组合题（八）阅读多选题（5选2）与句首配对句尾题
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
        "slides": [
            {
                "slideId": "L3.10_s1",
                "badge": "核心方法 1/3",
                "headline": "阅读五选二多选题（Choose TWO letters）：锁局部靶区 + 抓并列信号！",
                "explanation": (
                    "阅读 5 选 2（如 `Which TWO benefits of urban micro-forests are mentioned by the writer?`）千万别全篇大海捞针！"
                    "①【高度集中律】90% 的阅读多选题答案都集中在**同一个长段落或相邻两段**内；"
                    "②【并列路标律】一旦用题干核心名词（如 `benefits of micro-forests`）找到第 1 个好处，眼睛立刻往后扫 `In addition / Furthermore / A second advantage / simultaneously / complement`——第 2 个正确答案一定紧跟在并列连接词后面！"
                ),
                "visualExample": {
                    "sentence": "Dense Miyawaki micro-forests alleviate summer heat islands and simultaneously act as natural acoustic barriers.",
                    "highlights": [
                        {
                            "text": "Dense Miyawaki micro-forests",
                            "role": "subject",
                            "label": "多选题干定位主语（密集的宫崎微型森林）",
                        },
                        {
                            "text": "alleviate summer heat islands",
                            "role": "verb",
                            "label": "第 1 个入选答案（缓解夏季热岛效应 = lower local urban temperatures）",
                        },
                        {
                            "text": "and simultaneously",
                            "role": "signal",
                            "label": "黄金并列路标（提示第 2 个并列优势马上登场！）",
                        },
                        {
                            "text": "act as natural acoustic barriers",
                            "role": "object",
                            "label": "第 2 个入选答案（充当天然隔音屏障 = reduce traffic noise）",
                        },
                    ],
                    "zhTranslation": "密集的宫崎微型森林能缓解夏季热岛效应，同时充当天然的隔音屏障。",
                },
                "quickCheck": {
                    "question": "对照上句，若五选二问『Which TWO environmental benefits of Miyawaki micro-forests are stated?』，哪两项入选？",
                    "options": [
                        "Cooling overheated city districts 与 Blocking nearby noise pollution",
                        "Generating timber export revenue 与 Replacing suburban farmland",
                        "Eliminating winter snowstorms 与 Attracting rare desert reptiles",
                    ],
                    "correctIndex": 0,
                    "why": "`alleviate summer heat islands` 同义转换为 `Cooling overheated city districts`，并列词 `and simultaneously` 后的 `natural acoustic barriers` 转换为 `Blocking nearby noise pollution`，一箭双雕！",
                },
            },
            {
                "slideId": "L3.10_s2",
                "badge": "核心方法 2/3",
                "headline": "句首配句尾（Matching Sentence Endings）：句首 100% 顺序定位！",
                "explanation": (
                    "看到 4 个半截句首（Q23–26）配 7 个乱序句尾（A–G）别慌，它遵守一条救命铁律："
                    "**题干句首（Q23–26）严格按照原文先后顺序出题！只有选项箱里的句尾（A–G）是乱序的！**"
                    "【标准 SOP】：绝不要先背 A–G 七个尾巴！直接划 Q23 句首里的铁锚回原文锁死那句话，读懂原文下半句讲什么，再去 A–G 里挑同义改写的尾巴！"
                ),
                "visualExample": {
                    "sentence": "Planting single-species pine monocultures proved detrimental because bark beetles could wipe out entire plots.",
                    "highlights": [
                        {
                            "text": "Planting single-species pine monocultures",
                            "role": "subject",
                            "label": "对应题干句首 Q23（Planting forests with only one tree species...）",
                        },
                        {
                            "text": "proved detrimental",
                            "role": "verb",
                            "label": "负面极性谓语（被证明是有害的）",
                        },
                        {
                            "text": "because bark beetles could wipe out entire plots",
                            "role": "modifier",
                            "label": "原文真实尾巴（因为树皮甲虫能摧毁整片林地 ➔ 去 A-G 找病虫害脆弱性！）",
                        },
                    ],
                    "zhTranslation": "种植单一树种的松树纯林被证明是有害的，因为树皮甲虫可能毁掉整片林地。",
                },
                "quickCheck": {
                    "question": "句首 Q23 写：『Relying on single-species tree plantations...』，锁定上面原文后，该选哪个句尾？",
                    "options": [
                        "A. complemented native wildflower meadows in city parks.（极性相反，夸成了正面互补！）",
                        "B. left the woodland highly vulnerable to devastating insect outbreaks.（完美同义转换原文后半句！）",
                        "C. remained economically viable without municipal water pipes.（无中生有！）",
                    ],
                    "correctIndex": 1,
                    "why": "原文 `proved detrimental because bark beetles could wipe out entire plots` 完美换装为 `left the woodland highly vulnerable to devastating insect outbreaks`（使林地极易遭受毁灭性虫害）！",
                },
            },
            {
                "slideId": "L3.10_s3",
                "badge": "考场避坑 3/3",
                "headline": "句尾配对头号陷阱：『移花接木（偷把下一句的尾巴塞给上一句主语）』！",
                "explanation": (
                    "考官在设计多出来的 3 个废句尾（干扰项）时，绝不会凭空瞎编，而是把原文【紧挨着的下一句主语干的事】抄成句尾选项，诱骗只扫原词不看主谓归属的粗心考生！"
                    "【双剪枝验算】选定句尾拼成完整句子后，必须核查：① 语法与因果极性是否通顺；② 这个动作到底是不是【当前句首那个主语】干的！"
                ),
                "visualExample": {
                    "sentence": "Deep mulch layers retain soil moisture, whereas thorny perimeter shrubs act as a deterrent against vandalism.",
                    "highlights": [
                        {
                            "text": "Deep mulch layers",
                            "role": "subject",
                            "label": "主语 A（厚覆盖物层 ➔ 职责是锁住水分 retain soil moisture）",
                        },
                        {
                            "text": "whereas",
                            "role": "signal",
                            "label": "主语切换分界线（千万别把后面的尾巴张冠李戴给主语 A！）",
                        },
                        {
                            "text": "thorny perimeter shrubs",
                            "role": "subject",
                            "label": "主语 B（带刺的外围灌木）",
                        },
                        {
                            "text": "act as a deterrent against vandalism",
                            "role": "verb",
                            "label": "主语 B 的专属尾巴（充当防止人为破坏的威慑屏障）",
                        },
                    ],
                    "zhTranslation": "厚厚的护根覆盖层能锁住土壤水分，而带刺的外围灌木则起到防止人为蓄意破坏的威慑作用。",
                },
                "quickCheck": {
                    "question": "如果题干句首是『Spreading thick mulch over the soil...（铺设厚土壤覆盖层……）』，为什么不能选句尾『discourages vandals from entering the plot』？",
                    "options": [
                        "因为防破坏（deterrent against vandalism）是 whereas 后面『带刺灌木（thorny shrubs）』干的事，考官故意移花接木偷换了主语！",
                        "因为 vandals 和 vandalism 不是同根词",
                        "其实可以选，因为都在同一句话里",
                    ],
                    "correctIndex": 0,
                    "why": "同一长句里 `whereas` 前后有两个不同主语！铺覆盖层的真尾巴只能是 `helps prevent water evaporation from the ground`，选防破坏就掉进了考官的移花接木陷阱！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "simultaneous",
                "syllables": ["si", "mul", "ta", "ne", "ous"],
                "morphemeTip": "simult(同时，同 same) + aneous ➔ 同时发生的、同步进行的（多选题高频并列信号！）",
                "phonetic": "/ˌsɪmlˈteɪniəs/",
                "pos": "adj.",
                "zh": "同时发生的，同步的",
            },
            {
                "word": "complement",
                "syllables": ["com", "ple", "ment"],
                "morphemeTip": "com(共同) + ple(填满完整，注意是 e 不是 i！compliment 才是赞美) ➔ 相辅相成、补充完善",
                "phonetic": "/ˈkɒmplɪment/",
                "pos": "v.",
                "zh": "补充，与……相辅相成",
            },
            {
                "word": "detrimental",
                "syllables": ["det", "ri", "men", "tal"],
                "morphemeTip": "de(磨掉变坏) + triment(磨损) + al ➔ 有害的、不利的（阅读写作王牌词，搭配 detrimental to = harmful to）",
                "phonetic": "/ˌdetrɪˈmentl/",
                "pos": "adj.",
                "zh": "有害的，不利的",
            },
            {
                "word": "alleviate",
                "syllables": ["al", "le", "vi", "ate"],
                "morphemeTip": "al + levi(变轻，同 elevator 电梯举起) + ate ➔ 使痛苦、拥堵或高温减轻，即『缓解、减轻』",
                "phonetic": "/əˈliːvieɪt/",
                "pos": "v.",
                "zh": "缓解，减轻，缓和",
            },
            {
                "word": "deterrent",
                "syllables": ["de", "ter", "rent"],
                "morphemeTip": "de(吓退) + terr(恐惧，同 terror) + ent ➔ 让人不敢犯事的『威慑物、遏制因素』",
                "phonetic": "/dɪˈterənt/",
                "pos": "n.",
                "zh": "威慑因素，遏制物",
            },
            {
                "word": "viable",
                "syllables": ["vi", "a", "ble"],
                "morphemeTip": "via(生命/道路) + ble ➔ 能活下去、行得通的，即『切实可行的』（常替换 feasible / practical）",
                "phonetic": "/ˈvaɪəbl/",
                "pos": "adj.",
                "zh": "切实可行的，能独立存活的",
            },
            {
                "word": "undermine",
                "syllables": ["un", "der", "mine"],
                "morphemeTip": "在城墙底下(under)挖地道(mine) ➔ 暗中削弱、动摇根基（常替换 weaken / erode）",
                "phonetic": "/ˌʌndəˈmaɪn/",
                "pos": "v.",
                "zh": "逐渐削弱，破坏，动摇根基",
            },
        ],
        "microReading": {
            "title": "城市微型密林生态工程（Urban Miyawaki Micro-Forests）",
            "segments": [
                {"text": "Planting native shrubs alongside canopy trees", "grammarRole": "subject"},
                {"text": "allows species", "grammarRole": "verb"},
                {"text": "to complement one another", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "complement"},
                {"text": "on tiny urban plots.", "grammarRole": "modifier"},
                {"text": "These dense pockets", "grammarRole": "subject"},
                {"text": "deliver", "grammarRole": "verb"},
                {"text": "simultaneous benefits:", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "simultaneous"},
                {"text": "they help alleviate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "alleviate"},
                {"text": "summer heat", "grammarRole": "object"},
                {"text": "while thorny border bushes", "grammarRole": "modifier"},
                {"text": "serve as a natural deterrent", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deterrent"},
                {"text": "against littering.", "grammarRole": "modifier"},
                {"text": "Conversely,", "grammarRole": "connector"},
                {"text": "imported turf lawns", "grammarRole": "subject"},
                {"text": "prove detrimental", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "detrimental"},
                {"text": "to pollinators", "grammarRole": "modifier"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "can undermine", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "undermine"},
                {"text": "soil health,", "grammarRole": "object"},
                {"text": "making native micro-forests a far more viable option.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "viable"},
            ],
            "fullZhTranslation": (
                "在树冠乔木旁混种本土灌木，能让各物种在狭小的城市地块上相辅相成。这些密集的小树林能带来多重同步收益：它们有助于缓解"
                "夏季酷暑，同时带刺的边界灌木能充当防止乱扔垃圾的天然屏障。相反，引进的草坪对传粉昆虫有害，还会削弱土壤健康，"
                "这使得本土微型森林成为切实可行得多的选择。"
            ),
            "comprehensionCheck": {
                "question": "句首配句尾测试：句首『Imported turf lawns in urban parks...』应匹配下列哪个句尾？",
                "options": [
                    "encourage native shrubs and canopy trees to complement each other.（移花接木给了首句主语！）",
                    "harm pollinating insects and gradually weaken underground soil quality.（精准同义替换 detrimental + undermine！）",
                    "act as a thorny barrier that discourages people from dropping litter.（移花接木给了边界灌木！）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "锁死 `imported turf lawns` 所在主谓：`prove detrimental to pollinators and can undermine soil health`，"
                    "B 项 `harm pollinating insects` = `detrimental to pollinators`，`weaken... soil quality` = `undermine soil health`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 多选与句尾配对核心四连配",
                "pairs": [
                    {
                        "stem": "detrimental to wildlife",
                        "paraphrase": "harmful for local fauna",
                        "zh": "对野生动物有害",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "act as a deterrent against",
                        "paraphrase": "effectively deter people from",
                        "zh": "起到威慑遏制作用（名词短语 ⇄ 动词）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "undermine structural stability",
                        "paraphrase": "leave foundations far less secure",
                        "zh": "削弱结构稳定性 ➔ 使地基不再稳固",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "shade cooling and noise absorption",
                        "paraphrase": "simultaneous environmental benefits",
                        "zh": "遮阴降温与吸音降噪 ➔ 同步环境收益",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【5选2抓并列信号】下面句子包含某政策的『两大核心优势』，请点击选出连接第二个优势的『1 个并列递进副词』与第二个分句的『1 个核心谓语动词』（共 2 个词）：",
                "tokens": [
                    "Permeable",
                    "pavements",
                    "alleviate",
                    "flash",
                    "flooding",
                    "and",
                    "simultaneously",
                    "filter",
                    "toxic",
                    "road",
                    "runoff.",
                ],
                "targetIndices": [6, 7],
                "explanation": (
                    "一抓一个准！第 1 个优势在 `alleviate flash flooding`（缓解暴洪），顺着并列信号 `simultaneously` 立刻锁定第 2 个核心动作 `filter`（过滤有毒路面径流），5 选 2 瞬间满载而归！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "多选与句首配句尾组合微靶场：透水海绵城市路面（Permeable Sponge Pavements）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Conventional dense asphalt streets seal urban soil beneath a waterproof black crust, forcing sudden storm rainwater to rush "
                            "into overloaded underground sewer pipes. By contrast, porous concrete paving blocks contain interconnected internal air voids that deliver "
                            "two simultaneous ecological advantages during summer cloudbursts: they absorb heavy surface runoff within seconds to alleviate street "
                            "flooding, and furthermore trap toxic heavy-metal brake dust before filtered water reaches deep underground aquifers."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Despite these ecological gains, highway engineers restrict porous blocks to low-speed residential lanes and "
                            "car parks. Heavy freight lorries travelling at motorway speeds generate intense tyre suction and shear forces "
                            "that rapidly undermine the porous surface structure. Moreover, councils must vacuum the blocks twice a year, "
                            "because winter sand left uncleaned clogs the tiny pores and renders drainage no longer viable."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "Multiple Selection（5选2 组合核验）",
                        "prompt": "Which TWO environmental benefits of porous concrete blocks are mentioned in Paragraph A?",
                        "options": [
                            "Reducing surface floodwater on streets AND preventing metallic traffic pollutants from entering groundwater",
                            "Accelerating sewer pipe water flow AND melting winter road ice automatically",
                            "Supporting heavy motorway freight lorries AND eliminating annual street cleaning",
                        ],
                        "correctIndex": 0,
                        "explanation": "锁死 A 段 `two simultaneous advantages`：其一 `alleviate street flooding`（减少路面积水），并列词 `and furthermore` 后其二 `trap heavy-metal brake dust before water reaches underground aquifers`（拦截重金属刹车粉尘防污染地下水）！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Matching Sentence Endings — 句首配句尾 1",
                        "prompt": "Complete the sentence: Using porous concrete blocks on high-speed freight motorways...",
                        "options": [
                            "keeps underground aquifers completely free of winter sand.",
                            "causes structural damage to the pavement due to heavy lorry forces.",
                            "eliminates the need for municipal sewer pipes altogether.",
                        ],
                        "correctIndex": 1,
                        "explanation": "按顺序定位到 B 段第二句：`Heavy freight lorries travelling at motorway speeds... rapidly undermine the porous surface structure`（高速重载卡车迅速破坏多孔路面结构），精准匹配第 2 项！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Matching Sentence Endings — 句首配句尾 2",
                        "prompt": "Complete the sentence: Failing to vacuum winter sand from porous pavements...",
                        "options": [
                            "blocks the internal air spaces and stops the drainage system from working.",
                            "acts as a deterrent against heavy lorries entering car parks.",
                            "helps complement conventional asphalt streets during cloudbursts.",
                        ],
                        "correctIndex": 0,
                        "explanation": "顺推到 B 段末句：`winter sand left uncleaned clogs the tiny pores and renders drainage no longer viable`（未清理的冬沙堵塞细孔，使排水不再可行），严丝合缝匹配第 1 项！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Moreover, councils must vacuum the blocks twice a year, because winter sand left uncleaned clogs "
                    "the tiny pores and renders drainage no longer viable."
                ),
                "evidencePhrase": "councils must vacuum the blocks twice a year",
                "statement": "Porous concrete pavements function permanently without requiring any routine cleaning.",
                "answer": "FALSE",
                "step1Hint": "对照证据句『must vacuum the blocks twice a year（每年必须吸尘清理两次）』与题干『without requiring any routine cleaning』！",
                "explanation": (
                    "原文明确指出市政必须每年两次真空吸尘清理，否则细孔堵塞失去排水功能，与『无需任何常规清理即可永久运行』正面矛盾，选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "密集的本土灌木不仅能缓解城市高温，还能同时充当防止乱扔垃圾的天然屏障。",
                "grammarHint": "not only alleviate... + but also simultaneously act as...",
                "chunks": [
                    "Dense native shrubs",
                    "not only alleviate urban heat",
                    "but also simultaneously",
                    "act as a natural deterrent",
                    "against littering.",
                ],
                "distractorChunks": [
                    "proved detrimental",
                    "undermined viable soil",
                ],
                "fullSentence": "Dense native shrubs not only alleviate urban heat but also simultaneously act as a natural deterrent against littering.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 句首配句尾 顺序原则", "雅思阅读 多选题 5选2 并列信号"],
    },

    # =========================================================================
    # L3.11 (Order 31) — 考场提速核武器 —— 平行阅读法实战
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
        "slides": [
            {
                "slideId": "L3.11_s1",
                "badge": "核心方法 1/3",
                "headline": "为什么 60 分钟做不完三篇？因为『串行读三遍』是时间黑洞！",
                "explanation": (
                    "假设一篇 900 词长文后面跟着三种题型：Q1–5 段落标题（Heading）、Q6–9 摘要填空、Q10–13 判断或人名配对。"
                    "传统串行做法：读第 1 遍全文做完 Heading（花 9 分钟）➔ 忘光细节，又重头读第 2 遍做填空（花 8 分钟）➔ 再读第 3 遍做判断（花 8 分钟）= **25 分钟爆表**！"
                    "【平行阅读法核心】：文章只按自然段从 A 到 F 读 **1 遍**，左手收段落主旨，右手把落在该段的细节题全部一锅端！"
                ),
                "visualExample": {
                    "sentence": "By synchronizing main-idea scanning with anchored detail retrieval, parallel readers eliminate redundant rereading.",
                    "highlights": [
                        {
                            "text": "By synchronizing main-idea scanning with anchored detail retrieval",
                            "role": "modifier",
                            "label": "核心机制（将段落大意扫读与带锚点的细节抓取同步对齐）",
                        },
                        {
                            "text": "parallel readers",
                            "role": "subject",
                            "label": "主语（平行阅读使用者）",
                        },
                        {
                            "text": "eliminate",
                            "role": "verb",
                            "label": "核心收益动词（彻底消除）",
                        },
                        {
                            "text": "redundant rereading",
                            "role": "object",
                            "label": "最大时间瓶颈（多余的重复返工阅读）",
                        },
                    ],
                    "zhTranslation": "通过将主旨扫读与锚点细节检索同步进行，平行阅读者彻底消除了多余的重复重读。",
                },
                "quickCheck": {
                    "question": "平行阅读法之所以能成立且不漏题，利用了剑桥阅读哪条底层出题规律？",
                    "options": [
                        "所有题型答案全都在第一段",
                        "文章段落是线性向前的，而各大细节题型（填空/判断/单选/句首配句尾）内部各自严格遵守原文先后顺序！",
                        "只需要读每段最后一个单词就能猜出所有题",
                    ],
                    "correctIndex": 1,
                    "why": "因为每种顺序题型内部都按文章顺序走，所以读 Paragraph A 时，你只需要盯住各题型的『当前排头兵（第1题）』，根本不用背后面所有题！",
                },
            },
            {
                "slideId": "L3.11_s2",
                "badge": "核心方法 2/3",
                "headline": "平行阅读四步标准微操：建锚点篮 ➔ 按段结账 ➔ 即时递补！",
                "explanation": (
                    "上考场像机器一样执行这四步闭环："
                    "①【45 秒建锚点购物篮】浏览 Heading 关键词；圈出填空前 2 题锚点（如 `1992`）、判断前 2 题锚点（如 `seawater greenhouse`）以及全部人名；"
                    "②【读 A 段首二句与转折】当场拍板选出 A 段 Heading；"
                    "③【扫完 A 段其余句】眼睛撞上购物篮里的 `1992`，当场填出 Q6，并**立刻把下一题 Q7 的新锚点装进购物篮递补**；"
                    "④【推进 B 段】没撞上的锚点说明在后面段落，绝不恋战，直接进 B 段！"
                ),
                "visualExample": {
                    "sentence": "In 1992, engineer Charlie Paton designed a coastal desalination greenhouse to extract freshwater from humid sea breezes.",
                    "highlights": [
                        {
                            "text": "1992",
                            "role": "signal",
                            "label": "撞上判断题 Q10 排头铁锚（当场核对年份考点结账！）",
                        },
                        {
                            "text": "Charlie Paton",
                            "role": "subject",
                            "label": "撞上人名配对铁锚（顺手核对 Paton 的设计理念！）",
                        },
                        {
                            "text": "desalination greenhouse",
                            "role": "object",
                            "label": "撞上摘要填空 Q6 铜锚",
                        },
                        {
                            "text": "to extract freshwater from humid sea breezes",
                            "role": "modifier",
                            "label": "一石三鸟：读一遍同一段，同步解掉不同题型的 2~3 道题！",
                        },
                    ],
                    "zhTranslation": "1992 年，工程师查理·佩顿设计了一座沿海海水淡化温室，从潮湿的海风中提取淡水。",
                },
                "quickCheck": {
                    "question": "你在读 B 段时成功撞上并做完了判断题 Q10，在把目光移向 C 段之前，你必须花 3 秒钟做什么动作？",
                    "options": [
                        "回 A 段把文章再重读一遍庆祝一下",
                        "立刻看一眼下一道判断题 Q11 的定位锚点词（递补进锚点购物篮），带着新锚点进 C 段！",
                        "把后面 Q11–Q13 全部直接蒙成 TRUE",
                    ],
                    "correctIndex": 1,
                    "why": "『结账一题、递补一题』是平行阅读不断链的核心！购物篮里永远保持每种题型最新的 1~2 个排头锚点，脑容量零负担，一路推到底。",
                },
            },
            {
                "slideId": "L3.11_s3",
                "badge": "考场避坑 3/3",
                "headline": "防脱轨保护机制：万一某题锚点被改写漏过了怎么办？",
                "explanation": (
                    "新手练平行阅读最怕：『万一 Q7 的锚点被高阶同义替换了，我读完 C 段没认出来，岂不是后面 Q8、Q9 全卡死？』"
                    "【双锚点防卡死保险】：这就是为什么每种顺序题型每次要同时记 **2 道排头题（Q7 + Q8）** 的锚点！"
                    "如果你在 C 段突然先撞上了 **Q8 的铁锚**，立刻触发警报：说明刚才被改写的 **Q7 100% 就藏在上一题 Q6 和当前 C 段 Q8 中间的三明治夹层里**，倒回五六行一抓一个准！"
                ),
                "visualExample": {
                    "sentence": "Allocating solar heat systematically removed the energy bottleneck that previously crippled arid island farms.",
                    "highlights": [
                        {
                            "text": "Allocating solar heat systematically",
                            "role": "subject",
                            "label": "动名词主语（系统性地调配太阳能热量）",
                        },
                        {
                            "text": "removed",
                            "role": "verb",
                            "label": "核心谓语",
                        },
                        {
                            "text": "the energy bottleneck",
                            "role": "object",
                            "label": "关键比喻词（能源瓶颈 = major power constraint，即易被改写的 Q7 藏身处！）",
                        },
                        {
                            "text": "arid island farms",
                            "role": "modifier",
                            "label": "地点锚点",
                        },
                    ],
                    "zhTranslation": "系统性地调配太阳能热量消除了此前严重制约干旱海岛农场的能源瓶颈。",
                },
                "quickCheck": {
                    "question": "平行阅读时你同时记了 Q7（无大写词）和 Q8（含大写铁锚 Oman）。读到 C 段第 2 行突然看到了 Oman，此时该怎么处理 Q7？",
                    "options": [
                        "说明 Q7 在 D 段或 E 段，继续往下读",
                        "立即用三明治夹逼法：在 Q6 结束位置到 C 段第 2 行 Oman 之间的短短几行内精准回查同义改写，秒抓 Q7！",
                        "放弃 Q7 永远不做",
                    ],
                    "correctIndex": 1,
                    "why": "双排头锚点（Q7+Q8）就是平行阅读的防脱轨护栏！撞上 Q8 铁锚等于瞬间给 Q7 画出了几行以内的包围圈，绝不漏网！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "synchronize",
                "syllables": ["syn", "chro", "nize"],
                "morphemeTip": "syn(共同一致) + chron(时间) + ize ➔ 使在时间上同步协调进行（英式亦拼作 synchronise）",
                "phonetic": "/ˈsɪŋkrənaɪz/",
                "pos": "v.",
                "zh": "使同步，协调进行",
            },
            {
                "word": "bottleneck",
                "syllables": ["bot", "tle", "neck"],
                "morphemeTip": "bottle(瓶子) + neck(最窄的瓶颈) ➔ 卡住整体效率的『瓶颈、最大制约因素』（替换 constraint）",
                "phonetic": "/ˈbɒtlnek/",
                "pos": "n.",
                "zh": "瓶颈，制约因素",
            },
            {
                "word": "eliminate",
                "syllables": ["e", "lim", "i", "nate"],
                "morphemeTip": "e(出) + limin(门槛边界) + ate ➔ 彻底清出门外，即『消除、根除、淘汰』（替换 remove / get rid of）",
                "phonetic": "/ɪˈlɪmɪneɪt/",
                "pos": "v.",
                "zh": "消除，排除，根除",
            },
            {
                "word": "redundant",
                "syllables": ["re", "dun", "dant"],
                "morphemeTip": "red(反复) + und(涌出过多) + ant ➔ 多余累赘的、被裁员的（常替换 unnecessary / superfluous）",
                "phonetic": "/rɪˈdʌndənt/",
                "pos": "adj.",
                "zh": "多余的，累赘的；（因裁员）失业的",
            },
            {
                "word": "systematic",
                "syllables": ["sys", "tem", "at", "ic"],
                "morphemeTip": "system(系统体系) + atic ➔ 有条不紊的、系统化的（反义词 random / haphazard）",
                "phonetic": "/ˌsɪstəˈmætɪk/",
                "pos": "adj.",
                "zh": "系统的，有条理的",
            },
            {
                "word": "allocate",
                "syllables": ["al", "lo", "cate"],
                "morphemeTip": "al(去) + loc(位置地方) + ate ➔ 把资金或资源分派到位，即『分配、拨给』（= distribute / assign）",
                "phonetic": "/ˈæləkeɪt/",
                "pos": "v.",
                "zh": "分配，分派，拨给（资金/资源）",
            },
            {
                "word": "extract",
                "syllables": ["ex", "tract"],
                "morphemeTip": "ex(往外) + tract(拉拽抽吸，同 tractor) ➔ 提炼、提取、抽取（海水提淡、植物萃取高频词）",
                "phonetic": "/ɪkˈstrækt/",
                "pos": "v.",
                "zh": "提取，提炼，取出",
            },
            {
                "word": "desalination",
                "syllables": ["de", "sal", "i", "na", "tion"],
                "morphemeTip": "de(去除) + salin(盐分，同 salt) + ation ➔ 去除海水中的盐分，即『海水淡化』",
                "phonetic": "/ˌdiːˌsælɪˈneɪʃn/",
                "pos": "n.",
                "zh": "海水淡化，脱盐",
            },
        ],
        "microReading": {
            "title": "沿海太阳能海水淡化温室（Solar Desalination Greenhouses）",
            "segments": [
                {"text": "Conventional desalination plants", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "desalination"},
                {"text": "consume", "grammarRole": "verb"},
                {"text": "vast electricity,", "grammarRole": "object"},
                {"text": "creating", "grammarRole": "modifier"},
                {"text": "a costly bottleneck", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "bottleneck"},
                {"text": "for remote desert coasts.", "grammarRole": "modifier"},
                {"text": "To eliminate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "redundant grid wiring,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "redundant"},
                {"text": "engineers", "grammarRole": "subject"},
                {"text": "designed", "grammarRole": "verb"},
                {"text": "a systematic greenhouse loop", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "systematic"},
                {"text": "that uses cardboard evaporators", "grammarRole": "modifier"},
                {"text": "to extract pure vapour", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "extract"},
                {"text": "from incoming sea breezes.", "grammarRole": "modifier"},
                {"text": "Roof solar sensors", "grammarRole": "subject"},
                {"text": "synchronize", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "synchronize"},
                {"text": "fan speeds with midday sunlight", "grammarRole": "object"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "allocate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "allocate"},
                {"text": "condensed water directly to tomato roots.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "传统的海水淡化厂消耗大量电力，给偏远的沙漠海岸造成了昂贵的瓶颈。为了省去多余的电网布线，工程师设计了一套系统化的"
                "温室循环系统，利用硬纸板蒸发器从吹入的海风中提取纯净水蒸气。屋顶太阳能传感器将风扇转速与正午阳光同步，"
                "并将冷凝淡水直接分配给番茄根系。"
            ),
            "comprehensionCheck": {
                "question": "假如你在平行阅读这段文字时，购物篮里同时装着『Heading 段落大意』和『Summary 填空：cardboard evaporators pull pure ____ from sea winds』，一趟读完的正确收获是？",
                "options": [
                    "Heading 选『传统淡化厂在欧洲的扩张历史』；填空填 electricity",
                    "Heading 选『一种无需外接电网的自给式海水淡化温室机制』；填空顺手锁定原词 vapour！",
                    "必须先关掉填空题重读三遍才能做出来",
                ],
                "correctIndex": 1,
                "explanation": (
                    "首句摆出传统高耗电瓶颈，第二三句揭示新型无电网系统循环机制（Heading 秒定），同时目光扫过 `cardboard evaporators` 顺手在 `extract pure vapour` 抓出原词 `vapour`，一趟清盘！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读 538 平行阅读跨题型高频四连配",
                "pairs": [
                    {
                        "stem": "a major energy bottleneck",
                        "paraphrase": "a severe power constraint",
                        "zh": "重大能源瓶颈 / 严峻电力制约",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "eliminate redundant steps",
                        "paraphrase": "the elimination of unnecessary stages",
                        "zh": "消除多余步骤（动宾 ⇄ 名词化）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "tomatoes, cucumbers, and peppers",
                        "paraphrase": "greenhouse vegetable crops",
                        "zh": "番茄、黄瓜与甜椒 ➔ 温室蔬菜作物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "operated off-grid independently",
                        "paraphrase": "functioned without external power cables",
                        "zh": "离网独立运行 ➔ 无需外部电缆供电即可运转",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【建锚点购物篮】假设你要平行处理 Q6 填空与 Q10 人名配对，请从下面两道题干合并清单中点击挑出最醒目的『1 个连字符器物铜锚』和『1 个大写学者姓氏铁锚』（共 2 个词）：",
                "tokens": [
                    "Q6:",
                    "salt-crusted",
                    "evaporators",
                    "/",
                    "Q10:",
                    "Professor",
                    "Alvarez",
                    "questioned",
                    "the",
                    "construction",
                    "budget.",
                ],
                "targetIndices": [1, 6],
                "explanation": (
                    "购物篮锁定！连字符特征词 `salt-crusted`（结盐壳的）和姓氏大写 `Alvarez` 在原文段落里像荧光灯一样显眼，按段推进时绝对漏不掉！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "三段式平行阅读全真微靶场：索马里兰海风温室（Somaliland Seawater Greenhouses）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Along the scorching coast of Somaliland, annual rainfall rarely exceeds ten centimetres, forcing pastoral "
                            "villages to import almost all fresh vegetables. Conventional reverse-osmosis desalination remains unaffordable "
                            "here because diesel generators create a crippling fuel bottleneck. In 2017, British inventor Charlie Paton "
                            "partnered with local agronomists to construct a low-energy seawater greenhouse two kilometres inland from "
                            "the Gulf of Aden, aiming to turn abundant saltwater and relentless sunshine into an agricultural asset."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "The structure operates through a systematic two-wall cooling loop. Hot coastal wind first passes through "
                            "front honeycomb cardboard pads soaked in pumped seawater, humidifying and cooling the interior air by fifteen "
                            "degrees so sensitive crops thrive without wilting. At the rear of the greenhouse, solar-heated vapour hits "
                            "chilled condenser pipes cooled by deep ocean water, enabling farmers to extract over two thousand litres "
                            "of distilled freshwater daily for drip irrigation."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Surplus salt left behind on evaporation ponds is harvested and sold to regional food markets, eliminating "
                            "redundant brine waste that typically harms coral reefs. While water economist Dr. Nadia Farah endorses the "
                            "greenhouse's zero-waste salt loop, she cautions that imported polymer condenser pipes still require careful "
                            "budget allocation for rural co-operatives. Nevertheless, crop yields per square metre have already quadrupled "
                            "compared with open-air desert plots."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "List of Headings — Paragraph B 段落主旨",
                        "prompt": "Choose the best heading for Paragraph B:",
                        "options": [
                            "Why diesel generators failed along the Gulf of Aden in 2017",
                            "How the internal evaporation and condensation cycle produces cool air and water",
                            "Profits earned from selling surplus sea salt to regional food markets",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段首句开门见山：`The structure operates through a systematic two-wall cooling loop`，全段依次拆解前墙蒸发降温与后墙冷凝提取淡水，第 2 项完美统领全段！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Summary 摘要填空（平行收割 Paragraph B · ONE WORD ONLY）",
                        "prompt": "Inside the front wall, hot wind blows across seawater-soaked ____ pads, lowering greenhouse temperatures by fifteen degrees.",
                        "options": ["diesel", "cardboard", "polymer", "coral"],
                        "correctIndex": 1,
                        "explanation": "读完 B 段选出 Heading 后顺手扫第二句：`front honeycomb cardboard pads soaked in pumped seawater`，pads 前直取材质原词 `cardboard`！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Matching Features — 人名态度配对（平行收割 Paragraph C）",
                        "prompt": "What reservation does Dr. Nadia Farah express regarding the Somaliland greenhouse?",
                        "options": [
                            "Brine waste from the greenhouse is destroying nearby coral reefs.",
                            "Open-air desert plots produce four times more vegetables per square metre.",
                            "Rural farming groups must plan finances carefully to afford foreign condenser pipes.",
                        ],
                        "correctIndex": 2,
                        "explanation": "推进到 C 段圈出 `Dr. Nadia Farah`：前半句 endorses 盐循环，转折后 `she cautions that imported polymer condenser pipes still require careful budget allocation for rural co-operatives` 精准对应第 3 项！",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN（全局顺序核验）",
                        "prompt": "Leftover salt from the Somaliland greenhouse is dumped back into the ocean near coral reefs.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": "C 段首句明确指出剩余盐分『is harvested and sold to regional food markets, eliminating redundant brine waste that typically harms coral reefs』（被收集出售给食品市场，消除了排海卤水废料），与 dumped back into the ocean 正面冲突，选 FALSE！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Conventional reverse-osmosis desalination remains unaffordable in rural Somaliland "
                    "because diesel generators create a crippling fuel bottleneck."
                ),
                "evidencePhrase": "remains unaffordable in rural Somaliland because diesel generators create a crippling fuel bottleneck",
                "statement": "High diesel fuel expenses make traditional reverse-osmosis desalination too costly for rural Somaliland.",
                "answer": "TRUE",
                "step1Hint": "核对因果链：『diesel generators create a crippling fuel bottleneck ➔ remains unaffordable』是否等价于题干？",
                "explanation": (
                    "严丝合缝的因果倒装同义复述！`too costly` = `unaffordable`，`traditional` = `conventional`，`high diesel fuel expenses` = `diesel generators create a crippling fuel bottleneck`，选 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "通过将主旨扫读与锚点检索同步协调，考生能够彻底消除多余的返工重读。",
                "grammarHint": "By synchronizing A with B 方式状语前置 + 主句 can eliminate redundant rereading。",
                "chunks": [
                    "By synchronizing",
                    "main-idea scanning",
                    "with anchor retrieval,",
                    "candidates can eliminate",
                    "redundant rereading.",
                ],
                "distractorChunks": [
                    "allocated bottlenecks",
                    "extracting desalination",
                ],
                "fullSentence": "By synchronizing main-idea scanning with anchor retrieval, candidates can eliminate redundant rereading.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 平行阅读法 实战步骤", "张岳平行阅读法 双锚点技巧"],
    },

    # =========================================================================
    # L3.12 (Order 32) — 第三阶阅读全题型通关大考：260 词三自然段混合题型实战
    # =========================================================================
    {
        "lessonId": "L3.12",
        "stageId": "stage_3",
        "order": 32,
        "skillTag": "reading",
        "title": "第三阶阅读全题型通关大考：260 词三自然段混合题型实战",
        "subtitle": "集结全 8 大题型核心剑法与 538 同义反射，四步 SOP 零返工通关三段式学术长文",
        "estimatedMinutes": 35,
        "practiceMinutes": 110,
        "arenaJumpModule": "reading",
        "star3Homework": "挑战双栏学术阅读剩余篇目满星通关 + 将第三阶错题同义替换对录入复习仓",
        "slides": [
            {
                "slideId": "L3.12_s1",
                "badge": "通关总纲 1/3",
                "headline": "考场 20 分钟单篇阅读黄金时间轴（四步零返工 SOP）",
                "explanation": (
                    "恭喜来到第三阶全题型收官大考！走上机考/纸笔考场或进入【双栏荧光笔阅读舱】时，请严格执行这套 20 分钟配速纪律："
                    "①【00:00–01:00 审题建篮】扫大标题摸母题；分辨顺序与乱序题，把各题型前 2 道排头锚点与全部大写人名装进购物篮；"
                    "②【01:00–15:00 顺段平行推进】按 A ➔ F 段一趟读过：首二句/转折后收 Heading，段中撞锚点收填空/判断/单选/人名，结一题递补一题；"
                    "③【15:00–18:30 乱序残题收尾】借鲜活的段落印象反杀 `Which paragraph contains`；"
                    "④【18:30–20:00 红线复核】填空查单复数与字数上限，判断查绝对词与未比较！"
                ),
                "visualExample": {
                    "sentence": "Although unprecedented droughts struck the Atacama plateau in 2019, drip-irrigated quinoa crops remained resilient.",
                    "highlights": [
                        {
                            "text": "Atacama plateau in 2019",
                            "role": "signal",
                            "label": "一级铁锚组合（大写地名 + 四位年份，3 秒锁死证据句！）",
                        },
                        {
                            "text": "drip-irrigated quinoa crops",
                            "role": "subject",
                            "label": "主句核心主语（滴灌藜麦作物）",
                        },
                        {
                            "text": "remained",
                            "role": "verb",
                            "label": "主句系动词",
                        },
                        {
                            "text": "resilient",
                            "role": "object",
                            "label": "主句考点表语（保持强韧抗逆性——重心永远在 Although 逗号后！）",
                        },
                    ],
                    "zhTranslation": "尽管 2019 年阿塔卡马高原遭遇了史无前例的干旱，采用滴灌种植的藜麦作物依然保持了顽强的生命力。",
                },
                "quickCheck": {
                    "question": "把二阶长难句语法与三阶阅读合体：上面这句带 Although 的真题句，考官最爱针对哪半句设段落主旨或单选考点？",
                    "options": [
                        "前半句虽然干旱很严重",
                        "逗号后面的主句重心：drip-irrigated quinoa crops remained resilient（滴灌藜麦在极端大旱下依然强韧抗逆）",
                        "2019 这个年份数字本身",
                    ],
                    "correctIndex": 1,
                    "why": "二阶句法 + 三阶阅读完美闭环！铁锚 Atacama 与 2019 帮你 3 秒找到门牌号，而 Although 让步转折告诉你：逗号后的主句才是作者真正要强调的核心结论！",
                },
            },
            {
                "slideId": "L3.12_s2",
                "badge": "全题型防坑 2/3",
                "headline": "交卷前 90 秒保命口诀：八大题型高频失分点终极自检！",
                "explanation": (
                    "每次想改答案前，默念这四句保命真言："
                    "①【填空查语法原形】空前无 `a/an` 可数名词看清原文是不是复数 `-s`，严禁自己改词形，严查 `ONE WORD ONLY`；"
                    "②【判断查天平余地】见 `only/exclusively/all` 查原文有无 `alongside/mainly`（有则 FALSE）；见 `more...than` 查原文有无摆天平（无则 NG）；"
                    "③【主旨配对砍例子】Heading 凡是照抄 `For instance` 后具体城市百分比的一律划掉；"
                    "④【单多选防杂糅】原词最多但主宾因果乱凑的选项是头号毒饵！"
                ),
                "visualExample": {
                    "sentence": "Agronomists could not substantiate claims that fog nets alone make desert farming economically feasible.",
                    "highlights": [
                        {
                            "text": "Agronomists",
                            "role": "subject",
                            "label": "主语（农学家）",
                        },
                        {
                            "text": "could not substantiate",
                            "role": "verb",
                            "label": "核心否定谓语（无法证实/缺乏事实依据支持）",
                        },
                        {
                            "text": "fog nets alone",
                            "role": "signal",
                            "label": "范围限定词（单靠捕雾网本身）",
                        },
                        {
                            "text": "economically feasible",
                            "role": "modifier",
                            "label": "核心考点词伙（在经济上可行 = financially viable）",
                        },
                    ],
                    "zhTranslation": "农学家无法证实『单靠捕雾网就能让沙漠农业在经济上可行』这一说法。",
                },
                "quickCheck": {
                    "question": "精读上面例句，若题干写『Researchers have proven that using fog nets by themselves makes desert agriculture financially viable』，应判？",
                    "options": [
                        "FALSE（原文明确说 could not substantiate『无法证实』，题干却说 have proven『已经证实』，正面冲突！）",
                        "NOT GIVEN（因为还没证实，所以就是未提及）",
                        "TRUE（alone = by themselves，feasible = viable，同义替换全对）",
                    ],
                    "correctIndex": 0,
                    "why": "高手过招看谓语极性！虽然 alone=by themselves、economically feasible=financially viable 全换对了，但核心动词『无法证实』与『已经证实』正面打脸，果断判 FALSE！",
                },
            },
            {
                "slideId": "L3.12_s3",
                "badge": "提分飞轮 3/3",
                "headline": "阅读 6.0 ➔ 7.5+ 的真正秘密：每刷一篇必攒『英英同义账本』！",
                "explanation": (
                    "盲目刷完 20 套剑桥真题却从不复盘同义替换的人，分数永远卡在 5.5~6.0！"
                    "从今天起，每在双栏阅读舱或剑桥真题集做完一篇阅读，必须花 **5 分钟填一张同义对账单**："
                    "左边抄题干词（如 `acute shortage / financially viable`），右边抄让你找到答案的原文词（如 `severe scarcity / economically feasible`）。"
                    "攒满 300 组 538 核心映射后，你上考场看题干就能预判原文长什么样，正式迈入阅读 7.5+ 降维打击区！"
                ),
                "visualExample": {
                    "sentence": "Severe water scarcity forced dryland farmers to cultivate hardy grains and irrigate roots underground.",
                    "highlights": [
                        {
                            "text": "Severe water scarcity",
                            "role": "subject",
                            "label": "538 黄金词伙（严重水资源短缺 ⇄ acute freshwater shortage）",
                        },
                        {
                            "text": "forced",
                            "role": "verb",
                            "label": "因果推进动词（迫使 ⇄ compelled / prompted）",
                        },
                        {
                            "text": "dryland farmers",
                            "role": "object",
                            "label": "宾语",
                        },
                        {
                            "text": "to cultivate hardy grains and irrigate roots underground",
                            "role": "modifier",
                            "label": "阅读写作双栖高分表达（培育耐旱谷物 + 地下根部灌溉）",
                        },
                    ],
                    "zhTranslation": "严重的水资源短缺迫使旱地农民种植耐旱谷物，并在地下对根系进行灌溉。",
                },
                "quickCheck": {
                    "question": "做完一篇阅读对完答案错 3 题，下面哪种复盘动作真正能让你下一篇涨分？",
                    "options": [
                        "只把红叉改成绿勾，感叹一句『下次细心点』就翻篇",
                        "把整篇 900 词所有生僻拉丁植物学名全部抄下来背拼写",
                        "逐题定位错题证据句，提取『题干词 ⇄ 原文同义替换词』并辨析自己掉进了绝对词、强加比较还是原词杂糅哪个坑！",
                    ],
                    "correctIndex": 2,
                    "why": "专有名词和拉丁动植物学名只是定位符号不用背；唯有提取『英英同义替换对 + 干扰项错因归类』才能直接重塑你的考场判题反射弧！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + pre(先) + ced(走) + ented ➔ 史无前例的、空前的（= never seen before）",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的",
            },
            {
                "word": "feasible",
                "syllables": ["fea", "si", "ble"],
                "morphemeTip": "feas(做) + ible ➔ 实际上行得通的『可行的』（常替换 viable / practical）",
                "phonetic": "/ˈfiːzəbl/",
                "pos": "adj.",
                "zh": "可行的，行得通的",
            },
            {
                "word": "scarcity",
                "syllables": ["scar", "ci", "ty"],
                "morphemeTip": "scarce(稀缺的) + ity ➔ 匮乏、短缺（不可数高频词，替换 shortage / lack）",
                "phonetic": "/ˈskeəsəti/",
                "pos": "n.",
                "zh": "稀缺，匮乏，不足",
            },
            {
                "word": "resilient",
                "syllables": ["re", "sil", "i", "ent"],
                "morphemeTip": "re(弹回) + sili(跳) + ent ➔ 遭受重创后能恢复的『有韧性的、抗逆性强的』",
                "phonetic": "/rɪˈzɪliənt/",
                "pos": "adj.",
                "zh": "有韧性的，抗逆的",
            },
            {
                "word": "cultivate",
                "syllables": ["cul", "ti", "vate"],
                "morphemeTip": "cult(耕作培养) + ivate ➔ 栽培农作物；培养能力（常替换 grow / farm）",
                "phonetic": "/ˈkʌltɪveɪt/",
                "pos": "v.",
                "zh": "种植，栽培；培养",
            },
            {
                "word": "irrigate",
                "syllables": ["ir", "ri", "gate"],
                "morphemeTip": "ir(引入) + rig(引水) + ate ➔ 引水灌溉农田",
                "phonetic": "/ˈɪrɪɡeɪt/",
                "pos": "v.",
                "zh": "灌溉",
            },
            {
                "word": "catastrophic",
                "syllables": ["cat", "a", "stroph", "ic"],
                "morphemeTip": "cata(彻底向下) + stroph(覆灭) + ic ➔ 灾难性的、毁灭性的（替换 devastating）",
                "phonetic": "/ˌkætəˈstrɒfɪk/",
                "pos": "adj.",
                "zh": "灾难性的，毁灭性的",
            },
            {
                "word": "substantiate",
                "syllables": ["sub", "stan", "ti", "ate"],
                "morphemeTip": "sub(底下) + stant(实质证据) + iate ➔ 用确凿事实证据『证实、证明』（= prove / back up）",
                "phonetic": "/səbˈstænʃieɪt/",
                "pos": "v.",
                "zh": "证实，用事实支持",
            },
        ],
        "microReading": {
            "title": "安第斯干旱高原抗逆农业测评（Dryland Crop Resilience in the Andes）",
            "segments": [
                {"text": "Facing unprecedented freshwater scarcity", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "unprecedented"},
                {"text": "across the southern Andes in 2021,", "grammarRole": "modifier"},
                {"text": "agronomists", "grammarRole": "subject"},
                {"text": "tested", "grammarRole": "verb"},
                {"text": "whether smallholder farms could avoid catastrophic harvest failures.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "catastrophic"},
                {"text": "Instead of abandoning dry terraces,", "grammarRole": "modifier"},
                {"text": "villagers", "grammarRole": "subject"},
                {"text": "began to cultivate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "cultivate"},
                {"text": "heat-tolerant quinoa strains", "grammarRole": "object"},
                {"text": "that remained remarkably resilient", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "resilient"},
                {"text": "amid prolonged water scarcity.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "scarcity"},
                {"text": "Engineers", "grammarRole": "subject"},
                {"text": "also installed", "grammarRole": "verb"},
                {"text": "buried clay pipes", "grammarRole": "object"},
                {"text": "to irrigate crop roots directly", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "irrigate"},
                {"text": "alongside seasonal rainwater tanks.", "grammarRole": "modifier"},
                {"text": "Two-year field data", "grammarRole": "subject"},
                {"text": "now substantiate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "substantiate"},
                {"text": "that clay-pipe systems represent an economically feasible solution", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "feasible"},
                {"text": "for remote mountain communities.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "面对 2021 年安第斯山脉南部史无前例的淡水稀缺，农学家测试了小农户能否避免灾难性的绝收。村民们没有废弃干旱的梯田，"
                "而是开始种植耐高温藜麦品系，这些品系在长期缺水的情况下依然表现出惊人的抗逆韧性。工程师们还铺设了地下陶土管，"
                "配合季节性雨水收集罐直接灌溉作物根部。为期两年的田间数据如今证实，对偏远山区社区而言，陶土管系统是一种经济上可行的方案。"
            ),
            "comprehensionCheck": {
                "question": "综合运用第三阶全部阅读技能判断：下列哪一项完全符合上文事实（TRUE）？",
                "options": [
                    "Mountain villagers relied exclusively on buried clay pipes without storing any rainwater.",
                    "Heat-tolerant quinoa outperformed traditional barley yields during the 2021 drought.",
                    "Field evidence confirms that underground clay-pipe irrigation is financially viable for isolated highland villages.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "A 项撞上绝对词 exclusively（原文明确写了 alongside seasonal rainwater tanks）；"
                    "B 项撞上强加比较级 outperformed traditional barley（原文从未提过 barley 大麦）；"
                    "C 项完美同义替换最后一句：Field evidence confirms = field data substantiate，financially viable = economically feasible，isolated highland villages = remote mountain communities！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "multi_question_passage",
                "title": "第三阶 260 词三段式综合通关大考：复活古印加石渠（Reviving Ancient Waru-Waru Canals）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Around Lake Titicaca in the high Andes, three thousand eight hundred metres above sea level, severe night frosts and erratic seasonal droughts "
                            "have long threatened staple potato harvests. During the early 1970s, international development agencies heavily promoted imported diesel water "
                            "pumps and synthetic chemical fertilisers across the windswept plain, assuming industrial machinery would rapidly modernise traditional peasant farming. "
                            "Yet within a single decade, acute fuel scarcity and rising soil salinity forced local villagers to abandon most mechanised plots, "
                            "exposing a costly foreign misconception about fragile high-altitude ecology."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Seeking a far more resilient agricultural approach, archaeologist Clark Erickson teamed up with indigenous Quechua farming communities in 1984 "
                            "to reconstruct ancient pre-Inca raised earthen planting beds known locally as waru-waru, flanked by shallow sun-lit water canals. "
                            "During bright sunny afternoons, the dark canal water absorbs intense solar radiation and slowly releases gentle thermal warmth as protective mist after midnight, "
                            "blanketing delicate potato leaves against catastrophic sub-zero freeze damage. Simultaneously, nutrient-rich organic canal silt is "
                            "scooped onto the raised beds each spring to cultivate healthy crops without expensive synthetic chemicals."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Measured field harvests during the unprecedented 1990 regional drought firmly substantiated the enduring brilliance of this ancient hydraulic engineering: "
                            "restored waru-waru plots yielded an impressive ten tonnes of potatoes per hectare, compared with barely two tonnes harvested on "
                            "adjacent conventional ploughed fields. While rural sociologist Dr. Elena Morales strongly endorses waru-waru canal restoration as "
                            "ecologically and financially feasible, she cautions that initial manual earth-moving labour remains highly strenuous unless neighbouring villages pool "
                            "communal workforces. Today, high-resolution satellite mapping helps regional councils prioritize canal repairs where frost "
                            "risks are severest."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qTypeLabel": "List of Headings — Paragraph A 主旨配对",
                        "prompt": "Choose the most suitable heading for Paragraph A:",
                        "options": [
                            "The failure of imported modern agricultural methods on the high plateau",
                            "How satellite mapping identifies severe frost zones around Lake Titicaca",
                            "Pre-Inca rituals celebrated during annual spring potato harvests",
                        ],
                        "correctIndex": 0,
                        "explanation": "A 段先铺垫的的喀喀湖高寒背景与 1970s 引进柴油泵化肥，末句 `Yet within a decade... forced villagers to abandon most mechanised plots, exposing a costly misconception` 一锤定音：外来现代机械农业在高原折戟失败！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Which paragraph contains...（逆向具象还原）",
                        "prompt": "Which paragraph contains a direct numerical comparison of crop yields between restored canals and ordinary farms?",
                        "options": [
                            "Paragraph A",
                            "Paragraph B",
                            "Paragraph C（含 ten tonnes per hectare compared with barely two tonnes on adjacent conventional fields！）",
                        ],
                        "correctIndex": 2,
                        "explanation": "抽象词 `direct numerical comparison of crop yields` 逆向脑暴找产量数字对比，C 段首句 `ten tonnes of potatoes per hectare, compared with barely two tonnes on adjacent conventional fields` 精准命中！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Summary 摘要词性填空（Paragraph B · ONE WORD ONLY）",
                        "prompt": "At night, sun-warmed canals release mist to shield crops from frost, while fertile canal ____ is spread over raised beds every spring.",
                        "options": ["diesel", "silt", "radiation", "salinity"],
                        "correctIndex": 1,
                        "explanation": "顺着并列信号 `while` 对齐 B 段末句 `Simultaneously, nutrient-rich canal silt is scooped onto the beds each spring`，`fertile canal` 对应 `nutrient-rich canal`，直取不可数名词原词 `silt`（淤泥）！",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "Single MCQ & Matching Features — 学者观点排雷",
                        "prompt": "What point does Dr. Elena Morales make about restoring waru-waru canal systems?",
                        "options": [
                            "Digging the raised beds requires heavy physical effort that calls for collective village labour.",
                            "Restored canals produce fewer potatoes than fields treated with chemical fertilisers.",
                            "Diesel pumps remain more economically feasible than traditional earthen canals.",
                        ],
                        "correctIndex": 0,
                        "explanation": "圈出 C 段 `Dr. Elena Morales`：转折后 `she cautions that initial earth-moving labour remains strenuous unless villages pool communal workforces`（初期土方劳作极其繁重，除非村庄汇集集体劳力），第 1 项完美同义改写！",
                    },
                ],
            },
            {
                "kind": "paraphrase_reflex",
                "title": "第三阶收官验收：阅读 538 C1 高阶同义四连配",
                "pairs": [
                    {
                        "stem": "substantiate the claim",
                        "paraphrase": "back up the assertion with evidence",
                        "zh": "用事实证据证实该说法",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "acute freshwater scarcity",
                        "paraphrase": "freshwater supplies became severely scarce",
                        "zh": "严峻的淡水匮乏（名词短语 ⇄ 主系表）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "quinoa, barley, and potatoes",
                        "paraphrase": "high-altitude staple crops",
                        "zh": "藜麦、大麦与马铃薯 ➔ 高海拔主粮作物",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "on an unprecedented scale",
                        "paraphrase": "at a magnitude never witnessed before",
                        "zh": "以前所未有的规模 ➔ 达到此前从未见过的量级",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Engineers also installed buried clay pipes to irrigate crop roots directly alongside seasonal rainwater tanks, "
                    "cutting evaporation losses by sixty percent."
                ),
                "evidencePhrase": "to irrigate crop roots directly alongside seasonal rainwater tanks",
                "statement": "The highland irrigation trial depended solely on buried clay pipes to supply water to crop roots.",
                "answer": "FALSE",
                "step1Hint": "终极绝对词检验：盯紧题干『solely（唯一只靠）』，对照原文『alongside seasonal rainwater tanks』！",
                "explanation": (
                    "一眼揪出绝对词杀手 solely（= exclusively / only）！原文明确指出地下陶土管是『配合季节性雨水收集罐共同使用』，"
                    "与『唯独只靠陶土管』正面冲突，稳稳拿下 FALSE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Villagers began to cultivate heat-tolerant quinoa strains that remained remarkably resilient amid prolonged water scarcity, "
                    "preventing catastrophic harvest failures."
                ),
                "evidencePhrase": "heat-tolerant quinoa strains that remained remarkably resilient amid prolonged water scarcity",
                "statement": "Heat-tolerant quinoa strains required less fertiliser than conventional mountain potato crops.",
                "answer": "NOT GIVEN",
                "step1Hint": "终极强加比较检验：看到『less fertiliser than... potato crops』，快查这段话有没有提化肥和土豆，有没有摆天平？",
                "explanation": (
                    "教科书级 NOT GIVEN！原文只夸耐高温藜麦在缺水下抗逆性强（resilient），既没提化肥用量，也没提土豆对比，零脑补秒选 NOT GIVEN！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "两年田间数据如今证实，地下陶土管灌溉对偏远社区而言是一种经济上可行的方案。",
                "grammarHint": "主语 Two-year field data + 谓语 now substantiate + that 宾语从句。",
                "chunks": [
                    "Two-year field data",
                    "now substantiate that",
                    "buried clay-pipe irrigation",
                    "is an economically feasible solution",
                    "for remote communities.",
                ],
                "distractorChunks": [
                    "catastrophic scarcity",
                    "unprecedented frosts",
                ],
                "fullSentence": "Two-year field data now substantiate that buried clay-pipe irrigation is an economically feasible solution for remote communities.",
            },
        ],
        "optionalSearchKeywords": ["剑桥雅思阅读 全8大题型 总结", "IELTS reading 20 minute strategy"],
    },

    # =========================================================================
    # L4.1 (Order 33) — Part 2 平面地图方位课：基准点扫图与 16 个黄金方位表达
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
        "arenaJumpModule": "listening",
        "star3Homework": "通关听力必拼词库 Ch.04 方位地图词 + 完成 3 套平面地图听音锁位",
        "slides": [
            {
                "slideId": "L4.1_s1",
                "badge": "核心方法 1/3",
                "headline": "读图黄金 20 秒：锁罗盘、钉起点、顺时针默念旧地标！",
                "explanation": (
                    "为什么地图题录音一响你就彻底迷失方向？因为你光顾着看 A/B/C/D 空框，没看图上已经印好名字的『已知旧地标』！"
                    "考官指路永远只有一个公式：【回到起点 Entrance / Reception】+【经过图上已知旧地标】+【方位词】=【你的答案框】！"
                    "切记：每讲完 1~2 个建筑，导游极爱说 `Now, back at the main entrance...` 瞬间重置回起点，笔尖必须跟着按回大门！"
                ),
                "visualExample": {
                    "sentence": "Starting from the main entrance, walk past the reception desk along the central corridor.",
                    "highlights": [
                        {
                            "text": "Starting from the main entrance",
                            "role": "signal",
                            "label": "起点重置口令（笔尖立刻按回大门 Entrance！）",
                        },
                        {
                            "text": "walk",
                            "role": "verb",
                            "label": "行进动作",
                        },
                        {
                            "text": "past the reception desk",
                            "role": "modifier",
                            "label": "越过已知地标（走到前台更前方）",
                        },
                        {
                            "text": "along the central corridor",
                            "role": "modifier",
                            "label": "行进路线（沿着中央长廊）",
                        },
                    ],
                    "zhTranslation": "从正门入口出发，沿着中央走廊走过接待处前台。",
                },
                "quickCheck": {
                    "question": "做听力地图题时，导游刚讲完北边的 A 馆，下一句开头说『If you return to the reception area...』，你的笔尖该移到哪？",
                    "options": [
                        "继续停在北边 A 馆附近往北找",
                        "立刻移回地图下方的 Reception（接待处）基准点重新出发",
                        "随便猜一个离 A 馆最近的字母",
                    ],
                    "correctIndex": 1,
                    "why": "地图题 80% 的连环崩盘都是因为漏听了 `return to / back at / starting again from...` 起点重置信号！笔尖跟着回起点，永远不迷路。",
                },
            },
            {
                "slideId": "L4.1_s2",
                "badge": "核心方法 2/3",
                "headline": "三大必考相对位置：adjacent to（同侧紧邻）vs opposite（隔路正对）",
                "explanation": (
                    "Part 2 地图题几乎场场必考这三组相对方位，听清介词直接一秒锁字母："
                    "①【adjacent to / right next to / adjoining】紧挨着隔壁（在走廊或道路的**同一侧**，中间绝不隔马路）；"
                    "②【directly opposite / facing / across the path from】正对面（中间**必须隔着一条走廊 corridor、道路或池塘 pond**！）；"
                    "③【just past / slightly beyond】刚走过某地标半步远的那一个框！"
                ),
                "visualExample": {
                    "sentence": "The glass pavilion stands directly opposite the circular pond and adjacent to the rose garden.",
                    "highlights": [
                        {
                            "text": "The glass pavilion",
                            "role": "subject",
                            "label": "待选目标建筑（玻璃展亭）",
                        },
                        {
                            "text": "stands",
                            "role": "verb",
                            "label": "方位谓语",
                        },
                        {
                            "text": "directly opposite the circular pond",
                            "role": "signal",
                            "label": "方位线索 1（隔路正对着环形池塘）",
                        },
                        {
                            "text": "adjacent to the rose garden",
                            "role": "signal",
                            "label": "方位线索 2（同侧紧挨着玫瑰园隔壁）",
                        },
                    ],
                    "zhTranslation": "玻璃展亭正对着环形池塘，并且紧挨着玫瑰园。",
                },
                "quickCheck": {
                    "question": "走廊左边是图书馆（Library），隔着走廊正对面右边是 B 房间，图书馆同侧紧挨着北边是 A 房间。听到『adjacent to the library』该选谁？",
                    "options": [
                        "选 A 房间（同一侧紧挨隔壁 = adjacent to）",
                        "选 B 房间（隔走廊正对才是 opposite / facing）",
                        "两个都不对",
                    ],
                    "correctIndex": 0,
                    "why": "adjacent to 强调『毗邻相连、同侧紧挨』（选 A）；隔着走廊正对着的 B 房间在录音里会说成 directly opposite / across the corridor from the library！",
                },
            },
            {
                "slideId": "L4.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "室外曲线地形杀手锏：junction（岔路口）与 on the bend（弯道弧顶）",
                "explanation": (
                    "剑桥公园、农场或植物园地图里，小路弯弯曲曲，考官最爱盯三个特殊几何点出题："
                    "①【at the junction / intersection of Path A and Path B】在两条小路的交叉汇合口；"
                    "②【right on the bend / curve】正卡在小路或溪流拐弯的弧度顶角上；"
                    "③【罗盘方位铁律】图角画了 `N/S/E/W` 十字罗盘，耳机里 100% 报 `in the north-east corner / on the west bank`；没画罗盘才报 `top-right / bottom-left`！"
                ),
                "visualExample": {
                    "sentence": "At the junction where the pine trail meets the river, turn left towards the wooden café on the bend.",
                    "highlights": [
                        {
                            "text": "At the junction",
                            "role": "signal",
                            "label": "几何地标 1（在两路交汇的岔路口）",
                        },
                        {
                            "text": "turn left",
                            "role": "verb",
                            "label": "转向指令",
                        },
                        {
                            "text": "the wooden café",
                            "role": "object",
                            "label": "目标建筑（木屋咖啡馆）",
                        },
                        {
                            "text": "on the bend",
                            "role": "signal",
                            "label": "几何地标 2（正好卡在道路拐弯的弯道弧顶处！）",
                        },
                    ],
                    "zhTranslation": "在松林步道与河流交汇的岔路口左转，朝弯道处的木屋咖啡馆走去。",
                },
                "quickCheck": {
                    "question": "地图上一条小路走到中段拐了一个大急弯，H 框正好画在这个拐弯弧度外侧。录音里最可能怎么描述 H 框？",
                    "options": [
                        "at the very end of the straight corridor",
                        "right on the bend in the path",
                        "in the middle of the circular pond",
                    ],
                    "correctIndex": 1,
                    "why": "`on the bend`（在道路拐弯处）是剑桥地图题的万年宠儿，听见 bend / curve 目光立刻去抓地图上弯曲弧度最显眼的那一段路！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "ad(靠近) + jac(贴着) + ent ➔ 同侧紧贴隔壁的（搭配 adjacent to = right next to）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "紧邻的，毗连的",
            },
            {
                "word": "opposite",
                "syllables": ["op", "po", "site"],
                "morphemeTip": "op(相对) + pos(放) + ite ➔ 隔路、隔河或隔走廊正对面的",
                "phonetic": "/ˈɒpəzɪt/",
                "pos": "prep.",
                "zh": "在……对面；adj. 对面的",
            },
            {
                "word": "junction",
                "syllables": ["junc", "tion"],
                "morphemeTip": "junct(连接交汇，同 join) + ion ➔ 两条路交汇的『交叉路口、岔路口』",
                "phonetic": "/ˈdʒʌŋkʃn/",
                "pos": "n.",
                "zh": "交叉路口，汇合处",
            },
            {
                "word": "corridor",
                "syllables": ["cor", "ri", "dor"],
                "morphemeTip": "corr(通行) + idor ➔ 室内连通各房间的长『走廊』（注意双写 r、结尾 -dor！）",
                "phonetic": "/ˈkɒrɪdɔː(r)/",
                "pos": "n.",
                "zh": "走廊，通道",
            },
            {
                "word": "pavilion",
                "syllables": ["pa", "vil", "ion"],
                "morphemeTip": "pa + vil + ion ➔ 公园里的『凉亭、展馆』或球场边的『看台更衣楼』",
                "phonetic": "/pəˈvɪliən/",
                "pos": "n.",
                "zh": "亭子，展馆，看台楼",
            },
            {
                "word": "reception",
                "syllables": ["re", "cep", "tion"],
                "morphemeTip": "re(迎接) + cept(接待) + ion ➔ 大门入口处的『接待前台』（地图题核心基准点）",
                "phonetic": "/rɪˈsepʃn/",
                "pos": "n.",
                "zh": "接待处，前台",
            },
            {
                "word": "circular",
                "syllables": ["cir", "cu", "lar"],
                "morphemeTip": "circul(圆圈) + ar ➔ 圆形的、环形的（circular pond 圆形池塘 / circular path 环形步道）",
                "phonetic": "/ˈsɜːkjələ(r)/",
                "pos": "adj.",
                "zh": "圆形的，环形的",
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "entr(进入) + ance ➔ 入口、大门（注意 tr 中间没有 e：en-trance！）",
                "phonetic": "/ˈentrəns/",
                "pos": "n.",
                "zh": "入口，大门",
            },
        ],
        "microReading": {
            "title": "河畔植物园改造导览录音稿（Botanical Park Audio Tour）",
            "segments": [
                {"text": "Welcome to Riverside Gardens!", "grammarRole": "normal"},
                {"text": "Right here inside the main entrance,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "visitors", "grammarRole": "subject"},
                {"text": "can collect", "grammarRole": "verb"},
                {"text": "maps", "grammarRole": "object"},
                {"text": "at our renovated reception counter.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reception"},
                {"text": "If you walk straight down the glass corridor,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "corridor"},
                {"text": "you", "grammarRole": "subject"},
                {"text": "will emerge", "grammarRole": "verb"},
                {"text": "beside a circular lily pond.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "circular"},
                {"text": "The new orchid house", "grammarRole": "subject"},
                {"text": "sits", "grammarRole": "verb"},
                {"text": "immediately adjacent to the tool shed", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "on your east side.", "grammarRole": "modifier"},
                {"text": "Continue north", "grammarRole": "verb"},
                {"text": "until you reach the main junction", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "junction"},
                {"text": "of the oak path and the stream,", "grammarRole": "modifier"},
                {"text": "where", "grammarRole": "connector"},
                {"text": "our bamboo tea pavilion", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pavilion"},
                {"text": "stands", "grammarRole": "verb"},
                {"text": "directly opposite the old watermill.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "opposite"},
            ],
            "fullZhTranslation": (
                "欢迎来到河畔花园！就在正门入口里面，游客可以在我们翻新过的接待前台领取地图。如果您沿着玻璃长廊一直往前走，"
                "出来就会看到一个圆形睡莲池。新建的兰花馆就在您东侧、紧挨着工具棚的隔壁。继续往北走，直到抵达橡树步道与溪流交汇的"
                "主岔路口，我们的竹制茶亭就坐落在老水车的正对面。"
            ),
            "comprehensionCheck": {
                "question": "根据导游的方位描述，『新建的兰花馆（new orchid house）』和『竹制茶亭（bamboo tea pavilion）』分别位于哪里？",
                "options": [
                    "兰花馆在老水车正对面；茶亭在大门前台里面",
                    "兰花馆在东侧紧挨着工具棚（adjacent to the tool shed）；茶亭在北边岔路口、老水车的正对面（opposite the old watermill）",
                    "兰花馆在圆形睡莲池正中央；茶亭在玻璃长廊南端",
                ],
                "correctIndex": 1,
                "explanation": (
                    "抓准两组黄金定位词伙：orchid house 对应 `adjacent to the tool shed on your east side`；"
                    "bamboo tea pavilion 对应 `at the main junction... directly opposite the old watermill`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 地图题方位描述同义四连配",
                "pairs": [
                    {
                        "stem": "immediately adjacent to",
                        "paraphrase": "right next door to",
                        "zh": "同侧紧挨着隔壁",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "directly opposite the pond",
                        "paraphrase": "facing across the water",
                        "zh": "隔水/隔路正对着（介词 ⇄ 分词短语）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "where the two trails meet",
                        "paraphrase": "at the path junction",
                        "zh": "两条步道交汇处 ➔ 在小路岔路口",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "just past the reception",
                        "paraphrase": "not stopping until slightly beyond the desk",
                        "zh": "刚走过前台一点 ➔ 越过服务台半步处",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与失爆提醒：『main entrance』辅元连读 /meɪˈnentrəns/；『straight down』中 /t/ 遇到 /d/ 失去爆破不吐气，只留停顿直接发 down！",
                "speakText": "Starting from the main entrance, walk straight down the glass corridor until you pass the pond.",
                "template": "Starting from the main [0], walk straight down the glass [1] until you pass the pond.",
                "expectedWords": ["entrance", "corridor"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "弱读提醒：『adjacent to』里前一个 /t/ 与后一个 /t/ 合二为一读作 /əˈdʒeɪsn tə/，to 弱读为轻巧的 /tə/，拼写切勿漏掉末尾 t！",
                "speakText": "The wooden tea pavilion stands right on the bend, immediately adjacent to the rose garden.",
                "template": "The wooden tea [0] stands right on the bend, immediately [1] to the rose garden.",
                "expectedWords": ["pavilion", "adjacent"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "地形名词预判：空前有定冠词『the』、空后接『of the pine trail and the river path』，听音填入表示『交叉路口』的 8 字母单数名词：",
                "contextBefore": "Walk past the circular lily pond until you reach the",
                "contextAfter": "of the pine trail and the river path.",
                "answers": ["junction"],
                "speakText": "Walk past the circular lily pond until you reach the junction of the pine trail and the river path.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "从正门入口出发，竹制茶亭坐落在老水车的正对面、紧挨着玫瑰园。",
                "grammarHint": "Starting from... 分词起点短语 + 主谓 stands directly opposite A + and adjacent to B。",
                "chunks": [
                    "Starting from the main entrance,",
                    "the bamboo tea pavilion",
                    "stands directly opposite",
                    "the old watermill",
                    "and adjacent to the rose garden.",
                ],
                "distractorChunks": [
                    "corridor junctions",
                    "on circular reception",
                ],
                "fullSentence": "Starting from the main entrance, the bamboo tea pavilion stands directly opposite the old watermill and adjacent to the rose garden.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 2 地图题 16个方位词", "IELTS listening map labelling tips"],
    },

    # =========================================================================
    # L4.2 (Order 34) — 流程图、表格与大纲填空节奏课：横纵表头与防跟丢自救法则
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
        "arenaJumpModule": "listening",
        "star3Homework": "通关听力必拼词库 Ch.12~13 场景核心词 + 完成表格与流程图连续听写 3 套",
        "slides": [
            {
                "slideId": "L4.2_s1",
                "badge": "核心方法 1/3",
                "headline": "表格填空（Table Completion）读题密码：横看表头定词性，顺着题号看邻居！",
                "explanation": (
                    "拿到一张四列五行的表格填空题，审题 20 秒只干两件事："
                    "①【扫顶行横表头】如果第三列表头印着 `Maximum Dimension / Fee ($) / Material`，哪怕空格前一个字都没有，你也瞬间知道这一列全填『尺寸 / 金额数字 / 原材料名词』！"
                    "②【圈同行左边已知格】严格顺着题号 `11 ➔ 12 ➔ 13` 走，把每一行已经印出来的旧信息（如 `Workshop B / Glass bottles`）圈出来——录音一念到它，就是在给你报幕『下一秒要报本行答案啦』！"
                ),
                "visualExample": {
                    "sentence": "Visitors booking the weekend pottery workshop must pay a refundable deposit of fifteen pounds.",
                    "highlights": [
                        {
                            "text": "weekend pottery workshop",
                            "role": "object",
                            "label": "表格左列已知报幕词（听到它视线立刻锁死这一行！）",
                        },
                        {
                            "text": "must pay",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "a refundable deposit",
                            "role": "object",
                            "label": "高频必拼答案词（可退还的押金/订金 deposit）",
                        },
                        {
                            "text": "of fifteen pounds",
                            "role": "modifier",
                            "label": "右列已知金额参照（帮你在长句里反向夹死中间名词！）",
                        },
                    ],
                    "zhTranslation": "预订周末陶艺工作坊的访客必须支付十五英镑的可退还押金。",
                },
                "quickCheck": {
                    "question": "表格顶行第三列表头印着『 Requirement 』，同行第一列印着『 Silver Membership 』，第三列写着『 pay an initial ____ 』。听到 Silver Membership 后该抓什么？",
                    "options": [
                        "抓 an 后面的元音开头词",
                        "注意空前已经是 an initial（元音被 initial 接住了！），后面紧跟一个单数付款类名词（如 deposit / fee）！",
                        "填形容词 silver",
                    ],
                    "correctIndex": 1,
                    "why": "超级细节防坑！很多同学看到 `an` 以为答案首字母必须元音，却没看清 `an` 后面已经印着元音开头的 `initial` 了！空格本身填辅音开头的单数名词 `deposit` 完全合法！",
                },
            },
            {
                "slideId": "L4.2_s2",
                "badge": "核心方法 2/3",
                "headline": "工序流程图（Flow-chart）节奏密码：抓推进路标 + 被动语态还原！",
                "explanation": (
                    "Part 2/3 流程图展示『回收塑料 / 制作奶酪 / 论文审批』的 Step 1 ➔ Step 5 箭头链："
                    "①【工序推进路标词】每跳一个箭头框，录音必报 `Once sorted... / Prior to heating... / In the subsequent stage... / Following inspection...`；"
                    "②【主动变被动换装】录音里工人口语常说主动句 `Technicians inspect each jar for cracks`，而卷面方框里印的是浓缩被动短语 `Jars are checked for ____` 或 `Careful ____ of jars`！"
                ),
                "visualExample": {
                    "sentence": "In the subsequent stage, crushed glass passes through a magnetic filter before entering the packaging line.",
                    "highlights": [
                        {
                            "text": "In the subsequent stage",
                            "role": "signal",
                            "label": "跳框路标口令（提示箭头已进入下一道工序框！）",
                        },
                        {
                            "text": "crushed glass",
                            "role": "subject",
                            "label": "工序主语（碎玻璃）",
                        },
                        {
                            "text": "passes through a magnetic filter",
                            "role": "verb",
                            "label": "当前框核心动作与器械答案词（通过磁性过滤器 filter）",
                        },
                        {
                            "text": "before entering the packaging line",
                            "role": "modifier",
                            "label": "下一框已知路标预警（进入包装流水线 packaging）",
                        },
                    ],
                    "zhTranslation": "在随后的阶段中，碎玻璃先通过一道磁性过滤器，再进入包装流水线。",
                },
                "quickCheck": {
                    "question": "流程图 Step 3 框印着：『 Metal caps removed by a magnetic ____ 』，下面箭头 Step 4 框印着：『 Packaging line 』。听到上面例句应填？",
                    "options": [
                        "packaging（看串行了，抄了下一框已经印出来的词！）",
                        "filter（subsequent stage 切入 Step 3，a magnetic 后锁定单数器械名词 filter，before packaging 正好印证还没进 Step 4！）",
                        "crushed（词性错误）",
                    ],
                    "correctIndex": 1,
                    "why": "利用下一框的已知词 `packaging` 做下界护栏，稳稳把中间的 `magnetic filter` 卡死在 Step 3 空格里！",
                },
            },
            {
                "slideId": "L4.2_s3",
                "badge": "考场避坑 3/3",
                "headline": "0.5 秒断尾自救铁律：听见下一行路标，上一题立刻判死刑翻篇！",
                "explanation": (
                    "听力考场最惨烈的事故：你在 Q14 纠结 `brochure` 怎么拼，停笔想了 4 秒，结果录音已经念完 Q15、Q16 了！"
                    "【保七争八自救纪律】：眼睛永远**同时余光瞄着下一题（Q15）的左列已知路标词**！"
                    "哪怕 Q14 只写了前三个字母 `bro-`，一旦耳机里蹦出 Q15 左列那个已知词，笔尖 **0.5 秒内强制跳到 Q15**，留着 `bro-` 等音频播完的检查间隙再补全拼写！"
                ),
                "visualExample": {
                    "sentence": "Applicants must register online by Friday to receive a printed safety brochure before checking parcel dimensions.",
                    "highlights": [
                        {
                            "text": "register online by Friday",
                            "role": "verb",
                            "label": "上一行动作（周五前在线注册登记 register）",
                        },
                        {
                            "text": "a printed safety brochure",
                            "role": "object",
                            "label": "高频易拼错答案词（纸质安全宣传册 brochure——注意 ch 发 /ʃ/！）",
                        },
                        {
                            "text": "before checking parcel dimensions",
                            "role": "modifier",
                            "label": "下一行路标词（核对包裹长宽高尺寸 dimensions）",
                        },
                    ],
                    "zhTranslation": "申请人必须在周五前在线注册，以便在核对包裹尺寸前领取纸质安全宣传手册。",
                },
                "quickCheck": {
                    "question": "听力高频词『宣传小册子』读作 /ˈbrəʊʃə(r)/（听起来像 bro-sher），它的唯一正确英文拼写是？",
                    "options": [
                        "broshure（按发音瞎拼 sh，0 分！）",
                        "brochure（法语借词 ch 发 /ʃ/ 音：bro-chure，与 machine / chef 同理！）",
                        "broucher（元音顺序颠倒，0 分！）",
                    ],
                    "correctIndex": 1,
                    "why": "`brochure`（宣传册）是雅思听力表格题排名前十的高频易错拼写词！记住 `bro + chure`，法语词根 `ch` 发 `/ʃ/` 音，默写三遍永不再错！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "subsequent",
                "syllables": ["sub", "se", "quent"],
                "morphemeTip": "sub(紧跟在后) + sequ(跟随) + ent ➔ 随后的、紧接着的（流程图跳框路标词，= following / next）",
                "phonetic": "/ˈsʌbsɪkwənt/",
                "pos": "adj.",
                "zh": "随后的，后来的",
            },
            {
                "word": "filter",
                "syllables": ["fil", "ter"],
                "morphemeTip": "filt(毛毡滤布) + er ➔ 过滤器、滤网；v. 过滤（净水、空气、回收流程图高频必拼词）",
                "phonetic": "/ˈfɪltə(r)/",
                "pos": "n.",
                "zh": "过滤器，滤网；v. 过滤",
            },
            {
                "word": "packaging",
                "syllables": ["pack", "ag", "ing"],
                "morphemeTip": "package(包裹去 e) + ing ➔ 商品外包装、包装工序（不可数名词，注意中间是 a 不是 e：pack-ag-ing！）",
                "phonetic": "/ˈpækɪdʒɪŋ/",
                "pos": "n.",
                "zh": "包装，包装材料",
            },
            {
                "word": "dimension",
                "syllables": ["di", "men", "sion"],
                "morphemeTip": "di(分开) + mens(测量，同 measure) + ion ➔ 长宽高『尺寸、维度』（表格表头常考复数 dimensions）",
                "phonetic": "/daɪˈmenʃn/",
                "pos": "n.",
                "zh": "尺寸，长宽高；维度",
            },
            {
                "word": "deposit",
                "syllables": ["de", "pos", "it"],
                "morphemeTip": "de(放下) + pos(放置) + it ➔ 先放那儿压着的钱『押金、订金』；或地质『沉积矿床』",
                "phonetic": "/dɪˈpɒzɪt/",
                "pos": "n.",
                "zh": "押金，订金；存款；沉积物",
            },
            {
                "word": "brochure",
                "syllables": ["bro", "chure"],
                "morphemeTip": "bro + chure(ch 发 /ʃ/ 音) ➔ 旅游或展会『宣传小册子』（Part 1/2 表格必拼重灾词！）",
                "phonetic": "/ˈbrəʊʃə(r)/",
                "pos": "n.",
                "zh": "资料手册，宣传小册子",
            },
            {
                "word": "register",
                "syllables": ["reg", "is", "ter"],
                "morphemeTip": "reg(记录归档) + ister ➔ 登记、注册报名（名词 registration）",
                "phonetic": "/ˈredʒɪstə(r)/",
                "pos": "v.",
                "zh": "登记，注册；n. 登记表",
            },
            {
                "word": "inspect",
                "syllables": ["in", "spect"],
                "morphemeTip": "in(往里) + spect(仔细看) ➔ 仔细检查、质检视察（流程图常与 check for faults 同义替换）",
                "phonetic": "/ɪnˈspekt/",
                "pos": "v.",
                "zh": "检查，审视，视察",
            },
        ],
        "microReading": {
            "title": "玻璃回收厂工序流程图讲解（Glass Recycling Flow-Chart Briefing）",
            "segments": [
                {"text": "Before delivery trucks arrive,", "grammarRole": "modifier"},
                {"text": "suppliers", "grammarRole": "subject"},
                {"text": "must register", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "register"},
                {"text": "each container's exact dimension", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dimension"},
                {"text": "and pay a small crate deposit,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "as listed in our factory brochure.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "brochure"},
                {"text": "First,", "grammarRole": "connector"},
                {"text": "optical cameras", "grammarRole": "subject"},
                {"text": "inspect", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "inspect"},
                {"text": "incoming bottles", "grammarRole": "object"},
                {"text": "to remove ceramics.", "grammarRole": "modifier"},
                {"text": "In the subsequent stage,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsequent"},
                {"text": "crushed glass", "grammarRole": "subject"},
                {"text": "moves through", "grammarRole": "verb"},
                {"text": "a rotating steel filter", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "filter"},
                {"text": "that traps metal lids", "grammarRole": "modifier"},
                {"text": "prior to protective cardboard packaging.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "packaging"},
            ],
            "fullZhTranslation": (
                "在送货卡车抵达之前，供应商必须按照我们工厂手册中所列的规定，登记每个集装箱的精确尺寸并支付少量周转箱押金。"
                "首先，光学摄像头会检查运入的瓶子以剔除陶瓷杂质。在随后的阶段中，碎玻璃会通过一个旋转钢制过滤器以拦截金属瓶盖，"
                "最后再进入保护性纸板包装工序。"
            ),
            "comprehensionCheck": {
                "question": "流程图填空：Step 1『Optical cameras check bottles for ceramics』 ➔ Step 2『Metal lids caught by a rotating steel ____』 ➔ Step 3『Cardboard packaging』。Step 2 应填？",
                "options": [
                    "brochure",
                    "filter（In the subsequent stage 推进到 Step 2，traps 替换 caught，prior to packaging 卡死下界，锁定原词 filter！）",
                    "deposit",
                ],
                "correctIndex": 1,
                "explanation": (
                    "借助 Step 1 的 `ceramics` 与 Step 3 的 `packaging` 上下夹击，顺着 `In the subsequent stage` 直接锁死 `a rotating steel filter`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 流程图与表格表头同义四连配",
                "pairs": [
                    {
                        "stem": "in the next step",
                        "paraphrase": "during the subsequent stage",
                        "zh": "在下一步 / 在随后的工序阶段",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "safety inspection of bottles",
                        "paraphrase": "cameras carefully inspect each bottle",
                        "zh": "瓶子安全质检（名词表头 ⇄ 主谓宾原音）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "length, width, and height",
                        "paraphrase": "maximum parcel dimensions",
                        "zh": "长、宽与高 ➔ 包裹最大尺寸规格",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "refundable deposit",
                        "paraphrase": "upfront money returned afterwards",
                        "zh": "可退还押金 ➔ 事后退回的前期垫付款",
                        "ruleType": "反义否定",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与拼写提醒：『pass through a』连读为 /pɑːs θruː ə/；注意第二个空『包装』拼写中间是 a（pack-ag-ing），切勿多写 e！",
                "speakText": "Once crushed, the glass fragments pass through a fine filter before entering the packaging unit.",
                "template": "Once crushed, the glass fragments pass through a fine [0] before entering the [1] unit.",
                "expectedWords": ["filter", "packaging"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "表格物品名词预判：空前有『a printed welcome』，注意法语借词 ch 发 /ʃ/ 音的 8 字母单数名词『宣传手册』：",
                "contextBefore": "Every visitor who registers online receives a printed welcome",
                "contextAfter": "at the museum gate.",
                "answers": ["brochure"],
                "speakText": "Every visitor who registers online receives a printed welcome brochure at the museum gate.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "流程图跳框路标听辨：空前有定冠词『the』、空后有『stage』，填入表示『随后的、紧接着的』10 字母形容词：",
                "contextBefore": "Once the clay cools down, technicians glaze the tiles during the",
                "contextAfter": "stage of production.",
                "answers": ["subsequent"],
                "speakText": "Once the clay cools down, technicians glaze the tiles during the subsequent stage of production.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在进行纸板包装之前，光学摄像头会仔细检查每个瓶子，并在随后的阶段过滤杂质。",
                "grammarHint": "Prior to... 时间介词短语前置 + 主句并列谓语 carefully inspect... and filter...",
                "chunks": [
                    "Prior to cardboard packaging,",
                    "optical cameras",
                    "carefully inspect each bottle",
                    "and filter impurities",
                    "in the subsequent stage.",
                ],
                "distractorChunks": [
                    "refundable deposits",
                    "printed brochures",
                ],
                "fullSentence": "Prior to cardboard packaging, optical cameras carefully inspect each bottle and filter impurities in the subsequent stage.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 流程图 表格填空 信号词", "brochure packaging 雅思听力高频拼写"],
    },

    # =========================================================================
    # L4.3 (Order 35) — 听力 179 核心密码：题干与原音的「同义改写」与「释义解释」
    # =========================================================================
    {
        "lessonId": "L4.3",
        "stageId": "stage_4",
        "order": 35,
        "skillTag": "listening",
        "title": "听力 179 核心密码：题干与原音的「同义改写」与「释义解释」",
        "subtitle": "为什么每个音都听清了却填不出空？建立『卷面书面词 ⇄ 耳机口语大白话』0.3 秒听辨反射",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱：听力 179 单元 1~2 + 盲听跟打 30 组题干-原音转换句",
        "slides": [
            {
                "slideId": "L4.3_s1",
                "badge": "核心方法 1/3",
                "headline": "揭开听力漏填真相：你死等卷面那个词，录音却换了一句大白话！",
                "explanation": (
                    "新手做听力填空最大的痛苦：『我一直在等卷面上的 `a lack of ____`，结果整段播完了也没听见 `lack`！』"
                    "因为剑桥听力 **179 核心考点词铁律**是：卷面印书面浓缩词，录音故意说口语同义词或整句解释！"
                    "卷面印 `due to a lack of ____` ➔ 耳机里读的是 `because we're facing a severe shortage of instructors`！"
                    "只有提前知道 `lack` 在耳机里可能变成 `shortage / not enough`，你才能瞬间扑住后面的答案 `instructors`！"
                ),
                "visualExample": {
                    "sentence": "Weekend climbing classes were postponed because the centre faced an unexpected shortage of certified coaches.",
                    "highlights": [
                        {
                            "text": "were postponed",
                            "role": "verb",
                            "label": "179 高频转换 1（被推迟延期 ⇄ 音频常说 were put back / delayed）",
                        },
                        {
                            "text": "because",
                            "role": "signal",
                            "label": "因果对齐点（对应卷面 due to / owing to）",
                        },
                        {
                            "text": "an unexpected shortage of",
                            "role": "object",
                            "label": "179 高频转换 2（意料之外的短缺 ⇄ 卷面常印 a sudden lack of）",
                        },
                        {
                            "text": "certified coaches",
                            "role": "modifier",
                            "label": "真正要抓进空格的答案词（持证教练 coaches）",
                        },
                    ],
                    "zhTranslation": "周末攀岩课被推迟了，因为中心面临持证教练的意外短缺。",
                },
                "quickCheck": {
                    "question": "卷面印着：『Climbing sessions delayed owing to a lack of qualified ____』（限一词）。听到上面例句时，哪个词是等价替换了 delayed？",
                    "options": [
                        "certified（这是替换 qualified 有资质的！）",
                        "postponed（postponed = delayed = put back 推迟延期；shortage = lack 短缺；最终抓出答案词 coaches！）",
                        "unexpected",
                    ],
                    "correctIndex": 1,
                    "why": "一句短短的听力原音连埋三处 179 同义转换：`postponed ⇄ delayed`、`shortage ⇄ lack`、`certified ⇄ qualified`，看穿这三层外壳，答案 `coaches` 手到擒来！",
                },
            },
            {
                "slideId": "L4.3_s2",
                "badge": "核心方法 2/3",
                "headline": "听力 179 头号变形：『一个高冷形容词 ⇄ 一整句口语大白话释义』！",
                "explanation": (
                    "阅读是『书面词换书面词』，而听力 Part 1–3 是活人对话，最爱用**口语长句去解释卷面上的单个词**！必背四大高频对："
                    "① 卷面印 `annual`（年度的）⇄ 耳机读 `held once every twelve months`；"
                    "② 卷面印 `mandatory / compulsory`（强制必选）⇄ 耳机读 `everyone is required to attend, no exceptions`；"
                    "③ 卷面印 `complimentary / free of charge`（免费赠送）⇄ 耳机读 `included at no extra cost / you don't pay a penny`；"
                    "④ 卷面印 `vacant`（空缺的）⇄ 耳机读 `unfilled positions / nobody is using the room`！"
                ),
                "visualExample": {
                    "sentence": "Safety helmets are complimentary for beginners, whereas attending the ten-minute briefing is mandatory.",
                    "highlights": [
                        {
                            "text": "Safety helmets",
                            "role": "subject",
                            "label": "前半句答案物品（安全头盔）",
                        },
                        {
                            "text": "are complimentary",
                            "role": "verb",
                            "label": "179 免费王牌词（免费赠送的 ⇄ 卷面印 provided free of charge / no extra fee）",
                        },
                        {
                            "text": "whereas",
                            "role": "signal",
                            "label": "对比转折路标",
                        },
                        {
                            "text": "is mandatory",
                            "role": "signal",
                            "label": "179 强制王牌词（强制性的 ⇄ 音频常解释为 everyone has to take part）",
                        },
                    ],
                    "zhTranslation": "初学者的安全头盔是免费提供的，而参加十分钟的安全简报则是强制性的。",
                },
                "quickCheck": {
                    "question": "卷面笔记印着：『Items provided at no extra cost: towels and safety ____』。耳机里读出上面例句，哪个词提示你头盔是『at no extra cost』？",
                    "options": [
                        "mandatory（这是强制必须参加的意思，千万别和免费搞混！）",
                        "complimentary（注意中间是 i！表示『免费赠送的』= free of charge / at no extra cost！）",
                        "beginners",
                    ],
                    "correctIndex": 1,
                    "why": "`complimentary`（免费赠送的，带 i）在酒店、航空、健身房场景出场率极高！一听见 `/ˌkɒmplɪˈmentri/` 大脑立刻弹出 `= FREE`，稳稳填出 `helmets`！",
                },
            },
            {
                "slideId": "L4.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "听力 179 二号变形：主动变被动 & 否定词换禁止动词！",
                "explanation": (
                    "审题预判时还要防备两种句式翻转："
                    "①【语态翻转】卷面写 `The main hall is being renovated`（正在被翻新），耳机读主动句 `Builders are refurbishing the main hall`；"
                    "②【否定合并】卷面写 `Strictly no ____ allowed in the pool area`（严禁携带某物），耳机读单个禁止动词 `We strictly prohibit glass bottles near the water`（`no... allowed ⇄ prohibit / ban / forbid`）！"
                ),
                "visualExample": {
                    "sentence": "Club rules strictly prohibit glass bottles poolside while crews renovate the indoor changing rooms.",
                    "highlights": [
                        {
                            "text": "strictly prohibit",
                            "role": "verb",
                            "label": "179 禁止动词（严格禁止 ⇄ 卷面常印 are not permitted / no... allowed）",
                        },
                        {
                            "text": "glass bottles",
                            "role": "object",
                            "label": "被禁止的物品答案词",
                        },
                        {
                            "text": "crews renovate",
                            "role": "verb",
                            "label": "179 翻新动词（施工队翻新整修 ⇄ refurbish / upgrade）",
                        },
                        {
                            "text": "the indoor changing rooms",
                            "role": "object",
                            "label": "被翻新的场所（室内更衣室）",
                        },
                    ],
                    "zhTranslation": "在施工队翻新室内更衣室期间，俱乐部规定严禁在泳池边携带玻璃瓶。",
                },
                "quickCheck": {
                    "question": "卷面印着：『Poolside rule: glass ____ are not permitted』（ONE WORD ONLY）。听到上面例句应填？",
                    "options": [
                        "glass bottles（超字数，且 glass 已经印在空前了，重复抄写必扣分！）",
                        "bottles（are not permitted 被动否定对应主动动词 strictly prohibit，空前已有 glass，精准只填复数原词 bottles！）",
                        "prohibit（词性错误）",
                    ],
                    "correctIndex": 1,
                    "why": "两大考场细节满分合体：① 听懂 `prohibit ⇄ are not permitted` 主动变被动否定；② 看清空前已印 `glass`，绝不重抄，只填 `bottles`！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "mandatory",
                "syllables": ["man", "da", "to", "ry"],
                "morphemeTip": "mand(命令，同 command) + atory ➔ 命令必须执行的『强制性的』（= compulsory / required）",
                "phonetic": "/ˈmændətəri/",
                "pos": "adj.",
                "zh": "强制的，必须履行的",
            },
            {
                "word": "postpone",
                "syllables": ["post", "pone"],
                "morphemeTip": "post(往后推) + pone(放) ➔ 往后推迟、延期（口语最爱替换为 put back / delay）",
                "phonetic": "/pəˈspəʊn/",
                "pos": "v.",
                "zh": "推迟，延期",
            },
            {
                "word": "shortage",
                "syllables": ["short", "age"],
                "morphemeTip": "short(短缺不够) + age(名词) ➔ 缺乏、人手或物资不足（常替换 lack / scarcity）",
                "phonetic": "/ˈʃɔːtɪdʒ/",
                "pos": "n.",
                "zh": "短缺，不足，缺乏",
            },
            {
                "word": "vacant",
                "syllables": ["va", "cant"],
                "morphemeTip": "vac(空，同 vacation 休假空出来) + ant ➔ 房间空着的、职位『空缺未招满的』（名词 vacancy）",
                "phonetic": "/ˈveɪkənt/",
                "pos": "adj.",
                "zh": "空着的；（职位）空缺的",
            },
            {
                "word": "annual",
                "syllables": ["an", "nu", "al"],
                "morphemeTip": "annu(年，同 anniversary 周年) + al ➔ 一年一度的、年度的（常替换为 once a year / yearly）",
                "phonetic": "/ˈænjuəl/",
                "pos": "adj.",
                "zh": "每年的，一年一度的",
            },
            {
                "word": "complimentary",
                "syllables": ["com", "pli", "men", "ta", "ry"],
                "morphemeTip": "注意中间是 pli(礼貌赠送) ➔ 酒店/俱乐部『免费赠送的』（= free of charge）",
                "phonetic": "/ˌkɒmplɪˈmentri/",
                "pos": "adj.",
                "zh": "免费赠送的；赞美的",
            },
            {
                "word": "prohibit",
                "syllables": ["pro", "hib", "it"],
                "morphemeTip": "pro(提前挡在前面) + hibit(按住) ➔ 严令禁止（= ban / forbid / not allow）",
                "phonetic": "/prəˈhɪbɪt/",
                "pos": "v.",
                "zh": "禁止，不准",
            },
            {
                "word": "renovate",
                "syllables": ["ren", "o", "vate"],
                "morphemeTip": "re(重新) + nov(新，同 novel 新奇) + ate ➔ 把旧建筑『翻新、整修』（= refurbish）",
                "phonetic": "/ˈrenəveɪt/",
                "pos": "v.",
                "zh": "翻新，整修，修复",
            },
        ],
        "microReading": {
            "title": "社区体育中心会员通知录音稿（Community Sports Centre Notice）",
            "segments": [
                {"text": "Good morning, members!", "grammarRole": "normal"},
                {"text": "Because contractors", "grammarRole": "connector"},
                {"text": "need to renovate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "renovate"},
                {"text": "our main pool roof,", "grammarRole": "object"},
                {"text": "we must postpone", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "postpone"},
                {"text": "the annual swimming gala", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "annual"},
                {"text": "until November.", "grammarRole": "modifier"},
                {"text": "We also face", "grammarRole": "verb"},
                {"text": "a temporary lifeguard shortage,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "shortage"},
                {"text": "leaving two evening posts vacant.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vacant"},
                {"text": "Meanwhile,", "grammarRole": "connector"},
                {"text": "gym inductions", "grammarRole": "subject"},
                {"text": "remain mandatory", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "mandatory"},
                {"text": "for newcomers,", "grammarRole": "modifier"},
                {"text": "though lockers are complimentary.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "complimentary"},
                {"text": "Finally,", "grammarRole": "connector"},
                {"text": "new rules strictly prohibit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "prohibit"},
                {"text": "outdoor shoes on wooden courts.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "会员们早上好！由于承包商需要翻新我们的主泳池屋顶，我们不得不将一年一度的游泳盛会推迟至十一月。我们还面临临时的救生员短缺，"
                "导致两个晚班岗位空缺。与此同时，新会员仍必须强制参加健身房入门培训，不过储物柜是免费提供的。最后，新规严禁穿室外鞋进入木地板球场。"
            ),
            "comprehensionCheck": {
                "question": "假如卷面大纲印着：『Yearly swim competition put back to ____ due to roof refurbishment』，对应上文应填？",
                "options": [
                    "November（Yearly=annual，swim competition=swimming gala，put back=postpone，refurbishment=renovate，锁死月份 November！）",
                    "shortage",
                    "lockers",
                ],
                "correctIndex": 0,
                "explanation": (
                    "一句话连环四组听力 179 同义转换：`Yearly ⇄ annual`、`put back ⇄ postpone`、`refurbishment ⇄ renovate`，月份专名 `November` 稳稳入袋！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 卷面题干 ⇄ 耳机口语释义四连配（第一组）",
                "pairs": [
                    {
                        "stem": "complimentary refreshments",
                        "paraphrase": "snacks provided free of charge",
                        "zh": "免费茶点 / 不额外收费提供的小吃",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "roof renovation work",
                        "paraphrase": "contractors renovate the roof",
                        "zh": "屋顶翻新工程（名词短语 ⇄ 主动主谓宾）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "mandatory safety briefing",
                        "paraphrase": "no one may skip the induction",
                        "zh": "强制安全简报 ➔ 任何人不得跳过入门培训",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "held once every twelve months",
                        "paraphrase": "an annual tournament",
                        "zh": "每十二个月举办一次 ➔ 年度锦标赛",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 卷面题干 ⇄ 耳机口语释义四连配（第二组）",
                "pairs": [
                    {
                        "stem": "postpone the opening ceremony",
                        "paraphrase": "put the launch back by a week",
                        "zh": "推迟开幕式 / 将启动时间延后一周",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "due to a lack of staff",
                        "paraphrase": "facing an acute staff shortage",
                        "zh": "由于员工缺乏 / 面临严重人手短缺",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "two unfilled job openings",
                        "paraphrase": "two positions remain vacant",
                        "zh": "两个未招满的岗位 ➔ 两个职位仍处于空缺",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "cameras, tripods, and flashlights",
                        "paraphrase": "prohibited photography gear",
                        "zh": "相机、三脚架与闪光灯 ➔ 被禁止的摄影器材",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "重音与弱读提醒：『mandatory』重音在第一音节 /ˈmændətəri/；『complimentary』重音在 men /ˌkɒmplɪˈmentri/（注意中间字母是 i 不是 e！）。",
                "speakText": "Safety induction is mandatory for new climbers, and lockers are complimentary during your first visit.",
                "template": "Safety induction is [0] for new climbers, and lockers are [1] during your first visit.",
                "expectedWords": ["mandatory", "complimentary"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "179 同义触发预判：如果卷面写『lack of instructors』，耳机里听到『an unexpected ____ of certified coaches』，请拼出这个 8 字母名词：",
                "contextBefore": "Weekend classes were delayed owing to an unexpected",
                "contextAfter": "of certified swimming coaches.",
                "answers": ["shortage"],
                "speakText": "Weekend classes were delayed owing to an unexpected shortage of certified swimming coaches.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在承包商翻新室内更衣室期间，我们必须将一年一度的游泳盛会推迟。",
                "grammarHint": "主句 We must postpone... + while 时间状语从句 contractors renovate...",
                "chunks": [
                    "We must postpone",
                    "the annual swimming gala",
                    "while contractors",
                    "renovate",
                    "the indoor changing rooms.",
                ],
                "distractorChunks": [
                    "vacant shortages",
                    "strictly prohibited",
                ],
                "fullSentence": "We must postpone the annual swimming gala while contractors renovate the indoor changing rooms.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 179 同义替换词表", "complimentary mandatory postpone 雅思听力"],
    },

    # =========================================================================
    # L4.4 (Order 36) — Part 2/3 单选题破局：黄金 30 秒审题与原词重现诱饵排雷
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
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱：听力 179 单元 3 + 完成单选原词诱饵排雷特训",
        "slides": [
            {
                "slideId": "L4.4_s1",
                "badge": "核心方法 1/3",
                "headline": "读题黄金 30 秒：只划『题干限定词 + A/B/C 差异谓语』！",
                "explanation": (
                    "Part 2/3 长单选题录音开播前只有 30 秒读 5~6 道题，从头逐字翻译必死无疑！"
                    "【极速划词法】："
                    "① **题干必划时间与态度限定词**（如 `What surprised the curator MOST?` / `What will they change NEXT year?`）；"
                    "② **选项绝不划共同名词**（如果 A/B/C 都带 `museum visitors`，划它毫无区分度！），只重重划出三个选项各自的**差异动词与程度词**（A. `overestimated cost` / B. `insufficient parking` / C. `revised schedule`）！"
                ),
                "visualExample": {
                    "sentence": "We initially worried about ticket prices, yet the real headache turned out to be insufficient visitor parking.",
                    "highlights": [
                        {
                            "text": "initially worried about ticket prices",
                            "role": "modifier",
                            "label": "炮灰选项 A 诱饵（带 initially 起初以为 + 原词重现 ticket prices！）",
                        },
                        {
                            "text": "yet the real headache turned out to be",
                            "role": "signal",
                            "label": "真命天子登场信号（真正的难题结果却是……）",
                        },
                        {
                            "text": "insufficient",
                            "role": "modifier",
                            "label": "核心负向形容词（不足的/不够的 = a lack of / too few）",
                        },
                        {
                            "text": "visitor parking",
                            "role": "object",
                            "label": "最终正确答案核心（访客停车位不足！）",
                        },
                    ],
                    "zhTranslation": "我们起初担心门票价格问题，但结果真正的头疼难题却是访客停车位不足。",
                },
                "quickCheck": {
                    "question": "题干问：『What was the main problem during the exhibition's opening week?』听到上面录音，为什么不能选『High ticket prices』？",
                    "options": [
                        "因为录音里根本没读 ticket prices",
                        "因为 ticket prices 前面挂着死亡过去预期词 initially worried（起初瞎担心），而 yet... turned out to be 之后才揭晓真正的问题是停车位不足！",
                        "因为 parking 比 ticket 短",
                    ],
                    "correctIndex": 1,
                    "why": "记住剑桥听力单选第一定律：紧跟在 `We initially assumed / At first / People expected...` 后面的原词选项，99% 是用来钓急性子考生的炮灰诱饵！",
                },
            },
            {
                "slideId": "L4.4_s2",
                "badge": "核心方法 2/3",
                "headline": "为什么『原词一字不差重现』的选项往往是死坑？",
                "explanation": (
                    "很多基础薄弱的同学做听力单选靠『抓耳熟原词』——听到耳机里清清楚楚念出了 B 选项里的 `advertising budget`，大喜过望秒选 B，结果全错！"
                    "考官的设计逻辑是：**错误选项故意原词重现 + 配上否定/过去时/假假设（`wasn't an issue / had we not...`）；正确选项绝不读卷面原词，而是换一身 179 同义马甲**（卷面写 `unexpected popularity`，音频读 `visitor numbers caught everyone completely off guard`）！"
                ),
                "visualExample": {
                    "sentence": "Our advertising budget stayed within limits, whereas family attendance exceeded every forecast, catching staff off guard.",
                    "highlights": [
                        {
                            "text": "Our advertising budget stayed within limits",
                            "role": "subject",
                            "label": "原词重现排除项（预算完全在可控范围内 = 没出问题！）",
                        },
                        {
                            "text": "whereas",
                            "role": "signal",
                            "label": "反转分水岭",
                        },
                        {
                            "text": "family attendance exceeded every forecast",
                            "role": "verb",
                            "label": "179 释义转换（家庭参观人数超出所有预期）",
                        },
                        {
                            "text": "catching staff off guard",
                            "role": "modifier",
                            "label": "同义命中正确项（让员工措手不及 ⇄ unexpected visitor demand！）",
                        },
                    ],
                    "zhTranslation": "我们的广告预算控制在了限额内，而家庭观众人数却超出了所有预测，让工作人员措手不及。",
                },
                "quickCheck": {
                    "question": "卷面三个选项：A. Overspending on advertising  B. An unexpected surge in family visitors  C. Staff refusing weekend shifts。听到上句应选？",
                    "options": [
                        "A（因为清清楚楚听到了 advertising budget 原词！）",
                        "B（stayed within limits 否定了超支 A；exceeded every forecast + catching off guard 完美同义演绎 unexpected surge in family visitors！）",
                        "C",
                    ],
                    "correctIndex": 1,
                    "why": "听见 `advertising budget` 沉住气听完谓语 `stayed within limits`（没超支），立刻划掉 A；紧接着转折后同义换装句稳稳命中 B！",
                },
            },
            {
                "slideId": "L4.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "双人对话单选防坑：警惕『一方提议 ➔ 另一方一票否决』！",
                "explanation": (
                    "在 Part 3 男女生讨论单选题（如 `What do the students decide to make their top priority?`）中："
                    "男生往往先兴奋地抛出方案 A（`Shall we revise the questionnaire first?`），**手千万别抖着选 A**！"
                    "紧接着女生一句 `Actually, our tutor said sorting out the audio archive matters most right now`，男生答 `Right, let's tackle that first`——**两人拍板达成一致的方案 C 才是最终决定**！"
                ),
                "visualExample": {
                    "sentence": "Instead of revising the slides today, making the audio archive searchable is our immediate priority.",
                    "highlights": [
                        {
                            "text": "Instead of revising the slides today",
                            "role": "signal",
                            "label": "被否决推迟的干扰项（今天不改幻灯片了！）",
                        },
                        {
                            "text": "making the audio archive searchable",
                            "role": "subject",
                            "label": "动名词主语（让音频档案可检索——真正的当务之急）",
                        },
                        {
                            "text": "is",
                            "role": "verb",
                            "label": "系动词",
                        },
                        {
                            "text": "our immediate priority",
                            "role": "object",
                            "label": "拍板定案标志词（眼下的头等要务 = what we must do first）",
                        },
                    ],
                    "zhTranslation": "今天与其修改幻灯片，不如先把音频档案做成可检索状态，这才是我们眼下的头等要务。",
                },
                "quickCheck": {
                    "question": "题干问：『What task will the students work on FIRST?』听到上句时应选？",
                    "options": [
                        "Updating their presentation slides（撞进 Instead of 否定陷阱！）",
                        "Organising the recorded sound files so they can be searched（audio archive = recorded sound files，immediate priority = work on FIRST！）",
                        "Recording brand-new interviews",
                    ],
                    "correctIndex": 1,
                    "why": "`Instead of / Rather than` 后面的动作直接判出局；`immediate priority` 对齐题干大写的 `FIRST`，`audio archive searchable` 换装为 `recorded sound files... searched`！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "initially",
                "syllables": ["i", "ni", "tial", "ly"],
                "morphemeTip": "init(开始) + ially ➔ 起初、一开始（听力单选头号干扰项预警词，后面必跟 but/actually 反转！）",
                "phonetic": "/ɪˈnɪʃəli/",
                "pos": "adv.",
                "zh": "起初，最初",
            },
            {
                "word": "overestimate",
                "syllables": ["o", "ver", "es", "ti", "mate"],
                "morphemeTip": "over(过高) + estimate(估计) ➔ 高估了难度或成本（反义词 underestimate 低估）",
                "phonetic": "/ˌəʊvərˈestɪmeɪt/",
                "pos": "v.",
                "zh": "高估，对……估计过高",
            },
            {
                "word": "breakthrough",
                "syllables": ["break", "through"],
                "morphemeTip": "break(冲破) + through(穿过瓶颈) ➔ 重大进展、突破（Part 3 科研讨论正确项常客）",
                "phonetic": "/ˈbreɪkθruː/",
                "pos": "n.",
                "zh": "重大进展，突破",
            },
            {
                "word": "insufficient",
                "syllables": ["in", "suf", "fi", "cient"],
                "morphemeTip": "in(不) + sufficient(充足的) ➔ 不足的、不够的（常替换 inadequate / not enough）",
                "phonetic": "/ˌɪnsəˈfɪʃnt/",
                "pos": "adj.",
                "zh": "不足的，不够的",
            },
            {
                "word": "revise",
                "syllables": ["re", "vise"],
                "morphemeTip": "re(重新) + vise(审视看) ➔ 修订计划、修改论文；英式亦指考前复习（= modify / adjust）",
                "phonetic": "/rɪˈvaɪz/",
                "pos": "v.",
                "zh": "修订，修改；复习",
            },
            {
                "word": "unexpected",
                "syllables": ["un", "ex", "pect", "ed"],
                "morphemeTip": "un(未) + expect(预料) + ed ➔ 出乎意料的、意想不到的（音频常解释为 came as a surprise）",
                "phonetic": "/ˌʌnɪkˈspektɪd/",
                "pos": "adj.",
                "zh": "出乎意料的，意想不到的",
            },
            {
                "word": "priority",
                "syllables": ["pri", "or", "i", "ty"],
                "morphemeTip": "prior(优先在前) + ity ➔ 优先事项、当务之急（top priority ⇄ what matters most）",
                "phonetic": "/praɪˈɒrəti/",
                "pos": "n.",
                "zh": "优先事项，重点，当务之急",
            },
        ],
        "microReading": {
            "title": "博物馆特展复盘对话（Museum Exhibition Review Dialogue）",
            "segments": [
                {"text": "Curators initially feared", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "initially"},
                {"text": "that planners might overestimate", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "overestimate"},
                {"text": "weekday ticket sales", "grammarRole": "object"},
                {"text": "for the maritime gallery.", "grammarRole": "modifier"},
                {"text": "As it turned out,", "grammarRole": "connector"},
                {"text": "an unexpected surge", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "unexpected"},
                {"text": "in school bookings", "grammarRole": "modifier"},
                {"text": "exposed", "grammarRole": "verb"},
                {"text": "insufficient cloakroom space", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "insufficient"},
                {"text": "near the lobby.", "grammarRole": "modifier"},
                {"text": "Meanwhile,", "grammarRole": "connector"},
                {"text": "the real technical breakthrough", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "breakthrough"},
                {"text": "came from hands-on sonar screens.", "grammarRole": "verb"},
                {"text": "For next autumn,", "grammarRole": "modifier"},
                {"text": "directors agreed to revise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "revise"},
                {"text": "group entry slots,", "grammarRole": "object"},
                {"text": "making smoother crowd flow their top priority.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "priority"},
            ],
            "fullZhTranslation": (
                "策展人起初担心规划人员可能会高估海事展厅的工作日门票销量。然而事实证明，学校团体预约的意外激增暴露出了大厅附近"
                "衣帽寄存空间的不足。与此同时，真正的技术突破来自互动声呐屏幕。针对明年秋季，馆方负责人同意修订团体入场时段，"
                "将更顺畅的人流疏导列为头等要务。"
            ),
            "comprehensionCheck": {
                "question": "听辨单选：What practical difficulty did the maritime gallery actually experience?",
                "options": [
                    "Weekday ticket sales were much lower than planners had predicted.（掉进 initially feared 假担忧陷阱！）",
                    "There was not enough storage room for visitors' coats and bags near the entrance.（insufficient cloakroom space 同义换装！）",
                    "The interactive sonar screens broke down during school visits.（把 breakthrough 突破听反了！）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "首句 `initially feared... overestimate` 是起初没发生的假担忧；`As it turned out` 后揭晓真痛点 `insufficient cloakroom space near the lobby` = `not enough storage room for visitors' coats and bags near the entrance`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 单选题正确项同义换装四连配",
                "pairs": [
                    {
                        "stem": "our immediate priority",
                        "paraphrase": "what we must tackle first",
                        "zh": "眼下的当务之急 / 我们必须最先处理的事",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "an unexpected surge in bookings",
                        "paraphrase": "reservations rose unexpectedly",
                        "zh": "预约量意外激增（名词短语 ⇄ 主谓副）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "insufficient parking spaces",
                        "paraphrase": "not enough room for visitors' cars",
                        "zh": "停车位不足 ➔ 没有足够空间停放访客车辆",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "coats, umbrellas, and backpacks",
                        "paraphrase": "items left in the cloakroom",
                        "zh": "外套、雨伞与背包 ➔ 寄存在衣帽间的物品",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【黄金30秒审题划词】如果三个选项开头都印着『The museum staff...』，请点击下面 B 选项中最具区分度、最该重重划出来的 2 个『差异动作与程度词』：",
                "tokens": [
                    "The",
                    "museum",
                    "staff",
                    "seriously",
                    "overestimated",
                    "the",
                    "exhibition",
                    "costs.",
                ],
                "targetIndices": [3, 4],
                "explanation": (
                    "审题快刀！`The museum staff` 和 `exhibition` 是所有选项共有的背景废词，只划核心差异谓语 `seriously overestimated（严重高估了）` 才能在播音时一眼分辨极性！"
                ),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读提醒：『turned out to be』在自然语速下连读失爆为 /tɜːnd aʊt tə bi/；紧盯 yet 反转后的真实痛点形容词 insufficient！",
                "speakText": "We initially worried about ticket prices, yet the real bottleneck turned out to be insufficient parking.",
                "template": "We [0] worried about ticket prices, yet the real bottleneck turned out to be [1] parking.",
                "expectedWords": ["initially", "insufficient"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "定案词捕手：听到『Instead of...』排除前项后，抓住空前形容词『immediate』修饰的 8 字母单数名词『优先要务』：",
                "contextBefore": "Instead of printing extra posters, fixing the audio guide app is our immediate",
                "contextAfter": "before Saturday.",
                "answers": ["priority"],
                "speakText": "Instead of printing extra posters, fixing the audio guide app is our immediate priority before Saturday.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我们起初高估了宣传成本，但真正的挑战结果却是衣帽间空间不足。",
                "grammarHint": "We initially overestimated... + yet 转折 + turned out to be insufficient...",
                "chunks": [
                    "We initially overestimated",
                    "the publicity costs,",
                    "yet the real challenge",
                    "turned out to be",
                    "insufficient cloakroom space.",
                ],
                "distractorChunks": [
                    "revised breakthroughs",
                    "unexpected priority",
                ],
                "fullSentence": "We initially overestimated the publicity costs, yet the real challenge turned out to be insufficient cloakroom space.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 单选题 原词重现陷阱", "Part 3 单选题 审题划关键词技巧"],
    },

    # =========================================================================
    # L4.5 (Order 37) — Part 2/3 多选题（5选2/7选3）与配对题：时态极性与速记符号法
    # =========================================================================
    {
        "lessonId": "L4.5",
        "stageId": "stage_4",
        "order": 37,
        "skillTag": "listening",
        "title": "Part 2/3 多选题（5选2/7选3）与配对题：时态极性与速记符号法",
        "subtitle": "5 个选项全被提到怎么办？靠『时态卡尺』筛掉过去将来，用两字中文速记稳赢配对题",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱：听力 179 单元 4 + 完成配对题速记符号实操 3 套",
        "slides": [
            {
                "slideId": "L4.5_s1",
                "badge": "核心方法 1/3",
                "headline": "听力五选二残酷真相：5 个选项录音都会念，靠『时态+肯定卡尺』筛真金！",
                "explanation": (
                    "做听力多选题（`Choose TWO letters, A–E`）千万别听见哪个词就打勾——录音里 **A、B、C、D、E 五件事全都会聊到**！"
                    "考官淘汰另外 3 个假选项最常用的两把剪刀："
                    "①【时态不符剪刀】题干问 `Which TWO changes have ALREADY been implemented?`（已落地实施）➔ 录音里说 `used to be compulsory`（过去曾是）和 `might extend next term`（下学期才考虑）直接双双出局！"
                    "②【态度否决剪刀】被说话人说 `decided to omit / dropped the idea`（决定删掉放弃）的直接出局！"
                ),
                "visualExample": {
                    "sentence": "We have already implemented online lab booking, whereas extending library hours was postponed until next term.",
                    "highlights": [
                        {
                            "text": "have already implemented",
                            "role": "verb",
                            "label": "现在完成时铁证（已经落地执行 ➔ 命中题干 ALREADY made！）",
                        },
                        {
                            "text": "online lab booking",
                            "role": "object",
                            "label": "入选真答案 1（在线实验室预约）",
                        },
                        {
                            "text": "whereas",
                            "role": "signal",
                            "label": "时态分流路标",
                        },
                        {
                            "text": "extending library hours was postponed until next term",
                            "role": "modifier",
                            "label": "将来未发生干扰项（延长开馆被推迟到下学期 = 目前尚未实施，淘汰！）",
                        },
                    ],
                    "zhTranslation": "我们已经实施了在线实验室预约，而延长图书馆开放时间则被推迟到了下学期。",
                },
                "quickCheck": {
                    "question": "题干问：『Which TWO modules MUST first-year students take THIS semester?』录音说『Statistics used to be compulsory, though first-years can omit it now.』Statistics 选不选？",
                    "options": [
                        "选！因为听到了 compulsory（必修）",
                        "坚决不选！used to be 是过去曾必修，now can omit it 说明本学期已改为可省略免修，时态与极性双重淘汰！",
                        "不确定",
                    ],
                    "correctIndex": 1,
                    "why": "这就是多选题最经典的『过去时 + 转折免除』连环坑！紧盯题干大写的 `MUST` 与 `THIS semester`，`used to be` 当场判死刑！",
                },
            },
            {
                "slideId": "L4.5_s2",
                "badge": "核心方法 2/3",
                "headline": "Part 2/3 配对题铁律：『题干 100% 原词报幕，选项箱 A–G 高度同义换血』！",
                "explanation": (
                    "听力配对题长这样：上面是一个有 6~7 个评价/行动的选项箱（A–G），下面是 4~5 个具体项目（如 Q21 `Coastal Geology book`、Q22 `Field Trip Guide`）。"
                    "记住它的黄金分工律："
                    "① **下面题号 Q21–Q25 的书名/地名是铁锚，录音按顺序 100% 原词报幕不改写**（让你绝不会跟丢题号！）；"
                    "② **上面选项箱 A–G 绝对不会读原词，100% 发生剧烈 179 同义释义**（箱里印 `A. contains outdated data`，耳机里读 `most of its figures are fifteen years old`）！"
                ),
                "visualExample": {
                    "sentence": "As for the Coastal Geology textbook, its chapters are concise, though the map figures are sadly outdated.",
                    "highlights": [
                        {
                            "text": "As for the Coastal Geology textbook",
                            "role": "signal",
                            "label": "题号 Q21 原词报幕（笔尖立刻定在 Q21！）",
                        },
                        {
                            "text": "its chapters are concise",
                            "role": "modifier",
                            "label": "前半句让步铺垫（小心后面的 though 转折重心！）",
                        },
                        {
                            "text": "though",
                            "role": "signal",
                            "label": "评价重心落点路标",
                        },
                        {
                            "text": "the map figures are sadly outdated",
                            "role": "verb",
                            "label": "核心考点（地图数据遗憾过时了 ⇄ 选项箱 needs more recent statistics！）",
                        },
                    ],
                    "zhTranslation": "至于《海岸地质学》教材，它的章节很简明，不过地图数据遗憾地已经过时了。",
                },
                "quickCheck": {
                    "question": "选项箱印着：A. lacks up-to-date illustrations  B. is too lengthy for beginners  C. has become compulsory。听到上句后 Q21 选谁？",
                    "options": [
                        "B（因为提到了 chapters）",
                        "A（concise 简明扼要直接反杀 B 项 too lengthy；map figures are sadly outdated 完美同义转换 lacks up-to-date illustrations！）",
                        "C",
                    ],
                    "correctIndex": 1,
                    "why": "`map figures`（地图图表）属于 `illustrations`，`sadly outdated`（过时陈旧）正话反说等于 `lacks up-to-date`（缺乏最新数据），秒配 A！",
                },
            },
            {
                "slideId": "L4.5_s3",
                "badge": "考场提速 3/3",
                "headline": "防眼花神技：播音前给 A–G 标『3 字中文标签』，边听边记笔记！",
                "explanation": (
                    "为什么配对题你明明听懂了录音，低头去 A–G 找选项时把 7 行英文看花了眼，抬头下一题已经播完了？"
                    "【满分两步分离法】："
                    "① 播音前 25 秒把 A–G 浓缩成极短中文写旁边（A `数据旧` / B `好懂` / C `删一章` / D `很实用`）；"
                    "② **播音时眼睛只盯中文标签或直接在 Q21 旁速记听到的关键词（如 `15年前旧图`）**，等这段音频停顿的 30 秒再不慌不忙把字母对号填上去，准确率直接拉满！"
                ),
                "visualExample": {
                    "sentence": "The Fieldwork Manual avoids jargon, making complex sampling methods genuinely accessible and practical for novices.",
                    "highlights": [
                        {
                            "text": "The Fieldwork Manual",
                            "role": "subject",
                            "label": "题号 Q22 原词报幕",
                        },
                        {
                            "text": "avoids jargon",
                            "role": "verb",
                            "label": "具体解释（避免晦涩行话术语）",
                        },
                        {
                            "text": "genuinely accessible and practical",
                            "role": "object",
                            "label": "核心好评词（真正通俗易懂且实用 ⇄ easy for beginners to follow！）",
                        },
                        {
                            "text": "for novices",
                            "role": "modifier",
                            "label": "对象替换（对新手而言 = for beginners / newcomers）",
                        },
                    ],
                    "zhTranslation": "《野外实习手册》避免了行话术语，使复杂的采样方法对新手而言真正通俗易懂且实用。",
                },
                "quickCheck": {
                    "question": "在学术书评听力中，形容一本书『written in accessible language』是什么意思？（千万别按字面翻成『可进入的』！）",
                    "options": [
                        "这本书锁在图书馆地下室很难借到",
                        "语言通俗易懂、深入浅出，外行或初学者也能轻松读懂（= easy to understand）！",
                        "这本书可以在网上免费下载",
                    ],
                    "correctIndex": 1,
                    "why": "`accessible` 在建筑交通场景指『交通便利/无障碍通行』，但在 Part 3 书籍、讲座评价场景是超高频 179 考点词，专指『内容通俗易懂、平易近人的』！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "outdated",
                "syllables": ["out", "dat", "ed"],
                "morphemeTip": "out(超出) + date(日期时代) + ed ➔ 过时的、陈旧落伍的（= out of date / lacking recent data）",
                "phonetic": "/ˌaʊtˈdeɪtɪd/",
                "pos": "adj.",
                "zh": "过时的，陈旧的",
            },
            {
                "word": "concise",
                "syllables": ["con", "cise"],
                "morphemeTip": "con(彻底) + cise(剪掉多余，同 scissors 剪刀) ➔ 简明扼要的（反义词 lengthy / wordy 冗长的）",
                "phonetic": "/kənˈsaɪs/",
                "pos": "adj.",
                "zh": "简明的，简洁的",
            },
            {
                "word": "accessible",
                "syllables": ["ac", "ces", "si", "ble"],
                "morphemeTip": "ac + cess(走近) + ible ➔ 交通可达的；（书籍讲座）通俗易懂的（注意双写 c + 双写 s！）",
                "phonetic": "/əkˈsesəbl/",
                "pos": "adj.",
                "zh": "易到达的；（内容）通俗易懂的",
            },
            {
                "word": "compulsory",
                "syllables": ["com", "pul", "so", "ry"],
                "morphemeTip": "com + puls(推逼) + ory ➔ 必修的、强制性的（选课场景最高频词，= mandatory / required）",
                "phonetic": "/kəmˈpʌlsəri/",
                "pos": "adj.",
                "zh": "必修的，强制的",
            },
            {
                "word": "omit",
                "syllables": ["o", "mit"],
                "morphemeTip": "o(漏掉) + mit(送) ➔ 省去、删掉、略去不读（常替换 leave out / skip / exclude）",
                "phonetic": "/əˈmɪt/",
                "pos": "v.",
                "zh": "省略，删去，遗漏",
            },
            {
                "word": "extend",
                "syllables": ["ex", "tend"],
                "morphemeTip": "ex(往外) + tend(拉伸) ➔ 延长截止日期或开放时间；扩建场地",
                "phonetic": "/ɪkˈstend/",
                "pos": "v.",
                "zh": "延长（期限）；扩大，扩建",
            },
            {
                "word": "practical",
                "syllables": ["prac", "ti", "cal"],
                "morphemeTip": "pract(实践动手) + ical ➔ 实用的、注重实操的（反义词 purely theoretical 纯理论的）",
                "phonetic": "/ˈpræktɪkl/",
                "pos": "adj.",
                "zh": "实用的，切合实际的",
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "im + ple(履行填满) + ment ➔ 正式实施、贯彻执行政策或改革（= put into practice / carry out）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，执行，贯彻落实",
            },
        ],
        "microReading": {
            "title": "环境系野外选修课与教材点评（Evaluating Fieldwork Modules）",
            "segments": [
                {"text": "This semester,", "grammarRole": "modifier"},
                {"text": "our department", "grammarRole": "subject"},
                {"text": "decided to implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "new fieldwork rules.", "grammarRole": "object"},
                {"text": "Soil Chemistry", "grammarRole": "subject"},
                {"text": "used to be compulsory,", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "compulsory"},
                {"text": "yet first-year students", "grammarRole": "subject"},
                {"text": "may now omit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "omit"},
                {"text": "its outdated lab workbook.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "outdated"},
                {"text": "Instead,", "grammarRole": "connector"},
                {"text": "tutors recommend", "grammarRole": "verb"},
                {"text": "Dr. Bell's concise river guide,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "concise"},
                {"text": "which explains water testing in accessible language", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accessible"},
                {"text": "and offers practical checklists.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "practical"},
                {"text": "Next summer,", "grammarRole": "modifier"},
                {"text": "faculty might also extend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "extend"},
                {"text": "coastal camping trips to ten days.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "本学期，我们系决定实施新的野外实习规定。《土壤化学》过去曾是必修课，但大一新生如今可以略去它那本过时的实验练习册。"
                "取而代之的是，导师们推荐贝尔博士编写的简明河流指南，该书用通俗易懂的语言讲解水质检测，并提供实用的核查清单。"
                "明年夏天，院系还可能将海岸露营考察延长至十天。"
            ),
            "comprehensionCheck": {
                "question": "配对与时态综合检测：根据上文，下列哪一项是【本学期已经确定推荐或执行】的事实？",
                "options": [
                    "First-year students are required to complete the Soil Chemistry lab workbook this semester.（used to be + may now omit 双重否定！）",
                    "Coastal camping trips have already been lengthened to ten days.（Next summer might extend 是将来未定假设！）",
                    "Dr. Bell's river guide is easy to understand and provides hands-on checklists.（accessible = easy to understand，practical = hands-on！）",
                ],
                "correctIndex": 2,
                "explanation": (
                    "用时态剪刀一把剪掉过去时 A（used to be）和将来假设 B（Next summer might extend），唯有 C 项完美同义改写当前推荐的贝尔博士指南！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 配对题选项箱 A–G 高度改写四连配",
                "pairs": [
                    {
                        "stem": "written in accessible language",
                        "paraphrase": "easy for beginners to understand",
                        "zh": "语言通俗易懂 / 初学者容易理解",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "decided to omit chapter four",
                        "paraphrase": "omission of the fourth section",
                        "zh": "决定删去第四章（动宾 ⇄ 名词化）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "contains outdated statistics",
                        "paraphrase": "lacks up-to-date numerical data",
                        "zh": "包含过时统计数据 ➔ 缺乏最新数字资料",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "sampling checklists and field kits",
                        "paraphrase": "practical hands-on guidance",
                        "zh": "采样清单与野外工具包 ➔ 注重实操的实用指导",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "svo_spotter",
                "prompt": "【5选2审题锁时态卡尺】在下面这道多选题干中，请点击选出帮你剪掉『过去曾有』和『明年才搞』干扰项的 2 个最关键的『完成态副词与当前时间词』：",
                "tokens": [
                    "Which",
                    "TWO",
                    "reforms",
                    "have",
                    "already",
                    "been",
                    "implemented",
                    "this",
                    "semester?",
                ],
                "targetIndices": [4, 7],
                "explanation": (
                    "锁死时态门槛！`already`（已经完成）+ `this`（本学期）组成铁闸门，录音里凡是带 `used to` 或 `next summer might` 的选项统统挡在门外！"
                ),
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与对比重音：『used to be』中 used 的 /d/ 清化与 to 合并读作 /ˈjuːstə bi/（表示过去曾是、现在已不是！）；whereas 后 now 重读！",
                "speakText": "The evening workshop used to be compulsory, whereas now tutors advise us to omit repetitive surveys.",
                "template": "The evening workshop used to be [0], whereas now tutors advise us to [1] repetitive surveys.",
                "expectedWords": ["compulsory", "omit"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "书籍好评词捕手：注意双写字母（ac-ces-si-ble），听音拼出表示『（对新手）通俗易懂的』10 字母形容词：",
                "contextBefore": "Unlike dense academic journals, this manual explains statistical models in genuinely",
                "contextAfter": "language for novices.",
                "answers": ["accessible"],
                "speakText": "Unlike dense academic journals, this manual explains statistical models in genuinely accessible language for novices.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管旧练习册已经过时，这本简明指南却用通俗易懂的语言提供了实用清单。",
                "grammarHint": "Although 让步从句 + 主句 explains... in accessible language / offers practical checklists。",
                "chunks": [
                    "Although the old workbook",
                    "is outdated,",
                    "this concise guide",
                    "offers practical checklists",
                    "in accessible language.",
                ],
                "distractorChunks": [
                    "compulsory omissions",
                    "extended next summer",
                ],
                "fullSentence": "Although the old workbook is outdated, this concise guide offers practical checklists in accessible language.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 配对题 速记法", "雅思听力 多选题 5选2 时态陷阱"],
    },

    # =========================================================================
    # L4.6 (Order 38) — Part 3 学术双人/三人讨论：赞同、委婉质疑与推翻语气词
    # =========================================================================
    {
        "lessonId": "L4.6",
        "stageId": "stage_4",
        "order": 38,
        "skillTag": "listening",
        "title": "Part 3 学术双人/三人讨论：赞同、委婉质疑与推翻语气词",
        "subtitle": "听懂英国学术圈『先夸一句再一刀捅死』的委婉礼貌套路，秒判男女生与导师谁拍了板",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "listening",
        "star3Homework": "巩固听力必拼词库 Ch.03/14 学术讨论词 + 完成 Part 3 态度判别精听 4 篇",
        "slides": [
            {
                "slideId": "L4.6_s1",
                "badge": "核心方法 1/3",
                "headline": "Part 3 灵魂考法：不考死记硬背，专考『谁赞同谁、谁否决了谁』！",
                "explanation": (
                    "Part 3 固定是 2~3 人学术研讨（比如男生 Leo + 女生 Maya + 导师 Dr. Green 商量毕业论文采样）。"
                    "题干常问：`Do Leo and Maya agree on...` 或 `What is the tutor's attitude towards Leo's sample size?`"
                    "开播前 10 秒必须**先分清角色声线与名字绑定**！注意：导师（Tutor / Supervisor）说话从不直接骂『你错了』，"
                    "而是用极度客气的英式委婉语把学生的不成熟方案推翻——听不出弦外之音就会把批评误判成表扬！"
                ),
                "visualExample": {
                    "sentence": "I see your point, Leo, yet interviewing twelve hospitals in two weeks sounds overly ambitious.",
                    "highlights": [
                        {
                            "text": "I see your point, Leo",
                            "role": "signal",
                            "label": "英式礼貌缓冲垫（『我理解你的想法……』= 下一秒马上要开始反驳你了！）",
                        },
                        {
                            "text": "yet",
                            "role": "signal",
                            "label": "真态度反转刀锋",
                        },
                        {
                            "text": "interviewing twelve hospitals in two weeks",
                            "role": "subject",
                            "label": "Leo 提议的原方案",
                        },
                        {
                            "text": "sounds overly ambitious",
                            "role": "verb",
                            "label": "Part 3 头号委婉否定词（听起来过于野心勃勃 = 摊子铺太大根本做不完！）",
                        },
                    ],
                    "zhTranslation": "我理解你的想法，利奥，但在两周内访谈十二家医院听起来未免太激进不切实际了。",
                },
                "quickCheck": {
                    "question": "在雅思 Part 3 导师嘴里，听到评价某学生的论文计划『That's rather ambitious given our deadline』，导师的真实态度是？",
                    "options": [
                        "大加赞赏学生志向远大，批准立刻执行",
                        "委婉否定！潜台词是『范围太大、时间根本来不及，必须缩减规模（unrealistic / needs narrowing down）』！",
                        "导师觉得样本太少，要求扩充到二十家",
                    ],
                    "correctIndex": 1,
                    "why": "Part 3 万年必考潜台词！英国导师说 `a bit ambitious` 绝不是夸你有志气，而是客气地告诉你『贪多嚼不烂、期限内做不完，赶紧砍小范围』！",
                },
            },
            {
                "slideId": "L4.6_s2",
                "badge": "核心方法 2/3",
                "headline": "英式『笑里藏刀』委婉质疑黑榜 vs 『一锤定音』真赞同红榜！",
                "explanation": (
                    "把这两组语气信号词刻进耳朵里，听到直接判极性："
                    "【🔴 委婉质疑/否决（= Disagree / Doubt）】"
                    "`I'm not entirely convinced...`（我不太信服）、`I remain dubious whether...`（我怀疑是否）、`Wouldn't it be wiser to...`（反问句 = 劝你别这么干，改用我的办法！）、`That's easier said than done`（说起来容易做起来难）；"
                    "【🟢 拍板真赞同（= Strongly Agree）】"
                    "`Spot on!`（太对了）、`You make a valid point`（你说得很有道理）、`Fair enough, let's go with that`（行，就按你说的办）、`I couldn't agree more`（注意否定比较级 = 100% 极度赞同！）！"
                ),
                "visualExample": {
                    "sentence": "I couldn't agree more that we should narrow our questionnaire to three local clinics.",
                    "highlights": [
                        {
                            "text": "I couldn't agree more",
                            "role": "signal",
                            "label": "最高级赞同信号（我再同意不过了 = 100% 完全赞成！切勿听见 couldn't 误判成反对！）",
                        },
                        {
                            "text": "we should narrow",
                            "role": "verb",
                            "label": "达成一致的修改动作（缩小研究范围 narrow down）",
                        },
                        {
                            "text": "our questionnaire",
                            "role": "object",
                            "label": "学术必拼词（调查问卷 questionnaire——双写 n！）",
                        },
                        {
                            "text": "to three local clinics",
                            "role": "modifier",
                            "label": "缩减后的可行目标（三家本地诊所）",
                        },
                    ],
                    "zhTranslation": "我非常赞同我们应该把调查问卷范围缩小到三家本地诊所。",
                },
                "quickCheck": {
                    "question": "录音里女生提议砍掉历史背景章节，男生回答：『I couldn't agree with you more!』此时两人对该章节的态度是？",
                    "options": [
                        "意见分歧，男生不同意女生的提议",
                        "完全达成共识（Consensus）！两个人一致同意砍掉历史背景章节",
                        "男生表示无所谓，听导师的",
                    ],
                    "correctIndex": 1,
                    "why": "`couldn't agree more`（不可能再同意更多了 = 同意到了极点）是听力最爱考的负负得正地道口语，听见它直接锁定『双方一致同意』！",
                },
            },
            {
                "slideId": "L4.6_s3",
                "badge": "考场避坑 3/3",
                "headline": "双人拉锯后的第三种结局：各退一步达成『折中妥协（Compromise）』！",
                "explanation": (
                    "除了 A 说服 B，Part 3 还经常出现：男生想测 100 人，女生嫌太多只想测 20 人，争论两轮后导师或其中一人说："
                    "`Why don't we meet halfway at fifty? / Let's reach a compromise...` 紧接着双方说 `Deal / That works for me`。"
                    "因此做 Part 3 选择配对时，**一定要耐心听到该话题收尾的最后一句拍板话**，绝不能半途抢答！"
                ),
                "visualExample": {
                    "sentence": "Since Maya remained dubious about phone interviews, they reached a compromise using short online forms.",
                    "highlights": [
                        {
                            "text": "remained dubious about phone interviews",
                            "role": "modifier",
                            "label": "被否决的初始提议（Maya 对电话访谈持怀疑不信任态度）",
                        },
                        {
                            "text": "they reached a compromise",
                            "role": "verb",
                            "label": "最终定案信号（双方各退一步达成折中方案）",
                        },
                        {
                            "text": "using short online forms",
                            "role": "modifier",
                            "label": "最终入选答案（改用简短在线表单）",
                        },
                    ],
                    "zhTranslation": "由于玛雅对电话访谈仍存疑虑，他们达成了一项折中方案，改用简短的在线表格。",
                },
                "quickCheck": {
                    "question": "如果耳机里女生反问男生：『Wouldn't it be wiser to pilot the survey on ten classmates first?』男生答『Good call!』最后定下的行动是？",
                    "options": [
                        "直接向全校一千人发正式问卷",
                        "采纳女生反问句里的建议：先拿十名同班同学做小规模预测试（pilot test）！",
                        "取消整个问卷调查",
                    ],
                    "correctIndex": 1,
                    "why": "`Wouldn't it be wiser to do X?`（难道先做 X 不是更明智吗？）是极地道的委婉提议句式，加上搭档回应 `Good call!（好主意！）`，100% 拍板执行 X！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "ambitious",
                "syllables": ["am", "bi", "tious"],
                "morphemeTip": "ambi(四处奔走求取) + tious ➔ 有抱负的；Part 3 特指『（计划规模）贪大求全、耗时过长难以完成的』",
                "phonetic": "/æmˈbɪʃəs/",
                "pos": "adj.",
                "zh": "有雄心的；（计划）过于庞大艰巨的",
            },
            {
                "word": "convinced",
                "syllables": ["con", "vinced"],
                "morphemeTip": "con(彻底) + vinc(征服说服) + ed ➔ 确信的、信服的（常考 not entirely convinced = 不太信服）",
                "phonetic": "/kənˈvɪnst/",
                "pos": "adj.",
                "zh": "确信的，信服的",
            },
            {
                "word": "dubious",
                "syllables": ["du", "bi", "ous"],
                "morphemeTip": "dub(二心，同 doubt 怀疑) + ious ➔ 半信半疑的、觉得不靠谱的（= doubtful / sceptical）",
                "phonetic": "/ˈdjuːbiəs/",
                "pos": "adj.",
                "zh": "怀疑的，拿不准的，靠不住的",
            },
            {
                "word": "approve",
                "syllables": ["ap", "prove"],
                "morphemeTip": "ap + prove(证明合格) ➔ 导师正式批准、认可开题报告（名词 approval）",
                "phonetic": "/əˈpruːv/",
                "pos": "v.",
                "zh": "批准，赞成，认可",
            },
            {
                "word": "compromise",
                "syllables": ["com", "pro", "mise"],
                "morphemeTip": "com(双方共同) + promise(许诺让步) ➔ 折中方案、妥协（搭配 reach a compromise）",
                "phonetic": "/ˈkɒmprəmaɪz/",
                "pos": "n.",
                "zh": "妥协，折中方案；v. 折中",
            },
            {
                "word": "valid",
                "syllables": ["val", "id"],
                "morphemeTip": "val(有力量价值，同 value) + id ➔ 论据站得住脚的、有道理的；证件有效的（a valid point）",
                "phonetic": "/ˈvælɪd/",
                "pos": "adj.",
                "zh": "有根据的，站得住脚的；有效的",
            },
            {
                "word": "narrow",
                "syllables": ["nar", "row"],
                "morphemeTip": "狭窄的 ➔ 作动词『缩小（研究选题或样本范围）』（搭配 narrow down the scope/focus）",
                "phonetic": "/ˈnærəʊ/",
                "pos": "v.",
                "zh": "缩小（范围）；adj. 狭窄的",
            },
            {
                "word": "questionnaire",
                "syllables": ["ques", "tion", "naire"],
                "morphemeTip": "question(问题) + naire(法语后缀，注意双写 n + 结尾 aire！) ➔ 调查问卷（Part 3 头号必拼词！）",
                "phonetic": "/ˌkwestʃəˈneə(r)/",
                "pos": "n.",
                "zh": "调查问卷",
            },
        ],
        "microReading": {
            "title": "毕业论文开题指导三人研讨（Dissertation Topic Supervision）",
            "segments": [
                {"text": "Leo", "grammarRole": "subject"},
                {"text": "initially drafted", "grammarRole": "verb"},
                {"text": "a fifty-item questionnaire", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "questionnaire"},
                {"text": "covering twelve hospitals.", "grammarRole": "modifier"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "Dr. Green", "grammarRole": "subject"},
                {"text": "warned", "grammarRole": "verb"},
                {"text": "that such a vast survey looked overly ambitious", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "ambitious"},
                {"text": "for a six-week term.", "grammarRole": "modifier"},
                {"text": "Maya", "grammarRole": "subject"},
                {"text": "was not entirely convinced", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "convinced"},
                {"text": "by hospital postal mailings either,", "grammarRole": "modifier"},
                {"text": "remaining dubious", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "dubious"},
                {"text": "about low nurse response rates.", "grammarRole": "modifier"},
                {"text": "Accepting Maya's valid criticism,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "valid"},
                {"text": "Leo", "grammarRole": "subject"},
                {"text": "agreed to narrow", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "narrow"},
                {"text": "their focus to three local clinics.", "grammarRole": "object"},
                {"text": "Once the pair reached", "grammarRole": "modifier"},
                {"text": "this sensible compromise,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "compromise"},
                {"text": "Dr. Green", "grammarRole": "subject"},
                {"text": "happily agreed to approve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "approve"},
                {"text": "their ethics form.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "利奥起初起草了一份涵盖十二家医院的五十题调查问卷。然而格林博士提醒说，对于一个只有六周的学期而言，如此庞大的调查显得"
                "过于激进庞杂了。玛雅对医院邮寄信件的方式也不太信服，对护士较低的回复率持怀疑态度。利奥接受了玛雅合理的批评意见，"
                "同意将研究焦点缩小到三家本地诊所。一旦两人达成了这一明智的折中方案，格林博士便欣然同意批准他们的伦理审查表。"
            ),
            "comprehensionCheck": {
                "question": "Part 3 态度追踪：Why did Maya object to sending postal questionnaires to twelve hospitals?",
                "options": [
                    "She doubted whether busy nurses would actually reply to mailed forms.",
                    "She believed fifty questions were too few for a dissertation.",
                    "Dr. Green refused to approve any research involving local clinics.",
                ],
                "correctIndex": 0,
                "explanation": (
                    "锁死 Maya 的态度短语：`not entirely convinced by hospital postal mailings... remaining dubious about low nurse response rates`（怀疑护士回复率太低）= `doubted whether busy nurses would actually reply`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 Part 3 学术语气与潜台词四连配",
                "pairs": [
                    {
                        "stem": "sounds overly ambitious",
                        "paraphrase": "the scope is too broad to finish in time",
                        "zh": "听起来过于激进庞大 ⇄ 范围太宽无法按期完成",
                        "ruleType": "上下义归纳",
                    },
                    {
                        "stem": "remain dubious about",
                        "paraphrase": "express doubt over reliability",
                        "zh": "对……持怀疑态度（系表 ⇄ 动宾）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "I couldn't agree more",
                        "paraphrase": "completely share the same view",
                        "zh": "我再同意不过了 ➔ 100% 完全赞同该看法",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "make a valid argument",
                        "paraphrase": "raise a well-founded point",
                        "zh": "提出站得住脚的合理观点",
                        "ruleType": "近义替换",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读提醒：『sounds overly ambitious』中 /z/ 与 /əʊ/ 辅元连读为 /saʊndˈzəʊvəli/；注意『I see your point... yet...』是英式委婉反驳铁律！",
                "speakText": "I see your point, Leo, yet interviewing twelve hospitals sounds overly ambitious unless we narrow our focus.",
                "template": "I see your point, Leo, yet interviewing twelve hospitals sounds overly [0] unless we [1] our focus.",
                "expectedWords": ["ambitious", "narrow"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "拼写高危预警：『调查问卷』questionnaire 必须双写 n 且结尾带 e（ques-tion-naire）！前面 valid /ˈvælɪd/ 重音在第一音节。",
                "speakText": "You make a valid argument, Maya, so I happily approve your revised questionnaire.",
                "template": "You make a [0] argument, Maya, so I happily [1] your revised questionnaire.",
                "expectedWords": ["valid", "approve"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "Part 3 必拼学术工具词：空前有『revised』，请准确拼出带双写 n 的 13 字母单数名词『调查问卷』：",
                "contextBefore": "Both students agreed to pilot their revised",
                "contextAfter": "on twenty clinic patients first.",
                "answers": ["questionnaire"],
                "speakText": "Both students agreed to pilot their revised questionnaire on twenty clinic patients first.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "除非我们缩小问卷范围，否则我并不完全信服这个过于庞大的计划。",
                "grammarHint": "主句 I am not entirely convinced by... + unless 条件状语从句 we narrow...",
                "chunks": [
                    "I am not entirely convinced",
                    "by this overly ambitious plan",
                    "unless we narrow",
                    "the scope of",
                    "our questionnaire.",
                ],
                "distractorChunks": [
                    "happily approved",
                    "valid compromises",
                ],
                "fullSentence": "I am not entirely convinced by this overly ambitious plan unless we narrow the scope of our questionnaire.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 3 态度语气词 委婉否定", "questionnaire ambitious 雅思听力 Part 3"],
    },

    # =========================================================================
    # L4.7 (Order 39) — Part 4 学术讲座独白满分成套法：路标词预警与单复数双保险
    # =========================================================================
    {
        "lessonId": "L4.7",
        "stageId": "stage_4",
        "order": 39,
        "skillTag": "listening",
        "title": "Part 4 学术讲座独白满分成套法：路标词预警与单复数双保险",
        "subtitle": "把换行转折路标当『答案前 3 秒红绿灯』，用空前语法+不可数铁律救回所有弱读尾音分",
        "estimatedMinutes": 30,
        "practiceMinutes": 95,
        "arenaJumpModule": "listening",
        "star3Homework": "通关听力必拼词库 Ch.14~15 Part 4 学术词 + 完成讲座独白连续填词 4 篇",
        "slides": [
            {
                "slideId": "L4.7_s1",
                "badge": "核心方法 1/3",
                "headline": "Part 4 四分钟无停顿防跟丢护身符：加粗小标题 + 换行路标词！",
                "explanation": (
                    "Part 4 是长达 4~5 分钟一口气播到底的大学教授学术讲座（中间没有暂停！），很多同学 Q32 没听清一走神，后面 8 题全军覆没！"
                    "【保命空降铁律】：视线永远挂着卷面加粗的【层级小标题（如 `Coastal Threats / Conservation Drawbacks`）】！"
                    "一旦听到教授放慢语速说出 `Turning now to... / Moving on to the next aspect... / Let us now examine...`，"
                    "不管上一题填没填出来，笔尖**立刻空降到下一个加粗小标题**，绝不因 1 分陪葬 8 分！"
                ),
                "visualExample": {
                    "sentence": "Turning now to coastal threats, accelerating shoreline erosion destroys sea-turtle nesting beaches.",
                    "highlights": [
                        {
                            "text": "Turning now to coastal threats",
                            "role": "signal",
                            "label": "段落换行路标口令（提示教授已正式切入卷面 Coastal threats 小标题！）",
                        },
                        {
                            "text": "accelerating shoreline erosion",
                            "role": "subject",
                            "label": "Part 4 高频不可数答案词（海岸侵蚀 erosion）",
                        },
                        {
                            "text": "destroys",
                            "role": "verb",
                            "label": "谓语动词",
                        },
                        {
                            "text": "sea-turtle nesting beaches",
                            "role": "object",
                            "label": "宾语",
                        },
                    ],
                    "zhTranslation": "现在转向海岸威胁方面，不断加速的海岸线侵蚀摧毁了海龟筑巢的沙滩。",
                },
                "quickCheck": {
                    "question": "做 Part 4 笔记填空时你在 Q33 卡壳了，突然听到耳机里说『Moving on to how desert seeds retain moisture...』，最正确的反应是？",
                    "options": [
                        "继续低头冥思苦想 Q33 刚才那个词怎么拼，不听后面了",
                        "0.5 秒断尾放弃纠结 Q33，视线立刻跳到卷面印着 Seed Moisture 的下一节小标题死盯 Q34！",
                        "把 Q34 到 Q40 全部蒙上 birds",
                    ],
                    "correctIndex": 1,
                    "why": "『断尾求生、跟紧换行路标』是 Part 4 拿 8/10 以上的头号纪律！听到 Moving on to... 说明 Q33 已翻篇，立刻空降下一节才能稳稳接住 Q34~Q40。",
                },
            },
            {
                "slideId": "L4.7_s2",
                "badge": "核心方法 2/3",
                "headline": "答案前 3 秒红灯预警：听到 drawback / by contrast 立刻屏息抓实词！",
                "explanation": (
                    "你根本不需要听懂教授讲的每一个拉丁学术背景句，但必须对三类【答案出膛前 3 秒预警词】形成条件反射："
                    "① 卷面印 `Disadvantage / Problem:` ➔ 教授一念 `However, a major drawback is... / One fatal limitation lies in...`，后面那个名词必是答案！"
                    "② 卷面上下两行做对比 ➔ 教授一念 `By contrast... / Whereas concrete walls...`，答案紧随其后！"
                    "③ 卷面印 `Effect / Result:` ➔ 教授一念 `Consequently / Leading to severe...`，答案立刻跳出！"
                ),
                "visualExample": {
                    "sentence": "Artificial reefs attract fish quickly; however, a major drawback is that storms scatter light sediment over coral polyps.",
                    "highlights": [
                        {
                            "text": "however, a major drawback is",
                            "role": "signal",
                            "label": "最高级答案出膛红灯（对齐卷面 Disadvantage: ...，后 3 秒必蹦答案！）",
                        },
                        {
                            "text": "storms",
                            "role": "subject",
                            "label": "从句主语",
                        },
                        {
                            "text": "scatter",
                            "role": "verb",
                            "label": "从句谓语（吹散覆盖）",
                        },
                        {
                            "text": "light sediment",
                            "role": "object",
                            "label": "核心答案名词（泥沙沉积物 sediment）",
                        },
                    ],
                    "zhTranslation": "人工鱼礁能迅速吸引鱼群；然而一个主要弊端是，风暴会把轻质泥沙沉积物吹散覆盖在珊瑚虫上。",
                },
                "quickCheck": {
                    "question": "卷面笔记写着：『Problem: ground-nesting island birds had no natural ____』。听到哪组路标词时必须集中全部注意力抓紧后面的名词？",
                    "options": [
                        "For centuries, early sailors admired...",
                        "However, one fatal drawback was the complete absence of natural...",
                        "In next week's lecture we might explore...",
                    ],
                    "correctIndex": 1,
                    "why": "`fatal drawback` 同义预警卷面的 `Problem:`，`complete absence of` 同义替换卷面的 `had no`，紧接着蹦出的复数名词 `predators`（天敌）就是满分答案！",
                },
            },
            {
                "slideId": "L4.7_s3",
                "badge": "考场避坑 3/3",
                "headline": "交卷前语法双保险：无冠词可数必补 `-s` vs 四大不可数自然词铁律！",
                "explanation": (
                    "Part 4 填空 85% 答案是名词，最冤枉的丢分就是听出了 `predator` 却漏写连读中被弱化的尾音 `-s`！"
                    "誊写检查时做一步【语法生死验算】："
                    "① 看空前有没有 `a / an / one`？**如果没有 `a/an`，而你填的又是可数名词（如 `predator / habitat / farmer`），语法上单数裸奔必错，95% 必须补上复数 `-s`！**"
                    "② 死记生态地质四大高频**不可数名词**：`erosion`（侵蚀）、`moisture`（水分）、`sediment`（沉积泥沙）、`pollution / wildlife`——**绝对不加 `-s`**！"
                ),
                "visualExample": {
                    "sentence": "Dense mangrove roots trap river sediment and shield vulnerable coastlines from severe erosion.",
                    "highlights": [
                        {
                            "text": "Dense mangrove roots",
                            "role": "subject",
                            "label": "复数主语（茂密的红树林根系）",
                        },
                        {
                            "text": "trap",
                            "role": "verb",
                            "label": "谓语动词（拦截固定）",
                        },
                        {
                            "text": "river sediment",
                            "role": "object",
                            "label": "不可数必拼词 1（河流泥沙沉积物——零复数！）",
                        },
                        {
                            "text": "from severe erosion",
                            "role": "modifier",
                            "label": "不可数必拼词 2（严重水土侵蚀——前面绝无 a，末尾绝无 s！）",
                        },
                    ],
                    "zhTranslation": "茂密的红树林根系能拦截河流泥沙沉积物，并保护脆弱的海岸线免受严重侵蚀。",
                },
                "quickCheck": {
                    "question": "卷面填空：『Flightless island birds were highly vulnerable to introduced ____.』（空前无 a/an）。录音里读了 predator 的复数但尾音很轻，该怎么写？",
                    "options": [
                        "predator（可数名词无冠词单数裸奔，语法与听音双重判 0 分！）",
                        "predators（空前无 a/an + 可数名词泛指一类引进天敌，语法反推也必须加 -s！）",
                        "predatores（拼写错误）",
                    ],
                    "correctIndex": 1,
                    "why": "哪怕耳机里尾音 `/z/` 被后面单词吃掉了，只要语法验算发现『可数名词前没有冠词 a/an』，果断补上复数 `predators`，每年能帮你白捡回 2~3 道冤枉分！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "predator",
                "syllables": ["pred", "a", "tor"],
                "morphemeTip": "pred(捕食) + ator ➔ 捕食者、天敌（Part 4 动物学头号必拼词，注意结尾是 -tor 不是 -ter！）",
                "phonetic": "/ˈpredətə(r)/",
                "pos": "n.",
                "zh": "捕食者，天敌",
            },
            {
                "word": "habitat",
                "syllables": ["hab", "i", "tat"],
                "morphemeTip": "habit(栖息居住) + at ➔ 动植物赖以生存的『自然栖息地』",
                "phonetic": "/ˈhæbɪtæt/",
                "pos": "n.",
                "zh": "栖息地，生活环境",
            },
            {
                "word": "erosion",
                "syllables": ["e", "ro", "sion"],
                "morphemeTip": "e(往外掉) + ros(冲刷啃噬) + ion ➔ 水土流失、海岸侵蚀（高频不可数名词！）",
                "phonetic": "/ɪˈrəʊʒn/",
                "pos": "n.",
                "zh": "侵蚀，水土流失",
            },
            {
                "word": "vulnerable",
                "syllables": ["vul", "ner", "a", "ble"],
                "morphemeTip": "vulner(伤口) + able ➔ 脆弱的、易受侵害的（固定搭配 vulnerable to...）",
                "phonetic": "/ˈvʌlnərəbl/",
                "pos": "adj.",
                "zh": "脆弱的，易受伤害的",
            },
            {
                "word": "drawback",
                "syllables": ["draw", "back"],
                "morphemeTip": "draw(往后拽) + back ➔ 拖后腿的『缺点、弊端』（Part 4 黄金答案预警路标，= disadvantage）",
                "phonetic": "/ˈdrɔːbæk/",
                "pos": "n.",
                "zh": "缺点，弊端",
            },
            {
                "word": "migration",
                "syllables": ["mi", "gra", "tion"],
                "morphemeTip": "migr(迁移) + ation ➔ 候鸟季节性『迁徙』或人口『移居』",
                "phonetic": "/maɪˈɡreɪʃn/",
                "pos": "n.",
                "zh": "迁徙，移居",
            },
            {
                "word": "moisture",
                "syllables": ["mois", "ture"],
                "morphemeTip": "moist(潮湿的) + ure ➔ 土壤、种子或空气里的『水分、潮气』（不可数必拼词！）",
                "phonetic": "/ˈmɔɪstʃə(r)/",
                "pos": "n.",
                "zh": "水分，湿气",
            },
            {
                "word": "sediment",
                "syllables": ["sed", "i", "ment"],
                "morphemeTip": "sed(沉降，同 sit) + iment ➔ 沉到河床海底的『泥沙沉积物』（常作不可数名词）",
                "phonetic": "/ˈsedɪmənt/",
                "pos": "n.",
                "zh": "沉积物，沉淀泥沙",
            },
        ],
        "microReading": {
            "title": "Part 4 生态讲座：海岸红树林与候鸟保护（Mangroves & Bird Migration）",
            "segments": [
                {"text": "Turning now to coastal ecosystems,", "grammarRole": "modifier"},
                {"text": "tangled mangrove roots", "grammarRole": "subject"},
                {"text": "trap", "grammarRole": "verb"},
                {"text": "nutrient-rich river sediment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sediment"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "prevent", "grammarRole": "verb"},
                {"text": "severe shoreline erosion", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "erosion"},
                {"text": "during tropical cyclones.", "grammarRole": "modifier"},
                {"text": "Furthermore,", "grammarRole": "connector"},
                {"text": "these flooded forests", "grammarRole": "subject"},
                {"text": "provide", "grammarRole": "verb"},
                {"text": "a sheltered habitat", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "habitat"},
                {"text": "for shorebirds resting during annual winter migration.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "migration"},
                {"text": "By contrast,", "grammarRole": "connector"},
                {"text": "concrete seawalls", "grammarRole": "subject"},
                {"text": "cannot retain", "grammarRole": "verb"},
                {"text": "soil moisture.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "moisture"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "a major drawback", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "drawback"},
                {"text": "of replanting young mangroves", "grammarRole": "modifier"},
                {"text": "is", "grammarRole": "verb"},
                {"text": "that tiny seedlings remain highly vulnerable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "vulnerable"},
                {"text": "to crab predators.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "predator"},
            ],
            "fullZhTranslation": (
                "现在转向海岸生态系统：盘根错节的红树林根系能拦截富含养分的河流泥沙沉积物，并在热带气旋期间防止严重的海岸线侵蚀。"
                "此外，这些潮间森林为每年冬季迁徙途中停歇的水鸟提供了受庇护的栖息地。相比之下，混凝土防波堤无法锁住土壤水分。"
                "然而，重新种植红树林幼苗的一个主要弊端是，微小的幼苗极易受到螃蟹等捕食者的侵害。"
            ),
            "comprehensionCheck": {
                "question": "如果 Part 4 卷面笔记写着：『Concrete seawalls — Disadvantage: fail to keep soil ____』，教授用哪个路标词引出了答案？",
                "options": [
                    "靠 Turning now to 引出答案 cyclones",
                    "靠对比路标 By contrast 引出 Concrete seawalls，并用 cannot retain 同义替换 fail to keep，锁定不可数名词 moisture",
                    "靠 Furthermore 引出复数名词 shorebirds",
                ],
                "correctIndex": 1,
                "explanation": (
                    "卷面切到 Concrete seawalls 时，教授正好说出对比路标 `By contrast, concrete seawalls...`，"
                    "接着 `cannot retain` 替换 `fail to keep`，精准送出不可数核心名词 `moisture`（水分）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力 179 Part 4 卷面大纲 ⇄ 教授独白四连配",
                "pairs": [
                    {
                        "stem": "a major disadvantage",
                        "paraphrase": "one significant drawback",
                        "zh": "一个主要缺点 / 一项显著弊端",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "seasonal bird movement",
                        "paraphrase": "shorebirds migrate every winter",
                        "zh": "季节性鸟类迁徙（名词短语 ⇄ 主谓状）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "fail to keep soil damp",
                        "paraphrase": "cannot retain underground moisture",
                        "zh": "无法保持土壤湿润 ➔ 不能锁住地下水分",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "rats, feral cats, and crabs",
                        "paraphrase": "natural and introduced predators",
                        "zh": "老鼠、野猫与螃蟹 ➔ 天敌与外来捕食者",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "换行路标与不可数双检：听准开篇换行口令『Turning now to...』！两个空『海岸侵蚀 erosion』与『河口沉积泥沙 sediment』均为高频不可数名词，零复数！",
                "speakText": "Turning now to coastal threats, removing mangroves accelerates shoreline erosion and scatters river sediment.",
                "template": "Turning now to coastal threats, removing mangroves accelerates shoreline [0] and scatters river [1].",
                "expectedWords": ["erosion", "sediment"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "路标与复数尾音双预判：听『However, a major drawback...』预警信号！空前无冠词 a/an，『捕食者/天敌』是可数名词泛指，千万别漏写复数词尾 -s：",
                "contextBefore": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced",
                "contextAfter": "such as rats and feral cats.",
                "answers": ["predators"],
                "speakText": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced predators such as rats and feral cats.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "对比路标与不可数预判：听『By contrast...』！空前有名词修饰语 soil，填入表示『水分、潮气』的 8 字母不可数名词：",
                "contextBefore": "By contrast, concrete seawalls reflect wave energy and fail to retain soil",
                "contextAfter": "during dry summer months.",
                "answers": ["moisture"],
                "speakText": "By contrast, concrete seawalls reflect wave energy and fail to retain soil moisture during dry summer months.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "然而，重新种植红树林的一个主要弊端是幼苗极易受到螃蟹捕食者的侵害。",
                "grammarHint": "However, a major drawback of... is + that 表语从句 remain highly vulnerable to...",
                "chunks": [
                    "However, a major drawback",
                    "of replanting mangroves",
                    "is that young seedlings",
                    "remain highly vulnerable",
                    "to crab predators.",
                ],
                "distractorChunks": [
                    "retained moisture",
                    "winter migrations",
                ],
                "fullSentence": "However, a major drawback of replanting mangroves is that young seedlings remain highly vulnerable to crab predators.",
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
        "subtitle": "攻克高语速辅元连读、失爆与虚词弱读盲区，全四部分抢读时间轴与 179 同义转换终极验收",
        "estimatedMinutes": 35,
        "practiceMinutes": 110,
        "arenaJumpModule": "listening",
        "star3Homework": "开启全库听力错词清零挑战 + 按考场抢读时间轴完成 1 套完整四部分盲测",
        "slides": [
            {
                "slideId": "L4.8_s1",
                "badge": "通关核心 1/3",
                "headline": "突破听力 7.0+ 最后一堵墙：吃透三大『连贯语流吞音杀手』！",
                "explanation": (
                    "为什么单个单词你全认识，放进 Part 3/4 原速句子里却听成了一团糊音？因为母语者说话从不一个词一个词往外蹦："
                    "①【辅元连读】前词辅音尾音直接滑进后词元音开头：`an_initiative` 听起来像 `/əˈnɪnɪʃətɪv/`，`aims_to_accommodate` 连成一片；"
                    "②【爆破音失爆】`/p, b, t, d, k, g/` 撞上后面辅音只摆口型不发声：`next_colleague` 里的 `t` 彻底隐身；"
                    "③【功能词极度弱读】介词连词 `of / to / for / and` 全部缩成轻不可闻的 `/ə/`（`routine maintenance of roofs` 中 `of` 读 `/əv/` 或 `/ə/`）！"
                ),
                "visualExample": {
                    "sentence": "This municipal initiative aims to accommodate urban wildlife while cutting roof maintenance costs.",
                    "highlights": [
                        {
                            "text": "municipal initiative",
                            "role": "subject",
                            "label": "辅元连读区（/l/ 与 /ɪ/ 连读；initiative = 倡议/新方案，对应卷面 scheme）",
                        },
                        {
                            "text": "aims to accommodate",
                            "role": "verb",
                            "label": "弱读+双写魔鬼词（to 弱读为 /tə/；accommodate 双写 cc + 双写 mm！）",
                        },
                        {
                            "text": "urban wildlife",
                            "role": "object",
                            "label": "不可数集合名词（城市野生生物——绝无复数 s！）",
                        },
                        {
                            "text": "roof maintenance costs",
                            "role": "modifier",
                            "label": "高频必拼词（屋顶日常维护保养成本 maintenance——注意中间是 ten 不是 tain！）",
                        },
                    ],
                    "zhTranslation": "这项市政新倡议旨在为城市野生动物提供栖身之所，同时降低屋顶维护成本。",
                },
                "quickCheck": {
                    "question": "雅思听力拼写『死亡双子星』——『容纳/提供住宿』与『日常维护保养』，下面哪一组拼写 100% 正确？",
                    "options": [
                        "acommodate 与 maintainance（全错！第一个少写了 c，第二个把中间 ten 错拼成了动词原形 tain！）",
                        "accommodate（双 c 双 m）与 maintenance（main-te-nance，中间是 te！）",
                        "accomodate 与 maintanence（全错！）",
                    ],
                    "correctIndex": 1,
                    "why": "考场血泪重灾区！牢记口诀：`ac-com-mo-date`（两间房两张床：双 c 双 m）；动词 `maintain` 变名词时元音缩减为 `main-te-nance`！",
                },
            },
            {
                "slideId": "L4.8_s2",
                "badge": "考场统筹 2/3",
                "headline": "30 分钟考场『偷时间抢读时间轴』：高手永远比录音快半拍！",
                "explanation": (
                    "录音在每部分结尾都会大方送你一句：`You now have half a minute to check your answers.`"
                    "**千万别傻乎乎留在 Part 1 检查 `Sunday` 和电话号码！** 高分考生执行严格的【跨区抢读纪律】："
                    "① 开场废话播音时 ➔ 看完 Part 1 全 10 空，富余时间直接翻页抢读 Part 2 地图/单选；"
                    "② Part 1 结束的 30 秒检查期 + Part 2 结束的 30 秒检查期 ➔ **全部用来提前划完 Part 3 超长单多选的差异谓语词**！"
                    "③ Part 3 结束的 30 秒 + Part 4 开场停顿 ➔ 足够你把 Part 4 十个空的词性、单复数与小标题路标标得明明白白！"
                ),
                "visualExample": {
                    "sentence": "Recent statistics from my colleague guarantee that sustainable green roofs outlast conventional tar.",
                    "highlights": [
                        {
                            "text": "Recent statistics",
                            "role": "subject",
                            "label": "高频必拼词（最新统计数据 statistics——指数据时末尾必带 s！）",
                        },
                        {
                            "text": "from my colleague",
                            "role": "modifier",
                            "label": "Part 3 高频人物词（同事/同僚 colleague——注意结尾 -gue 不发音！）",
                        },
                        {
                            "text": "guarantee",
                            "role": "verb",
                            "label": "必拼词（保证/确保 guarantee——注意开头 gu-a-ran-tee！）",
                        },
                        {
                            "text": "sustainable green roofs",
                            "role": "object",
                            "label": "179 环保核心词（可持续的生态绿色屋顶 ⇄ environmentally friendly）",
                        },
                    ],
                    "zhTranslation": "我同事提供的最新统计数据保证，可持续绿色屋顶的使用寿命比传统沥青屋顶更长。",
                },
                "quickCheck": {
                    "question": "Part 2 刚刚播完最后一道题，耳机里响起『You now have 30 seconds to check your answers to Part 2』，此时最黄金的动作是？",
                    "options": [
                        "发呆休息 30 秒深呼吸",
                        "立刻翻到 Part 3，趁这宝贵的 30 秒加上接下来的读题时间，从容划完 Part 3 所有长单选题的差异谓语和配对题中文标签！",
                        "重新把 Part 1 的名字涂掉再描一遍",
                    ],
                    "correctIndex": 1,
                    "why": "Part 3 选项最长、阅读量最大，光靠系统给的那 30 秒根本读不完！把 Part 2 结尾的 30 秒借给 Part 3，你就拥有了整整 60~70 秒黄金审题期，彻底告别手忙脚乱！",
                },
            },
            {
                "slideId": "L4.8_s3",
                "badge": "提分闭环 3/3",
                "headline": "告别无效刷套卷：剑桥真题『四步精听错题清零 SOP』！",
                "explanation": (
                    "刷完一套剑桥听力只对个分数（比如对 26 个 = 6.0 分）就扔掉，再刷十套还是 6.0！"
                    "每一篇错超 2 题的 Section，按这四步吃干榨净："
                    "①【盲测打分】原速 `1.0x` 一遍过，不暂停；"
                    "②【卡壳处三遍盲听重抓】不看原文录音稿，只倒回错题前后两句重听 3 遍，看是生词、连读吞音还是没反应出 179 同义改写；"
                    "③【对照文本标双色】荧光笔标出题干-原音 179 改写对，红笔圈出连读弱读点与拼错字母；"
                    "④【1.1x 影子跟读】看着稿子跟读两遍，直到嘴巴能跟上它的连读节奏——嘴巴能发出来的连读，耳朵一辈子不会再漏听！"
                ),
                "visualExample": {
                    "sentence": "This cooling phenomenon occurs because rooftop plants release moisture rather than trapping solar heat.",
                    "highlights": [
                        {
                            "text": "This cooling phenomenon",
                            "role": "subject",
                            "label": "Part 4 单复数特殊词（这种降温现象单数 phenomenon；复数是 phenomena！）",
                        },
                        {
                            "text": "occurs",
                            "role": "verb",
                            "label": "谓语动词（发生/出现 = takes place）",
                        },
                        {
                            "text": "because rooftop plants release moisture",
                            "role": "modifier",
                            "label": "核心原理答案区（屋顶植物释放水分蒸发降温）",
                        },
                        {
                            "text": "rather than trapping solar heat",
                            "role": "signal",
                            "label": "对比排除尾巴（而非锁住太阳热量）",
                        },
                    ],
                    "zhTranslation": "这种降温现象之所以发生，是因为屋顶植物会释放水分，而非积聚太阳热量。",
                },
                "quickCheck": {
                    "question": "Part 4 填空：『Scientists observed a rare natural ____ above the green roof.』（空前有冠词 a）。听到 /fəˈnɒmɪnən/ 应填？",
                    "options": [
                        "phenomena（这是希腊词源的复数形式，跟空前的单数冠词 a 语法冲突！）",
                        "phenomenon（单数冠词 a 锁死单数原形 phe-nom-e-non！）",
                        "fenomenon（首字母 ph 发 /f/ 音，拼成 f 必判 0 分！）",
                    ],
                    "correctIndex": 1,
                    "why": "`a ... phenomenon`（单数：一种现象）vs `these ... phenomena`（复数：这些现象）是剑桥 Part 4 最经典的单复数试金石，看准空前冠词 `a` 一秒锁死 `-non`！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "accommodate",
                "syllables": ["ac", "com", "mo", "date"],
                "morphemeTip": "ac + com + mo + date（牢记双 c 双 m！）➔ 容纳（人数/生物）；提供住宿；顺应需求",
                "phonetic": "/əˈkɒmədeɪt/",
                "pos": "v.",
                "zh": "容纳；为……提供住宿；适应",
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "sus(在底下托住) + tain(维持) + able ➔ 可持续发展的、生态环保的（= eco-friendly）",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，不破坏生态的",
            },
            {
                "word": "initiative",
                "syllables": ["i", "ni", "tia", "tive"],
                "morphemeTip": "init(开创起始) + iative ➔ 政府或机构发起的『新倡议、新计划方案』（常替换 scheme / programme）",
                "phonetic": "/ɪˈnɪʃətɪv/",
                "pos": "n.",
                "zh": "倡议，新方案；主动性",
            },
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "phen(显现，ph 发 /f/) + omenon ➔ 自然或社会『现象』（单数 -non，复数 phenomena！）",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "现象，奇观",
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "动词 maintain 变名词时元音缩为 te：main-te-nance ➔ 建筑或设备的『日常维护、保养』",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养，维修",
            },
            {
                "word": "colleague",
                "syllables": ["col", "league"],
                "morphemeTip": "col(共同) + league(联盟团队，结尾 ue 不发音) ➔ 职场或学术『同事、同僚』",
                "phonetic": "/ˈkɒliːɡ/",
                "pos": "n.",
                "zh": "同事，同僚",
            },
            {
                "word": "guarantee",
                "syllables": ["guar", "an", "tee"],
                "morphemeTip": "guar(保卫，注意 u 不发音但必写！) + an + tee ➔ 保修期、正式保证（= warranty / assurance）",
                "phonetic": "/ˌɡærənˈtiː/",
                "pos": "n.",
                "zh": "保证，保修单；v. 确保",
            },
            {
                "word": "statistics",
                "syllables": ["sta", "tis", "tics"],
                "morphemeTip": "stat(状态数据) + istics ➔ 统计数据（表一组具体统计数字作复数，指统计学学科作单数）",
                "phonetic": "/stəˈtɪstɪks/",
                "pos": "n.",
                "zh": "统计数据，统计资料；统计学",
            },
        ],
        "microReading": {
            "title": "Part 4 收官讲座：城市生态绿植屋顶（Urban Green Roofs Finale）",
            "segments": [
                {"text": "Turning finally to urban architecture,", "grammarRole": "modifier"},
                {"text": "a new municipal initiative", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "initiative"},
                {"text": "encourages builders", "grammarRole": "verb"},
                {"text": "to install sustainable sedum roofs", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "that accommodate native bees.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accommodate"},
                {"text": "Five-year statistics", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "statistics"},
                {"text": "compiled by my Berlin colleague", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "colleague"},
                {"text": "reveal an intriguing cooling phenomenon", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "during heatwaves.", "grammarRole": "modifier"},
                {"text": "Furthermore,", "grammarRole": "connector"},
                {"text": "soil layers shield waterproof membranes", "grammarRole": "subject"},
                {"text": "from ultraviolet cracks,", "grammarRole": "modifier"},
                {"text": "cutting annual maintenance expenses", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "in half", "grammarRole": "modifier"},
                {"text": "while manufacturers offer", "grammarRole": "connector"},
                {"text": "a twenty-year leak guarantee.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "guarantee"},
            ],
            "fullZhTranslation": (
                "最后转向城市建筑领域：一项新的市政倡议鼓励建筑商安装可持续的景天科植物屋顶，为本土蜜蜂提供栖息空间。由我柏林的同事"
                "汇总的五年统计数据揭示了热浪期间一种有趣的降温现象。此外，土壤层能保护防水膜免受紫外线开裂，将每年的维护保养费用减半，"
                "同时制造商还提供长达二十年的防漏质保。"
            ),
            "comprehensionCheck": {
                "question": "综合听辨验收：若 Part 4 卷面印着『Financial benefit: halves yearly ____ costs + comes with a 20-year warranty』，空格应填？",
                "options": [
                    "statistics",
                    "maintenance（halves = cutting... in half，yearly = annual，warranty = guarantee，精准锁定高频必拼词 maintenance！）",
                    "maintainance（错误拼写！）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "完美串联 179 同义转换与拼写铁律：`cutting annual maintenance expenses in half` 对齐 `halves yearly ____ costs`，正确拼写 `main-te-nance` 满分收官！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "第四阶通关大考：听力 179 高频必考四连配",
                "pairs": [
                    {
                        "stem": "a municipal government scheme",
                        "paraphrase": "a new city-wide initiative",
                        "zh": "市政当局计划方案 / 全市新倡议",
                        "ruleType": "近义替换",
                    },
                    {
                        "stem": "routine building upkeep",
                        "paraphrase": "maintain the roof annually",
                        "zh": "建筑日常维护保养（名词短语 ⇄ 动宾状）",
                        "ruleType": "词性转换",
                    },
                    {
                        "stem": "twenty-year leak warranty",
                        "paraphrase": "guaranteed not to leak for two decades",
                        "zh": "二十年防漏保修单 ➔ 质保二十年内绝不渗漏",
                        "ruleType": "反义否定",
                    },
                    {
                        "stem": "bees, butterflies, and songbirds",
                        "paraphrase": "urban rooftop wildlife",
                        "zh": "蜜蜂、蝴蝶与鸣禽 ➔ 城市屋顶野生动物",
                        "ruleType": "上下义归纳",
                    },
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "高语速连读与双写终极压测：『municipal initiative aims to accommodate』包含两处辅元连读与『to』弱读 /tə/；务必检查 accommodate 的双 c 双 m！",
                "speakText": "This municipal initiative aims to accommodate wildlife while lowering roof temperatures.",
                "template": "This municipal [0] aims to [1] wildlife while lowering roof temperatures.",
                "expectedWords": ["initiative", "accommodate"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "失爆与易错元音压测：『confirm that』中 /t/ 失爆；『统计数据』statistics 勿漏复数 s，『维护保养』maintenance 中间务必拼作 te！",
                "speakText": "Recent statistics confirm that routine maintenance prevents structural leaks during storms.",
                "template": "Recent [0] confirm that routine [1] prevents structural leaks during storms.",
                "expectedWords": ["statistics", "maintenance"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "单复数与希腊词源拼写验收：空前有不定冠词『an intriguing』，提示必填单数！注意首音 /f/ 拼作 ph、结尾是 -non：",
                "contextBefore": "Five-year temperature logs revealed an intriguing cooling",
                "contextAfter": "above planted city roofs.",
                "answers": ["phenomenon"],
                "speakText": "Five-year temperature logs revealed an intriguing cooling phenomenon above planted city roofs.",
            },
            {
                "kind": "svo_spotter",
                "prompt": "【跨区抢读单选压测】利用 Part 2 结尾 30 秒抢读下面 Part 3 题干时，请点击选出最能防止你掉进时态与否定陷阱的 2 个核心限定词：",
                "tokens": [
                    "Which",
                    "aspect",
                    "of",
                    "green",
                    "roofs",
                    "surprised",
                    "both",
                    "architects",
                    "most?",
                ],
                "targetIndices": [5, 6],
                "explanation": (
                    "抢读快刀！`green roofs` 是全文背景废词；划死情绪动作 `surprised`（出乎意料）和范围词 `both`（两人共同感到惊讶，单方惊讶不算！），播音时一剑封喉！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我同事汇总的最新统计数据保证，可持续屋顶能将年度维护成本减半。",
                "grammarHint": "主语 Recent statistics + 分词后置定语 compiled by my colleague + 谓语 guarantee that...",
                "chunks": [
                    "Recent statistics",
                    "compiled by my colleague",
                    "guarantee that",
                    "sustainable roofs",
                    "halve annual maintenance costs.",
                ],
                "distractorChunks": [
                    "accommodated phenomenon",
                    "initial drawbacks",
                ],
                "fullSentence": "Recent statistics compiled by my colleague guarantee that sustainable roofs halve annual maintenance costs.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 连读弱读失爆 精听法", "accommodate maintenance phenomenon 雅思必拼词"],
    },
]
