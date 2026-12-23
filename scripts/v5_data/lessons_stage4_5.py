# -*- coding: utf-8 -*-
"""
IELTS Pilot V5 — Self-contained Interactive Curriculum Data: Stage 4 & Stage 5.
- Stage 4 (8 lessons: L4.1..L4.8, order 23..30): Output Skills (Writing & Speaking) Scaffolded Sentence-to-Paragraph Workshop.
- Stage 5 (6 lessons: L5.1..L5.6, order 31..36): Full-Exam Timed Sprints & Cambridge 15–19 Error Reflow Flywheel.
"""

from __future__ import annotations

LESSONS_STAGE_4_5: list[dict] = [
    # =========================================================================
    # STAGE 4: 输出科（写作 + 口语）搭梯子造句期 (L4.1 .. L4.8 | order 23 .. 30)
    # =========================================================================
    {
        "lessonId": "L4.1",
        "stageId": "stage_4",
        "order": 23,
        "skillTag": "writing",
        "title": "小作文破冰：首段改写公式与 6.5 分生死线 Overall",
        "subtitle": "拒绝一上来抄碎数字！掌握「1 句同义改写题干 + 2 句极值与大趋势 Overall」前考官标准开局",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.1_s1",
                "badge": "考官铁律 1/3",
                "headline": "没有 Overall 段，小作文 Task Achievement 最高封顶 5.5 分！",
                "explanation": (
                    "雅思考官批改小作文（Task 1）的第一眼就是找 **Overall（总体概述段）**。记住两条保命红线：\n"
                    "1. **位置固定在第 2 段**（紧跟首句题干改写之后，绝不留到结尾防写不完）；\n"
                    "2. **只写宏观大趋势与极值反超，绝对不写具体百分比或年份碎数字**（把具体数据留给第 3、4 主体段）！"
                ),
                "visualExample": {
                    "sentence": "Overall, rail commuting followed a strong upward trajectory to become the predominant mode, whereas car usage declined.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志词"},
                        {"text": "rail commuting", "role": "subject", "label": "主语(核心对象)"},
                        {"text": "followed", "role": "verb", "label": "核心动词"},
                        {"text": "a strong upward trajectory", "role": "object", "label": "宏观趋势(零碎数字)"},
                        {"text": "whereas car usage declined", "role": "modifier", "label": "反向对比从句"},
                    ],
                    "zhTranslation": "总体而言，铁路通勤呈强劲上升轨迹并成为主导出行方式，而私家车使用率则有所下降。",
                },
                "quickCheck": {
                    "question": "以下哪一句符合 7 分 Overall 段「只看宏观极值与趋势、不塞碎数字」的铁律？",
                    "options": [
                        "Overall, rail rose from 22.4% in 2000 to 39.1% in 2010 and reached 68.0% in 2020.",
                        "Overall, renewable power expanded across all four nations, with Norway maintaining the largest share throughout.",
                        "Overall, people took more trains because petrol became too expensive for commuters.",
                    ],
                    "correctIndex": 1,
                    "why": "A 堆砌了具体年份和百分比碎数字（成了流水账细节段）；C 犯了主观臆测原因的大忌；只有 B 干净概括了“全员增长 + 挪威稳居榜首”两大宏观特征。",
                },
            },
            {
                "slideId": "L4.1_s2",
                "badge": "套路公式 2/3",
                "headline": "首段 1 句话 30 秒交卷：四槽位同义替换改写题干",
                "explanation": (
                    "开头段**只写 1 句话**（约 20 词），千万别抄原题连续 4 个以上的词！按四个槽位直接同义替换：\n"
                    "- `The graph below shows` ➔ `The line graph illustrates`\n"
                    "- `the percentage of` ➔ `the proportion of`\n"
                    "- `in three UK cities` ➔ `across three British metropolitan areas`\n"
                    "- `between 2000 and 2020` ➔ `over a two-decade period from 2000 to 2020`"
                ),
                "visualExample": {
                    "sentence": "The line graph illustrates shifts in the proportion of commuters using three transport modes across British cities over two decades.",
                    "highlights": [
                        {"text": "The line graph", "role": "subject", "label": "图表主语"},
                        {"text": "illustrates", "role": "verb", "label": "替换 shows"},
                        {"text": "shifts in the proportion of commuters", "role": "object", "label": "替换 percentage"},
                        {"text": "over two decades", "role": "modifier", "label": "时间跨度改写"},
                    ],
                    "zhTranslation": "该折线图展示了二十年间英国城市中使用三种交通方式的通勤者比例变化。",
                },
                "quickCheck": {
                    "question": "原题为 'between 1995 and 2015'，以下哪种首段改写最地道且零语法错误？",
                    "options": [
                        "over a twenty-year period between 1995 and 2015",
                        "during twenty years from 1995-2015 years",
                        "in the past twenty years recently",
                    ],
                    "correctIndex": 0,
                    "why": "A 是考官范文最标准的跨度改写法；B 语法杂糅且重复 years；C 错把历史区间当成“最近二十年”（会误触发现在完成时错误）。",
                },
            },
            {
                "slideId": "L4.1_s3",
                "badge": "避坑红线 3/3",
                "headline": "Task 1 严禁脑补原因！看到下降只能写“怎么降”，绝不写“为什么降”",
                "explanation": (
                    "零基础最容易把小作文写成看图说话议论文。记住：**图表没给原因，多写半句主观猜测都会扣 Task Achievement 分**！\n"
                    "用客观对比词 `Conversely,`（相反地）或 `By contrast,` 连接相反趋势即可，收起一切“因为环保、因为疫情”的脑补。"
                ),
                "visualExample": {
                    "sentence": "Conversely, private vehicle reliance outstripped public transit initially before declining steadily.",
                    "highlights": [
                        {"text": "Conversely,", "role": "signal", "label": "反向趋势连接词"},
                        {"text": "private vehicle reliance", "role": "subject", "label": "客观指标主语"},
                        {"text": "outstripped", "role": "verb", "label": "核心动词(高于/超过)"},
                        {"text": "public transit", "role": "object", "label": "比较对象"},
                        {"text": "before declining steadily", "role": "modifier", "label": "后续客观走势"},
                    ],
                    "zhTranslation": "相反，私家车依赖度起初超过公共交通，随后稳步回落。",
                },
                "quickCheck": {
                    "question": "小作文看到 2020 年航空客流骤降，以下哪句写法会被考官直接扣分？",
                    "options": [
                        "Air passenger numbers dropped sharply in 2020.",
                        "Air passenger numbers dropped sharply in 2020 due to international travel bans.",
                        "Conversely, domestic rail figures experienced only a mild dip in 2020.",
                    ],
                    "correctIndex": 1,
                    "why": "图表中并未标注 'international travel bans'（国际旅行禁令），加入图表外的主观归因属于违规发挥。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "illustrate",
                "syllables": ["il", "lus", "trate"],
                "morphemeTip": "il(向内) + lustr(照亮，同 lustre 光泽) + ate(动词) ➔ 把图表数据照亮展示出来（首段替换 show 首选词）",
                "phonetic": "/ˈɪləstreɪt/",
                "pos": "v.",
                "zh": "清晰展示，说明（图表首段高频谓语）",
            },
            {
                "word": "proportion",
                "syllables": ["pro", "por", "tion"],
                "morphemeTip": "pro(按) + port(部分，同 part) + ion(名词) ➔ 占总体的份额、比例（完美替换 percentage）",
                "phonetic": "/prəˈpɔːʃn/",
                "pos": "n.",
                "zh": "比例，份额（常搭 the proportion of...）",
            },
            {
                "word": "predominant",
                "syllables": ["pre", "dom", "i", "nant"],
                "morphemeTip": "pre(在前) + domin(统治/主导) + ant(形容词) ➔ 占绝对主导地位的（Overall 段点明榜首神词）",
                "phonetic": "/prɪˈdɒmɪnənt/",
                "pos": "adj.",
                "zh": "占主导地位的，最显著的",
            },
            {
                "word": "upward",
                "syllables": ["up", "ward"],
                "morphemeTip": "up(向上) + ward(方向后缀) ➔ 向上的（常搭 an upward trend / trajectory）",
                "phonetic": "/ˈʌpwəd/",
                "pos": "adj.",
                "zh": "向上的，上升的",
            },
            {
                "word": "trajectory",
                "syllables": ["tra", "jec", "to", "ry"],
                "morphemeTip": "tra(跨越) + ject(投掷，同 project) + ory(名词) ➔ 划出的发展轨迹（替换普通的 trend）",
                "phonetic": "/trəˈdʒektəri/",
                "pos": "n.",
                "zh": "演变轨迹，趋势线",
            },
            {
                "word": "outstrip",
                "syllables": ["out", "strip"],
                "morphemeTip": "out(超出) + strip(大步跨过) ➔ 在数量或增幅上大幅超越对手",
                "phonetic": "/ˌaʊtˈstrɪp/",
                "pos": "v.",
                "zh": "超过，超越（数据对比高分动词）",
            },
            {
                "word": "conversely",
                "syllables": ["con", "verse", "ly"],
                "morphemeTip": "con(共同) + verse(旋转/反转) + ly(副词) ➔ 反过来、相反地（句首转折对比标志，后接逗号）",
                "phonetic": "/ˈkɒnvɜːsli/",
                "pos": "adv.",
                "zh": "相反地（用于引出走势相反的另一组数据）",
            },
        ],
        "microReading": {
            "title": "英国城市通勤首段与总体段（UK Urban Commuting Overview）",
            "segments": [
                {"text": "The line graph", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "illustrates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "illustrate"},
                {"text": "changes in the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proportion", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "proportion"},
                {"text": "of urban commuters using rail, cars, and buses", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "between 2000 and 2020.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rail travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintained", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a consistent", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "upward", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "upward"},
                {"text": "trajectory,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "trajectory"},
                {"text": "eventually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outstripping", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "outstrip"},
                {"text": "private cars to become the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "predominant", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "predominant"},
                {"text": "commuting choice.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Conversely,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "conversely"},
                {"text": "both automobile reliance and bus ridership", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "declined", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steadily throughout the twenty-year period.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "该折线图展示了 2000 年至 2020 年间使用铁路、私家车和公交车的城市通勤者比例变化。"
                "总体而言，铁路出行保持了持续的上升轨迹，最终超越私家车成为主导通勤选择。"
                "相反，在整个二十年期间，汽车依赖度和公交车客流量均稳步下降。"
            ),
            "comprehensionCheck": {
                "question": "仔细观察上面这段 7.5 分范文的 Overall 部分（第二、三句），它做对了哪件事？",
                "options": [
                    "把 2000 年和 2020 年的每一个具体百分比都列了出来",
                    "零碎数字！精准抓住了『铁路上升反超夺冠 + 汽车公交双双下滑』两大宏观特征",
                    "深入分析了政府修建地铁导致私家车减少的社会原因",
                ],
                "correctIndex": 1,
                "explanation": "首句改写题干交代时间范围，Overall 两句话用 upward trajectory / outstripping / predominant / Conversely 把三根线的宏观格局交代得一清二楚，且未掺杂任何具体碎数字。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "Task 1 首段题干同义改写公式",
                "zhChain": ["图表类型作主语替代原题", "用学术动词替换 shows", "用 proportion 替换 percentage 并改写时间跨度"],
                "sentenceTemplate": "The bar chart [0] shifts in the [1] of household income spent on housing over two decades.",
                "wordBank": ["illustrates", "proportion", "exaggerates", "trajectory"],
                "expectedSlots": ["illustrates", "proportion"],
                "fullModelSentence": "The bar chart illustrates shifts in the proportion of household income spent on housing over two decades.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "Task 1 零碎数字 Overall 极值与趋势概括",
                "zhChain": ["句首亮出 Overall 信号词", "概括可再生能源整体呈上升轨迹", "点明水电在全周期稳居主导地位"],
                "sentenceTemplate": "Overall, renewable power generation followed an upward [0], with hydropower remaining the [1] energy source throughout.",
                "wordBank": ["trajectory", "predominant", "conversely", "proportion"],
                "expectedSlots": ["trajectory", "predominant"],
                "fullModelSentence": "Overall, renewable power generation followed an upward trajectory, with hydropower remaining the predominant energy source throughout.",
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 Overall 写法", "Simon Task 1 overview 技巧", "雅思图表作文首段改写"],
    },
    {
        "lessonId": "L4.2",
        "stageId": "stage_4",
        "order": 24,
        "skillTag": "writing",
        "title": "小作文动态图：趋势幅度公式与「交叉反超」高分句",
        "subtitle": "告别只会用 increase 和 decrease！用「主体 witnessed a adj. + n.」与 overtake 写出 7 分数据段",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.2_s1",
                "badge": "句型积木 1/3",
                "headline": "动态图两大黄金句型左右互搏，全篇零句式重复",
                "explanation": (
                    "主体段写数据变化时，千万别连续五句都写 `A increased... B decreased...`！只需把**「副词修饰动词」**和**「形容词修饰名词」**交替使用：\n"
                    "- **句式 A（主谓+副词）**：`Rail patronage surged dramatically from 22% to 68%.`\n"
                    "- **句式 B（witness/experience + 形容词 + 名词）**：`Rail patronage witnessed a dramatic surge from 22% to 68%.`"
                ),
                "visualExample": {
                    "sentence": "Between 2005 and 2020, rail patronage witnessed a dramatic expansion from 22% to 68%.",
                    "highlights": [
                        {"text": "Between 2005 and 2020,", "role": "modifier", "label": "时间范围挂件"},
                        {"text": "rail patronage", "role": "subject", "label": "数据指标主语"},
                        {"text": "witnessed", "role": "verb", "label": "拟人见证动词"},
                        {"text": "a dramatic expansion", "role": "object", "label": "幅度形容词+趋势名词"},
                        {"text": "from 22% to 68%", "role": "modifier", "label": "起止数据支撑"},
                    ],
                    "zhTranslation": "2005 年至 2020 年间，铁路客流量经历了从 22% 到 68% 的大幅扩张。",
                },
                "quickCheck": {
                    "question": "想把 'Coal consumption dropped sharply' 改写为名词化高分句，以下哪句语法完全正确？",
                    "options": [
                        "Coal consumption witnessed a sharply drop.",
                        "Coal consumption experienced a sharp decline.",
                        "Coal consumption was happened a sharp plummet.",
                    ],
                    "correctIndex": 1,
                    "why": "名词 decline 前面必须用形容词 sharp 修饰（A 误用了副词 sharply；C 中 happen 不及物不能用被动语态）。",
                },
            },
            {
                "slideId": "L4.2_s2",
                "badge": "高分亮点 2/3",
                "headline": "折线图必考采分点：用分词伴随一键写出「交叉反超 overtake」",
                "explanation": (
                    "只要两条折线在图中出现**交叉点（X 型反超）**，这就是考官手里的核心采分点！\n"
                    "不用拆成两句啰嗦的话，直接在主句趋势后面挂一个 `-ing` 结果状语：**`, overtaking B in [交叉年份]`**，一句话同时拿满数据分与复杂句语法分！"
                ),
                "visualExample": {
                    "sentence": "Online retail sales climbed steadily throughout the decade, overtaking physical stores in 2018.",
                    "highlights": [
                        {"text": "Online retail sales", "role": "subject", "label": "反超方主语"},
                        {"text": "climbed", "role": "verb", "label": "主句趋势动词"},
                        {"text": "steadily throughout the decade,", "role": "modifier", "label": "幅度与时间修饰"},
                        {"text": "overtaking physical stores in 2018", "role": "modifier", "label": "分词伴随点明交叉反超"},
                    ],
                    "zhTranslation": "线上零售额在十年间稳步攀升，并于 2018 年反超实体门店。",
                },
                "quickCheck": {
                    "question": "图中太阳能在 2016 年穿过风能折线升至第一，用哪句表达最精准？",
                    "options": [
                        "Solar output rose rapidly, overtaking wind power in 2016.",
                        "Solar output rose rapidly, and wind power overtook it in 2016.",
                        "Solar output fluctuated wildly without any intersection.",
                    ],
                    "correctIndex": 0,
                    "why": "overtaking 的逻辑主语是主句主语 Solar output，准确表达“太阳能反超了风能”；B 把谁反超谁写反了。",
                },
            },
            {
                "slideId": "L4.2_s3",
                "badge": "波动企稳 3/3",
                "headline": "先波动后走平、先缓降后暴跌：用 plateau 与 plummet 精准描摹拐点",
                "explanation": (
                    "真实剑桥折线极少一路直上直下，遇到拐点记住两个精准动词：\n"
                    "- **暴跌跳水**：`plummet`（本身已含“急剧”之意，**后面不要再画蛇添足加 sharply/rapidly**！）；\n"
                    "- **高位走平/企稳**：`plateau at + 数字`（在某数值进入平台期）或 `fluctuate mildly before levelling off`。"
                ),
                "visualExample": {
                    "sentence": "After fluctuating mildly for five years, petrol car sales plummeted and plateaued at 18%.",
                    "highlights": [
                        {"text": "After fluctuating mildly for five years,", "role": "modifier", "label": "前置阶段挂件"},
                        {"text": "petrol car sales", "role": "subject", "label": "主语"},
                        {"text": "plummeted", "role": "verb", "label": "核心动词1(骤降)"},
                        {"text": "plateaued", "role": "verb", "label": "核心动词2(企稳走平)"},
                        {"text": "at 18%", "role": "modifier", "label": "走平停留数值"},
                    ],
                    "zhTranslation": "在温和波动五年之后，燃油车销量骤降，并最终在 18% 处企稳走平。",
                },
                "quickCheck": {
                    "question": "注意搭配介词：想表达“销量在大约 40% 处企稳走平”，正确介词是？",
                    "options": [
                        "plateaued at around 40%",
                        "plateaued to 20% from 40%",
                        "plummeted slowly by 40%",
                    ],
                    "correctIndex": 0,
                    "why": "停留或企稳在某个具体水平点用介词 at（plateaued at around 40%）；且 C 中 plummeted（暴跌）与 slowly 自相矛盾。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "patronage",
                "syllables": ["pa", "tron", "age"],
                "morphemeTip": "patron(顾客/光顾者) + age(集合名词后缀) ➔ 公共交通或场馆的客流量、使用人数",
                "phonetic": "/ˈpætrənɪdʒ/",
                "pos": "n.",
                "zh": "（公交/场馆等的）客流量，光顾人数",
            },
            {
                "word": "dramatic",
                "syllables": ["dra", "mat", "ic"],
                "morphemeTip": "dramat(戏剧性的) + ic(形容词) ➔ 戏剧般剧烈的、大幅度的（修饰 surge/growth/drop 万金油）",
                "phonetic": "/drəˈmætɪk/",
                "pos": "adj.",
                "zh": "急剧的，大幅度的",
            },
            {
                "word": "overtake",
                "syllables": ["o", "ver", "take"],
                "morphemeTip": "over(越过) + take(拿下) ➔ 从后面追上并反超（过去式 overtook，分词 overtaking）",
                "phonetic": "/ˌəʊvəˈteɪk/",
                "pos": "v.",
                "zh": "追上，反超（折线交叉点核心词）",
            },
            {
                "word": "plummet",
                "syllables": ["plum", "met"],
                "morphemeTip": "源自 plumb(铅锤) ➔ 像铅锤一样垂直坠落、暴跌（自带急剧含义，不加 rapidly）",
                "phonetic": "/ˈplʌmɪt/",
                "pos": "v.",
                "zh": "骤降，暴跌",
            },
            {
                "word": "fluctuate",
                "syllables": ["fluc", "tu", "ate"],
                "morphemeTip": "fluct(波浪，同 fluent 流动) + u + ate(动词) ➔ 像波浪一样上下起伏波动",
                "phonetic": "/ˈflʌktʃueɪt/",
                "pos": "v.",
                "zh": "上下波动，起伏（常搭 fluctuate between A and B）",
            },
            {
                "word": "plateau",
                "syllables": ["pla", "teau"],
                "morphemeTip": "plat(平坦，同 plate 盘子/flat 平) + eau(法语名词/动词尾) ➔ 高原；数据进入平稳平台期",
                "phonetic": "/ˈplætəʊ/",
                "pos": "v.",
                "zh": "趋于平稳，进入平台期（常搭 plateau at...）",
            },
            {
                "word": "subsequent",
                "syllables": ["sub", "se", "quent"],
                "morphemeTip": "sub(在后紧跟) + sequ(跟随，同 sequence 顺序) + ent(形容词) ➔ 随后的，接下来的",
                "phonetic": "/ˈsʌbsɪkwənt/",
                "pos": "adj.",
                "zh": "随后的，后来的（常搭 over the subsequent decade）",
            },
        ],
        "microReading": {
            "title": "铁路客流反超与燃油车退潮（Rail Patronage vs Petrol Vehicles）",
            "segments": [
                {"text": "Starting at merely 22% in 2005,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "metropolitan rail", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "patronage", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "patronage"},
                {"text": "experienced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dramatic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dramatic"},
                {"text": "surge over the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "subsequent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsequent"},
                {"text": "fifteen years,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overtaking", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "overtake"},
                {"text": "private automobiles in 2013 to reach a peak of 68%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By contrast,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual petrol vehicle registrations", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fluctuated", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "fluctuate"},
                {"text": "mildly around 70% initially before figures", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plummeted", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "plummet"},
                {"text": "to 31% in 2017 and eventually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plateaued", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "plateau"},
                {"text": "near that modest level until 2020.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "2005 年铁路客流量起步仅为 22%，在随后的十五年间经历了大幅激增，于 2013 年反超私家车并达到 68%。"
                "相比之下，燃油车注册量起初在 70% 左右波动，随后在 2017 年骤降至 31%，并在该水平附近企稳直至 2020 年。"
            ),
            "comprehensionCheck": {
                "question": "这段主体段仅用两句话就拿下了 7.5+ 的句法与任务分，核心秘诀是什么？",
                "options": [
                    "把每一年的数据按 2005、2006、2007 逐年罗列了一遍",
                    "第一句用『Starting at 起点挂件 + dramatic surge + overtaking 反超』，第二句用『波动 ➔ 骤降 ➔ 企稳』完整串起拐点",
                    "使用了大量生僻难懂的古英语词汇",
                ],
                "correctIndex": 1,
                "explanation": "两句话分别示范了『起点分词 + 见证巨幅增长 + 反超伴随』与『先波动(fluctuated)再暴跌(plummeted)后走平(plateaued)』三大动态图核心动作。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "动态图『大幅增长 + 交叉反超』高分合体句",
                "zhChain": ["地铁客流量在随后十年经历急剧扩张", "在 2016 年完成对私家车的交叉反超", "期末攀升至 64% 的最高点"],
                "sentenceTemplate": "Metro patronage witnessed a [0] expansion over the subsequent decade, [1] private cars in 2016 to reach 64%.",
                "wordBank": ["dramatic", "overtaking", "marginal", "fluctuating"],
                "expectedSlots": ["dramatic", "overtaking"],
                "fullModelSentence": "Metro patronage witnessed a dramatic expansion over the subsequent decade, overtaking private cars in 2016 to reach 64%.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "动态图『先小幅波动 ➔ 再骤降企稳』拐点句",
                "zhChain": ["纸质报刊订阅量起初在 45% 附近小幅波动", "智能手机普及期内出现急剧暴跌", "最终在 12% 左右的水平企稳走平"],
                "sentenceTemplate": "Print newspaper subscriptions [0] mildly around 45% before they plummeted and [1] at roughly 12%.",
                "wordBank": ["fluctuated", "plateaued", "overtook", "illustrated"],
                "expectedSlots": ["fluctuated", "plateaued"],
                "fullModelSentence": "Print newspaper subscriptions fluctuated mildly around 45% before they plummeted and plateaued at roughly 12%.",
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 动态图 句型", "overtake 分词状语 折线图", "雅思写作 趋势幅度词伙"],
    },
    {
        "lessonId": "L4.3",
        "stageId": "stage_4",
        "order": 25,
        "skillTag": "writing",
        "title": "小作文静态图、地图与流程图：极值聚类与被动工序链",
        "subtitle": "没有年份变化怎么写？静态表格抓「榜首/垫底悬殊差距」，地图流程图靠「一般现在/过去被动语态」稳拿分",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.3_s1",
                "badge": "静态聚类 1/3",
                "headline": "单年份静态饼图/表格禁用涨跌词！按「领跑极值 vs 微小占比」分组对比",
                "explanation": (
                    "如果图表只有 2024 一个年份（或无年份），**绝对不能写 `increased / dropped`**（根本没有时间变化）！\n"
                    "正确写法是**聚类排位**：先抓占大头的榜首（`dominate / account for the lion's share`），再对比占比极小的垫底项（`represent a marginal fraction`），点明两者之间的悬殊差距（`disparity`）。"
                ),
                "visualExample": {
                    "sentence": "Housing expenditure dominates urban household budgets at 46%, whereas entertainment accounts for a marginal 5%.",
                    "highlights": [
                        {"text": "Housing expenditure", "role": "subject", "label": "榜首类别主语"},
                        {"text": "dominates", "role": "verb", "label": "静态主导动词"},
                        {"text": "urban household budgets", "role": "object", "label": "总体范围"},
                        {"text": "at 46%,", "role": "modifier", "label": "具体占比"},
                        {"text": "whereas entertainment accounts for a marginal 5%", "role": "modifier", "label": "垫底极小占比对比"},
                    ],
                    "zhTranslation": "住房支出以 46% 占据城市家庭预算的主导地位，而娱乐仅占微不足道的 5%。",
                },
                "quickCheck": {
                    "question": "在一张仅展示 2023 年五国用水结构静态表格中，以下哪句写法属于严重概念错误？",
                    "options": [
                        "Agricultural water use dominated total consumption in India at 82%.",
                        "Domestic water consumption rose rapidly from 12% in India to 64% in the UK.",
                        "There was a marked disparity between industrial and domestic water shares.",
                    ],
                    "correctIndex": 1,
                    "why": "印度 12% 和英国 64% 是同一年的两个不同国家横向对比，不是随着时间“从 12% 增长到 64%”（静态图误用动态涨跌词 rose rapidly）。",
                },
            },
            {
                "slideId": "L4.3_s2",
                "badge": "地图变迁 2/3",
                "headline": "地图题不再怕！吃透「拆除、改建用途、紧邻新建」三大被动黄金词",
                "explanation": (
                    "遇到小镇或建筑平面图今昔对比（如 1990 vs Today），记住建筑不会自己动，全用**被动语态**：\n"
                    "1. 原建筑被拆除让位：`The old warehouse was demolished to make way for...`\n"
                    "2. 原建筑不拆、内部改造新用途：`The factory was repurposed into an art gallery.`\n"
                    "3. 方位精准挂靠：`...situated adjacent to the northern pier.`（紧邻北码头）"
                ),
                "visualExample": {
                    "sentence": "The abandoned dockside warehouses were demolished, while the lighthouse adjacent to the pier was repurposed into a museum.",
                    "highlights": [
                        {"text": "The abandoned dockside warehouses", "role": "subject", "label": "原设施主语"},
                        {"text": "were demolished,", "role": "verb", "label": "被动动作(被拆除)"},
                        {"text": "adjacent to the pier", "role": "modifier", "label": "精准方位后置修饰"},
                        {"text": "was repurposed", "role": "verb", "label": "被动动作(被改造用途)"},
                        {"text": "into a museum", "role": "modifier", "label": "改造后的新功能"},
                    ],
                    "zhTranslation": "废弃的码头仓库被拆除，而紧邻栈桥的灯塔则被改造成了一座博物馆。",
                },
                "quickCheck": {
                    "question": "地图显示原本的图书馆大楼保留了外观，现在变成了学生咖啡厅，最地道的表达是？",
                    "options": [
                        "The library demolished itself and grew a student cafe.",
                        "The former library was repurposed into a student cafe.",
                        "The former library fluctuated into a student cafe.",
                    ],
                    "correctIndex": 1,
                    "why": "was repurposed into（或 converted into）专门表达“保留原建筑并改造为新用途”，被动语态客观地道。",
                },
            },
            {
                "slideId": "L4.3_s3",
                "badge": "流程图链 3/3",
                "headline": "流程图五步偷懒满分法：工序连接词 + 原材料主语 + is/are 过去分词",
                "explanation": (
                    "一个月碰到一次流程图也不用慌！流程图甚至不用凑数据，直接顺着箭头把图上的英文名词串成**一般现在时被动句**即可：\n"
                    "`Initially, raw water is collected...` ➔ `Once filtered, the liquid is purified with ultraviolet light...` ➔ `Finally, clean water is distributed to households.`"
                ),
                "visualExample": {
                    "sentence": "Once coarse debris is removed, the collected rainwater is purified inside a carbon filtration tank.",
                    "highlights": [
                        {"text": "Once coarse debris is removed,", "role": "modifier", "label": "Once+被动衔接上一步"},
                        {"text": "the collected rainwater", "role": "subject", "label": "加工对象作主语"},
                        {"text": "is purified", "role": "verb", "label": "一般现在时被动核心"},
                        {"text": "inside a carbon filtration tank", "role": "modifier", "label": "图中设备地点挂件"},
                    ],
                    "zhTranslation": "一旦粗大杂质被去除，收集到的雨水便在活性炭过滤罐内得到净化。",
                },
                "quickCheck": {
                    "question": "工业流程图（如水泥制造、雨水净化）的主体时态和语态应该统一用什么？",
                    "options": [
                        "一般现在时 + 被动语态（is crushed / are mixed）",
                        "一般过去时 + 第一人称主动（we crushed / workers mixed）",
                        "将来进行时（will be crushing）",
                    ],
                    "correctIndex": 0,
                    "why": "客观工业或自然工序属于恒常运作流程，统一用一般现在时被动语态最符合学术规范。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "dominate",
                "syllables": ["dom", "i", "nate"],
                "morphemeTip": "domin(主人/统治) + ate(动词) ➔ 在份额或规模上占据榜首主导地位",
                "phonetic": "/ˈdɒmɪneɪt/",
                "pos": "v.",
                "zh": "占主导地位，高居榜首",
            },
            {
                "word": "marginal",
                "syllables": ["mar", "gin", "al"],
                "morphemeTip": "margin(书页边缘/边际) + al(形容词) ➔ 边缘的、占比微乎其微的（静态图写垫底项神词）",
                "phonetic": "/ˈmɑːdʒɪnl/",
                "pos": "adj.",
                "zh": "微小的，微不足道的（常搭 a marginal share/difference）",
            },
            {
                "word": "disparity",
                "syllables": ["dis", "par", "i", "ty"],
                "morphemeTip": "dis(不) + par(相等，同 pair/peer) + ity(名词) ➔ 不对等、悬殊差距（替换 big gap）",
                "phonetic": "/dɪˈspærəti/",
                "pos": "n.",
                "zh": "悬殊差距，明显差异（常搭 a stark disparity between...）",
            },
            {
                "word": "demolish",
                "syllables": ["de", "mol", "ish"],
                "morphemeTip": "de(向下/毁掉) + mol(堆积的建筑，同 mole 防波堤) + ish(动词) ➔ 把旧建筑推倒拆除（地图题必背）",
                "phonetic": "/dɪˈmɒlɪʃ/",
                "pos": "v.",
                "zh": "拆除，推倒（常用于被动 was/were demolished）",
            },
            {
                "word": "repurpose",
                "syllables": ["re", "pur", "pose"],
                "morphemeTip": "re(重新) + purpose(用途/目的) ➔ 赋予旧建筑新用途、改建为（常搭 be repurposed into）",
                "phonetic": "/ˌriːˈpɜːpəs/",
                "pos": "v.",
                "zh": "改造用途，改建为",
            },
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "ad(靠近) + jac(躺/位于) + ent(形容词) ➔ 紧挨着的、毗邻的（地图听力与写作双科高频词，搭 to）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "毗邻的，紧挨着的（常搭 adjacent to...）",
            },
            {
                "word": "purify",
                "syllables": ["pu", "ri", "fy"],
                "morphemeTip": "pur(纯净，同 pure) + i + fy(使…化动词后缀) ➔ 使变纯净、净化（水处理/空气流程图核心词）",
                "phonetic": "/ˈpjʊərɪfaɪ/",
                "pos": "v.",
                "zh": "净化，提纯",
            },
        ],
        "microReading": {
            "title": "滨水工业区生态改造与土地占比（Waterfront Redevelopment Map）",
            "segments": [
                {"text": "Following the waterfront redevelopment,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recreational green space", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dominates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dominate"},
                {"text": "the northern district at 58%,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "revealing a stark", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disparity", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "disparity"},
                {"text": "compared with the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "marginal", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "marginal"},
                {"text": "6% left for heavy storage.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Specifically,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "two coal sheds", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "adjacent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "to the canal", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demolished,", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "demolish"},
                {"text": "whereas", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the brick pump-house", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "was", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "repurposed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "repurpose"},
                {"text": "into a wetland station where runoff water is", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purified", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "purify"},
                {"text": "naturally.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "滨水区改造完成后，休闲绿地如今以 58% 占据北区主导地位，与重型仓储仅存的微不足道的 6% 形成鲜明差距。"
                "具体而言，紧邻运河的两座煤棚被拆除，而砖砌泵房则被改造成湿地工作站，使地表径流水在那里得到自然净化。"
            ),
            "comprehensionCheck": {
                "question": "打开右上角「主干高亮」看第二句：为什么煤棚和泵房后面都用了 were demolished / was repurposed？",
                "options": [
                    "因为建筑物是动作承受者，地图变迁题用被动语态既客观又无需编造“工人/市长”作主语",
                    "因为英文里所有过去式都必须加 was 或 were",
                    "因为作者不知道是谁拆的所以语法写错了",
                ],
                "correctIndex": 0,
                "explanation": "地图题与流程图的核心语法就是被动语态：直接以图中设施（two coal sheds / the brick pump-house）作主语，省去无关人物且学术感拉满。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "静态表格『榜首主导 vs 垫底微小占比』对比句",
                "zhChain": ["服务业以 67% 在全国就业结构中占主导地位", "与农业部门形成鲜明悬殊对比", "农业仅占微不足道的 4% 份额"],
                "sentenceTemplate": "The service sector [0] national employment at 67%, whereas agriculture accounts for only a [1] 4% share.",
                "wordBank": ["dominates", "marginal", "demolishes", "subsequent"],
                "expectedSlots": ["dominates", "marginal"],
                "fullModelSentence": "The service sector dominates national employment at 67%, whereas agriculture accounts for only a marginal 4% share.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "地图题『旧建筑拆除 + 毗邻设施改造用途』被动句",
                "zhChain": ["紧邻东门的老旧停车场被彻底拆除", "原址扩建为步行广场", "而旁边的旧邮局则被改造为社区图书馆"],
                "sentenceTemplate": "The old car park adjacent to the east gate was [0], while the former post office was [1] into a community library.",
                "wordBank": ["demolished", "repurposed", "fluctuated", "outstripped"],
                "expectedSlots": ["demolished", "repurposed"],
                "fullModelSentence": "The old car park adjacent to the east gate was demolished, while the former post office was repurposed into a community library.",
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 静态图 句型", "雅思地图题 方位与被动词伙", "雅思流程图 衔接词总结"],
    },
    {
        "lessonId": "L4.4",
        "stageId": "stage_4",
        "order": 26,
        "skillTag": "writing",
        "title": "大作文审题排雷：看穿隐含比较、绝对词与跑题重灾区",
        "subtitle": "词句再美跑题也是 5.0！90 秒揪出题干里的 the best way、rather than 与 outweigh 三大隐形陷阱",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.4_s1",
                "badge": "致命陷阱 1/3",
                "headline": "绝对词陷阱（the best / the only way）：只顺着夸它有用 = 跑题一半！",
                "explanation": (
                    "剑桥真题最爱埋雷：*Increasing the price of petrol is **the best way** to solve traffic problems.*\n"
                    "- ❌ **5.0 分跑题写法**：全篇都在写“涨油价确实能减少开车、保护环境”（忘了回应 **best**！没跟其他办法比，怎么证明最佳？）；\n"
                    "- ✅ **7.5 分破题公式**：承认涨油价短期有一点用，但它治标不治本（`superficial`），扩建平价公共交通与优化城市规划才是更可行、更综合（`viable and holistic`）的治本之策！"
                ),
                "visualExample": {
                    "sentence": "Raising fuel taxes offers only a superficial fix, whereas expanding affordable metro networks provides a far more viable solution.",
                    "highlights": [
                        {"text": "Raising fuel taxes", "role": "subject", "label": "题干单一手段主语"},
                        {"text": "offers", "role": "verb", "label": "核心动词"},
                        {"text": "only a superficial fix,", "role": "object", "label": "定性其局限性(治标)"},
                        {"text": "whereas", "role": "signal", "label": "引入更优替代方案对比"},
                        {"text": "expanding affordable metro networks provides a far more viable solution", "role": "modifier", "label": "横向比较破除 best 陷阱"},
                    ],
                    "zhTranslation": "提高燃油税仅能提供治标不治本的权宜之计，而扩建平价地铁网络才提供了远为可行的解决方案。",
                },
                "quickCheck": {
                    "question": "遇到题干 'Strict punishment is the only effective way to reduce road accidents'，最稳妥的破题立场是？",
                    "options": [
                        "完全同意，用两段大力描写罚款和吊销驾照有多重要，绝口不提别的措施",
                        "反驳绝对词 only：承认严罚能震慑违规，但必须配合驾照培训与道路安全设计才能根治事故",
                        "不谈交通，改谈犯罪心理学与青少年教育",
                    ],
                    "correctIndex": 1,
                    "why": "题干含绝对限定词 only effective way，反驳其“唯一性”（承认严罚必要但非唯一，补充教育与基建协同）逻辑最无懈可击且最好写够 260 词。",
                },
            },
            {
                "slideId": "L4.4_s2",
                "badge": "权重比较 2/3",
                "headline": "Do advantages outweigh disadvantages? 必须双边同框比轻重！",
                "explanation": (
                    "看到 **`outweigh`**（利是否大于弊）或 **`A rather than B`**（应该选 A 而不是 B），千万别只写你支持的那一边！\n"
                    "- 考官评分表规定：若只谈利不谈弊，属于 *addresses the task only partially*（回应不完整）；\n"
                    "- 标准解法：先用一段承认确实存在某些弊端/短板（`shortcomings`），再用主力段论证其长期综合收益远远压过这些代价（`far outweigh`）。"
                ),
                "visualExample": {
                    "sentence": "Despite minor transitional shortcomings, the long-term economic benefits of remote work clearly outweigh its drawbacks.",
                    "highlights": [
                        {"text": "Despite minor transitional shortcomings,", "role": "modifier", "label": "先承认次要弊端"},
                        {"text": "the long-term economic benefits of remote work", "role": "subject", "label": "核心优势主语"},
                        {"text": "clearly", "role": "signal", "label": "鲜明权重态度词"},
                        {"text": "outweigh", "role": "verb", "label": "核心权重动词(大于/压过)"},
                        {"text": "its drawbacks", "role": "object", "label": "被压过的弊端对象"},
                    ],
                    "zhTranslation": "尽管存在一些轻微的过渡期短板，远程办公的长期经济效益显然大于其弊端。",
                },
                "quickCheck": {
                    "question": "题目问 'Should museums be funded by government taxes rather than admission fees?'，哪份提纲会因漏点被扣至 5.5 分？",
                    "options": [
                        "只写两段政府拨款的好处，全文只字未提『收门票（admission fees）』有什么问题或作用",
                        "让步段承认收门票能减轻财政负担，主力段论证公共税收资助更能保障低收入人群平等受教育权",
                        "比较税收拨款与门票收费各自的适用边界，明确支持以政府拨款为主",
                    ],
                    "correctIndex": 0,
                    "why": "A rather than B 结构要求对 A 与 B 进行显式比较；只写 A 完全无视 B 会被判漏掉题干后半截比较项。",
                },
            },
            {
                "slideId": "L4.4_s3",
                "badge": "范围锁定 3/3",
                "headline": "动笔前 30 秒画圈法：锁死「人群 + 场景 + 强制程度 mandate」",
                "explanation": (
                    "跑题往往死在一个小限定词上！动笔前用鼠标高亮题干里的三个窄化词：\n"
                    "1. **谁**：`young adults`（别泛写成老少皆宜）；\n"
                    "2. **什么范围**：`international tourism`（别举市民周末逛本地公园）；\n"
                    "3. **动作强度**：`governments should mandate unpaid community service`（注意是**强制要求 mandate**，光写“做义工很有意义”没回应“该不该强制”照样扣分！）。"
                ),
                "visualExample": {
                    "sentence": "While volunteering builds empathy, schools should not mandate unpaid community service for all teenagers.",
                    "highlights": [
                        {"text": "While volunteering builds empathy,", "role": "modifier", "label": "承认义工本身价值"},
                        {"text": "schools", "role": "subject", "label": "施策主体"},
                        {"text": "should not mandate", "role": "verb", "label": "正面回应“该不该强制”"},
                        {"text": "unpaid community service", "role": "object", "label": "核心议题对象"},
                        {"text": "for all teenagers", "role": "modifier", "label": "精准锁定目标人群"},
                    ],
                    "zhTranslation": "虽然志愿服务能培养同理心，但学校不应强制要求所有青少年参加无偿社区服务。",
                },
                "quickCheck": {
                    "question": "题干讨论 'mandatory unpaid community work in high schools'，以下哪个论点真正切中了『强制（mandatory）』这一核心争议？",
                    "options": [
                        "打扫街道能让城市看起来更干净整洁",
                        "强制摊派会把真诚助人异化为应付学分的形式主义，违背志愿精神初衷",
                        "成年人下班后做慈善可以认识很多新朋友",
                    ],
                    "correctIndex": 1,
                    "why": "B 直接抓住了“强制（mandate/mandatory）”与“自愿精神”的内在矛盾，且紧扣高中生学分场景，切题精准度满分。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "outweigh",
                "syllables": ["out", "weigh"],
                "morphemeTip": "out(超出) + weigh(称重/分量) ➔ 在分量或重要性上压过、大于（利弊题立场句核心动词）",
                "phonetic": "/ˌaʊtˈweɪ/",
                "pos": "v.",
                "zh": "（在重要性或益处上）大于，压过",
            },
            {
                "word": "exclusive",
                "syllables": ["ex", "clu", "sive"],
                "morphemeTip": "ex(向外) + clus(关闭，同 close) + ive(形容词) ➔ 把别的都关在门外的 ➔ 唯一的、排他的",
                "phonetic": "/ɪkˈskluːsɪv/",
                "pos": "adj.",
                "zh": "唯一的，排他的（常用于反驳绝对词：not an exclusive remedy）",
            },
            {
                "word": "viable",
                "syllables": ["vi", "a", "ble"],
                "morphemeTip": "vi(生命/生存，同 vital) + able(能…的) ➔ 能活得下去的、切实可行的（替换 workable/good）",
                "phonetic": "/ˈvaɪəbl/",
                "pos": "adj.",
                "zh": "切实可行的，行得通的（常搭 a viable alternative）",
            },
            {
                "word": "superficial",
                "syllables": ["su", "per", "fi", "cial"],
                "morphemeTip": "super(在表面上) + fic(脸面，同 face) + ial(形容词) ➔ 只停留在表面的、治标不治本的",
                "phonetic": "/ˌsuːpəˈfɪʃl/",
                "pos": "adj.",
                "zh": "表面的，治标不治本的",
            },
            {
                "word": "holistic",
                "syllables": ["ho", "lis", "tic"],
                "morphemeTip": "hol(全部/整体，同 whole) + istic(形容词) ➔ 全盘综合的、治本兼顾的（破除单一绝对词神词）",
                "phonetic": "/həˈlɪstɪk/",
                "pos": "adj.",
                "zh": "全面的，综合系统的（常搭 a holistic approach）",
            },
            {
                "word": "mandate",
                "syllables": ["man", "date"],
                "morphemeTip": "man(手，同 manual) + date(给出) ➔ 官方下令交办、强制要求（替换 force/make）",
                "phonetic": "/mænˈdeɪt/",
                "pos": "v.",
                "zh": "强制要求，明令规定",
            },
            {
                "word": "shortcoming",
                "syllables": ["short", "com", "ing"],
                "morphemeTip": "short(短缺) + coming(来到) ➔ 差一口气没到位的地方 ➔ 缺点、短板（常复数替换 bad points）",
                "phonetic": "/ˈʃɔːtkʌmɪŋ/",
                "pos": "n.",
                "zh": "缺点，短板，不足之处",
            },
        ],
        "microReading": {
            "title": "破除『涨油价治堵最佳』绝对词陷阱（Beyond Fuel Tax Surcharges）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavier fuel taxation", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "curb", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unnecessary driving temporarily,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "treating it as an", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exclusive", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "exclusive"},
                {"text": "cure", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "provides", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "superficial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "superficial"},
                {"text": "fix.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When commuters lack", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "viable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "viable"},
                {"text": "rail alternatives,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "punitive surcharges", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "merely penalise working families without clearing congested roads.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "holistic", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "holistic"},
                {"text": "transit strategy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whose social benefits far", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outweigh", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "outweigh"},
                {"text": "fiscal", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shortcomings", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "shortcoming"},
                {"text": "is essential.", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "尽管提高燃油税能暂时抑制不必要的驾车出行，但将其视为唯一灵丹妙药仅能提供治标不治本的权宜之计。"
                "当通勤者缺乏切实可行的轨道交通替代方案时，惩罚性附加费只会惩罚工薪家庭，却无法疏通拥堵道路。"
                "因此，一套社会效益远超财政短板的综合公交战略才是必不可少的。"
            ),
            "comprehensionCheck": {
                "question": "这段范文是如何精准击破题干中『the best way（最佳方法）』陷阱的？",
                "options": [
                    "全盘否认涨油价有任何作用，说油价越高开车的人反而越多",
                    "指出缺乏可行公交替代（viable alternatives）时单靠涨油价只是治标（superficial），从而顺理成章引出更优的综合战略（holistic strategy）",
                    "避开交通拥堵不谈，改谈电动汽车电池回收技术",
                ],
                "correctIndex": 1,
                "explanation": "先用 Although 退一步承认短期作用，再点出“没有可行公交替代时涨油价只会加重工薪负担而治标不治本”，正面回答了为什么它不是 the best way。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "破除大作文『the best / only way 绝对词陷阱』标准立场句",
                "zhChain": ["单纯依靠严刑峻法只是治标权宜之计", "无法触及贫困与教育缺失等深层诱因", "结合职业培训的综合方案才切实可行"],
                "sentenceTemplate": "Relying solely on harsher prison sentences offers only a [0] remedy, whereas combining law enforcement with job training provides a more [1] solution.",
                "wordBank": ["superficial", "viable", "marginal", "adjacent"],
                "expectedSlots": ["superficial", "viable"],
                "fullModelSentence": "Relying solely on harsher prison sentences offers only a superficial remedy, whereas combining law enforcement with job training provides a more viable solution.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大作文『利弊权重 outweigh』双边同框表态句",
                "zhChain": ["承认数字化教学初期存在一定磨合短板", "但它能打破地域壁垒共享优质师资", "长期教育公平收益远超短期不足"],
                "sentenceTemplate": "Despite initial technical [0], the educational equity gains of digital classrooms far [1] these temporary drawbacks.",
                "wordBank": ["shortcomings", "outweigh", "mandate", "plummet"],
                "expectedSlots": ["shortcomings", "outweigh"],
                "fullModelSentence": "Despite initial technical shortcomings, the educational equity gains of digital classrooms far outweigh these temporary drawbacks.",
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 审题 绝对词陷阱", "outweigh 利弊题 立场写法", "Simon Task 2 审题防跑题"],
    },
    {
        "lessonId": "L4.5",
        "stageId": "stage_4",
        "order": 27,
        "skillTag": "writing",
        "title": "大作文不没话说的秘密：四步因果推导链（拒绝假大空）",
        "subtitle": "从「核心观点 ➔ 运作机制(为什么) ➔ 具体结果 ➔ 1句微距例子」环环相扣，彻底戒掉喊口号凑字数",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.5_s1",
                "badge": "高分核心 1/3",
                "headline": "为什么你的主体段写到 40 词就卡壳？因为你跳过了中间的「运作机制」！",
                "explanation": (
                    "低分作文最典型的病症是**跳跃式喊口号**：\n"
                    "- ❌ *Government subsidies for public transport are good and protect the environment.*（怎么就环保了？中间全靠考官替你脑补！）\n"
                    "- ✅ **搭梯子补齐中间两环**：补贴票价 ➔ **降低工薪族日常通勤开支，激励私家车主改乘地铁（运作机制）** ➔ **从而缓解早晚高峰拥堵与尾气排放（具体结果）**！"
                ),
                "visualExample": {
                    "sentence": "Subsidising metro fares incentivises private motorists to switch to rail transit, thereby alleviating urban traffic congestion.",
                    "highlights": [
                        {"text": "Subsidising metro fares", "role": "subject", "label": "起点措施(动名词主语)"},
                        {"text": "incentivises", "role": "verb", "label": "机制推进动词(激励)"},
                        {"text": "private motorists to switch to rail transit,", "role": "object", "label": "中间行为转变机制"},
                        {"text": "thereby", "role": "signal", "label": "导出结果黄金信号"},
                        {"text": "alleviating urban traffic congestion", "role": "modifier", "label": "最终具体成效"},
                    ],
                    "zhTranslation": "补贴地铁票价能够激励私家车主改乘轨道交通，从而缓解城市交通拥堵。",
                },
                "quickCheck": {
                    "question": "比较以下两句论证，哪一句展现出了 7 分考官最看重的『中间运作机制（Mechanism）』？",
                    "options": [
                        " Remote work is very convenient and makes society much happier and richer.",
                        "Eliminating daily commutes frees up two hours per day for employees, allowing them to exercise or rest and thus boosting workplace productivity.",
                        "Many people like working at home, secondly it is modern, thirdly it is popular.",
                    ],
                    "correctIndex": 1,
                    "why": "B 清晰拆解了『省去通勤 ➔ 每天腾出两小时运动休息（机制） ➔ 提升工作产出效率（结果）』的严密链条；A 是空洞口号，C 是碎片罗列。",
                },
            },
            {
                "slideId": "L4.5_s2",
                "badge": "四句公式 2/3",
                "headline": "前考官 Simon 主体段 4 句话模板（95 词稳如泰山，一辈子不编假数据！）",
                "explanation": (
                    "每个主体段只需严格按这 **4 句话功能槽** 往下填，轻松写满 90~100 词：\n"
                    "1. **Topic Sentence（中心句）**：亮明本段唯一核心分论点；\n"
                    "2. **Mechanism（解释句）**：`This is because...` 解释该措施如何改变人的具体行为或成本；\n"
                    "3. **Result（结果句）**：`Consequently, ... / ..., thereby -ing` 导出对社会或个人的具体影响；\n"
                    "4. **Micro-Example（一句话微距场景例）**：`For instance, ...` 举一个常识性真实场景（**严禁编造『哈佛大学调查显示 87.3% 的人…』假统计数据！**）。"
                ),
                "visualExample": {
                    "sentence": "For instance, municipal bike-sharing schemes near subway exits enable commuters to complete last-mile trips effortlessly.",
                    "highlights": [
                        {"text": "For instance,", "role": "signal", "label": "微距举例标志词"},
                        {"text": "municipal bike-sharing schemes", "role": "subject", "label": "具体现实场景主语"},
                        {"text": "near subway exits", "role": "modifier", "label": "细节限定挂件"},
                        {"text": "enable", "role": "verb", "label": "使能动词"},
                        {"text": "commuters to complete last-mile trips effortlessly", "role": "object", "label": "具象印证前文论点"},
                    ],
                    "zhTranslation": "例如，地铁口附近的市政共享单车项目让通勤者能够轻松完成“最后一公里”出行。",
                },
                "quickCheck": {
                    "question": "在大作文第 4 句举例（For instance）时，考官最认可哪种例子？",
                    "options": [
                        "编造假权威：According to a 2024 Oxford survey, 93.6% of teenagers failed exams.",
                        "讲自家琐事：For example, my uncle Zhang bought an electric car last Tuesday and felt happy.",
                        "普遍具象场景例：For instance, congestion charges in major city centres have noticeably reduced weekday car entries.",
                    ],
                    "correctIndex": 2,
                    "why": "雅思考官明确反感捏造虚假百分比调查（A）和过于私人琐碎的流水账（B）；普遍可验证的现实政策/生活场景（C）最显学术说服力。",
                },
            },
            {
                "slideId": "L4.5_s3",
                "badge": "推进神词 3/3",
                "headline": "把万能 make/bring 扔进垃圾桶！正负两组推进动词通吃十大母题",
                "explanation": (
                    "因果链要写得高级，全靠连接原因和结果的那颗**推进动词**：\n"
                    "- **正向促成三剑客**：`incentivise`（激励某人做）、`foster`（培育好风气/能力）、`alleviate`（缓解痛点负担）；\n"
                    "- **负向恶化双煞**：`exacerbate`（使原本存在的问题雪上加霜）、`erode`（像水土流失一样慢慢侵蚀专注力/信任/传统）。"
                ),
                "visualExample": {
                    "sentence": "Prolonged exposure to algorithm-driven short videos exacerbates sedentary habits and gradually erodes adolescents' attention spans.",
                    "highlights": [
                        {"text": "Prolonged exposure to algorithm-driven short videos", "role": "subject", "label": "负面诱因主语"},
                        {"text": "exacerbates", "role": "verb", "label": "负向推进1(加剧恶化)"},
                        {"text": "sedentary habits", "role": "object", "label": "恶化的对象1(久坐习惯)"},
                        {"text": "erodes", "role": "verb", "label": "负向推进2(渐进侵蚀)"},
                        {"text": "adolescents' attention spans", "role": "object", "label": "被侵蚀的对象2(专注力)"},
                    ],
                    "zhTranslation": "长时间接触算法驱动的短视频会加剧久坐不动的习惯，并逐渐侵蚀青少年的注意力持续时间。",
                },
                "quickCheck": {
                    "question": "想表达“住房成本飙升进一步加剧了大城市的贫富分化”，哪个动词最地道？",
                    "options": [
                        "fosters wealth inequality",
                        "exacerbates wealth inequality",
                        "alleviates wealth inequality",
                    ],
                    "correctIndex": 1,
                    "why": "foster 用于培育积极事物（如创新/归属感），alleviate 是缓解减轻；使负面问题雪上加霜必须用 exacerbate。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "alleviate",
                "syllables": ["al", "le", "vi", "ate"],
                "morphemeTip": "al(去) + levi(轻，同 lever 杠杆) + ate(动词) ➔ 把沉重负担撬轻、缓解（替换 solve/reduce 神词）",
                "phonetic": "/əˈliːvieɪt/",
                "pos": "v.",
                "zh": "缓解，减轻（常搭 traffic congestion / financial burden）",
            },
            {
                "word": "foster",
                "syllables": ["fos", "ter"],
                "morphemeTip": "与 food 同源（喂养培育）➔ 培养良好品质、促进积极氛围（替换 develop/make good）",
                "phonetic": "/ˈfɒstə(r)/",
                "pos": "v.",
                "zh": "培养，促进（常搭 foster critical thinking / social cohesion）",
            },
            {
                "word": "erode",
                "syllables": ["e", "rode"],
                "morphemeTip": "e(向外/掉) + rode(啃噬，同 rodent 啮齿动物) ➔ 一点点蚕食、侵蚀（搭配信任、专注力、传统文化）",
                "phonetic": "/ɪˈrəʊd/",
                "pos": "v.",
                "zh": "侵蚀，逐渐削弱（常搭 erode public trust / attention spans）",
            },
            {
                "word": "exacerbate",
                "syllables": ["ex", "ac", "er", "bate"],
                "morphemeTip": "ex(彻底) + acerb(酸涩尖锐，同 acid) + ate(动词) ➔ 使问题更加恶化、雪上加霜（替换 make worse）",
                "phonetic": "/ɪɡˈzæsəbeɪt/",
                "pos": "v.",
                "zh": "加剧，使恶化（仅接负面宾语）",
            },
            {
                "word": "incentivise",
                "syllables": ["in", "cen", "ti", "vise"],
                "morphemeTip": "incentive(激励/补贴) + ise(动词后缀) ➔ 用政策或经济回报激励某人采取行动",
                "phonetic": "/ɪnˈsentɪvaɪz/",
                "pos": "v.",
                "zh": "激励，鼓励（常搭 incentivise firms/citizens to...）",
            },
            {
                "word": "productivity",
                "syllables": ["pro", "duc", "tiv", "i", "ty"],
                "morphemeTip": "product(产出) + iv + ity(抽象名词) ➔ 生产效率、工作学习产出率（职场与教育母题高频词）",
                "phonetic": "/ˌprɒdʌkˈtɪvəti/",
                "pos": "n.",
                "zh": "生产率，工作产出效率",
            },
            {
                "word": "sedentary",
                "syllables": ["sed", "en", "ta", "ry"],
                "morphemeTip": "sed(坐，同 sit/seat) + entary(形容词) ➔ 久坐不动的（健康、科技与城市生活母题王牌词）",
                "phonetic": "/ˈsedntri/",
                "pos": "adj.",
                "zh": "久坐不动的，缺乏运动的（常搭 a sedentary lifestyle）",
            },
        ],
        "microReading": {
            "title": "职场健身补贴四步因果推导段（Workplace Fitness Causal Chain）",
            "segments": [
                {"text": "Providing workplace fitness subsidies", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "significantly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "enhances", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "long-term corporate", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "productivity.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "productivity"},
                {"text": "This is because", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern office routines", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "often", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exacerbate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "exacerbate"},
                {"text": "sedentary", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sedentary"},
                {"text": "habits that gradually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "erode", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "erode"},
                {"text": "physical stamina and mental focus.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Conversely,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reimbursing gym memberships", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "incentivises", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "incentivise"},
                {"text": "staff to exercise regularly,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "thereby", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "alleviating", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "alleviate"},
                {"text": "chronic fatigue.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For instance,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "firms offering midday yoga sessions", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consistently", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "foster", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "foster"},
                {"text": "higher morale and lower sick-leave rates.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "提供职场健身补贴能显著提升企业的长期生产效率。"
                "这是因为现代办公室日常往往会加剧久坐习惯，进而逐渐侵蚀体能与精神专注力。"
                "相反，报销健身房会员费能激励员工规律运动，从而缓解慢性疲劳。"
                "例如，提供午间瑜伽课程的企业始终能培养更高的团队士气并降低病假率。"
            ),
            "comprehensionCheck": {
                "question": "数一数上面这段 74 词的 7.5 分主体段共由几句话组成？每句分别承担什么角色？",
                "options": [
                    "共 4 句话：①中心观点句 ➔ ②This is because 痛点机制句 ➔ ③thereby 正向结果句 ➔ ④For instance 具象场景例句",
                    "共 1 句超长的 74 词定语从句",
                    "共 6 句没有逻辑连接词的并列短句",
                ],
                "correctIndex": 0,
                "explanation": "这就是最经典、零废话的四步因果推导段：观点 ➔ 机制解释 ➔ 结果推进 ➔ 微距实例，逻辑严丝合缝，考官读起来极度舒适。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "城市环保与绿色出行正向因果链",
                "zhChain": ["对高排量燃油车征收拥堵费并补贴地铁", "经济杠杆激励上班族转向轨道交通", "有效缓解早晚高峰主干道交通拥堵"],
                "sentenceTemplate": "Subsidising public rail transit [0] daily commuters to leave private cars at home, thereby [1] peak-hour road congestion.",
                "wordBank": ["incentivises", "alleviating", "exacerbates", "eroding"],
                "expectedSlots": ["incentivises", "alleviating"],
                "fullModelSentence": "Subsidising public rail transit incentivises daily commuters to leave private cars at home, thereby alleviating peak-hour road congestion.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "青少年屏幕成瘾与健康负向因果链",
                "zhChain": ["无节制刷算法推荐短视频占用课余时间", "进一步加剧青少年久坐不动的生活习惯", "长此以往逐渐侵蚀深度阅读专注力"],
                "sentenceTemplate": "Unrestricted short-video consumption [0] sedentary lifestyles among teenagers, gradually [1] their capacity for deep reading.",
                "wordBank": ["exacerbates", "eroding", "fosters", "alleviating"],
                "expectedSlots": ["exacerbates", "eroding"],
                "fullModelSentence": "Unrestricted short-video consumption exacerbates sedentary lifestyles among teenagers, gradually eroding their capacity for deep reading.",
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 因果链 展开法", "Simon Task 2 四句话主体段", "雅思写作 替换 make 的高分动词"],
    },
    {
        "lessonId": "L4.6",
        "stageId": "stage_4",
        "order": 28,
        "skillTag": "writing",
        "title": "大作文万能双边让步四段式：退一步显客观，进两步立核心",
        "subtitle": "吃透前考官 7.5 分极简架构：开头亮立场 ➔ Admittedly 让步段 ➔ Nevertheless 主力段 ➔ 结论收束",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.6_s1",
                "badge": "四段蓝图 1/3",
                "headline": "260 词黄金沙漏配比：通吃 90% 同意与否、双边讨论与利弊题",
                "explanation": (
                    "考场上别纠结分四段还是五段！**四段式双边让步结构**最省时间、最易拿 7.0+：\n"
                    "- **第 1 段（2 句 · ~40 词）**：改写争议背景 + 用 `While..., I contend that...` 直接亮明核心立场；\n"
                    "- **第 2 段（4 句 · ~85 词 · 让步段）**：`Admittedly,` 先退一步承认反方/次要面确实有合理之处；\n"
                    "- **第 3 段（4~5 句 · ~100 词 · 主立场段）**：`Nevertheless,` 强力转折，摆出压倒性的核心因果链；\n"
                    "- **第 4 段（1~2 句 · ~35 词 · 结论段）**：`In conclusion,` 换词重申“虽有让步面，但核心立场不可动摇”（绝不引入新论点）。"
                ),
                "visualExample": {
                    "sentence": "In conclusion, although online tutorials offer unmatched flexibility, I contend that face-to-face mentorship remains indispensable.",
                    "highlights": [
                        {"text": "In conclusion,", "role": "signal", "label": "结论段唯一标准起手"},
                        {"text": "although online tutorials offer unmatched flexibility,", "role": "modifier", "label": "浓缩呼应第2段让步点"},
                        {"text": "I contend", "role": "verb", "label": "坚定重申作者主张"},
                        {"text": "that face-to-face mentorship remains indispensable", "role": "object", "label": "呼应第3段核心立场"},
                    ],
                    "zhTranslation": "总之，尽管线上教程提供了无与伦比的灵活性，但我依然主张面对面的导师指导是不可或缺的。",
                },
                "quickCheck": {
                    "question": "关于大作文结论段（第 4 段），以下哪种做法最符合考官高分标准？",
                    "options": [
                        "在结论段突然抛出一个前文没提过的全新分论点和具体例子",
                        "用 In conclusion 开头，用 1~2 句含让步从句的精炼句子同义重申全文核心立场",
                        "为了凑字数写一句感叹句：Let us join hands to build a brighter tomorrow!",
                    ],
                    "correctIndex": 1,
                    "why": "结论段的唯一职责是收束重申全文论证（不冒新论点、不喊口号式鸡汤祈使句）。",
                },
            },
            {
                "slideId": "L4.6_s2",
                "badge": "让步精髓 2/3",
                "headline": "Admittedly 让步段的微妙分寸：承认对方有理，但别把自己写叛变了！",
                "explanation": (
                    "新手写让步段常犯的错是：**把反方夸得太狠，结果第 3 段圆不回来了！**\n"
                    "诀窍在于给让步段加上**范围或条件限制词**（如 `for routine tasks` / `in the short term` / `for self-disciplined learners`），为下一段 `Nevertheless,` 反击留出完美破绽！"
                ),
                "visualExample": {
                    "sentence": "Admittedly, AI translation tools prove convenient for autonomous travellers handling routine hotel check-ins.",
                    "highlights": [
                        {"text": "Admittedly,", "role": "signal", "label": "让步段首标志词"},
                        {"text": "AI translation tools", "role": "subject", "label": "让步讨论对象"},
                        {"text": "prove", "role": "verb", "label": "系动词(证明是)"},
                        {"text": "convenient", "role": "object", "label": "承认局部优点"},
                        {"text": "for autonomous travellers handling routine hotel check-ins", "role": "modifier", "label": "严格限定适用窄场景"},
                    ],
                    "zhTranslation": "诚然，人工智能翻译工具对于处理日常酒店入住的自助旅行者而言确实很方便。",
                },
                "quickCheck": {
                    "question": "你的总立场是『AI 翻译不能取代外语学习』。让步段怎么写既客观又不会自相矛盾？",
                    "options": [
                        "诚然，AI 翻译在应付问路点餐等浅层日常沟通时确实高效省时。（为下段谈深度跨文化谈判留出反击空间）",
                        "诚然，AI 翻译已经彻底完美无缺，人类学外语纯粹是浪费生命。",
                        "完全不写任何让步，第一句就骂用翻译软件的人都很懒惰。",
                    ],
                    "correctIndex": 0,
                    "why": "A 把 AI 的优势锁定在“浅层日常沟通”，既体现了辩证客观，又天然铺垫了下一段“深度文化与情感信任无法靠机器替代”的反击。",
                },
            },
            {
                "slideId": "L4.6_s3",
                "badge": "反模板铁律 3/3",
                "headline": "彻底拉黑网传「生锈万能模板句」，考官看到直接按 Memorised 扣分！",
                "explanation": (
                    "以下陈词滥调在雅思考官眼里等于“背诵低分警告牌”，**一个字都不要写**：\n"
                    "- ❌ *With the rapid development of science and technology...*\n"
                    "- ❌ *Every coin has two sides / a double-edged sword...*\n"
                    "- ❌ *There is a heated debate among people from all walks of life...*\n"
                    "直接像现代经济学人文章一样干净利落地进题：`There is growing consensus that...` / `Admittedly,...` / `Nevertheless,...`"
                ),
                "visualExample": {
                    "sentence": "Nevertheless, strict data regulations remain essential to safeguard citizens' privacy in the digital era.",
                    "highlights": [
                        {"text": "Nevertheless,", "role": "signal", "label": "干净利落的主段转折词"},
                        {"text": "strict data regulations", "role": "subject", "label": "直切政策主语"},
                        {"text": "remain", "role": "verb", "label": "核心系动词"},
                        {"text": "essential", "role": "object", "label": "核心表语评价"},
                        {"text": "to safeguard citizens' privacy in the digital era", "role": "modifier", "label": "目的不定式修饰"},
                    ],
                    "zhTranslation": "然而，在数字时代，严格的数据监管对于捍卫公民隐私依然至关重要。",
                },
                "quickCheck": {
                    "question": "大作文第一段第一句改写背景时，哪一句最干净自然、零陈旧模板味？",
                    "options": [
                        "With the rapid development of modern society, every coin has two sides about museums.",
                        "Public museums increasingly face financial pressure over whether to charge admission fees or remain tax-funded.",
                        "Nowadays, a heated debate has been sparked in every corner of the globe.",
                    ],
                    "correctIndex": 1,
                    "why": "B 零废话直切题干具体议题（公共博物馆面临收费还是税收资助的财政抉择），学术地道；A 和 C 都是空洞套话。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "admittedly",
                "syllables": ["ad", "mit", "ted", "ly"],
                "morphemeTip": "admit(承认) + ted + ly(副词) ➔ 诚然，不可否认的是（第 2 段让步段首黄金信号词，后接逗号）",
                "phonetic": "/ədˈmɪtɪdli/",
                "pos": "adv.",
                "zh": "诚然，不可否认的是",
            },
            {
                "word": "nevertheless",
                "syllables": ["nev", "er", "the", "less"],
                "morphemeTip": "never + the + less(丝毫不减) ➔ 尽管如此、然而（第 3 段主力反击段首强转折词，比 but 正式十倍）",
                "phonetic": "/ˌnevəðəˈles/",
                "pos": "adv.",
                "zh": "然而，尽管如此",
            },
            {
                "word": "contend",
                "syllables": ["con", "tend"],
                "morphemeTip": "con(共同/全力) + tend(伸展/主张) ➔ 坚定主张、认为（开头结尾替换 I think 的高分学术词）",
                "phonetic": "/kənˈtend/",
                "pos": "v.",
                "zh": "主张，坚定认为（常搭 I contend that...）",
            },
            {
                "word": "indispensable",
                "syllables": ["in", "dis", "pen", "sa", "ble"],
                "morphemeTip": "in(不) + dispens(免除/省掉) + able(能…的) ➔ 绝对省不掉的、不可或缺的（替换 very important）",
                "phonetic": "/ˌɪndɪˈspensəbl/",
                "pos": "adj.",
                "zh": "不可或缺的，绝对必要的",
            },
            {
                "word": "autonomous",
                "syllables": ["au", "ton", "o", "mous"],
                "morphemeTip": "auto(自己) + nom(法则/管理) + ous(形容词) ➔ 自主学习的、自动驾驶/运作的",
                "phonetic": "/ɔːˈtɒnəməs/",
                "pos": "adj.",
                "zh": "自主的，独立运作的（常搭 autonomous learning / vehicles）",
            },
            {
                "word": "safeguard",
                "syllables": ["safe", "guard"],
                "morphemeTip": "safe(安全) + guard(守卫) ➔ 保护、捍卫（公共利益、文化遗产、个人隐私母题高频动词）",
                "phonetic": "/ˈseɪfɡɑːd/",
                "pos": "v.",
                "zh": "保护，捍卫，维护",
            },
            {
                "word": "consensus",
                "syllables": ["con", "sen", "sus"],
                "morphemeTip": "con(共同) + sens(感觉/看法，同 sense) + us ➔ 社会普遍共识（常搭 a growing consensus that...）",
                "phonetic": "/kənˈsensəs/",
                "pos": "n.",
                "zh": "共识，一致意见",
            },
        ],
        "microReading": {
            "title": "AI 辅助学习与大学真人研讨课（AI Tools vs Human Seminars）",
            "segments": [
                {"text": "Admittedly,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "admittedly"},
                {"text": "generative software", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "empowers", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "autonomous", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "autonomous"},
                {"text": "learners", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by delivering instant feedback on basic grammar drills.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "nevertheless"},
                {"text": "there is broad", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "consensus", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "consensus"},
                {"text": "among educators that algorithms cannot replicate ethical reasoning.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contend"},
                {"text": "that human seminars remain", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "indispensable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "indispensable"},
                {"text": "in higher education", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "because live scholarly debate helps", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "safeguard", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "safeguard"},
                {"text": "students' independent judgment against uncritical reliance on automated answers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "诚然，生成式软件能够通过对基础语法练习提供即时反馈，为自主学习者赋能。"
                "然而，教育界普遍达成共识：算法无法复制伦理思辨。"
                "因此我主张，真人研讨课在高等教育中依然不可或缺，因为现场学术辩论有助于保护学生的独立判断力，避免对自动化答案产生盲目依赖。"
            ),
            "comprehensionCheck": {
                "question": "观察上面三句话的连接骨架：『Admittedly (退一步) ➔ Nevertheless (进两步) ➔ Therefore, I contend (亮结论)』，它的最大优势是？",
                "options": [
                    "完全回避了自己的立场，两边讨好谁也不得罪",
                    "先锁定 AI 在“基础练习”上的局部价值，再用强转折突显真人研讨课在“保护独立判断力”上的不可替代性，论证极富层次",
                    "背诵了大量与题目无关的万能感叹句",
                ],
                "correctIndex": 1,
                "explanation": "先给让步面套上『on basic grammar drills』的窄笼子，再用 Nevertheless 引出更高维度的『ethical reasoning & independent judgment』，这就是 7.5 分辩证逻辑的精髓。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "大作文『Admittedly 让步 ➔ Nevertheless 主力转折』骨架搭桥",
                "zhChain": ["诚然电子书凭借便携低价极大方便了通勤阅读", "然而纸质图书馆提供的沉浸式公共学习空间无可替代", "因此实体馆藏在社区文化建设中依然不可或缺"],
                "sentenceTemplate": "[0], digital e-books offer unmatched portability, yet public libraries remain [1] as inclusive spaces for focused community learning.",
                "wordBank": ["Admittedly", "indispensable", "Conversely", "superficial"],
                "expectedSlots": ["Admittedly", "indispensable"],
                "fullModelSentence": "Admittedly, digital e-books offer unmatched portability, yet public libraries remain indispensable as inclusive spaces for focused community learning.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大作文结论段『重申主张 + 捍卫核心价值』收束公式",
                "zhChain": ["在结论段用 In conclusion 干净收尾", "用 I contend that 坚定重申作者核心主张", "强调政策监管对保护公众利益的关键作用"],
                "sentenceTemplate": "In conclusion, while commercial innovation drives economic growth, I [0] that clear legal boundaries are vital to [1] consumer privacy.",
                "wordBank": ["contend", "safeguard", "demolish", "fluctuate"],
                "expectedSlots": ["contend", "safeguard"],
                "fullModelSentence": "In conclusion, while commercial innovation drives economic growth, I contend that clear legal boundaries are vital to safeguard consumer privacy.",
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 让步段 Admittedly", "四段式双边讨论 结构范文", "雅思写作 反模板 衔接词"],
    },
    {
        "lessonId": "L4.7",
        "stageId": "stage_4",
        "order": 29,
        "skillTag": "speaking",
        "title": "口语破冰课：戒掉书面背诵腔，用 10 词自然短句拿稳 6.5",
        "subtitle": "为什么背华丽定语从句反而被压到 5.0？掌握「口语缓冲垫 + 精准过去时动作 + 真实感受」三步短句接力",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.7_s1",
                "badge": "评分真相 1/3",
                "headline": "真人口语不是朗诵大作文！背复杂书面长句会直接触发背稿降档",
                "explanation": (
                    "零基础最怕口语“自己造句太简单拿不到分”，于是去背网上的 35 词书面长难句——结果说到一半忘词卡死，眼神飘忽，被考官一眼识破背稿压到 5.0！\n"
                    "真相是：**母语者聊天也是用 `8~14 词` 的鲜活短句接力**！用 `Honestly,` / `Instead of panicking,` 把三个小短句自然串起来，流利度直接起飞。"
                ),
                "visualExample": {
                    "sentence": "Honestly, my old laptop froze right before my final presentation, and I nearly panicked.",
                    "highlights": [
                        {"text": "Honestly,", "role": "signal", "label": "自然口语起手缓冲垫"},
                        {"text": "my old laptop", "role": "subject", "label": "简单主语"},
                        {"text": "froze", "role": "verb", "label": "地道过去时动词(死机卡住)"},
                        {"text": "right before my final presentation,", "role": "modifier", "label": "紧迫时间画面感"},
                        {"text": "and I nearly panicked", "role": "modifier", "label": "真实情绪短分句"},
                    ],
                    "zhTranslation": "说实话，我的旧笔记本偏偏在期末汇报前死机卡住了，我当时差点慌了神。",
                },
                "quickCheck": {
                    "question": "考官问 'Do you like cooking?'，以下哪句回答最像自然流利的 6.5~7.0 分真人口语？",
                    "options": [
                        "With the rapid development of culinary art, cooking plays an indispensable role in my nutrition.",
                        "Honestly, I'm no master chef, but I really enjoy whipping up quick pasta dishes on weekends.",
                        "Yes. I like cooking. Cooking is good.",
                    ],
                    "correctIndex": 1,
                    "why": "A 满嘴书面大作文八股腔，极其生硬假大空；C 过于机械单调；B 用 Honestly 起手 + 自然短语 whipping up quick pasta dishes，松弛地道。",
                },
            },
            {
                "slideId": "L4.7_s2",
                "badge": "口语缓冲垫 2/3",
                "headline": "四大母语级「自然路标短语」，帮你边说边想、彻底告别“呃…嗯…”",
                "explanation": (
                    "卡壳时别发呆说 `uh... um...`，把这 4 个零背诵痕迹的口语连接词练成条件反射：\n"
                    "1. 开口讲真话：**`Honestly,` / `To be fair,`**\n"
                    "2. 引出最难忘细节：**`What struck me most was...`**（最触动我的是…）\n"
                    "3. 转折讲应对动作：**`Instead of panicking, I...`**\n"
                    "4. 结尾复盘谈收获：**`Looking back, it was surprisingly rewarding.`**"
                ),
                "visualExample": {
                    "sentence": "Looking back, fixing that glitch myself felt surprisingly rewarding and saved me a small fortune.",
                    "highlights": [
                        {"text": "Looking back,", "role": "signal", "label": "复盘总结口语标志"},
                        {"text": "fixing that glitch myself", "role": "subject", "label": "动名词短主语"},
                        {"text": "felt", "role": "verb", "label": "感官系动词(过去时)"},
                        {"text": "surprisingly rewarding", "role": "object", "label": "地道情感词伙"},
                        {"text": "saved me a small fortune", "role": "modifier", "label": "鲜活口语表达(省了一大笔钱)"},
                    ],
                    "zhTranslation": "回想起来，自己动手修好那个小故障让人格外有成就感，还帮我省了一大笔钱。",
                },
                "quickCheck": {
                    "question": "Part 2 讲到故事结尾想总结“回想起来那次经历虽然尴尬但很值得”，最自然的开头词是？",
                    "options": [
                        "In conclusion, it is widely acknowledged that...",
                        "Looking back, although it felt awkward at first, it was totally worth it.",
                        "According to the line graph, my happiness increased dramatically.",
                    ],
                    "correctIndex": 1,
                    "why": "Looking back,... 是口语回忆复盘的黄金起手式；In conclusion 属于书面议论文结尾，口语里说会显得像在念稿。",
                },
            },
            {
                "slideId": "L4.7_s3",
                "badge": "过去时肌肉 3/3",
                "headline": "Part 2 讲个人故事第一保分点：把过去式动词练成嘴巴肌肉记忆！",
                "explanation": (
                    "中国考生口语掉到 5.5 的头号语法杀手不是没用虚拟语气，而是**讲去年的故事全程用一般现在时（`Last year I go there and I feel happy`）**！\n"
                    "准备故事时，专门盯着 5 个核心过去式声音练熟：`crashed / looked up / figured out / felt relieved / turned out`。哪怕说错了，立刻自然微修一句也没关系！"
                ),
                "visualExample": {
                    "sentence": "After following an online tutorial step by step, I finally rebooted the drive and felt hugely relieved.",
                    "highlights": [
                        {"text": "After following an online tutorial step by step,", "role": "modifier", "label": "精简前置时间挂件"},
                        {"text": "I", "role": "subject", "label": "第一人称主语"},
                        {"text": "finally rebooted", "role": "verb", "label": "过去时动作1"},
                        {"text": "the drive", "role": "object", "label": "动作对象"},
                        {"text": "felt hugely relieved", "role": "modifier", "label": "过去时情绪结果2"},
                    ],
                    "zhTranslation": "照着网上的教程一步步操作后，我终于重启了硬盘，整个人如释重负。",
                },
                "quickCheck": {
                    "question": "题目卡片要求 'Describe a time you helped a friend'，整段故事的核心时态必须锁定什么？",
                    "options": [
                        "一般过去时（helped / was / figured out / felt），仅在最后一句谈对今天的影响时切回现在时",
                        "全程一般现在时（help / is / feel）",
                        "全程将来时（will help / going to feel）",
                    ],
                    "correctIndex": 0,
                    "why": "Describe a time... 讲述已发生的具体经历，主体叙事必须稳稳踩在过去时态上，结尾谈当下启发再自然切回现在时。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "spontaneous",
                "syllables": ["spon", "ta", "ne", "ous"],
                "morphemeTip": "spont(自发意愿) + aneous(形容词) ➔ 随性的、说走就走的、不死背稿即兴自然的",
                "phonetic": "/spɒnˈteɪniəs/",
                "pos": "adj.",
                "zh": "随性的，即兴自发的（口语旅行与性格题神词）",
            },
            {
                "word": "panic",
                "syllables": ["pan", "ic"],
                "morphemeTip": "源自希腊森林之神 Pan（夜间怪声令人惊慌）➔ 惊慌失措（注意过去式加 k：panicked / panicking！）",
                "phonetic": "/ˈpænɪk/",
                "pos": "v.",
                "zh": "惊慌，慌神（常搭 instead of panicking）",
            },
            {
                "word": "tutorial",
                "syllables": ["tu", "to", "ri", "al"],
                "morphemeTip": "tutor(导师/辅导) + ial(名词) ➔ 分步教学视频、实用教程（学技能/修东西万能素材词）",
                "phonetic": "/tjuːˈtɔːriəl/",
                "pos": "n.",
                "zh": "教程，辅导课（常搭 a step-by-step video tutorial）",
            },
            {
                "word": "relieved",
                "syllables": ["re", "lieved"],
                "morphemeTip": "re(再次) + liev(变轻，同 alleviate) + ed ➔ 心头大石落地、松了一口气的（讲完危机必用情绪词）",
                "phonetic": "/rɪˈliːvd/",
                "pos": "adj.",
                "zh": "如释重负的，松了一口气的",
            },
            {
                "word": "awkward",
                "syllables": ["awk", "ward"],
                "morphemeTip": "awk(别扭反向) + ward(方向) ➔ 场面尴尬的、笨拙不顺手的（初学技能/社交故事高频真情实感词）",
                "phonetic": "/ˈɔːkwəd/",
                "pos": "adj.",
                "zh": "尴尬的，笨拙棘手的",
            },
            {
                "word": "genuine",
                "syllables": ["gen", "u", "ine"],
                "morphemeTip": "gen(天生/根源) + uine(形容词) ➔ 真诚不装的、发自内心的（替换 real/true）",
                "phonetic": "/ˈdʒenjuɪn/",
                "pos": "adj.",
                "zh": "真诚的，发自内心的（常搭 genuine sense of achievement）",
            },
            {
                "word": "rewarding",
                "syllables": ["re", "ward", "ing"],
                "morphemeTip": "reward(回报/奖赏) + ing(形容词) ➔ 虽花力气但极有收获与成就感的（口语万能积极评价词）",
                "phonetic": "/rɪˈwɔːdɪŋ/",
                "pos": "adj.",
                "zh": "有成就感的，值得的",
            },
        ],
        "microReading": {
            "title": "答辩前夜自修死机笔记本（Fixing a Crashed Laptop Overnight）",
            "segments": [
                {"text": "Honestly,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "my old laptop", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crashed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the night before my graduation defence,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which put me in an", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "awkward", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "awkward"},
                {"text": "spot.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Instead of", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "panicking,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "panic"},
                {"text": "I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "searched", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a ten-minute repair", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tutorial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "tutorial"},
                {"text": "on my phone", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reconnected", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the loose hard-drive cable myself.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When the screen lit up again,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "felt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hugely", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "relieved.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "relieved"},
                {"text": "Looking back,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "solving that crisis", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gave", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "me a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "genuine", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "genuine"},
                {"text": "and", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rewarding", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "rewarding"},
                {"text": "confidence boost.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "说实话，我的旧笔记本偏偏在毕业答辩前一晚崩溃死机了，让我陷入了相当棘手的境地。"
                "我并没有慌神，而是用手机搜了一个十分钟的维修教程，自己动手重新插紧了松动的硬盘排线。"
                "当屏幕重新亮起的那一刻，我彻底松了一大口气。回想起来，亲自化解那场危机给了我一种无比真诚且充满成就感的自信提升。"
            ),
            "comprehensionCheck": {
                "question": "这段 70 词的口语高分回答为什么听起来毫不做作、极好背诵跟读？",
                "options": [
                    "每句控制在 15 词左右，用 Honestly / Instead of panicking / Looking back 推进，且过去式动词（crashed / searched / reconnected / felt / gave）稳准地道",
                    "大量堆砌了被动语态与生僻学术名词",
                    "全程只用一般现在时讲去年的事情",
                ],
                "correctIndex": 0,
                "explanation": "口语高分的本质是『自然语篇标记词 + 准确的过去时动作画面 + 真实情绪词汇（awkward / relieved / rewarding）』，短句清爽有画面感。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "别背复杂书面定语从句！用 3 句自然口语短句讲清『答辩前自己动手修好死机笔记本的经历』：",
                "shortSentences": [
                    {
                        "en": "Honestly, my old laptop crashed right before my final deadline.",
                        "zh": "说实话，我的旧笔记本偏偏在期末截止前死机了。",
                    },
                    {
                        "en": "Instead of panicking, I followed a quick repair tutorial on my phone.",
                        "zh": "我并没有慌神，而是用手机照着一个快修教程一步步操作。",
                    },
                    {
                        "en": "Looking back, fixing it myself felt hugely rewarding and saved me money.",
                        "zh": "回想起来，自己修好它特别有成就感，还帮我省了钱。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 1 高频日常题『你周末喜欢做严密计划还是随性安排？』——用 3 句松弛短句拿下 7 分语感：",
                "shortSentences": [
                    {
                        "en": "To be fair, my weekdays are already packed with strict schedules.",
                        "zh": "讲真，我工作日已经被严格的日程表塞满了。",
                    },
                    {
                        "en": "So on weekends, I much prefer keeping things spontaneous and relaxed.",
                        "zh": "所以到了周末，我更喜欢随性自在一点。",
                    },
                    {
                        "en": "Wandering into a quiet cafe without a plan feels genuinely refreshing.",
                        "zh": "毫无计划地溜达到一家安静咖啡馆，真的让人神清气爽。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 自然连接词 discourse markers", "Part 2 过去时短句叙事", "如何避免雅思口语背稿痕迹"],
    },
    {
        "lessonId": "L4.8",
        "stageId": "stage_4",
        "order": 30,
        "skillTag": "speaking",
        "title": "口语一卡串六题与 Part 3 社会视角升维",
        "subtitle": "1 个核心故事改头尾通吃 6 道话题卡；到了 Part 3 立刻跳出“我表哥我朋友”，切换到社会群体与代际对比",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L4.8_s1",
                "badge": "一卡串六题 1/3",
                "headline": "每季 50 道 Part 2 怎么背得完？打磨 6 个核心真故事即可通杀全题库！",
                "explanation": (
                    "口语题库看似庞大，其实高度重叠！以**『暴雨封路被迫改道（detour），意外邂逅临江古镇老茶馆』**这 1 个真实故事为例，中间 80 秒细节完全复用，**只改开头第一句与结尾最后一句扣题点**，瞬间串讲 6 题：\n"
                    "- 考**计划被打乱** ➔ 强调暴雨封路因祸得福（`serendipity`）；\n"
                    "- 考**远离喧嚣的安静地方 / 想再去的小镇** ➔ 强调清晨茶馆听江声避开了商业化景点（`commercialised`）；\n"
                    "- 考**省钱活动 / 难忘旅行 / 和朋友共度时光** ➔ 强调十块钱一壶竹叶青聊了一上午。"
                ),
                "visualExample": {
                    "sentence": "Taking that unexpected detour turned into pure serendipity because we escaped the commercialised tourist crowds.",
                    "highlights": [
                        {"text": "Taking that unexpected detour", "role": "subject", "label": "串题核心事件主语"},
                        {"text": "turned into", "role": "verb", "label": "结果系动词短语"},
                        {"text": "pure serendipity", "role": "object", "label": "7分亮点词(意外惊喜/机缘巧合)"},
                        {"text": "because we escaped the commercialised tourist crowds", "role": "modifier", "label": "扣回“好旅行/安静之地”题眼"},
                    ],
                    "zhTranslation": "那次意料之外的改道变成了一场纯粹的意外惊喜，因为我们避开了高度商业化的游客人潮。",
                },
                "quickCheck": {
                    "question": "用同一个『自己照教程修好死机笔记本』故事去串讲 'Describe something that saved you time or money' 时，结尾句应该怎么微调扣题？",
                    "options": [
                        "完全不提钱或时间，只背诵笔记本电脑的颜色",
                        "点明『售后店报价要等三天花八百块，自己半小时排障既救急又省下了一大笔生活费』，精准咬住题干眼",
                        "跟考官说这道题我没准备过，我想换一道题",
                    ],
                    "correctIndex": 1,
                    "why": "一卡串多题的精髓就是『中间真实动作不变，头尾两句话精准扣住当前题卡的限定词（saved time or money）』。",
                },
            },
            {
                "slideId": "L4.8_s2",
                "badge": "Part 3 禁令 2/3",
                "headline": "Part 3 第一红线：跳出“我、我妈、我室友”，把主语升维成社会群体！",
                "explanation": (
                    "Part 2 考官让你讲 *yourself*，但一进入 **Part 3 双向深入讨论**，考官问的是 *Why do people in general...?*\n"
                    "- ❌ **5.5 分原地踏步**：`Because I like it. My roommate Tom also likes buying souvenirs.`（只会拿身边个例当普遍规律）；\n"
                    "- ✅ **7.0 分社会视角升维**：把主语换成宏观群体——`young urban professionals`（年轻都市白领）、`older generations`（年长一辈）、`households with higher disposable income`（可支配收入较高的家庭）！"
                ),
                "visualExample": {
                    "sentence": "This phenomenon largely stems from rising disposable income and intense workplace pressure among young urban commuters.",
                    "highlights": [
                        {"text": "This phenomenon", "role": "subject", "label": "宏观社会现象主语"},
                        {"text": "largely stems from", "role": "verb", "label": "高分归因动词短语(源于)"},
                        {"text": "rising disposable income and intense workplace pressure", "role": "object", "label": "经济社会双层原因"},
                        {"text": "among young urban commuters", "role": "modifier", "label": "宏观社会群体定位"},
                    ],
                    "zhTranslation": "这一现象在很大程度上源于年轻城市通勤族不断增长的可支配收入以及巨大的职场压力。",
                },
                "quickCheck": {
                    "question": "Part 3 考官问 'Why are historic old towns becoming so popular recently?'，以下哪句切入了真正的 Part 3 社会视角？",
                    "options": [
                        "Because last month I went to an old town with my girlfriend and ate noodles.",
                        "I think this phenomenon reflects a growing desire among city dwellers to escape fast-paced digital routines.",
                        "Old towns have many old houses and stones.",
                    ],
                    "correctIndex": 1,
                    "why": "B 用 this phenomenon + city dwellers 从现代都市人逃离快节奏数字化生活的普遍社会心理解读原因，正中 Part 3 抽象思辨评分靶心。",
                },
            },
            {
                "slideId": "L4.8_s3",
                "badge": "人群对比法 3/3",
                "headline": "Part 3 万能 45 秒展开器：「分群对比法（年轻人 vs 长辈）」永远有话聊",
                "explanation": (
                    "遇到任何“人们怎么看 X”的 Part 3 问题，只要不说死“所有人都一样”，而是切出**代际差异（`generational divide`）**，瞬间就能流利讲满 40 秒：\n"
                    "① 总起：`Well, there's actually quite a clear generational divide here.`\n"
                    "② 年轻群体：`Younger people tend to gravitate towards...`\n"
                    "③ 长辈群体：`By contrast, older retirees are often more nostalgic for...`"
                ),
                "visualExample": {
                    "sentence": "There is a noticeable generational divide: younger travellers crave novelty, whereas older people feel nostalgic for heritage sites.",
                    "highlights": [
                        {"text": "There is", "role": "verb", "label": "存现句骨架"},
                        {"text": "a noticeable generational divide:", "role": "subject", "label": "点明代际差异总纲"},
                        {"text": "younger travellers crave novelty,", "role": "modifier", "label": "青年群体特征"},
                        {"text": "whereas", "role": "signal", "label": "分群对比路标"},
                        {"text": "older people feel nostalgic for heritage sites", "role": "modifier", "label": "长辈群体怀旧特征"},
                    ],
                    "zhTranslation": "这里存在明显的代际差异：年轻旅行者渴望新奇体验，而年长者往往对历史遗迹怀有怀旧情结。",
                },
                "quickCheck": {
                    "question": "Part 3 被问到 'Do people prefer reading paper books or e-books?'，怎么展开最饱满且显思辨深度？",
                    "options": [
                        "只说一句话：Everyone likes e-books now.",
                        "用代际与场景分层：通勤族和大学生偏爱电子书检索便携，而长辈与深度阅读者依然珍视纸质书的触感与专注感",
                        "背诵一段造纸术在古代中国的发明年份",
                    ],
                    "correctIndex": 1,
                    "why": "分群与分场景对比（commuters/students vs older readers）不仅能自然撑满 40 秒流利度，还能直接体现词汇广度与辩证思维。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "detour",
                "syllables": ["de", "tour"],
                "morphemeTip": "de(偏离) + tour(路线/旅程) ➔ 绕路、临时改道（串讲旅行/意外/惊喜故事核心词）",
                "phonetic": "/ˈdiːtʊə(r)/",
                "pos": "n.",
                "zh": "绕道，临时改道（常搭 take an unexpected detour）",
            },
            {
                "word": "serendipity",
                "syllables": ["ser", "en", "dip", "i", "ty"],
                "morphemeTip": "源自童话《锡兰三王子》总是意外发现宝藏 ➔ 机缘巧合、意外发现的美好惊喜（口语 7.5 分亮眼词）",
                "phonetic": "/ˌserənˈdɪpəti/",
                "pos": "n.",
                "zh": "机缘巧合，意外的美好发现",
            },
            {
                "word": "commercialise",
                "syllables": ["com", "mer", "cial", "ise"],
                "morphemeTip": "commerce(商业) + ial + ise(使…化动词) ➔ 使过度商业化（常作过去分词 commercialised 修饰景区/节日）",
                "phonetic": "/kəˈmɜːʃəlaɪz/",
                "pos": "v.",
                "zh": "使商业化（常搭 overly commercialised attractions）",
            },
            {
                "word": "nostalgic",
                "syllables": ["nos", "tal", "gic"],
                "morphemeTip": "nost(回家) + alg(痛/思念) + ic(形容词) ➔ 怀旧的、眷恋往昔时光的（老建筑/老物件/传统节日通吃词）",
                "phonetic": "/nɒˈstældʒɪk/",
                "pos": "adj.",
                "zh": "怀旧的，念旧的（常搭 feel nostalgic for...）",
            },
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "phen(显现) + omenon ➔ 社会普遍现象（Part 3 开口把具体问题拔高到社会层面的定海神针）",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "（社会或自然）现象",
            },
            {
                "word": "disposable",
                "syllables": ["dis", "pos", "a", "ble"],
                "morphemeTip": "dispose(自由支配/处理) + able ➔ ①可自由支配的（disposable income 可支配收入）；②一次性的",
                "phonetic": "/dɪˈspəʊzəbl/",
                "pos": "adj.",
                "zh": "可自由支配的；一次性的",
            },
            {
                "word": "generational",
                "syllables": ["gen", "er", "a", "tion", "al"],
                "morphemeTip": "generation(一代人) + al(形容词) ➔ 代际之间的（Part 3 人群对比万能起手：a generational divide/shift）",
                "phonetic": "/ˌdʒenəˈreɪʃənl/",
                "pos": "adj.",
                "zh": "代际的，一代人与另一代人之间的",
            },
        ],
        "microReading": {
            "title": "冷门小城漫游热潮与代际差异（Off-the-Beaten-Track Travel Shift）",
            "segments": [
                {"text": "Well,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phenomenon", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "largely", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reflects", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "public fatigue with", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commercialised", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "commercialise"},
                {"text": "landmarks selling identical souvenirs.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "With rising", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disposable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "disposable"},
                {"text": "income,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "many urbanites", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prefer", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unplanned", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detours", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "detour"},
                {"text": "that bring a sense of", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serendipity.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "serendipity"},
                {"text": "Interestingly,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "there is also a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generational", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "generational"},
                {"text": "difference:", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "younger tourists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "seek", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "quiet local cafes,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whereas", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "older travellers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "often feel", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nostalgic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "nostalgic"},
                {"text": "for traditional riverside towns.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "嗯，这一现象在很大程度上反映了公众对售卖千篇一律纪念品的过度商业化地标的审美疲劳。"
                "随着可支配收入的提高，许多都市人如今更偏爱能带来意外惊喜感的随性绕道探索。"
                "有趣的是，这里还存在代际差异：年轻游客偏爱寻觅安静的本地咖啡馆，而年长旅行者往往对传统临江古镇怀有怀旧情结。"
            ),
            "comprehensionCheck": {
                "question": "这段 Part 3 满分示范是如何在 40 秒内把观点讲得既有深度又不卡壳的？",
                "options": [
                    "先从社会与经济原因切入（审美疲劳 + 可支配收入提升），再用 generational difference 分对比青年与长辈的不同诉求",
                    "从头到尾都在讲自己去年去古镇买了一把雨伞的流水账",
                    "连说了五个 Firstly, Secondly, Thirdly, Fourthly, Fifthly",
                ],
                "correctIndex": 0,
                "explanation": "『宏观原因剖析 + 代际人群对比』是攻克一切 Part 3 社会文化题的黄金双引擎，全程零私人琐事，抽象词汇自然流淌。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "一卡串六题核心示范：用 3 句自然短句讲出『暴雨改道意外发现安静临江古镇（通吃旅行/意外/安静地方/省钱）』：",
                "shortSentences": [
                    {
                        "en": "Last autumn, heavy rain blocked the highway and forced us to take a detour.",
                        "zh": "去年秋天，暴雨封了高速，迫使我们临时改道下高速。",
                    },
                    {
                        "en": "By pure serendipity, we stumbled upon a quiet riverside town with zero commercialised shops.",
                        "zh": "纯属机缘巧合，我们撞见了一座毫无商业化店铺的安静临江古镇。",
                    },
                    {
                        "en": "Sipping cheap local tea by the misty river turned that disruption into my favourite trip.",
                        "zh": "在烟雨江边喝着便宜的本地热茶，把那场意外变成了我最钟爱的旅行。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 社会视角升维：跳出“我朋友”，用 3 句口语短句对比『年轻一代与长辈对传统老街的不同态度』：",
                "shortSentences": [
                    {
                        "en": "Well, I think this phenomenon shows a clear generational divide in urban life.",
                        "zh": "嗯，我觉得这一现象体现了城市生活中明显的代际差异。",
                    },
                    {
                        "en": "Older residents often feel nostalgic for historic streets that preserve childhood memories.",
                        "zh": "年长居民往往对保存着童年记忆的历史老街怀有深厚的怀旧感。",
                    },
                    {
                        "en": "Meanwhile, young professionals with higher disposable income visit them mainly to unwind.",
                        "zh": "与此同时，可支配收入较高的年轻上班族逛老街主要是为了放松解压。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 2 一卡串多题", "Part 3 社会视角 人群对比法", "雅思口语 避免讲个人例子 Part 3"],
    },
    # =========================================================================
    # STAGE 5: 四科全真限时冲刺与查漏补缺期 (L5.1 .. L5.6 | order 31 .. 36)
    # =========================================================================
    {
        "lessonId": "L5.1",
        "stageId": "stage_5",
        "order": 31,
        "skillTag": "listening",
        "title": "听力全真冲刺：15 章必拼词 1.2x 盲打压测与零犹豫过关",
        "subtitle": "平时练 1.2 倍速、首键反应 < 1.5 秒，上考场听原速就像慢动作！考前必过双写与单复数生死线",
        "estimatedMinutes": 15,
        "arenaJumpModule": "listening",
        "slides": [
            {
                "slideId": "L5.1_s1",
                "badge": "降维压测 1/3",
                "headline": "为什么在家听 1.0x 能懂，一上考场就漏听？用 1.2x 盲打练出零延迟反射",
                "explanation": (
                    "考场高压会吃掉你约 30% 的工作记忆：如果你听到 `accommodation` 还要停下来想 3 秒“到底几个 c 几个 m”，音频后面两道题已经播完了！\n"
                    "冲刺期进入**副轨听力盲打舱开启 `1.2x` 倍速压测**：要求听到单词首音节 `1.5 秒内` 手指自动敲击键盘，让拼写下沉为不占脑容量的肌肉本能。"
                ),
                "visualExample": {
                    "sentence": "Please note that campus accommodation requires advance confirmation, whereas shuttle maintenance occurs every Tuesday.",
                    "highlights": [
                        {"text": "Please note that", "role": "signal", "label": "Part 2 答案预警信号"},
                        {"text": "campus accommodation", "role": "subject", "label": "高频双写必拼词(双c双m)"},
                        {"text": "requires", "role": "verb", "label": "单数谓语(印证不可数)"},
                        {"text": "advance confirmation,", "role": "object", "label": "核心动作宾语"},
                        {"text": "whereas shuttle maintenance occurs every Tuesday", "role": "modifier", "label": "易拼错词对比(main-te-nance)"},
                    ],
                    "zhTranslation": "请注意，校内住宿需要提前确认，而班车维护则在每周二进行。",
                },
                "quickCheck": {
                    "question": "以下哪一组是剑桥听力拼写错误率最高、冲刺期必须 100% 盲打全对的正确拼写？",
                    "options": [
                        "acommodation / maintainance / enviroment",
                        "accommodation / maintenance / environment",
                        "accomodation / maintenence / enviornment",
                    ],
                    "correctIndex": 1,
                    "why": "accommodation 必须是双 c 双 m；maintenance 中间音节是 ten（不是动词 maintain 的 tain！）；environment 中间绝不能漏掉 n。",
                },
            },
            {
                "slideId": "L5.1_s2",
                "badge": "读题30秒 2/3",
                "headline": "播音前黄金 30 秒三步锁定：字数红线 ➔ 空前语法槽 ➔ 发音预演",
                "explanation": (
                    "音频给你的看题间隙千万别走神，用鼠标在题干上飞速完成三步预判：\n"
                    "1. 看清 **`ONE WORD AND/OR A NUMBER`**（超字数直接零分）；\n"
                    "2. 圈出空前限定词：看到 `a / an / each` 锁死**单数可数名词**；看到 `various / free of` 预判复数或不可数；\n"
                    "3. 在脑子里**默念一遍题干关键词的英文读音**（只看中文意思不默念英文发音，耳朵根本抓不住同义替换！）。"
                ),
                "visualExample": {
                    "sentence": "Completing an introductory statistics module is a mandatory prerequisite before accessing confidential survey archives.",
                    "highlights": [
                        {"text": "Completing an introductory statistics module", "role": "subject", "label": "题干同义替换主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "a mandatory prerequisite", "role": "object", "label": "冠词 a 锁定单数可数答案词"},
                        {"text": "before accessing confidential survey archives", "role": "modifier", "label": "Part 3 学术场景限定"},
                    ],
                    "zhTranslation": "在查阅机密调查档案之前，修完一门统计学入门课程是强制性的先决条件。",
                },
                "quickCheck": {
                    "question": "填空题干为 'Applicants must submit a signed ____ for travel expenses.'，未听音频前你能100%确定什么？",
                    "options": [
                        "空格里必须填一个辅音或元音匹配 a 的【单数可数名词】（如 receipt / claim / form），绝不能带复数 -s",
                        "空格里必须填一个过去式动词",
                        "空格里必须填一个副词（-ly 结尾）",
                    ],
                    "correctIndex": 0,
                    "why": "空前有不定冠词 a + 形容词 signed，语法槽位铁定是辅音音素开头的单数可数名词，考场检查时若多写了 -s 可瞬间救回 1 分！",
                },
            },
            {
                "slideId": "L5.1_s3",
                "badge": "考场急救 3/3",
                "headline": "机考最后 2 分钟生死检查清单 & 漏题瞬时断尾铁律",
                "explanation": (
                    "注意：**机考听力结束后只有 2 分钟检查时间**（不像纸笔考有 10 分钟）！必须边听边直接把词敲进输入框：\n"
                    "- **断尾求生律**：一旦发现音频已经念到下一题的锚点词，上一题哪怕没拼完也立刻放弃跟上新题（丢 1 题保 5 题）！\n"
                    "- **最后 120 秒只查三件事**：① 专有名词星期月份首字母大写（或全大写）；② 空前无冠词的可数名词是否漏了 `-s`；③ 双写字母是否手滑多敲或漏敲。"
                ),
                "visualExample": {
                    "sentence": "Actually, the keynote venue shifted from the main library to the central auditorium near the east entrance.",
                    "highlights": [
                        {"text": "Actually,", "role": "signal", "label": "自我修正排雷信号(前面library作废!)"},
                        {"text": "the keynote venue", "role": "subject", "label": "题干定位主语(主旨演讲场地)"},
                        {"text": "shifted", "role": "verb", "label": "变更动词"},
                        {"text": "from the main library", "role": "modifier", "label": "被推翻的前置干扰项"},
                        {"text": "to the central auditorium", "role": "modifier", "label": "最终有效答案词"},
                    ],
                    "zhTranslation": "实际上，主旨演讲的场地已经从主图书馆改到了东门附近的中央礼堂。",
                },
                "quickCheck": {
                    "question": "机考听力填空时，关于大小写最省心且官方 100% 判对的做法是什么？",
                    "options": [
                        "拿不准星期、街道、机构专名要不要首字母大写时，填空答案统一用标准首字母大写或全大写（ALL CAPS），拼写零误差即满分",
                        "所有星期和月份全部小写（如 wednesday / february）",
                        "在答案框里同时写两个候选词用斜杠隔开（如 library / auditorium）",
                    ],
                    "correctIndex": 0,
                    "why": "IELTS 官方阅卷规则明确允许听力与阅读填空全部使用大写字母（ALL CAPS），可彻底规避专有名词漏大写扣分；而写斜杠双词（C）必判零分。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "accommodation",
                "syllables": ["ac", "com", "mo", "da", "tion"],
                "morphemeTip": "ac + com + mod(空间) + ation ➔ 住宿（雅思听力头号必拼死穴：记住【双 c 双 m】，且为不可数名词永不加 s！）",
                "phonetic": "/əˌkɒməˈdeɪʃn/",
                "pos": "n.",
                "zh": "住宿，膳宿（不可数名词，双c双m）",
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "main(手) + ten(握持，注意不是 tain！) + ance ➔ 设施维护、保养（Part 1/2 租房场馆超高频必拼词）",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养；生活费",
            },
            {
                "word": "itinerary",
                "syllables": ["i", "tin", "er", "a", "ry"],
                "morphemeTip": "itiner(行进路线) + ary(名词) ➔ 旅行日程表、详细行程单（旅游与会议考察场景核心词）",
                "phonetic": "/aɪˈtɪnərəri/",
                "pos": "n.",
                "zh": "旅行日程，行程安排",
            },
            {
                "word": "confidential",
                "syllables": ["con", "fi", "den", "tial"],
                "morphemeTip": "con + fid(信任) + ent + ial ➔ 高度信任不外泄的 ➔ 机密的、保密的（职场与学术档案高频词）",
                "phonetic": "/ˌkɒnfɪˈdenʃl/",
                "pos": "adj.",
                "zh": "机密的，保密的",
            },
            {
                "word": "prerequisite",
                "syllables": ["pre", "req", "ui", "site"],
                "morphemeTip": "pre(预先) + requis(要求，同 require) + ite ➔ 选课或入职前必须先满足的先决条件、前置课程",
                "phonetic": "/ˌpriːˈrekwɪzɪt/",
                "pos": "n.",
                "zh": "先决条件，前置必修课",
            },
            {
                "word": "reimbursement",
                "syllables": ["re", "im", "burse", "ment"],
                "morphemeTip": "re(返还) + im(进) + burse(钱包，同 purse) + ment ➔ 把垫付的钱退回钱包 ➔ 报销、补偿金",
                "phonetic": "/ˌriːɪmˈbɜːsmənt/",
                "pos": "n.",
                "zh": "报销，费用偿还",
            },
            {
                "word": "auditorium",
                "syllables": ["au", "di", "to", "ri", "um"],
                "morphemeTip": "audi(听，同 audio) + torium(大型场所后缀) ➔ 供几百人听讲座的大礼堂、报告厅（校园地图必拼词）",
                "phonetic": "/ˌɔːdɪˈtɔːriəm/",
                "pos": "n.",
                "zh": "大礼堂，学术报告厅",
            },
        ],
        "microReading": {
            "title": "学术会议场地变更与差旅报销简报（Conference Briefing Audio Script）",
            "segments": [
                {"text": "Before downloading your updated conference", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "itinerary,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "itinerary"},
                {"text": "delegates", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should note", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "two urgent changes.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Due to air-conditioning", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintenance", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "in Hall B,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Friday's opening lecture", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has relocated", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to the central", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "auditorium.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "auditorium"},
                {"text": "Regarding overnight", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "accommodation,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "accommodation"},
                {"text": "retaining your original hotel invoice", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remains", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a strict", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prerequisite", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "prerequisite"},
                {"text": "for travel", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reimbursement.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reimbursement"},
                {"text": "Finally,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all participant medical records", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are kept", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strictly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "confidential.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "confidential"},
            ],
            "fullZhTranslation": (
                "在下载更新后的会议日程表之前，各位代表请注意两项紧急变更。"
                "由于 B 厅正在进行空调维护，周五的开幕讲座已改至中央大礼堂举行。"
                "关于过夜住宿，保留酒店原始发票依然是申请差旅报销的严格先决条件。"
                "最后，所有参会者的医疗记录均予以严格保密。"
            ),
            "comprehensionCheck": {
                "question": "若题干问 'Friday's opening lecture will take place in the ____.'（ONE WORD ONLY），正确答案及干扰项排雷逻辑是？",
                "options": [
                    "填 Hall B，因为先听到 Hall B",
                    "填 auditorium：前文 Hall B 因空调维护（maintenance）已被弃用，relocated to 后面的 auditorium 才是最终有效场地，且中心名词只需填单字 auditorium",
                    "填 accommodation",
                ],
                "correctIndex": 1,
                "explanation": "Due to maintenance in Hall B 交代了原场地作废原因，relocated to 锁定最终有效答案 auditorium；且受 ONE WORD ONLY 限制，去掉修饰词 central 只填核心名词 auditorium。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "语法与拼写双预警：空前为形容词 campus 且无冠词 a，答案是不可数名词（零复数 -s！注意双 c 双 m 拼写）：",
                "contextBefore": "All exchange students must confirm their campus",
                "contextAfter": "at least three weeks before orientation.",
                "answers": ["accommodation", "ACCOMMODATION", "Accommodation"],
                "speakText": "Initially we used off-site hotels, but actually all exchange students must confirm their campus accommodation at least three weeks before orientation.",
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "冠词槽位锁定：空前出现不定冠词 a + 形容词 mandatory，答案必为单数可数名词（意为“先决条件/前置要求”）：",
                "contextBefore": "Passing the laboratory safety quiz is a mandatory",
                "contextAfter": "for all first-year chemistry undergraduates.",
                "answers": ["prerequisite", "PREREQUISITE", "Prerequisite"],
                "speakText": "Before you touch any equipment, please remember that passing the laboratory safety quiz is a mandatory prerequisite for all first-year chemistry undergraduates.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 1.2倍速 必拼词", "雅思机考听力 最后2分钟检查清单", "雅思听力 双写易错词汇总"],
    },
    {
        "lessonId": "L5.2",
        "stageId": "stage_5",
        "order": 32,
        "skillTag": "reading",
        "title": "阅读全真冲刺：60 分钟三篇配速铁律与双栏无提示连刷",
        "subtitle": "严格执行「17 + 20 + 23 分钟」梯度控时！拒绝死磕单题超过 90 秒，用平行阅读法稳拿 7.0+",
        "estimatedMinutes": 15,
        "arenaJumpModule": "reading",
        "slides": [
            {
                "slideId": "L5.2_s1",
                "badge": "生死配速 1/3",
                "headline": "机考阅读 60 分钟零额外誊写时间！必须死守「17 + 20 + 23」分段止损线",
                "explanation": (
                    "剑桥三篇阅读难度呈阶梯递增，平均每篇分 20 分钟必导致第 3 篇写不完！全真冲刺按倒计时硬卡三个节点：\n"
                    "- **Passage 1（计时器剩 `43:00` 前收工 · 17 分钟）**：细节填空与基础判断为主，目标错 `≤ 1` 题，为全卷攒下保底高分与 3 分钟余量；\n"
                    "- **Passage 2（剩 `23:00` 前收工 · 20 分钟）**：常见段落匹配 + 多选/人名观点配对；\n"
                    "- **Passage 3（最后 `23` 分钟全力攻坚）**：长难句与抽象 `YES/NO/NOT GIVEN` 思辨题。"
                ),
                "visualExample": {
                    "sentence": "Arranged in chronological order, Passage 1 gap-fills reward rapid anchor scanning rather than full-text translation.",
                    "highlights": [
                        {"text": "Arranged in chronological order,", "role": "modifier", "label": "按时间顺序排列特征"},
                        {"text": "Passage 1 gap-fills", "role": "subject", "label": "第一篇细节填空题主语"},
                        {"text": "reward", "role": "verb", "label": "核心动词"},
                        {"text": "rapid anchor scanning", "role": "object", "label": "快速锚点扫读策略"},
                        {"text": "rather than full-text translation", "role": "modifier", "label": "摒弃逐字精翻恶习"},
                    ],
                    "zhTranslation": "第一篇填空题多按时间顺序排列，奖励快速锚点扫读，而非全文逐字翻译。",
                },
                "quickCheck": {
                    "question": "考场上做 Passage 2 某道段落匹配题已经卡了快 2 分钟还没头绪，此时最理智的考场操作是？",
                    "options": [
                        "绝不认输，把整篇 Passage 2 从头到尾再慢读三遍，哪怕花掉 12 分钟",
                        "果断凭已读主旨先盲选一个最接近的选项并点亮机考顶栏『Review（待复查）』标记，立刻推进后续顺手题，保住 Passage 3 充足时间",
                        "直接交卷退出考试",
                    ],
                    "correctIndex": 1,
                    "why": "雅思阅读 40 题每题分值完全相等（都是 1 分）！死磕 1 道难题葬送后面 6 道简单填空是考场头号败因，先选+打标止损才是高分铁律。",
                },
            },
            {
                "slideId": "L5.2_s2",
                "badge": "平行阅读法 2/3",
                "headline": "拒绝同一篇文章返工读三遍！「双题型首题并装」一遍清盘",
                "explanation": (
                    "当一篇文章同时配了【段落信息匹配（乱序）】+【人名观点配对】+【判断题（顺序）】时：\n"
                    "1. 先花 **45 秒** 圈出所有题型的锚点（把所有人名大写全圈好，记下第 1 道判断题锚点，扫一眼段落匹配关键词）；\n"
                    "2. **按原文自然段从 A 段往后逐段推进**：每读完一段，立刻低头同时核对“这段有哪个人名说话？能消掉哪道判断和哪道段落匹配？”——**读一遍原文，三组题同步清盘！**"
                ),
                "visualExample": {
                    "sentence": "While early historians expressed skepticism, recent empirical ice-core data corroborate the rapid warming hypothesis.",
                    "highlights": [
                        {"text": "While early historians expressed skepticism,", "role": "modifier", "label": "旧观点让步(常设干扰项)"},
                        {"text": "recent empirical ice-core data", "role": "subject", "label": "核心实证主语"},
                        {"text": "corroborate", "role": "verb", "label": "高分同义替换词(证实/印证)"},
                        {"text": "the rapid warming hypothesis", "role": "object", "label": "被证实的核心假说"},
                    ],
                    "zhTranslation": "尽管早期历史学家曾表示怀疑，但近期冰芯实证数据证实了快速变暖假说。",
                },
                "quickCheck": {
                    "question": "人名观点配对题中，原文某专家先说 'While initial trials seemed ambiguous, subsequent measurements confirmed...'，他的最终立场在哪边？",
                    "options": [
                        "在逗号前的 initial trials seemed ambiguous（模棱两可）",
                        "在 While 让步从句逗号之后的主句：subsequent measurements confirmed...（后续测量证实了该结论）",
                        "专家没有任何观点",
                    ],
                    "correctIndex": 1,
                    "why": "第二阶学过的『While/Although A, B 重心永远在主句 B』在阅读 Passage 2/3 人名观点题中百试百灵，前半句是专门钓急性子考生的陷阱。",
                },
            },
            {
                "slideId": "L5.2_s3",
                "badge": "NG止损诀 3/3",
                "headline": "90 秒防脑补终极口诀：定位句读两遍找不到比较/因果词 = 秒选 NOT GIVEN！",
                "explanation": (
                    "为什么学霸越想越错？因为总想帮作者“合理推理”！记住剑桥阅读极性终极判据：\n"
                    "- 原文说 *A 与 B 都出现了空前增长（`unprecedented`）*，题干说 *A 增长得比 B 更快* ➔ **找不到比较关系 = 秒选 `NOT GIVEN`**（千万别花 4 分钟去全文翻根本不存在的数字）！\n"
                    "- 只有原文明确出现正面反义冲突（`contradict` / `far slower than`）时才选 `FALSE / NO`。"
                ),
                "visualExample": {
                    "sentence": "This ambiguous inscription neither confirms nor contradicts the royal succession timeline proposed by archaeologists.",
                    "highlights": [
                        {"text": "This ambiguous inscription", "role": "subject", "label": "证据主语(含糊不清的铭文)"},
                        {"text": "neither confirms nor contradicts", "role": "verb", "label": "既不证实也不反驳"},
                        {"text": "the royal succession timeline", "role": "object", "label": "核心讨论对象"},
                        {"text": "proposed by archaeologists", "role": "modifier", "label": "过去分词后置限定"},
                    ],
                    "zhTranslation": "这段含义模糊的铭文既未证实也未反驳考古学家提出的王室继位时间线。",
                },
                "quickCheck": {
                    "question": "原文：'Both solar and offshore wind installations achieved unprecedented growth in 2024.' 题干：'Solar installations grew faster than offshore wind in 2024.' 选什么？",
                    "options": [
                        "TRUE（因为太阳能很常见肯定更快）",
                        "FALSE（因为两者都空前增长说明速度完全相等）",
                        "NOT GIVEN（原文只说两者都实现了空前增长，根本未对两者的增速快慢做比较）",
                    ],
                    "correctIndex": 2,
                    "why": "两者“都空前增长”不等于“一样快”（排除 FALSE），也推不出“谁比谁快”（排除 TRUE），属于最经典的强加比较级 NOT GIVEN。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "chronological",
                "syllables": ["chron", "o", "log", "i", "cal"],
                "morphemeTip": "chron(时间，同 chronic 慢性的) + o + log + ical ➔ 按时间先后顺序排列的（Passage 1 传记历史文高频词）",
                "phonetic": "/ˌkrɒnəˈlɒdʒɪkl/",
                "pos": "adj.",
                "zh": "按时间先后顺序的",
            },
            {
                "word": "corroborate",
                "syllables": ["cor", "rob", "o", "rate"],
                "morphemeTip": "cor(加强) + robor(力量，同 robust 强健) + ate ➔ 用新证据使原有说法更站得住脚 ➔ 证实，印证（替换 confirm/support）",
                "phonetic": "/kəˈrɒbəreɪt/",
                "pos": "v.",
                "zh": "（用新证据）证实，印证",
            },
            {
                "word": "contradict",
                "syllables": ["con", "tra", "dict"],
                "morphemeTip": "contra(反/对抗) + dict(说，同 dictionary) ➔ 对着干、唱反调 ➔ 与…相矛盾，反驳（FALSE 题核心同义词）",
                "phonetic": "/ˌkɒntrəˈdɪkt/",
                "pos": "v.",
                "zh": "与…相矛盾，反驳",
            },
            {
                "word": "ambiguous",
                "syllables": ["am", "big", "u", "ous"],
                "morphemeTip": "ambi(两边都，同 amphibian 两栖) + ig(驱使) + uous ➔ 往两边都能解释的 ➔ 模棱两可的，含糊不清的",
                "phonetic": "/æmˈbɪɡjuəs/",
                "pos": "adj.",
                "zh": "模棱两可的，含糊不清的",
            },
            {
                "word": "empirical",
                "syllables": ["em", "pir", "i", "cal"],
                "morphemeTip": "empir(实验/经验观察) + ical ➔ 基于实验或实地观测实证的（对应 theoretical 纯理论猜想）",
                "phonetic": "/ɪmˈpɪrɪkl/",
                "pos": "adj.",
                "zh": "实证的，以实验观察为依据的（常搭 empirical evidence）",
            },
            {
                "word": "skepticism",
                "syllables": ["skep", "ti", "cism"],
                "morphemeTip": "skept(审视怀疑) + ic + ism(名词) ➔ 怀疑态度（Passage 3 学者态度题必考高频词）",
                "phonetic": "/ˈskeptɪsɪzəm/",
                "pos": "n.",
                "zh": "怀疑态度，质疑",
            },
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + pre(在前) + ced(走) + ent + ed ➔ 前无古人的、史无前例的（阅读与写作双科 7.5 分王牌形容词）",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的",
            },
        ],
        "microReading": {
            "title": "极地冰芯实证与古气候学争议（Antarctic Ice-Core Evidence）",
            "segments": [
                {"text": "Arranged in", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "chronological", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "chronological"},
                {"text": "layers spanning hundreds of millennia,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Antarctic ice cores", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "now provide", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unprecedented", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "unprecedented"},
                {"text": "empirical", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "empirical"},
                {"text": "records of ancient atmospheric carbon levels.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "several geologists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "initially", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "voiced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strong", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "skepticism", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "skepticism"},
                {"text": "over", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambiguous", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "ambiguous"},
                {"text": "shallow surface samples,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern deep-drilling measurements", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clearly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "corroborate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "corroborate"},
                {"text": "abrupt temperature shifts", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and directly", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contradict", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contradict"},
                {"text": "earlier textbook assumptions that pre-industrial climate change always unfolded gradually.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "跨越数千年、按时间先后层层排列的南极冰芯，提供了关于远古大气碳含量的史无前例的实证记录。"
                "尽管几位地质学家起初曾对含义模糊的表层样本表示怀疑，但深钻测量数据如今证实了气温骤变的存在，"
                "并直接推翻了此前认为工业化前气候变化总是缓慢演进的假设。"
            ),
            "comprehensionCheck": {
                "question": "根据上述 Passage 3 节选，判断题 'Deep-drilling ice-core data support the view that ancient climate always changed slowly.' 应判为？",
                "options": [
                    "YES / TRUE",
                    "NO / FALSE（原文明确说深钻数据 directly contradict 推翻了“总是缓慢演进 unfolded gradually”的旧假设，正面矛盾）",
                    "NOT GIVEN",
                ],
                "correctIndex": 1,
                "explanation": "题干 support 对应原文 directly contradict（正面反义冲突），unfolded gradually 同义替换 changed slowly，铁证如山判 FALSE/NO。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "冲刺长难句秒拆：在这句 21 词剑桥学术句中，跳过开头的分词修饰与从句挂件，点击选出【主句真正的核心主语词（1词）】和【两个并列核心谓语动词（2词）】（共点选 3 个词块）：",
                "tokens": [
                    "Although",
                    "critics",
                    "voiced",
                    "skepticism,",
                    "deep-core",
                    "measurements",
                    "reliably",
                    "corroborate",
                    "abrupt",
                    "shifts",
                    "and",
                    "contradict",
                    "gradualist",
                    "assumptions.",
                ],
                "targetIndices": [5, 7, 11],
                "explanation": "逗号前 Although critics voiced skepticism 是次要让步从句；主句核心主语中心词是 measurements（索引5），两个并列核心谓语动词是 corroborate（索引7，证实）与 contradict（索引11，反驳）——抓住这三个词，整道判断题极性一秒看穿！",
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Deep-drilling measurements in Antarctica corroborate abrupt pre-industrial temperature shifts, while Greenland ice cores also reveal unprecedented atmospheric carbon fluctuations.",
                "evidencePhrase": "Greenland ice cores also reveal unprecedented atmospheric carbon fluctuations",
                "statement": "Antarctic ice-core measurements prove more reliable than Greenland ice cores for tracking ancient carbon fluctuations.",
                "answer": "NOT GIVEN",
                "step1Hint": "先看定位句同时提到了 Antarctica 和 Greenland 两地冰芯，但原文有没有对两者的『可靠程度（more reliable than）』做任何比较？",
                "explanation": "经典『强加比较级』NOT GIVEN 陷阱！原文仅并列陈述南极深钻印证了气温突变、格陵兰冰芯也揭示了空前的碳波动，只字未提哪一方比另一方更可靠（90秒止损铁律：无比较词秒选 NG！）。",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 60分钟 时间分配", "平行阅读法 实战步骤", "雅思机考阅读 高亮与标记技巧"],
    },
    {
        "lessonId": "L5.3",
        "stageId": "stage_5",
        "order": 33,
        "skillTag": "writing",
        "title": "小作文全真冲刺：严守 20 分钟止损线与四维考官自检清单",
        "subtitle": "小作文只占写作总分 1/3！按「3m 分组规划 + 14m 无提示成文 + 3m 时态主语排雷」铁律交卷",
        "estimatedMinutes": 15,
        "arenaJumpModule": "writing_task1",
        "slides": [
            {
                "slideId": "L5.3_s1",
                "badge": "20分钟红线 1/3",
                "headline": "写作总分算法铁律：(小作文×1 + 大作文×2) ÷ 3！超时 1 分钟都在亏总分",
                "explanation": (
                    "机考写作 60 分钟是大小作文连计时（系统不会强制收走你的小作文）！无数新手花 33 分钟雕琢小作文，结果占分 **2/3** 的大作文只写了两段，总分直接崩盘到 5.0！\n"
                    "- **死命令**：右上角倒计时走到 **`40:00`** 时必须停笔切换大作文！字数落在 **`160~185 词`**（10~11 句话）即为性价比巅峰。"
                ),
                "visualExample": {
                    "sentence": "Completing Task 1 within twenty minutes protects the two-thirds weighting carried by your Task 2 essay.",
                    "highlights": [
                        {"text": "Completing Task 1 within twenty minutes", "role": "subject", "label": "控时纪律主语"},
                        {"text": "protects", "role": "verb", "label": "核心动词"},
                        {"text": "the two-thirds weighting", "role": "object", "label": "大作文占总分2/3权重"},
                        {"text": "carried by your Task 2 essay", "role": "modifier", "label": "分词后置限定"},
                    ],
                    "zhTranslation": "在二十分钟内完成小作文，才能保住大作文所占的三分之二权重。",
                },
                "quickCheck": {
                    "question": "假如某考生 Task 1 写了 240 词拿了 6.5 分，却导致 Task 2 没写完只拿 5.0 分，他的写作最终得分约为多少？",
                    "options": [
                        "6.0 分",
                        "5.5 分（(6.5 + 5.0×2) ÷ 3 = 5.5，小作文多写的 80 词完全救不了大作文崩盘！）",
                        "6.5 分",
                    ],
                    "correctIndex": 1,
                    "why": "Task 2 权重是 Task 1 的整整两倍！把 Task 1 严控在 20 分钟、165~180 词，给 Task 2 留足整 40 分钟是考场第一战略纪律。",
                },
            },
            {
                "slideId": "L5.3_s2",
                "badge": "预测时态 2/3",
                "headline": "遇到跨越未来的图表（如 2010–2035）千万别用 will 一撸到底！",
                "explanation": (
                    "真题常考“历史数据 + 未来预测年份（如 `2010 to 2035`）”混合图！一眼拿 7 分 GRA（语法分）的切换公式：\n"
                    "- 历史区间（`2010–2024`）➔ 稳用**一般过去时**（`doubled / surpassed`）；\n"
                    "- 未来预测区间（`by 2035`）➔ 切换为**客观预测被动结构**：**`is projected to stabilise at...`** 或 **`is forecast to surpass...`**！"
                ),
                "visualExample": {
                    "sentence": "Solar capacity recorded a twofold increase by 2024 and is projected to surpass coal generation before 2035.",
                    "highlights": [
                        {"text": "Solar capacity", "role": "subject", "label": "精确数据指标主语"},
                        {"text": "recorded", "role": "verb", "label": "历史年份用过去时"},
                        {"text": "a twofold increase by 2024", "role": "object", "label": "两倍增长词伙"},
                        {"text": "is projected to surpass", "role": "verb", "label": "未来年份切换客观预测结构"},
                        {"text": "coal generation before 2035", "role": "object", "label": "未来反超对象"},
                    ],
                    "zhTranslation": "截至 2024 年太阳能装机容量录得两倍增长，并预计在 2035 年前超越燃煤发电。",
                },
                "quickCheck": {
                    "question": "图表横轴年份为 2015、2025 和 2040（预测），描写 2040 年数据时哪种动词形式最地道？",
                    "options": [
                        "rose sharply in 2040（误把未来年份写成过去时！）",
                        "is projected to reach 54% by 2040",
                        "has already reached 54% in 2040",
                    ],
                    "correctIndex": 1,
                    "why": "2040 属于未来预测年份，严禁用一般过去时 rose 或现在完成时；用 is projected / forecast / expected to + 动词原形最为精准学术。",
                },
            },
            {
                "slideId": "L5.3_s3",
                "badge": "3分钟排雷 3/3",
                "headline": "交卷前最后 3 分钟必查头号病句：「国家 ≠ 百分比」！",
                "explanation": (
                    "机考没有红线自动纠错！停笔后花 3 分钟专查这三条中国考生高频扣分点：\n"
                    "1. **主谓逻辑错位**：❌ `Norway was 72% in 2010.`（挪威是一个国家，怎么会等于 72%？）➔ ✅ `Norway's renewable share stood at 72%` 或 `The figure for Norway stood at 72%`；\n"
                    "2. **差距与微小差异词伙**：显著差距用 `discrepancy`，极小可忽略差异用 `negligible`；\n"
                    "3. **无拼写提示手滑检查**：`proportion`、`conversely`、`approximately` 是否漏字母。"
                ),
                "visualExample": {
                    "sentence": "While the gender discrepancy in engineering enrolment remained wide, the gap in medicine became negligible.",
                    "highlights": [
                        {"text": "While the gender discrepancy in engineering enrolment remained wide,", "role": "modifier", "label": "显著差距对比从句"},
                        {"text": "the gap in medicine", "role": "subject", "label": "精准指标主语(绝不写Medicine=50%)"},
                        {"text": "became", "role": "verb", "label": "过去时系动词"},
                        {"text": "negligible", "role": "object", "label": "7分形容词(微乎其微可忽略的)"},
                    ],
                    "zhTranslation": "虽然工科入学人数的性别差异依然很大，但医学领域的差距已变得微乎其微。",
                },
                "quickCheck": {
                    "question": "想表达“2020 年日本老年人比例为 29%”，哪一句没有犯『国家=百分比』的主谓错位病句？",
                    "options": [
                        "Japan was 29% of old people in 2020.",
                        "The proportion of elderly citizens in Japan stood at 29% in 2020.",
                        "Japanese old people increased 29% country in 2020.",
                    ],
                    "correctIndex": 1,
                    "why": "主语必须是『比例/数字（The proportion / The figure for Japan）』，搭配 stood at 29%，主表逻辑严密地道。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "projected",
                "syllables": ["pro", "ject", "ed"],
                "morphemeTip": "pro(向前) + ject(投射) + ed ➔ 向前推算预测的（未来年份图表核心词：be projected to...）",
                "phonetic": "/prəˈdʒektɪd/",
                "pos": "adj.",
                "zh": "预计的，预测的（常搭 be projected to reach/rise）",
            },
            {
                "word": "proportionate",
                "syllables": ["pro", "por", "tion", "ate"],
                "morphemeTip": "proportion(比例) + ate(形容词后缀) ➔ 成比例的，相称的",
                "phonetic": "/prəˈpɔːʃənət/",
                "pos": "adj.",
                "zh": "成比例的，相称的",
            },
            {
                "word": "surpass",
                "syllables": ["sur", "pass"],
                "morphemeTip": "sur(超过，同 super) + pass(通过) ➔ 在数值或表现上超越、突破某阈值（替换 overtake/exceed）",
                "phonetic": "/səˈpɑːs/",
                "pos": "v.",
                "zh": "超越，突破（常搭 surpass the 50% threshold）",
            },
            {
                "word": "negligible",
                "syllables": ["neg", "li", "gi", "ble"],
                "morphemeTip": "neg(不) + lig(挑选/在意，同 neglect 忽略) + ible ➔ 小到可以忽略不计的（写极低占比或极小差距神词）",
                "phonetic": "/ˈneɡlɪdʒəbl/",
                "pos": "adj.",
                "zh": "微乎其微的，可忽略不计的",
            },
            {
                "word": "twofold",
                "syllables": ["two", "fold"],
                "morphemeTip": "two(二) + fold(折叠/倍) ➔ 两倍的/地（同理 threefold 三倍，小作文写翻倍增幅极简高分词）",
                "phonetic": "/ˈtuːfəʊld/",
                "pos": "adj.",
                "zh": "两倍的（常搭 a twofold increase）",
            },
            {
                "word": "discrepancy",
                "syllables": ["dis", "crep", "an", "cy"],
                "morphemeTip": "dis(不同) + crep(发声/不一致) + ancy ➔ 数据或群体间的明显差异、落差（替换 difference/gap）",
                "phonetic": "/dɪˈskrepənsi/",
                "pos": "n.",
                "zh": "差异，落差（常搭 a wide discrepancy between...）",
            },
            {
                "word": "stabilise",
                "syllables": ["sta", "bi", "lise"],
                "morphemeTip": "stabil(稳定，同 stable) + ise(动词后缀) ➔ 趋于稳定、不再大幅波动（替换 stay the same）",
                "phonetic": "/ˈsteɪbəlaɪz/",
                "pos": "v.",
                "zh": "趋于稳定，保持平稳",
            },
        ],
        "microReading": {
            "title": "历史与未来预测双时段太阳能普及图表（Urban Solar Adoption 2010–2030）",
            "segments": [
                {"text": "Between 2010 and 2024,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rooftop solar adoption", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "recorded", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "twofold", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "twofold"},
                {"text": "rise from 14% to 29%,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "narrowing the historical", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discrepancy", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "discrepancy"},
                {"text": "with natural gas.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Looking ahead,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the figure for solar", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "projected", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "projected"},
                {"text": "to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surpass", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "surpass"},
                {"text": "gas heating by 2030", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "before", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demand", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "begins to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stabilise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "stabilise"},
                {"text": "at roughly 45%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "oil heating", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remained", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "negligible", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "negligible"},
                {"text": "at under 2%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "2010 年至 2024 年间，屋顶太阳能普及率录得从 14% 到 29% 的两倍增长，缩小了与天然气之间的历史落差。"
                "展望未来，太阳能的占比预计将在 2030 年前超越燃气供暖，随后需求开始在约 45% 处趋于稳定。"
                "与此同时，燃油供暖始终维持在 2% 以下，微乎其微。"
            ),
            "comprehensionCheck": {
                "question": "这段限时模考高分范段在时态与主语处理上有哪些值得考前直接复刻的细节？",
                "options": [
                    "2010–2024 用过去时 recorded，2030 预测年份无缝切换为 is projected to surpass，且用 the figure for solar 严防『国家/能源=百分比』病句",
                    "全篇所有年份不管过去还是 2030 年一律用一般现在时",
                    "加了一段个人呼吁大家多装太阳能板的倡议书",
                ],
                "correctIndex": 0,
                "explanation": "过去与预测时态泾渭分明（recorded ➔ is projected to surpass），且用 the figure for solar 作主语，短短三句话覆盖了倍数、差距、反超、企稳与极小值五大采分点。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "历史数据过去时 + 未来预测年份无缝衔接句",
                "zhChain": ["电动汽车市场份额在过去十年录得两倍增长", "从历史区间平滑过渡到 2035 预测区间", "预计将在 2035 年前正式突破半数大关"],
                "sentenceTemplate": "The market share of electric vehicles recorded a [0] increase by 2024 and is [1] to surpass 50% before 2035.",
                "wordBank": ["twofold", "projected", "ambiguous", "nostalgic"],
                "expectedSlots": ["twofold", "projected"],
                "fullModelSentence": "The market share of electric vehicles recorded a twofold increase by 2024 and is projected to surpass 50% before 2035.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "两组数据『早期差距明显 ➔ 后期趋于稳定』对比句",
                "zhChain": ["城乡宽带覆盖率在 2010 年曾存在巨大落差", "随着基建普及农村指标快速追赶", "到 2022 年两地指标均在 95% 附近趋于平稳"],
                "sentenceTemplate": "Although there was a wide urban-rural [0] in 2010, broadband coverage in both regions began to [1] near 95% by 2022.",
                "wordBank": ["discrepancy", "stabilise", "serendipity", "mandate"],
                "expectedSlots": ["discrepancy", "stabilise"],
                "fullModelSentence": "Although there was a wide urban-rural discrepancy in 2010, broadband coverage in both regions began to stabilise near 95% by 2022.",
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 预测年份 is projected to", "Task 1 20分钟考场时间分配", "小作文 常见主谓错位改错"],
    },
    {
        "lessonId": "L5.4",
        "stageId": "stage_5",
        "order": 34,
        "skillTag": "writing",
        "title": "大作文全真冲刺：40 分钟 260 词配速与考官四维提分手术",
        "subtitle": "死守「5m 列提纲 + 30m 因果成文 + 5m 抓低级语法虫」，亲手用 TR/CC/LR/GRA 四把标尺批改升级",
        "estimatedMinutes": 15,
        "arenaJumpModule": "writing_task2",
        "slides": [
            {
                "slideId": "L5.4_s1",
                "badge": "40分钟沙漏 1/3",
                "headline": "前 5 分钟不写提纲就盲敲正文，是写到第 3 段发现跑题删光重来的罪魁祸首！",
                "explanation": (
                    "机考大作文 40 分钟最稳配速表（目标 **265~290 词**，绝不贪多写 380 词满篇错句）：\n"
                    "- **第 1~5 分钟（草稿框敲 4 行英文骨架）**：① 明确总立场 ② 让步段 1 条窄理由 ③ 主力段 2 条完整因果链 ④ 预埋 4 个本话题精准词伙；\n"
                    "- **第 6~35 分钟（30 分钟专注盲打）**：照着四段式蓝图顺流而下；\n"
                    "- **第 36~40 分钟（5 分钟语法与拼写抓虫）**：专门消灭拉低 GRA 分数的低级硬伤！"
                ),
                "visualExample": {
                    "sentence": "Allocating five minutes to outline your causal chains prevents mid-essay detours and ensures cohesive paragraph progression.",
                    "highlights": [
                        {"text": "Allocating five minutes to outline your causal chains", "role": "subject", "label": "动名词策略主语"},
                        {"text": "prevents", "role": "verb", "label": "核心动词1"},
                        {"text": "mid-essay detours", "role": "object", "label": "写到一半跑题返工"},
                        {"text": "ensures cohesive paragraph progression", "role": "modifier", "label": "保障CC连贯衔接高分"},
                    ],
                    "zhTranslation": "拨出五分钟列出因果推导链提纲，能防止写到一半跑题返工，并确保段落推进连贯紧凑。",
                },
                "quickCheck": {
                    "question": "机考大作文要求至少 250 词，考场上把字数控制在哪个区间最有利于冲击 7.0 分？",
                    "options": [
                        "210~230 词（字数不足虽不直接按比例扣，但必然因展开不充分在 TR 项吃大亏）",
                        "265~295 词（四段结构饱满、因果链透彻，且能留出整整 5 分钟精查拼写与语法零失误）",
                        "420~480 词（疯狂打字不检查，哪怕写出一堆逗号粘连句和拼写错）",
                    ],
                    "correctIndex": 1,
                    "why": "雅思考官看重论证密度与语言准确度（error-free sentences 占比），265~295 词兼具充分展开与留足检查时间的双重优势。",
                },
            },
            {
                "slideId": "L5.4_s2",
                "badge": "四维手术刀 2/3",
                "headline": "考官手里的四把尺子（TR / CC / LR / GRA）：升级指代衔接，告别机械 Firstly",
                "explanation": (
                    "为什么你的文章没有错别字还是卡在 6.0？看懂 **CC（连贯与衔接）** 6 分与 7 分的分水岭：\n"
                    "- **6.0 分机械路标**：句句开头只会怼 `Firstly, ... Secondly, ... Thirdly, ... Moreover, ...`；\n"
                    "- **7.5 分无痕指代衔接（Cohesive Referencing）**：用 **`This preventive investment...` / `Such unregulated platforms...` / `Doing so mitigates...`** 把上一句的整件事自然勾连到下一句主语！"
                ),
                "visualExample": {
                    "sentence": "False health rumours proliferate rapidly online; left unchecked, such misinformation proves detrimental to public vaccination efforts.",
                    "highlights": [
                        {"text": "False health rumours", "role": "subject", "label": "前句核心概念"},
                        {"text": "proliferate", "role": "verb", "label": "7分不及物动词(激增泛滥)"},
                        {"text": "rapidly online;", "role": "modifier", "label": "分号规范连接两独立分句"},
                        {"text": "such misinformation", "role": "subject", "label": "CC高分指代衔接(回指前句rumours)"},
                        {"text": "proves detrimental to public vaccination efforts", "role": "modifier", "label": "导出有害后果(替换is bad for)"},
                    ],
                    "zhTranslation": "虚假健康谣言在网上迅速泛滥；若放任不管，此类不实信息将对公共疫苗接种工作造成危害。",
                },
                "quickCheck": {
                    "question": "前一句刚写了 'Governments should fund rural broadband networks.'，下一句用什么开头最能拿满 CC（连贯衔接）7+ 分？",
                    "options": [
                        "Secondly, computers are good.",
                        "Such infrastructure investment bridges the educational gap by giving village schools access to top digital courses.",
                        "On the other hand, every coin has two sides.",
                    ],
                    "correctIndex": 1,
                    "why": "Such infrastructure investment 精准概括并回指前一句的 fund rural broadband networks，无需生硬序数词就实现了丝滑的因果递进。",
                },
            },
            {
                "slideId": "L5.4_s3",
                "badge": "5分钟抓虫 3/3",
                "headline": "最后 5 分钟专杀中国考生三大 GRA 扣分王：逗号粘连、动名词单数与冠词裸奔",
                "explanation": (
                    "GRA 想上 7.0，要求**“多数句子完全零语法错误（frequent error-free sentences）”**！交卷前倒着逐句扫描这三类硬伤：\n"
                    "1. **Comma Splice（逗号粘连大忌）**：❌ ` cities are crowded, housing is expensive.`（英文逗号不能连接两个完整句子！必须改分号 `;`、加连词 `, so / , whereas` 或改句号）；\n"
                    "2. **动名词主语必配单数谓语**：`Allocating funds to prevention mitigates...`（主语是 Allocating，不是后面的复数 funds！）；\n"
                    "3. **可数名词绝不裸奔**：不能写 `Government should build hospital` ➔ 泛指全加复数 `Governments should build hospitals`！"
                ),
                "visualExample": {
                    "sentence": "Allocating public tax revenue toward preventive healthcare mitigates hospital overcrowding and fosters equitable wellbeing.",
                    "highlights": [
                        {"text": "Allocating public tax revenue toward preventive healthcare", "role": "subject", "label": "动名词短语作主语(视为单数!)"},
                        {"text": "mitigates", "role": "verb", "label": "第三人称单数谓语1(加-s)"},
                        {"text": "hospital overcrowding", "role": "object", "label": "具体缓解痛点"},
                        {"text": "fosters", "role": "verb", "label": "并列单数谓语2(加-s)"},
                        {"text": "equitable wellbeing", "role": "object", "label": "公平福祉高分词伙"},
                    ],
                    "zhTranslation": "将公共税收分配给预防性医疗保健，能够减轻医院过度拥挤并促进公平的健康福祉。",
                },
                "quickCheck": {
                    "question": "交卷前检查发现自己写了：'Traffic is terrible, commuters waste hours every day.' 这句话犯了什么致命语法错？",
                    "options": [
                        "没有任何错误",
                        "典型的逗号粘连句（Comma Splice）：用单个逗号硬连了两个没有连词的独立主谓句，应把逗号改为分号 ';' 或加上 ', so'",
                        "commuters 不应该加复数 s",
                    ],
                    "correctIndex": 1,
                    "why": "汉语习惯一逗到底，但英语严禁用单个逗号连接两个独立完整分句（Comma Splice 会直接把 GRA 语法分压在 5.5~6.0）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "cohesive",
                "syllables": ["co", "he", "sive"],
                "morphemeTip": "co(共同) + hes(粘合，同 adhere 坚持) + ive ➔ 紧密衔接连贯的；有凝聚力的（常搭 a cohesive society / argument）",
                "phonetic": "/kəʊˈhiːsɪv/",
                "pos": "adj.",
                "zh": "连贯紧凑的；有凝聚力的",
            },
            {
                "word": "mitigate",
                "syllables": ["mit", "i", "gate"],
                "morphemeTip": "miti(温和减轻) + gate(动词) ➔ 减轻风险、缓和负面冲击（气候、灾害与公共政策母题 7.5 分动词）",
                "phonetic": "/ˈmɪtɪɡeɪt/",
                "pos": "v.",
                "zh": "减轻，缓和（常搭 mitigate climate risks / overcrowding）",
            },
            {
                "word": "proliferate",
                "syllables": ["pro", "lif", "er", "ate"],
                "morphemeTip": "proli(后代增殖) + fer(带来) + ate ➔ 像细胞分裂一样激增、泛滥成灾（不及物动词，主语常为谣言/快餐店/电子垃圾）",
                "phonetic": "/prəˈlɪfəreɪt/",
                "pos": "v.",
                "zh": "激增，迅速扩散泛滥（不及物）",
            },
            {
                "word": "detrimental",
                "syllables": ["det", "ri", "men", "tal"],
                "morphemeTip": "detriment(损害磨损) + al(形容词) ➔ 有害的、不利的（彻底告别小学生词 bad/harmful，搭 be detrimental to）",
                "phonetic": "/ˌdetrɪˈmentl/",
                "pos": "adj.",
                "zh": "有害的，不利的（常搭 be detrimental to...）",
            },
            {
                "word": "equitable",
                "syllables": ["eq", "ui", "ta", "ble"],
                "morphemeTip": "equit(公平合理，同 equity) + able ➔ 公平合理的、兼顾弱势群体的（教育医疗资源分配题核心词）",
                "phonetic": "/ˈekwɪtəbl/",
                "pos": "adj.",
                "zh": "公平合理的，公正的",
            },
            {
                "word": "allocate",
                "syllables": ["al", "lo", "cate"],
                "morphemeTip": "al(去) + loc(地方，同 local) + ate ➔ 把资金或时间划拨到位 ➔ 分配、拨款（政府预算类大作文第一动词，搭 to/toward）",
                "phonetic": "/ˈæləkeɪt/",
                "pos": "v.",
                "zh": "分配，拨给（常搭 allocate public funds to...）",
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "sus(在下面撑住) + tain(握持) + able ➔ 能长久支撑下去的 ➔ 可持续的（环保、经济与城市发展万能收束词）",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，长久稳健的",
            },
        ],
        "microReading": {
            "title": "预防性公共医疗预算倾斜论证段（Preventive Healthcare Funding）",
            "segments": [
                {"text": "Allocating", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "allocate"},
                {"text": "a greater share of tax revenue toward preventive health education", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "builds", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a far more", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sustainable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "healthcare system.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Currently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "chronic illnesses", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "linked to poor nutrition", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proliferate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "proliferate"},
                {"text": "across urban populations,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deeply", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detrimental", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "detrimental"},
                {"text": "to overstretched emergency wards.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Funding community screening and nutrition campaigns", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "effectively", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mitigates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "mitigate"},
                {"text": "these preventable conditions early,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ensuring more", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "equitable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "equitable"},
                {"text": "medical access and", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cohesive", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "cohesive"},
                {"text": "community wellbeing.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "将更大比例的税收收入分配给预防性健康教育，能够构建一个远为可持续的医疗体系。"
                "目前，与不良饮食相关的慢性疾病在城市人口中迅速蔓延，这对不堪重负的急诊病房造成了极大危害。"
                "资助社区筛查与营养宣传活动能够在早期有效减轻这些可预防疾病，从而确保更公平的就医机会与更具凝聚力的社区健康福祉。"
            ),
            "comprehensionCheck": {
                "question": "打开主干高亮检查第一句与第三句：为什么谓语动词 builds 和 mitigates 都必须加 -s？",
                "options": [
                    "因为前面的名词 campaigns 是复数",
                    "因为这两句的真正主语都是动名词短语（Allocating... 与 Funding...，“做某件事”视为单数第三人称），主谓一致零失误！",
                    "随便加不加 s 都可以",
                ],
                "correctIndex": 1,
                "explanation": "动名词短语作主语（Allocating... / Funding...）中间往往夹着复数名词（campaigns），新手极易被就近带偏漏掉谓语单数 -s，这是冲刺 7 分 GRA 的必查细节。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "政府财政预算分配母题（动名词主语 + 单数谓语精准一致）",
                "zhChain": ["将更多公共财政资金拨给基层预防医疗", "在早期筛查阶段拦住慢性病恶化", "有效缓和大医院急诊床位挤兑压力"],
                "sentenceTemplate": "[0] more public funding toward community disease prevention effectively [1] acute overcrowding in major hospitals.",
                "wordBank": ["Allocating", "mitigates", "Proliferating", "contradicts"],
                "expectedSlots": ["Allocating", "mitigates"],
                "fullModelSentence": "Allocating more public funding toward community disease prevention effectively mitigates acute overcrowding in major hospitals.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "媒体监管与科技风险母题（不及物泛滥 + 有害后果词伙）",
                "zhChain": ["缺乏审核的深度伪造虚假信息在社交平台迅速泛滥", "普通公众难以辨别真伪引发恐慌", "对社会公信力与青少年心理健康极为有害"],
                "sentenceTemplate": "When unverified deepfake videos [0] across social media, such misinformation proves highly [1] to public trust.",
                "wordBank": ["proliferate", "detrimental", "stabilise", "equitable"],
                "expectedSlots": ["proliferate", "detrimental"],
                "fullModelSentence": "When unverified deepfake videos proliferate across social media, such misinformation proves highly detrimental to public trust.",
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 四维评分标准 自查清单", "Comma Splice 逗号粘连 改错", "雅思写作 7分指代衔接技巧"],
    },
    {
        "lessonId": "L5.5",
        "stageId": "stage_5",
        "order": 35,
        "skillTag": "speaking",
        "title": "口语全真模考：60 秒极速白板与 14 分钟三段连续抗压实战",
        "subtitle": "Part 2 的 1 分钟只写 10 个英文动作关键词撑满 120 秒；Part 3 遇到冷门怪题先用母语缓冲句买 3 秒思考时间",
        "estimatedMinutes": 15,
        "arenaJumpModule": "speaking",
        "slides": [
            {
                "slideId": "L5.5_s1",
                "badge": "60秒白板 1/3",
                "headline": "Part 2 准备的那 1 分钟，写完整句子 = 自杀！用「十字四格 10 词法」",
                "explanation": (
                    "真考发给你白板纸笔只有 **60 秒**！如果你低头写完整句子，最多写完 1.5 句就被考官叫停开口，说到第 35 秒瞬间大脑空白！\n"
                    "- **十字四格法**：在纸上画个十字分成 4 格（①背景时间人物 ➔ ②突发冲突/难点 ➔ ③分步解决动作 ➔ ④画面感受升华），每格只写 **2~3 个过去式动词或感官词**（共 10 个词），看一个词脱口说 2 句短话，稳稳填满 120 秒！"
                ),
                "visualExample": {
                    "sentence": "Jotting down ten past-tense action keywords lets you improvise smoothly for two full minutes without unnatural hesitation.",
                    "highlights": [
                        {"text": "Jotting down ten past-tense action keywords", "role": "subject", "label": "60秒白板核心动作"},
                        {"text": "lets", "role": "verb", "label": "使役动词"},
                        {"text": "you improvise smoothly for two full minutes", "role": "object", "label": "自然即兴讲满120秒"},
                        {"text": "without unnatural hesitation", "role": "modifier", "label": "告别死背忘词卡顿"},
                    ],
                    "zhTranslation": "快速记下十个过去式动作关键词，能让你顺畅即兴发挥满整整两分钟，毫无生硬卡顿。",
                },
                "quickCheck": {
                    "question": "Part 2 拿到题卡后的 60 秒准备时间里，白板上记哪种笔记最能保证说满 2 分钟不卡壳？",
                    "options": [
                        "工工整整默写第一句长难句：I would like to describe a memorable experience which happened...",
                        "按故事发展画四个箭头：last spring / laptop froze / phone tutorial + reconnected cable / relieved + rewarding",
                        "写满中文汉字段落，边说边在脑子里逐字中译英",
                    ],
                    "correctIndex": 1,
                    "why": "英文过去式动词+核心名词锚点（froze / reconnected / relieved）能在你说话时直接喂给嘴巴正确的时态与词汇，省去现场中译英延迟。",
                },
            },
            {
                "slideId": "L5.5_s2",
                "badge": "冷门救场 2/3",
                "headline": "Part 3 考官突然问“未来实体博物馆会过时消失吗？”——先买 3 秒思考时间！",
                "explanation": (
                    "Part 3 考官就是故意往深处追问直到试出你的上限！碰到从未想过的冷门难题，**沉默瞪眼 4 秒会暴扣 Fluency（流利度）**，但用母语者思考缓冲句则**不扣分反而加地道分**：\n"
                    "`That's a tricky question — I haven't thought much about it before, but off the top of my head, I'd say...`（这问题挺有意思，我之前没细想过，不过凭第一直觉我觉得…）"
                ),
                "visualExample": {
                    "sentence": "Off the top of my head, virtual tours offer immersive previews, yet tangible historic artefacts will never become obsolete.",
                    "highlights": [
                        {"text": "Off the top of my head,", "role": "signal", "label": "7.5分即兴救场起手式(凭第一直觉)"},
                        {"text": "virtual tours", "role": "subject", "label": "分句1主语(虚拟导览)"},
                        {"text": "offer immersive previews,", "role": "object", "label": "承认数字技术沉浸感"},
                        {"text": "yet", "role": "signal", "label": "辩证转折"},
                        {"text": "tangible historic artefacts will never become obsolete", "role": "modifier", "label": "点出实体文物触感永不过时"},
                    ],
                    "zhTranslation": "凭我第一直觉来说，虚拟导览能提供沉浸式预览，但真实可触的历史文物永远不会过时。",
                },
                "quickCheck": {
                    "question": "Part 3 遇到完全陌生的抽象哲学题，大脑一时空白，考场上哪种反应最专业？",
                    "options": [
                        "低头沉默 8 秒钟一言不发，或者直接用中文叹气说“太难了”",
                        "自然微笑接住话茬：'That's an interesting angle — I've never really considered it before, but off the top of my head, I reckon...' 边铺垫边抓出一个具体切口",
                        "假装没听见，背诵自己准备好的家乡美食介绍",
                    ],
                    "correctIndex": 1,
                    "why": "雅思考官评分标准明确区分『找词语法型卡顿（language-related hesitation，扣分）』与『正常构思观点并使用地道话语缓冲（natural content planning，高分特征）』！",
                },
            },
            {
                "slideId": "L5.5_s3",
                "badge": "录音三查 3/3",
                "headline": "进模考录音室连录 14 分钟后，回放自检只抓「语调起伏、微修与收尾」",
                "explanation": (
                    "点击本课底部直达**口语三段模考录音室**完整跑完一轮后，戴上耳机回听自己的录音，重点修正三处：\n"
                    "1. **语调起伏（`intonation`）**：重读关键词（如 *`hugely`* relieved / *`never`* obsolete），别用毫无感情的机器人平调；\n"
                    "2. **顺嘴时态微修**：听到自己把 `she went` 说成了 `she go`，下次养成顺嘴自纠 `she go—sorry, she went` 的习惯（自纠成功说明你有语法监控力！）；\n"
                    "3. **Part 2 被考官礼貌打断（`Thank you`）别慌**：说明你已经流利说满 2 分钟了，微笑点头进入 Part 3 即可！"
                ),
                "visualExample": {
                    "sentence": "Varying your intonation naturally helps you articulate complex opinions clearly even under exam pressure.",
                    "highlights": [
                        {"text": "Varying your intonation naturally", "role": "subject", "label": "发音高分要素(自然语调起伏)"},
                        {"text": "helps", "role": "verb", "label": "核心动词"},
                        {"text": "you articulate complex opinions clearly", "role": "object", "label": "清晰表达复杂观点"},
                        {"text": "even under exam pressure", "role": "modifier", "label": "高压考场环境限定"},
                    ],
                    "zhTranslation": "自然地变化语调起伏，能帮助你在考场高压下依然清晰地表达复杂观点。",
                },
                "quickCheck": {
                    "question": "Part 2 正在兴头上讲到第 2 分钟，考官突然抬手微笑说 'Thank you.' 打断你，这意味着什么？",
                    "options": [
                        "考官觉得你说得太烂不想听了，完蛋了",
                        "完全正常且是好事！考官严格受 120 秒计时约束，到点必须打断进入 Part 3，证明你完全撑满了时长而未提前冷场",
                        "你应该无视考官继续大声把剩下三句话抢着背完",
                    ],
                    "correctIndex": 1,
                    "why": "Part 2 限时上限就是 2 分钟，考官按规程准点打断极其常见，说明你的流利度续航完全达标！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "improvise",
                "syllables": ["im", "pro", "vise"],
                "morphemeTip": "im(不) + pro(预先) + vise(看) ➔ 不看预先写好的逐字稿、自然即兴发挥",
                "phonetic": "/ˈɪmprəvaɪz/",
                "pos": "v.",
                "zh": "即兴发挥，临时灵活组织",
            },
            {
                "word": "articulate",
                "syllables": ["ar", "tic", "u", "late"],
                "morphemeTip": "articul(关节连接清晰) + ate(动词) ➔ 把想法条理清晰、咬字清楚地表达出来（替换 express clearly）",
                "phonetic": "/ɑːˈtɪkjuleɪt/",
                "pos": "v.",
                "zh": "清晰明确地表达（观点或情感）",
            },
            {
                "word": "hesitation",
                "syllables": ["hes", "i", "ta", "tion"],
                "morphemeTip": "hesit(粘住卡壳) + ation(名词) ➔ 犹豫、卡顿停顿（Fluency 评分表核心指标词）",
                "phonetic": "/ˌhezɪˈteɪʃn/",
                "pos": "n.",
                "zh": "犹豫，卡顿停顿",
            },
            {
                "word": "intonation",
                "syllables": ["in", "to", "na", "tion"],
                "morphemeTip": "in + ton(音调，同 tone) + ation ➔ 说话时的语调高低起伏（Pronunciation 拿 7 分关键）",
                "phonetic": "/ˌɪntəˈneɪʃn/",
                "pos": "n.",
                "zh": "语调，声调起伏",
            },
            {
                "word": "immersive",
                "syllables": ["im", "mer", "sive"],
                "morphemeTip": "im(进入) + mers(浸入水中) + ive ➔ 身临其境沉浸式的（VR科技、电影、展览、语言学习话题神词）",
                "phonetic": "/ɪˈmɜːsɪv/",
                "pos": "adj.",
                "zh": "沉浸式的，身临其境的（常搭 an immersive experience）",
            },
            {
                "word": "tangible",
                "syllables": ["tan", "gi", "ble"],
                "morphemeTip": "tang(触摸，同 contact) + ible ➔ 摸得着的、真实有形的（对比纸书 vs 电子书、实体店 vs 网购、博物馆 vs VR 必杀词！）",
                "phonetic": "/ˈtændʒəbl/",
                "pos": "adj.",
                "zh": "真实可触的，有形的；切实可见的",
            },
            {
                "word": "obsolete",
                "syllables": ["ob", "so", "lete"],
                "morphemeTip": "ob(离开) + solete(习惯使用) ➔ 被时代淘汰、过时废弃的（所有“未来某事物会不会消失”Part 3 预测题核心词）",
                "phonetic": "/ˈɒbsəliːt/",
                "pos": "adj.",
                "zh": "过时的，被淘汰的（常搭 become/render obsolete）",
            },
        ],
        "microReading": {
            "title": "VR 导览与实体博物馆存废思辨（Virtual Reality vs Physical Museums）",
            "segments": [
                {"text": "That's an intriguing question —", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "even if", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I have to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improvise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "improvise"},
                {"text": "without much", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hesitation,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hesitation"},
                {"text": "I doubt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "physical galleries", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "will ever become", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "obsolete.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obsolete"},
                {"text": "Granted,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "virtual reality headsets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deliver", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remarkably", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "immersive", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "immersive"},
                {"text": "3D tours", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for remote students.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Still,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "standing inches away from", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tangible", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "tangible"},
                {"text": "bronze artefacts", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "evokes", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emotional awe", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that screens simply cannot", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "articulate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "articulate"},
                {"text": "or replace.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "这是个很有意思的问题——就算我得不带多少犹豫地即兴作答，我也认为实体展馆绝不会过时被淘汰。"
                "诚然，虚拟现实头显能为偏远地区的学生提供极具沉浸感的 3D 导览。"
                "但话虽如此，站在真实可触的青铜文物几英寸外所唤起的情感震撼，是屏幕根本无法传达或取代的。"
            ),
            "comprehensionCheck": {
                "question": "这段即兴回答中，哪组反义对比词伙可以迁移通杀『纸书 vs 电子书』『现场音乐会 vs 直播』『实体店 vs 网购』所有同类题？",
                "options": [
                    "immersive digital convenience（沉浸式数字便利） vs tangible real-world awe/connection（真实可触的现场震撼/联结），故实体永不 obsolete（过时）",
                    "只会说 old is good, new is also good",
                    "背诵青铜器的化学成分比例",
                ],
                "correctIndex": 0,
                "explanation": "掌握『immersive 数字体验 vs tangible 实体触感 ➔ 不会 become obsolete』这组辩证骨架，几乎所有“科技会不会取代传统场所/媒介”的 Part 3 都能秒答到 7.5 分！",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 冷门预测题救场模板：被问『电子屏幕会让实体博物馆或纸质书彻底过时吗？』，用 3 句短句先买时间再辩证破题：",
                "shortSentences": [
                    {
                        "en": "That's a tricky question, but off the top of my head, I doubt they'll ever become obsolete.",
                        "zh": "这问题挺难的，不过凭我第一直觉，我觉得它们绝不会过时被淘汰。",
                    },
                    {
                        "en": "Sure, virtual tours offer an immersive and convenient preview from home.",
                        "zh": "当然，虚拟导览确实能在家里提供沉浸式又方便的预览体验。",
                    },
                    {
                        "en": "Yet standing right in front of tangible historic objects creates awe that screens can't replace.",
                        "zh": "但亲身站在真实可触的历史文物面前所带来的震撼，是屏幕永远无法替代的。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "考前抗压心法跟读：用富有起伏的语调（intonation）读出 3 句流畅自信的 Part 1/2 表达，消灭背书平调：",
                "shortSentences": [
                    {
                        "en": "To be honest, I used to freeze up whenever I had to improvise in English.",
                        "zh": "说实话，以前只要让我用英语即兴发挥，我就会紧张卡住。",
                    },
                    {
                        "en": "Practising short daily stories helped me articulate my thoughts without awkward hesitation.",
                        "zh": "每天练习简短的小故事，帮我学会了不带尴尬卡顿地清晰表达想法。",
                    },
                    {
                        "en": "Now I treat the speaking test like a genuine chat rather than an interrogation.",
                        "zh": "现在我把口语考试当成一场真诚的聊天，而不是审讯。",
                    },
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 3 买时间缓冲句", "Part 2 1分钟笔记关键词法", "雅思口语 语调起伏跟读技巧"],
    },
    {
        "lessonId": "L5.6",
        "stageId": "stage_5",
        "order": 36,
        "skillTag": "grammar_vocab",
        "title": "终极收官：《剑桥真题 15–19》全真模考与 30 秒错题回流飞轮",
        "subtitle": "盲刷 12 套不复盘不如吃透 4 套！建立「上午三科连考生物钟 ➔ 四维错因诊断 ➔ FSRS 遗忘曲线保温」通关闭环",
        "estimatedMinutes": 15,
        "arenaJumpModule": "cambridge",
        "slides": [
            {
                "slideId": "L5.6_s1",
                "badge": "真题铁律 1/3",
                "headline": "《剑桥雅思 15–19》是最贴近现行机考的风向标：按上午 9:00 生物钟三科连考！",
                "explanation": (
                    "恭喜你走到了《五阶螺旋通关课程》的最后一课！此时你已完整具备句法拆解、同义替换、因果链写作与自然口语四大底层武器，正式进入线下**《剑桥真题 15–19》（共 20 套真题）**验收期：\n"
                    "- **每周只需精刷 2~3 套**，但必须严格按真实考场上午 **`09:00–11:40`** 连续完成 **听力(30m) + 阅读(60m) + 写作(60m)** 中间零暂停、零查词，锻造整整 150 分钟的高专注考场耐力（`stamina`）！"
                ),
                "visualExample": {
                    "sentence": "Simulating full morning exams builds cognitive stamina and helps you calibrate your pacing across all three written modules.",
                    "highlights": [
                        {"text": "Simulating full morning exams", "role": "subject", "label": "全真连考策略主语"},
                        {"text": "builds", "role": "verb", "label": "核心动词1"},
                        {"text": "cognitive stamina", "role": "object", "label": "150分钟考场脑力耐力"},
                        {"text": "helps you calibrate your pacing", "role": "modifier", "label": "校准三科时间节奏"},
                    ],
                    "zhTranslation": "模拟完整的上午连考能锻造认知耐力，并帮助你精准校准笔试三科的时间节奏。",
                },
                "quickCheck": {
                    "question": "使用《剑桥真题 15–19》冲刺模考时，以下哪种做法提分效率最高？",
                    "options": [
                        "晚上躺在床上边刷手机边做半篇阅读，遇到生词随时暂停查词典，三天拼凑完一套题",
                        "按上午 9:00–11:40 严格限时无暂停三科连考，下午花 1.5 小时逐题做四分类错因诊断并回流核心同义词对",
                        "一天连刷 4 套题只对ABCD答案算个分，错题一眼不看直接扔一边",
                    ],
                    "correctIndex": 1,
                    "why": "模考的价值一半在『锻造 150 分钟无暂停耐力与止损配速』，另一半在『考后精准抓出同义替换盲区』；不限时查词或只对答案不复盘都在浪费宝贵真题。",
                },
            },
            {
                "slideId": "L5.6_s2",
                "badge": "四类病根 2/3",
                "headline": "拒绝笼统写“粗心了”！每一道剑桥错题必须归入四张诊断标签之一",
                "explanation": (
                    "改完卷子后，拿红笔给每道错题贴上唯一的**精准病根标签（`diagnostic tag`）**：\n"
                    "1. **`[拼写/语法槽失误]`**：听到了词但双写漏字母，或没看空前冠词漏加复数 `-s`（回 L1.6 / L5.1 盲打消灭）；\n"
                    "2. **`[同义替换盲区]`**：定位到了原文句，但没认出题干与原文是一对同义表达（`synonymous`）；\n"
                    "3. **`[长难句主干看反]`**：被 `While / -ed 分词` 绕晕搞反了谁对谁做动作（回第二阶重拆）；\n"
                    "4. **`[NG 过度脑补]`**：原文根本没比快慢，自己替作者强行推理。"
                ),
                "visualExample": {
                    "sentence": "Methodical diagnostic review reveals whether a mistake stemmed from missed synonymous phrasing or over-inference.",
                    "highlights": [
                        {"text": "Methodical diagnostic review", "role": "subject", "label": "系统化错因诊断主语"},
                        {"text": "reveals", "role": "verb", "label": "核心动词"},
                        {"text": "whether a mistake stemmed from missed synonymous phrasing", "role": "object", "label": "病根A:漏认同义替换"},
                        {"text": "or over-inference", "role": "modifier", "label": "病根B:过度脑补"},
                    ],
                    "zhTranslation": "有条理的诊断式复盘能够揭示：一道错题究竟是源于漏认了同义替换表达，还是源于过度脑补。",
                },
                "quickCheck": {
                    "question": "复盘剑桥阅读发现：原文写 'public skepticism persisted'，题干写 'widespread doubt remained'，你因为不认识 skepticism 选错了。这题应贴什么诊断标？",
                    "options": [
                        "[同义替换盲区]：立刻把『public skepticism ⇄ widespread doubt』作为一组绑定词对录入本舱错题回流库！",
                        "[运气不好]：下次蒙 C 就行了",
                        "[电脑屏幕太亮]",
                    ],
                    "correctIndex": 0,
                    "why": "剑桥真题里的同义替换词对复现率极高（剑 16 考过的替换在剑 18/19 及实考中反复重现），成对采集回流是最精准的涨分捷径。",
                },
            },
            {
                "slideId": "L5.6_s3",
                "badge": "回流飞轮 3/3",
                "headline": "30 秒错题回流 FSRS 记忆飞轮：带着稳稳的 6.5–7.5 底气奔赴考场！",
                "explanation": (
                    "点击本课下方直达**「剑桥错题 30 秒回流舱」**：每做完一套剑桥真题，只挑出真正卡住你的 **5~8 组同义替换词对与听音漏拼词** 录入飞轮。\n"
                    "软件内置的 **FSRS 科学间隔重复算法** 会在你即将遗忘的临界点自动唤醒复习，大幅拉升长期记忆留存率（`retention`）——至此，五阶 36 课圆满收官，祝你一战分手雅思！"
                ),
                "visualExample": {
                    "sentence": "Feeding genuine exam errors into spaced-repetition schedules maximises long-term lexical retention and culminates in target-band success.",
                    "highlights": [
                        {"text": "Feeding genuine exam errors into spaced-repetition schedules", "role": "subject", "label": "错题回流FSRS飞轮主语"},
                        {"text": "maximises", "role": "verb", "label": "核心动词1(最大化)"},
                        {"text": "long-term lexical retention", "role": "object", "label": "长期词汇记忆留存"},
                        {"text": "culminates in target-band success", "role": "modifier", "label": "最终水到渠成斩获目标分"},
                    ],
                    "zhTranslation": "将真考模考错题汇入间隔重复复习计划，能够最大化长期词汇记忆留存，并最终水到渠成斩获目标分数。",
                },
                "quickCheck": {
                    "question": "考前最后 48 小时最科学的保温策略是什么？",
                    "options": [
                        "通宵达旦去背一本全新的 8,000 词生僻词典制造焦虑",
                        "不再开新偏难怪题，清空 FSRS 当日到期错题回流队列 + 默写一遍 Task 1/2 四段式骨架 + 开口顺一遍 6 张核心口语故事卡，规律作息稳稳上场",
                        "彻底不碰英语连打两天通宵游戏",
                    ],
                    "correctIndex": 1,
                    "why": "考前 48 小时拼的是确定性与状态稳定性：用 FSRS 清掉自己亲手攒下的高频错词对、热身写口核心骨架，就能在考场发挥出 100% 实力！",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "diagnostic",
                "syllables": ["di", "ag", "nos", "tic"],
                "morphemeTip": "dia(穿过看透) + gnos(知道/认识，同 know) + tic ➔ 看透问题病根的、诊断性的",
                "phonetic": "/ˌdaɪəɡˈnɒstɪk/",
                "pos": "adj.",
                "zh": "诊断性的，找准病根的",
            },
            {
                "word": "synonymous",
                "syllables": ["syn", "on", "y", "mous"],
                "morphemeTip": "syn(相同) + onym(名字/词，同 name) + ous ➔ 同义的、等同的（常搭 be synonymous with 与…同义/画等号）",
                "phonetic": "/sɪˈnɒnɪməs/",
                "pos": "adj.",
                "zh": "同义的；等同于…的",
            },
            {
                "word": "retention",
                "syllables": ["re", "ten", "tion"],
                "morphemeTip": "re(向回留住) + ten(握持，同 maintain) + tion ➔ 记忆留存率；人才/客户保留率（教育与职场写作双料高频词）",
                "phonetic": "/rɪˈtenʃn/",
                "pos": "n.",
                "zh": "记忆留存；保持，保留",
            },
            {
                "word": "stamina",
                "syllables": ["stam", "i", "na"],
                "morphemeTip": "源自拉丁语生命之线 ➔ 长时间高强度坚持的耐力、持久力（常搭 physical / mental stamina）",
                "phonetic": "/ˈstæmɪnə/",
                "pos": "n.",
                "zh": "耐力，持久力，精力",
            },
            {
                "word": "calibrate",
                "syllables": ["cal", "i", "brate"],
                "morphemeTip": "calibr(口径刻度) + ate(动词) ➔ 精确校准（配速、标准或仪器）",
                "phonetic": "/ˈkælɪbreɪt/",
                "pos": "v.",
                "zh": "校准，精确调整",
            },
            {
                "word": "methodical",
                "syllables": ["me", "thod", "i", "cal"],
                "morphemeTip": "method(方法条理) + ical(形容词) ➔ 有条不紊的、系统严谨的（替换 careful/systematic）",
                "phonetic": "/məˈθɒdɪkl/",
                "pos": "adj.",
                "zh": "有条不紊的，系统严谨的",
            },
            {
                "word": "culminate",
                "syllables": ["cul", "mi", "nate"],
                "morphemeTip": "culmin(顶峰，同 climax) + ate(动词) ➔ 经过长期积累最终达到高潮、以…圆满告终（常搭 culminate in...）",
                "phonetic": "/ˈkʌlmɪneɪt/",
                "pos": "v.",
                "zh": "最终水到渠成达到（某种成果），以…告终",
            },
        ],
        "microReading": {
            "title": "剑桥真题模考与间隔重复提分飞轮（Cambridge Mock & Reflow Flywheel）",
            "segments": [
                {"text": "Completing timed Cambridge mock tests under authentic morning conditions", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "forges", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the mental", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stamina", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "stamina"},
                {"text": "required to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "calibrate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "calibrate"},
                {"text": "your exam-day pacing.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Rather than chasing sheer test volume,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "successful candidates", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conduct", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "methodical", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "methodical"},
                {"text": "diagnostic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "diagnostic"},
                {"text": "checks", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to capture missed", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "synonymous", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "synonymous"},
                {"text": "expressions and spelling traps.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "When every logged mistake feeds directly into spaced review,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "steady daily", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "retention", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "retention"},
                {"text": "naturally", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "culminates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "culminate"},
                {"text": "in confident target-band achievement.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "在真实的上午考场条件下完成限时剑桥模考，能够锻造出校准考试当天节奏所需的脑力耐力。"
                "成功过关的考生不会盲目追求刷题数量，而是会进行有条不紊的诊断式核查，捕捉漏认的同义替换表达与拼写陷阱。"
                "当每一道记录在案的错题都直接汇入间隔重复复习，每日稳扎稳打的记忆留存终将水到渠成，助你自信斩获目标分数。"
            ),
            "comprehensionCheck": {
                "question": "走完五阶 36 课转入《剑桥真题 15–19》模考后，决定你能否在 2~3 周内快速提分的核心飞轮是什么？",
                "options": [
                    "限时连考锻造 stamina（耐力）与配速 ➔ 四分类 diagnostic（诊断）揪出同义替换与拼写盲区 ➔ 30 秒回流 FSRS 提升长期 retention（留存）",
                    "把做错的题目答案擦掉假装自己第一次就做对了",
                    "只做听力 Part 1，永远跳过阅读 Passage 3 和大作文",
                ],
                "correctIndex": 0,
                "explanation": "『全真限时暴露真实盲区 ➔ 四维归因锁定病根 ➔ FSRS 记忆曲线精准保温』是把每一套宝贵剑桥真题压榨出 200% 提分价值的终极闭环！",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "五阶终极句法验收：在这句 18 词冲刺总结句中，跳过开头的介词短语挂件（Rather than...），点击选出主句的【核心主语名词（1词）】和【核心谓语动词（1词）】（共点选 2 个词块）：",
                "tokens": [
                    "Rather",
                    "than",
                    "chasing",
                    "sheer",
                    "volume,",
                    "successful",
                    "candidates",
                    "conduct",
                    "methodical",
                    "diagnostic",
                    "reviews",
                    "to",
                    "capture",
                    "missed",
                    "synonymous",
                    "expressions.",
                ],
                "targetIndices": [6, 7],
                "explanation": "逗号前 Rather than chasing sheer volume 是对比介词挂件，后面 to capture... 是目的状语挂件；整句真正的主谓脊椎骨就是 candidates（索引6，考生）+ conduct（索引7，开展/进行）！",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "剑桥真题模考复盘与 FSRS 提分飞轮因果链",
                "zhChain": ["对每套剑桥模考错题开展系统诊断复盘", "将漏认的同义词对回流至间隔重复队列强化记忆留存", "最终水到渠成在考场兑现理想目标总分"],
                "sentenceTemplate": "Conducting methodical [0] reviews after each mock test strengthens lexical [1] and culminates in target-band success.",
                "wordBank": ["diagnostic", "retention", "obsolete", "superficial"],
                "expectedSlots": ["diagnostic", "retention"],
                "fullModelSentence": "Conducting methodical diagnostic reviews after each mock test strengthens lexical retention and culminates in target-band success.",
            },
        ],
        "optionalSearchKeywords": ["剑桥雅思 15-19 模考错题复盘法", "雅思阅读听力 同义替换错题本", "考前两周 雅思上午生物钟模考"],
    },
]
