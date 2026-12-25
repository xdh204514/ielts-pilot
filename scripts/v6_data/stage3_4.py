# -*- coding: utf-8 -*-
"""Stage 3 (L3.1 - L3.12, orders 21 - 32) & Stage 4 (L4.1 - L4.8, orders 33 - 40)
interactive lessons for IELTS Pilot V6 (20 complete lessons).

Stage 3: ALL 8 IELTS Reading Question Types + Core Synonym Reflex + Parallel Reading.
Stage 4: Listening Part 2 Maps, Flowcharts/Tables, Core Paraphrase Reflex, Single MCQ,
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
                        "chemical fertilisers",
                        "entered nearby streams",
                        "deteriorated rapidly",
                    ],
                    "correctIndex": 2,
                    "why": "动词 deteriorated（恶化）近义替换名词 decline（下降），副词 rapidly 同根词性转换对应形容词 rapid——这是高频考点词最高频的『近义 + 词性转换』组合拳；其余两项分别为致污物名词与时间从句动作。",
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
                    "question": "原文只提到了『cattle, sheep, and goats』，题干写成哪个词组属于完全等价的『上义归纳』？",
                    "options": [
                        "domestic livestock",
                        "migratory seabirds",
                        "tropical carnivores",
                    ],
                    "correctIndex": 0,
                    "why": "牛、绵羊、山羊统称为饲养家畜（domestic livestock），而非迁徙海鸟（migratory seabirds）或热带食肉猛兽（tropical carnivores）。把具体名单归纳为所属大类，是剑桥阅读 TRUE 与摘要填空的招牌动作。",
                },
            },
            {
                "slideId": "L3.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "变形四：反义否定与部分倒装（Rarely did / Far from，极性不变）",
                "explanation": (
                    "进入第三阶真题长句，考官不仅爱用『否定词 + 反义词』正话反说（did not fluctuate = remained stable；"
                    "far from negligible = substantial），更常把否定副词提到句首触发【部分倒装】（如 `Rarely did... fluctuate` / `Seldom do...`），"
                    "甚至在主谓之间插入双破折号解释说明（`— even during fierce typhoons —`）。切记：部分倒装只是强调否定频率，负负得正后极性完全一致！"
                ),
                "visualExample": {
                    "sentence": "Rarely did coastal mangrove coverage fluctuate — even during fierce seasonal typhoons — across the protected delta.",
                    "highlights": [
                        {
                            "text": "Rarely did",
                            "role": "signal",
                            "label": "否定副词句首部分倒装（几乎从未 = did not）",
                        },
                        {
                            "text": "coastal mangrove coverage",
                            "role": "subject",
                            "label": "核心主语（沿海红树林覆盖面积）",
                        },
                        {
                            "text": "fluctuate",
                            "role": "verb",
                            "label": "与 Rarely 构成反义否定替换（很少波动 = remained largely stable）",
                        },
                        {
                            "text": "— even during fierce seasonal typhoons —",
                            "role": "modifier",
                            "label": "双破折号插入让步状语（阅读定位时可先跳过抓主干）",
                        },
                    ],
                    "zhTranslation": "在受保护的三角洲地区，即便遭遇猛烈的季节性台风，沿海红树林覆盖面积也几乎从未出现波动。",
                },
                "quickCheck": {
                    "question": "原文写某项生态损失『was far from negligible』，若题干写『had a minimal impact』，应作何判断？",
                    "options": [
                        "判 TRUE，因为 negligible 与 minimal 都表示影响极小",
                        "判 FALSE，原文双重否定表示损失极大，与题干所称影响极小正面冲突",
                        "判 NOT GIVEN，原文并未给出生态损失的具体百分比与统计数据",
                    ],
                    "correctIndex": 1,
                    "why": "只盯 negligible=minimal 就会掉坑！加上否定词 far from（远非）后，原文意思是『绝不可忽视/影响巨大』，与题干 minimal impact 正面相反，必判 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "deteriorate",
                "syllables": ["de", "te", "ri", "o", "rate"],
                "morphemeTip": "de(向下/变坏) + terior(更差) + ate(动词) ➔ 情况一路恶化（阅读高频常替换 worsen / decline）",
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
                {"text": "remained remarkably", "grammarRole": "verb"},
                {"text": "abundant", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "abundant"},
                {"text": "across high alpine valleys where nomadic shepherds grazed small flocks only during late summer.", "grammarRole": "modifier"},
                {"text": "Rarely did", "grammarRole": "connector"},
                {"text": "seasonal plant density", "grammarRole": "subject"},
                {"text": "fluctuate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "fluctuate"},
                {"text": "under this low-intensity cycle, because deep perennial root networks anchored thin mountain soils against snowmelt runoff.", "grammarRole": "modifier"},
                {"text": "It was", "grammarRole": "connector"},
                {"text": "the rapid expansion of commercial livestock farming", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "livestock"},
                {"text": "— rather than any measurable drop in regional precipitation —", "grammarRole": "modifier"},
                {"text": "that caused fragile upland pastures to deteriorate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deteriorate"},
                {"text": "after 1980.", "grammarRole": "modifier"},
                {"text": "Not only did", "grammarRole": "connector"},
                {"text": "crowded cattle hooves", "grammarRole": "subject"},
                {"text": "accelerate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "accelerate"},
                {"text": "topsoil erosion along steep limestone ridges,", "grammarRole": "object"},
                {"text": "but nitrogen-rich manure also allowed aggressive weeds to crowd out nectar-bearing herbs.", "grammarRole": "modifier"},
                {"text": "Today,", "grammarRole": "modifier"},
                {"text": "field botanists", "grammarRole": "subject"},
                {"text": "warn", "grammarRole": "verb"},
                {"text": "that resulting pollinator losses — documented across forty survey plots — are far from negligible,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "negligible"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "several endemic mountain butterflies", "grammarRole": "subject"},
                {"text": "could vanish", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "vanish"},
                {"text": "altogether within a single decade unless rotational grazing quotas are restored.", "grammarRole": "modifier"},
                {"text": "Consequently,", "grammarRole": "connector"},
                {"text": "alpine conservation trusts", "grammarRole": "subject"},
                {"text": "now compensate", "grammarRole": "verb"},
                {"text": "local herders who fence off streamside flower corridors from June until mid-August,", "grammarRole": "object"},
                {"text": "allowing perennial meadow seeds to mature before autumn hooves return.", "grammarRole": "modifier"},
                {"text": "Preliminary three-year surveys", "grammarRole": "subject"},
                {"text": "indicate", "grammarRole": "verb"},
                {"text": "that native bumblebee visits rebound by nearly forty percent wherever late-season grazing rules are enforced.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "几个世纪以来，在游牧牧民仅于夏末放牧小群牲畜的高山河谷中，本土野花一直十分繁茂。在这种低强度放牧周期下，"
                "季节性植被密度几乎从未发生波动，因为深层多年生根系牢牢固住了浅薄的山地土壤以抵御融雪径流。正是 1980 年后商业化畜牧养殖的迅速扩张"
                "——而非区域降水量的任何明显减少——导致脆弱的高山草场不断恶化。密集的牛蹄不仅加速了陡峭石灰岩山脊的表土流失，"
                "富含氮素的粪便还让侵略性杂草挤占了蜜源草本植物的生存空间。如今，野外植物学家警告称，由此在四十个样地中记录到的传粉昆虫损失绝非微不足道；"
                "除非恢复轮牧配额，否则数种高山特有蝴蝶可能在短短十年内彻底绝迹。因此，高山自然保护信托机构如今向每年六月至八月中旬围护溪畔野花廊道的当地牧民发放补贴，"
                "让多年生草甸种子在秋季畜群返回前得以成熟。初步的三年调查表明，凡是严格执行晚季放牧规定的区域，本土熊蜂造访频次均回升了近四成。"
            ),
            "comprehensionCheck": {
                "question": "根据短文同义替换逻辑，下列哪一项陈述与原文意思完全一致？",
                "options": [
                    "Pollinator population declines have remained too minor to alarm field botanists.",
                    "Rare mountain butterfly populations have stayed stable over the past ten years.",
                    "Native alpine plants used to be plentiful before intensive grazing spread.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "C 项完美演绎三大同义替换：Native alpine plants 替换 indigenous wildflowers，plentiful 替换 abundant，"
                    "intensive grazing 替换 intensive livestock farming！A 项把 far from negligible 看反了；B 项与 could vanish within a decade 矛盾。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频核心英英同义改写四连配（四大变形总览）",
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
                "title": "阅读高频高频生态与程度同义快反（进阶组）",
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
                    "Hydrological records collected across forty weather stations reveal a striking contrast between surface weather and subterranean aquifers. "
                    "While seasonal rainfall in the basin did not fluctuate between 1990 and 2020, deep groundwater reserves deteriorated sharply "
                    "due to unregulated agricultural pumping for export orchards. Local wells that once flowed artesianally now require electric submersible pumps "
                    "reaching eighty metres below the valley floor. Regional water boards have therefore proposed strict metering on commercial irrigation bores."
                ),
                "evidencePhrase": "seasonal rainfall in the basin did not fluctuate between 1990 and 2020",
                "statement": "The amount of seasonal rain falling in the basin remained stable over the thirty-year period.",
                "answer": "TRUE",
                "step1Hint": "先在段落第二句借助起止年份锚点定位让步从句，再比对三十年间流域季节性降雨量的变化状态描述。",
                "explanation": (
                    "标准『反义双重否定 + 时间跨度归纳』同义替换！原文明确写道『While seasonal rainfall in the basin did not fluctuate between 1990 and 2020』，"
                    "其中 did not fluctuate（未出现波动）等价于题干 remained stable（保持稳定），1990 至 2020 即三十年跨度，事实完全吻合！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Sugar-cane planters originally imported giant marine toads into northeastern Australia during the 1930s in a misguided attempt to control root beetles. "
                    "Because the amphibians secrete potent cardiac toxins from shoulder glands, predators unfamiliar with the species lacked any natural evolutionary defence. "
                    "Once invasive cane toads colonised the northern wetlands, native frogs, lizards, and small marsupials suffered far from negligible mortality rates. "
                    "Wildlife sanctuaries now erect low perimeter fencing around breeding billabongs to keep adult toads out."
                ),
                "evidencePhrase": "suffered far from negligible mortality rates",
                "statement": "Invasive cane toads caused only minimal deaths among indigenous wetland wildlife.",
                "answer": "FALSE",
                "step1Hint": "先定位第三句蔗蟾蜍侵入北部湿地后的主句结果部分，再核对句末双重否定修饰语所表达的真实死亡率程度。",
                "explanation": (
                    "原文第三句指出『native frogs, lizards, and small marsupials suffered far from negligible mortality rates』：具体物种名单上义归纳为 indigenous wetland wildlife，"
                    "而 far from negligible（绝非微不足道，即死亡率极高）与题干 only minimal deaths（仅造成极少死亡）正面冲突！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管季节性降雨并未波动，集约化畜牧养殖仍加速了陡坡上的草场恶化。",
                "grammarHint": "Although 让步从句前置 + 反义否定 did not fluctuate + 主句谓语 accelerated。",
                "chunks": [
                    "although seasonal rainfall",
                    "did not fluctuate,",
                    "intensive livestock farming",
                    "accelerated pasture deterioration",
                    "along steep slopes",
                ],
                "distractorChunks": [
                    "remained negligible",
                    "because indigenous insects",
                ],
                "fullSentence": "Although seasonal rainfall did not fluctuate, intensive livestock farming accelerated pasture deterioration along steep slopes.",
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
        "slides": [
            {
                "slideId": "L3.2_s1",
                "badge": "核心方法 1/3",
                "headline": "三级定位锚点 + 强调句（It was ... that）三秒锁门牌！",
                "explanation": (
                    "为什么你拿着题干扫读两遍还找不到在哪一段？因为你划错了定位词，或者被第三阶长句外壳晃花了眼！"
                    "【一级铁锚】年代数字（1858 / 35%）、大写专名（Cyrus Field / Lloyds）——视觉跳出，极少改写；"
                    "【二级铜锚】具体器物或连字符专业名词（gutta-percha / telegraph apparatus）——难以换词；"
                    "尤其注意剑桥长句常把铁锚放进【强调句 `It was ... that`】与【双破折号插入语】中聚光放大——跳过破折号背景，铁锚与核心谓语一眼锁定！"
                ),
                "visualExample": {
                    "sentence": "It was in 1858 — after three failed Atlantic voyages — that financier Cyrus Field funded the first transatlantic telegraph apparatus.",
                    "highlights": [
                        {
                            "text": "It was in 1858",
                            "role": "signal",
                            "label": "强调句聚光铁锚（四位年份数字，扫读 1 秒锁定）",
                        },
                        {
                            "text": "— after three failed Atlantic voyages —",
                            "role": "modifier",
                            "label": "双破折号补充背景（先跳过，直接连向后面 that 从句！）",
                        },
                        {
                            "text": "financier Cyrus Field",
                            "role": "subject",
                            "label": "一级铁锚（大写人名专名，原文绝不改写）",
                        },
                        {
                            "text": "funded",
                            "role": "verb",
                            "label": "考点动词（极易被替换为 financed / backed）",
                        },
                    ],
                    "zhTranslation": "正是在 1858 年——经历了三次失败的大西洋航行之后——金融家赛勒斯·菲尔德资助了第一套跨大西洋电报装置。",
                },
                "quickCheck": {
                    "question": "题干：『Maritime trade expanded rapidly after the Suez Canal opened in 1869.』哪组词是最优的一级铁锚？",
                    "options": [
                        "expanded 与 rapidly",
                        "Maritime 与 opened",
                        "Suez Canal 与 1869",
                    ],
                    "correctIndex": 2,
                    "why": "全文都在围绕海事贸易（Maritime trade）展开，expanded 与 opened 这类普通动词又随时会被改写；唯有大写专名 Suez Canal 和四位年份数字 1869 像钢钉一样钉在原文段落里！",
                },
            },
            {
                "slideId": "L3.2_s2",
                "badge": "核心方法 2/3",
                "headline": "顺序 vs 乱序题型总表 + Not only 部分倒装句主干抓取！",
                "explanation": (
                    "剑桥全 8 大阅读题型严格分为两大阵营，做错先后顺序会浪费 10 分钟以上："
                    "【四大顺序题型（优先做，可用三明治夹逼定位）】① 填空题 ② T/F/NG 判断题 ③ 单选题 ④ 句首配句尾题；"
                    "【四大乱序题型（捆绑平行做或最后收尾）】⑤ List of Headings ⑥ 人名观点配对 ⑦ 多选题 ⑧ Which paragraph contains...（最后做！）。"
                    "定位到长句时，若遇到 `Not only did + 主语 + 动词原形` 部分倒装结构，记住助动词 `did` 只是倒装外壳，真正考点在后面的实义动词原形与 `but... also` 递进分句！"
                ),
                "visualExample": {
                    "sentence": "Not only did maritime trials between Bristol and Cork prove that copper cables outperformed iron wires, but insurance rates also fell.",
                    "highlights": [
                        {
                            "text": "Not only did",
                            "role": "signal",
                            "label": "句首部分倒装信号（助动词 did 提前，后面还原动词原形 prove）",
                        },
                        {
                            "text": "Bristol and Cork",
                            "role": "signal",
                            "label": "一级地名铁锚（锁定下界后，倒推上方夹层即可抓出无铁锚的上一题）",
                        },
                        {
                            "text": "prove",
                            "role": "verb",
                            "label": "核心实义谓语",
                        },
                        {
                            "text": "that copper cables outperformed iron wires",
                            "role": "object",
                            "label": "宾语从句比较考点",
                        },
                    ],
                    "zhTranslation": "在布里斯托尔与科克之间进行的航海试验不仅证明了铜缆性能优于铁线，还使海运保险费率随之下降。",
                },
                "quickCheck": {
                    "question": "某篇文章同时配了『Q14-18 段落细节配对（Which paragraph contains...）』和『Q19-23 T/F/NG 判断题』，最高效的策略是？",
                    "options": [
                        "先做按原文顺序且带铁锚的 Q19-23 判断题，摸清各段内容后再回头收割乱序的 Q14-18",
                        "严格按卷面题号先死磕全篇乱序的 Q14-18，把整篇文章反复通读几遍之后再看 Q19-23",
                        "完全不看后面任何题干与定位锚点，先从第一段首句开始逐词逐句把整篇英文长文完整精读翻译一遍",
                    ],
                    "correctIndex": 0,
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
                        "定位锚点找错了，原文根本没有提及光学信号塔以及电报获得专利保护这两处核心信息",
                        "定位门牌号全对，但原文谓语表示迅速被时代淘汰，与题干仍被广泛使用形成正面冲突",
                        "原文并未交代信号塔停用的具体年份与持续时长，因此无法判断真伪，只能归入未提及",
                    ],
                    "correctIndex": 1,
                    "why": "定位词 Optical semaphore towers 与 patent 全都对上了，但核心谓语状态 became obsolete（被淘汰）与 remained widely used（仍广泛使用）彻底相反，标准 FALSE！",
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
                {"text": "seldom did", "grammarRole": "connector"},
                {"text": "maritime merchants", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "maritime"},
                {"text": "receive", "grammarRole": "verb"},
                {"text": "overseas commodity quotes", "grammarRole": "object"},
                {"text": "in less than three months, because wooden mail packets remained at the mercy of winter gales.", "grammarRole": "modifier"},
                {"text": "In 1851,", "grammarRole": "modifier"},
                {"text": "British engineers", "grammarRole": "subject"},
                {"text": "helped pioneer", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "pioneer"},
                {"text": "an armoured submarine telegraph apparatus", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "apparatus"},
                {"text": "across the English Channel, linking London stockbrokers directly with Paris exchanges.", "grammarRole": "modifier"},
                {"text": "It was", "grammarRole": "connector"},
                {"text": "only after chemists secured crucial patent rights", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "patent"},
                {"text": "for gutta-percha rubber — a natural Malaysian tree latex impervious to cold saltwater —", "grammarRole": "modifier"},
                {"text": "that", "grammarRole": "connector"},
                {"text": "deep-ocean copper wires", "grammarRole": "subject"},
                {"text": "survived", "grammarRole": "verb"},
                {"text": "crushing seabed pressures without short-circuiting.", "grammarRole": "modifier"},
                {"text": "Not only did", "grammarRole": "connector"},
                {"text": "instant cable dispatches", "grammarRole": "subject"},
                {"text": "transform", "grammarRole": "verb"},
                {"text": "how distant ports priced perishable merchandise", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "merchandise"},
                {"text": "such as tea and grain, but idle warehouse inventories also shrank dramatically.", "grammarRole": "modifier"},
                {"text": "As chronological shipping ledgers preserved at Lloyds confirm,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "chronological"},
                {"text": "hilltop optical semaphore beacons", "grammarRole": "subject"},
                {"text": "rapidly became", "grammarRole": "verb"},
                {"text": "obsolete", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obsolete"},
                {"text": "along major European coastlines within a single decade.", "grammarRole": "modifier"},
                {"text": "By 1872,", "grammarRole": "modifier"},
                {"text": "steamship underwriters in Liverpool and Amsterdam", "grammarRole": "subject"},
                {"text": "could verify", "grammarRole": "verb"},
                {"text": "distant harbour departures within twenty minutes,", "grammarRole": "object"},
                {"text": "eliminating speculative grain hoarding whenever bad weather delayed Atlantic fleets.", "grammarRole": "modifier"},
                {"text": "Global wholesale price gaps between exporting colonies and European mills", "grammarRole": "subject"},
                {"text": "consequently narrowed", "grammarRole": "verb"},
                {"text": "to historic lows across the late nineteenth century.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "1850 年以前，由于木制邮船受制于冬季狂风，海事商人很少能在三个月内收到海外大宗商品报价。1851 年，英国工程师率先在英吉利海峡铺设了"
                "一套装甲海底电报装置，将伦敦证券经纪人与巴黎交易所直接连通。正是直到化学家拿到了古塔胶——一种不透冰冷海水的马来西亚天然树胶——的关键专利权之后，"
                "深海铜线才得以承受住海底的巨大水压而不发生短路。即时电缆电报不仅彻底改变了远洋港口为茶叶、谷物等易腐商品货物定价的方式，还使闲置仓库库存大幅缩减。"
                "正如劳合社保存的按时间顺序记载的航运账本所证实的那样，欧洲主要海岸线上的山顶光学信号塔在短短十年内便被彻底淘汰了。"
                "到 1872 年，利物浦与阿姆斯特丹的轮船保险商能在二十分钟内核实远方港口的启航动态，消除了恶劣天气延误大西洋船队时的投机性谷物囤积；"
                "出口殖民地与欧洲加工厂之间的全球批发价差也因此在十九世纪后期收窄至历史最低水平。"
            ),
            "comprehensionCheck": {
                "question": "假如题干问『gutta-percha rubber（古塔胶）』的作用，你在扫读时应该用什么策略最快锁死答案句？",
                "options": [
                    "先借助 1851 与 English Channel 定位前文，再顺势锁定连字符专有材料词 gutta-percha",
                    "跳过年份与大写专名不看，直接在全文逐行搜索 transformed 或 improved 等普通高频谓语动词来定位答案",
                    "只盯全文反复出现的主题词 maritime 与 merchandise，凡是包含这两个词的句子都逐一精读排查",
                ],
                "correctIndex": 0,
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
                "title": "阅读高频定位后考点词改写四连配（科技航运篇）",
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
                    "Before insulated copper conductors crossed narrow sea straits, coastal authorities maintained chains of wooden shutter towers on windswept headlands. "
                    "Operators squinted through brass telescopes to relay brief shipping alerts whenever fog cleared. "
                    "In 1851, British engineers helped pioneer an armoured undersea apparatus across the English Channel, transmitting market prices in minutes regardless of visibility. "
                    "Consequently, visual coastal beacons rapidly became obsolete within a single decade as port authorities dismantled hilltop signal stations."
                ),
                "evidencePhrase": "visual coastal beacons rapidly became obsolete within a single decade",
                "statement": "Optical signal stations along the coast quickly fell out of use during the ten years following the 1851 cable crossing.",
                "answer": "TRUE",
                "step1Hint": "先利用第三句的四位年份锚点确定时间基准，再在末句因果副词之后核对沿海视觉信号设施随后十年的命运。",
                "explanation": (
                    "铁锚定位 + 考点同义验证！由 1851 顺推至末句『Consequently, visual coastal beacons rapidly became obsolete within a single decade』："
                    "visual coastal beacons 对应 Optical signal stations along the coast，rapidly became obsolete 等价于 quickly fell out of use，within a single decade 对应 during the ten years following，完全吻合！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "一旦发明家获得了古塔胶的专利权，沿海视觉信号塔很快就被时代淘汰了。",
                "grammarHint": "Once 时间条件状语从句前置 + 主句系表结构 rapidly became obsolete。",
                "chunks": [
                    "once inventors secured",
                    "patent rights",
                    "for gutta-percha rubber,",
                    "visual coastal beacons",
                    "rapidly became obsolete",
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
                        "pigment",
                        "pigments",
                        "mineral pigments",
                    ],
                    "correctIndex": 1,
                    "why": "as well as 对齐原文 and，空前 bright mineral 已经把 vivid mineral 换好了，只需直抄复数原词 pigments！漏掉复数 -s 会语法与原词双重失分，写成 mineral pigments 则超出 ONE WORD ONLY 一词上限。",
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
                        "salt",
                        "corroded",
                        "parchment",
                    ],
                    "correctIndex": 0,
                    "why": "这就是『词性转换逆推法』！owing to 对齐 because，考官把原文动词 corroded 改成了形容词 corrosive，那么发起腐蚀动作的元凶名词 salt 就是唯一正解（填过去式 corroded 语法不通，填受害物 parchment 则颠倒了因果）！",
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
                        "an inscription",
                        "inscriptions",
                        "inscription",
                    ],
                    "correctIndex": 2,
                    "why": "unearthed=excavated，undamaged=intact，featuring=bearing；空前已有 `a royal`，原文正好是 `a royal inscription`，一字不改直填单数 `inscription`（多抄冠词超字数，擅自加 s 则违背原词零变形铁律）！",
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
                {"text": "a network of deep limestone caves", "grammarRole": "object"},
                {"text": "bordering an arid desert plateau where annual rainfall scarcely exceeds two centimetres.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "arid"},
                {"text": "It was", "grammarRole": "connector"},
                {"text": "the near-zero cave humidity inside bitumen-sealed clay jars", "grammarRole": "subject"},
                {"text": "— shielded from both ultraviolet light and burrowing insects —", "grammarRole": "modifier"},
                {"text": "that helped preserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "preserve"},
                {"text": "hundreds of fragile linen scroll fragments", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "fragment"},
                {"text": "dating back to the third century BCE.", "grammarRole": "modifier"},
                {"text": "Not only did", "grammarRole": "connector"},
                {"text": "this stable microclimate", "grammarRole": "subject"},
                {"text": "keep delicate mineral pigments", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "pigment"},
                {"text": "such as lapis lazuli and cinnabar remarkably intact across twenty-two centuries,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "intact"},
                {"text": "but organic reed bindings also retained their original tensile flexibility.", "grammarRole": "modifier"},
                {"text": "Beneath the lowest stone bench,", "grammarRole": "modifier"},
                {"text": "one prized bronze artifact", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "artifact"},
                {"text": "even carried", "grammarRole": "verb"},
                {"text": "a legible royal inscription", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "inscription"},
                {"text": "recording provincial grain taxes, caravan customs duties, and oasis water rations.", "grammarRole": "modifier"},
                {"text": "By contrast,", "grammarRole": "connector"},
                {"text": "parchment sheets recovered from damp coastal marshes nearby", "grammarRole": "subject"},
                {"text": "had disintegrated", "grammarRole": "verb"},
                {"text": "almost completely because saline groundwater corroded their collagen fibres.", "grammarRole": "modifier"},
                {"text": "To avoid shattering brittle dry linen during transport,", "grammarRole": "modifier"},
                {"text": "museum conservators", "grammarRole": "subject"},
                {"text": "constructed", "grammarRole": "verb"},
                {"text": "nitrogen-filled acrylic chambers regulated at twelve percent relative humidity.", "grammarRole": "object"},
                {"text": "Multispectral infrared cameras", "grammarRole": "subject"},
                {"text": "subsequently revealed", "grammarRole": "verb"},
                {"text": "faded carbon marginalia that remained invisible under ordinary museum spotlights.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "1996 年，地区考古学家开始发掘毗邻干旱沙漠高原的一处深层石灰岩洞穴网，那里的年降雨量几乎不超过两厘米。正是沥青密封陶罐内"
                "接近零湿度的洞穴环境——既隔绝了紫外线，又免受穴居昆虫啃噬——帮助保存了数百块可追溯至公元前 3 世纪的脆弱亚麻卷轴残片。"
                "这种稳定的微气候不仅使青金石与朱砂等精细矿物颜料在二十二个世纪里保持得惊人完好，有机芦苇装订线也保留了原有的抗拉柔韧性。"
                "在最底层的石凳下方，一件珍贵的青铜文物甚至刻有清晰可读的皇家铭文，记载着行省谷物税、商队关税与绿洲配水定额。"
                "相比之下，在附近潮湿沿海沼泽出土的羊皮纸因含盐地下水腐蚀胶原纤维，几乎已彻底碎裂解体。为防止干燥脆化的亚麻残片在运输途中碎裂，"
                "博物馆修复师建造了相对湿度恒定在 12% 的充氮亚克力保护舱；多光谱红外相机随后还显现出了在普通展馆射灯下肉眼不可见的褪色炭墨批注。"
            ),
            "comprehensionCheck": {
                "question": "摘要填空题（ONE WORD ONLY）：『Sealed jars with no moisture kept delicate mineral colours ____, while a bronze object bore a tax ____.』依次应填？",
                "options": [
                    "preserved 与 artifacts",
                    "fragments 与 limestone",
                    "intact 与 inscription",
                ],
                "correctIndex": 2,
                "explanation": (
                    "第一空 `kept + 宾语 + 形容词宾补`（mineral colours 替换 mineral pigments）精准对应原文 `kept delicate mineral pigments remarkably intact`，填 `intact`；"
                    "第二空 `a tax ____` 单数可数名词槽位（bore 替换 carried）对应 `a clear royal inscription recording ancient provincial grain taxes`，填 `inscription`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频摘要填空高频同义浓缩四连配",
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
                "kind": "gap_completion",
                "title": "Summary 摘要原词浓缩填空（阿尔泰冰封冻土古墓）",
                "variant": "summary",
                "source": "reading",
                "passage": (
                    "High in the Altai Mountains, rainwater seeping into stone burial chambers froze into solid underground lenses of ice. "
                    "Unlike humid lowland graves where organic textiles decayed within decades, this natural permafrost vault kept felt carpets, "
                    "carved cedar saddles, and horse harnesses remarkably intact for over two thousand years. Russian archaeologists first excavated "
                    "these frozen timber tombs during the late 1920s, recovering vivid blue dye pigments derived from wild woad plants. "
                    "Today, because warming summers threaten shallow mounds, conservation teams deploy solar-powered ground radar to locate endangered chambers "
                    "before bacterial rot can set in."
                ),
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "In the Altai Mountains, subterranean ice protected organic items like carpets and wooden saddles, whereas fabrics buried in damp lowland tombs rapidly [0]. "
                    "Excavations conducted in the late 1920s revealed bright blue [1] extracted from woad plants, and modern teams now use solar-powered [2] to detect threatened graves."
                ),
                "answers": [["decayed"], ["pigments"], ["radar"]],
                "explanation": (
                    "第 1 空由对比连词 whereas 对齐原文第二句『Unlike humid lowland graves where organic textiles decayed within decades』，主语 fabrics 后填过去式动词原词 decayed；"
                    "第 2 空靠 1920s 与 woad plants 锁定『vivid blue dye pigments』，填复数名词 pigments；"
                    "第 3 空靠 solar-powered 连字符定语锁定末句『deploy solar-powered ground radar』，在 ONE WORD ONLY 限制下直取核心器械名词 radar！"
                ),
            },
            {
                "kind": "gap_completion",
                "title": "Sentence 句子语法卡槽原词填空（赫库兰尼姆炭化纸莎草卷轴）",
                "variant": "sentence",
                "source": "reading",
                "passage": (
                    "When Mount Vesuvius erupted in 79 CE, blasts of superheated gas carbonised eighteen hundred papyrus scrolls stored inside a seaside villa at Herculaneum. "
                    "Buried beneath twenty metres of solidified volcanic tuff, the brittle cylinders survived groundwater seepage that ruined ordinary manuscripts elsewhere in Italy. "
                    "Early eighteenth-century curators attempted to slice open several rolls with knives, shattering delicate outer layers into illegible flakes. "
                    "Recently, physicists have combined high-energy X-ray tomography with machine-learning algorithms to read trace carbon ink without unrolling a single fragile sheet."
                ),
                "wordLimit": "NO MORE THAN TWO WORDS",
                "template": (
                    "1. Thick layers of hardened [0] shielded the carbonised Herculaneum scrolls from underground moisture.\n"
                    "2. Eighteenth-century attempts to cut the cylinders open reduced their fragile exteriors to [1].\n"
                    "3. Modern researchers employ X-ray scanning alongside [2] to decipher hidden characters non-invasively."
                ),
                "answers": [
                    ["volcanic tuff"],
                    ["illegible flakes"],
                    ["machine-learning algorithms", "algorithms"],
                ],
                "explanation": (
                    "第 1 空 hardened 替换 solidified，shielded... from underground moisture 对应 survived groundwater seepage，填二词名词短语 volcanic tuff；"
                    "第 2 空 Eighteenth-century 与 cut... open 对齐第三句 slice open，reduced... to 对应 shattering... into illegible flakes，填 illegible flakes；"
                    "第 3 空 alongside 对齐 combined... with，在 NO MORE THAN TWO WORDS 规则下带连字符合成词算 1 词，故 machine-learning algorithms（2 词）或单填核心词 algorithms 均满分通过！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Permafrost burial mounds across the high Eurasian steppe remained frozen year-round for more than twenty-four centuries. "
                    "In recent summers, however, rising alpine air temperatures have begun to thaw shallow chambers dug into south-facing slopes. "
                    "Once warm oxygen and seasonal meltwater penetrate the protective larch timber walls, soil bacteria rapidly destroy ancient leather and wool artifacts. "
                    "Emergency excavation crews must therefore stabilise damp textiles in portable freeze-dryers within hours of opening a tomb."
                ),
                "evidencePhrase": "soil bacteria rapidly destroy ancient leather and wool artifacts",
                "statement": "Ancient leather and wool objects remain undamaged even after meltwater enters the timber tombs.",
                "answer": "FALSE",
                "step1Hint": "先定位第三句关于暖氧与季节性融水渗入落叶松木墓壁的时间条件句，再核对主句中微生物对皮革与羊毛文物造成的后果。",
                "explanation": (
                    "原文第三句明确指出，一旦氧气和融水穿透木质墓壁，『soil bacteria rapidly destroy ancient leather and wool artifacts』（土壤细菌会迅速摧毁古代皮革与羊毛文物），"
                    "与题干 remain undamaged（保持完好无损）正面冲突，判 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "由于干旱的洞穴内几乎没有湿气，脆弱的亚麻残片得以完好无损地保存下来。",
                "grammarHint": "Owing to 因果介词短语前置 + 主句被动语态 were preserved intact。",
                "chunks": [
                    "owing to",
                    "minimal moisture",
                    "inside the arid caves,",
                    "fragile linen fragments",
                    "were preserved intact",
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
                    "question": "对照上面例句，若题干写『In most cases, people can recover from mild jet-lag mental tiredness within two days』，应作何判断？",
                    "options": [
                        "判 TRUE，句中程度范围、恢复状态与时间跨度均与原文实现了严谨同义复述",
                        "判 FALSE，因为原文主语是认知疲劳而非具体的人，主语概念被题干偷偷篡改了",
                        "判 NOT GIVEN，原文仅提及四十八小时，并未说明是否等价于整整两天的时间",
                    ],
                    "correctIndex": 0,
                    "why": "每一个限定范围和核心概念都实现了严谨的同义复述（in most cases=predominantly，recover=reversible，two days=forty-eight hours），妥妥的 TRUE！",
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
                    "question": "若原文说某种疗法带来的神经损伤是『reversible』，而题干说造成了『permanent damage』，应作何判断？",
                    "options": [
                        "判 NOT GIVEN，原文并未交代神经恢复所需的具体周期",
                        "判 FALSE，可逆恢复与永久不可逆属于互斥状态，正面冲突",
                        "判 TRUE，只要出现了神经损伤就意味着在一定程度上永久存在",
                    ],
                    "correctIndex": 1,
                    "why": "reversible（可恢复原状）与 permanent（永久性的）在逻辑上不可能同时为真，正面冲突必判 FALSE！",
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
                    "question": "根据上面例句，题干：『Memory consolidation depends exclusively on deep slow-wave sleep.』为什么应判 FALSE 而非 NOT GIVEN？",
                    "options": [
                        "凡在题干见到 exclusively 这类绝对词，无需核对原文证据即可直接判定为错误",
                        "其实此处更应该判为 TRUE，因为在学术语境下主要依赖某项机制基本等价于完全依赖该项机制",
                        "原文明确指出主要靠慢波睡眠且同时需要日间有氧运动配合，直接推翻了题干唯一排他的说法",
                    ],
                    "correctIndex": 2,
                    "why": "切记不盲猜、凭铁证！原文既有 predominantly（主要而非全部），又明确列出了第二个因素 daytime aerobic exercise，直接粉碎了题干的 exclusively（唯一排他），证据确凿判 FALSE！",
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
                {"text": "Controlled clinical trials demonstrate that", "grammarRole": "modifier"},
                {"text": "chronic sleep deprivation", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "chronic"},
                {"text": "— defined as obtaining fewer than five hours of rest per night across consecutive weeks —", "grammarRole": "modifier"},
                {"text": "can severely inhibit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "inhibit"},
                {"text": "the hippocampal neural pathways responsible for short-term spatial recall.", "grammarRole": "object"},
                {"text": "Volunteers suffering from cumulative daytime fatigue", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "fatigue"},
                {"text": "consistently displayed", "grammarRole": "verb"},
                {"text": "slower cognitive reaction speeds and higher error rates", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "cognitive"},
                {"text": "during complex vigilance tasks in university laboratories.", "grammarRole": "modifier"},
                {"text": "Fortunately,", "grammarRole": "modifier"},
                {"text": "brain imaging confirms that", "grammarRole": "modifier"},
                {"text": "such functional deficits", "grammarRole": "subject"},
                {"text": "prove", "grammarRole": "verb"},
                {"text": "predominantly", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "predominantly"},
                {"text": "reversible", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "reversible"},
                {"text": "once exhausted participants resume regular eight-hour rest schedules over several recovery nights.", "grammarRole": "modifier"},
                {"text": "Rarely does", "grammarRole": "connector"},
                {"text": "cellular restoration", "grammarRole": "subject"},
                {"text": "occur", "grammarRole": "verb"},
                {"text": "exclusively during uninterrupted overnight sleep,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "exclusively"},
                {"text": "however, because", "grammarRole": "connector"},
                {"text": "twenty-minute afternoon naps", "grammarRole": "subject"},
                {"text": "can also stimulate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "stimulate"},
                {"text": "synaptic repair and clear metabolic waste from fatigued cortical tissue.", "grammarRole": "object"},
                {"text": "It is", "grammarRole": "connector"},
                {"text": "nonetheless vital that daytime rest remains brief,", "grammarRole": "modifier"},
                {"text": "since", "grammarRole": "connector"},
                {"text": "slumber extending beyond forty-five minutes", "grammarRole": "subject"},
                {"text": "induces", "grammarRole": "verb"},
                {"text": "groggy sleep inertia and delays natural melatonin release later that evening.", "grammarRole": "object"},
                {"text": "Aviation regulators", "grammarRole": "subject"},
                {"text": "therefore restrict", "grammarRole": "verb"},
                {"text": "long-haul cockpit recovery naps to twenty-five minutes paired with bright cabin lighting afterwards.", "grammarRole": "object"},
                {"text": "Controlled hospital ward trials", "grammarRole": "subject"},
                {"text": "confirm", "grammarRole": "verb"},
                {"text": "that night-shift nurses following identical twenty-minute rest protocols commit thirty percent fewer medication charting errors.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "受控临床试验表明，长期睡眠剥夺——定义为连续数周每晚睡眠不足五小时——会严重抑制负责短期空间记忆提取的海马体神经通路。"
                "饱受累积性日间疲劳困扰的志愿者在大学实验室的复杂警觉性任务中，一贯表现出更慢的认知反应速度与更高的出错率。"
                "幸运的是，脑成像证实，一旦疲惫的参与者在连续几个恢复夜里重新回到规律的八小时作息，这类功能性损伤在绝大多数情况下被证明是可逆的。"
                "然而，细胞层面的修复几乎并非唯独在连续不断的夜间睡眠中发生，因为二十分钟的午后小睡同样能刺激突触修复，并清除疲劳皮层组织中的代谢废物。"
                "尽管如此，日间小睡保持简短依然至关重要，因为超过四十五分钟的沉睡会引发昏沉的睡眠惰性，并推迟当晚天然褪黑素的分泌。"
                "航空监管机构因此将长途驾驶舱恢复性小睡严格限制在二十五分钟以内，并在醒后辅以明亮客舱照明；受控病房试验也证实，遵循同样二十分钟小睡规程的夜班护士在用药记录上的差错减少了三成。"
            ),
            "comprehensionCheck": {
                "question": "针对短文内容，如果题干写『Brain synaptic recovery takes place solely during overnight sleep』，正确判断是？",
                "options": [
                    "判 TRUE，原文证实恢复规律的夜间作息能够在大多数情况下逆转短期记忆损伤",
                    "判 FALSE，原文明确否定了唯独在夜间恢复的说法，并指出午后小睡也能刺激修复",
                    "判 NOT GIVEN，原文并未对比夜间深度睡眠与午后短暂小睡究竟哪一方修复效率更高",
                ],
                "correctIndex": 1,
                "explanation": (
                    "题干中的 solely 正是 exclusively（唯一地）的同义绝对词！原文倒数第二句明确写明 does not occur exclusively during night sleep "
                    "且午睡也能刺激修复，正面否定题干，必判 FALSE！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频判断题程度与极性同义四连配",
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
                    "Shift workers who rotate between midnight hospital duties and daytime errands often worry that disrupted circadian rhythms inflict permanent brain harm. "
                    "Longitudinal neuroimaging of medical residents did detect temporary reductions in working-memory accuracy after four consecutive night shifts. "
                    "Fortunately, such memory deficits prove predominantly reversible when sleep-deprived participants resume regular rest schedules for at least one week. "
                    "Researchers still advise wards to cap consecutive overnight duties at three shifts to minimise clinical mistakes."
                ),
                "evidencePhrase": "such memory deficits prove predominantly reversible",
                "statement": "In the majority of cases, memory impairments linked to sleep loss can be restored to normal.",
                "answer": "TRUE",
                "step1Hint": "先在段落第三句顺着正向评价副词定位主句系表结构，再核对程度副词及表语形容词与题干范围是否对等。",
                "explanation": (
                    "严丝合缝的范围对等同义复述！原文第三句指出『Fortunately, such memory deficits prove predominantly reversible when sleep-deprived participants resume regular rest schedules』："
                    "predominantly 对应 in the majority of cases（在绝大多数情况下），reversible 对应 can be restored to normal（可恢复正常），选 TRUE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Many university students rely on concentrated espresso shots during exam weeks to push through late-night revision sessions in brightly lit libraries. "
                    "By blocking adenosine receptors in the forebrain, caffeine intake temporarily masks subjective fatigue for three to four hours without replacing lost rest. "
                    "Yet electroencephalogram recordings confirm that high evening doses actively inhibit deep restorative sleep stages throughout the following night. "
                    "Participants consequently wake feeling unrefreshed despite spending seven full hours in bed, showing impaired verbal recall the next morning."
                ),
                "evidencePhrase": "high evening doses actively inhibit deep restorative sleep stages",
                "statement": "Consuming large amounts of caffeine in the evening helps stimulate deep restorative sleep.",
                "answer": "FALSE",
                "step1Hint": "先顺着第三句句首转折连词定位脑电图实验结论，再核对晚间高剂量咖啡因对深度睡眠阶段的作用动词极性。",
                "explanation": (
                    "典型的动作极性反义对撞！原文第三句明确写道『high evening doses actively inhibit deep restorative sleep stages』（晚间高剂量会显著抑制深度恢复性睡眠），"
                    "题干偷换成 helps stimulate（有助于刺激促进），极性完全相反，选 FALSE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Early sleep textbooks treated uninterrupted eight-hour nocturnal rest as the sole window for clearing metabolic toxins from human brain tissue. "
                    "Modern polysomnography studies of Mediterranean and East Asian office cohorts have revised that rigid assumption. "
                    "Neurologists note that synaptic recovery does not occur exclusively during night sleep, because brief afternoon naps also stimulate neural repair. "
                    "Even a controlled twenty-minute rest before three o'clock measurably sharpens late-afternoon pattern recognition."
                ),
                "evidencePhrase": "synaptic recovery does not occur exclusively during night sleep",
                "statement": "Neural repair in the brain happens only when a person sleeps at night.",
                "answer": "FALSE",
                "step1Hint": "先定位第三句神经学家对现代多导睡眠监测研究的总结，再核查突触恢复是否被限定在夜间睡眠单一时段。",
                "explanation": (
                    "绝对词 only 正面撞上原文第三句的明确否定『synaptic recovery does not occur exclusively during night sleep, because brief afternoon naps also stimulate neural repair』，"
                    "原文既否定了夜间排他性，又列出了午后小睡这一并列修复途径，铁证判 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "长期睡眠不足会抑制短期记忆，但这种认知疲劳在绝大多数情况下是可逆的。",
                "grammarHint": "前半句主谓宾 can inhibit + yet 并列转折 + 系表结构 remains predominantly reversible。",
                "chunks": [
                    "chronic sleep loss",
                    "can inhibit short-term memory,",
                    "yet such cognitive fatigue",
                    "remains predominantly reversible",
                    "with regular rest",
                ],
                "distractorChunks": [
                    "stimulates exclusively",
                    "permanent mental deficits",
                ],
                "fullSentence": "Chronic sleep loss can inhibit short-term memory, yet such cognitive fatigue remains predominantly reversible with regular rest.",
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "城市微气候建筑与通风廊道工程 (Urban Microclimate Architecture and Wind-Corridor Design)",
                "timeLimitSeconds": 1200,
                "attributionNote": "原创练习材料",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "During calm midsummer nights, dense metropolitan centres routinely remain four to seven degrees Celsius warmer than surrounding farmland, "
                            "a thermal anomaly meteorologists term the urban heat-island effect. Conventional municipal responses over the past three decades have relied "
                            "predominantly on mechanical air-conditioning inside sealed glass towers. Yet this energy-intensive strategy triggers a self-reinforcing feedback loop: "
                            "rooftop chiller units pump waste heat directly into narrow street canyons, raising outdoor ambient temperatures further and straining regional electricity grids "
                            "precisely when peak evening demand surges. Hospital emergency admissions for heat exhaustion climb sharply whenever nocturnal minimum temperatures fail "
                            "to drop below twenty-five degrees across inner residential wards. Urban climatologists therefore argue that sustainable cooling requires redesigning "
                            "the physical geometry and surface materials of neighbourhoods rather than merely upgrading indoor compressors."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "For years, the prevailing assumption among commercial developers held that applying reflective white coatings to flat roofs was sufficient to solve "
                            "neighbourhood overheating. High-albedo roof membranes do bounce up to eighty percent of incoming solar radiation back toward the sky, measurably lowering "
                            "attic temperatures on top floors and trimming upper-storey cooling bills. Empirical pedestrian-level measurements across Tokyo and Phoenix, however, "
                            "directly contradict the belief that rooftop paint alone cools sidewalks fifty metres below. When tall curtain-wall buildings stand shoulder to shoulder "
                            "perpendicular to prevailing sea breezes, stagnant hot air and vehicle exhaust remain trapped at street level regardless of how brightly upper roofs gleam. "
                            "Infrared drone thermography further shows that unshaded glass facades bounce shortwave radiation downward onto dark crosswalks throughout late afternoon."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "To flush trapped thermal plumes out of dense districts, wind-engineering teams in Stuttgart and Singapore pioneered stepped urban ventilation corridors "
                            "aligned with nocturnal valley winds or coastal land-sea breezes. Using scale models inside boundary-layer wind tunnels, architects discovered that staggering "
                            "building heights — placing low podium blocks upwind of taller towers — creates pressure differentials that draw cool airflow down into pedestrian avenues. "
                            "Where postwar zoning codes once permitted continuous slab blocks along riverfronts, revised planning ordinances now mandate thirty-metre open breezeways "
                            "linking hillside forests directly to downtown squares. Continuous linear parkways along abandoned railway embankments perform a similar aerodynamic role, "
                            "channelling crisp night air three kilometres inland without mechanical fans."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Airflow geometry works best when paired with porous, moisture-retaining ground surfaces that harness evaporative cooling. Traditional dark asphalt pavements "
                            "absorb solar energy all afternoon and radiate stored heat well past midnight. By contrast, shaded courtyards paved with permeable pale granite blocks allow "
                            "stored rainwater to evaporate slowly through mineral pores, drawing latent heat out of passing air currents like perspiration cooling human skin. "
                            "Field sensors installed across twelve refurbished plazas in Seville recorded afternoon surface temperatures fourteen degrees lower than adjacent asphalt lanes, "
                            "while overhead deciduous tree canopies reduced pedestrian radiant heat stress by nearly forty percent. Subsurface gravel reservoirs beneath these plazas "
                            "capture winter storm runoff so evaporative cooling continues during dry July heatwaves without tapping municipal drinking-water mains."
                        ),
                    },
                    {
                        "label": "E",
                        "text": (
                            "Retrofitting historic city cores nevertheless confronts formidable economic and legal obstacles. Unlike greenfield satellite towns where planners can align "
                            "avenues freely before laying utility pipes, medieval and nineteenth-century districts feature fragmented private land parcels and protected heritage facades. "
                            "Demolishing commercial buildings to carve wide wind corridors entails prohibitive compensation expenditure that few municipal budgets can absorb. "
                            "Consequently, heritage architects focus on micro-scale interventions: replacing dark slate roofs with pale terracotta tiles, unsealing paved schoolyards, "
                            "and suspending lightweight seasonal fabric sails above narrow shopping alleys during July and August. Retractable canvas awnings mounted across limestone "
                            "arcades allow trapped evening warmth to escape skyward after sunset once shopkeepers roll the fabric back."
                        ),
                    },
                    {
                        "label": "F",
                        "text": (
                            "Recent advances in high-resolution computational fluid dynamics now enable city councils to simulate street-by-street airflow before approving any major "
                            "skyscraper permit. In Melbourne and Rotterdam, developers proposing towers above sixty metres must submit digital microclimate audits demonstrating that their "
                            "designs neither block established nocturnal wind corridors nor cast turbulent downdrafts onto public plazas. Projects that fail initial wind-corridor thresholds "
                            "must carve porous mid-level skygardens or rotate tower footprints before construction licences are granted. While environmental economist Dr. Henrik Lindqvist "
                            "endorses mandatory microclimate modelling as cost-effective preventative planning, he cautions that computer simulations remain unreliable unless calibrated "
                            "against long-term weather data from street-level sensor networks. Municipal transport departments have therefore mounted hundreds of ultrasonic anemometers "
                            "and radiation thermometers onto tram poles across downtown intersections, publishing open-access microclimate maps every summer so architects can validate "
                            "predicted breeze speeds against real heatwave observations."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Legal disputes over demolishing heritage buildings in older European quarters",
                            "Evidence showing why reflective rooftops alone fail to cool street-level air",
                            "How computational fluid simulations streamline high-rise building permits",
                            "Financial incentives persuading tower owners to replace mechanical chillers",
                            "Seasonal fabric shades deployed across historic Mediterranean shopping lanes",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段是典型的『欲扬先抑』结构：首句摆出开发商以为屋顶刷反光白漆就够了的旧假设，第三句 however 后实证数据反驳指出高楼阻挡海风时底层人行道依然闷热，故第 2 项精准统领全段！",
                    },
                    {
                        "qId": "q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Cooling street plazas through permeable paving stones and tree shade",
                            "Why rooftop air-conditioning units overload regional electricity grids",
                            "Wind-tunnel experiments comparing hillside forests with riverfront slabs",
                            "Mandatory digital microclimate audits introduced in Rotterdam and Melbourne",
                            "Rising compensation costs of acquiring fragmented private land parcels",
                        ],
                        "correctIndex": 0,
                        "explanation": "D 段首句开门见山点明通风几何需配合透水保水地面与蒸发降温，随后对比吸热柏油路与塞维利亚透水浅色花岗岩及落叶乔木树冠的降温实测数据，锁定首项！",
                    },
                    {
                        "qId": "q3",
                        "subKind": "heading",
                        "paragraphLabel": "E",
                        "options": [
                            "How nocturnal valley breezes lower attic temperatures in Phoenix",
                            "Public resistance to removing air-conditioning from glass office towers",
                            "Comparing summer electricity tariffs across Stuttgart and Singapore",
                            "Practical small-scale cooling adaptations for constrained historic districts",
                            "Calibrating computer airflow models with street-level weather stations",
                        ],
                        "correctIndex": 3,
                        "explanation": "E 段先指出历史老城区产权碎片化与拆迁赔偿高昂等限制，末句 Consequently 引出微尺度改造方案：换浅色陶瓦、拆封校园硬质铺装与悬挂夏季遮阳帆，精准对应第 4 项！",
                    },
                    {
                        "qId": "q4",
                        "subKind": "tfng",
                        "statement": "Operating mechanical air-conditioners in glass towers can unintentionally make surrounding streets even hotter.",
                        "answer": "TRUE",
                        "explanation": "A 段第三句明确指出『rooftop chiller units pump waste heat directly into narrow street canyons, raising outdoor ambient temperatures further』，与题干完全吻合，判 TRUE！",
                    },
                    {
                        "qId": "q5",
                        "subKind": "tfng",
                        "statement": "Reflective white roof membranes reflect no more than twenty percent of incoming sunlight.",
                        "answer": "FALSE",
                        "explanation": "B 段第二句写明『High-albedo roof membranes do bounce up to eighty percent of incoming solar radiation back toward the sky』（反射高达 80% 太阳辐射），与题干不超过 20% 正面冲突，判 FALSE！",
                    },
                    {
                        "qId": "q6",
                        "subKind": "tfng",
                        "statement": "Stuttgart invested a larger municipal budget in wind-tunnel testing than Singapore did.",
                        "answer": "NOT GIVEN",
                        "explanation": "C 段首句仅并列提及斯图加特与新加坡的风工程团队率先设计通风廊道，全文从未比较两座城市的风洞测试预算高低，属强加比较陷阱，判 NOT GIVEN！",
                    },
                    {
                        "qId": "q7",
                        "subKind": "tfng",
                        "statement": "Developers planning skyscrapers taller than sixty metres in Rotterdam are required to provide microclimate assessments.",
                        "answer": "TRUE",
                        "explanation": "F 段第二句明确指出『In Melbourne and Rotterdam, developers proposing towers above sixty metres must submit digital microclimate audits』，must submit 对应 are required to provide，判 TRUE！",
                    },
                    {
                        "qId": "q8",
                        "subKind": "gap",
                        "wordLimit": "NO MORE THAN TWO WORDS",
                        "promptTemplate": "In wind-tunnel tests, arranging low upwind blocks in front of taller towers generates [0] that pull cool air down to street level.",
                        "acceptedAnswers": ["pressure differentials"],
                        "explanation": "定位 C 段第二句『staggering building heights — placing low podium blocks upwind of taller towers — creates pressure differentials that draw cool airflow down into pedestrian avenues』，creates 对应 generates，直填原词 pressure differentials！",
                    },
                    {
                        "qId": "q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "In Seville, permeable pale [0] paving blocks allowed rainwater evaporation to cool plaza surfaces by fourteen degrees.",
                        "acceptedAnswers": ["granite"],
                        "explanation": "定位 D 段第三、四句『shaded courtyards paved with permeable pale granite blocks... in Seville recorded afternoon surface temperatures fourteen degrees lower』，空前已有 permeable pale、空后已有 blocks，限一词直填材质原词 granite！",
                    },
                    {
                        "qId": "q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "During peak summer months, heritage architects hang lightweight fabric [0] over narrow shopping streets where demolition is unaffordable.",
                        "acceptedAnswers": ["sails"],
                        "explanation": "定位 E 段末句『suspending lightweight seasonal fabric sails above narrow shopping alleys during July and August』，hang 替换 suspending，fabric 后直填复数名词原词 sails！",
                    },
                    {
                        "qId": "q11",
                        "subKind": "mcq",
                        "prompt": "Why did revised urban planning rules in Paragraph C restrict continuous slab buildings along riverfronts?",
                        "options": [
                            "They blocked natural breeze channels between forested hills and city squares.",
                            "Their pale terracotta tiles reflected excessive glare toward passing river boats.",
                            "Their porous stone foundations eroded rapidly during seasonal river flooding.",
                            "They consumed far more municipal water than greenfield satellite developments.",
                        ],
                        "correctIndex": 0,
                        "explanation": "定位 C 段末句『Where postwar zoning codes once permitted continuous slab blocks along riverfronts, revised planning ordinances now mandate thirty-metre open breezeways linking hillside forests directly to downtown squares』，连续板楼阻断了山林至市中心广场的三十米通风廊道，故选第 1 项！",
                    },
                    {
                        "qId": "q12",
                        "subKind": "mcq",
                        "prompt": "What obstacle prevents historic city centres from carving out wide new ventilation avenues?",
                        "options": [
                            "Local residents strongly oppose planting deciduous shade trees near shops.",
                            "Divided ownership and heritage rules make demolition far too costly.",
                            "Medieval street canyons already remain cooler than surrounding rural farms.",
                            "High-resolution airflow software cannot model buildings below sixty metres.",
                        ],
                        "correctIndex": 1,
                        "explanation": "定位 E 段第二、三句：老城区存在『fragmented private land parcels and protected heritage facades』且拆迁商业楼宇涉及『prohibitive compensation expenditure』，第 2 项完美同义概括！",
                    },
                    {
                        "qId": "q13",
                        "subKind": "mcq",
                        "prompt": "What reservation does Dr. Henrik Lindqvist express about digital microclimate simulations?",
                        "options": [
                            "They delay residential tower construction by more than five years on average.",
                            "They routinely overestimate the cooling power of rooftop air-conditioning units.",
                            "They remain unreliable unless verified against street-level sensor data.",
                            "They work accurately in coastal Rotterdam yet fail across inland European valleys.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 F 段学者观点：『he cautions that computer simulations remain unreliable unless calibrated against long-term weather data from street-level sensor networks』（若不用街道级传感器长期实测数据校准，计算机模拟仍不可靠），锁定第 3 项！",
                    },
                ],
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
                    "question": "对照上句，若题干写『Commuters preferred cycling because bicycles were cheaper than buses』，做共存测试应作何判断？",
                    "options": [
                        "判 FALSE，因为通勤骑行人数上升是开征拥堵费导致的，并非由于比公交便宜",
                        "判 NOT GIVEN，原文未提公交票价与主观偏好，两句话并存完全不冲突",
                        "判 TRUE，日常通勤中骑自行车显然比买票坐公交更省钱，符合基本生活常识",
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
                    "question": "基于上句，题干：『Pedestrian zones brought greater economic benefits to the city than electric buses.』应作何判断？",
                    "options": [
                        "判 TRUE，因为重振市中心商铺所创造的商业价值显然高于单纯给电动公交发放补贴",
                        "判 FALSE，电动公交还需要靠过路费收入来财政输血，说明其自身经济效益远不如步行区",
                        "判 NOT GIVEN，两项措施虽均被提及，但原文从未将两者的经济效益做高低对比",
                    ],
                    "correctIndex": 2,
                    "why": "A（electric buses）和 B（pedestrian zones）两个定位词全都能在原文找到，最容易诱骗新手瞎推！但原文根本没做经济效益对比（greater... than），一剑封喉判 NOT GIVEN。",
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
                    "question": "针对上句，题干写『The May rail fare hike caused downtown office vacancies to rise in autumn』，为什么应判 NOT GIVEN？",
                    "options": [
                        "原文仅用并列连词陈述先后发生的两件事，并未说明票价上涨导致了写字楼空置率上升",
                        "五月份调价与秋季空置之间相隔了好几个月，在时间跨度上足以直接推翻两者的因果关联",
                        "凡是同一城市在同一年内先后出现的两项经济波动，在逻辑上都必然构成直接的因果链条",
                    ],
                    "correctIndex": 0,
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
                {"text": "automated electronic congestion tolls", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "congestion"},
                {"text": "across its inner island bridges in January 2006,", "grammarRole": "modifier"},
                {"text": "many outer-ring motorists", "grammarRole": "subject"},
                {"text": "were initially", "grammarRole": "verb"},
                {"text": "reluctant", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "reluctant"},
                {"text": "to abandon private cars during freezing dark mornings.", "grammarRole": "modifier"},
                {"text": "It was", "grammarRole": "connector"},
                {"text": "the transparent reinvestment of annual toll revenue", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "revenue"},
                {"text": "— ring-fenced by municipal transport planners", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "municipal"},
                {"text": "to subsidise twenty high-frequency express bus routes —", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidise"},
                {"text": "that shifted", "grammarRole": "verb"},
                {"text": "public opinion before the autumn referendum.", "grammarRole": "object"},
                {"text": "Not only did", "grammarRole": "connector"},
                {"text": "daily rail commuter numbers", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "commuter"},
                {"text": "climb steadily", "grammarRole": "verb"},
                {"text": "along radial suburban lines,", "grammarRole": "modifier"},
                {"text": "but newly widened pedestrian plazas", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "also attracted", "grammarRole": "verb"},
                {"text": "record weekend shoppers without depressing waterfront retail leases.", "grammarRole": "object"},
                {"text": "Five years later,", "grammarRole": "modifier"},
                {"text": "independent transport economists concluded that", "grammarRole": "modifier"},
                {"text": "reduced childhood asthma hospitalizations and shorter delivery times", "grammarRole": "subject"},
                {"text": "clearly outweigh", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "outweigh"},
                {"text": "the administrative costs of maintaining overhead licence-plate cameras.", "grammarRole": "object"},
                {"text": "Rarely has", "grammarRole": "connector"},
                {"text": "any European congestion scheme", "grammarRole": "subject"},
                {"text": "retained", "grammarRole": "verb"},
                {"text": "over seventy percent voter approval once commuters witnessed tangible transit upgrades firsthand.", "grammarRole": "object"},
                {"text": "Neighbouring Gothenburg", "grammarRole": "subject"},
                {"text": "subsequently adopted", "grammarRole": "verb"},
                {"text": "a comparable ring-toll framework tailored to port freight corridors and harbour ferries.", "grammarRole": "object"},
                {"text": "Comparative air-quality gauges", "grammarRole": "subject"},
                {"text": "confirmed", "grammarRole": "verb"},
                {"text": "that nitrogen-dioxide concentrations along inner ring boulevards dropped by eighteen percent within twenty-four months of toll activation.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "2006 年 1 月斯德哥尔摩在其内城岛屿桥梁上推出自动电子拥堵收费时，许多外环驾车者起初不情愿在寒冷漆黑的清晨放弃私家车。"
                "正是年度过路费财政收入的透明再投资——由市政交通规划部门专款专用，补贴二十条高频快速公交线路——在秋季公投前扭转了公众舆论。"
                "不仅辐射状郊区线路的每日铁路通勤人数稳步攀升，新拓宽的步行广场也吸引了创纪录的周末购物客流，且并未压低滨水商铺租金。"
                "五年后，独立交通经济学家总结认为，儿童哮喘住院率的下降与货运配送时间的缩短，明显大于维护高架车牌识别摄像头的行政成本。"
                "在欧洲拥堵治理史上，很少有方案能在通勤者亲眼见证切实的公交升级后保持超过七成的选民支持率；邻近的哥德堡随后也采纳了针对港口货运走廊与海港渡轮量身定制的类似环城收费框架，对比空气监测仪证实内环林荫道的二氧化氮浓度在收费启用二十四个月内下降了 18%。"
            ),
            "comprehensionCheck": {
                "question": "仔细核对短文证据，下列哪一道题属于典型的『NOT GIVEN（强加未提及的比较）』？",
                "options": [
                    "Suburban motorists were hesitant at first to stop driving their own vehicles.",
                    "Express buses carried more daily commuters than suburban rail lines did.",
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
                "title": "阅读高频比较天平与市政经济同义四连配",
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
                    "Following the seven-month congestion trial, city auditors published a breakdown of downtown mobility upgrades across the island district. "
                    "Municipal transport planners used annual toll revenue to subsidise twenty express bus routes linking outer housing estates to central hospitals. "
                    "During the same budget cycle, separate urban-renewal grants funded widened pedestrian plazas that attracted record weekend shoppers. "
                    "Peak-hour bridge delays dropped by nearly a third compared with pre-trial baselines."
                ),
                "evidencePhrase": "subsidise twenty express bus routes",
                "statement": "More municipal money was spent on widening pedestrian plazas than on subsidising express bus routes.",
                "answer": "NOT GIVEN",
                "step1Hint": "先分别定位第二句与第三句中快速公交补贴和步行广场拓宽的两项工程，再核查全文是否对比过两者的资金投入高低。",
                "explanation": (
                    "头号未提及陷阱『强加比较级（More... than）』！原文第二句提及『Municipal transport planners used annual toll revenue to subsidise twenty express bus routes』，"
                    "第三句提及由另一笔城市更新拨款资助拓宽步行广场，但全文从未比较两项工程哪一边花钱更多，零脑补必选 NOT GIVEN！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "When northern industrial towns replaced horse-drawn omnibuses with overhead electric trams in the 1890s, main avenues grew noticeably cleaner. "
                    "Early electric trams dramatically reduced urban coal soot levels, though daily ticket fares remained unaffordable for low-wage factory labourers. "
                    "Most dockworkers and textile weavers continued living in crowded tenement blocks within fifteen minutes' walk of mill gates. "
                    "Suburban tramway extensions therefore catered primarily to clerical staff and shop proprietors."
                ),
                "evidencePhrase": "daily ticket fares remained unaffordable for low-wage factory labourers",
                "statement": "Low-wage factory labourers preferred walking to work because they disliked crowded electric trams.",
                "answer": "NOT GIVEN",
                "step1Hint": "先定位第二句让步连词之后的半句，核查原文除说明日常票价超出低薪工人负担能力外，是否提及工人的主观偏好或嫌弃车厢拥挤。",
                "explanation": (
                    "典型『无中生有主观态度与因果』陷阱！原文第二句仅客观陈述『daily ticket fares remained unaffordable for low-wage factory labourers』（票价负担不起），"
                    "从未提及工人内心更喜欢步行（preferred walking）或讨厌电车拥挤（disliked crowded electric trams），果断选 NOT GIVEN！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Critics of automated road pricing initially predicted that software maintenance and billing disputes would consume most of the collected fees. "
                    "Five-year treasury ledgers from the Scandinavian scheme told a very different financial story once start-up hardware loans were repaid. "
                    "Independent audits confirmed that cleaner air and faster bus journeys clearly outweigh the administrative expenses of operating the toll cameras. "
                    "Several mid-sized port cities subsequently adopted similar gantry technology along harbour tunnels."
                ),
                "evidencePhrase": "clearly outweigh the administrative expenses of operating the toll cameras",
                "statement": "The administrative costs of running the toll cameras were greater than the transport and environmental gains.",
                "answer": "FALSE",
                "step1Hint": "先定位第三句独立审计机构的结论从句，找出原文已明确摆出的利弊衡量谓语，再核对题干比较方向是否相反。",
                "explanation": (
                    "天平反向打脸必选 FALSE！原文第三句明确比较了利弊高低：『cleaner air and faster bus journeys clearly outweigh the administrative expenses of operating the toll cameras』（环境与公交收益明显大于行政开支），"
                    "题干却声称行政成本大于收益，正面冲突判 FALSE！"
                ),
            },
            {
                "kind": "multi_question_passage",
                "title": "六题连测 TFNG 四大未提及陷阱靶场：哥本哈根自行车高速路（Copenhagen Cycle Superhighways）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Since 2012, twenty-eight municipalities across Greater Copenhagen have collaborated to build regional cycle superhighways radiating up to "
                            "thirty kilometres from the harbour core. Rather than laying isolated leisure trails through forests, engineers upgraded direct commuter arteries "
                            "alongside main railway corridors. Intersections feature angled footrests for waiting cyclists, recessed LED path lighting, and coordinated green-wave "
                            "traffic signals timed for an average pedalling speed of twenty kilometres per hour."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Annual sensor counts along the pioneering Albertslund route recorded a fifty-two percent rise in weekday bicycle trips within three years of opening. "
                            "Notably, the average one-way journey length reached eleven kilometres, disproving older transport models that assumed commuters would cycle only short "
                            "neighbourhood hops. Occupational health surveys of regular superhighway riders documented measurably fewer annual sick-leave days, while suburban rail "
                            "stations installed complimentary high-pressure air pumps beside covered bike racks."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Socio-economic evaluations conducted in 2019 estimated that healthcare savings and reduced road congestion clearly outweighed initial asphalt and signal "
                            "expenditure by nearly three to one. In the same year, downtown bakery and café revenues grew by eight percent across the historic canal quarter. "
                            "Encouraged by metropolitan ridership figures, Greater Copenhagen planners approved twelve additional commuter corridors across northern Zealand "
                            "for construction over the coming decade."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "Municipal engineers spent more money installing recessed LED path lighting than building angled footrests at intersections.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": "【NG 陷阱一：强加比较】A 段末句仅并列列出『angled footrests for waiting cyclists, recessed LED path lighting』，全文从未比较两项设施的造价高低，必选 NOT GIVEN！",
                    },
                    {
                        "qId": "q2",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "Regular commuters using the cycle superhighways took fewer days off work due to illness.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": "【TRUE 同义复述】B 段末句明确指出『Occupational health surveys of regular superhighway riders documented measurably fewer annual sick-leave days』，sick-leave days 等价于 days off work due to illness，判 TRUE！",
                    },
                    {
                        "qId": "q3",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "Every suburban rail station along the Albertslund corridor staffs a free bicycle repair mechanic on weekday mornings.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": "【NG 陷阱二：未提及频次与绝对量词】B 段末句仅提及火车站安装了免费高压打气筒『complimentary high-pressure air pumps』，至于是否每个车站都在工作日早晨配备免费修车技工，全文只字未提，判 NOT GIVEN！",
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "The upfront cost of paving and signalling the cycle superhighways exceeded the resulting medical and traffic benefits.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 1,
                        "explanation": "【FALSE 正面冲突】C 段首句写明『healthcare savings and reduced road congestion clearly outweighed initial asphalt and signal expenditure by nearly three to one』（收益以近 3:1 远超初期建设支出），题干颠倒大小关系，判 FALSE！",
                    },
                    {
                        "qId": "q5",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "The expansion of cycle superhighways directly caused the eight percent rise in downtown café revenues in 2019.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": "【NG 陷阱三：时间共存硬凑因果】C 段第二句仅用『In the same year, downtown bakery and café revenues grew by eight percent』陈述同年发生的客观数据，从未断言该增长由自行车高速路直接导致，判 NOT GIVEN！",
                    },
                    {
                        "qId": "q6",
                        "qType": "tfng",
                        "qTypeLabel": "TFNG 判断",
                        "prompt": "Provincial cities across mainland Jutland have adopted the same twenty-kilometre-per-hour green-wave signal standard.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": "【NG 陷阱四：范围无端扩张】C 段末句仅说明大哥本哈根规划者在北西兰岛（northern Zealand）批准了另外十二条通勤走廊，全文从未提及日德兰半岛（mainland Jutland）各省城市是否采用同一绿波信号标准，判 NOT GIVEN！",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "市政规划者利用年度过路费收入来补贴快速公交，且环境收益明显大于运营成本。",
                "grammarHint": "used A to subsidise B 目的结构 + and 并列从句 benefits clearly outweigh costs。",
                "chunks": [
                    "municipal planners",
                    "used annual toll revenue",
                    "to subsidise express buses,",
                    "and environmental benefits",
                    "clearly outweigh operating costs",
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
                        "Evidence challenging traditional views on employee independence",
                        "The enduring historical advantages of strict corporate hierarchy",
                        "How one software company trained and promoted its junior engineers",
                    ],
                    "correctIndex": 0,
                    "why": "B 项抄了转折前被批驳的旧靶子，C 项抄了后文支撑论点的局部例子；唯有 A 项精准概括了『however 之后实证数据推翻传统层级观、肯定员工自主（autonomy=independence）』！",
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
                        "Technical challenges encountered in designing wrist heart-rate monitors",
                        "Why major teaching hospitals struggle to recruit young nursing graduates",
                        "A link between stable scheduling and reduced employee exhaustion",
                    ],
                    "correctIndex": 2,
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
                        "立刻去标题列表里优先寻找直接包含 French bakeries 或 bread production 原词的选项",
                        "识别出 To illustrate 是举例信号，直接回看它前一句『this effect』指代的主题句来选 Heading",
                        "看到 Lyon 与 400 bakeries 篇幅最长，就把这段具体烘焙调查的数据细节直接选作全段中心标题",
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
                {"text": "in organisational sociology", "grammarRole": "modifier"},
                {"text": "held", "grammarRole": "verb"},
                {"text": "that conventional desk-bound supervision and rigid corporate hierarchy were indispensable for sustained output.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "conventional"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "multi-year empirical findings", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "empirical"},
                {"text": "gathered across forty European technology firms", "grammarRole": "modifier"},
                {"text": "now directly contradict", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contradict"},
                {"text": "this command-and-control hierarchy model.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "hierarchy"},
                {"text": "It is", "grammarRole": "connector"},
                {"text": "when skilled specialists gain genuine scheduling autonomy", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "autonomy"},
                {"text": "— choosing quiet morning blocks for deep coding without constant status meetings —", "grammarRole": "modifier"},
                {"text": "that", "grammarRole": "connector"},
                {"text": "collaborative project teams", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "collaborative"},
                {"text": "consistently deliver", "grammarRole": "verb"},
                {"text": "fewer software defects and lower voluntary turnover.", "grammarRole": "object"},
                {"text": "For example,", "grammarRole": "connector"},
                {"text": "a three-year independent audit of twelve Helsinki engineering firms", "grammarRole": "subject"},
                {"text": "recorded", "grammarRole": "verb"},
                {"text": "twenty-four percent fewer patent delays after flexible core hours replaced fixed nine-to-five attendance.", "grammarRole": "object"},
                {"text": "Seldom did", "grammarRole": "connector"},
                {"text": "participating departments", "grammarRole": "subject"},
                {"text": "report", "grammarRole": "verb"},
                {"text": "any decline in client response speed once shared digital task boards were established.", "grammarRole": "object"},
                {"text": "On the contrary,", "grammarRole": "connector"},
                {"text": "quarterly staff surveys", "grammarRole": "subject"},
                {"text": "revealed", "grammarRole": "verb"},
                {"text": "that junior designers contributed far more bold architectural proposals when evaluated on weekly deliverables rather than desk hours.", "grammarRole": "object"},
                {"text": "Senior executives", "grammarRole": "subject"},
                {"text": "consequently redirected", "grammarRole": "verb"},
                {"text": "unused floor-lease budgets toward acoustic brainstorming studios and cross-team mentorship retreats.", "grammarRole": "object"},
                {"text": "Follow-up retention audits", "grammarRole": "subject"},
                {"text": "demonstrated", "grammarRole": "verb"},
                {"text": "that mid-career female engineers remained twice as likely to accept leadership promotions under flexible hybrid charters.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "几十年来，组织社会学界盛行的假设一直认为，传统的坐班监督与森严的企业等级制度对持续产出不可或缺。然而，"
                "在四十家欧洲科技企业收集的多年实证研究结果，如今直接反驳了这种命令控制式的层级模式。正是当熟练专业人员获得真正的排班自主权"
                "——选择安静的上午时段专注编写代码而免受频繁进度会议打扰——协作项目团队才能持续交付更少的软件缺陷并保持更低的自愿离职率。"
                "例如，对赫尔辛基十二家工程公司为期三年的独立审计记录到，在弹性核心工时取代固定朝九晚五考勤后，专利延误减少了 24%。"
                "一旦建立起共享数字任务看板，参与部门也几乎从未报告过客户响应速度出现任何下滑。恰恰相反，季度员工调查显示，"
                "当以每周交付成果而非坐班时长进行考核时，初级设计师提出了多得多的创新架构方案；高管层也因此将省下的楼层租赁预算转投于隔音头脑风暴工作室与跨团队导师研习营，后续留任审计还表明处于职业中期的女性工程师在弹性混合办公章程下接受管理晋升的比例提高了整整一倍。"
            ),
            "comprehensionCheck": {
                "question": "如果给上面这一整段配一个 List of Headings（段落标题），哪一项最精准？",
                "options": [
                    "Why engineering firms in Helsinki suffered from repeated patent delays",
                    "The enduring necessity of conventional supervision in modern corporate offices",
                    "Research evidence overturning traditional beliefs about strict workplace control",
                ],
                "correctIndex": 2,
                "explanation": (
                    "第一句是『prevailing assumption / conventional...（旧观念靶子）』，第二、三句『However, empirical findings contradict... autonomy...』"
                    "才是统领全段的核心主旨，末句『For example, Helsinki...』只是支撑论据。C 项精准命中转折后的灵魂主旨！"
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
                "title": "阅读高频Heading 抽象概括词四连配",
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
                            "Surprising data refuting the expected social benefits of wall-free offices",
                            "The major financial savings of removing interior office walls in the 1970s",
                            "Why modern corporate employees prefer headphones over instant messaging apps",
                        ],
                        "correctIndex": 0,
                        "explanation": "A 段是标准的『欲扬先抑』结构！首句 1970s 假设拆墙能促进交流是旧靶子，第二句 `Yet empirical tracking... overturned this prevailing belief`（面对面交流反而暴跌 70%）才是核心主旨，故选首项！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "List of Headings — Paragraph B 主旨配对",
                        "prompt": "Choose the most suitable heading for Paragraph B:",
                        "options": [
                            "How an Amsterdam publishing house became the largest book firm in Europe",
                            "Unexpected acoustic flaws discovered inside soundproof collaborative pods",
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
                "kind": "matching_headings",
                "title": "List of Headings 三段主旨配对实战（城市夜间人工照明与生物节律）",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Municipal lighting engineers in the early twentieth century assumed that brighter streetlamps universally improved urban safety and civic prosperity. "
                            "However, satellite radiance surveys and ecological field audits now contradict this prevailing view. Excessive blue-rich LED glare spills far beyond "
                            "roadways into wetland reserves, disrupting nocturnal pollination networks without measurably reducing late-night traffic collisions."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Artificial skyglow interferes directly with seasonal navigation cues used by migratory songbirds crossing metropolitan coastlines. "
                            "Drawn off course by illuminated glass skyscrapers during misty autumn nights, tens of thousands of exhausted warblers circle bright beacons until dawn. "
                            "For instance, volunteer patrols in Chicago documented a sixty percent drop in bird collisions whenever waterfront towers dimmed decorative facade lights."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "To evaluate smarter municipal lighting, optical physicists retrofitted twelve residential districts in Leiden with motion-adaptive amber streetlamps "
                            "shielded to point strictly downward. Sensors dimmed unoccupied cycle lanes to twenty percent output after midnight while restoring full visibility "
                            "the instant a pedestrian approached. Consequently, the two-year trial demonstrated that shielded adaptive fixtures cut electricity consumption in half "
                            "while restoring dark nocturnal habitats."
                        ),
                    },
                ],
                "items": ["Paragraph A", "Paragraph B", "Paragraph C"],
                "options": [
                    "Field trial evidence supporting downward-shielded adaptive streetlamps",
                    "Why twentieth-century engineers preferred gas lamps over modern LEDs",
                    "Evidence overturning traditional assumptions about bright urban lighting",
                    "How Chicago volunteers trained migratory warblers to avoid glass towers",
                    "The disorienting impact of illuminated skylines on migrating night birds",
                ],
                "answer": [2, 4, 0],
                "explanation": (
                    "Paragraph A 为『欲扬先抑』结构，首句旧观念靶子后由 However 引出照明溢光破坏生态且未减少车祸，配第 3 项（索引 2）；"
                    "Paragraph B 首句开门见山点明人工天光干扰迁徙鸣禽导航（末句芝加哥只是 For instance 局部例子，排除芝加哥细节毒饵），配第 5 项（索引 4）；"
                    "Paragraph C 为『实验铺垫 + 段尾 Consequently 收束结论』，证实遮光自适应路灯节电一半并恢复暗夜栖息地，配第 1 项（索引 0）！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Critics of hybrid work once predicted that allowing research engineers to vary daily start times would slow cross-departmental handovers. "
                    "Large-scale empirical findings across Nordic industrial clusters now directly contradict this top-down hierarchy model. "
                    "For example, a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays after flexible hours began. "
                    "Project managers attributed the gain to uninterrupted morning design blocks and clearer written specifications."
                ),
                "evidencePhrase": "a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays",
                "statement": "Patent delays at the audited Helsinki engineering firms dropped by nearly a quarter after flexible working hours were introduced.",
                "answer": "TRUE",
                "step1Hint": "先利用第三句的大写北欧城市专名锁定三年审计数据句，再比对原文统计降幅百分比与题干分数表述是否等价。",
                "explanation": (
                    "精准数字同义换算！原文第三句指出『a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays after flexible hours began』："
                    "twenty-four percent fewer（减少 24%）与题干 dropped by nearly a quarter（下降近四分之一，即近 25%）完全等价吻合，判 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "传统管理理论推崇森严的等级制度，然而实证研究反驳了这一盛行假设。",
                "grammarHint": "前半句主谓宾 prized rigid hierarchy + 分号或逗号衔接 however 转折主句。",
                "chunks": [
                    "conventional management theory",
                    "prized rigid hierarchy;",
                    "however, empirical studies",
                    "directly contradict",
                    "this prevailing assumption",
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
                        "在全文各段逐行死盯 financial 与 burden 这两个抽象英文单词的原词拼写",
                        "只快速浏览每个自然段开头的首句主旨，把段落中部出现的所有数字与技术细节全部略过",
                        "扫读货币符号、百万级金额数字以及 budget 或 expenditure 等具体开销表达",
                    ],
                    "correctIndex": 2,
                    "why": "段落细节配对考的是『局部一句话细节』（绝不是段落主旨，只看首句必漏！），必须把抽象词 financial burden 逆向脑暴还原成货币符号（£/$）、百万金额与 capital expenditure 等成本词去抓！",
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
                        "a direct comparison of industrial electricity tariffs across two European nations",
                        "official predictions regarding long-term household geothermal heating demand",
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
                        "这只是试卷印制的常规客套说明，实际做题时每个段落依然严格各选一次最为稳妥",
                        "高度警惕，通常会有信息密集的长段落被复选两次，同时某个过渡短段可能一次都不选",
                        "说明各题答案全部集中于同一段落，遇到拿不准的配对题干直接统一填写首段字母即可",
                    ],
                    "correctIndex": 1,
                    "why": "雅思阅读统计规律：只要印了 NB，绝大多数情况下必有一个字母出现两次（同时有 1~2 个段落一次都不选），千万别因为『B 段已经选过了』就不敢再选 B！",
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
                {"text": "Commercial geothermal electricity", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "geothermal"},
                {"text": "first began to originate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "originate"},
                {"text": "in Tuscany in July 1904,", "grammarRole": "modifier"},
                {"text": "when Prince Piero Ginori Conti", "grammarRole": "subject"},
                {"text": "coupled", "grammarRole": "verb"},
                {"text": "a reciprocating steam prototype", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "prototype"},
                {"text": "to a dynamo that illuminated five incandescent bulbs.", "grammarRole": "modifier"},
                {"text": "Today,", "grammarRole": "modifier"},
                {"text": "unlike intermittent solar arrays — which fall idle after sunset —", "grammarRole": "modifier"},
                {"text": "superheated subterranean vapour", "grammarRole": "subject"},
                {"text": "spins", "grammarRole": "verb"},
                {"text": "multi-megawatt industrial turbines", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "turbine"},
                {"text": "continuously through winter blizzards and calm summer nights alike.", "grammarRole": "modifier"},
                {"text": "Nevertheless,", "grammarRole": "connector"},
                {"text": "it is", "grammarRole": "connector"},
                {"text": "the aggressive chemical composition of deep volcanic brine", "grammarRole": "subject"},
                {"text": "that creates a severe operational limitation,", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "limitation"},
                {"text": "triggering rapid steel casing corrosion", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "corrosion"},
                {"text": "unless costly titanium liners are installed.", "grammarRole": "modifier"},
                {"text": "Not only do", "grammarRole": "connector"},
                {"text": "five-kilometre exploratory boreholes", "grammarRole": "subject"},
                {"text": "demand", "grammarRole": "verb"},
                {"text": "upfront drilling expenditure exceeding forty million pounds,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "expenditure"},
                {"text": "but dry rock fractures also remain", "grammarRole": "verb"},
                {"text": "a stubborn financial obstacle", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obstacle"},
                {"text": "deterring risk-averse private utility investors.", "grammarRole": "modifier"},
                {"text": "To alleviate that geological uncertainty,", "grammarRole": "modifier"},
                {"text": "several national energy ministries", "grammarRole": "subject"},
                {"text": "now underwrite", "grammarRole": "verb"},
                {"text": "public geological insurance pools that reimburse half of drilling costs whenever a test well fails to strike permeable steam zones.", "grammarRole": "object"},
                {"text": "Meanwhile,", "grammarRole": "connector"},
                {"text": "closed-loop binary heat exchangers", "grammarRole": "subject"},
                {"text": "allow moderately warm granite basins outside volcanic belts to supply district heating for decades.", "grammarRole": "verb"},
            ],
            "fullZhTranslation": (
                "商业地热发电最早于 1904 年 7 月起源于托斯卡纳，当时皮耶罗·吉诺里·孔蒂亲王将一台往复式蒸汽原型机连接到发电机上，点亮了五盏白炽灯泡。"
                "如今，与日落后便闲置停工的间歇性太阳能阵列不同，过热的地下蒸汽无论在冬季暴风雪还是无风夏夜，都能昼夜不停地驱动数兆瓦级工业涡轮机旋转。"
                "然而，正是深层火山卤水极具侵蚀性的化学成分构成了严峻的运行局限——除非加装昂贵的钛合金内衬，否则会引发钢制套管快速腐蚀。"
                "五公里深的勘探钻孔不仅需要超过四千万英镑的前期钻探经费开支，干热岩裂隙风险也依然是令厌恶风险的私人电力投资者望而却步的顽固财务障碍。"
                "为缓解这种地质不确定性，多个国家能源部如今设立了公共地质保险资金池，一旦测试井未能钻遇透水蒸汽层便赔付一半钻探费用；与此同时，闭环双工质换热器也让火山带以外的中温花岗岩盆地能够持续数十年提供区域供暖。"
            ),
            "comprehensionCheck": {
                "question": "如果把上文拆成不同句子，哪一处细节直接对应抽象题干『an account of the earliest experimental demonstration』？",
                "options": [
                    "1904 年孔蒂亲王在托斯卡纳用微型蒸汽原型机点亮了五盏电灯",
                    "地下富含的酸性矿物质引发钢材管道出现快速锈蚀与严峻的技术局限",
                    "高昂的深井钻探经费开支至今仍然是阻碍私人投资者入场的主要难关",
                ],
                "correctIndex": 0,
                "explanation": (
                    "抽象词 `earliest experimental demonstration` 逆向具象化就是『最早年份 1904 + 试验样机 prototype + 点亮五盏灯泡的现场演示』；后两项分别对应 technical limitation 与 financial obstacle！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频抽象概括题干 ⇄ 原文具象画面四连配",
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
                            "Only in Paragraph A",
                            "Only in Paragraph B",
                            "In neither A nor B",
                        ],
                        "correctIndex": 0,
                        "explanation": "题干 `weather-dependent energy source` 对应 A 段第二句 `Unlike offshore wind farms whose output fluctuates wildly during calm summer weeks`（无风周波动的海上风电；B 段对比的是维修成本而非天气波动），选 Paragraph A！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Which paragraph contains...（NB 同段复选实战）",
                        "prompt": "NB You may use any letter more than once: Which paragraph mentions a physical hazard that damages underwater machinery AND the daily financial cost of repair ships?",
                        "options": [
                            "Both details in Paragraph A",
                            "Both details in Paragraph B",
                            "Split across Paragraphs A and B",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段信息密度极高：第二句 `Saltwater barnacles and abrasive sand trigger rapid blade corrosion` 命中水下机械物理损坏，第三句 `£85,000 per day` 命中日均维修船开支，双重铁证均集中在 Paragraph B！",
                    },
                    {
                        "qId": "q3",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN",
                        "prompt": "Submerged tidal turbines off northern Scotland generate electricity at a lower cost per kilowatt-hour than offshore wind farms.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 2,
                        "explanation": "A 段仅对比潮汐能与海上风电的出力可预测性（predictability），B 段仅对比潮汐阵列与陆上光伏园区的维修开支，全文从未对比潮汐能与海上风电的每度电发电成本，属强加比较，选 NOT GIVEN！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Energy planners integrating wind and solar parks into national grids must maintain expensive gas reserve plants for windless winter evenings. "
                    "Tidal stream generators anchored in narrow rocky channels behave very differently because gravitational pulls follow strict astronomical cycles. "
                    "Lunar tidal currents surge through narrow straits on a mathematically predictable timetable, allowing grid operators to forecast electricity supply decades in advance. "
                    "Such certainty helps coastal utilities schedule routine transformer maintenance without risking sudden voltage drops."
                ),
                "evidencePhrase": "allowing grid operators to forecast electricity supply decades in advance",
                "statement": "Grid operators can accurately predict tidal power generation many years ahead of time.",
                "answer": "TRUE",
                "step1Hint": "先定位第三句关于月球潮汐流遵循可计算时刻表的主句，再核对句末分词状语中电网调度员可提前预估供电量的时间跨度。",
                "explanation": (
                    "完美同义复述！原文第三句指出『Lunar tidal currents surge through narrow straits on a mathematically predictable timetable, allowing grid operators to forecast electricity supply decades in advance』："
                    "forecast 对应 predict，decades in advance 对应 many years ahead of time，事实完全一致，选 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "庞大的钻探经费开支与严重的管道腐蚀仍然是阻碍地热普及的主要障碍。",
                "grammarHint": "并列名词短语作复数主语 + 系动词 remain + 表语 major obstacles deterring...",
                "chunks": [
                    "massive drilling expenditure",
                    "and severe pipe corrosion",
                    "remain major obstacles",
                    "deterring widespread adoption",
                    "of geothermal turbines",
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
                        "B 段交代该教授早年求学经历、毕业院校与实验室头衔的背景句",
                        "两处原文都不必细看，直接根据该学者的姓氏拼写推测其学术国籍",
                        "F 段带有转折信号且表达学者核心主张、质疑或警告的观点句",
                    ],
                    "correctIndex": 2,
                    "why": "头衔和实验步骤只是背景铺垫，Matching Features 专考学者的核心主张、质疑或警告，考官永远只把引号内外的核心论断改写成题干选项！",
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
                        "Marine sea-salt spraying offers a permanent substitute for reducing carbon emissions.",
                        "Artificial cloud spraying cannot serve as a lasting alternative to cutting emissions.",
                        "Industrial carbon emissions have already stopped rising across major coastal cities.",
                    ],
                    "correctIndex": 1,
                    "why": "头号大坑预警！不认识 `dismissed（驳回/否定）` 的同学看到后面原词重现就会误选 A（那是她驳斥的错误靶子！）；认准黑榜否定动词 dismissed，就知道她认为『喷海盐绝不能永久替代减排』，秒选 B！",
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
                        "The viewpoint of Dr. Patel",
                        "The early model designers",
                        "Neither party in the text",
                    ],
                    "correctIndex": 0,
                    "why": "`cautions against doing X without Y`（警告在没有国际条约的情况下切勿部署）正话反说等价于 `Y is essential before X is put into practice`（实施前必须先有国际法律协议），精准配对 Dr. Patel（早期模型设计者未提国际条约）！",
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
                {"text": "Facing record coral bleaching across tropical atolls,", "grammarRole": "modifier"},
                {"text": "marine physicist Leo Vance", "grammarRole": "subject"},
                {"text": "continues to advocate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "advocate"},
                {"text": "autonomous rotor vessels that spray microscopic seawater droplets", "grammarRole": "object"},
                {"text": "to brighten low stratus clouds.", "grammarRole": "modifier"},
                {"text": "Not only do", "grammarRole": "connector"},
                {"text": "several Great Barrier Reef biologists", "grammarRole": "subject"},
                {"text": "openly endorse", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "endorse"},
                {"text": "his localised summer cooling trials,", "grammarRole": "object"},
                {"text": "but they also contend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contend"},
                {"text": "that temporary cloud shading buys vital decades while nations decarbonise heavy industry.", "grammarRole": "object"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "atmospheric modeller Kenji Sato", "grammarRole": "subject"},
                {"text": "remains deeply sceptical", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "sceptical"},
                {"text": "about altering marine reflectivity — even over limited lagoon zones —", "grammarRole": "modifier"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "his coupled ocean-atmosphere simulations dispute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dispute"},
                {"text": "whether regional misting stays meteorologically harmless across neighbouring basins.", "grammarRole": "object"},
                {"text": "It is", "grammarRole": "connector"},
                {"text": "this potential shift in transboundary monsoon rainfall", "grammarRole": "subject"},
                {"text": "that UN legal advisers refuse to dismiss", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dismiss"},
                {"text": "as mere theoretical speculation;", "grammarRole": "modifier"},
                {"text": "consequently, they caution", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "caution"},
                {"text": "against scaling up field deployments before binding global consensus", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "consensus"},
                {"text": "on geoengineering governance emerges.", "grammarRole": "modifier"},
                {"text": "Independent ethics panels", "grammarRole": "subject"},
                {"text": "likewise insist", "grammarRole": "verb"},
                {"text": "that coastal fishing communities bordering test zones must hold veto power over seasonal spraying permits.", "grammarRole": "object"},
                {"text": "Until transparent satellite monitoring verifies regional cloud behaviour,", "grammarRole": "modifier"},
                {"text": "funding agencies", "grammarRole": "subject"},
                {"text": "restrict", "grammarRole": "verb"},
                {"text": "outdoor experiments to reversible twenty-four-hour nozzle tests.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "面对热带环礁创纪录的珊瑚白化现象，海洋物理学家利奥·万斯继续倡导使用无人转子船喷洒微米级海水雾滴，以增亮低空层云。"
                "多位大堡礁生物学家不仅公开支持他的局部夏季降温试验，还坚决主张在各国推动重工业脱碳期间，临时云层遮阴能争取宝贵的几十年缓冲期。"
                "然而，大气建模专家佐藤健二对改变海洋反照率——哪怕仅限于有限的潟湖区域——仍深表怀疑，他的海气耦合模拟结果对区域喷雾在邻近流域是否保持气象无害提出了异议。"
                "正是这种跨国季风降雨发生偏移的潜在风险，令联合国法律顾问拒绝将其当作纯理论臆测而不予理会；因此他们警告，在地球工程治理达成具有约束力的全球共识之前，切勿盲目扩大实地部署规模。"
                "独立伦理委员会同样坚持认为，紧邻试验区的沿海渔业社区必须对季节性喷雾许可拥有否决权；在透明的卫星监测核实区域云层反应之前，资助机构将户外实验严格限制在可逆的二十四小时喷嘴测试之内。"
            ),
            "comprehensionCheck": {
                "question": "按照人名观点配对规则，陈述『Temporary reef cooling can win precious time for marine ecosystems』应配给谁？",
                "options": [
                    "Several reef biologists",
                    "Climatologist Kenji Sato",
                    "The UN climate advisers",
                ],
                "correctIndex": 0,
                "explanation": (
                    "锁死态度动词 `contend that shading reefs buys vital decades`（主张为珊瑚遮阴能赢得宝贵数十年）= `win precious time`，精准匹配 Several reef biologists！Kenji Sato 持怀疑态度，UN advisers 则警告全球共识达成前切勿扩建。"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频学者态度极性动词四连配",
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
                            "Prof. Priya Nair",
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
                            "Prof. Priya Nair",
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
                    "Debates over Late Pleistocene megafauna extinctions in Australia once split sharply between single-cause climate camps and blitzkrieg hunting models. "
                    "Pollen cores recovered from inland lake beds by Melbourne botanist Professor Priya Nair shifted attention toward interacting ecological pressures. "
                    "While she acknowledges small-scale human hunting around shrinking waterholes, Nair argues that relentless continental aridification starved herbivore herds first. "
                    "Subsequent isotope analyses of wombat tooth enamel have largely supported her multi-factor timeline."
                ),
                "evidencePhrase": "she acknowledges small-scale human hunting around shrinking waterholes",
                "statement": "Professor Nair completely denies that early humans hunted any megafauna near waterholes.",
                "answer": "FALSE",
                "step1Hint": "先利用第二句的学者姓名铁锚锁定位置，再在第三句句首让步从句中核对该学者对水坑周边早期人类捕猎活动的态度动词。",
                "explanation": (
                    "精准识破极端态度篡改！原文第三句明确写道『While she acknowledges small-scale human hunting around shrinking waterholes』（她承认水坑周边存在小规模人类捕猎），"
                    "题干声称她 completely denies（彻底否认任何捕猎），正面矛盾，选 FALSE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管数位生物学家支持局部降温试验，气候学家仍对其长期风险深表怀疑。",
                "grammarHint": "While 让步状语从句 + 主句系表结构 remain deeply sceptical about...",
                "chunks": [
                    "while several biologists",
                    "endorse local cooling trials,",
                    "climatologists remain",
                    "deeply sceptical about",
                    "their long-term risks",
                ],
                "distractorChunks": [
                    "dismissed consensus",
                    "advocating without caution",
                ],
                "fullSentence": "While several biologists endorse local cooling trials, climatologists remain deeply sceptical about their long-term risks.",
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "深海热液喷口生态系统与化能合成之争 (Deep-Sea Hydrothermal Vent Ecosystems and Chemosynthesis)",
                "timeLimitSeconds": 1200,
                "attributionNote": "原创练习材料",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "Until the late 1970s, marine textbooks treated the abyssal ocean floor below two thousand metres as a sparsely populated desert dependent entirely "
                            "on organic detritus—dead plankton and whale carcasses—drifting slowly downward from sunlit surface waters. Because water temperatures at abyssal depths "
                            "hover barely two degrees above freezing and sunlight vanishes completely below the photic zone, biologists assumed high-density animal communities "
                            "were energetically impossible. That prevailing paradigm collapsed in February 1977 when geologists aboard the research submersible Alvin explored "
                            "volcanic fissures along the Galápagos Rift. Surrounding chimneys belching mineral-laden water superheated above three hundred and fifty degrees Celsius, "
                            "sensors revealed dense colonies of crimson-plumed tube worms, blind white crabs, and giant clams thriving in pitch darkness under crushing hydrostatic pressure."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Biochemical analysis soon uncovered the mechanism sustaining these oases without a single photon of sunlight. Microbiologist Dr. Colleen Cavanaugh "
                            "demonstrated that adult Riftia tube worms lack mouths, stomachs, and digestive tracts altogether. Instead, an enlarged internal organ termed the "
                            "trophosome houses billions of symbiotic bacteria per gram of tissue, accounting for nearly half of the worm's total body mass. Bright red haemoglobin "
                            "plumes extending from the worm's chitinous tube capture both dissolved oxygen and volatile hydrogen sulfide from shimmering vent water without suffering "
                            "chemical poisoning. As volcanic fluid mixes with cold oxygenated seawater, these internal microbes oxidise hydrogen sulfide to synthesise sugars, "
                            "supplying their invertebrate hosts with steady metabolic nutrition through chemosynthesis rather than photosynthesis."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "The discovery ignited a fierce debate over where cellular life first originated on early Earth. Geochemist Dr. Michael Russell contends that alkaline "
                            "hydrothermal vents—cooler, porous mineral towers rich in iron-sulfur membranes—acted as natural electrochemical incubators four billion years ago, "
                            "concentrating organic precursors before genetic molecules evolved. Natural proton gradients across microscopic mineral chamber walls, Russell notes, "
                            "closely mirror the bioenergetic pumps still used by living bacterial cells today. Conversely, prebiotic chemist Professor Jeffrey Bada disputes the "
                            "deep-vent origin hypothesis, arguing that intense thermal gradients near volcanic conduits would rapidly hydrolyse fragile RNA chains; Bada maintains "
                            "that shallow volcanic tidal pools exposed to wet-dry evaporation cycles offered a far more plausible cradle. High-pressure laboratory reactors built "
                            "in Tokyo and Munich continue testing both scenarios by injecting dissolved carbon dioxide through synthetic iron-nickel mineral chimneys."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Beyond evolutionary theory, ecologists have puzzled over how stationary vent animals colonise fresh lava eruptions hundreds of kilometres away when "
                            "individual hydrothermal chimneys collapse or clog with mineral scale within mere decades. Plankton nets towed above mid-ocean ridges by Dr. Lauren Mullineaux "
                            "captured microscopic tube-worm larvae riding buoyant warm-water plumes into deep geostrophic currents. Stored lipid droplets allow these drifting larvae "
                            "to enter a low-metabolism arrest state for up to five weeks until chemical sensors detect dissolved sulfide rising from a newly formed vent field. "
                            "Genetic barcoding across East Pacific vent fields confirms that stepping-stone seamounts help larval cohorts bridge gaps exceeding three hundred kilometres "
                            "between active tectonic segments. Submersible time-lapse cameras placed over fresh basalt flows recorded pioneer bacterial mats establishing snowy carpets "
                            "within weeks of an eruption, followed rapidly by grazing limpets and juvenile tube worms."
                        ),
                    },
                    {
                        "label": "E",
                        "text": (
                            "Industrial enzymes isolated from heat-loving vent archaea—known as extremophiles—have already transformed biotechnology on land. Because proteins from "
                            "ordinary bacteria denature rapidly near boiling temperatures, early DNA amplification required technicians to replenish degraded catalysts manually after "
                            "every single heating cycle. Thermostable polymerases harvested around deep-sea vents withstand repeated ninety-five-degree bursts intact, accelerating "
                            "forensic diagnostics, viral screening, and ancient fossil sequencing worldwide. Once gene sequences for these resilient catalysts are cloned inside "
                            "laboratory fermentation vats, manufacturers can brew industrial supplies indefinitely without harvesting additional wild organisms from fragile ridge habitats. "
                            "Paper-pulp mills and biofuel refineries now test similar hyperthermophilic catalysts to break down tough plant cellulose without corrosive acid baths."
                        ),
                    },
                    {
                        "label": "F",
                        "text": (
                            "Today, however, polymetallic sulfide mounds deposited around inactive and active vents attract commercial deep-seabed mining consortia seeking copper, "
                            "cobalt, and rare tellurium for battery manufacturing. Mining engineers argue that robotic cutters targeting extinct chimneys would leave active biological "
                            "communities untouched while yielding higher ore grades than exhausted terrestrial pits. Marine conservationist Dr. Diva Amon strongly cautions against "
                            "premature commercial extraction, pointing out that suspended sediment plumes discharged by collector vessels could drift across active vents miles downstream, "
                            "smothering filter-feeding fauna long before baseline biodiversity catalogues are complete. Acoustic noise from twenty-four-hour seabed slurry pumps could "
                            "further disrupt whale communication corridors and larval settlement cues across entire ocean basins. "
                            "Several international marine commissions have therefore proposed a ten-year regulatory moratorium until independent deep-ocean environmental thresholds are established."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "Competing chemical theories regarding where primeval life began",
                            "An internal bacterial partnership replacing sunlight-driven feeding",
                            "Commercial medical enzymes derived from heat-resistant vent microbes",
                            "How drifting larvae locate distant volcanic fissures across ocean ridges",
                            "Environmental warnings over sediment clouds from seabed ore cutters",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段揭示无阳光深海绿洲的能量机理：管虫无口无胃，依靠体内营养体（trophosome）中共生的化能合成细菌氧化硫化氢制造养分，对应第 2 项！",
                    },
                    {
                        "qId": "q2",
                        "subKind": "heading",
                        "paragraphLabel": "C",
                        "options": [
                            "Unexpected animal abundance discovered along the Galápagos Rift",
                            "Why individual hydrothermal chimneys collapse within a few decades",
                            "Clashing scholarly views on whether vents cradled Earth's earliest life",
                            "Robotic mining machinery designed for harvesting cobalt and copper",
                            "How hydrostatic pressure strengthens tube-worm outer protective shells",
                        ],
                        "correctIndex": 2,
                        "explanation": "C 段首句点明生命起源之争，随后展开 Russell（主张碱性热液喷口孵化原始生命）与 Bada（反驳称高温会水解脆弱 RNA，主张浅水潮汐池）的学术交锋，选第 3 项！",
                    },
                    {
                        "qId": "q3",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "Ecological risks posed by proposed deep-sea mineral harvesting",
                            "International treaties banning research submersibles near active vents",
                            "Using volcanic heat plumes to generate clean coastal electricity",
                            "Why battery manufacturers are abandoning cobalt and rare tellurium",
                            "Early nineteenth-century misconceptions about abyssal whale carcasses",
                        ],
                        "correctIndex": 0,
                        "explanation": "F 段围绕多金属硫化物海底采矿展开：采矿方称只挖死烟囱，而学者 Dr. Diva Amon 警告泥沙羽流会漂向下游窒息活体群落，首项精准概括全段！",
                    },
                    {
                        "qId": "q4",
                        "subKind": "tfng",
                        "statement": "Before 1977, oceanographers generally believed deep-seafloor life relied on organic matter sinking from upper ocean layers.",
                        "answer": "TRUE",
                        "explanation": "A 段首句明确写道『Until the late 1970s, marine textbooks treated the abyssal ocean floor... as a sparsely populated desert dependent entirely on organic detritus... drifting slowly downward from sunlit surface waters』，与题干完全一致，判 TRUE！",
                    },
                    {
                        "qId": "q5",
                        "subKind": "tfng",
                        "statement": "Adult Riftia tube worms digest plankton directly inside a large muscular stomach.",
                        "answer": "FALSE",
                        "explanation": "B 段第二句明确指出『adult Riftia tube worms lack mouths, stomachs, and digestive tracts altogether』（完全没有口、胃和消化道），与题干正面冲突，判 FALSE！",
                    },
                    {
                        "qId": "q6",
                        "subKind": "tfng",
                        "statement": "Professor Jeffrey Bada endorses the claim that high-temperature vent conduits protected fragile RNA strands.",
                        "answer": "FALSE",
                        "explanation": "C 段末句指出 Bada 教授『disputes the deep-vent origin hypothesis, arguing that intense thermal gradients near volcanic conduits would rapidly hydrolyse fragile RNA chains』（反驳该假说，认为高温梯度会迅速水解破坏 RNA 链），与 endorses... protected 彻底相反，判 FALSE！",
                    },
                    {
                        "qId": "q7",
                        "subKind": "tfng",
                        "statement": "Pharmaceutical firms pay royalties to Pacific island nations when selling enzymes derived from vent archaea.",
                        "answer": "NOT GIVEN",
                        "explanation": "E 段仅介绍极端微生物耐热聚合酶在法医诊断、病毒筛查与古化石测序中的生物技术应用，全文从未提及制药公司向太平洋岛国支付专利提成（royalties），判 NOT GIVEN！",
                    },
                    {
                        "qId": "q8",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Inside adult tube worms, billions of symbiotic bacteria reside within a specialised organ called the [0].",
                        "acceptedAnswers": ["trophosome"],
                        "explanation": "定位 B 段第三句『an enlarged internal organ termed the trophosome houses billions of symbiotic bacteria』，called 替换 termed，直填单数专有名词原词 trophosome！",
                    },
                    {
                        "qId": "q9",
                        "subKind": "gap",
                        "wordLimit": "NO MORE THAN TWO WORDS",
                        "promptTemplate": "Drifting tube-worm larvae rely on internal [0] to survive for up to five weeks in a low-energy state between vent sites.",
                        "acceptedAnswers": ["lipid droplets"],
                        "explanation": "定位 D 段末句『Stored lipid droplets allow these drifting larvae to enter a low-metabolism arrest state for up to five weeks』，直填二词原词 lipid droplets！",
                    },
                    {
                        "qId": "q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Heat-tolerant [0] extracted from deep-sea vent microbes remain undamaged during repeated ninety-five-degree DNA heating cycles.",
                        "acceptedAnswers": ["polymerases"],
                        "explanation": "定位 E 段末句『Thermostable polymerases harvested around deep-sea vents withstand repeated ninety-five-degree bursts intact』，Heat-tolerant 替换 Thermostable，直填复数原词 polymerases！",
                    },
                    {
                        "qId": "q11",
                        "subKind": "mcq",
                        "prompt": "How do stationary vent invertebrates establish new colonies when older chimneys clog and fail?",
                        "options": [
                            "Adult crabs carry dormant bacterial spores across dry basalt plains.",
                            "Research submersibles transplant juvenile clams between active rifts.",
                            "Whale carcasses ferry mature tube worms along continental shelves.",
                            "Microscopic larvae ride rising warm plumes into deep ocean currents.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 D 段第二句『captured microscopic tube-worm larvae riding buoyant warm-water plumes into deep geostrophic currents』，精准对应第 4 项！",
                    },
                    {
                        "qId": "q12",
                        "subKind": "mcq",
                        "prompt": "Why were heat-loving vent archaea particularly valuable for laboratory DNA amplification?",
                        "options": [
                            "Their catalytic proteins survive near-boiling cycles without breaking down.",
                            "They eliminate the need for chemical sensors in forensic blood screening.",
                            "They multiply rapidly inside shallow sunlit tidal pools at room temperature.",
                            "Their iron-sulfur membranes absorb toxic cobalt from industrial wastewater.",
                        ],
                        "correctIndex": 0,
                        "explanation": "定位 E 段第二、三句：普通细菌蛋白质在近沸腾温度下迅速变性失活，而深海喷口耐热聚合酶『withstand repeated ninety-five-degree bursts intact』，锁定第 1 项！",
                    },
                    {
                        "qId": "q13",
                        "subKind": "mcq",
                        "prompt": "Why does Dr. Diva Amon oppose starting commercial seabed mining on inactive vent mounds right away?",
                        "options": [
                            "Extinct chimneys contain far less copper and tellurium than land mines.",
                            "Drifting mud clouds from mining ships could suffocate living vents nearby.",
                            "Robotic cutters trigger volcanic eruptions along fragile mid-ocean fissures.",
                            "International treaties already prohibit battery firms from buying sea metals.",
                        ],
                        "correctIndex": 1,
                        "explanation": "定位 F 段末句学者警告：『suspended sediment plumes discharged by collector vessels could drift across active vents miles downstream, smothering filter-feeding fauna』（采矿船排放的悬浮泥沙羽流会漂向下游数英里外的活喷口，使滤食生物窒息），选第 2 项！",
                    },
                ],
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
                        "因为原文只提海水渗入，自始至终未出现 seawater 与 dissolve 这两个词",
                        "该项完全正确，因为它在选项中保留了 seawater 与 dissolve 等最多原词",
                        "把 sporadic 微裂纹夸大为常规宽缝，还将碎屑溶解自愈嫁接成整座罗马码头被海水溶解",
                    ],
                    "correctIndex": 2,
                    "why": "这就是典型的『原词拼贴杂糅 + 频率程度夸大』毒选项！虽然 seawater 和 dissolve 全是原文原词，但把零星微裂纹夸大成常规宽缝，且主宾关系与自愈结果完全颠倒了！",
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
                        "Why modern coastal harbours should be demolished and rebuilt now",
                        "Uncovering the hidden chemical secret behind durable Roman concrete",
                        "A comprehensive biography of famous Roman military harbour emperors",
                    ],
                    "correctIndex": 1,
                    "why": "A 项属于极端呼吁跑题项，C 项属于无中生有大帽子；B 项既有客观探究调性 `Uncovering the hidden chemical secret`，又精准锁住全文主角 `durable Roman concrete`，正中靶心！",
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
                {"text": "in civil engineering textbooks long maintained", "grammarRole": "verb"},
                {"text": "that ancient Roman breakwaters survived crashing Mediterranean surf solely through pozzolanic volcanic ash.", "grammarRole": "object"},
                {"text": "For decades,", "grammarRole": "modifier"},
                {"text": "materials chemists", "grammarRole": "subject"},
                {"text": "tended to overlook", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overlook"},
                {"text": "millimetre-scale white lime clasts", "grammarRole": "object"},
                {"text": "embedded throughout two-thousand-year-old harbour piers,", "grammarRole": "modifier"},
                {"text": "assuming imperial labourers routinely mixed wet mortar carelessly.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "routinely"},
                {"text": "Seldom did", "grammarRole": "connector"},
                {"text": "archaeological conservators", "grammarRole": "subject"},
                {"text": "suspect", "grammarRole": "verb"},
                {"text": "that those chalky inclusions — formed when quicklime reacted at fierce temperatures — served an active structural purpose.", "grammarRole": "object"},
                {"text": "Without trying to exaggerate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "exaggerate"},
                {"text": "ancient craftsmanship,", "grammarRole": "object"},
                {"text": "MIT researchers", "grammarRole": "subject"},
                {"text": "now attribute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "attribute"},
                {"text": "this extraordinary marine longevity", "grammarRole": "object"},
                {"text": "to a self-healing hot-mixing mechanism", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "mechanism"},
                {"text": "rather than sheer wall thickness.", "grammarRole": "modifier"},
                {"text": "Whenever seawater infiltrates", "grammarRole": "modifier"},
                {"text": "sporadic wave-induced micro-cracks,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sporadic"},
                {"text": "calcium-rich clasts dissolve and recrystallise along fracture walls", "grammarRole": "subject"},
                {"text": "through subtle mineral regrowth", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subtle"},
                {"text": "that seals fissures before steel-free masonry can crumble.", "grammarRole": "modifier"},
                {"text": "Modern coastal engineers", "grammarRole": "subject"},
                {"text": "are now adapting", "grammarRole": "verb"},
                {"text": "these quicklime formulations for offshore tidal seawalls where steel reinforcement bars normally rust within fifty years.", "grammarRole": "object"},
                {"text": "Accelerated salt-spray tank trials", "grammarRole": "subject"},
                {"text": "confirm", "grammarRole": "verb"},
                {"text": "that hot-mixed blocks close zero-point-five-millimetre cracks autonomously within two weeks of seawater immersion.", "grammarRole": "object"},
                {"text": "Port authorities in Naples and Rotterdam", "grammarRole": "subject"},
                {"text": "have already commissioned", "grammarRole": "verb"},
                {"text": "pilot breakwater blocks incorporating quicklime pellets to cut century-long harbour maintenance carbon footprints.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "土木工程教材中一种普遍的误解长期认为，古罗马防波堤仅靠火山灰活性成分便扛住了地中海巨浪的冲刷。几十年来，材料化学家往往忽视了"
                "遍布两千年海港桥墩内部的毫米级白色石灰碎屑，以为帝国劳工惯常在搅拌湿砂浆时粗心大意。文物保护人员几乎从未怀疑过，那些在高温生石灰反应中形成的"
                "白垩状夹杂物其实承担着主动的结构功能。在毫不夸大古代工艺的前提下，麻省理工学院研究人员如今将这种非凡的海洋耐久性归因于一种自愈式热拌机制，"
                "而非单纯的墙体厚度。每当海水渗入海浪造成的零星微裂纹时，富含钙质的碎屑便会溶解，并通过微妙的矿物再结晶沿裂缝壁重新析出，在无钢筋砌体崩解前将缝隙封死。"
                "现代海岸工程师如今正将这些生石灰配方改良用于近海潮汐海堤——普通钢筋在那种环境下通常五十年内便会锈蚀；加速盐雾水箱试验也证实，热拌砌块在浸泡海水两周内即可自主愈合零点五毫米宽的裂缝，那不勒斯与鹿特丹港务局已率先定制掺入生石灰颗粒的试验防波堤砌块以降低海港百年的维护碳足迹。"
            ),
            "comprehensionCheck": {
                "question": "单选题：According to MIT researchers, what enables Roman harbour piers to endure for centuries?",
                "options": [
                    "Roman builders routinely avoided adding white lime speckles to harbour mortar.",
                    "Modern chemists exaggerated the role of seawater waves in eroding harbour piers.",
                    "A chemical process formed during hot mixing allows minor cracks to repair themselves.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "锁死末句 `attribute this extreme longevity to a subtle hot-mixing mechanism that heals sporadic wave cracks through subtle mineral regrowth`："
                    "`endure for centuries` = `extreme longevity`，`repair themselves` = `heals sporadic wave cracks`，C 项精准同义转换（A 与原文颠倒，B 为原词乱拼杂糅）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频单选题正确项同义换装四连配",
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
                            "Its entire outer surface repels fog droplets equally in strong winds.",
                            "It combines contrasting surface textures to capture and guide water.",
                            "It absorbs rainwater directly into the desert beetle's bloodstream.",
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
                            "Chilean villagers were reluctant to drink freshwater harvested from coastal mist.",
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
                            "To prove that desert beetles face imminent extinction from ultraviolet sunlight",
                        ],
                        "correctIndex": 0,
                        "explanation": "A 段揭示甲虫集水自然机理（natural mechanism），B 段展示仿生涂层工程应用与改进空间（engineering adaptation），第 1 项客观全面；B、C 均为极端呼吁与原词张冠李戴毒项！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Hillside farming villages along the arid Atacama margin have long erected vertical plastic curtains to intercept Pacific mist drifting inland. "
                    "To boost collection efficiency, materials scientists coated test roof meshes in rural Chile with alternating water-loving and waxy polymers. "
                    "While conventional nylon nets lost half their trapped mist to strong winds, the biomimetic coating tripled daily freshwater yields during sporadic autumn fogs. "
                    "Engineers are now testing ultraviolet stabilisers so the surface layer lasts beyond two dry seasons."
                ),
                "evidencePhrase": "the biomimetic coating tripled daily freshwater yields during sporadic autumn fogs",
                "statement": "During occasional autumn fog events, meshes treated with the biomimetic coating collected three times as much freshwater per day.",
                "answer": "TRUE",
                "step1Hint": "先利用第二句的大写南美国家专名定位试验背景，再在第三句让步从句之后核对仿生涂层在秋雾期间的日均集水增幅与频次修饰语。",
                "explanation": (
                    "精准同义换装！原文第三句写明『the biomimetic coating tripled daily freshwater yields during sporadic autumn fogs』："
                    "sporadic 对应 occasional（偶发零星的），tripled daily freshwater yields 对应 collected three times as much freshwater per day，完全吻合，选 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "研究人员将该海港的非凡耐久性归因于一种能修复零星裂纹的精妙机制。",
                "grammarHint": "attribute A to B 核心归因框架 + that 定语从句修饰 mechanism。",
                "chunks": [
                    "researchers attribute",
                    "the harbour's remarkable durability",
                    "to a subtle mechanism",
                    "that heals",
                    "sporadic cracks",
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
                        "Generating timber export revenue 与 Replacing surrounding farmland",
                        "Eliminating winter snowstorms 与 Attracting rare desert lizard species",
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
                        "complemented native wildflower meadows planted across urban city parks.",
                        "left the woodland highly vulnerable to devastating insect outbreaks.",
                        "remained economically viable without relying on municipal water pipes.",
                    ],
                    "correctIndex": 1,
                    "why": "原文 `proved detrimental because bark beetles could wipe out entire plots` 完美换装为 `left the woodland highly vulnerable to devastating insect outbreaks`（使林地极易遭受毁灭性虫害；A 极性相反，C 无中生有）！",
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
                    "question": "如果题干句首是『Spreading thick mulch over the soil...』，为什么不能选句尾『discourages vandals from entering the plot』？",
                    "options": [
                        "因为句尾中的 vandals 与原文的 vandalism 词性不同，无法构成合法的同根词转换",
                        "该句尾完全可以入选，因为 mulch 与 vandalism 都出现在原文同一个完整的复合句内部",
                        "防人为破坏是连词 whereas 之后带刺外围灌木的作用，选它就掉进了移花接木偷换主语的陷阱",
                    ],
                    "correctIndex": 2,
                    "why": "同一长句里 `whereas` 前后有两个不同主语！铺覆盖层（mulch）的真尾巴只能是锁住土壤水分，而防止人为破坏（deterrent against vandalism）是带刺外围灌木（thorny shrubs）干的事！",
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
                {"text": "Developed by Japanese botanist Akira Miyawaki,", "grammarRole": "modifier"},
                {"text": "close-spaced planting of native shrubs alongside multi-layered canopy trees", "grammarRole": "subject"},
                {"text": "allows root systems and soil fungi", "grammarRole": "verb"},
                {"text": "to complement one another", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "complement"},
                {"text": "on derelict urban plots no wider than a tennis court.", "grammarRole": "modifier"},
                {"text": "Within three growing seasons,", "grammarRole": "modifier"},
                {"text": "these self-sustaining woodland pockets", "grammarRole": "subject"},
                {"text": "deliver", "grammarRole": "verb"},
                {"text": "simultaneous", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "simultaneous"},
                {"text": "civic benefits:", "grammarRole": "object"},
                {"text": "not only do", "grammarRole": "connector"},
                {"text": "transpiring leaves", "grammarRole": "subject"},
                {"text": "help alleviate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "alleviate"},
                {"text": "localized summer heat islands near concrete bus depots,", "grammarRole": "object"},
                {"text": "but thorny perimeter hawthorn bushes", "grammarRole": "subject"},
                {"text": "also serve as a natural deterrent", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deterrent"},
                {"text": "against fly-tipping and littering.", "grammarRole": "modifier"},
                {"text": "Conversely,", "grammarRole": "connector"},
                {"text": "it is", "grammarRole": "connector"},
                {"text": "monoculture imported turf lawns", "grammarRole": "subject"},
                {"text": "— reliant on weekly mowing and synthetic herbicides —", "grammarRole": "modifier"},
                {"text": "that prove", "grammarRole": "verb"},
                {"text": "detrimental", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "detrimental"},
                {"text": "to wild solitary bees", "grammarRole": "modifier"},
                {"text": "and", "grammarRole": "connector"},
                {"text": "gradually undermine", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "undermine"},
                {"text": "subsoil water retention,", "grammarRole": "object"},
                {"text": "making native micro-forests a far more viable municipal investment.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "viable"},
                {"text": "Furthermore,", "grammarRole": "connector"},
                {"text": "once canopy shade closes over the mulched forest floor after thirty-six months,", "grammarRole": "modifier"},
                {"text": "municipal park crews", "grammarRole": "subject"},
                {"text": "can cease", "grammarRole": "verb"},
                {"text": "artificial summer watering and manual weeding altogether.", "grammarRole": "object"},
                {"text": "Acoustic monitoring beside ring-road roundabouts", "grammarRole": "subject"},
                {"text": "also shows", "grammarRole": "verb"},
                {"text": "that multi-tiered foliage absorbs up to eight decibels of tyre and engine noise.", "grammarRole": "object"},
                {"text": "Local primary schools bordering planting sites", "grammarRole": "subject"},
                {"text": "additionally use", "grammarRole": "verb"},
                {"text": "these pocket woodlands as outdoor living laboratories where pupils log seasonal songbird and beetle recovery.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "由日本植物学家宫崎昭开创的密植法，在不超过网球场大小的废弃城市地块上将本土灌木与多层树冠乔木紧凑混种，使根系与土壤真菌得以相辅相成。"
                "在三个生长季内，这些自我维持的小型林地便能带来多重同步的城市收益：蒸腾叶片不仅有助于缓解混凝土公交场站周边的局部夏季热岛效应，"
                "带刺的外围山楂灌木还能充当防止非法倾倒垃圾与乱扔杂物的天然威慑屏障。相反，正是单一树种的引进草坪——依赖每周修剪与合成除草剂——"
                "被证明对野生独居蜂有害，并逐渐削弱底土蓄水能力，这使得本土微型森林成为切实可行得多的市政投资选择。"
                "此外，一旦树冠遮阴在三十六个月后覆盖铺有护根层的林地地表，市政园林人员便可完全停止夏季人工浇水与手工除草；环城公路环岛旁的声学监测还表明，多层枝叶能吸收高达八分贝的轮胎与引擎噪音，毗邻种植点的当地小学也将这些口袋林地用作户外活体实验室，让学生记录鸣禽与甲虫的季节性恢复情况。"
            ),
            "comprehensionCheck": {
                "question": "句首配句尾测试：句首『Imported turf lawns in urban parks...』应匹配下列哪个句尾？",
                "options": [
                    "encourage native shrubs and tall canopy trees to complement each other.",
                    "harm pollinating insects and gradually weaken underground soil quality.",
                    "act as a thorny border barrier that deters visitors from dropping litter.",
                ],
                "correctIndex": 1,
                "explanation": (
                    "锁死 `imported turf lawns` 所在主谓：`prove detrimental to pollinators and can undermine soil health`，"
                    "B 项 `harm pollinating insects` = `detrimental to pollinators`，`weaken... soil quality` = `undermine soil health`（A、C 分别移花接木给了首句混种乔灌木与边界带刺灌木）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频多选与句尾配对核心四连配",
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
                            "Reducing surface floodwater on streets AND stopping metallic brake dust from reaching aquifers",
                            "Accelerating underground sewer pipe flow AND melting heavy winter road ice without salt sprays",
                            "Supporting high-speed motorway freight lorries AND eliminating twice-yearly street vacuum work",
                        ],
                        "correctIndex": 0,
                        "explanation": "锁死 A 段 `two simultaneous advantages`：其一 `alleviate street flooding`（减少路面积水），并列词 `and furthermore` 后其二 `trap heavy-metal brake dust before water reaches underground aquifers`（拦截重金属刹车粉尘防污染地下水）！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Matching Sentence Endings — 句首配句尾 1",
                        "prompt": "Complete the sentence: Using porous concrete blocks on high-speed freight motorways...",
                        "options": [
                            "keeps deep underground aquifers completely free of fine winter sand.",
                            "causes structural damage to the pavement due to heavy lorry forces.",
                            "eliminates the need for overloaded municipal sewer pipes altogether.",
                        ],
                        "correctIndex": 1,
                        "explanation": "按顺序定位到 B 段第二句：`Heavy freight lorries travelling at motorway speeds... rapidly undermine the porous surface structure`（高速重载卡车迅速破坏多孔路面结构），精准匹配第 2 项！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Matching Sentence Endings — 句首配句尾 2",
                        "prompt": "Complete the sentence: Failing to vacuum winter sand from porous pavements...",
                        "options": [
                            "acts as an effective physical deterrent against heavy freight lorries.",
                            "helps complement conventional dense asphalt streets during cloudbursts.",
                            "blocks the internal air spaces and stops the drainage system from working.",
                        ],
                        "correctIndex": 2,
                        "explanation": "顺推到 B 段末句：`winter sand left uncleaned clogs the tiny pores and renders drainage no longer viable`（未清理的冬沙堵塞细孔，使排水不再可行），严丝合缝匹配最后一项！",
                    },
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Porous concrete paving blocks perform reliably in residential parking bays where vehicle speeds remain below thirty kilometres per hour. "
                    "Heavy motorway lorries, by contrast, generate shear forces that rapidly crack open-cell stone aggregates. "
                    "Moreover, councils must vacuum the blocks twice a year, because winter sand left uncleaned clogs the tiny pores and renders drainage no longer viable. "
                    "Specially fitted suction sweepers pull trapped grit out of surface joints after spring snowmelt."
                ),
                "evidencePhrase": "councils must vacuum the blocks twice a year",
                "statement": "Vacuuming porous concrete pavements twice a year costs municipal councils more than maintaining conventional storm drains.",
                "answer": "NOT GIVEN",
                "step1Hint": "先顺着第三句句首递进副词定位市政抽吸养护要求，再核查全文是否对比过透水砖年度吸尘费用与传统雨水管道维护费用的高低。",
                "explanation": (
                    "经典强加比较陷阱！原文第三句仅说明市政养护频率与原因：『Moreover, councils must vacuum the blocks twice a year, because winter sand left uncleaned clogs the tiny pores』，"
                    "全文从未提及该项清扫成本是否高于传统雨水管网维护费用，零脑补选 NOT GIVEN！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "密集的本土灌木不仅能缓解城市高温，还能同时充当防止乱扔垃圾的天然屏障。",
                "grammarHint": "not only alleviate... + but also simultaneously act as...",
                "chunks": [
                    "dense native shrubs",
                    "not only alleviate urban heat",
                    "but also simultaneously",
                    "act as a natural deterrent",
                    "against littering",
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
                        "文章自然段线性向前推进，且填空、判断、单选与句尾配对内部各自严格遵守原文先后顺序",
                        "剑桥阅读所有不同题型的核心证据句都高度集中在首段和末段，中间过渡段落完全无需细读",
                        "各类细节题的答案全部对应每段结尾最后三个单词，只需跳读段尾词组就能直接推导出所有选项",
                    ],
                    "correctIndex": 0,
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
                        "立刻返回首段开头把已经读过的两段文字重新通读一遍，确认前面没有遗漏其他隐藏生词",
                        "既然已经在前半篇找到了第 10 题的答案，后面剩下的几道判断题可以直接按相同极性填涂",
                        "立即看一眼下一道判断题 Q11 的定位锚点递补进购物篮，带着新锚点继续读 C 段",
                    ],
                    "correctIndex": 2,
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
                        "说明第 7 题发生了罕见的跨段落乱序跳跃，应当直接跳过 C 段继续去 D 段与 E 段寻找",
                        "立即用三明治夹逼法，在 Q6 结束处到 C 段 Oman 之间的短短几行内精准回查同义改写",
                        "既然没有直接看到第 7 题题干里的原词拼写，说明原文未提及该细节，无需回查直接放弃",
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
                {"text": "Conventional reverse-osmosis desalination plants", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "desalination"},
                {"text": "consume", "grammarRole": "verb"},
                {"text": "vast quantities of high-voltage electricity,", "grammarRole": "object"},
                {"text": "creating", "grammarRole": "modifier"},
                {"text": "a prohibitive financial bottleneck", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "bottleneck"},
                {"text": "for remote fishing settlements along desert coastlines.", "grammarRole": "modifier"},
                {"text": "To eliminate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "redundant grid wiring and imported diesel generators,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "redundant"},
                {"text": "agricultural engineers", "grammarRole": "subject"},
                {"text": "devised", "grammarRole": "verb"},
                {"text": "a systematic seawater-greenhouse loop", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "systematic"},
                {"text": "inspired by natural coastal water cycles.", "grammarRole": "modifier"},
                {"text": "It is", "grammarRole": "connector"},
                {"text": "a front wall of porous honeycomb cardboard evaporators", "grammarRole": "subject"},
                {"text": "— moistened continuously by solar-pumped ocean water —", "grammarRole": "modifier"},
                {"text": "that cools scorching desert gusts while allowing rear condensers to extract", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "extract"},
                {"text": "pure vapour from humidified air currents.", "grammarRole": "object"},
                {"text": "Not only do", "grammarRole": "connector"},
                {"text": "rooftop optical sensors", "grammarRole": "subject"},
                {"text": "synchronize", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "synchronize"},
                {"text": "ventilation fan speeds with peak midday radiation,", "grammarRole": "object"},
                {"text": "but automated valves also allocate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "allocate"},
                {"text": "distilled freshwater directly to tomato and pepper roots without wasting a single drop to surface evaporation.", "grammarRole": "object"},
                {"text": "Surplus mineral brine", "grammarRole": "subject"},
                {"text": "drains", "grammarRole": "verb"},
                {"text": "into shallow outdoor evaporation pans where gourmet sea salt crystallises for sale to regional bakeries,", "grammarRole": "modifier"},
                {"text": "turning potential marine waste into steady cooperative income.", "grammarRole": "modifier"},
                {"text": "Even during forty-five-degree July heatwaves,", "grammarRole": "modifier"},
                {"text": "shaded greenhouse aisles", "grammarRole": "subject"},
                {"text": "remain cool enough for year-round vegetable harvesting.", "grammarRole": "verb"},
                {"text": "Regional agricultural colleges", "grammarRole": "subject"},
                {"text": "now train", "grammarRole": "verb"},
                {"text": "coastal technicians to assemble replacement cardboard evaporator frames from recycled shipping cartons.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "传统的反渗透海水淡化厂消耗大量高压电力，给沙漠海岸线上的偏远渔村造成了高昂的资金瓶颈。为了彻底省去多余的电网布线与进口柴油发电机，"
                "农业工程师受自然海岸水循环启发，设计了一套系统化的海水温室循环装置。正是一整面由太阳能抽吸海水持续润湿的多孔蜂窝硬纸板蒸发器前墙，"
                "在给灼热沙漠阵风降温的同时，让后部冷凝管得以从加湿气流中提取纯净水蒸气。屋顶光学传感器不仅将通风风扇转速与正午峰值日照同步，"
                "自动阀门还将蒸馏淡水直接精准分配给番茄与甜椒根系，不因地表蒸发浪费一滴水。多余的矿物质浓盐水流入室外浅蒸发池结晶成优质海盐售予地区烘焙坊，"
                "将潜在海洋废料转化为稳定的合作社收入；即便在四十五摄氏度的七月热浪期间，遮阴温室过道也依然凉爽，足以支持全年蔬菜采收，地区农学院如今还培训沿海技术员利用回收货运纸箱组装替换式硬纸板蒸发框架。"
            ),
            "comprehensionCheck": {
                "question": "假如你在平行阅读这段文字时，购物篮里同时装着『Heading 段落大意』和『Summary 填空：cardboard evaporators pull pure ____ from sea winds』，一趟读完的正确收获是？",
                "options": [
                    "Heading 锁定无需外接电网的自给式海水淡化温室机制，同时填空顺手抓取原词 vapour",
                    "Heading 锁定传统高耗电海水淡化厂在欧洲海岸的扩张史，同时填空填入原词 electricity",
                    "第一遍阅读只能先确定段落主旨标题，必须重新通读第二遍全文才能定位 Summary 填空原词",
                ],
                "correctIndex": 0,
                "explanation": (
                    "首句摆出传统高耗电瓶颈，第二三句揭示新型无电网系统循环机制（Heading 秒定），同时目光扫过 `cardboard evaporators` 顺手在 `extract pure vapour` 抓出原词 `vapour`，一趟清盘！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "阅读高频平行阅读跨题型高频四连配",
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
                            "How the internal evaporation and condensation cycle produces cool air and water",
                            "Why imported diesel power generators failed along the Gulf of Aden back in 2017",
                            "Commercial profits earned from selling surplus sea salt to regional food markets",
                        ],
                        "correctIndex": 0,
                        "explanation": "B 段首句开门见山：`The structure operates through a systematic two-wall cooling loop`，全段依次拆解前墙蒸发降温与后墙冷凝提取淡水，首项完美统领全段！",
                    },
                    {
                        "qId": "q2",
                        "qTypeLabel": "Single MCQ — 内部物理降温机制（平行收割 Paragraph B）",
                        "prompt": "How does the front wall of the Somaliland greenhouse keep sensitive vegetable crops from wilting?",
                        "options": [
                            "Chilled deep-ocean pipes freeze incoming desert winds before they reach plant leaves.",
                            "Seawater-soaked honeycomb pads add moisture and lower incoming air temperatures.",
                            "Diesel-powered mist blowers spray distilled freshwater continuously over roof glass.",
                        ],
                        "correctIndex": 1,
                        "explanation": "读完 B 段选出 Heading 后顺手核对第二句：『Hot coastal wind first passes through front honeycomb cardboard pads soaked in pumped seawater, humidifying and cooling the interior air by fifteen degrees so sensitive crops thrive without wilting』，第 2 项精准同义改写！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Matching Features — 人名态度配对（平行收割 Paragraph C）",
                        "prompt": "What reservation does Dr. Nadia Farah express regarding the Somaliland greenhouse?",
                        "options": [
                            "Concentrated brine waste from the greenhouse is destroying nearby Gulf coral reefs.",
                            "Open-air desert plots still produce four times more vegetables per square metre.",
                            "Rural farming groups must plan finances carefully to afford foreign condenser pipes.",
                        ],
                        "correctIndex": 2,
                        "explanation": "推进到 C 段圈出 `Dr. Nadia Farah`：前半句 endorses 盐循环，转折后 `she cautions that imported polymer condenser pipes still require careful budget allocation for rural co-operatives` 精准对应第 3 项！",
                    },
                    {
                        "qId": "q4",
                        "qType": "tfng",
                        "qTypeLabel": "TRUE / FALSE / NOT GIVEN（全局顺序核验）",
                        "prompt": "Selling harvested evaporation-pond salt to regional food markets prevents harmful brine waste from reaching coral reefs.",
                        "options": ["TRUE", "FALSE", "NOT GIVEN"],
                        "correctIndex": 0,
                        "explanation": "C 段首句明确指出『Surplus salt left behind on evaporation ponds is harvested and sold to regional food markets, eliminating redundant brine waste that typically harms coral reefs』，因果与动作完全吻合，选 TRUE！",
                    },
                ],
            },
            {
                "kind": "gap_completion",
                "title": "平行阅读摘要原词收割（阿曼海岸太阳能淡化温室）",
                "variant": "summary",
                "source": "reading",
                "passage": (
                    "Along Oman's arid Batinah coast, over-pumping of coastal aquifers allowed salty seawater to seep inland and ruin date-palm orchards. "
                    "In 2014, horticultural engineers erected a pilot solar desalination greenhouse powered entirely by rooftop photovoltaic panels. "
                    "Daytime sea breezes pass through porous cardboard pads at the windward entrance, while a rear array of chilled titanium tubes condenses pure moisture "
                    "for cucumber and basil beds. Excess mineral brine crystallises inside shallow solar basins into culinary seaflakes sold to Muscat restaurants."
                ),
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "After excessive groundwater pumping damaged coastal orchards in Oman, engineers built an off-grid greenhouse run by rooftop photovoltaic [0]. "
                    "Inside, incoming winds cross wet [1] pads at the front, while chilled rear tubes collect freshwater and shallow basins turn leftover brine into edible [2]."
                ),
                "answers": [["panels"], ["cardboard"], ["seaflakes"]],
                "explanation": (
                    "平行扫读一次到位：第 1 空靠 2014 与 photovoltaic 锁定『rooftop photovoltaic panels』填 panels；"
                    "第 2 空靠 wet... pads 对齐『porous cardboard pads』填材质原词 cardboard；"
                    "第 3 空靠 edible 替换 culinary、shallow basins 锁定末句『culinary seaflakes』填 seaflakes！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Along the scorching Horn of Africa coastline, annual precipitation rarely exceeds ten centimetres and pastoral settlements import most fresh produce. "
                    "Conventional reverse-osmosis desalination remains unaffordable in rural Somaliland because diesel generators create a crippling fuel bottleneck. "
                    "Transporting fuel drums over unpaved mountain tracks doubles the operating cost of each cubic metre of water. "
                    "Low-energy solar evaporation houses therefore offer an attractive off-grid alternative for coastal co-operatives."
                ),
                "evidencePhrase": "remains unaffordable in rural Somaliland because diesel generators create a crippling fuel bottleneck",
                "statement": "High diesel fuel expenses make traditional reverse-osmosis desalination too costly for rural Somaliland.",
                "answer": "TRUE",
                "step1Hint": "先定位第二句关于传统反渗透淡化设施在当地农村可行性的主系表结构，再核对原因从句中的柴油发电瓶颈因果链。",
                "explanation": (
                    "严丝合缝的因果倒装同义复述！原文第二句写明『Conventional reverse-osmosis desalination remains unaffordable in rural Somaliland because diesel generators create a crippling fuel bottleneck』："
                    "too costly 对应 unaffordable，traditional 对应 conventional，柴油瓶颈因果完全一致，选 TRUE！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "通过将主旨扫读与锚点检索同步协调，考生能够彻底消除多余的返工重读。",
                "grammarHint": "By synchronizing A with B 方式状语前置 + 主句 can eliminate redundant rereading。",
                "chunks": [
                    "by synchronizing",
                    "main-idea scanning",
                    "with anchor retrieval,",
                    "candidates can eliminate",
                    "redundant rereading",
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
        "subtitle": "集结全 8 大题型核心剑法与 高频同义反射，四步 SOP 零返工通关三段式学术长文",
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
                        "逗号前的让步从句 although unprecedented droughts struck，旨在强调极端干旱本身",
                        "逗号后的主句重心 drip-irrigated quinoa crops remained resilient，凸显抗逆主旨",
                        "句中仅充当时间与地点定位铁锚的 Atacama plateau in 2019 这一地理区域与具体年份背景短语",
                    ],
                    "correctIndex": 1,
                    "why": "二阶句法 + 三阶阅读完美闭环！铁锚 Atacama 与 2019 帮你 3 秒找到门牌号，而 Although 让步转折告诉你：逗号后的主句（滴灌藜麦在大旱下依然强韧抗逆）才是作者真正要强调的核心结论！",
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
                    "question": "精读上面例句，若题干写『Researchers have proven that using fog nets by themselves makes desert agriculture financially viable』，应作何判断？",
                    "options": [
                        "判 FALSE，原文明确写无法证实该说法，而题干却声称研究人员已经证实，正面冲突",
                        "判 NOT GIVEN，既然目前农学家尚未证实，就说明经济可行性在原文中属于完全未提及",
                        "判 TRUE，题干里单独使用捕雾网以及经济可行这两处表述都与原文实现了同义改写",
                    ],
                    "correctIndex": 0,
                    "why": "高手过招看谓语极性！虽然 alone=by themselves、economically feasible=financially viable 全换对了，但核心动词 could not substantiate（无法证实）与 have proven（已经证实）正面打脸，果断判 FALSE！",
                },
            },
            {
                "slideId": "L3.12_s3",
                "badge": "提分飞轮 3/3",
                "headline": "阅读 6.0 ➔ 7.5+ 的真正秘密：每刷一篇必攒『英英同义账本』！",
                "explanation": (
                    "盲目刷完 20 套模考卷却从不复盘同义替换的人，分数永远卡在 5.5~6.0！"
                    "从今天起，每在双栏阅读舱或限时模考做完一篇阅读，必须花 **5 分钟填一张同义对账单**："
                    "左边抄题干词（如 `acute shortage / financially viable`），右边抄让你找到答案的原文词（如 `severe scarcity / economically feasible`）。"
                    "攒满 300 组 高频核心映射后，你上考场看题干就能预判原文长什么样，正式迈入阅读 7.5+ 降维打击区！"
                ),
                "visualExample": {
                    "sentence": "Severe water scarcity forced dryland farmers to cultivate hardy grains and irrigate roots underground.",
                    "highlights": [
                        {
                            "text": "Severe water scarcity",
                            "role": "subject",
                            "label": "高频黄金词伙（严重水资源短缺 ⇄ acute freshwater shortage）",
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
                        "核对完答案后只把错题红叉改成正确字母，提醒自己下次看题更细心一点就立刻进入下一篇",
                        "把整篇九百词长文里出现的所有生僻拉丁动植物学名与人名地名全部摘抄下来反复默写拼写",
                        "逐题定位证据句提取题干与原文的同义替换对，并复盘自己掉进了绝对词、强加比较还是杂糅陷阱",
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
                {"text": "across the southern Andes in 2021 — after glacier meltwater streams shrank to record lows —", "grammarRole": "modifier"},
                {"text": "regional agronomists", "grammarRole": "subject"},
                {"text": "tested", "grammarRole": "verb"},
                {"text": "whether highland smallholder farms could avert catastrophic harvest failures.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "catastrophic"},
                {"text": "Instead of abandoning sun-baked stone terraces,", "grammarRole": "modifier"},
                {"text": "cooperative villagers", "grammarRole": "subject"},
                {"text": "began to cultivate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "cultivate"},
                {"text": "deep-rooted heritage quinoa strains", "grammarRole": "object"},
                {"text": "that remained remarkably resilient", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "resilient"},
                {"text": "amid prolonged soil moisture scarcity and sharp nocturnal frosts.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "scarcity"},
                {"text": "Not only did", "grammarRole": "connector"},
                {"text": "hydraulic engineers", "grammarRole": "subject"},
                {"text": "install", "grammarRole": "verb"},
                {"text": "unfired porous clay pipes thirty centimetres underground", "grammarRole": "object"},
                {"text": "to irrigate crop roots directly", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "irrigate"},
                {"text": "alongside covered seasonal rainwater tanks, but micro-seepage also cut midday evaporation by sixty percent.", "grammarRole": "modifier"},
                {"text": "It is", "grammarRole": "connector"},
                {"text": "this combination of indigenous seed diversity and low-cost subterranean delivery", "grammarRole": "subject"},
                {"text": "that two-year field audits now substantiate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "substantiate"},
                {"text": "as an economically feasible adaptation model", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "feasible"},
                {"text": "for remote mountain communities worldwide.", "grammarRole": "modifier"},
                {"text": "Because local potters fire the clay tubes in village kilns using agricultural husks,", "grammarRole": "modifier"},
                {"text": "farming families", "grammarRole": "subject"},
                {"text": "avoid", "grammarRole": "verb"},
                {"text": "costly imported plastic drip tapes that crack under intense high-altitude ultraviolet radiation.", "grammarRole": "object"},
                {"text": "Regional seed banks", "grammarRole": "subject"},
                {"text": "have since distributed", "grammarRole": "verb"},
                {"text": "drought-hardy grain lines to forty neighbouring highland parishes across Peru and Bolivia.", "grammarRole": "object"},
            ],
            "fullZhTranslation": (
                "面对 2021 年安第斯山脉南部史无前例的淡水稀缺——当时冰川融水溪流萎缩至历史最低点——地区农学家测试了高原小农户能否避免灾难性的绝收。"
                "合作社村民们没有废弃炙烤干裂的石砌梯田，而是开始种植深根系传统藜麦品系，这些品系在长期土壤水分匮乏与夜间严霜下依然表现出惊人的抗逆韧性。"
                "水利工程师不仅在地下三十厘米处铺设了未上釉的多孔陶土管，配合加盖季节性雨水收集罐直接灌溉作物根部，微渗灌技术还将正午蒸发损失减少了 60%。"
                "正是这种本土种子多样性与低成本地下输水技术的结合，如今被为期两年的田间审计证实为适用于全球偏远山区社区的经济可行适应模式。"
                "由于当地陶匠利用农作物外壳在村窑中即可烧制这种陶管，农户无需购买在高海拔强紫外线照射下极易开裂的昂贵进口塑料滴灌带；地区种子银行此后已向秘鲁与玻利维亚四十个邻近高原教区分发了抗旱谷物品系。"
            ),
            "comprehensionCheck": {
                "question": "综合运用第三阶全部阅读技能判断：下列哪一项完全符合上文事实（TRUE）？",
                "options": [
                    "Mountain villagers relied exclusively on buried clay pipes without storing seasonal rainwater.",
                    "Field data confirm that buried clay-pipe irrigation is financially viable for remote villages.",
                    "Heat-tolerant quinoa strains outperformed traditional mountain barley yields during the drought.",
                ],
                "correctIndex": 1,
                "explanation": (
                    "A 项撞上绝对词 exclusively（原文明确写了 alongside seasonal rainwater tanks）；"
                    "C 项撞上强加比较级 outperformed traditional mountain barley（原文从未提过 barley 大麦）；"
                    "B 项完美同义替换最后一句：Field data confirm = field data substantiate，financially viable = economically feasible，remote villages = remote mountain communities！"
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
                            "Paragraph C",
                        ],
                        "correctIndex": 2,
                        "explanation": "抽象词 `direct numerical comparison of crop yields` 逆向脑暴找产量数字对比，C 段首句 `ten tonnes of potatoes per hectare, compared with barely two tonnes on adjacent conventional fields` 精准命中！",
                    },
                    {
                        "qId": "q3",
                        "qTypeLabel": "Matching Sentence Endings — 句首配句尾（Paragraph B）",
                        "prompt": "Complete the sentence: During sub-zero highland nights, solar heat absorbed by shallow waru-waru canal water...",
                        "options": [
                            "forces villagers to purchase synthetic chemical fertilisers every spring.",
                            "accelerates soil salinity build-up across adjacent diesel-pumped plains.",
                            "rises as warm mist after midnight to protect potato leaves from freezing.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 B 段第二句：『the dark canal water absorbs intense solar radiation and slowly releases gentle thermal warmth as protective mist after midnight, blanketing delicate potato leaves against catastrophic sub-zero freeze damage』，精准对应第 3 项！",
                    },
                    {
                        "qId": "q4",
                        "qTypeLabel": "Single MCQ & Matching Features — 学者观点排雷",
                        "prompt": "What point does Dr. Elena Morales make about restoring waru-waru canal systems?",
                        "options": [
                            "Restored stone canals produce fewer potatoes per hectare than fields using chemical fertilisers.",
                            "Digging the raised beds requires heavy physical effort that calls for collective village labour.",
                            "Imported diesel water pumps remain far more economically feasible than traditional stone canals.",
                        ],
                        "correctIndex": 1,
                        "explanation": "圈出 C 段 `Dr. Elena Morales`：转折后 `she cautions that initial earth-moving labour remains strenuous unless villages pool communal workforces`（初期土方劳作极其繁重，除非村庄汇集集体劳力），第 2 项完美同义改写！",
                    },
                ],
            },
            {
                "kind": "paraphrase_reflex",
                "title": "第三阶收官验收：阅读高频C1 高阶同义四连配",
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
                    "Open irrigation ditches dug across windswept Andean plateaus often lose more than half their water to dry afternoon gusts before reaching crops. "
                    "To conserve scarce snowmelt reserves, engineers also installed buried clay pipes to irrigate crop roots directly alongside seasonal rainwater tanks. "
                    "Moisture seeps gradually through microscopic earthenware pores whenever surrounding root zones dry out. "
                    "Field gauges showed that total water consumption fell by sixty percent without reducing grain weight."
                ),
                "evidencePhrase": "to irrigate crop roots directly alongside seasonal rainwater tanks",
                "statement": "The highland irrigation trial depended solely on buried clay pipes to supply water to crop roots.",
                "answer": "FALSE",
                "step1Hint": "先定位第二句工程师为节约融雪水而铺设地下陶土管的措施句，再核查句末介词短语是否包含其他并列蓄水设施。",
                "explanation": (
                    "一眼揪出绝对词杀手 solely（唯独只靠）！原文第二句明确写明『engineers also installed buried clay pipes to irrigate crop roots directly alongside seasonal rainwater tanks』（配合季节性雨水收集罐共同使用），"
                    "与题干唯独依赖地下陶土管正面冲突，选 FALSE！"
                ),
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Commercial lowland grain varieties introduced during previous agricultural campaigns wilted rapidly whenever mountain rains arrived three weeks late. "
                    "Learning from those setbacks, villagers began to cultivate heat-tolerant quinoa strains that remained remarkably resilient amid prolonged water scarcity. "
                    "Deep taproots enabled the native plants to draw residual moisture from rocky subsoil layers throughout dry spells. "
                    "Harvest records confirmed stable household grain reserves across twelve participating hamlets."
                ),
                "evidencePhrase": "heat-tolerant quinoa strains that remained remarkably resilient amid prolonged water scarcity",
                "statement": "Heat-tolerant quinoa strains required less fertiliser than conventional mountain potato crops.",
                "answer": "NOT GIVEN",
                "step1Hint": "先定位第二句与第三句关于村民改种耐高温藜麦品系及其深主根吸水特性的描述，核查全文是否提及化肥用量或与马铃薯作物的对比。",
                "explanation": (
                    "教科书级『强加比较 + 未提及概念』NOT GIVEN！原文仅阐述『heat-tolerant quinoa strains that remained remarkably resilient amid prolonged water scarcity』及其深根吸水特性，"
                    "全文既未提及化肥（fertiliser）用量，更未将其与山地马铃薯作物做任何对比，选 NOT GIVEN！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "两年田间数据如今证实，地下陶土管灌溉对偏远社区而言是一种经济上可行的方案。",
                "grammarHint": "主语 Two-year field data + 谓语 now substantiate + that 宾语从句。",
                "chunks": [
                    "two-year field data",
                    "now substantiate that",
                    "buried clay-pipe irrigation",
                    "is an economically feasible solution",
                    "for remote communities",
                ],
                "distractorChunks": [
                    "catastrophic scarcity",
                    "unprecedented frosts",
                ],
                "fullSentence": "Two-year field data now substantiate that buried clay-pipe irrigation is an economically feasible solution for remote communities.",
            },
            {
                "kind": "reading_endurance_sprint",
                "title": "远洋经度测量之争与航海天文钟演进史 (The Quest for Maritime Longitude and Marine Chronometers)",
                "timeLimitSeconds": 1200,
                "attributionNote": "原创练习材料",
                "paragraphs": [
                    {
                        "label": "A",
                        "text": (
                            "For centuries, ocean navigators could determine their north-south latitude with reasonable confidence by measuring the noon sun's altitude or the height "
                            "of the Pole Star above the horizon. Calculating east-west longitude out of sight of land, however, defied Europe's finest mathematicians and cost thousands "
                            "of sailors their lives. Because Earth rotates fifteen degrees every hour, pinpointing longitude at sea required knowing the exact time at a reference home "
                            "port simultaneously with local solar noon aboard ship. Yet seventeenth-century pendulum clocks failed miserably on rolling wooden decks: ocean swells "
                            "disrupted pendulum swings, humid salt air corroded iron gears, and tropical heat expanded brass pendulums enough to throw calculations off by dozens of "
                            "nautical miles within days. Merchant captains were consequently forced to sail north or south to a target latitude first and then steer blindly east or west, "
                            "exposing slow cargo vessels to uncharted reefs and pirate ambushes along predictable sea lanes."
                        ),
                    },
                    {
                        "label": "B",
                        "text": (
                            "Following a catastrophic 1707 naval wreck off the Isles of Scilly in which four warships struck coastal rocks through longitudinal error, the British "
                            "Parliament passed the Longitude Act of 1714, offering an unprecedented £20,000 prize for any practical method accurate to within half a degree after a "
                            "West Indies voyage. University astronomers on the reigning Board of Longitude overwhelmingly favoured a celestial solution known as the lunar-distance "
                            "method. By charting the moon's rapid nightly motion against background stars and consulting exhaustive printed tables, a mathematically trained officer "
                            "could deduce Greenwich time—provided skies remained cloud-free and four hours of tedious spherical trigonometry contained zero arithmetic slips. "
                            "Whenever thick Atlantic overcast obscured the moon for a week at a stretch, even elite royal navigators reverted to guesswork with sandglasses and knotted log lines."
                        ),
                    },
                    {
                        "label": "C",
                        "text": (
                            "Self-taught Yorkshire carpenter John Harrison challenged this astronomical orthodoxy by insisting that a purely mechanical timekeeper could withstand "
                            "violent ocean voyages. Completed in 1735, his first sea clock, H1, weighed thirty-four kilograms and replaced gravity pendulums with two linked bar "
                            "balances connected by counter-oscillating helical springs so pitching ship motions cancelled each other out. To eliminate sticky lubricating oils that "
                            "thickened in cold Atlantic fogs, Harrison carved critical gear rollers from lignum vitae, a dense tropical hardwood that secretes its own natural resinous "
                            "grease. Sea trials to Lisbon impressed naval captains when Harrison corrected the flagship's dead-reckoning landfall by sixty miles, yet the perfectionist "
                            "craftsman himself remained dissatisfied with the bulky frame's sensitivity to sudden yawing turns."
                        ),
                    },
                    {
                        "label": "D",
                        "text": (
                            "Across two subsequent decades of painstaking workshop experimentation, Harrison tackled temperature drift—the subtlest bottleneck sabotaging metal "
                            "timekeepers. Warming weather lengthens steel balance springs and weakens their elasticity, causing ordinary watches to lose precious seconds each afternoon. "
                            "Harrison solved this thermal flaw by inventing the bimetallic compensation curb, bonding strips of brass and steel whose unequal expansion rates bent "
                            "automatically with temperature shifts to shorten or lengthen the active spring coil. Abandoning heavy clockwork altogether in 1759, he unveiled H4: "
                            "a silver pocket-style marine watch measuring barely thirteen centimetres across, jewelled with diamond pallets to minimise friction and wound daily by "
                            "a miniature maintaining-power spring that kept the escapement ticking steadily even while the key was turned."
                        ),
                    },
                    {
                        "label": "E",
                        "text": (
                            "When Harrison's son William sailed aboard HMS Deptford to Jamaica in November 1761 carrying H4, sceptics on the Board of Longitude predicted that "
                            "tropical humidity would ruin the miniature mechanism. Upon arrival at Port Royal eighty-one days later, however, H4 had lost merely five seconds—equivalent "
                            "to a longitudinal error of little more than one nautical mile across five thousand miles of open ocean. Astronomer Royal Nevil Maskelyne, an ardent champion "
                            "of lunar-distance tables, nevertheless disputed whether a single trial disproved lucky coincidence, demanding that Harrison dismantle H4 before independent "
                            "watchmakers and construct duplicate specimens before full prize money could be allocated. A second Barbados trial in 1764 confirmed accuracy three times "
                            "finer than Parliament's statutory threshold, yet bureaucratic wrangling persisted for nearly another decade."
                        ),
                    },
                    {
                        "label": "F",
                        "text": (
                            "Although King George III eventually intervened in 1773 to secure Harrison's remaining financial reward, early hand-crafted chronometers still cost "
                            "nearly a third as much as a small merchant brig. It was the streamlined escapement designs pioneered by watchmakers Thomas Earnshaw and John Arnold "
                            "during the 1780s that transformed marine chronometers from bespoke curiosities into affordable, standardised deck instruments assembled across London "
                            "and Liverpool workshops. By the mid-nineteenth century, ocean packets routinely carried three synchronized chronometers in gimballed mahogany boxes—allowing "
                            "captains to spot a faulty timepiece immediately—while lunar-distance sightings gradually faded into a backup training exercise."
                        ),
                    },
                ],
                "questions": [
                    {
                        "qId": "q1",
                        "subKind": "heading",
                        "paragraphLabel": "B",
                        "options": [
                            "How tropical hardwood rollers eliminated sticky clockwork lubricants",
                            "A parliamentary prize and the astronomers' preferred sky-based method",
                            "Royal intervention resolving a bitter financial dispute in 1773",
                            "Standardised workshop techniques lowering nineteenth-century watch prices",
                            "Why diamond pallets outperformed brass pendulums in Lisbon sea trials",
                        ],
                        "correctIndex": 1,
                        "explanation": "B 段前半段交代 1707 海难后英国议会设立 1714《经度法案》巨额奖金，后半段阐明经度委员会天文学家推崇的月距法及其阴天与繁琐计算局限，锁定第 2 项！",
                    },
                    {
                        "qId": "q2",
                        "subKind": "heading",
                        "paragraphLabel": "D",
                        "options": [
                            "Overcoming thermal expansion errors inside a compact marine watch",
                            "Why HMS Deptford lost its way approaching Port Royal in 1761",
                            "Comparing seventeenth-century Pole Star sightings with solar noon",
                            "Nevil Maskelyne's campaign to ban mechanical watches on warships",
                            "Using three gimballed mahogany boxes to detect faulty compasses",
                        ],
                        "correctIndex": 0,
                        "explanation": "D 段聚焦温度漂移这一最棘手瓶颈：哈里森发明黄铜与钢双金属温差补偿游丝夹，并于 1759 年制成仅 13 厘米宽、镶钻减摩的便携航海表 H4，精准对应第 1 项！",
                    },
                    {
                        "qId": "q3",
                        "subKind": "heading",
                        "paragraphLabel": "F",
                        "options": [
                            "Early pendulum failures caused by damp salt air and rolling decks",
                            "How Portuguese captains navigated to Lisbon without printed star tables",
                            "Design simplifications enabling widespread commercial chronometer adoption",
                            "Why merchant brigs abandoned Greenwich time during Pacific voyages",
                            "Mathematical flaws uncovered in spherical trigonometry manuals",
                        ],
                        "correctIndex": 2,
                        "explanation": "F 段先指出早期手工天文钟昂贵，随后强调 1780s Earnshaw 与 Arnold 的精简擒纵设计使其成为价格亲民的标准化航海仪器并在十九世纪商船普及，锁定第 3 项！",
                    },
                    {
                        "qId": "q4",
                        "subKind": "tfng",
                        "statement": "Seventeenth-century pendulum clocks kept highly accurate time on ocean voyages despite tropical heat.",
                        "answer": "FALSE",
                        "explanation": "A 段末句明确写道『Yet seventeenth-century pendulum clocks failed miserably on rolling wooden decks... tropical heat expanded brass pendulums enough to throw calculations off by dozens of nautical miles』，与题干正面相反，判 FALSE！",
                    },
                    {
                        "qId": "q5",
                        "subKind": "tfng",
                        "statement": "John Harrison earned a larger personal fortune from watch sales than Thomas Earnshaw did.",
                        "answer": "NOT GIVEN",
                        "explanation": "F 段提及乔治三世协助哈里森拿到剩余奖金，也提及 Earnshaw 改良擒纵机构使天文钟普及，但全文从未比较两人个人商业财富高低，判 NOT GIVEN！",
                    },
                    {
                        "qId": "q6",
                        "subKind": "tfng",
                        "statement": "During the 1761 voyage to Jamaica, H4 accumulated a time error of only five seconds over eighty-one days.",
                        "answer": "TRUE",
                        "explanation": "E 段第二句明确记录『Upon arrival at Port Royal eighty-one days later, however, H4 had lost merely five seconds』，数字与事实 100% 吻合，判 TRUE！",
                    },
                    {
                        "qId": "q7",
                        "subKind": "tfng",
                        "statement": "Mid-nineteenth-century merchant captains were fined by port authorities if they sailed with fewer than three chronometers.",
                        "answer": "NOT GIVEN",
                        "explanation": "F 段末句仅说明十九世纪中叶远洋邮船通常携带三台同步天文钟以便及时识别故障表『routinely carried three synchronized chronometers』，全文从未提及少带会被港口当局罚款，判 NOT GIVEN！",
                    },
                    {
                        "qId": "q8",
                        "subKind": "gap",
                        "wordLimit": "NO MORE THAN TWO WORDS",
                        "promptTemplate": "To avoid using oils that thickened in cold weather, Harrison shaped H1 gear rollers out of self-greasing [0].",
                        "acceptedAnswers": ["lignum vitae", "tropical hardwood"],
                        "explanation": "定位 C 段第三句『To eliminate sticky lubricating oils... Harrison carved critical gear rollers from lignum vitae, a dense tropical hardwood that secretes its own natural resinous grease』，填 lignum vitae 或同位语 tropical hardwood 均为二词原文原词！",
                    },
                    {
                        "qId": "q9",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Inside his compact 1759 marine watch H4, Harrison fitted [0] pallets to cut internal mechanical friction.",
                        "acceptedAnswers": ["diamond"],
                        "explanation": "定位 D 段末句『he unveiled H4: a silver pocket-style marine watch... jewelled with diamond pallets to minimise friction』，pallets 前直取材质原词 diamond！",
                    },
                    {
                        "qId": "q10",
                        "subKind": "gap",
                        "wordLimit": "ONE WORD ONLY",
                        "promptTemplate": "Nineteenth-century ocean ships stored three chronometers inside gimballed [0] cases to spot any defective instrument immediately.",
                        "acceptedAnswers": ["mahogany"],
                        "explanation": "定位 F 段末句『ocean packets routinely carried three synchronized chronometers in gimballed mahogany boxes』，cases 替换 boxes，gimballed 后直填木材原词 mahogany！",
                    },
                    {
                        "qId": "q11",
                        "subKind": "mcq",
                        "prompt": "What practical limitation hampered the lunar-distance method favoured by university astronomers?",
                        "options": [
                            "It worked only in northern latitudes where the Pole Star remained visible.",
                            "Printed star tables expired every month whenever ocean humidity rose.",
                            "It needed clear night skies and long error-free mathematical steps.",
                            "Naval officers refused to carry brass telescopes aboard wooden warships.",
                        ],
                        "correctIndex": 2,
                        "explanation": "定位 B 段『provided skies remained cloud-free and four hours of tedious spherical trigonometry contained zero arithmetic slips』（前提是夜空无云且四小时繁琐球面三角计算零失误），锁定第 3 项！",
                    },
                    {
                        "qId": "q12",
                        "subKind": "mcq",
                        "prompt": "How did Harrison's bimetallic compensation curb counteract warmer weather at sea?",
                        "options": [
                            "It released natural hardwood resin to cool overheated iron gear teeth.",
                            "It sealed the silver watch case against humid Caribbean salt breezes.",
                            "It disconnected the balance spring whenever midday deck heat peaked.",
                            "It used unequal metal expansion to adjust active spring length.",
                        ],
                        "correctIndex": 3,
                        "explanation": "定位 D 段第三句『bonding strips of brass and steel whose unequal expansion rates bent automatically with temperature shifts to shorten or lengthen the active spring coil』，第 4 项完美同义改写！",
                    },
                    {
                        "qId": "q13",
                        "subKind": "mcq",
                        "prompt": "How did Astronomer Royal Nevil Maskelyne react to H4's performance on the 1761 Jamaica voyage?",
                        "options": [
                            "He questioned whether one successful trip ruled out chance and demanded replicas.",
                            "He immediately awarded Harrison the full twenty-thousand-pound parliamentary prize.",
                            "He abandoned his lunar-distance tables and ordered chronometers for every brig.",
                            "He accused William Harrison of altering Port Royal harbour logs after landing.",
                        ],
                        "correctIndex": 0,
                        "explanation": "定位 E 段末句：Maskelyne『disputed whether a single trial disproved lucky coincidence, demanding that Harrison dismantle H4... and construct duplicate specimens before full prize money could be allocated』，对应第 1 项！",
                    },
                ],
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
        "star3Homework": "通关听力拼写「旅游与交通 / 场馆导览」方位地图词 + 完成 3 套平面地图听音锁位",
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
                        "继续停留在北边 A 馆位置不动，顺着北侧边界继续往上方搜寻",
                        "不必理会这句过渡语，直接在北边 A 馆隔壁就近挑一个空框填上",
                        "立刻把笔尖移回地图上的 Reception 基准点重新出发",
                    ],
                    "correctIndex": 2,
                    "why": "地图题 80% 的连环崩盘都是因为漏听了 `return to / back at / starting again from...` 起点重置信号！笔尖跟着移回 Reception（接待处），永远不迷路。",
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
                        "选择位于图书馆同侧且紧挨隔壁北边的 A 房间",
                        "选择与图书馆隔着中央走廊正对着的右侧 B 房间",
                        "两间都不选，应当去走廊最南端大门入口处寻找",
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
                        "at the end of the straight path",
                        "right on the bend in the path",
                        "in the centre of the lily pond",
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
                {"text": "Welcome to Riverside Botanical Gardens, everyone, and thank you for joining our Saturday morning orientation walk!", "grammarRole": "normal"},
                {"text": "Right here inside the south main entrance,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "weekend visitors", "grammarRole": "subject"},
                {"text": "can collect", "grammarRole": "verb"},
                {"text": "waterproof trail maps and audio headsets", "grammarRole": "object"},
                {"text": "at our renovated timber reception counter", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reception"},
                {"text": "before heading outdoors.", "grammarRole": "modifier"},
                {"text": "If you walk straight north down the covered glass corridor,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "corridor"},
                {"text": "you", "grammarRole": "subject"},
                {"text": "will emerge", "grammarRole": "verb"},
                {"text": "onto a sunlit gravel terrace beside our circular lily pond,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "circular"},
                {"text": "which feeds rainwater gently into the lower reed beds.", "grammarRole": "modifier"},
                {"text": "Look to your right first:", "grammarRole": "normal"},
                {"text": "the heated tropical orchid house", "grammarRole": "subject"},
                {"text": "sits", "grammarRole": "verb"},
                {"text": "immediately adjacent to the stone tool shed", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "along the eastern boundary wall, so wheelchair users can enter without climbing any steps.", "grammarRole": "modifier"},
                {"text": "From the lily pond, continue north along the chestnut avenue", "grammarRole": "verb"},
                {"text": "until you reach the main junction", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "junction"},
                {"text": "where the oak woodland trail crosses the millstream.", "grammarRole": "modifier"},
                {"text": "Right there on the grassy bend,", "grammarRole": "modifier"},
                {"text": "our open-sided bamboo tea pavilion", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "pavilion"},
                {"text": "stands", "grammarRole": "verb"},
                {"text": "directly opposite the restored eighteenth-century watermill", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "opposite"},
                {"text": "across the footbridge.", "grammarRole": "modifier"},
                {"text": "Now, if you return to the reception desk later this afternoon,", "grammarRole": "modifier"},
                {"text": "a narrow cedar path branching west", "grammarRole": "subject"},
                {"text": "leads", "grammarRole": "verb"},
                {"text": "past the children's sensory lawn toward our quiet medicinal herb courtyard before the gates close at six.", "grammarRole": "modifier"},
            ],
            "fullZhTranslation": (
                "欢迎各位来到河畔植物园，感谢参加我们周六上午的导览漫步！就在南侧正门入口里面，周末游客可以在我们翻新过的木质接待前台领取防水步道地图与语音导览耳机，然后再前往户外。"
                "如果您沿着有顶棚的玻璃长廊一直往北走，出来就会踏上一处阳光充足的碎石露台，旁边是我们的圆形睡莲池，池水将雨水缓缓注入低处的芦苇湿地。"
                "请先往右手边看：恒温热带兰花馆沿着东侧围墙紧挨着石砌工具棚隔壁，方便轮椅访客无需攀爬任何台阶即可入内。"
                "从睡莲池出发，沿着栗树林荫道继续往北走，直到抵达橡树林步道横跨磨坊溪流的主岔路口；就在那片草坪弯道处，我们四面敞开的竹制茶亭隔着小木桥坐落在修复后的十八世纪老水车正对面。"
                "此外，如果您今天下午晚些时候回到接待前台，向西分岔的一条狭窄雪松小径会经过儿童感官草坪通往安静的药用香草庭院，园区大门将于六点关闭。"
            ),
            "comprehensionCheck": {
                "question": "根据导游的方位描述，『新建的兰花馆（new orchid house）』和『竹制茶亭（bamboo tea pavilion）』分别位于哪里？",
                "options": [
                    "兰花馆在东侧紧挨着工具棚隔壁，茶亭在北边主岔路口且正对着老水车",
                    "兰花馆在北边主岔路口正对着老水车，茶亭在正门入口翻新接待台里面",
                    "兰花馆坐落在圆形睡莲池的正中央，茶亭位于玻璃长廊南侧紧邻工具棚",
                ],
                "correctIndex": 0,
                "explanation": (
                    "抓准两组黄金定位词伙：orchid house 对应 `adjacent to the tool shed on your east side`（东侧紧挨着工具棚）；"
                    "bamboo tea pavilion 对应 `at the main junction... directly opposite the old watermill`（北边主岔路口正对老水车）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心地图题方位描述同义四连配",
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
                "phoneticTip": "连读与失爆提醒：空前形容词尾音 /n/ 会与第一空词首元音发生紧密辅元连读；后半句『straight down』中词尾 /t/ 遇到 /d/ 失去爆破不吐气，只留短暂阻音便直接滑向 down！",
                "speakText": "Starting from the main entrance, walk straight down the glass corridor until you pass the pond.",
                "template": "Starting from the main [0], walk straight down the glass [1] until you pass the pond.",
                "expectedWords": ["entrance", "corridor"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "同音合并与弱读提醒：『right on』辅元连读为 /raɪtɒn/；第二空词尾爆破音 /t/ 与其后介词『to』词首 /t/ 在语流中合二为一，且『to』弱读为轻短的 /tə/，听音时注意辨识词尾不完全爆破！",
                "speakText": "The wooden tea pavilion stands right on the bend, immediately adjacent to the rose garden.",
                "template": "The wooden tea [0] stands right on the bend, immediately [1] to the rose garden.",
                "expectedWords": ["pavilion", "adjacent"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法槽位预判：空前有定冠词『the』、空后接『of + 两条步道名称』，锁定单数可数地形名词槽位，听音抓取表示两路汇合处的单数名词：",
                "contextBefore": "Walk past the circular lily pond until you reach the",
                "contextAfter": "of the pine trail and the river path.",
                "answers": ["junction"],
                "speakText": "Walk past the circular lily pond until you reach the junction of the pine trail and the river path.",
            },
            {
                "kind": "map_labelling",
                "title": "Part 2 室外园区地图方位标注（河畔植物园改造导览）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Good morning! Before you explore Riverside Gardens on your own, let's orient ourselves on your visitor map starting at the Main Entrance on the south edge.",
                    },
                    {
                        "speaker": "B",
                        "text": "We're looking for the new Orchid House first—is that near the Reception desk just inside the south gate?",
                    },
                    {
                        "speaker": "A",
                        "text": "Very close! Step north from the Main Entrance to Reception, then look east past the Tool Shed: the glass Orchid House sits immediately adjacent to the Tool Shed on the eastern boundary.",
                    },
                    {
                        "speaker": "B",
                        "text": "Got it. And where did you relocate the Bamboo Tea Pavilion and the Medicinal Herb Garden?",
                    },
                    {
                        "speaker": "A",
                        "text": "From Reception, walk straight north past the Circular Pond right to the northern edge of the park—the Bamboo Tea Pavilion stands directly north of the Circular Pond. Finally, back at the Main Entrance, follow the southern path all the way into the south-west corner for the Medicinal Herb Garden.",
                    },
                ],
                "grid": {
                    "cols": 5,
                    "rows": 5,
                    "landmarks": [
                        {"label": "Main Entrance", "x": 2, "y": 4},
                        {"label": "Reception", "x": 2, "y": 3},
                        {"label": "Tool Shed", "x": 3, "y": 3},
                        {"label": "Circular Pond", "x": 2, "y": 1},
                        {"label": "Old Watermill", "x": 0, "y": 1},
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
                    {
                        "place": "Orchid House",
                        "answerLetter": "B",
                        "explanation": "从南侧 Main Entrance (2,4) 往北走到 Reception (2,3)，向东越过 Tool Shed (3,3)，『immediately adjacent to the Tool Shed on the eastern boundary』精准锁定东侧紧邻槽位 [B] (4,3)！",
                    },
                    {
                        "place": "Bamboo Tea Pavilion",
                        "answerLetter": "E",
                        "explanation": "从 Reception 一直往北走过 Circular Pond (2,1) 抵达最北端，『stands directly north of the Circular Pond』锁定正北顶格 [E] (2,0)！",
                    },
                    {
                        "place": "Medicinal Herb Garden",
                        "answerLetter": "F",
                        "explanation": "听清起点重置口令『back at the Main Entrance』，沿南侧小路走到最西南角『into the south-west corner』，精准锁定左下角 [F] (0,4)！",
                    },
                ],
            },
            {
                "kind": "map_labelling",
                "title": "Part 2 室内展馆平面图听音锁位（大学自然历史馆一层）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Welcome to the volunteer briefing for the Natural History Museum's reopened ground floor. Let's start right at the Main Entrance in the middle of the south wall.",
                    },
                    {
                        "speaker": "B",
                        "text": "Where should we direct school groups to leave their heavy backpacks and wet umbrellas when they arrive?",
                    },
                    {
                        "speaker": "A",
                        "text": "Just north of the Main Entrance is the Ticket Desk; the new Cloakroom is immediately adjacent to the Ticket Desk on its west side, before you enter the Central Corridor.",
                    },
                    {
                        "speaker": "B",
                        "text": "That's convenient. What about the open-view Marine Fossil Lab and the Children's Discovery Room?",
                    },
                    {
                        "speaker": "A",
                        "text": "Walk straight north through the Central Corridor and head right into the far north-east corner of the floor for the Marine Fossil Lab. Then, back at the Main Entrance, go east past the Gift Shop—the Children's Discovery Room occupies the south-east corner right next door to the Gift Shop.",
                    },
                ],
                "grid": {
                    "cols": 5,
                    "rows": 5,
                    "landmarks": [
                        {"label": "Main Entrance", "x": 2, "y": 4},
                        {"label": "Ticket Desk", "x": 2, "y": 3},
                        {"label": "Central Corridor", "x": 2, "y": 2},
                        {"label": "Gift Shop", "x": 3, "y": 4},
                        {"label": "Lecture Theatre", "x": 0, "y": 0},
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
                    {
                        "place": "Cloakroom",
                        "answerLetter": "A",
                        "explanation": "由南门 Main Entrance (2,4) 北上一步到 Ticket Desk (2,3)，『immediately adjacent to the Ticket Desk on its west side』锁定西侧紧邻槽位 [A] (1,3)！",
                    },
                    {
                        "place": "Marine Fossil Lab",
                        "answerLetter": "D",
                        "explanation": "穿过 Central Corridor (2,2) 向北并拐入东北角『the far north-east corner of the floor』，一秒锁死右上角 [D] (4,0)！",
                    },
                    {
                        "place": "Children's Discovery Room",
                        "answerLetter": "F",
                        "explanation": "起点重置回 Main Entrance (2,4)，往东越过 Gift Shop (3,4) 进入东南角『occupies the south-east corner right next door to the Gift Shop』，锁定右下角 [F] (4,4)！",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "从正门入口出发，竹制茶亭坐落在老水车的正对面、紧挨着玫瑰园。",
                "grammarHint": "Starting from... 分词起点短语 + 主谓 stands directly opposite A + and adjacent to B。",
                "chunks": [
                    "starting from the main entrance,",
                    "the bamboo tea pavilion",
                    "stands directly opposite",
                    "the old watermill",
                    "and adjacent to the rose garden",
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
        "star3Homework": "通关听力拼写「文体场馆与求职办事」场景核心词 + 完成表格与流程图连续听写 3 套",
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
                        "看清空前印有 an initial 已接住元音，只需紧抓后面的单数付款类名词",
                        "因为句中出现了不定冠词 an，空格首字母必须严格限定为元音字母开头的单词",
                        "直接把同行左列已知格里的形容词 silver 原封不动抄写进右侧第三列空格内",
                    ],
                    "correctIndex": 0,
                    "why": "超级细节防坑！很多同学看到 `an` 以为答案首字母必须元音，却没看清 `an` 后面已经印着元音开头的 `initial` 了！空格本身填辅音开头的单数名词 `deposit / fee` 完全合法！",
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
                        "packaging",
                        "crushed",
                        "filter",
                    ],
                    "correctIndex": 2,
                    "why": "subsequent stage 切入 Step 3，a magnetic 后锁定单数器械名词 filter；利用下一框已知词 packaging 做下界护栏，可防止看串行误抄 packaging 或填错过去分词 crushed！",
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
                    "question": "听力高频词『宣传小册子』读作 /ˈbrəʊʃə(r)/，它的唯一正确英文拼写是？",
                    "options": [
                        "broshure",
                        "brochure",
                        "broucher",
                    ],
                    "correctIndex": 1,
                    "why": "`brochure`（宣传册）是雅思听力表格题排名前十的高频易错拼写词！记住 `bro + chure`，法语词根 `ch` 发 `/ʃ/` 音（与 machine / chef 同理），切勿按发音瞎拼成 sh 或颠倒元音！",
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
                {"text": "Good afternoon, engineering trainees, and welcome to our regional cullet recovery plant!", "grammarRole": "normal"},
                {"text": "Before municipal collection trucks arrive at the loading bay,", "grammarRole": "modifier"},
                {"text": "commercial suppliers", "grammarRole": "subject"},
                {"text": "must register", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "register"},
                {"text": "each pallet container's exact dimension", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dimension"},
                {"text": "on our digital portal and pay a refundable twenty-pound crate deposit,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "exactly as outlined in the safety brochure", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "brochure"},
                {"text": "mailed out last Tuesday.", "grammarRole": "modifier"},
                {"text": "Let's trace the five-step processing flow-chart on your clipboard.", "grammarRole": "normal"},
                {"text": "First, once bottles tip onto the vibrating rubber belt,", "grammarRole": "modifier"},
                {"text": "high-speed optical cameras", "grammarRole": "subject"},
                {"text": "inspect", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "inspect"},
                {"text": "incoming glass", "grammarRole": "object"},
                {"text": "by colour and trigger air jets that blow opaque ceramic fragments off the line.", "grammarRole": "modifier"},
                {"text": "In the subsequent stage,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsequent"},
                {"text": "lightweight hammers", "grammarRole": "subject"},
                {"text": "crush sorted bottles into smooth pea-sized cullet, which then tumbles through", "grammarRole": "verb"},
                {"text": "a rotating magnetic steel filter", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "filter"},
                {"text": "designed to trap aluminium rings and tin bottle lids.", "grammarRole": "modifier"},
                {"text": "After a hot-water rinse removes paper glue,", "grammarRole": "modifier"},
                {"text": "rotary kilns dry the granules completely", "grammarRole": "verb"},
                {"text": "prior to moisture-proof cardboard packaging", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "packaging"},
                {"text": "for shipment back to local beverage bottle furnaces.", "grammarRole": "modifier"},
                {"text": "Finally, fork-lift crews stack sealed cartons onto barcoded wooden pallets in the south warehouse,", "grammarRole": "normal"},
                {"text": "where quality supervisors weigh random samples every two hours to confirm zero moisture contamination.", "grammarRole": "modifier"},
                {"text": "Any supplier whose load passes three consecutive monthly audits receives an automatic refund of the initial crate fee within five working days.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "工程实训生们下午好，欢迎来到我们的区域碎玻璃回收厂！在市政收集卡车抵达装卸月台之前，商业供应商必须先在我们的数字门户网站上登记每个托盘箱的精确尺寸，"
                "并按照上周二寄出的安全宣传册中所列的规定支付二十英镑的可退还周转箱押金。下面请顺着你们写字夹板上的五步工序流程图往下看："
                "首先，一旦玻璃瓶倾倒在振动橡胶传送带上，高速光学摄像头便会按颜色检查运入的玻璃，并触发高压气喷嘴将不透明陶瓷碎片吹离流水线。"
                "在随后的阶段中，轻型破碎锤将分选后的瓶子敲碎成豌豆大小的平滑碎玻璃，接着滚过一道专门用于拦截铝圈与马口铁瓶盖的旋转磁性钢制过滤器。"
                "经热水漂洗去除纸标胶水后，回转窑会将颗粒彻底烘干，最后进入防潮纸板包装工序，运回本地饮料制瓶熔炉。"
                "随后，叉车班组将密封纸箱码放到南库房带条形码的木托盘上，质检主管每两小时随机抽样称重以确认零水分污染；凡是连续三次通过月度抽检的供应商，均可在五个工作日内自动获退初期的周转箱押金。"
            ),
            "comprehensionCheck": {
                "question": "流程图填空：Step 1『Optical cameras check bottles for ceramics』 ➔ Step 2『Metal lids caught by a rotating steel ____』 ➔ Step 3『Cardboard packaging』。Step 2 应填？",
                "options": [
                    "brochure",
                    "filter",
                    "deposit",
                ],
                "correctIndex": 1,
                "explanation": (
                    "借助 Step 1 的 `ceramics` 与 Step 3 的 `packaging` 上下夹击，顺着 `In the subsequent stage`（traps 替换 caught）直接锁死 `a rotating steel filter`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心流程图与表格表头同义四连配",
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
                "phoneticTip": "连读与弱读提醒：『pass through a』在自然语流中连读为 /pɑːs θruː ə/，不定冠词弱读为 /ə/；后半句『before entering』在元音间常产生轻微连音过渡 /r/，注意听辨词尾轻读音节！",
                "speakText": "Once crushed, the glass fragments pass through a fine filter before entering the packaging unit.",
                "template": "Once crushed, the glass fragments pass through a fine [0] before entering the [1] unit.",
                "expectedWords": ["filter", "packaging"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "表格物品名词预判：空前有不定冠词加修饰语『a printed welcome』，空后接地点状语，语法槽位锁定单数可数物品名词：",
                "contextBefore": "Every visitor who registers online receives a printed welcome",
                "contextAfter": "at the museum gate.",
                "answers": ["brochure"],
                "speakText": "Every visitor who registers online receives a printed welcome brochure at the museum gate.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "工序顺序词听辨：空前有定冠词『the』、空后紧跟名词『stage』，语法槽位锁定形容词定语，听音捕捉推进下一工序的路标词：",
                "contextBefore": "Once the clay cools down, technicians glaze the tiles during the",
                "contextAfter": "stage of production.",
                "answers": ["subsequent"],
                "speakText": "Once the clay cools down, technicians glaze the tiles during the subsequent stage of production.",
            },
            {
                "kind": "gap_completion",
                "title": "Part 2/3 工序流程图原词听写（再生玻璃瓶分拣线）",
                "variant": "flowchart",
                "source": "listening",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Let's walk through the three core stages on your glass-recycling flow-chart before we put on ear defenders.",
                    },
                    {
                        "speaker": "B",
                        "text": "Right—Step 1 mentions optical cameras scanning the conveyor belt. What fault are they looking for?",
                    },
                    {
                        "speaker": "A",
                        "text": "They inspect every bottle by transparency so compressed air jets can eject broken ceramics before crushing begins.",
                    },
                    {
                        "speaker": "B",
                        "text": "Makes sense. And once the bottles are crushed in the subsequent stage, how do you get rid of metal bottle caps?",
                    },
                    {
                        "speaker": "A",
                        "text": "The crushed granules pass through a rotating magnetic filter that pulls out steel and tin lids, and finally warm air dries the clean glass prior to cardboard packaging.",
                    },
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "Step 1: Optical scanners check incoming bottles and air jets remove broken [0].\n"
                    "↓\n"
                    "Step 2: Crushed granules pass through a rotating magnetic [1] to extract metal lids.\n"
                    "↓\n"
                    "Step 3: Warm air dries clean glass prior to cardboard [2]."
                ),
                "answers": [["ceramics"], ["filter"], ["packaging"]],
                "explanation": (
                    "第 1 空听 Step 1 动作『eject broken ceramics』对齐 remove broken ____，填复数名词 ceramics；"
                    "第 2 空顺着推进路标『in the subsequent stage』抓『a rotating magnetic filter』，填单数器械名词 filter；"
                    "第 3 空顺着收尾路标『finally... prior to cardboard packaging』，填不可数工序名词 packaging（注意中间是 a：pack-ag-ing）！"
                ),
            },
            {
                "kind": "gap_completion",
                "title": "Part 1/2 表格横纵坐标听写（社区手工坊周末报名表）",
                "variant": "table",
                "source": "listening",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Hello, Community Craft Studios. Are you calling to register for our autumn weekend workshops?",
                    },
                    {
                        "speaker": "B",
                        "text": "Yes, please! I'm comparing the Weekend Pottery and Timber Carving rows on your website table. Is there an upfront fee for Pottery?",
                    },
                    {
                        "speaker": "A",
                        "text": "Tuition itself is covered by council grants, though Pottery learners must pay a refundable deposit of fifteen pounds for locker keys.",
                    },
                    {
                        "speaker": "B",
                        "text": "Fair enough. What about Timber Carving—if I register online by Friday, do I need to bring my own safety rules sheet?",
                    },
                    {
                        "speaker": "A",
                        "text": "No need; everyone who books online collects a printed safety brochure at the studio gate. Just note on the bottom row for Kiln Firing that your maximum sculpture width is 40 centimetres so pieces fit safely onto our shelves.",
                    },
                ],
                "wordLimit": "ONE WORD AND/OR A NUMBER",
                "template": (
                    "Workshop | Booking Requirement | Studio Note\n"
                    "Weekend Pottery | Pay a refundable [0] of £15 | Locker key issued on arrival\n"
                    "Timber Carving | Register online by Friday | Collect printed safety [1] at gate\n"
                    "Kiln Firing | Check sculpture dimensions | Maximum width allowed: [2] cm"
                ),
                "answers": [["deposit"], ["brochure"], ["40", "forty"]],
                "explanation": (
                    "横向借助左列报幕词跳行锁位：第 1 空听到『Weekend Pottery』与『fifteen pounds』夹出单数名词 deposit（押金）；"
                    "第 2 空听到『Timber Carving』与『printed safety』抓出高频易错拼写词 brochure（宣传册，ch 发 /ʃ/）；"
                    "第 3 空跳到『Kiln Firing』行，空后已印单位 cm，直接填数字 40！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在进行纸板包装之前，光学摄像头会仔细检查每个瓶子，并在随后的阶段过滤杂质。",
                "grammarHint": "Prior to... 时间介词短语前置 + 主句并列谓语 carefully inspect... and filter...",
                "chunks": [
                    "prior to cardboard packaging,",
                    "optical cameras",
                    "carefully inspect each bottle",
                    "and filter impurities",
                    "in the subsequent stage",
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
    # L4.3 (Order 35) — 听力同义转换核心密码：题干与原音的「同义改写」与「释义解释」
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
        "arenaJumpModule": "paraphrase",
        "star3Homework": "通关同义替换快反舱：听力核心单元 1~2 + 盲听跟打 30 组题干-原音转换句",
        "slides": [
            {
                "slideId": "L4.3_s1",
                "badge": "核心方法 1/3",
                "headline": "揭开听力漏填真相：你死等卷面那个词，录音却换了一句大白话！",
                "explanation": (
                    "新手做听力填空最大的痛苦：『我一直在等卷面上的 `a lack of ____`，结果整段播完了也没听见 `lack`！』"
                    "因为剑桥听力 **核心考点词铁律**是：卷面印书面浓缩词，录音故意说口语同义词或整句解释！"
                    "卷面印 `due to a lack of ____` ➔ 耳机里读的是 `because we're facing a severe shortage of instructors`！"
                    "只有提前知道 `lack` 在耳机里可能变成 `shortage / not enough`，你才能瞬间扑住后面的答案 `instructors`！"
                ),
                "visualExample": {
                    "sentence": "Weekend climbing classes were postponed because the centre faced an unexpected shortage of certified coaches.",
                    "highlights": [
                        {
                            "text": "were postponed",
                            "role": "verb",
                            "label": "高频转换 1（被推迟延期 ⇄ 音频常说 were put back / delayed）",
                        },
                        {
                            "text": "because",
                            "role": "signal",
                            "label": "因果对齐点（对应卷面 due to / owing to）",
                        },
                        {
                            "text": "an unexpected shortage of",
                            "role": "object",
                            "label": "高频转换 2（意料之外的短缺 ⇄ 卷面常印 a sudden lack of）",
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
                        "postponed",
                        "certified",
                        "unexpected",
                    ],
                    "correctIndex": 0,
                    "why": "一句短短的听力原音连埋三处 同义转换：`postponed ⇄ delayed`（推迟延期）、`shortage ⇄ lack`（短缺）、`certified ⇄ qualified`（有资质的），看穿这三层外壳，答案 `coaches` 手到擒来！",
                },
            },
            {
                "slideId": "L4.3_s2",
                "badge": "核心方法 2/3",
                "headline": "听力核心头号变形：『一个高冷形容词 ⇄ 一整句口语大白话释义』！",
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
                            "label": "核心免费王牌词（免费赠送的 ⇄ 卷面印 provided free of charge / no extra fee）",
                        },
                        {
                            "text": "whereas",
                            "role": "signal",
                            "label": "对比转折路标",
                        },
                        {
                            "text": "is mandatory",
                            "role": "signal",
                            "label": "核心强制王牌词（强制性的 ⇄ 音频常解释为 everyone has to take part）",
                        },
                    ],
                    "zhTranslation": "初学者的安全头盔是免费提供的，而参加十分钟的安全简报则是强制性的。",
                },
                "quickCheck": {
                    "question": "卷面笔记印着：『Items provided at no extra cost: towels and safety ____』。耳机里读出上面例句，哪处表达提示你头盔是『at no extra cost』？",
                    "options": [
                        "the ten-minute briefing",
                        "attending is mandatory",
                        "helmets are complimentary",
                    ],
                    "correctIndex": 2,
                    "why": "`complimentary`（免费赠送的，注意中间字母是 i；mandatory 则是强制必须参加的）在酒店、航空、健身房场景出场率极高！一听见 `/ˌkɒmplɪˈmentri/` 大脑立刻弹出 `= FREE / at no extra cost`，稳稳填出 `helmets`！",
                },
            },
            {
                "slideId": "L4.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "听力核心二号变形：主动变被动 & 否定词换禁止动词！",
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
                            "label": "核心禁止动词（严格禁止 ⇄ 卷面常印 are not permitted / no... allowed）",
                        },
                        {
                            "text": "glass bottles",
                            "role": "object",
                            "label": "被禁止的物品答案词",
                        },
                        {
                            "text": "crews renovate",
                            "role": "verb",
                            "label": "核心翻新动词（施工队翻新整修 ⇄ refurbish / upgrade）",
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
                        "glass bottles",
                        "bottles",
                        "prohibit",
                    ],
                    "correctIndex": 1,
                    "why": "两大考场细节满分合体：① 听懂 `prohibit ⇄ are not permitted` 主动变被动否定（填动词 prohibit 词性不符）；② 看清空前已印 `glass`，若写 `glass bottles` 既超字数又重复抄写，必须只填复数原词 `bottles`！",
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
                {"text": "Good morning, Westside Leisure members, and welcome to our autumn facility update!", "grammarRole": "normal"},
                {"text": "Because structural contractors", "grammarRole": "connector"},
                {"text": "need six weeks to renovate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "renovate"},
                {"text": "the timber beams supporting our main pool roof,", "grammarRole": "object"},
                {"text": "the committee has decided to postpone", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "postpone"},
                {"text": "our popular annual swimming gala", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "annual"},
                {"text": "from late September until the third weekend of November.", "grammarRole": "modifier"},
                {"text": "Across the aquatics wing, we also face", "grammarRole": "verb"},
                {"text": "a temporary qualified lifeguard shortage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "shortage"},
                {"text": "after university helpers returned to campus,", "grammarRole": "modifier"},
                {"text": "leaving two weekday evening posts vacant", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vacant"},
                {"text": "until recruitment interviews conclude next Thursday.", "grammarRole": "modifier"},
                {"text": "Meanwhile,", "grammarRole": "connector"},
                {"text": "fifteen-minute weight-room inductions", "grammarRole": "subject"},
                {"text": "remain strictly mandatory", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "mandatory"},
                {"text": "for all first-time newcomers before magnetic entry wristbands are activated,", "grammarRole": "modifier"},
                {"text": "though digital hallway lockers and cotton hand towels are completely complimentary", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "complimentary"},
                {"text": "during your first month.", "grammarRole": "modifier"},
                {"text": "Finally, please note that updated safety bylaws", "grammarRole": "subject"},
                {"text": "strictly prohibit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "prohibit"},
                {"text": "dark-soled outdoor running shoes and glass drink bottles anywhere on the maple badminton courts.", "grammarRole": "object"},
                {"text": "Members who forgot non-marking indoor trainers", "grammarRole": "subject"},
                {"text": "may borrow clean canvas shoes from the front desk at no extra charge upon showing a valid photo card.", "grammarRole": "verb"},
                {"text": "During the six-week pool closure, your membership pass also grants unlimited off-peak lap swimming at Eastgate Municipal Baths two bus stops down River Road.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "西区康体中心的会员们早上好，欢迎收听我们的秋季场馆动态更新！由于结构施工承包商需要六周时间翻新支撑主泳池屋顶的木梁，"
                "委员会决定将备受欢迎的一年一度游泳盛会从九月下旬推迟至十一月第三个周末。在水上运动馆一侧，随着大学生兼职人员返校上课，"
                "我们还面临持证救生员的临时短缺，导致两个工作日晚班岗位空缺，直至下周四招聘面试结束。与此同时，所有首次入会的新成员在激活磁吸门禁手环前，"
                "仍必须强制参加十五分钟的力量房入门安全培训；不过首月内走廊电子储物柜与棉质擦手毛巾均完全免费提供。"
                "最后请留意，更新后的安全管理细则严禁穿深色底室外跑鞋或携带玻璃饮料瓶进入枫木羽毛球场任何区域。忘带无痕室内球鞋的会员凭有效照片会员卡可在前台免费借用干净帆布鞋；在泳池闭馆施工的六周期间，您的会员卡还可在沿河路仅隔两站公交的东门市政泳池享受不限次错峰畅游。"
            ),
            "comprehensionCheck": {
                "question": "假如卷面大纲印着：『Yearly swim competition put back to ____ due to roof refurbishment』，对应上文应填？",
                "options": [
                    "November",
                    "shortage",
                    "newcomers",
                ],
                "correctIndex": 0,
                "explanation": (
                    "一句话连环四组听力核心同义转换：`Yearly ⇄ annual`、`swim competition ⇄ swimming gala`、`put back ⇄ postpone`、`refurbishment ⇄ renovate`，月份专名 `November` 稳稳入袋！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心卷面题干 ⇄ 耳机口语释义四连配（第一组）",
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
                "title": "听力核心卷面题干 ⇄ 耳机口语释义四连配（第二组）",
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
                "phoneticTip": "重音与弱读提醒：第一空为首音节重读的四音节形容词，后半音节元音均弱化为央元音 /ə/；第二空主重音落在第三音节，词中弱读元音极易与相近同音词混淆，注意结合语境重音听辨！",
                "speakText": "Safety induction is mandatory for new climbers, and lockers are complimentary during your first visit.",
                "template": "Safety induction is [0] for new climbers, and lockers are [1] during your first visit.",
                "expectedWords": ["mandatory", "complimentary"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "同义替换槽位预判：空前有不定冠词加形容词『an unexpected』、空后接『of + 复数名词』，对应卷面『lack of』结构，锁定单数可数名词槽位：",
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
                    "we must postpone",
                    "the annual swimming gala",
                    "while contractors",
                    "renovate",
                    "the indoor changing rooms",
                ],
                "distractorChunks": [
                    "vacant shortages",
                    "strictly prohibited",
                ],
                "fullSentence": "We must postpone the annual swimming gala while contractors renovate the indoor changing rooms.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力核心同义替换词表", "complimentary mandatory postpone 雅思听力"],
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
        "star3Homework": "通关同义替换快反舱：听力核心单元 3 + 完成单选原词诱饵排雷特训",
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
                        "因为整段录音自始至终压根没有念出 ticket prices 这组原词，属于无中生有的无关干扰",
                        "因为 parking 在句子最末尾才出现，做听力单选只要无脑勾选录音里最后念到的那个名词即可",
                        "该词前面挂着过去预期词 initially worried，转折词 yet 后才揭晓真正难题是车位不足",
                    ],
                    "correctIndex": 2,
                    "why": "记住剑桥听力单选第一定律：紧跟在 `We initially assumed / At first / People expected...` 后面的原词选项，99% 是用来钓急性子考生的炮灰诱饵！",
                },
            },
            {
                "slideId": "L4.4_s2",
                "badge": "核心方法 2/3",
                "headline": "为什么『原词一字不差重现』的选项往往是死坑？",
                "explanation": (
                    "很多基础薄弱的同学做听力单选靠『抓耳熟原词』——听到耳机里清清楚楚念出了 B 选项里的 `advertising budget`，大喜过望秒选 B，结果全错！"
                    "考官的设计逻辑是：**错误选项故意原词重现 + 配上否定/过去时/假假设（`wasn't an issue / had we not...`）；正确选项绝不读卷面原词，而是换一身 同义马甲**（卷面写 `unexpected popularity`，音频读 `visitor numbers caught everyone completely off guard`）！"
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
                            "label": "释义转换（家庭参观人数超出所有预期）",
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
                    "question": "题干问：『What caught the exhibition staff by surprise?』听到上面例句时应选哪一项？",
                    "options": [
                        "An unexpected surge in family visitors",
                        "Heavy overspending on the advertising",
                        "Gallery staff refusing weekend shifts",
                    ],
                    "correctIndex": 0,
                    "why": "听见 `advertising budget` 沉住气听完谓语 `stayed within limits`（没超支，排除广告超支干扰项）；紧接着转折后 `exceeded every forecast, catching staff off guard` 同义换装稳稳命中首项！",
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
                        "Updating all the visual charts on their presentation slides",
                        "Organising the recorded sound files so they can be searched",
                        "Recording several brand-new interviews with museum curators",
                    ],
                    "correctIndex": 1,
                    "why": "`Instead of / Rather than` 后面的动作（修改幻灯片）直接判出局；`immediate priority` 对齐题干大写的 `FIRST`，`audio archive searchable` 换装为 `recorded sound files... searched`！",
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
                {"text": "Looking back at our spring oceanography exhibition,", "grammarRole": "modifier"},
                {"text": "senior curators initially feared", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "initially"},
                {"text": "that finance planners might overestimate", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "overestimate"},
                {"text": "weekday ticket sales", "grammarRole": "object"},
                {"text": "for the newly opened maritime gallery, especially during rainy March weeks.", "grammarRole": "modifier"},
                {"text": "Advertising spending stayed comfortably within budget,", "grammarRole": "normal"},
                {"text": "yet as it turned out,", "grammarRole": "connector"},
                {"text": "an unexpected surge", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "unexpected"},
                {"text": "in regional primary-school coach bookings", "grammarRole": "modifier"},
                {"text": "caught front-of-house staff off guard and exposed", "grammarRole": "verb"},
                {"text": "insufficient cloakroom space", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "insufficient"},
                {"text": "for wet coats and lunch backpacks near the ground-floor lobby.", "grammarRole": "modifier"},
                {"text": "Meanwhile, visitor exit polls showed that", "grammarRole": "modifier"},
                {"text": "the real educational breakthrough", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "breakthrough"},
                {"text": "came not from glass ship-model cases, but from hands-on acoustic sonar screens", "grammarRole": "verb"},
                {"text": "letting teenagers map sunken reefs.", "grammarRole": "modifier"},
                {"text": "Rather than raising admission charges for next autumn,", "grammarRole": "modifier"},
                {"text": "trustees unanimously agreed to revise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "revise"},
                {"text": "staggered thirty-minute group entry slots,", "grammarRole": "object"},
                {"text": "making smoother morning crowd flow their immediate operational priority", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "priority"},
                {"text": "before winter school tours resume.", "grammarRole": "modifier"},
                {"text": "To ease congestion further, carpenters are converting an unused archive storeroom beside the gift counter into forty extra coat cubbies for visiting pupils.", "grammarRole": "normal"},
                {"text": "Teachers who book morning slots online will also receive downloadable pre-visit activity sheets so classes arrive knowing how sonar echoes measure ocean depth.", "grammarRole": "normal"},
                {"text": "We expect these practical tweaks to double school satisfaction scores without adding a single penny to our staffing budget.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "回顾我们的春季海洋学特展，资深策展人起初担心财务规划人员可能会高估新开放海事展厅的工作日门票销量，尤其是在阴雨连绵的三月。"
                "广告宣传开支稳稳控制在预算之内，然而事实证明，地区小学大巴团体预约量的意外激增让前台员工措手不及，暴露出了底层大厅附近存放湿外套与午餐背包的衣帽寄存空间严重不足。"
                "与此同时，访客离场问卷显示，真正的教育突破并非来自玻璃船模展柜，而是来自让青少年亲手测绘沉没暗礁的互动声学声呐屏幕。"
                "针对明年秋季，理事会一致同意不再提高门票价格，而是修订错峰三十分钟的团体入场时段，赶在冬季校园参观季重启前将更顺畅的上午人流疏导列为眼下的头等运营要务。"
                "为进一步缓解拥堵，木工师傅正将礼品柜台旁一间闲置档案储藏室改造成四十个供来访小学生使用的额外衣帽格；在线预约上午时段的教师还将收到可下载的参观前活动单，方便班级在到馆前先了解声呐回波如何测量海洋深度。我们预计这些务实改进将在不增加一分钱人力预算的前提下使学校满意度翻倍。"
            ),
            "comprehensionCheck": {
                "question": "听辨单选：What practical difficulty did the maritime gallery actually experience?",
                "options": [
                    "Weekday ticket sales were much lower than museum planners had initially predicted.",
                    "The interactive hands-on sonar screens broke down repeatedly during school visits.",
                    "There was not enough storage room for visitors' coats and bags near the entrance.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "首句 `initially feared... overestimate` 是起初没发生的假担忧（排除 A）；声呐互动屏是 `breakthrough` 突破而非故障（排除 B）；"
                    "`As it turned out` 后揭晓真痛点 `insufficient cloakroom space near the lobby` = `not enough storage room for visitors' coats and bags near the entrance`！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心单选题正确项同义换装四连配",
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
                "phoneticTip": "连读与失爆提醒：『turned out to be』在自然语速下连读失爆为 /tɜːnd aʊt tə bi/，其中介词『to』弱读为 /tə/；注意紧抓转折连词『yet』之后重读的负向程度修饰词！",
                "speakText": "We initially worried about ticket prices, yet the real bottleneck turned out to be insufficient parking.",
                "template": "We [0] worried about ticket prices, yet the real bottleneck turned out to be [1] parking.",
                "expectedWords": ["initially", "insufficient"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "定案名词捕手：听到『Instead of...』排除前项动作后，紧抓空前物主代词加形容词『our immediate』所修饰的单数核心名词：",
                "contextBefore": "Instead of printing extra posters, fixing the audio guide app is our immediate",
                "contextAfter": "before Saturday.",
                "answers": ["priority"],
                "speakText": "Instead of printing extra posters, fixing the audio guide app is our immediate priority before Saturday.",
            },
            {
                "kind": "mcq_single",
                "title": "Part 2 长选项单选排雷（海事博物馆秋季特展复盘）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Joining us today is Clara Ross, senior curator of the Maritime Wing. Clara, were you worried about weekday ticket income before opening week?",
                    },
                    {
                        "speaker": "B",
                        "text": "We initially feared our finance office had overestimated weekday demand, yet ticket revenue actually beat forecasts and our sonar touchscreens ran flawlessly.",
                    },
                    {
                        "speaker": "A",
                        "text": "So what caused the morning bottlenecks near the main foyer?",
                    },
                    {
                        "speaker": "B",
                        "text": "An unexpected wave of school coach tours arrived together at nine-thirty, and we simply had insufficient cloakroom racks for three hundred wet coats. Rather than hiring extra security or spending more on newspaper adverts next autumn, we've revised our booking system into staggered thirty-minute arrival slots.",
                    },
                ],
                "questions": [
                    {
                        "prompt": "What problem caught the maritime exhibition team off guard during opening week?",
                        "options": [
                            "Weekday ticket revenue fell far below their initial financial forecast.",
                            "Storage space for visitors' coats near the lobby proved inadequate.",
                            "Interactive sonar touchscreens crashed repeatedly during morning tours.",
                        ],
                        "correctIndex": 1,
                        "explanation": "排除 initially feared 假担忧（门票收入实际超预期）及声呐屏无故障干扰项；转折后『insufficient cloakroom racks for three hundred wet coats』同义替换为『Storage space for visitors' coats... proved inadequate』！",
                    },
                    {
                        "prompt": "What change have the museum directors agreed to make for next autumn?",
                        "options": [
                            "Doubling the advertising budget for regional newspaper promotions.",
                            "Hiring twelve additional security guards for the weekend galleries.",
                            "Adjusting group arrival timetables to ease entrance crowd flow.",
                        ],
                        "correctIndex": 2,
                        "explanation": "『Rather than hiring extra security or spending more on newspaper adverts』直接淘汰前两项原词诱饵；『revised our booking system into staggered thirty-minute arrival slots』同义命中第 3 项！",
                    },
                ],
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 双人科研讨论单选排雷（城市河岸夜间蝙蝠声学监测）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Marcus, should we strap our ultrasonic bat detectors underneath the stone road bridges tonight? The council highway office already sent through our overnight permits.",
                    },
                    {
                        "speaker": "B",
                        "text": "Good news on the permits, and the waterproof battery packs stayed well under our equipment grant too. When I tested a bridge sensor last night, though, low-frequency rumble from freight lorries completely masked the bats' faint echolocation clicks.",
                    },
                    {
                        "speaker": "A",
                        "text": "Ah, we'd better shift the sensors downstream to the willow trees then. Shall we redraw the colour maps on our presentation slides before Friday's tutorial?",
                    },
                    {
                        "speaker": "B",
                        "text": "Actually, Dr. Evans said slides can wait until Week Eight—making our raw sound recordings searchable by timestamp is what we must tackle first.",
                    },
                    {
                        "speaker": "A",
                        "text": "Fair point. Let's index those audio files into the database this afternoon and leave the angler interviews out altogether.",
                    },
                ],
                "questions": [
                    {
                        "prompt": "Why did Hannah and Marcus decide against placing microphones under road bridges?",
                        "options": [
                            "Heavy lorry vibrations masked high-frequency bat echolocation calls.",
                            "Municipal highway officers refused to issue overnight access permits.",
                            "Waterproof battery packs exceeded their departmental equipment grant.",
                        ],
                        "correctIndex": 0,
                        "explanation": "许可已批出（排除第 2 项原词陷阱），防水电池组也在经费内（排除第 3 项）；转折词 though 后『rumble from freight lorries completely masked the bats' faint echolocation clicks』精准命中第 1 项！",
                    },
                    {
                        "prompt": "What task do both students agree to prioritise before Friday's tutorial?",
                        "options": [
                            "Redrawing all the colour maps on their introductory slide deck.",
                            "Indexing their raw audio recordings into a searchable database.",
                            "Interviewing local canal anglers about dusk insect populations.",
                        ],
                        "correctIndex": 1,
                        "explanation": "Hannah 先提议重画幻灯片地图，但被 Marcus 用『Actually... slides can wait』否决，并明确『making our raw sound recordings searchable... is what we must tackle first』，两人最终拍板整理音频检索库，选第 2 项！",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我们起初高估了宣传成本，但真正的挑战结果却是衣帽间空间不足。",
                "grammarHint": "We initially overestimated... + yet 转折 + turned out to be insufficient...",
                "chunks": [
                    "we initially overestimated",
                    "the publicity costs,",
                    "yet the real challenge",
                    "turned out to be",
                    "insufficient cloakroom space",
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
        "star3Homework": "通关同义替换快反舱：听力核心单元 4 + 完成配对题速记符号实操 3 套",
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
                        "坚决不选，used to be 表过去曾必修，后半句说明本学期已改为可免修，时态与极性双重淘汰",
                        "必须勾选，因为录音里清清楚楚念出了题干核心词 compulsory，出现原词就代表本学期必选",
                        "应当勾选入选，只要录音前半句明确提到了 compulsory 属性，后面 though 从句可忽略不计",
                    ],
                    "correctIndex": 0,
                    "why": "这就是多选题最经典的『过去时 + 转折免除』连环坑！紧盯题干大写的 `MUST` 与 `THIS semester`，`used to be`（过去曾是）加上 `can omit it now`（现在可免修）当场判出局！",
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
                    "② **上面选项箱 A–G 绝对不会读原词，100% 发生剧烈 同义释义**（箱里印 `A. contains outdated data`，耳机里读 `most of its figures are fifteen years old`）！"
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
                    "question": "配对题题干为『Q21 Coastal Geology textbook』，听到上面例句后，应从选项箱中匹配哪一项评价？",
                    "options": [
                        "is far too lengthy for beginners",
                        "has recently become compulsory",
                        "lacks up-to-date illustrations",
                    ],
                    "correctIndex": 2,
                    "why": "前半句 `concise`（简明扼要）直接反杀首项 `too lengthy`；转折后 `map figures`（地图图表）属于 `illustrations`，`sadly outdated`（过时陈旧）正话反说等于 `lacks up-to-date`，精准匹配最后一项！",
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
                    "question": "在学术书评听力中，形容一本书『written in accessible language』是什么意思？",
                    "options": [
                        "该教材存放在图书馆闭架地下书库，普通新生很难申请借阅",
                        "行文语言通俗易懂、深入浅出，初学者或外行也能轻松读懂",
                        "该书已开放校园网电子版权，所有选课学生均可免费在线下载",
                    ],
                    "correctIndex": 1,
                    "why": "`accessible` 在建筑交通场景指『交通便利/无障碍通行』，但在 Part 3 书籍、讲座评价场景是超高频 核心考点词，专指『内容通俗易懂、平易近人的（= easy to understand）』！",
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
                {"text": "Welcome back, second-year environmental science students!", "grammarRole": "normal"},
                {"text": "Starting this semester,", "grammarRole": "modifier"},
                {"text": "our undergraduate teaching committee", "grammarRole": "subject"},
                {"text": "has voted to implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "several overdue fieldwork reforms based on last spring's student feedback.", "grammarRole": "object"},
                {"text": "First, Intermediate Soil Chemistry", "grammarRole": "subject"},
                {"text": "used to be compulsory", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "compulsory"},
                {"text": "for every ecology major,", "grammarRole": "modifier"},
                {"text": "yet incoming cohorts", "grammarRole": "subject"},
                {"text": "may now omit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "omit"},
                {"text": "its bulky lab workbook altogether because half the titration tables were twenty years outdated.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "outdated"},
                {"text": "Instead of assigning dense three-hundred-page monographs,", "grammarRole": "modifier"},
                {"text": "field tutors now recommend", "grammarRole": "verb"},
                {"text": "Dr. Bell's concise river-monitoring handbook,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "concise"},
                {"text": "which explains turbidity and nitrate testing in genuinely accessible language", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accessible"},
                {"text": "for lab novices and offers waterproof, practical sampling checklists", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "practical"},
                {"text": "you can clip straight onto waders.", "grammarRole": "modifier"},
                {"text": "We have also launched an online equipment-booking portal so teams can reserve portable pH meters forty-eight hours ahead.", "grammarRole": "normal"},
                {"text": "Finally, if departmental travel grants are renewed next summer,", "grammarRole": "modifier"},
                {"text": "faculty might also extend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "extend"},
                {"text": "our residential coastal camping survey from seven days to ten, though nothing is finalised yet.", "grammarRole": "object"},
                {"text": "In the meantime, every pair of students must upload raw stream-temperature logs to the shared cloud folder before Friday five o'clock.", "grammarRole": "normal"},
                {"text": "Teaching assistants will hold optional thirty-minute drop-in clinics every Wednesday lunchtime in Room 204 for anyone unsure how to calibrate dissolved-oxygen probes.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "欢迎回来，环境科学系大二的同学们！从本学期开始，我们的本科教学委员会根据去年春季的学生反馈，投票决定实施几项期待已久的野外实习改革。"
                "首先，《中级土壤化学》过去曾是每位生态学专业学生的必修课，但新入学年级如今可以完全略去它那本厚重的实验练习册，因为里面一半的滴定数据表已过时二十年。"
                "野外导师们不再指定晦涩的三百页学术专著，而是推荐贝尔博士编写的简明河流监测手册——该书用真正通俗易懂的语言向实验新手讲解浊度与硝酸盐检测，"
                "并提供可直接夹在涉水裤上的防水实用采样核查清单。我们还上线了在线器材预约平台，方便各小组提前四十八小时预订便携式酸碱度测定仪。"
                "最后，如果明年夏天院系差旅经费获批续期，学院还可能将住宿制海岸露营考察从七天延长至十天，不过目前尚未最终敲定。在此期间，每组搭档必须在周五下午五点前将原始溪流水温记录上传至共享云端文件夹；助教还将于每周三午休时间在 204 室开设三十分钟免预约答疑辅导，协助不确定如何校准溶解氧探头的同学。"
            ),
            "comprehensionCheck": {
                "question": "配对与时态综合检测：根据上文，下列哪一项是【本学期已经确定推荐或执行】的事实？",
                "options": [
                    "First-year students are required to complete the Soil Chemistry workbook this term.",
                    "Coastal camping field trips have already been extended to ten days for all classes.",
                    "Dr. Bell's river guide is easy to understand and provides hands-on checklists.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "用时态剪刀一把剪掉过去时 A（used to be + may now omit）和将来假设 B（Next summer might extend），唯有 C 项完美同义改写当前推荐的贝尔博士指南（accessible = easy to understand，practical = hands-on）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心配对题选项箱 A–G 高度改写四连配",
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
                "phoneticTip": "同化与对比重音提醒：『used to be』中词尾 /d/ 受后面 /t/ 影响清化合并读作 /ˈjuːstə bi/；转折词『whereas』之后的时间副词『now』会明显重读以凸显今昔对比！",
                "speakText": "The evening workshop used to be compulsory, whereas now tutors advise us to omit repetitive surveys.",
                "template": "The evening workshop used to be [0], whereas now tutors advise us to [1] repetitive surveys.",
                "expectedWords": ["compulsory", "omit"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法修饰槽位预判：空前有程度副词『genuinely』、空后紧跟不可数名词『language』，锁定形容词定语槽位，听音捕捉表示内容对新手平易好懂的形容词：",
                "contextBefore": "Unlike dense academic journals, this manual explains statistical models in genuinely",
                "contextAfter": "language for novices.",
                "answers": ["accessible"],
                "speakText": "Unlike dense academic journals, this manual explains statistical models in genuinely accessible language for novices.",
            },
            {
                "kind": "mcq_multi",
                "title": "Part 2/3 五选二时态卡尺多选（环境系本学期已落地实习改革）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Dr. Bell, before we register for fieldwork groups, could you clarify which changes to the module are already in place this semester?",
                    },
                    {
                        "speaker": "B",
                        "text": "Certainly, Sam. You might have heard rumours about extending our coastal camping trip from seven days to ten, though the dean postponed that idea until next summer's budget review.",
                    },
                    {
                        "speaker": "A",
                        "text": "Right, so still one week this year. What about the Soil Chemistry workbook and the rain-jacket deposit?",
                    },
                    {
                        "speaker": "B",
                        "text": "The Soil Chemistry workbook used to be compulsory, yet first-years can omit it now, and we dropped the proposal to charge a deposit for waterproof jackets.",
                    },
                    {
                        "speaker": "A",
                        "text": "Great! So the two reforms actually running right now are the new online booking portal for water-testing kits and switching to your concise river checklist guide?",
                    },
                    {
                        "speaker": "B",
                        "text": "Spot on—both of those went live on Monday morning.",
                    },
                ],
                "prompt": "Which TWO reforms to the environmental fieldwork module have ALREADY been implemented this semester?",
                "options": [
                    "Extending coastal camping excursions from one week to ten days",
                    "Introducing online reservation slots for water-testing equipment",
                    "Making the Soil Chemistry laboratory workbook mandatory for all",
                    "Replacing the dense river manual with a concise checklist guide",
                    "Charging students an upfront deposit for borrowing rain jackets",
                ],
                "correctIndices": [1, 3],
                "choose": 2,
                "explanation": (
                    "五个选项在对话中全部提及，靠『时态 + 态度卡尺』精准筛出真金：露营延长至十天被推迟到明年夏天（淘汰第 1 项）；"
                    "土壤化学练习册是 used to be compulsory 且现在可免做（淘汰第 3 项）；雨衣押金提议已被放弃 dropped（淘汰第 5 项）；"
                    "唯有『水质检测设备在线预约（索引 1）』与『改用简明河流核查指南（索引 3）』已于本周一正式上线！"
                ),
            },
            {
                "kind": "matching",
                "title": "Part 3 阅读书单评价同义换血配对（河口生态调研参考书目）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Owen, have you looked through the three background books on our estuary project reading list yet?",
                    },
                    {
                        "speaker": "B",
                        "text": "Yes, I started with the Coastal Geology Atlas. The cliff diagrams look neat, though almost all its tide tables and erosion figures are twenty years out of date.",
                    },
                    {
                        "speaker": "A",
                        "text": "Good to know. I read the Estuary Sampling Manual last night and loved how it avoids heavy jargon—even total beginners can follow the mud-core steps effortlessly.",
                    },
                    {
                        "speaker": "B",
                        "text": "Agreed! What did you make of the Wetland Policy Reader?",
                    },
                    {
                        "speaker": "A",
                        "text": "The opening legal summary is useful, yet chapters four through seven just repeat the same drainage case studies over and over, so our tutor said we can safely leave those middle sections out.",
                    },
                ],
                "items": [
                    "Coastal Geology Atlas",
                    "Estuary Sampling Manual",
                    "Wetland Policy Reader",
                ],
                "options": [
                    "explains complex procedures in beginner-friendly language",
                    "requires strong background knowledge in advanced calculus",
                    "has been removed from the university library reserve shelf",
                    "relies on statistical charts that need updating",
                    "contains repetitive chapters that students can skip",
                ],
                "answer": [3, 0, 4],
                "explanation": (
                    "题干书名 100% 原词报幕，选项箱高度同义换血：Q1 Coastal Geology Atlas 对应『figures are twenty years out of date』➔ 需要更新统计图表（索引 3）；"
                    "Q2 Estuary Sampling Manual 对应『avoids heavy jargon—even total beginners can follow... effortlessly』➔ 语言对新手通俗友好（索引 0）；"
                    "Q3 Wetland Policy Reader 对应『repeat the same... case studies... safely leave those middle sections out』➔ 含可跳过的重复章节（索引 4）！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管旧练习册已经过时，这本简明指南却用通俗易懂的语言提供了实用清单。",
                "grammarHint": "Although 让步从句 + 主句 explains... in accessible language / offers practical checklists。",
                "chunks": [
                    "although the old workbook",
                    "is outdated,",
                    "this concise guide",
                    "offers practical checklists",
                    "in accessible language",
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
        "star3Homework": "巩固听力拼写「校园研究与自然生态」学术讨论词 + 完成 Part 3 态度判别精听 4 篇",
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
                        "高度赞赏学生选题立意深远，当场批准按十二家医院的原计划立刻执行",
                        "委婉否定，潜台词是调研摊子铺得太大、期限内做不完，必须缩减规模",
                        "认为现有调研样本数量仍然偏少，要求学生把访谈范围扩充到二十家以上",
                    ],
                    "correctIndex": 1,
                    "why": "Part 3 万年必考潜台词！英国导师说 `rather ambitious` 绝不是夸你有志气，而是客气地告诉你『贪多嚼不烂、期限内做不完（unrealistic），赶紧砍小范围（narrow down）』！",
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
                        "两人完全达成共识，一致同意把历史背景这一章节直接删掉",
                        "两人出现明显分歧，男生坚决反对女生删减历史背景的提议",
                        "男生自己拿不定主意，决定把该章节去留问题留给导师裁决",
                    ],
                    "correctIndex": 0,
                    "why": "`couldn't agree more`（不可能再同意更多了 = 同意到了极点，达成共识 Consensus）是听力最爱考的负负得正地道口语，听见它直接锁定『双方一致同意』！",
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
                        "跳过繁琐的小范围试测环节，直接向全校一千名学生发放正式问卷",
                        "认为设计问卷耗时过长，决定彻底取消问卷改用纯文献阅读分析法",
                        "采纳女生反问句里的委婉提议，先找十名同班同学做小规模预测试",
                    ],
                    "correctIndex": 2,
                    "why": "`Wouldn't it be wiser to do X?`（难道先做小规模预测试 pilot test 不是更明智吗？）是极地道的委婉提议句式，加上搭档回应 `Good call!（好主意！）`，100% 拍板执行！",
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
                {"text": "For their final-year nursing dissertation,", "grammarRole": "modifier"},
                {"text": "Leo", "grammarRole": "subject"},
                {"text": "initially drafted", "grammarRole": "verb"},
                {"text": "a fifty-item printed questionnaire", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "questionnaire"},
                {"text": "covering shift fatigue across twelve regional teaching hospitals.", "grammarRole": "modifier"},
                {"text": "At Tuesday's supervision seminar, however,", "grammarRole": "modifier"},
                {"text": "Dr. Green", "grammarRole": "subject"},
                {"text": "politely acknowledged his enthusiasm yet warned", "grammarRole": "verb"},
                {"text": "that analysing six hundred paper booklets looked overly ambitious", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "ambitious"},
                {"text": "given their strict six-week submission deadline.", "grammarRole": "modifier"},
                {"text": "Research partner Maya", "grammarRole": "subject"},
                {"text": "was not entirely convinced", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "convinced"},
                {"text": "by hospital postal mailings either,", "grammarRole": "modifier"},
                {"text": "remaining dubious", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "dubious"},
                {"text": "about whether exhausted night-ward nurses would post paper envelopes back without follow-up reminders.", "grammarRole": "modifier"},
                {"text": "Wouldn't it be wiser, she asked, to test a ten-question tablet form during afternoon shift handovers instead?", "grammarRole": "normal"},
                {"text": "Recognising Maya's valid methodological point,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "valid"},
                {"text": "Leo", "grammarRole": "subject"},
                {"text": "readily agreed to narrow", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "narrow"},
                {"text": "their fieldwork scope down to three nearby community clinics.", "grammarRole": "object"},
                {"text": "Once the pair reached", "grammarRole": "modifier"},
                {"text": "this practical compromise", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "compromise"},
                {"text": "and added a small ten-person pilot trial,", "grammarRole": "modifier"},
                {"text": "Dr. Green", "grammarRole": "subject"},
                {"text": "happily agreed to approve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "approve"},
                {"text": "their departmental ethics application before Friday noon.", "grammarRole": "object"},
                {"text": "She also suggested pairing each numerical fatigue rating with one open-ended comment box so ward matrons could flag specific scheduling bottlenecks.", "grammarRole": "normal"},
                {"text": "Leo offered to format the tablet interface tonight while Maya contacted the three clinic managers to book twenty-minute Tuesday afternoon briefing slots.", "grammarRole": "normal"},
                {"text": "Both students left the seminar relieved that trimming their sample early saved weeks of wasted printing and data-entry stress.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "为了完成大四护理学毕业论文，利奥起初起草了一份涵盖十二家地区教学医院轮班疲劳情况的五十题纸质调查问卷。"
                "然而在周二的导师研讨会上，格林博士客气地肯定了他的热情，却提醒说鉴于严格的六周提交期限，分析六百份纸质问卷显得过于庞大激进。"
                "研究搭档玛雅对医院邮寄信件的方式也不太信服，怀疑疲惫的夜班护士在没有跟进提醒的情况下是否真的会把纸质信封寄回。"
                "她反问道：改在下午交接班期间测试一份十道题的平板电脑表单，难道不是更明智吗？利奥认可玛雅站得住脚的方法论建议，"
                "欣然同意将实地调研范围缩小到附近三家社区诊所。一旦两人达成了这一切实可行的折中方案并补充了十人小规模预测试，格林博士便愉快地同意在周五中午前批准他们的院系伦理审查申请。"
                "她还建议在每项数字化疲劳评分旁配一个开放式留言框，方便病房护士长指出具体的排班瓶颈；利奥主动提出当晚排版平板界面，玛雅则联系三家诊所负责人预约周二下午二十分钟的说明时段，两人如释重负地离开研讨室，庆幸及早精简样本省去了数周无谓的印刷与录表压力。"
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
                "title": "听力核心Part 3 学术语气与潜台词四连配",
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
                "phoneticTip": "连读与语调提醒：『sounds overly』中词尾浊擦音 /z/ 与后词词首双元音 /əʊ/ 发生辅元连读，读作 /saʊndˈzəʊvəli/；『yet』转折后评价词携带明显降调重音！",
                "speakText": "I see your point, Leo, yet interviewing twelve hospitals sounds overly ambitious unless we narrow our focus.",
                "template": "I see your point, Leo, yet interviewing twelve hospitals sounds overly [0] unless we [1] our focus.",
                "expectedWords": ["ambitious", "narrow"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "连读与弱读提醒：『make a』在自然语流中辅元连读为 /meɪkə/；第一空词尾浊塞音 /d/ 与紧随其后的『argument』词首元音 /ɑː/ 顺滑连读，注意听辨连音分界！",
                "speakText": "You make a valid argument, Maya, so I happily approve your revised questionnaire.",
                "template": "You make a [0] argument, Maya, so I happily [1] your revised questionnaire.",
                "expectedWords": ["valid", "approve"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "学术工具名词预判：空前有物主代词加过去分词修饰语『their revised』，空后接介词『on』，语法槽位锁定单数可数调研工具名词：",
                "contextBefore": "Both students agreed to pilot their revised",
                "contextAfter": "on twenty clinic patients first.",
                "answers": ["questionnaire"],
                "speakText": "Both students agreed to pilot their revised questionnaire on twenty clinic patients first.",
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 三人开题指导研讨单选（医院轮班疲劳问卷调研）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Come in, Leo and Maya. I've read your draft proposal on hospital shift fatigue. Leo, tell me about this twelve-hospital postal survey.",
                    },
                    {
                        "speaker": "B",
                        "text": "I thought mailing fifty-item paper booklets to twelve regional teaching wards would give us an impressive dataset for publication, Dr. Green.",
                    },
                    {
                        "speaker": "A",
                        "text": "I admire your thoroughness, Leo, yet coding hundreds of paper booklets in a six-week term sounds rather ambitious—ethics clearance alone went fine last month, so paperwork isn't the hurdle, time is.",
                    },
                    {
                        "speaker": "C",
                        "text": "I'm not entirely convinced by postal booklets either, Leo, and I'm dubious about telephone calls waking retired nurses. Wouldn't it be wiser to run a short digital form at three neighbourhood clinics?",
                    },
                    {
                        "speaker": "B",
                        "text": "You make a valid point, Maya—let's reach a compromise and narrow our survey to three nearby clinics using tablets.",
                    },
                    {
                        "speaker": "A",
                        "text": "Much more realistic. Send me that revised clinic sheet and I'll sign off right away.",
                    },
                ],
                "questions": [
                    {
                        "prompt": "What is Dr. Green's attitude toward Leo's plan to survey twelve hospitals?",
                        "options": [
                            "She praises the broad twelve-hospital sample as ideal for publication.",
                            "She worries regional hospital managers will refuse ethics clearance.",
                            "She considers the proposed scale unrealistic within a six-week term.",
                        ],
                        "correctIndex": 2,
                        "explanation": "听清英式委婉否定缓冲垫『I admire your thoroughness, Leo, yet... in a six-week term sounds rather ambitious』（伦理审批并非障碍，而是六周内规模太大不切实际），精准命中第 3 项！",
                    },
                    {
                        "prompt": "What compromise do Leo and Maya finally agree on for data collection?",
                        "options": [
                            "Distributing a short digital form across three neighbourhood clinics.",
                            "Conducting thirty-minute telephone interviews with retired ward nurses.",
                            "Mailing printed fifty-item booklets to twelve regional teaching wards.",
                        ],
                        "correctIndex": 0,
                        "explanation": "Maya 既质疑邮寄纸质问卷也否定电话访谈（排除第 2、3 项），用反问句『Wouldn't it be wiser to run a short digital form at three neighbourhood clinics?』提议，随后 Leo 回应『You make a valid point... let's reach a compromise』拍板定案，选第 1 项！",
                    },
                ],
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 三人文献与采样研讨单选（沿海盐沼碳汇调研）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Liam, Chloe, let's review your coastal salt-marsh carbon report before Saturday's tide window. How is the literature chapter shaping up?",
                    },
                    {
                        "speaker": "C",
                        "text": "Honestly, Professor Clark, our draft feels dragged down by four pages on nineteenth-century shipping tariffs—I think we should cut that historical section altogether.",
                    },
                    {
                        "speaker": "B",
                        "text": "I couldn't agree with you more, Chloe! Removing it leaves room for our core carbon data. Should we hire a commercial drone crew or trek across all four outer harbour islands this weekend?",
                    },
                    {
                        "speaker": "A",
                        "text": "Hold on—hiring commercial drones will blow your travel allowance, and four outer islands in winter gales is asking for trouble. Wouldn't it be wiser to pilot your hand-corer method on ten accessible estuary plots nearby first?",
                    },
                    {
                        "speaker": "C",
                        "text": "That's a fair call, Professor. If the ten estuary cores calibrate cleanly on Friday, we won't need engineering's heavy rig either.",
                    },
                    {
                        "speaker": "B",
                        "text": "Deal—ten local estuary plots first thing tomorrow morning!",
                    },
                ],
                "questions": [
                    {
                        "prompt": "On which point do Liam and Chloe strongly agree right away?",
                        "options": [
                            "Hiring a commercial drone firm to photograph high-tide mudflats.",
                            "Borrowing deep sediment corers from the civil engineering faculty.",
                            "Cutting the nineteenth-century shipping section from their draft.",
                        ],
                        "correctIndex": 2,
                        "explanation": "Chloe 提议删掉十九世纪航运关税历史章节，Liam 立刻回应最高级赞同口语『I couldn't agree with you more, Chloe!』（100% 完全同意），锁定第 3 项！",
                    },
                    {
                        "prompt": "What action does Professor Clark persuade the students to take before Saturday?",
                        "options": [
                            "Testing their soil corer method on ten nearby estuary plots first.",
                            "Submitting their unedited raw spreadsheet to the national archive.",
                            "Expanding their winter fieldwork across four outer harbour islands.",
                        ],
                        "correctIndex": 0,
                        "explanation": "导师否决昂贵无人机与冬季登四座外岛的冒险方案，用反问句建议『Wouldn't it be wiser to pilot your hand-corer method on ten accessible estuary plots nearby first?』，男女生以『fair call / Deal』一致拍板，选第 1 项！",
                    },
                ],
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
                    "our questionnaire",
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
        "star3Homework": "通关听力拼写「自然生态 / 历史建筑 / 科技工程」Part 4 学术词 + 完成讲座独白连续填词 4 篇",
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
                        "继续低头反复回忆 Q33 刚才漏听的那个单词拼写，哪怕暂时漏听后面的新段落也在所不惜",
                        "既然中间有一题没跟上节奏，说明整篇讲座语速过快，后面 Q34 至 Q40 统一猜测常见生态词",
                        "果断放弃纠结 Q33，视线立刻跳到卷面 Seed Moisture 小标题死盯 Q34",
                    ],
                    "correctIndex": 2,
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
                        "For centuries, early European sailors greatly admired the island...",
                        "However, one fatal drawback was the complete absence of natural...",
                        "In next week's seminar, our department might briefly explore how...",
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
                        "predators",
                        "predator",
                        "predatores",
                    ],
                    "correctIndex": 0,
                    "why": "哪怕耳机里尾音 `/z/` 被后面单词吃掉了，只要语法验算发现『可数名词前没有冠词 a/an』，单数 predator 裸奔必错（predatores 则是错误拼写），果断补上复数 `predators`！",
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
                {"text": "Turning now to subtropical coastal ecosystems,", "grammarRole": "modifier"},
                {"text": "let us examine why intertidal mangrove belts outperform artificial flood barriers along cyclone-prone deltas.", "grammarRole": "normal"},
                {"text": "Beneath the waterline, densely tangled prop roots", "grammarRole": "subject"},
                {"text": "slow incoming tidal surges and trap", "grammarRole": "verb"},
                {"text": "nutrient-rich river sediment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sediment"},
                {"text": "before fine silt can smother offshore seagrass meadows,", "grammarRole": "modifier"},
                {"text": "while simultaneously preventing", "grammarRole": "connector"},
                {"text": "catastrophic shoreline erosion", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "erosion"},
                {"text": "during late-summer typhoons.", "grammarRole": "modifier"},
                {"text": "Furthermore, moving on to avian biodiversity,", "grammarRole": "connector"},
                {"text": "these sheltered brackish forests", "grammarRole": "subject"},
                {"text": "provide", "grammarRole": "verb"},
                {"text": "an irreplaceable feeding habitat", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "habitat"},
                {"text": "for exhausted Arctic shorebirds refuelling during their ten-thousand-kilometre winter migration.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "migration"},
                {"text": "By contrast,", "grammarRole": "connector"},
                {"text": "vertical concrete seawalls", "grammarRole": "subject"},
                {"text": "deflect wave energy downward, scouring away sandflats, and cannot retain", "grammarRole": "verb"},
                {"text": "subsurface soil moisture", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "moisture"},
                {"text": "during prolonged dry seasons.", "grammarRole": "modifier"},
                {"text": "However,", "grammarRole": "connector"},
                {"text": "one significant drawback", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "drawback"},
                {"text": "of single-species mangrove replanting schemes", "grammarRole": "modifier"},
                {"text": "is", "grammarRole": "verb"},
                {"text": "that nursery-grown seedlings planted on exposed mudflats remain highly vulnerable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "vulnerable"},
                {"text": "to burrowing crab predators", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "predator"},
                {"text": "unless bamboo sleeves protect tender stems throughout their first twelve months.", "grammarRole": "modifier"},
                {"text": "Moving on to community restoration,", "grammarRole": "connector"},
                {"text": "coastal villages in Vietnam and Queensland have overcome this bottleneck by mixing three native mangrove species alongside natural tidal creeks rather than planting straight rows.", "grammarRole": "normal"},
                {"text": "Five-year survival rates consequently jumped from thirty percent to over eighty percent while reviving local mud-crab fisheries.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "现在转向亚热带海岸生态系统，让我们探究为何在台风频发的三角洲沿岸，潮间带红树林带的表现优于人工防洪屏障。在水线以下，"
                "盘根错节的支柱根能减缓涌入的潮汐风暴潮，并在细泥沙掩埋近海海草床之前拦截富含养分的河流泥沙沉积物，同时在夏末台风期间防止灾难性的海岸线侵蚀。"
                "此外，推进到鸟类生物多样性方面，这些受庇护的咸淡水森林为完成一万公里冬季迁徙途中停歇补给的疲惫北极水鸟提供了不可替代的觅食栖息地。"
                "相比之下，垂直的混凝土防波堤会将波浪能量向下反射从而掏空沙洲，且无法在漫长旱季锁住地下土壤水分。"
                "然而，单一树种红树林补种计划的一项显著弊端是，种在裸露滩涂上的苗圃幼苗极易受到穴居螃蟹捕食者的啃食侵害，除非在首年全程用竹筒护住幼嫩茎干。"
                "推进到社区生态修复方面，越南与昆士兰的沿海村落通过顺应天然潮汐水道混种三种本土红树植物而非呆板成排栽种，成功攻克了这一瓶颈；五年幼苗成活率因此从三成跃升至八成以上，同时带动了当地青蟹渔业的复苏。"
            ),
            "comprehensionCheck": {
                "question": "如果 Part 4 卷面笔记写着：『Concrete seawalls — Disadvantage: fail to keep soil ____』，教授用哪个路标词引出了答案？",
                "options": [
                    "靠开篇换行路标 Turning now to 切入海堤话题，并直接抓出热带气旋复数名词 cyclones",
                    "靠递进路标 Furthermore 引出防波堤缺陷，并锁定迁徙水鸟复数名词 shorebirds",
                    "靠对比路标 By contrast 引出海堤并替换 fail to keep，锁定 moisture",
                ],
                "correctIndex": 2,
                "explanation": (
                    "卷面切到 Concrete seawalls 时，教授正好说出对比路标 `By contrast, concrete seawalls...`，"
                    "接着 `cannot retain` 替换 `fail to keep`，精准送出不可数核心名词 `moisture`（水分）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "听力核心Part 4 卷面大纲 ⇄ 教授独白四连配",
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
                "phoneticTip": "路标停顿与摩擦音衔接提醒：开篇换行路标『Turning now to...』后会有明显意群停顿；『accelerates shoreline』中词尾 /ts/ 与词首 /ʃ/ 紧接过渡，注意两个空位均为不可数自然名词，词尾无复数摩擦音！",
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
                "grammarTip": "对比路标与不可数名词预判：听准开篇对比路标『By contrast...』！空前有名词修饰语『soil』且无不定冠词，锁定不可数自然名词槽位：",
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
                    "however, a major drawback",
                    "of replanting mangroves",
                    "is that young seedlings",
                    "remain highly vulnerable",
                    "to crab predators",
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
        "subtitle": "攻克高语速辅元连读、失爆与虚词弱读盲区，全四部分抢读时间轴与 同义转换终极验收",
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
                        "acommodate 与 maintainance",
                        "accommodate 与 maintenance",
                        "accomodate 与 maintanence",
                    ],
                    "correctIndex": 1,
                    "why": "考场血泪重灾区！牢记口诀：`ac-com-mo-date`（两间房两张床：双 c 双 m）；动词 `maintain` 变名词时中间元音缩减为 `te`（`main-te-nance`，切勿写成 maintainance）！",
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
                            "label": "环保核心词（可持续的生态绿色屋顶 ⇄ environmentally friendly）",
                        },
                    ],
                    "zhTranslation": "我同事提供的最新统计数据保证，可持续绿色屋顶的使用寿命比传统沥青屋顶更长。",
                },
                "quickCheck": {
                    "question": "Part 2 刚刚播完最后一道题，耳机里响起『You now have 30 seconds to check your answers to Part 2』，此时最黄金的动作是？",
                    "options": [
                        "原地闭眼休息三十秒平复心情，等耳机正式念完 Part 3 开场背景说明后再翻页看题",
                        "立刻翻回 Part 1 开头，把已经填好的姓名拼写、星期日期和电话号码重新描摹检查一遍",
                        "立刻翻到 Part 3，利用这宝贵的三十秒提前划出长单选题的差异谓语与配对题中文标签",
                    ],
                    "correctIndex": 2,
                    "why": "Part 3 选项最长、阅读量最大，光靠系统给的那 30 秒根本读不完！把 Part 2 结尾的 30 秒借给 Part 3，你就拥有了整整 60~70 秒黄金审题期，彻底告别手忙脚乱！",
                },
            },
            {
                "slideId": "L4.8_s3",
                "badge": "提分闭环 3/3",
                "headline": "告别无效刷套卷：全真听力『四步精听错题清零 SOP』！",
                "explanation": (
                    "刷完一套剑桥听力只对个分数（比如对 26 个 = 6.0 分）就扔掉，再刷十套还是 6.0！"
                    "每一篇错超 2 题的 Section，按这四步吃干榨净："
                    "①【盲测打分】原速 `1.0x` 一遍过，不暂停；"
                    "②【卡壳处三遍盲听重抓】不看原文录音稿，只倒回错题前后两句重听 3 遍，看是生词、连读吞音还是没反应出 同义改写；"
                    "③【对照文本标双色】荧光笔标出题干-原音 同义改写对，红笔圈出连读弱读点与拼错字母；"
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
                        "phenomenon",
                        "phenomena",
                        "phenomenons",
                    ],
                    "correctIndex": 0,
                    "why": "`a ... phenomenon`（单数：一种现象）vs `these ... phenomena`（希腊词源不规则复数：这些现象；英语中绝无 phenomenons 形式）是剑桥 Part 4 最经典的单复数试金石，看准空前冠词 `a` 一秒锁死 `phenomenon`！",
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
                {"text": "Turning finally to climate-resilient urban architecture,", "grammarRole": "modifier"},
                {"text": "let us evaluate how planted rooftops perform across dense European commercial districts.", "grammarRole": "normal"},
                {"text": "Under a flagship municipal initiative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "initiative"},
                {"text": "launched in Basel and Stuttgart,", "grammarRole": "modifier"},
                {"text": "zoning bylaws require warehouse developers", "grammarRole": "subject"},
                {"text": "to install sustainable drought-hardy sedum roofs", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "that accommodate native mason bees and ground-nesting lapwings", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accommodate"},
                {"text": "high above busy ring roads.", "grammarRole": "modifier"},
                {"text": "Five-year microclimate statistics", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "statistics"},
                {"text": "compiled by my Berlin research colleague", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "colleague"},
                {"text": "across forty office blocks reveal an intriguing evaporative cooling phenomenon", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "whenever July heatwaves exceed thirty-four degrees:", "grammarRole": "modifier"},
                {"text": "rooftop air intake ducts stay six degrees cooler, trimming building air-conditioning loads by a quarter.", "grammarRole": "normal"},
                {"text": "Furthermore, from a structural engineering standpoint,", "grammarRole": "connector"},
                {"text": "volcanic gravel and succulent mats shield underlying bitumen membranes", "grammarRole": "subject"},
                {"text": "from winter freeze-thaw stress and ultraviolet cracks,", "grammarRole": "modifier"},
                {"text": "cutting annual roof maintenance expenses", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "nearly in half over three decades", "grammarRole": "modifier"},
                {"text": "while certified installers provide", "grammarRole": "connector"},
                {"text": "a comprehensive twenty-year waterproof leak guarantee", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "guarantee"},
                {"text": "for participating property owners.", "grammarRole": "modifier"},
                {"text": "During heavy autumn cloudbursts, lightweight porous lava substrates absorb up to seventy percent of incoming rainfall before releasing clean runoff gradually into storm drains.", "grammarRole": "normal"},
                {"text": "Municipal tax rebates now cover forty percent of upfront planting costs whenever older logistics depots retrofit flat roofs above five hundred square metres.", "grammarRole": "normal"},
            ],
            "fullZhTranslation": (
                "最后转向气候韧性城市建筑领域，让我们评估植草屋顶在稠密欧洲商业街区的实际表现。在巴塞尔与斯图加特推出的一项标志性市政倡议下，"
                "分区法规要求仓库开发商安装可持续的耐旱景天科植物屋顶，在繁忙环城公路上空为本土壁蜂与地面筑巢的麦鸡提供栖身空间。"
                "由我柏林的研究同事在四十栋办公楼汇总的五年微气候统计数据揭示，每当七月热浪超过三十四摄氏度时便会出现一种有趣的蒸发降温现象："
                "屋顶进风管道温度低六度，使楼宇空调负荷削减四分之一。此外，从结构工程角度看，火山砾石与多肉植被垫能保护底层沥青防水膜免受冬季冻融应力与紫外线开裂，"
                "在三十年周期内将每年的屋顶维护保养费用削减近一半，同时认证施工方还为参与业主提供全面的二十年防漏质保。"
                "在秋季强暴雨期间，轻质多孔火山岩基质能先吸纳高达七成的降雨，再将洁净径流缓缓排入市政雨水管道；如今凡是屋顶面积超过五百平方米的老旧物流仓库进行绿植改造，市政税收返还政策均可补贴四成的前期栽种费用。"
            ),
            "comprehensionCheck": {
                "question": "综合听辨验收：若 Part 4 卷面印着『Financial benefit: halves yearly ____ costs + comes with a 20-year warranty』，空格应填？",
                "options": [
                    "statistics",
                    "maintenance",
                    "maintainance",
                ],
                "correctIndex": 1,
                "explanation": (
                    "完美串联 同义转换与拼写铁律：`cutting annual maintenance expenses in half` 对齐 `halves yearly ____ costs`（warranty 替换 guarantee），正确拼写中间是 `te`（`maintenance`，而非错误拼写 maintainance）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "title": "第四阶通关大考：听力核心高频必考四连配",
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
                "phoneticTip": "高语速连读与弱读压测：第一空前形容词尾音 /l/ 会与第一空词首元音发生辅元连读；后接『aims to』中不定式符号『to』极度弱读为 /tə/ 并迅速滑向第二空词首元音！",
                "speakText": "This municipal initiative aims to accommodate wildlife while lowering roof temperatures.",
                "template": "This municipal [0] aims to [1] wildlife while lowering roof temperatures.",
                "expectedWords": ["initiative", "accommodate"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "失爆与弱读音节压测：『confirm that』中词尾 /t/ 遇到后面辅音 /r/ 发生不完全爆破；第一空注意听清词尾清擦音簇 /-ks/，第二空注意重音落在首音节而中间音节弱读为央元音 /ə/！",
                "speakText": "Recent statistics confirm that routine maintenance prevents structural leaks during storms.",
                "template": "Recent [0] confirm that routine [1] prevents structural leaks during storms.",
                "expectedWords": ["statistics", "maintenance"],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "单复数语法双保险验收：空前有单数不定冠词加修饰语『an intriguing cooling』，严格锁死单数可数抽象名词原形（切勿误填不规则复数词形）：",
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
                "kind": "gap_completion",
                "title": "Part 4 学术讲座笔记连续听写（生态绿植屋顶降温与质保）",
                "variant": "note",
                "source": "listening",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Turning finally to our concluding lecture section on urban green roofs, let's review the five-year Berlin audit.",
                    },
                    {
                        "speaker": "B",
                        "text": "Could you remind us how local authorities persuaded commercial warehouse owners to plant rooftops in the first place?",
                    },
                    {
                        "speaker": "A",
                        "text": "It began under a municipal initiative that rewarded builders who accommodated native bees on flat commercial roofs.",
                    },
                    {
                        "speaker": "A",
                        "text": "Moving on to thermal performance, sensors documented a striking cooling phenomenon during July heatwaves as rooftop plants released stored moisture.",
                    },
                    {
                        "speaker": "A",
                        "text": "By contrast with bare tar roofs, protective soil layers halved annual roof maintenance costs and came with a twenty-year leak warranty.",
                    },
                ],
                "wordLimit": "ONE WORD ONLY",
                "template": (
                    "Urban Green Roofs — Five-Year Berlin Audit\n"
                    "• Policy driver: a municipal [0] rewarded builders for creating rooftop bee habitats\n"
                    "• Thermal finding: plant moisture release produced a clear cooling [1] in July\n"
                    "• Financial gain: halved yearly [2] costs alongside a 20-year leak warranty"
                ),
                "answers": [["initiative"], ["phenomenon"], ["maintenance"]],
                "explanation": (
                    "第 1 空听辅元连读『a municipal_initiative』抓单数抽象名词 initiative（倡议/新方案）；"
                    "第 2 空看准空前冠词『a clear cooling』锁定单数原形 phenomenon（切勿误写成复数 phenomena）；"
                    "第 3 空 yearly 替换 annual，精准拼出高频易错词 maintenance（注意中间音节是 te 而非 tain）！"
                ),
            },
            {
                "kind": "mcq_single",
                "title": "Part 3 跨区抢读三人单选压测（绿植屋顶建筑师复盘）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Looking back at the airport cargo terminal green roof, Elena and Toby, which result surprised both of you most?",
                    },
                    {
                        "speaker": "B",
                        "text": "Well, I already knew crane installation fees would match tar roofs, and seeing wild bees arrive in the first week wasn't a shock to me.",
                    },
                    {
                        "speaker": "C",
                        "text": "Bees surprised me a bit, Elena, though I expected low crane costs too. What genuinely caught us both off guard was the acoustic data!",
                    },
                    {
                        "speaker": "B",
                        "text": "Spot on, Toby—neither of us predicted the damp volcanic substrate would cut indoor aircraft noise on the top office floor by half!",
                    },
                ],
                "questions": [
                    {
                        "prompt": "Which finding about sedum green roofs surprised both architects most?",
                        "options": [
                            "Installation cranes cost far less than conventional tar equipment.",
                            "Acoustic insulation cut top-floor aircraft noise by half indoors.",
                            "Wild pollinators colonised twenty-storey rooftops within one week.",
                        ],
                        "correctIndex": 1,
                        "explanation": "紧盯题干范围词 both！吊装成本两人都不意外（排除第 1 项），蜜蜂首周到访仅让 Toby 略感意外而 Elena 并不惊讶（单方惊讶，排除第 3 项）；唯有『caught us both off guard / neither of us predicted... cut indoor aircraft noise... by half』双方共同震惊，选第 2 项！",
                    },
                ],
            },
            {
                "kind": "matching",
                "title": "Part 3 屋顶耐旱植被材料配对（三种绿化植物实测评估）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Let's compare the three candidate plant species for the harbour library roof before we order trays.",
                    },
                    {
                        "speaker": "B",
                        "text": "Sedum Succulents came top in our summer trial—their fleshy leaves store rainwater so they stay lush through six-week droughts with zero irrigation pipes.",
                    },
                    {
                        "speaker": "A",
                        "text": "Impressive. What happened to the Wild Thyme Mats we planted on the seaward terrace?",
                    },
                    {
                        "speaker": "B",
                        "text": "They smelled lovely in May, yet salty sea spray scorched their leaves brown within a fortnight. And Tall Fescue Grass needs thirty centimetres of wet soil, which is far too heavy for the library's nineteenth-century timber beams.",
                    },
                ],
                "items": [
                    "Sedum Succulents",
                    "Wild Thyme Mats",
                    "Tall Fescue Grass",
                ],
                "options": [
                    "thrives without artificial watering through summer droughts",
                    "attracts nesting seagulls that damage solar skylight seals",
                    "requires deep soil layers too heavy for older timber roofs",
                    "releases fragrant oils that deter destructive roof beetles",
                    "turns brown rapidly when exposed to salty coastal breezes",
                ],
                "answer": [0, 4, 2],
                "explanation": (
                    "Q1 Sedum Succulents 对应『stay lush through six-week droughts with zero irrigation pipes』➔ 夏旱无需人工浇水（索引 0）；"
                    "Q2 Wild Thyme Mats 对应『salty sea spray scorched their leaves brown within a fortnight』➔ 遇含盐海风迅速变褐（索引 4）；"
                    "Q3 Tall Fescue Grass 对应『needs thirty centimetres of wet soil... far too heavy for... nineteenth-century timber beams』➔ 需厚土层对老木屋顶过重（索引 2）！"
                ),
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我同事汇总的最新统计数据保证，可持续屋顶能将年度维护成本减半。",
                "grammarHint": "主语 Recent statistics + 分词后置定语 compiled by my colleague + 谓语 guarantee that...",
                "chunks": [
                    "recent statistics",
                    "compiled by my colleague",
                    "guarantee that",
                    "sustainable roofs",
                    "halve annual maintenance costs",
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
