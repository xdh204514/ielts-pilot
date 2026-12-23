# -*- coding: utf-8 -*-
"""Stage 3 interactive lessons (L3.1 - L3.8, orders 15 - 22) for IELTS Pilot V5.

Focus: Input Skills (Reading & Listening) Methodology — Synonym Paraphrasing,
Anchor Hierarchy & Order Principle, TRUE/FALSE Polarity & Absolute Modifiers,
Curing NOT GIVEN Over-Inference, Paragraph Main Ideas & Parallel Reading,
Listening Part 2 Map Directions, Listening Part 3/4 Academic Signposts,
and the Stage 3 Dual-Pane Reading & Academic Listening Capstone Challenge.
"""

from __future__ import annotations

LESSONS_STAGE_3: list[dict] = [
    # =========================================================================
    # L3.1 — 雅思阅读唯一核心：四大同义替换套路
    # =========================================================================
    {
        "lessonId": "L3.1",
        "stageId": "stage_3",
        "order": 15,
        "skillTag": "reading",
        "title": "雅思阅读唯一核心：四大同义替换套路",
        "subtitle": "戒掉『Ctrl+F 找原词』执念，一眼看穿近义换词、词性变形、上下义概括与正话反说",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.1_s1",
                "badge": "核心方法 1/3",
                "headline": "套路一 & 二：近义学术词替换 + 同根词性变形",
                "explanation": (
                    "零基础做阅读最大的误区，就是拿着题干里的词去原文找『一模一样的拼写』。剑桥考官的出题铁律是："
                    "题干用常见词（如 worsen / speed up / sharp drop），原文必定换成学术高阶词或改变词性"
                    "（如 deteriorated / accelerated / declined sharply）。只要意思等价，就是标准答案句！"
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
                            "label": "近义+词性替换（对应 experienced a sharp decline）",
                        },
                        {
                            "text": "after chemical fertilisers entered nearby streams",
                            "role": "modifier",
                            "label": "时间条件挂件",
                        },
                    ],
                    "zhTranslation": "在化肥进入附近溪流后，湿地水质迅速恶化。",
                },
                "quickCheck": {
                    "question": "若题干写『experienced a rapid decline in water quality』，上面原文哪处构成了同义替换？",
                    "options": [
                        "entered nearby streams（进入了附近溪流）",
                        "deteriorated rapidly（迅速恶化 = 质量急剧下降）",
                        "chemical fertilisers（化学肥料）",
                    ],
                    "correctIndex": 1,
                    "why": "动词 deteriorated（恶化）同义替换名词 decline（下降/变差），副词 rapidly 词性转换对应形容词 rapid——这是剑桥最高频的『近义词 + 词性变形』组合拳！",
                },
            },
            {
                "slideId": "L3.1_s2",
                "badge": "核心方法 2/3",
                "headline": "套路三：上下义词概括（具体名单 ➔ 分类大帽子）",
                "explanation": (
                    "原文喜欢列举具体的例子（下义词，如 cattle, sheep, and goats 或 buses and trams），"
                    "而题干绝不照抄名单，而是直接扣上一顶『分类大帽子』（上义概括词，如 livestock 家畜 或 public transit 公共交通）。"
                    "看到具体例子变概括大类，属于 100% 合法的同义归纳，千万别误判成 NOT GIVEN！"
                ),
                "visualExample": {
                    "sentence": "Indigenous bees, hoverflies, and night moths vanished across pesticide-heavy orchards.",
                    "highlights": [
                        {
                            "text": "Indigenous bees, hoverflies, and night moths",
                            "role": "subject",
                            "label": "具体下义名单（题干常概括为 native pollinating insects）",
                        },
                        {
                            "text": "vanished",
                            "role": "verb",
                            "label": "近义动词替换（对应 disappeared completely）",
                        },
                        {
                            "text": "across pesticide-heavy orchards",
                            "role": "modifier",
                            "label": "地点范围状语",
                        },
                    ],
                    "zhTranslation": "本土蜜蜂、食蚜蝇和夜蛾在大量使用农药的果园里绝迹了。",
                },
                "quickCheck": {
                    "question": "原文只提到了『cattle, sheep, and goats』，题干写成哪个词属于完全等价的『上义概括』？",
                    "options": [
                        "marine mammals（海洋哺乳动物）",
                        "wild carnivores（野生食肉动物）",
                        "domestic livestock（饲养家畜/牲畜）",
                    ],
                    "correctIndex": 2,
                    "why": "牛、绵羊、山羊统称为家畜（livestock）。把原文具体物种名单归纳为所属大类，是剑桥阅读 TRUE 与摘要填空题的招牌动作。",
                },
            },
            {
                "slideId": "L3.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "套路四：反义词 + 否定词（正话反说，极性不变）",
                "explanation": (
                    "很多同学一在原文看到 not / hardly / far from 就条件反射选 FALSE，结果正中圈套！"
                    "考官极爱『否定词 + 反义词』正话反说：did not fluctuate（没有波动）= remained stable（保持稳定）；"
                    "far from negligible（绝非微不足道）= considerable / significant（相当显著）。负负得正，意思完全一致！"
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
                    "zhTranslation": "尽管有猛烈的季节性台风，沿海红树林覆盖面积并未出现波动。",
                },
                "quickCheck": {
                    "question": "原文写某项生态损失『was far from negligible（远非微不足道）』，如果题干写『had a minimal impact（影响极小）』，应判什么？",
                    "options": [
                        "FALSE（原文负负得正表示『损失很大』，与题干『影响极小』正面冲突）",
                        "TRUE（negligible 和 minimal 都是微小的意思）",
                        "NOT GIVEN（原文没有给出具体百分比）",
                    ],
                    "correctIndex": 0,
                    "why": "只盯 negligible=minimal 就会掉坑！加上前面的否定词 far from（远非）后，原文意思是『绝不可忽视/影响巨大』，与题干 minimal impact 正面相反，必选 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "deteriorate",
                "syllables": ["de", "te", "ri", "o", "rate"],
                "morphemeTip": "de(向下/变坏) + terior(更差) + ate(动词后缀) ➔ 情况一路恶化（阅读常替换 worsen / decline）",
                "phonetic": "/dɪˈtɪəriəreɪt/",
                "pos": "v.",
                "zh": "恶化，变坏（常替换 worsen）",
            },
            {
                "word": "fluctuate",
                "syllables": ["fluc", "tu", "ate"],
                "morphemeTip": "fluct(波浪流动，同 fluent) + uate(动词) ➔ 像波浪一样上下起伏（did not fluctuate = remain stable）",
                "phonetic": "/ˈflʌktʃueɪt/",
                "pos": "v.",
                "zh": "波动，起伏不定",
            },
            {
                "word": "negligible",
                "syllables": ["neg", "li", "gi", "ble"],
                "morphemeTip": "neglect(忽视) 的同源词根 + ible(可……的) ➔ 小到可以忽略不计的（常考 far from negligible = 不可忽视）",
                "phonetic": "/ˈneɡlɪdʒəbl/",
                "pos": "adj.",
                "zh": "微不足道的，可忽略不计的",
            },
            {
                "word": "abundant",
                "syllables": ["a", "bun", "dant"],
                "morphemeTip": "ab(加强) + und(波浪涌出) + ant(形容词) ➔ 多得像浪花涌出来（常替换 plentiful / rich）",
                "phonetic": "/əˈbʌndənt/",
                "pos": "adj.",
                "zh": "丰富的，充裕的",
            },
            {
                "word": "livestock",
                "syllables": ["live", "stock"],
                "morphemeTip": "live(活的) + stock(存货/资产) ➔ 农场里活的资产，即牛羊等家畜（cattle / sheep 的经典上义词）",
                "phonetic": "/ˈlaɪvstɒk/",
                "pos": "n.",
                "zh": "家畜，牲畜（不可数或集合名词）",
            },
            {
                "word": "vanish",
                "syllables": ["van", "ish"],
                "morphemeTip": "van(空无，同 vacant 空的) + ish(动词后缀) ➔ 变成空无一物（常替换 disappear / die out）",
                "phonetic": "/ˈvænɪʃ/",
                "pos": "v.",
                "zh": "突然消失，绝迹",
            },
            {
                "word": "accelerate",
                "syllables": ["ac", "cel", "er", "ate"],
                "morphemeTip": "ac(加强) + celer(速度) + ate(使……) ➔ 使速度越来越快（常替换 speed up / hasten）",
                "phonetic": "/əkˈseləreɪt/",
                "pos": "v.",
                "zh": "加速，促进",
            },
            {
                "word": "indigenous",
                "syllables": ["in", "dig", "e", "nous"],
                "morphemeTip": "indi(在内部) + gen(出生/产生，同 gene) + ous ➔ 在当地土生土长的（常替换 native / local）",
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
                    "intensive grazing 替换 intensive livestock farming！B 项把 far from negligible（绝非微不足道）看反了；C 项与 could vanish 矛盾。"
                ),
            },
        },
        "scaffoldedDrills": [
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
                    "标准『反义双重否定 + 时间概括』同义替换！原文 did not fluctuate（没有波动）= 题干 remained stable（保持稳定）；"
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
                    "原文 native frogs, lizards, and small marsupials 上义概括为 indigenous wetland wildlife，但关键考点处写的是 "
                    "far from negligible（绝非微不足道的，即死亡率很高），与题干 only minimal deaths（仅造成极少死亡）正面相反，选 FALSE！"
                ),
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 同义替换 四大套路", "IELTS reading paraphrase hypernym"],
    },

    # =========================================================================
    # L3.2 — 拒绝全文从头傻读：锚点分级定位与顺序原则
    # =========================================================================
    {
        "lessonId": "L3.2",
        "stageId": "stage_3",
        "order": 16,
        "skillTag": "reading",
        "title": "拒绝全文从头傻读：锚点分级定位与顺序原则",
        "subtitle": "用『年代数字 > 大写专名 > 具体器物怪词』三秒锁门牌，靠三明治顺序夹逼零返工",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.2_s1",
                "badge": "核心方法 1/3",
                "headline": "定位词分三六九等：专挑考官『改不掉』的铁锚！",
                "explanation": (
                    "为什么你拿着题干去扫读，扫了两遍还找不到在哪一段？因为你划错了定位词！"
                    "【一级铁锚】年代数字（1858 / 35%）、大写专名（Brunel / Atlantic）——一眼跳出，极少改写；"
                    "【二级铜锚】具体器物或专业名词（telegraph cable / patent / steam apparatus）——难换词；"
                    "【三级废锚】全文中心词与普通动词（history / develop / change）——满篇都是，拿它定位必迷路！"
                ),
                "visualExample": {
                    "sentence": "In 1858, financier Cyrus Field funded the first transatlantic telegraph apparatus.",
                    "highlights": [
                        {
                            "text": "1858",
                            "role": "signal",
                            "label": "一级铁锚（阿拉伯年代数字，扫读一眼锁定）",
                        },
                        {
                            "text": "Cyrus Field",
                            "role": "subject",
                            "label": "一级铁锚（大写人名专名，原文绝不改写）",
                        },
                        {
                            "text": "funded",
                            "role": "verb",
                            "label": "三级考点动词（极易被替换为 financed / backed）",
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
                    "why": "全文都在讲海事贸易（Maritime trade），拿它找等于大海捞针；expanded rapidly 随时会被改写；唯有大写专名 Suez Canal 和数字 1869 像钉子一样钉在原文段落里！",
                },
            },
            {
                "slideId": "L3.2_s2",
                "badge": "核心方法 2/3",
                "headline": "顺序出题铁律与『三明治夹逼定位法』",
                "explanation": (
                    "剑桥阅读的判断题（T/F/NG）、填空题、单选题严格遵守【原文先后顺序出题（Chronological Order）】！"
                    "万一第 2 题没有数字和大写，扫了 15 秒没找到，千万别从第 1 段重头傻读！"
                    "立刻看第 3 题的一级铁锚：只要第 1 题在第二段开头、第 3 题在第三段末尾，第 2 题就 100% 被夹在它们中间！"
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
                            "label": "第3题铁锚（锁定下界后，倒推上方夹层即可抓出第2题）",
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
                    "question": "做判断题时：第 1 题已在 B 段第 2 行做完，第 2 题没找到，第 3 题靠人名定位在 C 段第 4 行。此时第 2 题只可能在哪？",
                    "options": [
                        "A 段（得回文章最开头重新找）",
                        "B 段第 3 行到 C 段第 3 行之间的夹层里",
                        "D 段或文章最后一段",
                    ],
                    "correctIndex": 1,
                    "why": "这就是『三明治夹逼法』的威力！利用顺序原则直接把 800 词全文缩小到短短 6～8 行的夹层区间，再难的同义改写也无处遁形。",
                },
            },
            {
                "slideId": "L3.2_s3",
                "badge": "考场避坑 3/3",
                "headline": "分清『定位词找门牌』与『考点词定生死』",
                "explanation": (
                    "找到锚点词所在的那句话，只代表你『敲对了门牌号』，绝不代表这题就选 TRUE！"
                    "句子里的名词专名负责定位，而动词、形容词、比较级、时间状语才是决定对错的【考点词】。"
                    "必须养成两步习惯：① 用铁锚 3 秒锁句 ➔ ② 逐一核对句中谓语和修饰语是否被篡改！"
                ),
                "visualExample": {
                    "sentence": "Optical semaphore towers became obsolete shortly after electric telegraphs gained patent protection.",
                    "highlights": [
                        {
                            "text": "Optical semaphore towers",
                            "role": "subject",
                            "label": "二级定位锚点（光学信号塔）",
                        },
                        {
                            "text": "became obsolete",
                            "role": "verb",
                            "label": "核心考点（变得过时淘汰——小心题干偷换成 remained popular）",
                        },
                        {
                            "text": "shortly after electric telegraphs gained patent protection",
                            "role": "modifier",
                            "label": "时间先后考点（在电报获专利后不久）",
                        },
                    ],
                    "zhTranslation": "在电报获得专利保护后不久，光学信号塔就被淘汰了。",
                },
                "quickCheck": {
                    "question": "上句中若题干写『Optical semaphore towers remained widely used long after electric telegraphs gained patents』，错在哪？",
                    "options": [
                        "定位词错了，原文没提信号塔和电报专利",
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
                "morphemeTip": "chron(时间，同 chronic) + o + log(记录/逻辑) + ical ➔ 按时间先后顺序排列的",
                "phonetic": "/ˌkrɒnəˈlɒdʒɪkl/",
                "pos": "adj.",
                "zh": "按时间先后顺序的",
            },
            {
                "word": "patent",
                "syllables": ["pat", "ent"],
                "morphemeTip": "pat(公开展示的官方特许状) + ent ➔ 发明专利权（工业科技史阅读高频二级锚点词）",
                "phonetic": "/ˈpætnt/",
                "pos": "n.",
                "zh": "专利，专利权；v. 获得专利",
            },
            {
                "word": "maritime",
                "syllables": ["mar", "i", "time"],
                "morphemeTip": "mari(海洋，同 marine) + time ➔ 与航海、海事贸易有关的（常替换 naval / sea-going）",
                "phonetic": "/ˈmærɪtaɪm/",
                "pos": "adj.",
                "zh": "海事的，航海的，沿海的",
            },
            {
                "word": "obsolete",
                "syllables": ["ob", "so", "lete"],
                "morphemeTip": "ob(离开/不再) + solete(习惯使用) ➔ 不再被使用、被时代淘汰的（常替换 outdated / outmoded）",
                "phonetic": "/ˈɒbsəliːt/",
                "pos": "adj.",
                "zh": "淘汰的，过时的，废弃的",
            },
            {
                "word": "apparatus",
                "syllables": ["ap", "pa", "ra", "tus"],
                "morphemeTip": "ap(去) + par(准备，同 prepare) + atus(装置) ➔ 备好用于实验或通信的一整套仪器装置（替换 equipment）",
                "phonetic": "/ˌæpəˈreɪtəs/",
                "pos": "n.",
                "zh": "仪器，装置，器械",
            },
            {
                "word": "pioneer",
                "syllables": ["pi", "o", "neer"],
                "morphemeTip": "原指开路先锋兵 + eer(人/动作) ➔ 率先开创某项技术（作动词常替换 initiate / introduce）",
                "phonetic": "/ˌpaɪəˈnɪə(r)/",
                "pos": "v.",
                "zh": "开创，倡导；n. 先驱者",
            },
            {
                "word": "merchandise",
                "syllables": ["mer", "chan", "dise"],
                "morphemeTip": "merchant(商人) + dise(物品后缀) ➔ 商人运输买卖的货物商品（常替换 commercial goods / cargo）",
                "phonetic": "/ˈmɜːtʃəndaɪs/",
                "pos": "n.",
                "zh": "商品，货物（不可数名词）",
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
                    "先盯紧 1851 与 English Channel 确定前半段，再紧接着锁定带连字符专有怪词 gutta-percha",
                    "直接搜索常见动词 changed 或 improved",
                ],
                "correctIndex": 1,
                "explanation": (
                    "1851 与大写 English Channel 是一级铁锚，带连字符的具体材料怪词 gutta-percha 是极佳的二级定位锚点，"
                    "两者结合不到 3 秒即可精准锁死第三句！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【选锚点微练】请点击选出下面这道题干里最不容易被改写的 2 个『一级铁锚词』（1 个年份数字 + 1 个大写人名）：",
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
                    "干得漂亮！『1866,』是四位年代数字，『Brunel』是大写人名专名，这两颗铁钉在原文中几乎不可能被改写；"
                    "而 dramatically improved / cargo efficiency 则是极易发生同义替换的考点部分。"
                ),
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
                "step1Hint": "先靠一级铁锚『1851』锁定这句，再看后半句『coastal beacons（沿海灯塔信号）』到底是取代了电缆，还是自己被淘汰了？",
                "explanation": (
                    "靠 1851 与 coastal beacons 3 秒敲对门牌号后，核对考点词：原文说沿海视觉信号塔『rapidly became obsolete（迅速被淘汰过时）』，"
                    "题干却说它『继续取代海底电缆』，事实完全颠倒，必选 FALSE！"
                ),
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 定位词分级", "雅思阅读 顺序原则 三明治定位法"],
    },

    # =========================================================================
    # L3.3 — 极性判断（一）：TRUE 同义复述 vs FALSE 绝对词偷换
    # =========================================================================
    {
        "lessonId": "L3.3",
        "stageId": "stage_3",
        "order": 17,
        "skillTag": "reading",
        "title": "极性判断（一）：TRUE 同义复述 vs FALSE 绝对词偷换",
        "subtitle": "吃透学术严谨限定词，一眼识破 only / exclusively / all / permanent 的致命偷换",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.3_s1",
                "badge": "核心方法 1/3",
                "headline": "什么时候放心选 TRUE？—— 范围对等 + 同义复述",
                "explanation": (
                    "很多同学不敢选 TRUE，总觉得题干和原文长得不像。记住 TRUE 的唯一标准："
                    "不需要你脑补任何额外前提，光凭原文那一句话就能 100% 推导出题干！"
                    "特别是程度限定词的对等转换：predominantly / largely ⇄ mainly / for the most part；"
                    "reversible ⇄ can be restored to normal。"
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
                            "label": "程度限定词（主要地/绝大多数情况下 = in most cases）",
                        },
                        {
                            "text": "reversible",
                            "role": "object",
                            "label": "核心表语（可逆转恢复的 = temporary / can recover）",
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
                "slideId": "L3.3_s2",
                "badge": "核心方法 2/3",
                "headline": "FALSE 第一类铁证：动作极性或属性正面唱反调",
                "explanation": (
                    "当原文和题干针对同一件事给出了【水火不容的反义词】时，直接判 FALSE！"
                    "医学与心理阅读最爱考三组反义对撞："
                    "① inhibit（抑制）vs stimulate（刺激/促进）；"
                    "② chronic / permanent（长期慢性的/永久的）vs acute / temporary / reversible（短暂可逆的）；"
                    "③ mandatory（强制的）vs voluntary（自愿的）。"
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
                "slideId": "L3.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "FALSE 第二类铁证：绝对词杀手（only / exclusively / all）",
                "explanation": (
                    "剑桥学术文章说话极度严谨，常写『受 A、B 等多种因素影响』或『主要（predominantly / mainly）取决于 A』。"
                    "一旦题干突然冒出【exclusively / solely / only（唯独只靠）】【all / every（所有无一例外）】【never（绝不）】，"
                    "立刻回原文核对范围！只要原文明确提到了其他并列因素或留了余地（『主要』≠『唯一』），直接秒杀判 FALSE！"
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
                            "label": "反杀证据（还有日间有氧运动共同参与！）",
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
                    "why": "切记不盲猜、凭证据！原文既有 predominantly（主要而非全部），又明确列出了第二个因素 daytime aerobic exercise，直接粉碎了题干的 exclusively（唯一排他），证据确凿选 FALSE！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "exclusively",
                "syllables": ["ex", "clu", "sive", "ly"],
                "morphemeTip": "ex(往外) + clus(关门排斥，同 close) + ively ➔ 把其他全关在门外，即『唯一地、排他地』（= only / solely）",
                "phonetic": "/ɪkˈskluːsɪvli/",
                "pos": "adv.",
                "zh": "唯一地，专门地，排他地",
            },
            {
                "word": "inhibit",
                "syllables": ["in", "hib", "it"],
                "morphemeTip": "in(往里) + hibit(按住/握住，同 habit) ➔ 死死按住不让发生，即『抑制、阻碍』（反义词 stimulate）",
                "phonetic": "/ɪnˈhɪbɪt/",
                "pos": "v.",
                "zh": "抑制，阻碍，阻止",
            },
            {
                "word": "stimulate",
                "syllables": ["stim", "u", "late"],
                "morphemeTip": "stimul(刺/激励) + ate(动词) ➔ 刺激生长或激发活力（常替换 boost / trigger / promote）",
                "phonetic": "/ˈstɪmjuleɪt/",
                "pos": "v.",
                "zh": "刺激，激发，促进",
            },
            {
                "word": "chronic",
                "syllables": ["chron", "ic"],
                "morphemeTip": "chron(时间) + ic(形容词) ➔ 拖了很长时间的，即『慢性的、长期顽固的』（反义词 acute 急性的）",
                "phonetic": "/ˈkrɒnɪk/",
                "pos": "adj.",
                "zh": "慢性的，长期的",
            },
            {
                "word": "cognitive",
                "syllables": ["cog", "ni", "tive"],
                "morphemeTip": "cogn(知道/认识，同 recognize) + itive ➔ 与大脑认识世界有关的，即『认知的』",
                "phonetic": "/ˈkɒɡnətɪv/",
                "pos": "adj.",
                "zh": "认知的，感知能力的",
            },
            {
                "word": "reversible",
                "syllables": ["re", "vers", "i", "ble"],
                "morphemeTip": "re(往回) + vers(转) + ible(可……的) ➔ 可以转回原状的（反义词 irreversible / permanent）",
                "phonetic": "/rɪˈvɜːsəbl/",
                "pos": "adj.",
                "zh": "可逆的，可恢复原状的",
            },
            {
                "word": "fatigue",
                "syllables": ["fa", "tigue"],
                "morphemeTip": "法语借词音节 fa + tigue(/tiːɡ/) ➔ 极度疲劳、精疲力竭（常替换 exhaustion / tiredness）",
                "phonetic": "/fəˈtiːɡ/",
                "pos": "n.",
                "zh": "疲劳，疲乏",
            },
            {
                "word": "predominantly",
                "syllables": ["pre", "dom", "i", "nant", "ly"],
                "morphemeTip": "pre(在前) + domin(统治/主导，同 dominate) + antly ➔ 占主导地位地、绝大多数地（= mainly，不等于 only！）",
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
        ],
        "optionalSearchKeywords": ["雅思阅读 TRUE FALSE 绝对词陷阱", "exclusively solely 雅思判断题"],
    },

    # =========================================================================
    # L3.4 — 极性判断（二）：彻底治好 NOT GIVEN 过度脑补症
    # =========================================================================
    {
        "lessonId": "L3.4",
        "stageId": "stage_3",
        "order": 18,
        "skillTag": "reading",
        "title": "极性判断（二）：彻底治好 NOT GIVEN 过度脑补症",
        "subtitle": "用『共存测试法』划清 FALSE 与 NG 生死线，秒破强加比较、脑补意图与强行因果",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.4_s1",
                "badge": "核心方法 1/3",
                "headline": "终极分界尺：把题干塞回原文，看两句话『打不打架』！",
                "explanation": (
                    "为什么你总把 NOT GIVEN 错选成 FALSE？因为你把『原文没说』当成了『原文反对』！"
                    "考场只需做一步【共存测试】：假设题干说的是真话，再读一遍原文——"
                    "① 两句话水火不容、必有一假（打架了！）➔ 选 FALSE；"
                    "② 两句话完全可以同时成立、互不打脸（只是原文没提这茬）➔ 必选 NOT GIVEN！"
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
                            "label": "谓语 1",
                        },
                        {
                            "text": "congestion charges",
                            "role": "object",
                            "label": "宾语 1（拥堵费）",
                        },
                        {
                            "text": "and commuter cycling rose noticeably",
                            "role": "signal",
                            "label": "并列客观事实（未提当局『原本主观目的是不是为了推广自行车』！）",
                        },
                    ],
                    "zhTranslation": "市政当局于 2018 年开征拥堵费，通勤骑行人数也随之明显上升。",
                },
                "quickCheck": {
                    "question": "对照上句，若题干写『Commuters preferred cycling because bicycles were cheaper than buses』，做共存测试应判？",
                    "options": [
                        "FALSE（因为是因为收拥堵费才骑车的，不是因为比公交便宜）",
                        "NOT GIVEN（原文压根没提公交票价和通勤者主观心理偏好，两句话互不冲突，纯属无中生有）",
                        "TRUE（骑车肯定比坐公交省钱，这是生活常识）",
                    ],
                    "correctIndex": 1,
                    "why": "千万收起『生活常识脑补』！原文既没提 bus 票价，也没提通勤者内心更喜欢什么。题干哪怕是真的也和原文不打架，标准 NOT GIVEN！",
                },
            },
            {
                "slideId": "L3.4_s2",
                "badge": "核心方法 2/3",
                "headline": "NG 头号杀手：强加比较级（more... than / outweigh）",
                "explanation": (
                    "剑桥考官设计 NOT GIVEN 最爱的套路，没有之一："
                    "原文前半句提到了 A（如地铁扩建花了巨资），后半句提到了 B（如步行街改造很受欢迎），"
                    "但原文【自始至终没有把 A 和 B 摆上天平比高低】！"
                    "此时题干只要出现 more / less / faster than / outweigh / the most...，连想都不用想，直接秒选 NOT GIVEN！"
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
                            "label": "对象 B（步行街振兴商铺 —— 注意：全文未比较 A 和 B 谁更有效！）",
                        },
                    ],
                    "zhTranslation": "过路费收入帮助补贴了电动公交，而新建的步行区则重振了市中心商铺。",
                },
                "quickCheck": {
                    "question": "基于上句，题干：『Pedestrian zones brought greater economic benefits to the city than electric buses.』应选？",
                    "options": [
                        "NOT GIVEN（A 和 B 都在原文出现了，但『greater... than』比较关系纯属题干硬塞！）",
                        "TRUE（因为商铺重振就是经济效益更大）",
                        "FALSE（公交拿了补贴说明公交效益更差）",
                    ],
                    "correctIndex": 0,
                    "why": "A（electric buses）和 B（pedestrian zones）两个定位词全都能在原文找到，最容易诱骗新手乱推！但原文根本没做经济效益对比，一剑封喉选 NOT GIVEN。",
                },
            },
            {
                "slideId": "L3.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "NG 二号与三号杀手：脑补主观态度 & 强行嫁接因果",
                "explanation": (
                    "见到题干出现这两类词，立刻拉响 NOT GIVEN 最高警报："
                    "①【主观意愿/情绪词】aimed to（旨在）、reluctant（不情愿的）、regretted（后悔）——原文若只陈述冷冰冰的客观动作或数字，绝不能替当事人猜心理；"
                    "②【强行因果词】triggered / led to / because ——原文若只说两件事先后或同时发生，绝不能强行认爹妈绑成因果！"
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
                        "原文仅用 and 并列陈述先后发生的两件事，完全没说票价上涨『导致（caused）』了写字楼空置，强加因果选 NOT GIVEN",
                        "先发生的事肯定导致后发生的事，应该选 TRUE",
                    ],
                    "correctIndex": 1,
                    "why": "『先后发生 ≠ 因果关系』是雅思学术逻辑的底线！原文没写明因果链条前，任何替作者脑补的 caused / because 一律判 NOT GIVEN。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "municipal",
                "syllables": ["mu", "nic", "i", "pal"],
                "morphemeTip": "muni(公共职责) + cip(拿/管) + al ➔ 城市公共管理的，即『市政的』（常替换 city / local government）",
                "phonetic": "/mjuːˈnɪsɪpl/",
                "pos": "adj.",
                "zh": "市政的，地方政府的",
            },
            {
                "word": "subsidise",
                "syllables": ["sub", "si", "dise"],
                "morphemeTip": "sub(在下面) + sid(坐/支撑) + ise(动词) ➔ 在底下拿钱托住，即『政府补贴、资助』（美式拼写 subsidize）",
                "phonetic": "/ˈsʌbsɪdaɪz/",
                "pos": "v.",
                "zh": "补贴，资助",
            },
            {
                "word": "congestion",
                "syllables": ["con", "ges", "tion"],
                "morphemeTip": "con(挤在一起) + gest(搬运/堆积) + ion ➔ 车辆全堵在一块儿，即『交通拥堵』（替换 heavy traffic）",
                "phonetic": "/kənˈdʒestʃən/",
                "pos": "n.",
                "zh": "拥堵，阻塞",
            },
            {
                "word": "reluctant",
                "syllables": ["re", "luc", "tant"],
                "morphemeTip": "re(反抗) + luct(挣扎) + ant ➔ 心里拧巴不愿干的（NG 题高频主观态度陷阱词，替换 unwilling）",
                "phonetic": "/rɪˈlʌktənt/",
                "pos": "adj.",
                "zh": "不情愿的，勉强的",
            },
            {
                "word": "revenue",
                "syllables": ["rev", "e", "nue"],
                "morphemeTip": "re(回) + ven(来，同 avenue) + ue ➔ 源源不断流回来的钱，即『财政税收、营业收入』",
                "phonetic": "/ˈrevənjuː/",
                "pos": "n.",
                "zh": "财政收入，税收，收益",
            },
            {
                "word": "commuter",
                "syllables": ["com", "mu", "ter"],
                "morphemeTip": "commute(每天往返上下班) + r(人) ➔ 每天跨区坐车上下班的『通勤族』",
                "phonetic": "/kəˈmjuːtə(r)/",
                "pos": "n.",
                "zh": "通勤者，远距离上下班的人",
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "ped(脚，同 pedal 脚踏板) + estrian ➔ 用脚走路的人，即『行人、步行者』（阅读听力双科必背拼写词！）",
                "phonetic": "/pəˈdestriən/",
                "pos": "n.",
                "zh": "行人，步行者；adj. 步行的",
            },
            {
                "word": "outweigh",
                "syllables": ["out", "weigh"],
                "morphemeTip": "out(超过/胜出) + weigh(称重) ➔ 在天平上分量压过对方，即『重要性或利弊大于……』（阅读大作文双栖核心词）",
                "phonetic": "/ˌaʊtˈweɪ/",
                "pos": "v.",
                "zh": "（在重要性、利益上）超过，大于",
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
                    "Suburban motorists were hesitant at first to stop driving their own vehicles. (这是 TRUE)",
                    "Express buses carried more daily commuters than suburban rail lines after 2006. (强加公交与铁路运量比较！)",
                    "Operating the toll cameras cost more than the environmental benefits achieved. (这是与最后一句相反的 FALSE)",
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
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Municipal transport planners used annual toll revenue to subsidise twenty express bus routes, "
                    "while widened pedestrian plazas attracted record weekend shoppers."
                ),
                "evidencePhrase": "subsidise twenty express bus routes",
                "statement": "More toll revenue was spent on widening pedestrian plazas than on subsidising express bus routes.",
                "answer": "NOT GIVEN",
                "step1Hint": "原文确实既提到了『补贴快速公交』也提到了『拓宽步行广场』，但请检查：原文有没有把两者的『花费金额』摆在一起比大小？",
                "explanation": (
                    "头号 NG 陷阱『强加比较级（More... than）』！原文只说用过路费收入补贴了快速公交，甚至都没提步行广场是不是用过路费建的，"
                    "更没有对比两边谁花钱更多，千万别脑补选 FALSE，必选 NOT GIVEN！"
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
                "step1Hint": "看后半句关于『factory labourers』的证据：原文只说了客观经济事实『票价负担不起』，有没有提他们『主观更喜欢走路或讨厌拥挤』？",
                "explanation": (
                    "典型『无中生有主观偏好与因果』陷阱！坐不起电车（unaffordable）是客观经济能力，绝不等于心里更喜欢走路或嫌电车挤（preferred / disliked），"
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
                "step1Hint": "注意和上面两道 NG 对比！这回原文【亲口做了高低比较（outweigh 超过）】，题干把天平两头颠倒过来，还算不算没提？",
                "explanation": (
                    "对比顿悟时刻！当原文【没有比较】题干硬比 ➔ NOT GIVEN；当原文【明确比了 A > B（收益 outweigh 成本）】，"
                    "而题干非说 B > A（成本 greater than 收益）➔ 天平直接冲突打脸，必选 FALSE！"
                ),
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 FALSE 和 NOT GIVEN 区别", "雅思阅读 强加比较级 NOT GIVEN"],
    },

    # =========================================================================
    # L3.5 — 段落主旨与平行阅读法：一趟读完多题型不返工
    # =========================================================================
    {
        "lessonId": "L3.5",
        "stageId": "stage_3",
        "order": 19,
        "skillTag": "reading",
        "title": "段落主旨与平行阅读法：一趟读完多题型不返工",
        "subtitle": "靠『首二句 + 转折后』秒杀 List of Headings，左手主旨右手细节一趟收割",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.5_s1",
                "badge": "核心方法 1/3",
                "headline": "段落主旨（Heading 题）铁律：首句探路，转折定乾坤！",
                "explanation": (
                    "做段落标题配对（List of Headings）最忌讳把整段每个细节都揉在一起凑印象！"
                    "英文学术段 85% 只有两种骨架："
                    "①【开门见山】第 1 句直接亮总论点，无转折；"
                    "②【欲扬先抑】第 1 句先摆靶子（Conventional wisdom / The prevailing view... 传统普遍认为……），"
                    "第 2～3 句甩出 However / Yet + 实证反驳（empirical data contradict...）——转折词后面这句才是全段真正的灵魂主旨！"
                ),
                "visualExample": {
                    "sentence": "Conventional management theory prized strict hierarchy; however, empirical studies show workplace autonomy boosts innovation.",
                    "highlights": [
                        {
                            "text": "Conventional management theory",
                            "role": "modifier",
                            "label": "前半句旧观念靶子（千万别选进 Heading！）",
                        },
                        {
                            "text": "however",
                            "role": "signal",
                            "label": "主旨反转路标（真正的段落中心在它后面！）",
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
                        {
                            "text": "innovation",
                            "role": "object",
                            "label": "核心宾语",
                        },
                    ],
                    "zhTranslation": "传统管理理论推崇严格的等级制度；然而实证研究表明，职场自主权能促进创新。",
                },
                "quickCheck": {
                    "question": "假如某段开头就是上面这句，后面举了某科技公司的例子，这段正确的 Heading（段落小标题）应该选？",
                    "options": [
                        "The historical benefits of strict corporate hierarchy（掉进前半句旧靶子陷阱！）",
                        "Evidence challenging traditional views on employee independence（实证推翻旧观念：员工自主权更有益）",
                        "How one software company trained its junior engineers（掉进后文细节例子陷阱！）",
                    ],
                    "correctIndex": 1,
                    "why": "A 项抄了转折前被批判的旧靶子，C 项抄了后文支撑论点的局部例子；唯有 B 项精准概括了『however 之后实证证据推翻传统层级观、肯定员工自主（autonomy=independence）』！",
                },
            },
            {
                "slideId": "L3.5_s2",
                "badge": "核心方法 2/3",
                "headline": "Heading 题头号干扰项：『局部例子篡夺全段王位』",
                "explanation": (
                    "一旦在段落中间看到 For instance / Specifically / In a 2022 Dublin survey...，"
                    "心里要立刻画一道横线：后面所有的具体城市、具体百分比、具体人名都只是为了伺候前面主题句的『小跟班』！"
                    "如果某个 Heading 选项把例子里的局部细节词原封不动抄了上去，99% 是以偏概全的诱饵，直接划掉！"
                ),
                "visualExample": {
                    "sentence": "For instance, Dublin software teams adopting collaborative schedules cut staff turnover by thirty percent.",
                    "highlights": [
                        {
                            "text": "For instance",
                            "role": "signal",
                            "label": "举例信号（提示以下内容皆为局部论据，绝非全段主旨！）",
                        },
                        {
                            "text": "Dublin software teams",
                            "role": "subject",
                            "label": "局部例子主语（若 Heading 出现 Dublin software 必是干扰项）",
                        },
                        {
                            "text": "cut",
                            "role": "verb",
                            "label": "例子谓语",
                        },
                        {
                            "text": "staff turnover",
                            "role": "object",
                            "label": "例子宾语",
                        },
                    ],
                    "zhTranslation": "例如，采用协作排班制的都柏林软件团队将员工流失率降低了 30%。",
                },
                "quickCheck": {
                    "question": "在段落中看到『To illustrate this trend, researchers tracked 400 bakers in Lyon...』，这句在 Heading 题里该怎么处理？",
                    "options": [
                        "重点精读里昂面包师的每一个数字，选含有 French bakeries 的标题",
                        "识别出 To illustrate 是举例信号，直接看它前面那句『this trend』指代的主题句来选 Heading",
                        "例子越长越是段落主旨",
                    ],
                    "correctIndex": 1,
                    "why": "To illustrate this trend（为了说明这一趋势）明明白白告诉你：真正的段落主旨就是它前面那句『this trend』！例子只管跳过或留给后面的细节判断题。",
                },
            },
            {
                "slideId": "L3.5_s3",
                "badge": "考场提速 3/3",
                "headline": "平行阅读法：一趟过河，绝不把 900 词长文啃三遍！",
                "explanation": (
                    "为什么别人 18 分钟做完一篇，你 25 分钟还做不完？因为你做完 Q1-5 Heading，又重头读第二遍做 Q6-10 判断，再读第三遍做 Q11-13 填空！"
                    "【平行阅读三步曲】：① 先把每种题型的『前 2 道题铁锚词』同时圈出来记在脑子里；"
                    "② 精读 A 段首二句与转折句 ➔ 顺手选出 A 段 Heading；"
                    "③ 目光扫完 A 段其余行，看刚才圈的判断/填空锚点有没有撞上，撞上当场解决，没撞上立刻进 B 段！"
                ),
                "visualExample": {
                    "sentence": "By pairing paragraph main ideas with anchored detail questions simultaneously, test-takers eliminate repetitive rereading.",
                    "highlights": [
                        {
                            "text": "By pairing paragraph main ideas with anchored detail questions simultaneously",
                            "role": "modifier",
                            "label": "核心策略（每读一段：左手收主旨 Heading + 右手收落在该段的锚点细节题）",
                        },
                        {
                            "text": "test-takers",
                            "role": "subject",
                            "label": "主语",
                        },
                        {
                            "text": "eliminate",
                            "role": "verb",
                            "label": "核心收益动词（彻底消除）",
                        },
                        {
                            "text": "repetitive rereading",
                            "role": "object",
                            "label": "浪费时间的元凶（重复返工重读）",
                        },
                    ],
                    "zhTranslation": "通过将段落大意与带锚点的细节题同步配对处理，考生能彻底告别重复返工重读。",
                },
                "quickCheck": {
                    "question": "某篇阅读有 Q1-5 段落标题（Heading）和 Q6-10 判断题（T/F/NG）。开始读 Paragraph A 之前，最高效的准备动作是？",
                    "options": [
                        "只看 Heading 选项，完全不看 Q6-10，等全文 Heading 做完再从头读第二遍",
                        "快速扫读 Heading 关键词，同时圈出 Q6 和 Q7 的一级定位锚点，每读完一段把主旨和撞上的判断题一锅端",
                        "先把整篇 900 词文章不看题通读翻译一遍",
                    ],
                    "correctIndex": 1,
                    "why": "各题型内部是按顺序出的，把各题型排头的 1～2 个铁锚装在口袋里按段推进，一趟通读就能把两三大题同步清空，每篇至少省下 6 分钟！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "conventional",
                "syllables": ["con", "ven", "tion", "al"],
                "morphemeTip": "con(共同) + vent(走到一起形成的惯例) + ional ➔ 传统的、常规的（段首出现常为欲扬先抑的『旧观念靶子』）",
                "phonetic": "/kənˈvenʃənl/",
                "pos": "adj.",
                "zh": "传统的，常规的，因循守旧的",
            },
            {
                "word": "prevailing",
                "syllables": ["pre", "vail", "ing"],
                "morphemeTip": "pre(在前) + vail(力量占上风，同 value) + ing ➔ 当前占主流盛行的（prevailing view 常接 however 反转）",
                "phonetic": "/prɪˈveɪlɪŋ/",
                "pos": "adj.",
                "zh": "盛行的，普遍的，占主流的",
            },
            {
                "word": "contradict",
                "syllables": ["con", "tra", "dict"],
                "morphemeTip": "contra(相反/对抗) + dict(说，同 dictionary) ➔ 唱反调、反驳、与……相矛盾",
                "phonetic": "/ˌkɒntrəˈdɪkt/",
                "pos": "v.",
                "zh": "反驳，与……相矛盾",
            },
            {
                "word": "empirical",
                "syllables": ["em", "pir", "i", "cal"],
                "morphemeTip": "empir(实验/亲身试验，同 experiment) + ical ➔ 靠真实实验和调查数据说话的，即『实证的』",
                "phonetic": "/ɪmˈpɪrɪkl/",
                "pos": "adj.",
                "zh": "实证的，以实验或观察为依据的",
            },
            {
                "word": "hierarchy",
                "syllables": ["hi", "er", "ar", "chy"],
                "morphemeTip": "hier(神圣/高阶) + archy(统治秩序) ➔ 一层压一层的金字塔『等级制度、管理层级』",
                "phonetic": "/ˈhaɪərɑːki/",
                "pos": "n.",
                "zh": "等级制度，层级体系",
            },
            {
                "word": "autonomy",
                "syllables": ["au", "ton", "o", "my"],
                "morphemeTip": "auto(自己) + nom(法则/管理) + y ➔ 自己管自己，即『自主权、自治能力』",
                "phonetic": "/ɔːˈtɒnəmi/",
                "pos": "n.",
                "zh": "自主权，独立性，自治",
            },
            {
                "word": "collaborative",
                "syllables": ["col", "lab", "o", "ra", "tive"],
                "morphemeTip": "col(共同) + labor(劳动工作) + ative ➔ 大家一起干活的，即『协作的、合作完成的』",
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
                    "Why Helsinki engineering firms suffered from patent delays（掉进末尾举例细节陷阱！）",
                    "Research evidence overturning traditional beliefs about strict workplace control（实证推翻严苛层级管控的旧观念）",
                    "The enduring necessity of conventional office supervision（把段首被反驳的靶子当成了作者观点！）",
                ],
                "correctIndex": 1,
                "explanation": (
                    "第一句是『prevailing assumption / conventional...（旧观念靶子）』，第二、三句『However, empirical findings contradict... autonomy...』"
                    "才是统领全段的核心主旨，最后一句『For example, Helsinki...』只是支撑论据。B 项精准命中转折后的灵魂主旨！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【抓段落主旨微练】在这句『先抑后扬』的中心句里，请点击选出 however 之后真正统领全段的『1 个核心主语名词』和『1 个核心谓语动词』（共 2 个词）：",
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
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Large-scale empirical findings now directly contradict this top-down hierarchy model. "
                    "For example, a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays."
                ),
                "evidencePhrase": "a three-year audit of Helsinki engineering firms recorded twenty-four percent fewer patent delays",
                "statement": "Flexible working hours eliminated all patent delays across Helsinki engineering companies.",
                "answer": "FALSE",
                "step1Hint": "平行阅读顺手做细节题！靠铁锚『Helsinki』锁死最后一句，核对『fewer（减少了 24%）』和题干绝对词『eliminated all（彻底消除了所有）』！",
                "explanation": (
                    "平行阅读实战：选完段落 Heading 后顺手靠大写铁锚 Helsinki 解决细节题——原文说延误『减少了 24%（仍有 76% 存在）』，"
                    "题干用绝对词 eliminated all（消除全部 100% 延误）夸大事实，正面冲突选 FALSE！"
                ),
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 List of Headings 技巧", "雅思平行阅读法 教程"],
    },

    # =========================================================================
    # L3.6 — 听力 Part 2 地图方位课：基准点导航与高频方位表达
    # =========================================================================
    {
        "lessonId": "L3.6",
        "stageId": "stage_3",
        "order": 20,
        "skillTag": "listening",
        "title": "听力 Part 2 地图方位课：基准点导航与必背方位词",
        "subtitle": "开播前 20 秒钉死 Entrance 起点与罗盘，听懂 adjacent to / opposite / junction 零迷路",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.6_s1",
                "badge": "核心方法 1/3",
                "headline": "读图黄金 20 秒：锁罗盘、钉起点、默念已知旧地标！",
                "explanation": (
                    "为什么地图题录音一响你就彻底转向？因为你光顾着看 A/B/C/D 空框，没看图上已经印好名字的『旧地标』！"
                    "考官指路永远只有一个公式：【回到起点 Entrance / Reception】+【经过图上已知旧地标】+【方位词】=【你的答案框】！"
                    "注意：每讲完 1～2 个建筑，导游极爱说『Now, back at the main entrance...』瞬间重置回起点，千万别站在原地瞎走！"
                ),
                "visualExample": {
                    "sentence": "Starting from the main entrance, walk past the reception desk along the central corridor.",
                    "highlights": [
                        {
                            "text": "Starting from the main entrance",
                            "role": "signal",
                            "label": "起点重置口令（手指立刻按回大门 Entrance！）",
                        },
                        {
                            "text": "walk",
                            "role": "verb",
                            "label": "行进动作",
                        },
                        {
                            "text": "past the reception desk",
                            "role": "modifier",
                            "label": "越过已知地标（走到前台的更前方）",
                        },
                        {
                            "text": "along the central corridor",
                            "role": "modifier",
                            "label": "行进路线（沿着中央走廊）",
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
                    "why": "地图题 80% 的迷路都是因为没听出『return to / back at / starting again from...』起点重置信号！笔尖跟着导游回起点，永远不会乱。",
                },
            },
            {
                "slideId": "L3.6_s2",
                "badge": "核心方法 2/3",
                "headline": "三大必考相对位置：adjacent to（紧挨）vs opposite（隔路正对）",
                "explanation": (
                    "Part 2 地图题几乎场场必考这三兄弟，听清介词直接秒选："
                    "①【adjacent to / right next to】紧挨着、隔壁（在路或走廊的同一侧，中间不隔马路）；"
                    "②【directly opposite / facing】正对面（中间必须隔着一条走廊 corridor、小路 path 或池塘 pond！）；"
                    "③【just past / slightly beyond】刚走过某地标一点点（顺着行进方向往前多走半步的那个框）。"
                ),
                "visualExample": {
                    "sentence": "The glass pavilion stands directly opposite the circular pond and adjacent to the rose garden.",
                    "highlights": [
                        {
                            "text": "The glass pavilion",
                            "role": "subject",
                            "label": "待填目标建筑（玻璃展亭）",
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
                            "label": "方位线索 2（紧挨着玫瑰园隔壁）",
                        },
                    ],
                    "zhTranslation": "玻璃展亭正对着环形池塘，并且紧挨着玫瑰园。",
                },
                "quickCheck": {
                    "question": "走廊左边是图书馆（Library），走廊正对面右边是 B 房间，图书馆同一侧紧挨着北边是 A 房间。听到『adjacent to the library』该选谁？",
                    "options": [
                        "选 A 房间（同一侧紧挨隔壁 = adjacent to）",
                        "选 B 房间（隔走廊正对才是 opposite / facing）",
                        "两个都不对",
                    ],
                    "correctIndex": 0,
                    "why": "adjacent to 强调『毗邻相连、同一侧紧挨着』（选 A）；隔着走廊正对着的 B 房间在听力里会说成 directly opposite / across the corridor from the library！",
                },
            },
            {
                "slideId": "L3.6_s3",
                "badge": "考场避坑 3/3",
                "headline": "室外公园地图高频地形词：junction（路口）与 on the bend（拐弯处）",
                "explanation": (
                    "剑桥室外公园、植物园或农场地图里，道路从来不是横平竖直的，考官最爱考两个特殊几何点："
                    "①【at the junction / intersection of Path A and Path B】在两条小路的交叉汇合路口处；"
                    "②【on the bend / curve】在小路或河流拐弯的弧度顶角处；"
                    "③【in the top-right / north-east corner】如果没有罗盘用 top/bottom-left/right，有罗盘则必听 north-east / south-west！"
                ),
                "visualExample": {
                    "sentence": "At the junction where the pine trail meets the river, turn left towards the wooden café on the bend.",
                    "highlights": [
                        {
                            "text": "At the junction",
                            "role": "signal",
                            "label": "地形地标 1（在两路交汇的岔路口）",
                        },
                        {
                            "text": "turn left",
                            "role": "verb",
                            "label": "转向口令",
                        },
                        {
                            "text": "the wooden café",
                            "role": "object",
                            "label": "目标建筑（木屋咖啡馆）",
                        },
                        {
                            "text": "on the bend",
                            "role": "signal",
                            "label": "地形地标 2（正好卡在道路拐弯的弯道弧顶上！）",
                        },
                    ],
                    "zhTranslation": "在松林步道与河流交汇的岔路口左转，朝弯道处的木屋咖啡馆走去。",
                },
                "quickCheck": {
                    "question": "地图上一条小路走到中间拐了一个大弯，H 框正好画在这个拐弯弧度外侧。录音里最可能怎么描述 H 框？",
                    "options": [
                        "at the very end of the straight corridor",
                        "right on the bend in the path",
                        "in the middle of the circular pond",
                    ],
                    "correctIndex": 1,
                    "why": "on the bend（在道路拐弯处）是剑桥地图题的万年宠儿，听见 bend / curve 眼睛立刻去抓地图上弯度最明显的那条弧线！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "ad(靠近) + jac(躺/贴着) + ent ➔ 紧贴在旁边的，即『紧邻的、隔壁的』（搭配 adjacent to = next to）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "紧邻的，毗连的",
            },
            {
                "word": "opposite",
                "syllables": ["op", "po", "site"],
                "morphemeTip": "op(相对/对着) + pos(放，同 position) + ite ➔ 放在正对面的（隔路、隔走廊或隔河正对）",
                "phonetic": "/ˈɒpəzɪt/",
                "pos": "prep.",
                "zh": "在……对面；adj. 对面的",
            },
            {
                "word": "junction",
                "syllables": ["junc", "tion"],
                "morphemeTip": "junct(连接/交汇，同 join) + ion ➔ 两条路连在一起的地方，即『交叉路口、汇合处』",
                "phonetic": "/ˈdʒʌŋkʃn/",
                "pos": "n.",
                "zh": "交叉路口，接合点",
            },
            {
                "word": "corridor",
                "syllables": ["cor", "ri", "dor"],
                "morphemeTip": "curr/corr(跑/通行) + idor ➔ 室内连通各房间的长『走廊、过道』（听力填词注意双写 r、结尾 -dor！）",
                "phonetic": "/ˈkɒrɪdɔː(r)/",
                "pos": "n.",
                "zh": "走廊，通道",
            },
            {
                "word": "pavilion",
                "syllables": ["pa", "vil", "ion"],
                "morphemeTip": "原指像蝴蝶翅膀张开的帐篷 ➔ 公园里的『凉亭、展馆』或体育场边的『看台更衣楼』",
                "phonetic": "/pəˈvɪliən/",
                "pos": "n.",
                "zh": "亭子，展馆，（体育场）看台楼",
            },
            {
                "word": "reception",
                "syllables": ["re", "cep", "tion"],
                "morphemeTip": "re(迎接) + cept(拿/接待，同 accept) + ion ➔ 一进大门迎接访客的『接待处、前台』",
                "phonetic": "/rɪˈsepʃn/",
                "pos": "n.",
                "zh": "接待处，前台",
            },
            {
                "word": "circular",
                "syllables": ["cir", "cu", "lar"],
                "morphemeTip": "circul(圆圈，同 circle) + ar(形容词) ➔ 圆形的、环形的（circular pond 圆形池塘 / circular path 环形步道）",
                "phonetic": "/ˈsɜːkjələ(r)/",
                "pos": "adj.",
                "zh": "圆形的，环形的",
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "entr(进入，同 enter) + ance(名词后缀) ➔ 入口、大门（注意拼写没有 e 在 tr 中间：en-trance！）",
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
                    "抓准两组黄金定位搭配：orchid house 对应『adjacent to the tool shed on your east side（东侧紧邻工具棚）』；"
                    "bamboo tea pavilion 对应『at the main junction... directly opposite the old watermill（北面路口老水车正对面）』！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法与方位预判：空后跟着介词『to』，表示『紧挨着主接待处隔壁』，请听音频填入 Part 2 最高频的 8 字母方位形容词：",
                "contextBefore": "Once you step through the main entrance, the first-aid room is located",
                "contextAfter": "to the reception desk on your left.",
                "answers": ["adjacent"],
                "speakText": "Once you step through the main entrance, the first-aid room is located adjacent to the reception desk on your left.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法与地形预判：空前有定冠词『the』、空后有『of the pine trail and the river path』，需填一个单数名词表示『两条路交汇的交叉路口』：",
                "contextBefore": "Walk past the circular lily pond until you reach the",
                "contextAfter": "of the pine trail and the river path, where the wooden pavilion stands.",
                "answers": ["junction"],
                "speakText": "Walk past the circular lily pond until you reach the junction of the pine trail and the river path, where the wooden pavilion stands.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 2 地图题 方位词汇总", "IELTS listening map labelling tips"],
    },

    # =========================================================================
    # L3.7 — 听力 Part 3/4 学术路标词：在 5 分钟独白中精准抓答案
    # =========================================================================
    {
        "lessonId": "L3.7",
        "stageId": "stage_3",
        "order": 21,
        "skillTag": "listening",
        "title": "听力 Part 3/4 学术路标词：长独白零走神捕词术",
        "subtitle": "把转折、缺陷与换行路标词当成『答案预警红绿灯』，提前锁死名词单复数",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L3.7_s1",
                "badge": "核心方法 1/3",
                "headline": "Part 4 防跟丢护身符：靠小标题与『换行路标词』随时空降！",
                "explanation": (
                    "Part 4 是长达 4～5 分钟无停顿的大学教授学术讲座，很多同学第 32 题没听清一发呆，后面 8 道题全军覆没！"
                    "保命铁律：永远盯着卷面加粗的【层级小标题（如 Habitat threats / Conservation drawbacks）】！"
                    "一旦听到教授嘴里蹦出『Turning now to... / Moving on to the next issue... / Let us now examine...』，"
                    "不管上一题填没填出来，视线立刻空降到下一个加粗小标题，绝不因漏 1 分而陪葬 8 分！"
                ),
                "visualExample": {
                    "sentence": "Turning now to coastal threats, accelerating shoreline erosion destroys sea-turtle nesting beaches.",
                    "highlights": [
                        {
                            "text": "Turning now to coastal threats",
                            "role": "signal",
                            "label": "换行路标口令（提示教授已切入卷面 Coastal threats 小标题！）",
                        },
                        {
                            "text": "accelerating shoreline erosion",
                            "role": "subject",
                            "label": "高频不可数答案词（海岸侵蚀 erosion）",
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
                    "question": "做 Part 4 笔记填空时，你在 Q33 卡壳了，突然听到录音说『Moving on to how seeds retain moisture...』，此时最正确的反应是？",
                    "options": [
                        "继续冥思苦想 Q33 刚才那个词怎么拼，不管录音",
                        "果断放弃纠结 Q33，视线立刻跳到卷面印着 Seed 水分/储存 的下一行小标题盯住 Q34",
                        "慌张地把后面所有空都先蒙上同一个词",
                    ],
                    "correctIndex": 1,
                    "why": "『断尾求生、跟紧路标』是听力 7 分铁律！听到 Moving on to... 说明 Q33 已经翻篇，立刻锁定下一行才能稳稳接住 Q34～Q40。",
                },
            },
            {
                "slideId": "L3.7_s2",
                "badge": "核心方法 2/3",
                "headline": "答案预警红灯：听到 drawback / by contrast 后 3 秒必蹦答案！",
                "explanation": (
                    "你不需要听懂教授讲的每一个拉丁学术词，但必须对三类【答案预警路标词】形成肌肉反射："
                    "① 卷面写 Disadvantage / Problem ➔ 录音一说『However, a major drawback is... / One limitation lies in...』答案紧随其后！"
                    "② 卷面分两行对比 ➔ 录音一说『By contrast... / Whereas in arid zones...』答案紧随其后！"
                    "③ 卷面写 Cause / Reason ➔ 录音一说『A prime factor behind this is...』答案立刻跳出！"
                ),
                "visualExample": {
                    "sentence": "Artificial reefs attract fish quickly; however, a major drawback is that storms scatter light sediment over coral polyps.",
                    "highlights": [
                        {
                            "text": "however, a major drawback is",
                            "role": "signal",
                            "label": "最高级答案预警红灯（对应卷面 Disadvantage: ...，后面 3 秒必出答案！）",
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
                            "label": "核心答案名词（沉积泥沙 sediment）",
                        },
                    ],
                    "zhTranslation": "人工鱼礁能迅速吸引鱼群；然而一个主要弊端是，风暴会把轻质泥沙沉积物吹散覆盖在珊瑚虫上。",
                },
                "quickCheck": {
                    "question": "卷面笔记写着：『Problem: island birds had no natural ____』。当你听到录音说出哪组词时，必须打起十二分精神抓紧后面的名词？",
                    "options": [
                        "For many centuries, explorers admired...",
                        "However, one fatal drawback was the complete absence of natural...",
                        "To sum up today's introductory background...",
                    ],
                    "correctIndex": 1,
                    "why": "录音里的 fatal drawback 同义替换卷面的 Problem，absence of 同义替换卷面的 had no，紧接着蹦出的 predators（天敌）就是满分答案！",
                },
            },
            {
                "slideId": "L3.7_s3",
                "badge": "考场避坑 3/3",
                "headline": "Part 4 填词生死线：审题先标『可数复数 -s vs 不可数零复数』",
                "explanation": (
                    "Part 4 填空 85% 的答案都是名词，最冤的丢分就是听出了 predator 却漏写尾音弱读的 -s！"
                    "读题预判两步锁死单复数："
                    "① 看空前有没有冠词 a / an？如果没有 a/an，而你听到的又是可数名词（如 predator / habitat），95% 必须加复数 -s！"
                    "② 牢记四大高频不可数自然名词【erosion（侵蚀）、moisture（水分）、sediment（沉积物，常不可数）、pollution】——绝对不加 s！"
                ),
                "visualExample": {
                    "sentence": "Dense mangrove roots trap river sediment and shield vulnerable coastlines from severe erosion.",
                    "highlights": [
                        {
                            "text": "Dense mangrove roots",
                            "role": "subject",
                            "label": "主语（茂密的红树林根系）",
                        },
                        {
                            "text": "trap",
                            "role": "verb",
                            "label": "谓语 1（拦截固定）",
                        },
                        {
                            "text": "river sediment",
                            "role": "object",
                            "label": "不可数高频填词 1（河口泥沙沉积物）",
                        },
                        {
                            "text": "from severe erosion",
                            "role": "modifier",
                            "label": "不可数高频填词 2（严重侵蚀——前面绝无冠词 a，也绝不加 s！）",
                        },
                    ],
                    "zhTranslation": "茂密的红树林根系能拦截河流泥沙沉积物，并保护脆弱的海岸线免受严重侵蚀。",
                },
                "quickCheck": {
                    "question": "卷面填空：『 Flightless island birds were vulnerable to introduced ____.』（空前没有 a/an）。录音读了 predator 的复数，该怎么写？",
                    "options": [
                        "predator（单数裸奔——可数名词无冠词单数在语法上直接判错 0 分！）",
                        "predators（空前无 a/an + 可数名词泛指一类天敌，必须加 -s！）",
                        "predatores（拼写错误）",
                    ],
                    "correctIndex": 1,
                    "why": "哪怕耳机里尾音 /z/ 读得很轻，只要语法检查发现『可数名词前没有冠词 a/an』，就必须写复数 predators！语法反推能帮你挽回一半以上的弱读漏听分。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "predator",
                "syllables": ["pred", "a", "tor"],
                "morphemeTip": "pred(掠夺捕食，同 prey 猎物) + ator(动物/人) ➔ 捕食者、天敌（Part 4 动物学头号必拼词，注意结尾是 -tor！）",
                "phonetic": "/ˈpredətə(r)/",
                "pos": "n.",
                "zh": "捕食者，天敌，食肉动物",
            },
            {
                "word": "habitat",
                "syllables": ["hab", "i", "tat"],
                "morphemeTip": "habit(居住栖息，同 inhabit) + at(场所) ➔ 动植物赖以生存的『自然栖息地』",
                "phonetic": "/ˈhæbɪtæt/",
                "pos": "n.",
                "zh": "（动植物的）栖息地，生活环境",
            },
            {
                "word": "erosion",
                "syllables": ["e", "ro", "sion"],
                "morphemeTip": "e(往外掉) + ros(啃噬冲刷) + ion ➔ 土壤或海岸被风浪一点点啃掉，即『水土流失、侵蚀』（不可数名词！）",
                "phonetic": "/ɪˈrəʊʒn/",
                "pos": "n.",
                "zh": "侵蚀，腐蚀，水土流失",
            },
            {
                "word": "vulnerable",
                "syllables": ["vul", "ner", "a", "ble"],
                "morphemeTip": "vulner(伤口) + able(易……的) ➔ 极易受伤受损的，即『脆弱的、易受威胁的』（搭配 vulnerable to...）",
                "phonetic": "/ˈvʌlnərəbl/",
                "pos": "adj.",
                "zh": "脆弱的，易受伤害的",
            },
            {
                "word": "drawback",
                "syllables": ["draw", "back"],
                "morphemeTip": "draw(拉扯) + back(往后拖后腿) ➔ 拖后腿的地方，即『弊端、缺点』（听力路标词，常替换 disadvantage）",
                "phonetic": "/ˈdrɔːbæk/",
                "pos": "n.",
                "zh": "缺点，弊端，不利条件",
            },
            {
                "word": "migration",
                "syllables": ["mi", "gra", "tion"],
                "morphemeTip": "migr(迁移移动，同 immigrant) + ation ➔ 候鸟或鱼群的季节性『迁徙』、人口『移居』",
                "phonetic": "/maɪˈɡreɪʃn/",
                "pos": "n.",
                "zh": "迁徙，移居，迁移",
            },
            {
                "word": "moisture",
                "syllables": ["mois", "ture"],
                "morphemeTip": "moist(湿润的) + ure(名词后缀) ➔ 土壤、空气或植物种子里的『水分、潮气』（不可数高频填词！）",
                "phonetic": "/ˈmɔɪstʃə(r)/",
                "pos": "n.",
                "zh": "水分，湿气，潮湿",
            },
            {
                "word": "sediment",
                "syllables": ["sed", "i", "ment"],
                "morphemeTip": "sed(坐/沉降到底部，同 sit) + iment ➔ 沉到河床或海底的『沉积物、泥沙』",
                "phonetic": "/ˈsedɪmənt/",
                "pos": "n.",
                "zh": "沉积物，沉淀泥沙",
            },
        ],
        "microReading": {
            "title": "Part 4 生态讲座节选：海岸红树林与候鸟保护（Mangroves & Bird Migration）",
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
                    "卷面切到 Concrete seawalls 时，教授正好说出对比路标『By contrast, concrete seawalls...』，"
                    "接着 cannot retain 替换 fail to keep，精准送出不可数核心名词 moisture（水分）！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "路标与单复数双预判：注意听『However, a major drawback...』预警信号！空前没有冠词 a/an，『天敌/捕食者』是可数名词泛指，千万别漏写复数词尾 -s：",
                "contextBefore": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced",
                "contextAfter": "such as rats and feral cats.",
                "answers": ["predators"],
                "speakText": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced predators such as rats and feral cats.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "路标与不可数预判：注意听『By contrast...』对比路标！空前是形容词 coastal，『水土流失/海岸侵蚀』是不可数名词，零复数：",
                "contextBefore": "By contrast, removing native dune grasses dramatically accelerated coastal",
                "contextAfter": "along the southern bay.",
                "answers": ["erosion"],
                "speakText": "By contrast, removing native dune grasses dramatically accelerated coastal erosion along the southern bay.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 Part 4 信号词 路标词", "雅思听力 Part 4 高频不可数名词"],
    },

    # =========================================================================
    # L3.8 — 第三阶通关挑战：双栏荧光笔定位与学术听力连测
    # =========================================================================
    {
        "lessonId": "L3.8",
        "stageId": "stage_3",
        "order": 22,
        "skillTag": "reading",
        "title": "第三阶通关挑战：双栏证据定位与学术听力连测",
        "subtitle": "全流程实战检验『铁锚定位 + 同义拆解 + 零脑补极性判断 + 讲座捕词』，正式解锁双栏阅读实战舱",
        "estimatedMinutes": 15,
        "arenaJumpModule": "reading",
        "slides": [
            {
                "slideId": "L3.8_s1",
                "badge": "通关总纲 1/3",
                "headline": "考场 20 分钟双栏阅读标准作战 SOP（四步零返工）",
                "explanation": (
                    "恭喜来到第三阶收官战！走上真题考场或进入本软件【1:1 仿剑桥双栏阅读舱】时，请严格执行这套肌肉记忆流程："
                    "①【20 秒扫标题与首句】摸清文章母题；"
                    "②【40 秒平行圈铁锚】把右侧各题型前 2 题的年代、大写、专业怪词圈出来；"
                    "③【顺段推进划荧光笔】看首二句与 However 后定段落主旨，撞上细节铁锚立刻用荧光笔高亮证据短语；"
                    "④【对照考点定极性】绝不凭印象做题，每一题必须在左栏能指得出那半句铁证！"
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
                            "label": "主句考点表语（保持强韧抗逆性——重心在 Although 逗号之后！）",
                        },
                    ],
                    "zhTranslation": "尽管 2019 年阿塔卡马高原遭遇了史无前例的干旱，采用滴灌种植的藜麦作物依然保持了顽强的生命力。",
                },
                "quickCheck": {
                    "question": "把第二阶语法与第三阶阅读合体：上面这句带 Although 的真题长句，考官最喜欢针对哪半句出段落主旨或判断考点？",
                    "options": [
                        "前半句虽然干旱很严重",
                        "逗号后面的主句重心：drip-irrigated quinoa crops remained resilient（滴灌藜麦在极端大旱下依然抗旱高产）",
                        "2019 这个年份数字本身",
                    ],
                    "correctIndex": 1,
                    "why": "二阶句法 + 三阶阅读完美闭环！铁锚 Atacama 与 2019 帮你 3 秒找到这句话，而 Although 让步转折告诉你：逗号后的主句才是作者真正要强调的结论！",
                },
            },
            {
                "slideId": "L3.8_s2",
                "badge": "防坑口诀 2/3",
                "headline": "考前默念三句保命口诀：专治 T/F/NG 最后一哆嗦改错答案！",
                "explanation": (
                    "每次在 FALSE 和 NOT GIVEN 之间纠结想改答案时，立刻背诵这三条铁律："
                    "①【见绝对词查余地】题干有 only / exclusively / all / never，原文只要留了余地（mainly / alongside...）➔ 秒判 FALSE；"
                    "②【见比较级查天平】题干有 more... than / most，原文没把两样东西摆上天平比高低 ➔ 秒判 NOT GIVEN；"
                    "③【见因果意图查原文】题干有 because / aimed to / preferred，原文只陈述并列客观事实 ➔ 秒判 NOT GIVEN！"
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
                            "label": "核心否定谓语（无法证实/缺乏证据支持）",
                        },
                        {
                            "text": "fog nets alone",
                            "role": "signal",
                            "label": "范围限定词（单靠捕雾网本身）",
                        },
                        {
                            "text": "economically feasible",
                            "role": "modifier",
                            "label": "核心考点（在经济上可行 = financially viable）",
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
                    "why": "高手过招看极性！虽然 alone=by themselves、economically feasible=financially viable 全换对了，但核心动词『无法证实（could not substantiate）』与『已经证实（have proven）』正面打脸，果断判 FALSE！",
                },
            },
            {
                "slideId": "L3.8_s3",
                "badge": "解锁实战 3/3",
                "headline": "完成本课综合验收 ➔ 直通双栏荧光笔阅读舱 & 第四阶输出课！",
                "explanation": (
                    "通过接下来的微阅读与三合一闯关（2 道高拟真 T/F/NG 证据排查 + 1 道 Part 4 学术路标听写）后，"
                    "你将正式拿满第三阶【输入科方法论勋章】！"
                    "届时既可点击底部按钮直接跳入【1:1 仿剑桥双栏荧光笔阅读实战舱】真刀真枪刷套题，"
                    "也将同步开启第四阶（写作四步因果推导链 + 口语自然短句串题），把输入攒下的高分词伙转化为输出高分！"
                ),
                "visualExample": {
                    "sentence": "Severe water scarcity forced dryland farmers to cultivate hardy grains and irrigate roots underground.",
                    "highlights": [
                        {
                            "text": "Severe water scarcity",
                            "role": "subject",
                            "label": "高频学术词伙（严重水资源短缺 = acute water shortage）",
                        },
                        {
                            "text": "forced",
                            "role": "verb",
                            "label": "因果推进动词",
                        },
                        {
                            "text": "dryland farmers",
                            "role": "object",
                            "label": "宾语",
                        },
                        {
                            "text": "to cultivate hardy grains and irrigate roots underground",
                            "role": "modifier",
                            "label": "解决方案（培育耐旱谷物 + 地下根部精准灌溉——阅读写作双科复用！）",
                        },
                    ],
                    "zhTranslation": "严重的水资源短缺迫使旱地农民种植耐旱谷物，并在地下对根系进行灌溉。",
                },
                "quickCheck": {
                    "question": "听力 Part 4 填空遇到『One major obstacle in arid zones is acute water ____.』（空前无 a/an），听到 /ˈskeəsəti/ 该填什么？",
                    "options": [
                        "scarcities（乱加复数）",
                        "scarcity（『稀缺/短缺』作抽象状态不可数，对应 shortage，原形满分！）",
                        "scarce（填成了形容词，词性错误）",
                    ],
                    "correctIndex": 1,
                    "why": "water scarcity（水资源短缺）既是阅读环境篇常客，又是听力 Part 4 经典不可数名词答案，还是第四阶大作文环境类高分词伙——一词三吃！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + pre(先) + ced(走) + ented ➔ 以前从未出现过先例的，即『史无前例的、空前的』",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的",
            },
            {
                "word": "feasible",
                "syllables": ["fea", "si", "ble"],
                "morphemeTip": "feas(做，同 factory 制造) + ible(可……的) ➔ 实际上做得通的，即『可行的』（常替换 viable / practical）",
                "phonetic": "/ˈfiːzəbl/",
                "pos": "adj.",
                "zh": "可行的，行得通的",
            },
            {
                "word": "scarcity",
                "syllables": ["scar", "ci", "ty"],
                "morphemeTip": "scarce(稀少的) 去 e + ity(名词后缀) ➔ 稀缺、匮乏、供不应求（常替换 shortage / lack）",
                "phonetic": "/ˈskeəsəti/",
                "pos": "n.",
                "zh": "稀缺，不足，匮乏",
            },
            {
                "word": "resilient",
                "syllables": ["re", "sil", "i", "ent"],
                "morphemeTip": "re(弹回) + sili(跳) + ent ➔ 受打击后能迅速弹回恢复的，即『有韧性的、抗逆性强的』",
                "phonetic": "/rɪˈzɪliənt/",
                "pos": "adj.",
                "zh": "有韧性的，抗逆的，能迅速恢复的",
            },
            {
                "word": "cultivate",
                "syllables": ["cul", "ti", "vate"],
                "morphemeTip": "cult(耕作培养，同 agriculture 农业) + ivate ➔ 耕种庄稼；培养习惯或技能（常替换 grow / farm）",
                "phonetic": "/ˈkʌltɪveɪt/",
                "pos": "v.",
                "zh": "种植，栽培；耕作；培养",
            },
            {
                "word": "irrigate",
                "syllables": ["ir", "ri", "gate"],
                "morphemeTip": "ir(进入) + rig(引水浇地) + ate ➔ 引水进入农田，即『灌溉』（农业文明阅读与听力高频词）",
                "phonetic": "/ˈɪrɪɡeɪt/",
                "pos": "v.",
                "zh": "灌溉（农田）",
            },
            {
                "word": "catastrophic",
                "syllables": ["cat", "a", "stroph", "ic"],
                "morphemeTip": "cata(彻底向下) + stroph(翻转覆灭) + ic ➔ 天翻地覆的『灾难性的、毁灭性的』（替换 devastating）",
                "phonetic": "/ˌkætəˈstrɒfɪk/",
                "pos": "adj.",
                "zh": "灾难性的，毁灭性的",
            },
            {
                "word": "substantiate",
                "syllables": ["sub", "stan", "ti", "ate"],
                "morphemeTip": "sub(在底下) + stant(站立支撑，同 substance 实质证据) + iate ➔ 拿出干货证据托底，即『证实、证明』",
                "phonetic": "/səbˈstænʃieɪt/",
                "pos": "v.",
                "zh": "证实，用事实证据支持",
            },
        ],
        "microReading": {
            "title": "干旱高原抗逆农业综合测评（Dryland Crop Resilience in the Andes）",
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
                    "Mountain villagers relied exclusively on buried clay pipes without storing any rainwater. (绝对词 exclusively 冲突！)",
                    "Heat-tolerant quinoa outperformed traditional barley yields during the 2021 drought. (barley 大麦无中生有强加比较！)",
                    "Field evidence confirms that underground clay-pipe irrigation is financially viable for isolated highland villages.",
                ],
                "correctIndex": 2,
                "explanation": (
                    "满分通关推理！A 项撞上绝对词 exclusively（原文明确写了 alongside seasonal rainwater tanks）；"
                    "B 项撞上强加比较级 outperformed traditional barley（原文从未提过 barley 大麦）；"
                    "C 项完美同义替换最后一句：Field evidence confirms = field data substantiate，financially viable = economically feasible，isolated highland villages = remote mountain communities！"
                ),
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "tfng_guided",
                "passageSnippet": (
                    "Engineers also installed buried clay pipes to irrigate crop roots directly alongside seasonal rainwater tanks, "
                    "cutting evaporation losses by sixty percent."
                ),
                "evidencePhrase": "to irrigate crop roots directly alongside seasonal rainwater tanks",
                "statement": "The highland irrigation trial depended solely on buried clay pipes to supply water to crop roots.",
                "answer": "FALSE",
                "step1Hint": "第一关【绝对词排雷】：盯紧题干绝对词『solely（唯一只靠）』，回原文看除了 buried clay pipes 之外，后面是不是还跟着『alongside...』？",
                "explanation": (
                    "一眼揪出绝对词杀手 solely（= exclusively / only）！原文明确指出地下陶土管是『alongside seasonal rainwater tanks（配合季节性雨水收集罐共同使用）』，"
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
                "step1Hint": "第二关【强加比较排雷】：看到题干『less fertiliser than... potato crops』，快查原文有没有提化肥（fertiliser）和土豆（potato），有没有摆天平做比较？",
                "explanation": (
                    "教科书级 NOT GIVEN！原文只夸耐高温藜麦在缺水下抗逆性强（resilient），既没提化肥用量，也没提传统高山土豆，更没有做比较级，零脑补秒选 NOT GIVEN！"
                ),
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "第三关【Part 4 学术路标听写验收】：听『However, the primary challenge...』预警信号！空前是 freshwater，需填一个表示『稀缺/匮乏』的 8 字母不可数名词（由 scarce 变形）：",
                "contextBefore": "However, the primary challenge facing highland farmers today is acute freshwater",
                "contextAfter": "caused by retreating mountain glaciers.",
                "answers": ["scarcity"],
                "speakText": "However, the primary challenge facing highland farmers today is acute freshwater scarcity caused by retreating mountain glaciers.",
            },
        ],
        "optionalSearchKeywords": ["剑桥雅思阅读 双栏机考技巧", "IELTS reading T/F/NG full checklist"],
    },
]
