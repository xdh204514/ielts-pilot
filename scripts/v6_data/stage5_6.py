# -*- coding: utf-8 -*-
"""
IELTS Pilot V6 — Self-contained 180-Hour Interactive Curriculum Data: Stage 5 & Stage 6.
- Stage 5 (12 lessons: L5.1..L5.12, order 41..52): Writing Task 1 All 4 Visual Types + Task 2 All 4 Prompt Types & Dual-Mode Sentence Workshop.
- Stage 6 (8 lessons: L6.1..L6.8, order 53..60): Speaking All 3 Parts Complete System + 4 Timed Full-Exam Sprints & Cambridge Reflow Flywheel.
"""

from __future__ import annotations

LESSONS_STAGE_5_6_V6: list[dict] = [
    # =========================================================================
    # STAGE 5: 写作全图型/全问法 & 双模汉译英造句工坊 (L5.1 .. L5.12 | order 41 .. 52)
    # =========================================================================
    {
        "lessonId": "L5.1",
        "stageId": "stage_5",
        "order": 41,
        "skillTag": "writing",
        "title": "Task 1 小作文（一）破冰：首段四槽位改写公式与 6.5 生死线 Overall",
        "subtitle": "拒绝一上来抄碎数字！掌握「1 句四槽位 30 秒改写题干 + 2 句零碎数字宏观极值 Overall」考官标准开局",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 2 组 Task 1 首段四槽位改写与零碎数字 Overall 段限时实操，并收入本课 7 个图表核心词",
        "slides": [
            {
                "slideId": "L5.1_s1",
                "badge": "考官铁律 1/3",
                "headline": "没有 Overall 段，小作文 Task Achievement 最高封顶 5.5 分！",
                "explanation": (
                    "雅思考官批改小作文（Task 1）的第一眼就是找 **Overall（总体概述段）**。记住两条保命红线：\n"
                    "1. **位置固定在第 2 段**（紧跟首段题干改写之后，绝不留到结尾防写不完）；\n"
                    "2. **只写宏观大趋势与极值反超，绝对不写具体百分比或年份碎数字**（把具体数据留给第 3、4 主体细节段）！"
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
                        "Overall, renewable power expanded across all four nations, with Norway maintaining the largest share throughout.",
                        "Overall, rail travel climbed from 22.4% in 2000 to 39.1% in 2010 before reaching a peak of 68.0% by the year 2020.",
                        "Overall, commuters shifted steadily toward rail transit mainly because rising fuel taxes made private cars costly.",
                    ],
                    "correctIndex": 0,
                    "why": "7 分 Overall 段只概括『全员增长 + 挪威稳居榜首』等宏观趋势与极值；堆砌具体年份与百分比属于细节段流水账，而臆测燃油税上涨等图外原因更是小作文扣分大忌。",
                },
            },
            {
                "slideId": "L5.1_s2",
                "badge": "套路公式 2/3",
                "headline": "首段 1 句话 30 秒交卷：四槽位同义替换改写题干",
                "explanation": (
                    "开头段**只写 1 句话**（约 20 词），千万别连续照抄原题 4 个以上的词！按四个槽位机械替换：\n"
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
                        "during a twenty-years span of 1995 and 2015",
                        "over a twenty-year period from 1995 to 2015",
                        "throughout the recent twenty years since 1995",
                    ],
                    "correctIndex": 1,
                    "why": "over a twenty-year period from 1995 to 2015 是考官范文最标准的历史跨度改写：连字符复合形容词 twenty-year 必须用单数，且已结束的历史区间不能误写为 recent 或 since 1995。",
                },
            },
            {
                "slideId": "L5.1_s3",
                "badge": "避坑红线 3/3",
                "headline": "Task 1 严禁脑补原因！看到下降只能写“怎么降”，绝不写“为什么降”",
                "explanation": (
                    "零基础最容易把小作文写成看图说话议论文。记住：**图表没给原因，多写半句主观猜测都会扣 Task Achievement 分**！\n"
                    "用客观对比词 `Conversely,`（相反地）或 `By contrast,` 连接相反趋势即可，收起一切“因为环保、因为油价涨”的脑补。"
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
                        "Air passenger numbers experienced a sharp downward plunge in 2020 after years of growth.",
                        "Conversely, domestic rail passenger figures witnessed only a moderate dip during 2020.",
                        "Air passenger numbers dropped sharply in 2020 due to international travel restrictions.",
                    ],
                    "correctIndex": 2,
                    "why": "图表中并未标注『国际旅行限制（international travel restrictions）』，在 Task 1 中加入图表以外的主观归因属于违规发挥，会直接扣除 Task Achievement 分数。",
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
                    "未掺杂任何具体年份百分比，精准概括了铁路上升反超夺冠与汽车公交双双下滑的宏观格局",
                    "按时间先后逐一罗列了起点与终点的三组精确通勤百分比数据，并算出每十年的平均增幅",
                    "结合英国城市交通政策，客观解释了地铁扩建导致私家车与公交出行比例持续下滑的原因",
                ],
                "correctIndex": 0,
                "explanation": "首句改写题干交代时间跨度，Overall 两句话用 upward trajectory、outstripping、predominant 与 Conversely 清晰勾勒三根折线的宏观趋势与反超关系，不塞碎数字也不脑补图外原因。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "该折线图展示了二十年间三个欧洲国家使用可再生能源的家庭比例变化。",
                "grammarHint": "首段四槽位公式：主语(The line graph) + 单三谓语(illustrates) + 宾语(shifts in the proportion of...) + 地点与时间挂件。",
                "chunks": [
                    "the line graph",
                    "illustrates shifts in",
                    "the proportion of households",
                    "using renewable energy",
                    "across three European nations",
                    "over two decades",
                ],
                "distractorChunks": ["was illustrated", "during twenty years ago"],
                "fullSentence": "The line graph illustrates shifts in the proportion of households using renewable energy across three European nations over two decades.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，太阳能发电呈持续上升轨迹，而煤炭依赖度则稳步下降。",
                "grammarHint": "Overall 宏观对比公式：Overall, + 正向主句(followed a consistent upward trajectory,) + whereas 反向对比从句。",
                "chunks": [
                    "overall,",
                    "solar power generation",
                    "followed a consistent",
                    "upward trajectory,",
                    "whereas coal reliance",
                    "declined steadily",
                ],
                "distractorChunks": ["by 48.5% because of tax", "upwardly trajectories"],
                "fullSentence": "Overall, solar power generation followed a consistent upward trajectory, whereas coal reliance declined steadily.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "相反，线上购物迅速扩张，最终超越实体店成为主导零售渠道。",
                "grammarHint": "句首副词 Conversely, + 主谓(expanded rapidly,) + 分词结果状语(eventually outstripping... to become...)。",
                "chunks": [
                    "conversely,",
                    "online shopping",
                    "expanded rapidly,",
                    "eventually outstripping",
                    "physical stores to become",
                    "the predominant retail channel",
                ],
                "distractorChunks": ["eventually outstripped", "predominantly channel"],
                "fullSentence": "Conversely, online shopping expanded rapidly, eventually outstripping physical stores to become the predominant retail channel.",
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
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "shows changes in", "paraphrase": "illustrates shifts in", "zh": "清晰展示…的变化", "ruleType": "学术升级"},
                    {"stem": "the percentage of", "paraphrase": "the proportion of", "zh": "…的比例/份额", "ruleType": "近义替换"},
                    {"stem": "between 2000 and 2020", "paraphrase": "over a two-decade period", "zh": "在二十年期间", "ruleType": "释义改写"},
                    {"stem": "the biggest category", "paraphrase": "the predominant category", "zh": "占主导地位的类别", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 Overall 写法", "Simon Task 1 overview 技巧", "雅思图表作文首段改写"],
    },
    {
        "lessonId": "L5.2",
        "stageId": "stage_5",
        "order": 42,
        "skillTag": "writing",
        "title": "Task 1 小作文（二）动态趋势图（线/柱/表）：趋势幅度句型与交叉反超分词",
        "subtitle": "告别通篇 increase 和 decrease！用「动副 ⇄ 形名互搏 + overtaking 反超分词 + is projected to 预测时态」拿稳 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇动态折线/柱状图 20 分钟整篇实操，熟练运用交叉反超分词并检查历史/预测时态零混用",
        "slides": [
            {
                "slideId": "L5.2_s1",
                "badge": "句型互搏 1/3",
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
                        "Coal consumption witnessed a sharply decline.",
                        "Coal consumption experienced a sharp decline.",
                        "Coal consumption was occurred a sharp plummet.",
                    ],
                    "correctIndex": 1,
                    "why": "名词化句式中名词 decline 前面必须由形容词 sharp 修饰（不能误用副词 sharply），且 occur / happen 属于不及物动词，绝不能写成被动语态。",
                },
            },
            {
                "slideId": "L5.2_s2",
                "badge": "反超与拐点 2/3",
                "headline": "折线交叉用 overtaking 分词伴随，波动暴跌走平用精准三连词",
                "explanation": (
                    "动态图两大高分采分点：\n"
                    "1. **交叉反超（X 型交点）**：在主句后挂 `-ing` 伴随状语 **`, overtaking B in [交叉年份]`**，一句话双收数据分与复杂句分；\n"
                    "2. **拐点精准词**：`fluctuate mildly`（温和波动）➔ `plummet`（垂直暴跌，**自带急剧义，勿加 rapidly**）➔ `plateau at + 数值`（在某数值企稳走平）。"
                ),
                "visualExample": {
                    "sentence": "Online retail sales climbed steadily throughout the decade, overtaking physical stores in 2018 before plateauing at 64%.",
                    "highlights": [
                        {"text": "Online retail sales", "role": "subject", "label": "反超方主语"},
                        {"text": "climbed", "role": "verb", "label": "主句趋势动词"},
                        {"text": "throughout the decade,", "role": "modifier", "label": "时间跨度修饰"},
                        {"text": "overtaking physical stores in 2018", "role": "modifier", "label": "分词伴随点明交叉反超"},
                        {"text": "before plateauing at 64%", "role": "modifier", "label": "期末企稳走平拐点"},
                    ],
                    "zhTranslation": "线上零售额在十年间稳步攀升，于 2018 年反超实体门店，随后在 64% 处企稳走平。",
                },
                "quickCheck": {
                    "question": "图中太阳能在 2016 年穿过风能折线升至第一，用哪句表达最精准？",
                    "options": [
                        "Solar output rose rapidly, overtaken by wind power in 2016.",
                        "Solar output plummeted rapidly, surpassing wind power at 2016.",
                        "Solar output rose rapidly, overtaking wind power in 2016.",
                    ],
                    "correctIndex": 2,
                    "why": "现在分词伴随状语 overtaking wind power 的逻辑主语是主句主语 Solar output，准确表达『太阳能反超风能』；若误用过去分词 overtaken by 则反成了被风能超越，而 plummet 表示暴跌且年份前应用 in。",
                },
            },
            {
                "slideId": "L5.2_s3",
                "badge": "预测年份 3/3",
                "headline": "遇到跨越未来的图表（如 2010–2035）千万别用 will 一撸到底！",
                "explanation": (
                    "真题常考“历史数据 + 未来预测年份（如 `2010 to 2035`）”混合动态图！一眼拿满 GRA 语法分的切换公式：\n"
                    "- **历史区间（`2010–2024`）** ➔ 稳用**一般过去时**（`surged / plummeted`）；\n"
                    "- **未来预测区间（`by 2035`）** ➔ 切换为**客观预测被动结构**：**`is projected to surpass...`** 或 **`is forecast to plateau at...`**！"
                ),
                "visualExample": {
                    "sentence": "Electric vehicle registrations surged after 2018 and are projected to overtake petrol cars before 2035.",
                    "highlights": [
                        {"text": "Electric vehicle registrations", "role": "subject", "label": "复数指标主语"},
                        {"text": "surged", "role": "verb", "label": "历史年份用过去时"},
                        {"text": "after 2018", "role": "modifier", "label": "历史时间节点"},
                        {"text": "are projected to overtake", "role": "verb", "label": "未来年份切换客观预测结构"},
                        {"text": "petrol cars before 2035", "role": "object", "label": "未来反超对象与年份"},
                    ],
                    "zhTranslation": "电动汽车注册量在 2018 年后激增，并预计在 2035 年前反超燃油汽车。",
                },
                "quickCheck": {
                    "question": "图表横轴年份为 2015、2025 和 2040（预测），描写 2040 年数据时哪种动词形式最地道？",
                    "options": [
                        "is projected to reach 54% by 2040",
                        "has steadily climbed to 54% by 2040",
                        "will projected to reach 54% in 2040",
                    ],
                    "correctIndex": 0,
                    "why": "2040 属于未来预测年份，不能使用现在完成时 has climbed，而 project 固定搭配为 is projected / forecast to + 动词原形（无需误搭助动词 will）。",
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
                "morphemeTip": "dramat(戏剧性的) + ic(形容词) ➔ 戏剧般剧烈的、大幅度的（修饰 surge/growth/decline 万金油）",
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
                "morphemeTip": "plat(平坦，同 flat) + eau ➔ 高原；数据进入平稳平台期（常搭 plateau at + 数值）",
                "phonetic": "/ˈplætəʊ/",
                "pos": "v.",
                "zh": "趋于平稳，进入平台期",
            },
            {
                "word": "projected",
                "syllables": ["pro", "ject", "ed"],
                "morphemeTip": "pro(向前) + ject(投射) + ed ➔ 向前推算预测的（未来年份核心词伙：be projected to...）",
                "phonetic": "/prəˈdʒektɪd/",
                "pos": "adj.",
                "zh": "预计的，预测的",
            },
        ],
        "microReading": {
            "title": "铁路客流反超与未来电动化预测（Rail Patronage & 2035 Forecast）",
            "segments": [
                {"text": "Starting at merely 22% in 2010,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "metropolitan rail", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "patronage", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "patronage"},
                {"text": "experienced", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dramatic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "dramatic"},
                {"text": "surge,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overtaking", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "overtake"},
                {"text": "private petrol cars in 2018 to reach 58% by 2024.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By contrast,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "diesel vehicle usage", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "fluctuated", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "fluctuate"},
                {"text": "mildly around 45% initially before figures", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plummeted", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "plummet"},
                {"text": "to 19%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Looking ahead,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rail ridership", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "projected", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "projected"},
                {"text": "to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "plateau", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "plateau"},
                {"text": "at approximately 65% through 2035.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "2010 年大都市铁路客流量起步仅为 22%，随后经历了大幅激增，于 2018 年反超私家燃油车，并在 2024 年达到 58%。"
                "相比之下，柴油车使用率起初在 45% 左右温和波动，随后骤降至 19%。"
                "展望未来，铁路客流量预计将在 65% 左右进入平稳平台期并持续至 2035 年。"
            ),
            "comprehensionCheck": {
                "question": "这段 58 词主体段是如何在一小段内拿满 7.5 分 GRA（语法多样性与准确性）的？",
                "options": [
                    "全程统一使用一般过去时主谓短句，按年份先后依次列出铁路、汽油车与柴油车的精确百分比",
                    "串联了起点分词、名词化激增、分词伴随反超、先波动后骤降，并无缝切换至未来预测被动句式",
                    "利用现在完成进行时贯穿历史与未来预测区间，并在句末补充了柴油车使用率暴跌的政策诱因",
                ],
                "correctIndex": 1,
                "explanation": "三句话依次融合了 Starting at 起点分词、dramatic surge 名词化、overtaking 反超伴随、fluctuated before plummeted 拐点衔接，以及 is projected to plateau 未来预测时态切换。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "地铁客流量在十年间经历了急剧增长，于 2016 年反超私家车并达到 64%。",
                "grammarHint": "witnessed a dramatic surge 名词化主句 + 逗号后接 overtaking... 分词伴随状语 + to reach 终点数值。",
                "chunks": [
                    "metro patronage",
                    "witnessed a dramatic surge",
                    "over the decade,",
                    "overtaking private cars",
                    "in 2016",
                    "to reach 64%",
                ],
                "distractorChunks": ["dramatically surge", "overtook by private cars"],
                "fullSentence": "Metro patronage witnessed a dramatic surge over the decade, overtaking private cars in 2016 to reach 64%.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在温和波动五年后，纸质报刊销量骤降，并最终在 15% 左右企稳走平。",
                "grammarHint": "After fluctuating mildly... 前置时间挂件 + 主语 + plummeted (勿加 rapidly) + and plateaued at roughly 15%。",
                "chunks": [
                    "after fluctuating mildly",
                    "for five years,",
                    "print newspaper sales",
                    "plummeted and eventually",
                    "plateaued at",
                    "roughly 15%",
                ],
                "distractorChunks": ["plummeted rapidly", "plateaued into"],
                "fullSentence": "After fluctuating mildly for five years, print newspaper sales plummeted and eventually plateaued at roughly 15%.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "海上风电产量在 2024 年前翻了一番，并预计在 2035 年前反超燃煤发电。",
                "grammarHint": "历史区间用过去时(doubled before 2024)，未来年份切换为 is projected to overtake...。",
                "chunks": [
                    "offshore wind output",
                    "doubled before 2024",
                    "and is projected",
                    "to overtake",
                    "coal power generation",
                    "prior to 2035",
                ],
                "distractorChunks": ["will projected to", "overtook in 2035"],
                "fullSentence": "Offshore wind output doubled before 2024 and is projected to overtake coal power generation prior to 2035.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "动态图『先小幅波动 ➔ 再骤降企稳』拐点句",
                "zhChain": ["传统座机普及率起初在 75% 附近温和波动", "智能手机普及期内出现急剧暴跌", "最终在 12% 左右的水平进入平台期"],
                "sentenceTemplate": "Landline ownership [0] mildly around 75% initially before figures plummeted and [1] at roughly 12%.",
                "wordBank": ["fluctuated", "plateaued", "projected", "illustrated"],
                "expectedSlots": ["fluctuated", "plateaued"],
                "fullModelSentence": "Landline ownership fluctuated mildly around 75% initially before figures plummeted and plateaued at roughly 12%.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "increased sharply", "paraphrase": "witnessed a dramatic surge", "zh": "经历了急剧增长", "ruleType": "词性转换"},
                    {"stem": "fell very suddenly", "paraphrase": "plummeted", "zh": "垂直骤降，暴跌", "ruleType": "学术升级"},
                    {"stem": "stopped changing after rising", "paraphrase": "plateaued", "zh": "趋于平稳，进入平台期", "ruleType": "学术升级"},
                    {"stem": "is expected to pass in 2035", "paraphrase": "is projected to overtake by 2035", "zh": "预计在2035年前反超", "ruleType": "释义改写"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 动态图 句型", "overtaking 分词状语 折线图", "雅思小作文 预测年份 is projected to"],
    },
    {
        "lessonId": "L5.3",
        "stageId": "stage_5",
        "order": 43,
        "skillTag": "writing",
        "title": "Task 1 小作文（三）静态对比图（饼/表/柱）：极值占比、倍数差距与聚类写法",
        "subtitle": "没有时间跨度严禁写涨跌！吃透「榜首主导 + 倍数差距 twice as... as + respectively 双项打包」静态满分三板斧",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇静态表格或多饼图 20 分钟整篇实操，至少写出 1 句倍数比较与 1 句 respectively 聚类句",
        "slides": [
            {
                "slideId": "L5.3_s1",
                "badge": "静态铁律 1/3",
                "headline": "单年份饼图/表格禁用涨跌词！且严防「国家 = 百分比」头号病句",
                "explanation": (
                    "如果图表只有单一时间点（或无年份），**绝对不能写 `rose / dropped`**（根本没有时间变化）！同时避开中国考生头号主谓错位病句：\n"
                    "- ❌ **病句**：`Japan was 29% in elderly population.`（日本是个国家，不可能等于 29%！）\n"
                    "- ✅ **满分主语**：`Housing expenditure dominates household budgets at 44%` 或 `The figure for Japan constituted 29%`！"
                ),
                "visualExample": {
                    "sentence": "Housing expenditure dominates metropolitan household budgets at 44%, whereas entertainment constitutes only a marginal 5%.",
                    "highlights": [
                        {"text": "Housing expenditure", "role": "subject", "label": "榜首类别主语"},
                        {"text": "dominates", "role": "verb", "label": "静态主导动词"},
                        {"text": "metropolitan household budgets", "role": "object", "label": "总体范围"},
                        {"text": "at 44%,", "role": "modifier", "label": "具体占比"},
                        {"text": "whereas entertainment constitutes only a marginal 5%", "role": "modifier", "label": "垫底极小占比对比"},
                    ],
                    "zhTranslation": "住房支出以 44% 占据大都市家庭预算的主导地位，而娱乐仅占微不足道的 5%。",
                },
                "quickCheck": {
                    "question": "在一张仅展示 2023 年五国用水结构静态表格中，以下哪句写法属于严重概念错误？",
                    "options": [
                        "Agricultural water usage dominated national consumption in India at 82%.",
                        "The proportion of industrial water usage in France stood at roughly 24%.",
                        "Domestic water consumption rose rapidly from 12% in India to 64% in the UK.",
                    ],
                    "correctIndex": 2,
                    "why": "单年份静态图中印度 12% 与英国 64% 是同一时间点的跨国横向差异，并非随时间『从 12% 增长到 64%』；静态图误用动态涨跌词 rose rapidly 属于严重概念硬伤。",
                },
            },
            {
                "slideId": "L5.3_s2",
                "badge": "倍数差距 2/3",
                "headline": "静态图冲 7.5 分杀手锏：主动算倍数（twice as... as / twofold）与悬殊落差",
                "explanation": (
                    "考官评分表写明 7 分要求 *highlights key comparisons*（突出关键横向比较）。看到 `62% vs 28%` 别只干巴巴抄两个数，顺手算个倍数：\n"
                    "- **同级倍数比较**：`At 62%, the share in Country A was more than twice as high as that in Country B (28%).`（注意代词 **`that`** 指代前面的 `the share`，绝不能漏！）\n"
                    "- **点明悬殊落差**：`revealing a stark disparity between urban and rural regions.`"
                ),
                "visualExample": {
                    "sentence": "At 62%, the proportion of renewable electricity in Norway was more than twice as high as that in Germany.",
                    "highlights": [
                        {"text": "At 62%,", "role": "modifier", "label": "前置数据挂件"},
                        {"text": "the proportion of renewable electricity in Norway", "role": "subject", "label": "精准比例主语"},
                        {"text": "was", "role": "verb", "label": "系动词"},
                        {"text": "more than twice as high as", "role": "object", "label": "两倍以上高分比较结构"},
                        {"text": "that in Germany", "role": "modifier", "label": "that精准指代the proportion"},
                    ],
                    "zhTranslation": "挪威的可再生电力占比达 62%，是德国该项比例的两倍多。",
                },
                "quickCheck": {
                    "question": "完成同级倍数比较句：'The literacy rate in City A (96%) was nearly twice ____.' 哪项比较对象完全对等且零语法错误？",
                    "options": [
                        "as high as that in Village B",
                        "as high as those in Village B",
                        "higher than Village B itself",
                    ],
                    "correctIndex": 0,
                    "why": "英语比较对象必须严格对等：单数名词 the literacy rate 必须用单数代词 that 指代（不能误用复数代词 those），更不能漏掉代词把『识字率』直接与『B 村』相比。",
                },
            },
            {
                "slideId": "L5.3_s3",
                "badge": "聚类打包 3/3",
                "headline": "拒绝 6 项数据写 6 句流水账！用 respectively 一句话优雅收走中游与垫底项",
                "explanation": (
                    "表格或饼图有五六个类目时，写完榜首和倍数对比后，剩下的中游或次要类目用 **`respectively`（分别地）** 成对打包，文章立刻紧凑高级：\n"
                    "- **中游打包**：`Healthcare and education accounted for moderate shares, at 18% and 15% respectively.`\n"
                    "- **垫底可忽略打包**：`Remaining categories were negligible, each constituting under 3%.`"
                ),
                "visualExample": {
                    "sentence": "Healthcare and education constituted moderate shares of public spending, at 18% and 15% respectively, while defence remained negligible.",
                    "highlights": [
                        {"text": "Healthcare and education", "role": "subject", "label": "同类双项并列主语"},
                        {"text": "constituted", "role": "verb", "label": "核心占比动词(构成/占)"},
                        {"text": "moderate shares of public spending,", "role": "object", "label": "定性中等份额"},
                        {"text": "at 18% and 15% respectively,", "role": "modifier", "label": "按顺序分别对应两项数据"},
                        {"text": "while defence remained negligible", "role": "modifier", "label": "顺带收尾极小垫底项"},
                    ],
                    "zhTranslation": "医疗与教育占公共支出的中等份额，分别为 18% 和 15%，而国防占比则微乎其微。",
                },
                "quickCheck": {
                    "question": "使用 respectively 时，前面列出的名词顺序与后面列出的数字顺序必须满足什么条件？",
                    "options": [
                        "后面数值一律按从大到小降序排列，无需理会前面并列名词短语的出场先后",
                        "前面并列项与后面数值必须按先后顺序严格一一对应，数量也完全相等",
                        "前面可以并列三到四个类别名称，后面只需给出最高值与最低值两个数字",
                    ],
                    "correctIndex": 1,
                    "why": "respectively 意为『各自按前述顺序依次对应』：若前写 Healthcare and education，后写 18% and 15%，则两项必须数量相等且按出场顺序严格对号入座，不能自行改按数值大小重排。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "constitute",
                "syllables": ["con", "sti", "tute"],
                "morphemeTip": "con(共同) + stit(站立组成) + ute(动词) ➔ 构成、占（某比例）（静态图替换 make up / account for 首选及物动词，不加 for！）",
                "phonetic": "/ˈkɒnstɪtjuːt/",
                "pos": "v.",
                "zh": "占（比例），构成（直接接百分比宾语）",
            },
            {
                "word": "dominate",
                "syllables": ["dom", "i", "nate"],
                "morphemeTip": "domin(统治/主导) + ate(动词) ➔ 在份额或规模上占据榜首主导地位",
                "phonetic": "/ˈdɒmɪneɪt/",
                "pos": "v.",
                "zh": "占主导地位，高居榜首",
            },
            {
                "word": "disparity",
                "syllables": ["dis", "par", "i", "ty"],
                "morphemeTip": "dis(不) + par(相等，同 pair) + ity(名词) ➔ 不对等、悬殊差距（静态横向对比替换 big gap）",
                "phonetic": "/dɪˈspærəti/",
                "pos": "n.",
                "zh": "悬殊差距，明显落差（常搭 a stark disparity）",
            },
            {
                "word": "marginal",
                "syllables": ["mar", "gin", "al"],
                "morphemeTip": "margin(边缘/页边) + al(形容词) ➔ 边缘的、占比很小的（写次要份额或微小差距高频词）",
                "phonetic": "/ˈmɑːdʒɪnl/",
                "pos": "adj.",
                "zh": "微小的，占比较少的",
            },
            {
                "word": "negligible",
                "syllables": ["neg", "li", "gi", "ble"],
                "morphemeTip": "neg(不) + lig(挑选/在意，同 neglect) + ible ➔ 小到几乎可忽略不计的（专门写 1%~2% 垫底项神词）",
                "phonetic": "/ˈneɡlɪdʒəbl/",
                "pos": "adj.",
                "zh": "微乎其微的，可忽略不计的",
            },
            {
                "word": "twofold",
                "syllables": ["two", "fold"],
                "morphemeTip": "two(二) + fold(折叠/倍) ➔ 两倍的/地（静态与动态图通用的极简倍数词）",
                "phonetic": "/ˈtuːfəʊld/",
                "pos": "adj.",
                "zh": "两倍的（常搭 a twofold gap/difference）",
            },
            {
                "word": "respectively",
                "syllables": ["re", "spec", "tive", "ly"],
                "morphemeTip": "respect(各自指向) + ive + ly(副词) ➔ 分别地、依次对应地（静态表格双数据打包必备副词）",
                "phonetic": "/rɪˈspektɪvli/",
                "pos": "adv.",
                "zh": "分别地，依次地",
            },
        ],
        "microReading": {
            "title": "两国城乡家庭预算静态对比表（Household Budget Allocation Table）",
            "segments": [
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "essential living costs", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "dominate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "dominate"},
                {"text": "family budgets in both nations,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "yet the table reveals a stark", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disparity", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "disparity"},
                {"text": "in food spending.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Specifically,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "groceries", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "constitute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "constitute"},
                {"text": "36% of total expenditure in Country A,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "representing a", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "twofold", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "twofold"},
                {"text": "share compared with Country B (17%).", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transport and healthcare", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "account for", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "14% and 11%", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "respectively,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "respectively"},
                {"text": "whereas luxury leisure remains", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "marginal", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "marginal"},
                {"text": "or almost", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "negligible", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "negligible"},
                {"text": "at under 3%.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "总体而言，基本生活开支在两国家庭预算中均占主导地位，但表格揭示了食品支出上的鲜明落差。"
                "具体来说，食品杂货占 A 国总支出的 36%，这一份额是 B 国（17%）的两倍。"
                "与此同时，交通和医疗分别占 14% 和 11%，而高档休闲则依然很少甚至几乎微乎其微，不足 3%。"
            ),
            "comprehensionCheck": {
                "question": "这段静态表格范文没有使用任何一个 rose 或 fell，它是靠哪三个动作撑起 7.5 分对比密度的？",
                "options": [
                    "先按表格行列顺序逐一罗列两国全部百分比，再换算各项支出的绝对金额，最后总结两国居民消费偏好成因",
                    "先对比两国总人口规模差异，再用动态趋势动词描写食品占比变化，最后单独成段分析休闲支出的增长潜力",
                    "先点明榜首主导与悬殊落差，再算两倍横向差距，最后用分别对应副词打包中游两项并收束极小占比项",
                ],
                "correctIndex": 2,
                "explanation": "静态图高分秘诀在于『榜首主导与落差定调（dominate + stark disparity）➔ 横向倍数比较（twofold share）➔ 中游双项 respectively 打包与极小项 negligible 收束』，全程零涨跌词、零图外归因。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "住房支出以 44% 占据大都市家庭预算的主导地位，而娱乐仅占微不足道的 5%。",
                "grammarHint": "榜首主谓宾(dominates... at 44%,) + whereas 垫底对比从句(entertainment constitutes only a marginal 5%)。",
                "chunks": [
                    "housing expenditure",
                    "dominates metropolitan",
                    "household budgets at 44%,",
                    "whereas entertainment",
                    "constitutes only",
                    "a marginal 5%",
                ],
                "distractorChunks": ["constitutes for", "increased to 44%"],
                "fullSentence": "Housing expenditure dominates metropolitan household budgets at 44%, whereas entertainment constitutes only a marginal 5%.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "印度农业用水的比例高达 82%，是法国该项比例的两倍多。",
                "grammarHint": "前置数据(At 82%,) + 精准比例主语(the proportion of...) + was more than twice as high as + 代词 that in France。",
                "chunks": [
                    "at 82%,",
                    "the proportion of water",
                    "used for agriculture in India",
                    "was more than",
                    "twice as high as",
                    "that in France",
                ],
                "distractorChunks": ["twice higher than France", "those in France"],
                "fullSentence": "At 82%, the proportion of water used for agriculture in India was more than twice as high as that in France.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "医疗和教育占公共支出的中等份额，分别为 18% 和 15%，而国防支出微乎其微。",
                "grammarHint": "并列双主语 + constituted moderate shares..., + at 18% and 15% respectively, + while 垫底从句。",
                "chunks": [
                    "healthcare and education",
                    "constituted moderate shares",
                    "of public spending,",
                    "at 18% and 15% respectively,",
                    "while defence spending",
                    "remained negligible",
                ],
                "distractorChunks": ["respective at 18% and 15%", "was 18% country"],
                "fullSentence": "Healthcare and education constituted moderate shares of public spending, at 18% and 15% respectively, while defence spending remained negligible.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "静态表格『悬殊落差 + 极小占比』横向对比句",
                "zhChain": ["表格揭示了城乡家庭在教育投入上的鲜明差距", "城市家庭将近四分之一预算投入课外辅导", "而偏远地区该项占比依然微乎其微"],
                "sentenceTemplate": "The table reveals a stark [0] in educational spending, as rural tutoring expenditure remains almost [1] at 2%.",
                "wordBank": ["disparity", "negligible", "trajectory", "projected"],
                "expectedSlots": ["disparity", "negligible"],
                "fullModelSentence": "The table reveals a stark disparity in educational spending, as rural tutoring expenditure remains almost negligible at 2%.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "makes up 36% of", "paraphrase": "constitutes 36% of", "zh": "占…的 36%", "ruleType": "学术升级"},
                    {"stem": "a huge gap between", "paraphrase": "a stark disparity between", "zh": "…之间的悬殊差距", "ruleType": "近义替换"},
                    {"stem": "too tiny to matter", "paraphrase": "almost negligible", "zh": "几乎微乎其微", "ruleType": "释义改写"},
                    {"stem": "in the exact order listed", "paraphrase": "respectively", "zh": "分别地，依次对应地", "ruleType": "释义改写"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 静态图 倍数表达", "respectively 雅思图表用法", "静态饼图表格 聚类分组技巧"],
    },
    {
        "lessonId": "L5.4",
        "stageId": "stage_5",
        "order": 44,
        "skillTag": "writing",
        "title": "Task 1 小作文（四）地图变迁题：双时态法则、方位参考系与八大改造被动词",
        "subtitle": "不管是「1995 vs Today」还是「当前 vs 未来改造规划」，用方位坐标 + 八大建筑被动词按区扫图稳拿 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇城镇或建筑平面今昔对比地图题限时实操，熟记八大建筑改造被动词伙",
        "slides": [
            {
                "slideId": "L5.4_s1",
                "badge": "时态与Overall 1/3",
                "headline": "地图题第一眼先锁死两张图的年份组合！Overall 点明「转型方向 + 未变基准」",
                "explanation": (
                    "动笔前看图名年份定死全篇时态：\n"
                    "- **`1990 vs 2010`（两过去年）**：统一用一般过去被动（`were demolished`）；\n"
                    "- **`2000 vs Present/Today`**：旧图过去时，新图用**现在完成被动**（`has been converted into`）；\n"
                    "- **`Present vs Proposed Plan`（未来规划图）**：规划图用**`is scheduled/planned to be built`**！\n"
                    "- **Overall 公式**：一句话概括“从工业/乡村向现代化休闲住宅区转型 + 唯独某核心区域（如主干道/老图书馆）保持原貌（`remained intact`）”。"
                ),
                "visualExample": {
                    "sentence": "Overall, the waterfront has undergone extensive modernisation with new leisure amenities, while the historic pier has remained intact.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志"},
                        {"text": "the waterfront", "role": "subject", "label": "改造区域主语"},
                        {"text": "has undergone", "role": "verb", "label": "现在完成时(持续至今的巨变)"},
                        {"text": "extensive modernisation with new leisure amenities,", "role": "object", "label": "宏观转型方向"},
                        {"text": "while the historic pier has remained intact", "role": "modifier", "label": "点明保留未变的参照物"},
                    ],
                    "zhTranslation": "总体而言，该滨水区经历了大规模现代化改造并新增了休闲设施，而历史悠久的栈桥则保留原貌。",
                },
                "quickCheck": {
                    "question": "两张地图标题分别为 'Campus Layout Now' 和 'Proposed Redevelopment for 2030'，写第二张图的变化时应使用什么结构？",
                    "options": [
                        "is scheduled to be relocated to the eastern corner",
                        "was demolished and relocated to the eastern corner",
                        "has already been relocated toward the eastern edge",
                    ],
                    "correctIndex": 0,
                    "why": "2030 年改造方案属于尚未发生的未来规划，严禁误用一般过去时 was demolished 或现在完成时 has been relocated，必须采用 is planned / proposed / scheduled to be + 过去分词 的客观规划被动结构。",
                },
            },
            {
                "slideId": "L5.4_s2",
                "badge": "方位坐标 2/3",
                "headline": "按「北片区 ➔ 南片区」或「外围 ➔ 中心」扫图，吃透三大方位介词挂件",
                "explanation": (
                    "切忌东一榔头西一棒槌乱指！以图中的**河流、主干道或大门**为分界线分两段写，记住三个零失误方位挂件：\n"
                    "1. **位于内部角落**：`in the north-western corner of the park`（内部用 **in**，注意连字符形容词 `north-western`！）；\n"
                    "2. **紧挨着某参照物**：`situated adjacent to the main entrance`（紧邻）；\n"
                    "3. **沿着道路/河岸延伸**：`a pedestrian zone running parallel to the river`（与河流平行延伸的步行区）。"
                ),
                "visualExample": {
                    "sentence": "A new pedestrian promenade has been constructed along the river, situated directly adjacent to the relocated ferry terminal.",
                    "highlights": [
                        {"text": "A new pedestrian promenade", "role": "subject", "label": "新建步行设施主语"},
                        {"text": "has been constructed", "role": "verb", "label": "现在完成被动谓语"},
                        {"text": "along the river,", "role": "modifier", "label": "沿河线性方位"},
                        {"text": "situated directly adjacent to the relocated ferry terminal", "role": "modifier", "label": "过去分词短语精准挂靠邻近建筑"},
                    ],
                    "zhTranslation": "沿河新建了一条步行长廊，紧邻搬迁后的轮渡码头。",
                },
                "quickCheck": {
                    "question": "想表达“位于小镇西北角的旧市场”，介词和词形完全正确的是？",
                    "options": [
                        "the old market to the north-western corner of the town",
                        "the old market on the north-west corner above the town",
                        "the old market in the north-western corner of the town",
                    ],
                    "correctIndex": 2,
                    "why": "位于某区域版图内部的角落固定搭配介词 in 与连字符方位形容词（in the north-western corner of the town）；介词 to 表示脱离版图外部不接壤，不能混用。",
                },
            },
            {
                "slideId": "L5.4_s3",
                "badge": "八大被动词 3/3",
                "headline": "建筑物不会自己动！四组「拆、改、扩、移」被动黄金词伙通杀一切地图",
                "explanation": (
                    "把小学生词 `disappeared / became` 升级为考官最爱的四组专业城建被动语态：\n"
                    "- **拆毁让位**：`be demolished / knocked down`（建筑）或 `be cleared`（树林农田）`to make way for...`；\n"
                    "- **保留外观改用途**：`be converted / repurposed into an art gallery`；\n"
                    "- **扩建与拉长**：`be expanded`（面积扩大） / `be extended southward`（道路铁路向南延伸）；\n"
                    "- **异地搬迁**：`be relocated from the centre to the eastern outskirts`。"
                ),
                "visualExample": {
                    "sentence": "The disused warehouses in the north were demolished to make way for flats, while the lighthouse was repurposed into a cafe.",
                    "highlights": [
                        {"text": "The disused warehouses in the north", "role": "subject", "label": "原建筑+方位挂件"},
                        {"text": "were demolished", "role": "verb", "label": "被动动作1(被拆除)"},
                        {"text": "to make way for flats,", "role": "modifier", "label": "目的状语(为公寓腾地)"},
                        {"text": "was repurposed", "role": "verb", "label": "被动动作2(被改造用途)"},
                        {"text": "into a cafe", "role": "modifier", "label": "改造后的新功能"},
                    ],
                    "zhTranslation": "北面的废弃仓库被拆除以为公寓腾出空间，而灯塔则被改造成了一家咖啡馆。",
                },
                "quickCheck": {
                    "question": "地图显示原本东侧的一片树林被砍掉，原址建起了网球场。哪个动词不能用来修饰『树林（woodland/trees）』？",
                    "options": [
                        "was cleared away to make way for tennis courts",
                        "was demolished to make way for new tennis courts",
                        "were chopped down to make way for tennis courts",
                    ],
                    "correctIndex": 1,
                    "why": "母语考官对城建动词搭配极为敏感：demolished / knocked down 只能用于拆除人工建筑物，绝对不能用来『拆树林』；树木、绿地或农田被清除必须用 cleared / felled / chopped down。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "demolish",
                "syllables": ["de", "mol", "ish"],
                "morphemeTip": "de(向下毁掉) + mol(建筑体) + ish(动词) ➔ 推倒、拆除人工建筑物（常搭 be demolished to make way for）",
                "phonetic": "/dɪˈmɒlɪʃ/",
                "pos": "v.",
                "zh": "拆除，推倒（仅用于人工建筑）",
            },
            {
                "word": "repurpose",
                "syllables": ["re", "pur", "pose"],
                "morphemeTip": "re(重新) + purpose(用途) ➔ 保留原有建筑结构并改造为新用途（常搭 be repurposed into...）",
                "phonetic": "/ˌriːˈpɜːpəs/",
                "pos": "v.",
                "zh": "改造用途，改建为",
            },
            {
                "word": "adjacent",
                "syllables": ["ad", "ja", "cent"],
                "morphemeTip": "ad(靠近) + jac(位于) + ent(形容词) ➔ 毗邻的、紧挨着的（地图听力与写作双科王牌词，搭 to）",
                "phonetic": "/əˈdʒeɪsnt/",
                "pos": "adj.",
                "zh": "毗邻的，紧挨着的（搭 adjacent to）",
            },
            {
                "word": "relocate",
                "syllables": ["re", "lo", "cate"],
                "morphemeTip": "re(重新) + loc(位置，同 local) + ate(动词) ➔ 把设施搬迁、转移到另一处（常搭 be relocated to...）",
                "phonetic": "/ˌriːləʊˈkeɪt/",
                "pos": "v.",
                "zh": "搬迁，迁移至新址",
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "ped(脚，同 pedal 踏板) + estrian ➔ 行人；步行的（地图常考机动车路改为 a pedestrian-only zone 步行街）",
                "phonetic": "/pəˈdestriən/",
                "pos": "n.",
                "zh": "行人；步行区（作定语）",
            },
            {
                "word": "intact",
                "syllables": ["in", "tact"],
                "morphemeTip": "in(未) + tact(触碰，同 contact) ➔ 未被触碰改动的、原封不动保留原貌的（常搭 remain intact）",
                "phonetic": "/ɪnˈtækt/",
                "pos": "adj.",
                "zh": "完好无损的，保留原貌未变的",
            },
            {
                "word": "amenities",
                "syllables": ["a", "me", "ni", "ties"],
                "morphemeTip": "amen(宜人舒适) + ities(复数名词) ➔ 便民休闲配套设施（地图 Overall 统称新建商店/球场/公园的高分概括词）",
                "phonetic": "/əˈmiːnətiz/",
                "pos": "n.",
                "zh": "便利设施，休闲配套设施",
            },
        ],
        "microReading": {
            "title": "海滨渔港二十年休闲化改造图（Harbour Town Redevelopment 2004–Present）",
            "segments": [
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the former fishing harbour", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has transformed", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into a tourist hub with modern recreational", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "amenities,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "amenities"},
                {"text": "while the western lighthouse", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has remained", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "intact.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "intact"},
                {"text": "In the north-eastern zone,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "three industrial fish factories", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demolished", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "demolish"},
                {"text": "to make way for waterfront apartments.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the fish market", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "adjacent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "adjacent"},
                {"text": "to the dock", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has been", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "relocated", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "relocate"},
                {"text": "southward,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and the coastal road", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "has been", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "repurposed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "repurpose"},
                {"text": "into a", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedestrian", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "walkway lined with cafes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "总体而言，昔日的渔港已转型为配备现代化休闲设施的旅游中心，而西侧的灯塔则保留原貌未变。"
                "在东北片区，三座工业鱼类加工厂被拆除，为滨水公寓腾出了空间。"
                "与此同时，紧邻码头的鱼市已向南搬迁，沿海公路则被改造成了咖啡馆林立的步行长廊。"
            ),
            "comprehensionCheck": {
                "question": "观察上述 62 词地图高分范文，它是如何把五处零散变化组织得井井有条的？",
                "options": [
                    "总体段先定调渔港休闲转型与灯塔未变，主体段按东北区至码头海岸空间推进并切换多样被动动词",
                    "先按时间顺序列出每一年施工进度，再用存在句逐一清点新增商铺数量，最后补充当地旅游招商背景",
                    "先单独成段解释拆除旧鱼厂的经济原因，再把全镇各处零散建筑设施合在一句里统一用主动系动词概括",
                ],
                "correctIndex": 0,
                "explanation": "地图题高分精髓在于『宏观功能转型与未变基准 Overall + 清晰空间分区方位引导 + demolished / relocated / repurposed 被动动作多样化』，避免 there be 流水账与图外脑补。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "东北角的废弃工厂被拆除，以便为新的住宅公寓和休闲设施腾出空间。",
                "grammarHint": "主语+方位(The disused factories in the north-eastern corner) + 被动谓语(were demolished) + 目的状语(to make way for...)。",
                "chunks": [
                    "the disused factories",
                    "in the north-eastern corner",
                    "were demolished",
                    "to make way for",
                    "new residential apartments",
                    "and leisure amenities",
                ],
                "distractorChunks": ["demolished themselves", "on north-east corner"],
                "fullSentence": "The disused factories in the north-eastern corner were demolished to make way for new residential apartments and leisure amenities.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "与此同时，紧邻港口的历史仓库已被改造成一座现代艺术博物馆。",
                "grammarHint": "过去至今对比用现在完成被动：主语 + adjacent to the harbour + has been repurposed into...。",
                "chunks": [
                    "meanwhile,",
                    "the historic warehouse",
                    "adjacent to the harbour",
                    "has been repurposed",
                    "into a modern",
                    "art museum",
                ],
                "distractorChunks": ["adjacent with", "has repurposed"],
                "fullSentence": "Meanwhile, the historic warehouse adjacent to the harbour has been repurposed into a modern art museum.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "根据改造规划，中央停车场计划向东搬迁，而公共图书馆将保留原貌。",
                "grammarHint": "未来规划图语法：Under the redevelopment plan, + is scheduled to be relocated eastward, + while... will remain intact。",
                "chunks": [
                    "under the redevelopment plan,",
                    "the central car park",
                    "is scheduled to be",
                    "relocated eastward,",
                    "while the public library",
                    "will remain intact",
                ],
                "distractorChunks": ["was relocated tomorrow", "will be remained intact"],
                "fullSentence": "Under the redevelopment plan, the central car park is scheduled to be relocated eastward, while the public library will remain intact.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "地图题『旧机动车路改为步行区 + 原设施搬迁』空间衔接句",
                "zhChain": ["穿城而过的主干道已被改造为禁止机动车通行的步行街", "紧邻旧车站的公交总站被搬迁至东郊", "但西侧的市政花园依然保留原貌"],
                "sentenceTemplate": "The former main road has been converted into a [0] zone, whereas the bus station was [1] to the eastern outskirts.",
                "wordBank": ["pedestrian", "relocated", "twofold", "fluctuated"],
                "expectedSlots": ["pedestrian", "relocated"],
                "fullModelSentence": "The former main road has been converted into a pedestrian zone, whereas the bus station was relocated to the eastern outskirts.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "knocked down completely", "paraphrase": "demolished", "zh": "（建筑物）被拆除推倒", "ruleType": "学术升级"},
                    {"stem": "converted for a new function", "paraphrase": "repurposed", "zh": "被改造为新用途", "ruleType": "近义替换"},
                    {"stem": "located right next to", "paraphrase": "situated adjacent to", "zh": "紧邻…，毗邻…", "ruleType": "学术升级"},
                    {"stem": "experienced zero alteration", "paraphrase": "remained intact", "zh": "保留原貌未变", "ruleType": "释义改写"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 地图题 方位词与被动语态", "to make way for 地图题造句", "雅思未来规划地图题 时态写法"],
    },
    {
        "lessonId": "L5.5",
        "stageId": "stage_5",
        "order": 45,
        "skillTag": "writing",
        "title": "Task 1 小作文（五）工序流程图：自然循环（主动）vs 工业制造（被动分词链）",
        "subtitle": "连数字都不用算的最甜题型！Overall 交代「线性/闭环+总步数+起止点」，主体段靠「Once + 过去分词」稳冲 7.0+",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task1",
        "star3Homework": "在机考写作台完成 1 篇工业生产或自然生命循环流程图 20 分钟实操，至少运用 2 处 Once + 过去分词跨步衔接句",
        "slides": [
            {
                "slideId": "L5.5_s1",
                "badge": "流程图Overall 1/3",
                "headline": "流程图 Overall 万能三要素公式：线性还是闭环 + 总阶段数 + 起点到终点",
                "explanation": (
                    "很多人碰到流程图不知道 Overall 写什么——其实只需数一下箭头，套进这句**零失误三要素模板**：\n"
                    "1. **定性质**：有头有尾的生产线叫 `a linear manufacturing process`；首尾相连的生态/回收环叫 `a cyclical process`；\n"
                    "2. **报步数**：`comprising [七/八] distinct stages`（注意 `comprise` 直接接宾语，**绝不写 comprise of**！）；\n"
                    "3. **锁起止**：`beginning with raw clay extraction and culminating in retail delivery.`"
                ),
                "visualExample": {
                    "sentence": "Overall, glass recycling is a cyclical process comprising six main stages, beginning with bottle collection and ending with supermarket redistribution.",
                    "highlights": [
                        {"text": "Overall,", "role": "signal", "label": "总体段标志"},
                        {"text": "glass recycling", "role": "subject", "label": "流程主题主语"},
                        {"text": "is a cyclical process", "role": "verb", "label": "定性闭环循环流程"},
                        {"text": "comprising six main stages,", "role": "modifier", "label": "分词点明总阶段数(无of!)"},
                        {"text": "beginning with bottle collection and ending with supermarket redistribution", "role": "modifier", "label": "起止首尾呼应"},
                    ],
                    "zhTranslation": "总体而言，玻璃回收是一个包含六个主要阶段的闭环循环过程，始于废瓶收集，终于超市重新上架配送。",
                },
                "quickCheck": {
                    "question": "注意高频语法坑：想表达“该流程包含八个主要阶段”，以下哪种写法完全正确？",
                    "options": [
                        "The process comprises of eight main stages.",
                        "The process comprises eight distinct stages.",
                        "The process is consisted of eight main stages.",
                    ],
                    "correctIndex": 1,
                    "why": "主动语态下及物动词 comprise 直接跟宾语（The process comprises eight stages，等价于 consists of eight stages）；comprises of 与被动式 is consisted of 均是雅思流程图最高频的语法扣分硬伤。",
                },
            },
            {
                "slideId": "L5.5_s2",
                "badge": "语态铁律 2/3",
                "headline": "工业制造用「一般现在时被动」，自然生命/水循环用「一般现在时主动」！",
                "explanation": (
                    "流程图一律用**一般现在时**（恒常规律），但主被动必须看谁在动：\n"
                    "- **人为工业/净水/回收图**：原材料是被机器加工的，以物料为主语全用**被动语态**（`Limestone is extracted... and crushed into powder`）；\n"
                    "- **自然水循环/昆虫鱼类生命周期图**：没有工人去推水蒸气或帮青蛙长大！必须用**主动语态**（`Seawater evaporates, cools, and condenses into rain clouds` / `The larva hatches and emerges`）！"
                ),
                "visualExample": {
                    "sentence": "Surface seawater evaporates under solar heat and subsequently condenses at high altitudes to form dense rain clouds.",
                    "highlights": [
                        {"text": "Surface seawater", "role": "subject", "label": "自然循环主体主语"},
                        {"text": "evaporates", "role": "verb", "label": "自然现象用一般现在时主动1"},
                        {"text": "under solar heat", "role": "modifier", "label": "自然条件挂件"},
                        {"text": "subsequently condenses", "role": "verb", "label": "工序递进+一般现在时主动2"},
                        {"text": "to form dense rain clouds", "role": "modifier", "label": "结果目的状语"},
                    ],
                    "zhTranslation": "表层海水在太阳热量下蒸发，随后在高空凝结形成浓密的雨云。",
                },
                "quickCheck": {
                    "question": "在描写『帝王蝶生命周期（Monarch Butterfly Life Cycle）』时，图中写着 egg -> caterpillar -> adult butterfly，哪句语态最地道？",
                    "options": [
                        "After two weeks, a tiny caterpillar hatches from the egg and feeds on milkweed leaves.",
                        "After two weeks, a tiny caterpillar is hatched from the egg and is fed milkweed leaves.",
                        "Two weeks ago, the tiny caterpillars hatched from eggs before feeding on milkweed leaves.",
                    ],
                    "correctIndex": 0,
                    "why": "自然生物生命周期属于恒常自发规律，必须用一般现在时主动语态（hatches / feeds / emerges）；误用工业流程的被动语态（is hatched / is fed）或一般过去时都会失分。",
                },
            },
            {
                "slideId": "L5.5_s3",
                "badge": "分词衔接链 3/3",
                "headline": "拒绝连写八个 Then！用「Once + 过去分词」与「prior to being」扩字数冲 7.5",
                "explanation": (
                    "流程图最怕字数不够 150 词或句句都是干瘪的 `First... Then... Next...`。用这两个衔接壳，既拉长句式又丝滑回扣上一步：\n"
                    "1. **承上启下分词壳**：**`Once sorted and crushed,`** `the plastic shreds are washed thoroughly to remove impurities.`（省掉重复的主语和 is/are，直接拿 7.5 分 GRA！）；\n"
                    "2. **下一步之前挂件**：`The purified liquid is cooled **`prior to being packaged and distributed`** to retailers.`"
                ),
                "visualExample": {
                    "sentence": "Once extracted from the quarry, raw clay is crushed on a metal grid prior to being mixed with water.",
                    "highlights": [
                        {"text": "Once extracted from the quarry,", "role": "modifier", "label": "Once+过去分词优雅回扣上一步"},
                        {"text": "raw clay", "role": "subject", "label": "原材料核心主语"},
                        {"text": "is crushed", "role": "verb", "label": "一般现在时被动核心"},
                        {"text": "on a metal grid", "role": "modifier", "label": "图中设备挂件(照图抄词即可)"},
                        {"text": "prior to being mixed with water", "role": "modifier", "label": "被动动名词预告下一步工序"},
                    ],
                    "zhTranslation": "黏土一旦从采石场开采出来，便在金属格栅上被粉碎，随后再与水混合。",
                },
                "quickCheck": {
                    "question": "把 'The tea leaves are withered. Then they are rolled.' 合并成一句 7.5 分跨步衔接句，哪句正确？",
                    "options": [
                        "Once withering, the tea leaves are rolled to release natural enzymes.",
                        "Once withered, rolling machines press the tea leaves to release oil.",
                        "Once withered, the tea leaves are rolled to release natural enzymes.",
                    ],
                    "correctIndex": 2,
                    "why": "Once withered 是『Once the tea leaves are withered』的被动分词省略结构：一要用过去分词 withered 表被动加工，二要确保主句主语仍是 the tea leaves（若主句主语换成 rolling machines 就会造成悬垂分词错误）。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "cyclical",
                "syllables": ["cy", "cli", "cal"],
                "morphemeTip": "cycl(圆环，同 bicycle) + ical(形容词) ➔ 周而复始循环的（对比 linear 线性的，流程图 Overall 定性必用）",
                "phonetic": "/ˈsɪklɪkl/",
                "pos": "adj.",
                "zh": "循环的，周期性的（搭 a cyclical process）",
            },
            {
                "word": "comprise",
                "syllables": ["com", "prise"],
                "morphemeTip": "com(全部) + prise(包含抓住) ➔ 包含、由…组成（及物动词直接跟八个阶段，绝不加 of！）",
                "phonetic": "/kəmˈpraɪz/",
                "pos": "v.",
                "zh": "包含，由…构成（等于 consist of）",
            },
            {
                "word": "extract",
                "syllables": ["ex", "tract"],
                "morphemeTip": "ex(向外) + tract(拉拽，同 tractor 拖拉机) ➔ 从地下开采、从原料中提取（工业流程图第一步高频词）",
                "phonetic": "/ɪkˈstrækt/",
                "pos": "v.",
                "zh": "开采，提取，榨取",
            },
            {
                "word": "purify",
                "syllables": ["pu", "ri", "fy"],
                "morphemeTip": "pur(纯净，同 pure) + i + fy(使…化) ➔ 净化、提纯（水处理/食品/化工过滤工序核心词）",
                "phonetic": "/ˈpjʊərɪfaɪ/",
                "pos": "v.",
                "zh": "净化，提纯",
            },
            {
                "word": "condense",
                "syllables": ["con", "dense"],
                "morphemeTip": "con(聚拢) + dense(密集浓缩) ➔ （气体遇冷）凝结成液滴；浓缩（自然水循环与蒸馏工序必考词）",
                "phonetic": "/kənˈdens/",
                "pos": "v.",
                "zh": "（气体）凝结，冷凝；浓缩",
            },
            {
                "word": "subsequently",
                "syllables": ["sub", "se", "quent", "ly"],
                "morphemeTip": "sub(紧随其后) + sequ(跟随) + ent + ly ➔ 随后，紧接着（彻底替换干瘪的 and then / next！）",
                "phonetic": "/ˈsʌbsɪkwəntli/",
                "pos": "adv.",
                "zh": "随后，紧接着（工序衔接高分副词）",
            },
            {
                "word": "distribute",
                "syllables": ["dis", "trib", "ute"],
                "morphemeTip": "dis(分散到各处) + tribut(分配给予) + e ➔ 分发、配送至零售终端（工业流程图最后一步收尾必用词）",
                "phonetic": "/dɪˈstrɪbjuːt/",
                "pos": "v.",
                "zh": "分发，配送，分销",
            },
        ],
        "microReading": {
            "title": "地热发电与蒸汽冷凝闭环流程（Geothermal Power Generation Process）",
            "segments": [
                {"text": "Overall,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "geothermal electricity generation", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a five-stage", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cyclical", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "cyclical"},
                {"text": "process", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "comprising", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "comprise"},
                {"text": "underground heating and surface turbine rotation.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Initially,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cold water", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purified", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "purify"},
                {"text": "and pumped four kilometres underground,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "where intense heat", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extracted", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "extract"},
                {"text": "from hot rocks.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Subsequently,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "subsequently"},
                {"text": "high-pressure steam", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "drives", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a generator turbine before cooling towers", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "condense", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "condense"},
                {"text": "the vapour,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while clean power is", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "distributed", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "distribute"},
                {"text": "to the national grid.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "总体而言，地热发电是一个包含五个阶段的循环过程，涵盖地下加热与地表涡轮旋转。"
                "首先，冷水经过净化后被泵入地下四公里深处，从炽热岩层中提取高热。"
                "随后，高压蒸汽驱动发电机涡轮运转，接着冷却塔将水蒸气冷凝回水，同时清洁电力被输送至国家电网。"
            ),
            "comprehensionCheck": {
                "question": "这段 61 词流程图范文在衔接与语态上有哪两个可以直接照搬到考场的亮点？",
                "options": [
                    "首句直接罗列地下四公里等具体深度参数，主体段连续使用五个简单短句逐一陈述每一步的人工加工操作",
                    "首句用闭环性质加总步数立住总体段，主体段借工序副词与定语、时间从句将五步融进两句地道复合句",
                    "全程采用第一人称主动语态串联五道发电工序，并在段末补充了地热发电站相比传统燃煤电厂的电价优势",
                ],
                "correctIndex": 1,
                "explanation": "该段首句用 cyclical process comprising... 一句立住宏观闭环框架，主体段用 Initially、where 定语从句、Subsequently 与 before 时间从句精准切换一般现在时被动与主动，零第一人称且零机械流水账。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，该图展示了一个包含七个主要阶段的线性制造流程，始于黏土开采。",
                "grammarHint": "Overall, the diagram illustrates + a linear manufacturing process + comprising... (无 of!) + beginning with...。",
                "chunks": [
                    "overall,",
                    "the diagram illustrates",
                    "a linear manufacturing process",
                    "comprising seven main stages,",
                    "beginning with",
                    "raw clay extraction",
                ],
                "distractorChunks": ["comprising of seven", "began with clay"],
                "fullSentence": "Overall, the diagram illustrates a linear manufacturing process comprising seven main stages, beginning with raw clay extraction.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "回收塑料一旦按颜色分拣并粉碎成碎片，就会被彻底清洗以提纯原料。",
                "grammarHint": "Once + 过去分词并列(sorted by colour and crushed into shreds,) + 原材料主语 + is thoroughly washed + 目的状语。",
                "chunks": [
                    "once sorted by colour",
                    "and crushed into shreds,",
                    "the recycled plastic",
                    "is thoroughly washed",
                    "to purify",
                    "the raw material",
                ],
                "distractorChunks": ["once sorting", "washes thoroughly"],
                "fullSentence": "Once sorted by colour and crushed into shreds, the recycled plastic is thoroughly washed to purify the raw material.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "随后，成品瓶子在被包装并配送到零售超市之前，会贴上产品标签。",
                "grammarHint": "Subsequently, + 被动主句(the finished bottles are labelled) + prior to being packaged and distributed to...。",
                "chunks": [
                    "subsequently,",
                    "the finished bottles",
                    "are labelled",
                    "prior to being",
                    "packaged and distributed",
                    "to retail supermarkets",
                ],
                "distractorChunks": ["prior to package", "are distributing"],
                "fullSentence": "Subsequently, the finished bottles are labelled prior to being packaged and distributed to retail supermarkets.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "自然水循环（主动）与自来水处理（被动）混合流程图衔接",
                "zhChain": ["海洋表层水受热蒸发并在高空遇冷凝结成雨滴", "落入水库的雨水经过多层砂滤池彻底净化", "最终通过市政管网被安全输送至千家万户"],
                "sentenceTemplate": "After rising vapour begins to [0] into rainfall, reservoir water is purified and [1] to urban households.",
                "wordBank": ["condense", "distributed", "demolished", "fluctuated"],
                "expectedSlots": ["condense", "distributed"],
                "fullModelSentence": "After rising vapour begins to condense into rainfall, reservoir water is purified and distributed to urban households.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "consists of eight stages", "paraphrase": "comprises eight stages", "zh": "包含八个阶段", "ruleType": "近义替换"},
                    {"stem": "after that step", "paraphrase": "subsequently", "zh": "随后，紧接着", "ruleType": "学术升级"},
                    {"stem": "before it is packed", "paraphrase": "prior to being packaged", "zh": "在被包装之前", "ruleType": "词性转换"},
                    {"stem": "sent out to shops", "paraphrase": "distributed to retailers", "zh": "配送分发至零售商", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思小作文 流程图 衔接词模板", "Once + 过去分词 流程图造句", "流程图 工业被动 vs 自然循环主动"],
    },
    {
        "lessonId": "L5.6",
        "stageId": "stage_5",
        "order": 46,
        "skillTag": "writing",
        "title": "Task 2 大作文（一）考官四维评分红线与审题防跑题：看穿绝对词、隐含比较与限定词",
        "subtitle": "词句再华丽一旦跑题直接锁死 5.0！90 秒揪出题干里的 the best/only way、rather than 与 mandate 三大隐形地雷",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "完成 6 道剑桥高危跑题大作文题干 3 分钟审题列提纲训练，并掌握政府与城市规划专题核心词伙",
        "slides": [
            {
                "slideId": "L5.6_s1",
                "badge": "致命陷阱 1/3",
                "headline": "绝对词陷阱（the best / the only way）：只顺着夸它有用 = 跑题一半！",
                "explanation": (
                    "剑桥真题最爱埋雷：*Increasing the price of petrol is **the best way** to solve traffic problems.*\n"
                    "- ❌ **5.0 分跑题写法**：全篇只写“涨油价确实能减少开车、保护环境”（忘了回应最高级 **best**！没跟其他办法横向比，怎么证明最佳？）；\n"
                    "- ✅ **7.5 分破题公式**：承认涨油价短期有一点抑制作用，但它治标不治本（`superficial`），扩建平价轨道交通与优化城市规划才是更可行、更综合（`viable and holistic`）的治本之策！"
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
                        "顺着题干全力赞同，用两个主体段分别论证高额罚款与吊销驾照对遏制酒驾超速的显著震慑效果",
                        "彻底否定交通处罚的作用，主张取消一切罚款扣分制度，完全依靠驾驶员的道德自觉来维护秩序",
                        "反驳绝对限定词：承认严罚能有效震慑违规，但指出须配合驾驶培训与道路安全设计才能多维治本",
                    ],
                    "correctIndex": 2,
                    "why": "题干含有绝对词 the only effective way：若只顺着夸严罚有用却不横向对比其他措施，就漏掉了对『唯一性』的回应；而彻底否定处罚又违背常识。承认严罚必要但非唯一、补充教育与基建协同才最无懈可击。",
                },
            },
            {
                "slideId": "L5.6_s2",
                "badge": "隐含比较 2/3",
                "headline": "看到 A rather than B（选 A 而非 B）必须双边同框，漏写 B 直接扣 TR 分！",
                "explanation": (
                    "当题干出现 **`A rather than B`** 或 **`instead of B`**（如 *Museums should be funded by government taxes rather than admission fees*）：\n"
                    "- 考官 TR 评分红线：若只夸 A（政府税收）好，全文只字未提 B（收门票）有什么弊端或补充价值，属于 *addresses the task only partially*（最高 5.5~6.0）；\n"
                    "- 标准解法：让步段点明 B 的局限/短板（`shortcomings`），主力段论证 A 的公共普惠价值远超 B（`outweigh`）。"
                ),
                "visualExample": {
                    "sentence": "Relying on admission fees excludes low-income families, whereas public tax funding ensures equitable cultural access for all citizens.",
                    "highlights": [
                        {"text": "Relying on admission fees", "role": "subject", "label": "正面回应比较项B(收门票)"},
                        {"text": "excludes low-income families,", "role": "object", "label": "指出B的核心弊端"},
                        {"text": "whereas", "role": "signal", "label": "显式横向对比信号"},
                        {"text": "public tax funding ensures equitable cultural access", "role": "modifier", "label": "论证选项A的压倒性优势"},
                    ],
                    "zhTranslation": "依赖门票收费会将低收入家庭拒之门外，而公共税收资助则能确保所有公民平等享有文化资源。",
                },
                "quickCheck": {
                    "question": "题目问 'Should foreign languages be taught in primary school rather than secondary school?'，哪份提纲切题最完整？",
                    "options": [
                        "用两段详细论述掌握外语对未来跨国求职与海外留学的重要价值，呼吁青少年每天坚持练习口语",
                        "横向对比小学阶段的语音模仿优势与中学阶段的课业挤压短板，论证提早引入外语启蒙更为可行",
                        "重点分析小学阶段开设编程与数学逻辑课的紧迫性，论证理科基础对青少年长远职业发展的决定作用",
                    ],
                    "correctIndex": 1,
                    "why": "看到 A rather than B 必须双边同框比较：核心争议不是『学外语有没有用』也不是『外语和理科谁重要』，而是『小学起步 vs 中学起步』两个学段的优劣对比，漏写中学端会直接被判部分切题。",
                },
            },
            {
                "slideId": "L5.6_s3",
                "badge": "范围锁定 3/3",
                "headline": "动笔前 30 秒画圈法：锁死「目标人群 + 细分场景 + 强制程度 mandate」",
                "explanation": (
                    "跑题往往死在一个小限定词上！动笔前用鼠标在题干上圈出三类窄化词：\n"
                    "1. **谁**：`young adults`（别泛写成老少咸宜）；\n"
                    "2. **什么窄场景**：`international tourism`（别举市民周末逛小区公园）；\n"
                    "3. **动作强度**：`schools should mandate unpaid community work`（注意争论焦点是**该不该强制 mandate**，只写“做义工很有爱”没回应“强制”照样偏题！）。"
                ),
                "visualExample": {
                    "sentence": "While volunteering builds empathy, high schools should not mandate unpaid community service for every teenager.",
                    "highlights": [
                        {"text": "While volunteering builds empathy,", "role": "modifier", "label": "承认志愿服务本身价值"},
                        {"text": "high schools", "role": "subject", "label": "施策主体"},
                        {"text": "should not mandate", "role": "verb", "label": "精准回应“该不该强制”"},
                        {"text": "unpaid community service", "role": "object", "label": "核心议题对象"},
                        {"text": "for every teenager", "role": "modifier", "label": "锁定青少年人群"},
                    ],
                    "zhTranslation": "虽然志愿服务能培养同理心，但高中不应强制要求每位青少年参加无偿社区服务。",
                },
                "quickCheck": {
                    "question": "题干讨论 'mandatory unpaid community work in high schools'，以下哪个论点真正击中了『强制（mandatory）』这一靶心？",
                    "options": [
                        "强制摊派无偿时长易把真诚助人异化为凑学分的形式主义，还会挤占高中生繁重的备考与睡眠时间",
                        "参与社区环保清洁与养老院陪护能培养青少年的公民同理心，帮助他们提前接触真实的社会运行场景",
                        "高校毕业生与职场白领周末参与公益慈善活动能拓展人脉视野，并为社区弱势群体提供专业技能援助",
                    ],
                    "correctIndex": 0,
                    "why": "题干同时限定了『高中生（high schools）』与『强制无偿（mandatory unpaid）』：只夸志愿服务有益而未回应『该不该强制一刀切』，或把人群泛化为职场成人，都会导致 TR 扣题度跌落。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "outweigh",
                "syllables": ["out", "weigh"],
                "morphemeTip": "out(超出) + weigh(称重/分量) ➔ 在分量或重要性上压过、大于",
                "phonetic": "/ˌaʊtˈweɪ/",
                "pos": "v.",
                "zh": "（在重要性或益处上）大于，压过",
            },
            {
                "word": "exclusive",
                "syllables": ["ex", "clu", "sive"],
                "morphemeTip": "ex(向外) + clus(关闭) + ive ➔ 把其他办法都排除在外的 ➔ 唯一的、排他的（反驳 only way 神词）",
                "phonetic": "/ɪkˈskluːsɪv/",
                "pos": "adj.",
                "zh": "唯一的，排他的（搭 not an exclusive remedy）",
            },
            {
                "word": "viable",
                "syllables": ["vi", "a", "ble"],
                "morphemeTip": "vi(生命力) + able ➔ 行得通的、切实可行的（替换 workable/good）",
                "phonetic": "/ˈvaɪəbl/",
                "pos": "adj.",
                "zh": "切实可行的（常搭 a viable alternative）",
            },
            {
                "word": "superficial",
                "syllables": ["su", "per", "fi", "cial"],
                "morphemeTip": "super(在表面) + fic(表面) + ial ➔ 只停留在表面的、治标不治本的",
                "phonetic": "/ˌsuːpəˈfɪʃl/",
                "pos": "adj.",
                "zh": "表面的，治标不治本的",
            },
            {
                "word": "holistic",
                "syllables": ["ho", "lis", "tic"],
                "morphemeTip": "hol(整体，同 whole) + istic ➔ 全盘综合的、治本兼顾的（破除单一绝对手段王牌词）",
                "phonetic": "/həˈlɪstɪk/",
                "pos": "adj.",
                "zh": "全面的，综合系统的（搭 a holistic strategy）",
            },
            {
                "word": "mandate",
                "syllables": ["man", "date"],
                "morphemeTip": "man(手) + date(交办命令) ➔ 官方明令规定、强制要求（替换 force/make）",
                "phonetic": "/mænˈdeɪt/",
                "pos": "v.",
                "zh": "强制要求，明令规定",
            },
            {
                "word": "shortcoming",
                "syllables": ["short", "com", "ing"],
                "morphemeTip": "short(短缺) + coming ➔ 不足之处、短板缺点（常复数替换 bad points）",
                "phonetic": "/ˈʃɔːtkʌmɪŋ/",
                "pos": "n.",
                "zh": "缺点，短板，局限性",
            },
        ],
        "microReading": {
            "title": "破除『涨油价治堵最佳』绝对词陷阱（Beyond Fuel Tax Surcharges）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavier fuel taxation", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can curb", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "non-essential driving temporarily,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "treating it as an", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exclusive", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "exclusive"},
                {"text": "remedy", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "offers", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "only a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "superficial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "superficial"},
                {"text": "fix in sprawling cities.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Where suburban commuters lack", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "viable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "viable"},
                {"text": "rail links,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "laws that", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mandate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "mandate"},
                {"text": "punitive fuel surcharges", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "merely burden", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "working households.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "holistic", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "holistic"},
                {"text": "transit plan", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whose civic gains", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "outweigh", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "outweigh"},
                {"text": "initial budget", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "shortcomings", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "shortcoming"},
                {"text": "proves far more effective.", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "尽管提高燃油税能暂时抑制非必要驾车出行，但在扩张型大城市将其视为唯一良方仅能提供治标不治本的权宜之计。"
                "在郊区通勤者缺乏切实可行轨道交通连接的地方，强制征收惩罚性燃油附加费的法规只会加重工薪家庭负担。"
                "因此，一套社会效益远超初期预算短板的综合公交方案要有效得多。"
            ),
            "comprehensionCheck": {
                "question": "这段 56 词高分论证是如何精准击破题干中『the best way』绝对词陷阱的？",
                "options": [
                    "开篇直接否定燃油税对减少私家车出行的任何作用，主张全面取消燃油附加税以减轻郊区家庭生活负担",
                    "用整段篇幅正面列举提高燃油税在削减碳排放与增加财政收入上的双重优势，以此证明加税确实是最优解",
                    "先承认涨税能短期抑制非必要驾驶，再指出缺乏轨道替代时单靠重税只是治标，顺势引出综合公交方案",
                ],
                "correctIndex": 2,
                "explanation": "『退一步承认短期局部有效（curb temporarily）➔ 点出缺乏可行公交替代（viable rail links）时单靠涨税只是治标（superficial fix）➔ 引出综合治本方案（holistic transit plan）』是破解一切 best/only 绝对词题的满分公式。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "提高燃油税仅能提供治标不治本的权宜之计，而扩建平价地铁网络才是更可行的方案。",
                "grammarHint": "动名词主语(Raising fuel taxes) + offers only a superficial fix, + whereas 对比从句(expanding... provides a more viable solution)。",
                "chunks": [
                    "raising fuel taxes",
                    "offers only",
                    "a superficial fix,",
                    "whereas expanding",
                    "affordable metro networks",
                    "provides a more viable solution",
                ],
                "distractorChunks": ["offer superficial", "viably solutions"],
                "fullSentence": "Raising fuel taxes offers only a superficial fix, whereas expanding affordable metro networks provides a more viable solution.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "与其单纯依赖严厉刑罚，政府不如采取将执法与职业培训相结合的综合策略。",
                "grammarHint": "Rather than relying exclusively on..., + 主句(governments should adopt a holistic strategy) + 分词后置修饰(combining... with...)。",
                "chunks": [
                    "rather than",
                    "relying exclusively on",
                    "harsh prison sentences,",
                    "governments should adopt",
                    "a holistic strategy",
                    "combining policing with job training",
                ],
                "distractorChunks": ["rely exclusive", "should adopted"],
                "fullSentence": "Rather than relying exclusively on harsh prison sentences, governments should adopt a holistic strategy combining policing with job training.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "虽然志愿服务能培养同理心，但高中不应强制要求所有青少年参加无偿劳动。",
                "grammarHint": "While 让步从句 + 主句(high schools should not mandate unpaid labour for all teenagers)。",
                "chunks": [
                    "while volunteering",
                    "builds civic empathy,",
                    "high schools",
                    "should not mandate",
                    "unpaid labour",
                    "for all teenagers",
                ],
                "distractorChunks": ["should not mandatory", "but high schools"],
                "fullSentence": "While volunteering builds civic empathy, high schools should not mandate unpaid labour for all teenagers.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大作文『破除单一绝对词 + 权重对比』核心表态句",
                "zhChain": ["承认远程课堂初期存在一些技术磨合短板", "但它能打破城乡壁垒共享顶尖师资", "长期教育普惠收益远超短期局限"],
                "sentenceTemplate": "Despite minor technical [0], the long-term educational equity gains of digital classrooms far [1] these initial drawbacks.",
                "wordBank": ["shortcomings", "outweigh", "superficial", "mandate"],
                "expectedSlots": ["shortcomings", "outweigh"],
                "fullModelSentence": "Despite minor technical shortcomings, the long-term educational equity gains of digital classrooms far outweigh these initial drawbacks.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "only treats surface symptoms", "paraphrase": "offers a superficial fix", "zh": "仅提供治标不治本的权宜之计", "ruleType": "学术升级"},
                    {"stem": "practical and workable", "paraphrase": "viable", "zh": "切实可行的", "ruleType": "近义替换"},
                    {"stem": "comprehensive and all-round", "paraphrase": "holistic", "zh": "全面综合系统的", "ruleType": "学术升级"},
                    {"stem": "officially force schools to", "paraphrase": "mandate schools to", "zh": "强制规定学校去…", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 审题 绝对词陷阱", "rather than 隐含比较审题", "Simon Task 2 审题防跑题"],
    },
    {
        "lessonId": "L5.7",
        "stageId": "stage_5",
        "order": 47,
        "skillTag": "writing",
        "title": "Task 2 大作文（二）告别假大空模板 —— 四步因果推导链与高分推进动词",
        "subtitle": "从「核心论点 ➔ 运作机制(为什么) ➔ 具体结果 ➔ 1 句常识微例」环环咬合，彻底戒掉喊口号与编假数据",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "针对环境能源与城市交通母题独立写出 2 个 95 词四步因果推导主体段，零假统计数据、零空洞口号",
        "slides": [
            {
                "slideId": "L5.7_s1",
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
                    "question": "比较以下三句论证，哪一句完整展现出了 7 分考官最看重的『中间运作机制（Mechanism）』？",
                    "options": [
                        "Eliminating daily commutes frees up two hours per day for staff, allowing regular rest and thus boosting workplace productivity.",
                        "Remote working arrangements are extremely convenient for modern companies, making society happier, wealthier, and more harmonious.",
                        "Firstly, working from home saves office rent; secondly, young employees enjoy it; thirdly, digital tools are very popular today.",
                    ],
                    "correctIndex": 0,
                    "why": "高分因果链必须拆出中间桥梁：『免去通勤 ➔ 每天腾出两小时用于休息锻炼（运作机制） ➔ 提升工作产出效率（结果）』；跳过机制直接喊口号或堆砌 Firstly/Secondly 碎片断言都拿不到 TR 7 分。",
                },
            },
            {
                "slideId": "L5.7_s2",
                "badge": "四句公式 2/3",
                "headline": "前考官 Simon 主体段 4 句话公式（95 词稳如泰山，一辈子不编假数据！）",
                "explanation": (
                    "每个主体段只需严格按这 **4 句话功能槽** 往下填，轻松写满 90~100 词：\n"
                    "1. **Topic Sentence（中心句）**：亮明本段唯一核心分论点；\n"
                    "2. **Mechanism（解释句）**：`This is because...` 解释该措施如何改变人的具体行为或成本；\n"
                    "3. **Result（结果句）**：`Consequently, ... / ..., thereby -ing` 导出对社会或个人的具体影响；\n"
                    "4. **Micro-Example（一句话微距场景例）**：`For instance, ...` 举一个常识性普遍场景（**严禁编造『剑桥调查显示 87.3% 的人…』假统计数据！**）。"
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
                    "question": "在大作文第 4 句举例（For instance）时，雅思考官最认可哪种例子？",
                    "options": [
                        "According to a 2024 Cambridge Institute survey, 93.6% of urban commuters strongly preferred taking subways.",
                        "For instance, congestion charges in major city centres have noticeably reduced weekday private car entries.",
                        "For example, my cousin David bought an electric scooter last Tuesday morning and felt much happier at work.",
                    ],
                    "correctIndex": 1,
                    "why": "雅思考官明确反感捏造虚假百分比调查（如 93.6% survey）以及过于私人琐碎的亲友记叙；像大城市拥堵费减少工作日私家车进城这类普遍、可验证的现实场景例最显学术说服力。",
                },
            },
            {
                "slideId": "L5.7_s3",
                "badge": "推进神词 3/3",
                "headline": "把万能 make/bring 扔进垃圾桶！正负两组推进动词通吃十大母题",
                "explanation": (
                    "因果链要写得地道有力，全靠连接原因和结果的那颗**推进动词**：\n"
                    "- **正向促成三剑客**：`incentivise`（激励某人做）、`foster`（培育好风气/能力）、`alleviate`（缓解痛点负担）；\n"
                    "- **负向恶化双煞**：`exacerbate`（使原本存在的问题雪上加霜）、`erode`（像水土流失一样慢慢侵蚀专注力/公信力/传统纽带）。"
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
                    "question": "想表达“住房成本飙升进一步加剧了大城市的贫富差距”，哪个动词搭配最地道？",
                    "options": [
                        "alleviates urban wealth inequality",
                        "cultivates urban wealth inequality",
                        "exacerbates urban wealth inequality",
                    ],
                    "correctIndex": 2,
                    "why": "exacerbate 专指『使原本存在的负面问题进一步恶化、雪上加霜』；alleviate 意为缓解减轻（方向相反），而 cultivate / foster 多用于培育积极素养或风气，不能搭配负面顽疾。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "alleviate",
                "syllables": ["al", "le", "vi", "ate"],
                "morphemeTip": "al(去) + levi(变轻，同 lever 杠杆) + ate ➔ 把沉重负担撬轻、缓解（替换 solve/reduce 神词）",
                "phonetic": "/əˈliːvieɪt/",
                "pos": "v.",
                "zh": "缓解，减轻（常搭 alleviate congestion / poverty）",
            },
            {
                "word": "foster",
                "syllables": ["fos", "ter"],
                "morphemeTip": "与 food 同源（哺育培养）➔ 培养优良品质、促进积极氛围（替换 develop/make good）",
                "phonetic": "/ˈfɒstə(r)/",
                "pos": "v.",
                "zh": "培养，促进（搭 foster critical thinking / cohesion）",
            },
            {
                "word": "erode",
                "syllables": ["e", "rode"],
                "morphemeTip": "e(掉) + rode(啃噬) ➔ 一点点蚕食、侵蚀（搭配公信力、专注力、家庭纽带）",
                "phonetic": "/ɪˈrəʊd/",
                "pos": "v.",
                "zh": "侵蚀，逐渐削弱",
            },
            {
                "word": "exacerbate",
                "syllables": ["ex", "ac", "er", "bate"],
                "morphemeTip": "ex(彻底) + acerb(尖锐苦涩) + ate ➔ 使负面问题更加恶化、雪上加霜",
                "phonetic": "/ɪɡˈzæsəbeɪt/",
                "pos": "v.",
                "zh": "加剧，使恶化（仅接负面问题宾语）",
            },
            {
                "word": "incentivise",
                "syllables": ["in", "cen", "ti", "vise"],
                "morphemeTip": "incentive(激励机制) + ise ➔ 用经济或政策回报激励某人采取行动",
                "phonetic": "/ɪnˈsentɪvaɪz/",
                "pos": "v.",
                "zh": "激励，鼓励（搭 incentivise firms/citizens to...）",
            },
            {
                "word": "productivity",
                "syllables": ["pro", "duc", "tiv", "i", "ty"],
                "morphemeTip": "product(产出) + iv + ity ➔ 生产效率、工作与学习产出率",
                "phonetic": "/ˌprɒdʌkˈtɪvəti/",
                "pos": "n.",
                "zh": "生产率，工作产出效率",
            },
            {
                "word": "sedentary",
                "syllables": ["sed", "en", "ta", "ry"],
                "morphemeTip": "sed(坐，同 sit) + entary ➔ 久坐不动的、缺乏运动的（健康、科技与职场母题王牌词）",
                "phonetic": "/ˈsedntri/",
                "pos": "adj.",
                "zh": "久坐不动的（常搭 a sedentary lifestyle）",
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
                "question": "分析上面这段 74 词的 7.5 分主体段，它的四句话分别承担了什么论证角色？",
                "options": [
                    "首句立核心论点，次句点出久坐侵蚀精力的痛点机制，第三句推导补贴促锻炼的正向结果，末句举午间瑜伽微例收束",
                    "前两句并列罗列企业补贴健身的财政与税收好处，第三句转折指出中小型公司的预算局限，末句呼吁政府出台强制法规",
                    "首句先引用职场亚健康统计数据引入话题，中间两句对比居家健身与商业健身房优劣，末句才亮出企业补贴的核心主张",
                ],
                "correctIndex": 0,
                "explanation": "该段严格遵循前考官四步因果推导法：Topic Sentence（中心观点）➔ This is because（痛点运作机制）➔ Conversely..., thereby -ing（正向结果推进）➔ For instance（普遍微距实例），层次严密零废话。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "补贴公共交通票价能激励私家车主改乘地铁，从而缓解早晚高峰拥堵。",
                "grammarHint": "动名词单数主语(Subsidising...) + 单三谓语(incentivises sb. to...) + , thereby alleviating... 结果分词。",
                "chunks": [
                    "subsidising public transit fares",
                    "incentivises private motorists",
                    "to switch to",
                    "metro networks,",
                    "thereby alleviating",
                    "peak-hour road congestion",
                ],
                "distractorChunks": ["incentivise motorists", "thereby alleviated"],
                "fullSentence": "Subsidising public transit fares incentivises private motorists to switch to metro networks, thereby alleviating peak-hour road congestion.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "长时间刷算法推荐短视频会加剧久坐习惯，并逐渐侵蚀青少年的专注力。",
                "grammarHint": "不可数主语(Prolonged exposure to...) + 并列单三谓语(exacerbates... and gradually erodes...)。",
                "chunks": [
                    "prolonged exposure to",
                    "short-video algorithms",
                    "exacerbates sedentary habits",
                    "and gradually erodes",
                    "adolescents' capacity",
                    "for deep focus",
                ],
                "distractorChunks": ["fosters sedentary habits", "gradually eroding"],
                "fullSentence": "Prolonged exposure to short-video algorithms exacerbates sedentary habits and gradually erodes adolescents' capacity for deep focus.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "例如，地铁口附近的市政共享单车项目让通勤者能够轻松完成最后一公里出行。",
                "grammarHint": "For instance, + 具象主语(municipal bike-sharing schemes near subway exits) + enable sb. to do...。",
                "chunks": [
                    "for instance,",
                    "municipal bike-sharing schemes",
                    "near subway exits",
                    "enable daily commuters",
                    "to complete last-mile trips",
                    "effortlessly",
                ],
                "distractorChunks": ["87.4% Harvard survey says", "enables commuter"],
                "fullSentence": "For instance, municipal bike-sharing schemes near subway exits enable daily commuters to complete last-mile trips effortlessly.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "校园体育与青少年身心正向因果链",
                "zhChain": ["每天保留一小时户外团体运动课程", "不仅能有效缓解高中生沉重的升学焦虑", "还能在协作对抗中培养珍贵的团队凝聚力"],
                "sentenceTemplate": "Preserving daily outdoor sports classes helps [0] academic anxiety while helping schools [1] teamwork and resilience.",
                "wordBank": ["alleviate", "foster", "exacerbate", "erode"],
                "expectedSlots": ["alleviate", "foster"],
                "fullModelSentence": "Preserving daily outdoor sports classes helps alleviate academic anxiety while helping schools foster teamwork and resilience.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "reduce heavy pressure", "paraphrase": "alleviate the burden", "zh": "缓解沉重负担", "ruleType": "学术升级"},
                    {"stem": "develop positive qualities", "paraphrase": "foster desirable traits", "zh": "培养优良品质", "ruleType": "近义替换"},
                    {"stem": "make a bad crisis worse", "paraphrase": "exacerbate the crisis", "zh": "使危机雪上加霜", "ruleType": "学术升级"},
                    {"stem": "slowly weaken social trust", "paraphrase": "gradually erode social trust", "zh": "逐渐侵蚀社会信任", "ruleType": "近义替换"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 四步因果推导链", "Simon Task 2 四句话主体段", "雅思写作 替换 make 的高分动词"],
    },
    {
        "lessonId": "L5.8",
        "stageId": "stage_5",
        "order": 48,
        "skillTag": "writing",
        "title": "Task 2 大作文（三）题型 1：同意与否 Agree or Disagree —— 坚定倾向与让步反驳术",
        "subtitle": "告别“一半同意一半不同意”骑墙模糊！用「80% 鲜明总立场 + 段内先 Admittedly 退一步再 However 拆穿盲区」稳冲 7.5",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇教育与青年成长主题 Agree or Disagree 大作文，熟练写出段内『先让步再精准反驳』结构",
        "slides": [
            {
                "slideId": "L5.8_s1",
                "badge": "立场铁律 1/3",
                "headline": "To what extent do you agree or disagree? 严禁首段骑墙“各有好坏”！",
                "explanation": (
                    "中国考生最爱在开头写 *Every coin has two sides, so I partly agree and partly disagree*，结果写完考官根本看不出你到底站在哪边，TR 直接被锁死 5.5！\n"
                    "- **7.5 分黄金策略（80% 坚定倾向 + 20% 辩证让步）**：首段第 2 句直接用 **`While I acknowledge that..., I firmly contend that...`** 亮明主心骨，全篇四段首尾一贯！"
                ),
                "visualExample": {
                    "sentence": "While I acknowledge the practical appeal of vocational courses, I firmly contend that universities must cultivate broad critical thinking.",
                    "highlights": [
                        {"text": "While I acknowledge", "role": "signal", "label": "20%辩证让步壳(显客观不偏激)"},
                        {"text": "the practical appeal of vocational courses,", "role": "object", "label": "承认对方局部合理性"},
                        {"text": "I firmly contend", "role": "verb", "label": "80%鲜明核心立场(一锤定音)"},
                        {"text": "that universities must cultivate broad critical thinking", "role": "object", "label": "全文统领主论点"},
                    ],
                    "zhTranslation": "尽管我承认职业课程的实用吸引力，但我坚定主张大学必须培养广泛的批判性思维。",
                },
                "quickCheck": {
                    "question": "遇到 'To what extent do you agree or disagree?' 时，哪种开头最符合 7+ 分『presents a clear position throughout』的要求？",
                    "options": [
                        "This issue has sparked heated public debate recently, and different groups hold different opinions that will be explored below.",
                        "While I acknowledge that online tools offer convenient shortcuts, I firmly contend that classroom teachers remain indispensable.",
                        "Every coin has two sides, so I equally agree and disagree with online learning because both approaches bring pros and cons.",
                    ],
                    "correctIndex": 1,
                    "why": "Agree/Disagree 题型要求从首段起就亮明清晰一贯的立场：『While I acknowledge..., I firmly contend...』既体现辩证视野又第一时间立住核心倾向；空洞套话不表态或对半骑墙都会把 TR 锁在 5.5~6.0。",
                },
            },
            {
                "slideId": "L5.8_s2",
                "badge": "段内反杀 2/3",
                "headline": "让步段精髓：不要只夸对手！退一步后立刻在段内用「However... overlooks」拆台",
                "explanation": (
                    "很多人第 2 段写 `Admittedly,` 把反方夸得天花乱坠就分段了——考官读完第 2 段会觉得“你这不是挺同意反方的吗”！\n"
                    "- **高手段内闭环（先退一步 ➔ 立刻拆穿前提漏洞）**：\n"
                    "  ① `Admittedly,` 承认反方在**短期或窄范围**确实成立（2 句）；\n"
                    "  ② **`However, this short-sighted view overlooks the fact that...`**（然而这种短视观点忽视了…）当场把话锋扳回己方立场（2 句）！"
                ),
                "visualExample": {
                    "sentence": "Admittedly, narrow job training accelerates initial employment; however, this view overlooks how rapidly single technical skills become outdated.",
                    "highlights": [
                        {"text": "Admittedly,", "role": "signal", "label": "退一步承认对方短期好处"},
                        {"text": "narrow job training accelerates initial employment;", "role": "modifier", "label": "让步分句"},
                        {"text": "however, this view", "role": "subject", "label": "段内当场反戈一击!"},
                        {"text": "overlooks", "role": "verb", "label": "7.5分反驳核心动词(忽视了)"},
                        {"text": "how rapidly single technical skills become outdated", "role": "object", "label": "直击对方致命前提盲区"},
                    ],
                    "zhTranslation": "诚然，窄口径的职业培训能加快初次就业；然而，这种观点忽视了单一技术技能过时淘汰的速度有多快。",
                },
                "quickCheck": {
                    "question": "为什么在 Agree/Disagree 题型的让步段末尾加上一句 'However, this argument overlooks...' 能让逻辑分（TR & CC）暴涨？",
                    "options": [
                        "能把单边立场悄悄切换为双边中立讨论，让考官看到正反双方论据权重完全相等、不存在任何主观倾向偏差",
                        "可以在不展开任何因果解释的情况下快速凑够段落字数，并用转折连词直接替代第三段的核心正面分论点",
                        "在承认反方局部合理后当场拆穿其前提盲区，把话锋稳稳扳回主立场，避免让步段与主力段前后自相矛盾",
                    ],
                    "correctIndex": 2,
                    "why": "段内『先退一步承认短期合理（Admittedly）➔ 立刻指出其忽视的长远盲区（However, this view overlooks...）』构成完整的让步反驳闭环，彻底消除整段夸完反方导致的立场摇摆。",
                },
            },
            {
                "slideId": "L5.8_s3",
                "badge": "主力与收束 3/3",
                "headline": "第 3 段纵深立核心（prerequisite / indispensable），第 4 段 35 词干净收官",
                "explanation": (
                    "在让步反驳段拆完对方台之后，第 3 段（主力段）用 `Furthermore, / More importantly,` 正面立起己方不可替代的核心支柱：\n"
                    "- 善用定海神针词伙：**`remains an indispensable prerequisite for...`**（依然是…不可或缺的先决条件）；\n"
                    "- 第 4 段结论只用 1 句话（`In conclusion, although..., I maintain that...`）换词收束，**绝不节外生枝提新论点**！"
                ),
                "visualExample": {
                    "sentence": "In conclusion, although automated software boosts speed, rigorous human judgement remains an indispensable prerequisite for ethical decision-making.",
                    "highlights": [
                        {"text": "In conclusion,", "role": "signal", "label": "结论段唯一标准路标"},
                        {"text": "although automated software boosts speed,", "role": "modifier", "label": "浓缩回扣第2段让步点"},
                        {"text": "rigorous human judgement", "role": "subject", "label": "核心主张主语"},
                        {"text": "remains", "role": "verb", "label": "系动词"},
                        {"text": "an indispensable prerequisite for ethical decision-making", "role": "object", "label": "高分定性词伙重申立场"},
                    ],
                    "zhTranslation": "总之，尽管自动化软件提升了速度，但严谨的人类判断力依然是伦理决策不可或缺的先决条件。",
                },
                "quickCheck": {
                    "question": "写大作文结论段（第 4 段）时，以下哪种写法属于考场大忌？",
                    "options": [
                        "突然抛出前文从未论证过的全新分论点，或用感叹号祈使句喊口号呼吁全社会携手共创美好明天",
                        "以结论连接词起手，用一到两句话对前文的辩证让步面与己方核心主立场做同义换词重申与收束",
                        "将结论段篇幅精简控制在三十五词左右，把充裕时间留给主体段因果链延展与交卷前语法复查",
                    ],
                    "correctIndex": 0,
                    "why": "结论段职责是用 In conclusion 起手同义重申全文裁决（30~40 词即可）；在结尾节外生枝抛出新分论点会破坏文章结构闭环，而感叹号祈使句喊口号属于非学术演讲腔，雅思考官极为排斥。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "acknowledge",
                "syllables": ["ac", "knowl", "edge"],
                "morphemeTip": "ac + knowledge(认知知道) ➔ 客观承认（某事实或反方局部合理性，首段让步从句首选动词）",
                "phonetic": "/əkˈnɒlɪdʒ/",
                "pos": "v.",
                "zh": "承认，认可（常搭 While I acknowledge...）",
            },
            {
                "word": "contend",
                "syllables": ["con", "tend"],
                "morphemeTip": "con(全力) + tend(伸展主张) ➔ 坚定主张、认为（彻底替换烂大街的 I think that！）",
                "phonetic": "/kənˈtend/",
                "pos": "v.",
                "zh": "主张，坚定认为（搭 I firmly contend that...）",
            },
            {
                "word": "admittedly",
                "syllables": ["ad", "mit", "ted", "ly"],
                "morphemeTip": "admit(承认) + ted + ly(评注副词) ➔ 诚然，不可否认的是（第 2 段让步起手黄金词）",
                "phonetic": "/ədˈmɪtɪdli/",
                "pos": "adv.",
                "zh": "诚然，不可否认（句首让步标志）",
            },
            {
                "word": "overlook",
                "syllables": ["o", "ver", "look"],
                "morphemeTip": "over(从上面越过没看见) + look ➔ 忽视、漏掉了关键事实（段内反驳对方漏洞神词：this view overlooks...）",
                "phonetic": "/ˌəʊvəˈlʊk/",
                "pos": "v.",
                "zh": "忽视，未注意到",
            },
            {
                "word": "indispensable",
                "syllables": ["in", "dis", "pen", "sa", "ble"],
                "morphemeTip": "in(不) + dispens(免除省掉) + able ➔ 绝对省不掉的、不可或缺的（替换 very important）",
                "phonetic": "/ˌɪndɪˈspensəbl/",
                "pos": "adj.",
                "zh": "不可或缺的，必不可少的",
            },
            {
                "word": "prerequisite",
                "syllables": ["pre", "req", "ui", "site"],
                "morphemeTip": "pre(预先) + requis(需要) + ite ➔ 必备的先决条件、前提（听力与大作文双科高分词，搭 for）",
                "phonetic": "/ˌpriːˈrekwɪzɪt/",
                "pos": "n.",
                "zh": "先决条件，前提（搭 a prerequisite for...）",
            },
            {
                "word": "cultivate",
                "syllables": ["cul", "ti", "vate"],
                "morphemeTip": "cult(耕作培育，同 culture) + ivate ➔ 悉心培养（素养、独立思考或习惯，教育母题王牌动词）",
                "phonetic": "/ˈkʌltɪveɪt/",
                "pos": "v.",
                "zh": "培养，陶冶（搭 cultivate critical thinking）",
            },
        ],
        "microReading": {
            "title": "大学通识素养 vs 窄化职业技能让步反驳段（University Purpose Refutation）",
            "segments": [
                {"text": "Admittedly,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "admittedly"},
                {"text": "we must", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "acknowledge", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "acknowledge"},
                {"text": "that job-oriented coding or accounting modules", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "help", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "graduates secure entry-level positions quickly.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "However,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "this utilitarian view", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overlooks", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overlook"},
                {"text": "how swiftly artificial intelligence automates routine technical tasks.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Therefore, I", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contend", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contend"},
                {"text": "that universities", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should primarily", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cultivate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "cultivate"},
                {"text": "analytical reasoning and ethical judgement,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which remain an", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "indispensable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "indispensable"},
                {"text": "prerequisite", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "prerequisite"},
                {"text": "for lifelong career adaptability.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "诚然，我们必须承认以就业为导向的编程或会计课程能帮助毕业生迅速获得初级岗位。"
                "然而，这种功利主义观点忽视了人工智能以多快的速度将常规技术工作自动化。"
                "因此，我主张大学应主要培养分析推理与伦理判断力，这依然是终身职业适应力不可或缺的先决条件。"
            ),
            "comprehensionCheck": {
                "question": "这段 58 词让步反驳范段是如何做到『承认了对方优点，却一点没削弱自己立场』的？",
                "options": [
                    "前半段全力肯定编程与会计课程的长期核心地位，后半段再建议大学将通识推理课作为课外选修课补充，实现五五开折中",
                    "先将职业课的优势限定在初级岗位求职，随即点出该功利视角忽视了人工智能淘汰单一技能的速度，顺势立住通识素养",
                    "开篇直接否定职业技能训练对毕业生就业的任何现实帮助，转而用整段篇幅单纯回顾哲学与伦理学课程的西方学术渊源",
                ],
                "correctIndex": 1,
                "explanation": "先给反方论点套上『短期初级岗位（entry-level positions）』的窄边界，再用 AI 自动化淘汰常规技能的长远变局（overlooks）拆穿其局限，顺势拔高终身适应力（prerequisite），辩证深度直达高分档。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管我承认职业培训的实用价值，但我坚定主张大学必须培养独立思考能力。",
                "grammarHint": "While I acknowledge + 名词短语, + 主句(I firmly contend that universities must cultivate...)。",
                "chunks": [
                    "while I acknowledge",
                    "the practical value of",
                    "vocational training,",
                    "I firmly contend that",
                    "universities must cultivate",
                    "independent critical thinking",
                ],
                "distractorChunks": ["but I contend", "cultivating independent"],
                "fullSentence": "While I acknowledge the practical value of vocational training, I firmly contend that universities must cultivate independent critical thinking.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "诚然，窄口径技能课程能加速初次就业；然而，这一观点忽视了单一技术过时的速度。",
                "grammarHint": "Admittedly, 主句1; + however, this view overlooks + how rapidly 从句（注意分号连接两个独立句，绝不用逗号粘连！）。",
                "chunks": [
                    "admittedly,",
                    "narrow skill courses",
                    "accelerate initial employment;",
                    "however, this view",
                    "overlooks how rapidly",
                    "single technologies become outdated",
                ],
                "distractorChunks": ["overlooks how rapid", "however this view,"],
                "fullSentence": "Admittedly, narrow skill courses accelerate initial employment; however, this view overlooks how rapidly single technologies become outdated.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总之，尽管线上工具提供了便捷捷径，面对面的教师指导依然是深度学习不可或缺的前提。",
                "grammarHint": "In conclusion, although 从句, + 主语 + remains an indispensable prerequisite for deep learning。",
                "chunks": [
                    "in conclusion,",
                    "although online tools",
                    "offer convenient shortcuts,",
                    "face-to-face teacher mentorship",
                    "remains an indispensable",
                    "prerequisite for deep learning",
                ],
                "distractorChunks": ["remains indispensably", "prerequisite to deeply"],
                "fullSentence": "In conclusion, although online tools offer convenient shortcuts, face-to-face teacher mentorship remains an indispensable prerequisite for deep learning.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "Agree/Disagree『先退一步承认 ➔ 当场拆穿盲区』辩证反驳链",
                "zhChain": ["诚然全天候监控摄像头能有效震慑街头轻微盗窃", "然而盲目扩大监控的主张忽视了公民隐私泄露风险", "清晰的法律边界依然是现代治理不可或缺的前提"],
                "sentenceTemplate": "[0], blanket street surveillance deters petty theft; however, this argument [1] the severe risks of personal data abuse.",
                "wordBank": ["Admittedly", "overlooks", "Conversely", "cultivates"],
                "expectedSlots": ["Admittedly", "overlooks"],
                "fullModelSentence": "Admittedly, blanket street surveillance deters petty theft; however, this argument overlooks the severe risks of personal data abuse.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "I strongly believe that", "paraphrase": "I firmly contend that", "zh": "我坚定主张…", "ruleType": "学术升级"},
                    {"stem": "fails to notice", "paraphrase": "overlooks", "zh": "忽视了，未考虑到", "ruleType": "近义替换"},
                    {"stem": "impossible to do without", "paraphrase": "indispensable", "zh": "不可或缺的", "ruleType": "释义改写"},
                    {"stem": "required prior condition", "paraphrase": "prerequisite", "zh": "先决条件，必备前提", "ruleType": "近义替换"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Agree or Disagree 四段式", "段内让步反驳 Admittedly However", "To what extent 立场怎么写"],
    },
    {
        "lessonId": "L5.9",
        "stageId": "stage_5",
        "order": 49,
        "skillTag": "writing",
        "title": "Task 2 大作文（四）题型 2：双边讨论 Discuss Both Views —— 客观归因与清晰个人立场",
        "subtitle": "千万别把“讨论甲方段”写成“痛骂甲方段”！用「Proponents maintain that... 客观归因壳」公允呈现双方并盖章己见",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇科技 AI 与远程办公主题 Discuss Both Views 大作文，确保正反双方均用第三方归因客观展开",
        "slides": [
            {
                "slideId": "L5.9_s1",
                "badge": "双边铁律 1/3",
                "headline": "Discuss both views 头号死穴：在第 2 段刚提一句甲方，就立刻开始骂甲方蠢！",
                "explanation": (
                    "审清指令：*Discuss **both** these views **and** give your own opinion.* 这跟 Agree/Disagree 有本质区别：\n"
                    "- 在双边讨论题中，考官要求你**公允解释为什么社会上有一群聪明人支持甲方、另一群人支持乙方**！\n"
                    "- ❌ **违规写法**：第 2 段写“有人认为应该保护老建筑，但他们大错特错，老建筑又破又占地方”（你全篇都在输出乙方，根本没 Discuss 甲方的合理性，TR 最多 5.5！）。"
                ),
                "visualExample": {
                    "sentence": "Proponents of historic preservation maintain that heritage buildings anchor civic identity and attract sustainable cultural tourism.",
                    "highlights": [
                        {"text": "Proponents of historic preservation", "role": "subject", "label": "第三方客观归因主语(支持者)"},
                        {"text": "maintain", "role": "verb", "label": "客观引述动词(主张/认为)"},
                        {"text": "that heritage buildings anchor civic identity", "role": "object", "label": "公允解释甲方的核心道理1"},
                        {"text": "and attract sustainable cultural tourism", "role": "modifier", "label": "公允解释甲方的核心道理2"},
                    ],
                    "zhTranslation": "历史建筑保护的支持者认为，遗产建筑承载着城市文化认同，并能吸引可持续的文化旅游。",
                },
                "quickCheck": {
                    "question": "双边讨论题：甲方认为『动物园残忍应关闭』，乙方认为『动物园有助保育』，你支持乙方。第 2 段（写甲方）应该怎么写？",
                    "options": [
                        "刚提半句有人主张关闭动物园，就立刻用整段篇幅批驳这种想法极端偏激、完全无视现代繁育中心对濒危物种保育的科研贡献",
                        "直接以第一人称口径断言动物园必须立即关停，等到第三段再改用第一人称断言动物园理应继续扩建，让两段立场正面相撞",
                        "用第三方反对者归因句站在动保者视角，公允阐明为何他们担忧狭小笼舍剥夺野生天性、引发圈养动物心理压力的合理顾虑",
                    ],
                    "correctIndex": 2,
                    "why": "双边讨论要求公允探讨双方各自成立的逻辑依据：用 Critics of zoos argue that... 站在第三方视角把甲方的合理顾虑讲透，既履行了 Discuss View A 的评分要求，又不会与后文支持乙方的个人立场打架。",
                },
            },
            {
                "slideId": "L5.9_s2",
                "badge": "归因外壳 2/3",
                "headline": "四大「第三方客观归因壳」：把双方道理讲透却绝不精神分裂！",
                "explanation": (
                    "为什么新手写双边讨论像“左右互搏精神分裂”（第 2 段说远程办公好，第 3 段说远程办公坏，都是以自己的口吻说的）？因为漏了**归因主语**！\n"
                    "- **第 2 段（转述你不倾向的那一方）**：`On the one hand, proponents / advocates of X argue that...` + `From their perspective, ...`\n"
                    "- **第 3 段（转述你支持的那一方并顺势接己见）**：`On the other hand, those skeptical of X point out that... — a view I find far more convincing.`"
                ),
                "visualExample": {
                    "sentence": "Conversely, those skeptical of permanent remote work argue that spontaneous office collaboration sparks vital innovation.",
                    "highlights": [
                        {"text": "Conversely,", "role": "signal", "label": "切换到乙方视角"},
                        {"text": "those skeptical of permanent remote work", "role": "subject", "label": "乙方客观归因主语"},
                        {"text": "argue", "role": "verb", "label": "引述动词"},
                        {"text": "that spontaneous office collaboration", "role": "object", "label": "乙方核心机制"},
                        {"text": "sparks vital innovation", "role": "modifier", "label": "乙方正向结果"},
                    ],
                    "zhTranslation": "相反，对永久远程办公持怀疑态度的人认为，办公室里即兴的面对面协作能激发关键创新。",
                },
                "quickCheck": {
                    "question": "在双边讨论第 2 段转述甲方观点时，使用 'Advocates of free university tuition maintain that...' 的最大好处是什么？",
                    "options": [
                        "用第三方归因壳把某群体的看法与作者本人裁决清晰剥离，防止上下两段都以第一人称发言而造成立场左右互搏",
                        "用权威学术引语替代具体的因果机制推导，使作者无需在结尾段额外给出个人明确倾向也能自然拿满写作任务分",
                        "暗示考官该群体的主张完全正确且无懈可击，从而在第二段提前锁定全文最终结论，省去第三段对另一方观点的展开",
                    ],
                    "correctIndex": 0,
                    "why": "客观归因（Advocates / Proponents maintain that...）能把『社会某方的论据』与『我（I）的最终裁决』明确区分开来，避免两段自相矛盾，为后文亮出个人立场留出清晰空间。",
                },
            },
            {
                "slideId": "L5.9_s3",
                "badge": "立住己见 3/3",
                "headline": "Give your own opinion 绝不能藏着掖着！在首尾用「reconcile / safeguard」亮出高维裁决",
                "explanation": (
                    "双边讨论还有一半考生死在**只客观当裁判转述了双方，全文却没写 `In my view / I believe`（漏掉 give your own opinion！）**。\n"
                    "- **首段末句 + 结论段首句双保险亮立场**：\n"
                    "  你可以明确站乙方（`I side with the latter view because...`），也可以给出高维融合方案（`In my opinion, the optimal policy is to reconcile both priorities by...` 兼顾调和双方核心诉求）！"
                ),
                "visualExample": {
                    "sentence": "In my view, hybrid schedules best reconcile both priorities by safeguarding team collaboration without sacrificing personal autonomy.",
                    "highlights": [
                        {"text": "In my view,", "role": "signal", "label": "显式亮明个人观点标志(必写!)"},
                        {"text": "hybrid schedules", "role": "subject", "label": "高维调和方案主语"},
                        {"text": "best reconcile", "role": "verb", "label": "7.5分核心动词(调和兼顾)"},
                        {"text": "both priorities", "role": "object", "label": "回应正反双方诉求"},
                        {"text": "by safeguarding team collaboration without sacrificing personal autonomy", "role": "modifier", "label": "同时收拢两段关键词"},
                    ],
                    "zhTranslation": "在我看来，混合办公制度通过在不牺牲个人自主权的前提下保障团队协作，最能调和双方诉求。",
                },
                "quickCheck": {
                    "question": "在 Discuss both views and give your own opinion 作文中，个人观点（your own opinion）应该出现在哪里最稳妥？",
                    "options": [
                        "首段与结论段均保持中立不直接表态，把个人倾向隐含在两段字数多少的细微差别里，留给考官自行体会作者偏向哪一方",
                        "在首段末句简要预示个人倾向，并在第四段结论用鲜明第一人称标记总结裁决，保持紧凑四段式避免第五段超时写不完",
                        "在第一段开头先只宣布个人结论，第二三四段全部用来反复强化自己支持的那一方，对另一方观点仅在结尾顺带提半句",
                    ],
                    "correctIndex": 1,
                    "why": "四段式（首段引双边+预示倾向 ➔ 第2段公允论甲方 ➔ 第3段论乙方 ➔ 第4段用 In my view / In my opinion 总结裁决）无需多开冗长第五段，40 分钟内结构最均衡且个人立场一目了然。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "proponent",
                "syllables": ["pro", "po", "nent"],
                "morphemeTip": "pro(向前支持) + pon(放置提出) + ent(人) ➔ 某政策或观点的支持者、倡导者（替换 some people 第一神词，搭 of）",
                "phonetic": "/prəˈpəʊnənt/",
                "pos": "n.",
                "zh": "支持者，倡导者（常搭 proponents of...）",
            },
            {
                "word": "advocate",
                "syllables": ["ad", "vo", "cate"],
                "morphemeTip": "ad(向) + voc(发声呼吁，同 voice) + ate ➔ 拥护者（n.）；公开主张、提倡（v.）",
                "phonetic": "/ˈædvəkət/",
                "pos": "n.",
                "zh": "拥护者，提倡者；v. 提倡",
            },
            {
                "word": "skeptical",
                "syllables": ["skep", "ti", "cal"],
                "morphemeTip": "skept(审视质疑) + ical ➔ 持怀疑态度的（引出反方关切高雅表达：those skeptical of...）",
                "phonetic": "/ˈskeptɪkl/",
                "pos": "adj.",
                "zh": "持怀疑态度的（搭 be skeptical of/about）",
            },
            {
                "word": "autonomy",
                "syllables": ["au", "ton", "o", "my"],
                "morphemeTip": "auto(自己) + nomy(法则管理) ➔ 自主权、个人独立支配权（职场办公、青少年教育与AI母题高频词）",
                "phonetic": "/ɔːˈtɒnəmi/",
                "pos": "n.",
                "zh": "自主权，自主性",
            },
            {
                "word": "collaboration",
                "syllables": ["col", "lab", "o", "ra", "tion"],
                "morphemeTip": "col(共同) + labor(劳动工作) + ation ➔ 协同合作、团队协作（替换 working together）",
                "phonetic": "/kəˌlæbəˈreɪʃn/",
                "pos": "n.",
                "zh": "协作，合作",
            },
            {
                "word": "reconcile",
                "syllables": ["rec", "on", "cile"],
                "morphemeTip": "re(重新) + concil(召集调停，同 council) + e ➔ 调和、使两种看似冲突的需求和谐并存（双边题结论王炸动词）",
                "phonetic": "/ˈrekənsaɪl/",
                "pos": "v.",
                "zh": "调和，兼顾平衡（常搭 reconcile A with B / both priorities）",
            },
            {
                "word": "safeguard",
                "syllables": ["safe", "guard"],
                "morphemeTip": "safe(安全) + guard(守护) ➔ 捍卫、保障（公共利益、隐私、文化传承，替换 protect）",
                "phonetic": "/ˈseɪfɡɑːd/",
                "pos": "v.",
                "zh": "保障，捍卫，维护",
            },
        ],
        "microReading": {
            "title": "居家办公自由 vs 坐班协作双边讨论与裁决（Remote Work vs Office Debate）",
            "segments": [
                {"text": "On the one hand,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proponents", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "proponent"},
                {"text": "of remote work", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "argue", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that flexible schedules grant employees greater", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "autonomy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "autonomy"},
                {"text": "while cutting exhausting commutes.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Conversely,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "managers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "skeptical", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "skeptical"},
                {"text": "of home working,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "alongside", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advocates", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "advocate"},
                {"text": "of traditional offices,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stress", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "that daily face-to-face", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collaboration", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "collaboration"},
                {"text": "accelerates junior mentorship.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In my view,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hybrid models", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "best", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reconcile", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "reconcile"},
                {"text": "both needs by", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "safeguarding", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "safeguard"},
                {"text": "team cohesion without sacrificing family wellbeing.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "一方面，远程办公的支持者认为，弹性时间表赋予了员工更大的自主权，同时省去了疲惫的通勤。"
                "相反，对居家办公持怀疑态度的管理者以及传统办公室的拥护者强调，日常面对面协作能加速对新人的指导。"
                "在我看来，混合办公模式通过在不牺牲家庭福祉的前提下保障团队凝聚力，最能调和这两种需求。"
            ),
            "comprehensionCheck": {
                "question": "这段 60 词浓缩示范是如何完美满足『Discuss both views AND give your own opinion』三项评分指令的？",
                "options": [
                    "前两句全部用第一人称交替夸赞居家办公与传统坐班的各自长处，末句改用被动语态总结企业应按行业预算自行决定办公形式",
                    "开篇先用整段篇幅批驳远程办公导致新人培养彻底停滞，仅在最后半句顺带承认弹性时间对通勤较远的员工有一点表面便利",
                    "首句借支持者归因阐明远程自主优势，次句借传统派归因点出坐班带教价值，末句用个人视角标记给出混合办公融合裁决",
                ],
                "correctIndex": 2,
                "explanation": "范段第一句用 proponents 客观讲清甲方道理，第二句用 skeptical / advocates 客观讲清乙方道理，第三句用 In my view + reconcile 鲜明给出作者裁决，三项评分指令无一遗漏。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "远程办公的支持者认为，弹性时间表赋予了员工更大的自主权并省去了通勤。",
                "grammarHint": "第三方归因主语(Proponents of remote working) + maintain that + 宾语从句(flexible schedules grant employees greater autonomy...)。",
                "chunks": [
                    "proponents of",
                    "remote working",
                    "maintain that",
                    "flexible schedules grant",
                    "employees greater autonomy",
                    "and eliminate daily commutes",
                ],
                "distractorChunks": ["proponents for", "grants employee"],
                "fullSentence": "Proponents of remote working maintain that flexible schedules grant employees greater autonomy and eliminate daily commutes.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "相反，传统办公室的拥护者强调，即兴的面对面协作能激发团队创新。",
                "grammarHint": "Conversely, + advocates of traditional offices + stress that + 宾语从句(spontaneous face-to-face collaboration sparks...)。",
                "chunks": [
                    "conversely,",
                    "advocates of",
                    "traditional offices",
                    "stress that",
                    "spontaneous face-to-face collaboration",
                    "sparks team innovation",
                ],
                "distractorChunks": ["advocates to", "sparking team innovation"],
                "fullSentence": "Conversely, advocates of traditional offices stress that spontaneous face-to-face collaboration sparks team innovation.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在我看来，混合办公模式通过兼顾团队凝聚力与个人自主权，最能调和双方诉求。",
                "grammarHint": "In my view, + hybrid work models + best reconcile both priorities + by safeguarding...。",
                "chunks": [
                    "in my view,",
                    "hybrid work models",
                    "best reconcile",
                    "both priorities",
                    "by safeguarding team cohesion",
                    "and personal autonomy",
                ],
                "distractorChunks": ["reconciles both", "by safeguard"],
                "fullSentence": "In my view, hybrid work models best reconcile both priorities by safeguarding team cohesion and personal autonomy.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "双边讨论『经济发展 vs 遗产保护』归因与调和立场",
                "zhChain": ["一方面部分城市规划者对保留破旧老街区的高昂维护费持怀疑态度", "另一方面文化遗产拥护者强调古建筑承载着独特的城市历史记忆", "我认为适度改造老建筑内部设施能最有效地调和商业活力与遗产保护"],
                "sentenceTemplate": "While some planners remain [0] of costly preservation, adaptive reuse projects can [1] urban growth with cultural heritage.",
                "wordBank": ["skeptical", "reconcile", "sedentary", "plummet"],
                "expectedSlots": ["skeptical", "reconcile"],
                "fullModelSentence": "While some planners remain skeptical of costly preservation, adaptive reuse projects can reconcile urban growth with cultural heritage.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "people who support", "paraphrase": "proponents of", "zh": "…的支持者/倡导者", "ruleType": "学术升级"},
                    {"stem": "freedom to manage oneself", "paraphrase": "personal autonomy", "zh": "个人自主权", "ruleType": "近义替换"},
                    {"stem": "working closely together", "paraphrase": "collaboration", "zh": "协同合作，团队协作", "ruleType": "词性转换"},
                    {"stem": "harmonise two competing goals", "paraphrase": "reconcile both priorities", "zh": "调和兼顾双重诉求", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Discuss both views 结构", "Proponents Advocates 客观归因句型", "双边讨论 个人观点写在哪"],
    },
    {
        "lessonId": "L5.10",
        "stageId": "stage_5",
        "order": 50,
        "skillTag": "writing",
        "title": "Task 2 大作文（五）题型 3：利弊权重 Advantages Outweigh Disadvantages —— 显式比轻重",
        "subtitle": "只列一段利一段弊却不比轻重 = 最多 6.0！掌握「次要弊端可控可规避 vs 结构性红利压倒一切」显式称重法",
        "estimatedMinutes": 35,
        "practiceMinutes": 90,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇经济消费与全球化主题利弊权重题，在段首过渡句与结论段显式写出权重碾压逻辑",
        "slides": [
            {
                "slideId": "L5.10_s1",
                "badge": "显式称重 1/3",
                "headline": "考官不是问“有没有利弊”，而是问“放在天平上谁压倒谁”！",
                "explanation": (
                    "面对 *Do the advantages of this trend **outweigh** the disadvantages?*：\n"
                    "- ❌ **6.0 分平铺直叙**：第 2 段写两条好处，第 3 段写两条坏处，两段写得一样重，直到最后一句才突然冒出一句“所以利大于弊”（毫无权重说服力！）；\n"
                    "- ✅ **7.5 分天平倾斜法**：在**第 2 段（次要面）结束时就给它“减重”**，在**第 3 段（主导面）开头就给它“加码碾压”**，让天平倾斜的过程肉眼可见！"
                ),
                "visualExample": {
                    "sentence": "Although cashless payments entail transitional risks for elderly citizens, these drawbacks remain entirely manageable through community support.",
                    "highlights": [
                        {"text": "Although cashless payments entail transitional risks", "role": "modifier", "label": "承认确实伴随过渡期弊端"},
                        {"text": "these drawbacks", "role": "subject", "label": "指代回扣前述风险"},
                        {"text": "remain entirely manageable", "role": "verb", "label": "天平减重法:定性为完全可控!"},
                        {"text": "through community support", "role": "modifier", "label": "点出简单化解途径"},
                    ],
                    "zhTranslation": "尽管无现金支付给老年公民带来了过渡期风险，但通过社区帮扶，这些弊端完全是可控可化解的。",
                },
                "quickCheck": {
                    "question": "在 Advantages outweigh disadvantages 题型中，你准备主张『利大于弊』，那么两个主体段的先后顺序怎么排最顺？",
                    "options": [
                        "第 2 段先写次要弊端并定性为短期可控，第 3 段再浓墨重彩论证压倒性的长远优势，顺势衔接结论段",
                        "第 2 段先写核心优势，第 3 段再用同等篇幅把弊端描写得极其严重且难以克服，最后在结论段硬转利大于弊",
                        "第 2 段与第 3 段全部用来列举不同维度的积极好处，全文对潜在弊端只字不提，以此凸显优势的主导地位",
                    ],
                    "correctIndex": 0,
                    "why": "英语议论文遵循后置重心原则（End-weight Principle）：先抑后扬（第 2 段承认弊端但定性为短期可控 ➔ 第 3 段深挖不可替代的核心红利 ➔ 第 4 段顺势总结利远大于弊），天平倾斜感最自然。",
                },
            },
            {
                "slideId": "L5.10_s2",
                "badge": "碾压过渡句 2/3",
                "headline": "第 3 段段首黄金过渡句：用 overshadow / pale in comparison 直接拉开量级差距",
                "explanation": (
                    "从第 2 段（弊端）切入第 3 段（优势）时，千万别只写一个冷冰冰的 `On the other hand,`！用这句**显式比轻重过渡句**，考官一眼看到 TR 7.5+ 的信号：\n"
                    "- **`Nevertheless, these manageable drawbacks are heavily overshadowed by the transformative benefits of...`**（然而，与…带来的变革性红利相比，这些可控的弊端显得黯然失色/微不足道！）"
                ),
                "visualExample": {
                    "sentence": "Nevertheless, these transitional concerns are heavily overshadowed by the transformative efficiency and economic prosperity generated by digital trade.",
                    "highlights": [
                        {"text": "Nevertheless,", "role": "signal", "label": "强力转折升维"},
                        {"text": "these transitional concerns", "role": "subject", "label": "回指第2段的次要弊端"},
                        {"text": "are heavily overshadowed by", "role": "verb", "label": "显式权重碾压谓语(被远远压过)"},
                        {"text": "the transformative efficiency and economic prosperity", "role": "object", "label": "不可替代的长期核心红利"},
                    ],
                    "zhTranslation": "然而，与数字贸易所创造的变革性效率与经济繁荣相比，这些过渡期隐忧完全被掩盖（显得微不足道）。",
                },
                "quickCheck": {
                    "question": "若某题你选择主张『弊大于利（Disadvantages outweigh advantages）』，第 2、3 段顺序应该怎么翻转？",
                    "options": [
                        "依然先在第 2 段写生态与健康弊端，再在第 3 段用转折词大篇幅夸赞商业收益，最后在结尾段突然宣布弊大于利",
                        "第 2 段与第 3 段按一比一权重平铺直叙一条好处与一条坏处，全程不做轻重对比，留到结论段末句再简单表态",
                        "先在第 2 段承认短期商业便利并将其定性为表面红利，再在第 3 段用转折句论证其对生态健康的深远伤害远超短期利益",
                    ],
                    "correctIndex": 2,
                    "why": "无论主张利大于弊还是弊大于利，铁律永远是『第 2 段写较轻的那一端并贴上短期/表面减重标签 ➔ 第 3 段用 Nevertheless / overshadow 写压倒性的那一端』，让权重对比贯穿段间过渡。",
                },
            },
            {
                "slideId": "L5.10_s3",
                "badge": "复数指令 3/3",
                "headline": "小心题干复数 trap：advantageS & disadvantageS 如何在两段内优雅兼顾？",
                "explanation": (
                    "剑桥评分细则提醒：题干问 *advantages / disadvantages*（复数）时，如果全篇只提了 1 个单一好处和 1 个单一坏处，在冲击 7.5+ 时可能被挑剔复数未饱和！\n"
                    "- **不拆碎段落的聪明解法**：依然保持四段式，但在段内用 **`Not only... / Beyond..., Furthermore...`** 或并列双宾语点出两个维度（如：弊端段点出“老年人数字鸿沟 + 网络诈骗隐患”；优势段点出“交易效率飙升 + 跨境商业繁荣”），既紧凑又滴水不漏！"
                ),
                "visualExample": {
                    "sentence": "Beyond accelerating daily retail transactions, mobile finance unlocks unprecedented market access for small rural entrepreneurs.",
                    "highlights": [
                        {"text": "Beyond accelerating daily retail transactions,", "role": "modifier", "label": "优雅带出第1重优势"},
                        {"text": "mobile finance", "role": "subject", "label": "核心议题主语"},
                        {"text": "unlocks", "role": "verb", "label": "核心积极动词(解锁/开启)"},
                        {"text": "unprecedented market access", "role": "object", "label": "递进展开第2重结构性优势"},
                        {"text": "for small rural entrepreneurs", "role": "modifier", "label": "受惠社会群体"},
                    ],
                    "zhTranslation": "除了加速日常零售交易外，移动金融还为农村小微创业者开启了史无前例的市场准入机会。",
                },
                "quickCheck": {
                    "question": "在一段 95 词的优势主体段里，如何优雅塞进两层好处而不变成碎片流水账？",
                    "options": [
                        "依次使用四个序数连接词罗列四条互不关联的好处断言，每条只写六七个词的口号而不展开任何因果运作机制",
                        "前两句深挖第一项核心优势的因果运作机制，第三句用递进介词自然带出第二维度红利并配一句简短微例",
                        "把两项优势拆成两个各自只有三十词的微型自然段，每段仅写一句抽象中心句就仓促收尾进入最终结论段",
                    ],
                    "correctIndex": 1,
                    "why": "『1 条主因果链充分延展 + Beyond / Moreover 丝滑带出第 2 维度优势』既满足了题干复数 advantages 的广度要求，又保住了 7+ 分对段落充分展开（fully extended）的深度评分线。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "entail",
                "syllables": ["en", "tail"],
                "morphemeTip": "en(使) + tail(紧随附带) ➔ 不可避免地伴随、牵涉（某种代价或风险，替换 bring bad things）",
                "phonetic": "/ɪnˈteɪl/",
                "pos": "v.",
                "zh": "伴随，意味着需要承担（某种代价/风险）",
            },
            {
                "word": "transitional",
                "syllables": ["tran", "si", "tion", "al"],
                "morphemeTip": "transition(过渡期) + al ➔ 过渡性的、暂时磨合阶段的（给弊端“减重”第一形容词！）",
                "phonetic": "/trænˈzɪʃənl/",
                "pos": "adj.",
                "zh": "过渡期的，阶段性的",
            },
            {
                "word": "manageable",
                "syllables": ["man", "age", "a", "ble"],
                "morphemeTip": "manage(管控处理) + able ➔ 可控的、能够通过管理化解的（给弊端“减重”第二形容词！）",
                "phonetic": "/ˈmænɪdʒəbl/",
                "pos": "adj.",
                "zh": "可控的，易于管理化解的",
            },
            {
                "word": "transformative",
                "syllables": ["trans", "form", "a", "tive"],
                "morphemeTip": "transform(彻底变革) + ative ➔ 具有重大变革意义的（给核心优势“加码”王牌形容词！）",
                "phonetic": "/trænsˈfɔːmətɪv/",
                "pos": "adj.",
                "zh": "具有变革意义的，带来深刻积极改变的",
            },
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + precedent(先例) + ed ➔ 史无前例的、空前的",
                "phonetic": "/ʌnˈpresɪdentɪd/",
                "pos": "adj.",
                "zh": "史无前例的，空前的",
            },
            {
                "word": "prosperity",
                "syllables": ["pros", "per", "i", "ty"],
                "morphemeTip": "prosper(繁荣兴旺) + ity(名词) ➔ 经济繁荣、富足兴旺（替换 making society rich）",
                "phonetic": "/prɒˈsperəti/",
                "pos": "n.",
                "zh": "繁荣，兴旺（常搭 economic prosperity）",
            },
            {
                "word": "overshadow",
                "syllables": ["o", "ver", "shad", "ow"],
                "morphemeTip": "over(在上方盖过) + shadow(阴影遮蔽) ➔ 在重要性或光芒上远远盖过、使…显得微不足道",
                "phonetic": "/ˌəʊvəˈʃædəʊ/",
                "pos": "v.",
                "zh": "使显得微不足道，在分量上远远盖过",
            },
        ],
        "microReading": {
            "title": "无现金支付社会利弊显式称重段（Cashless Society Explicit Weighting）",
            "segments": [
                {"text": "Granted,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phasing out physical cash", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entails", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "entail"},
                {"text": "transitional", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "transitional"},
                {"text": "inconvenience for elderly citizens and minor online privacy risks,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "yet both concerns", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain entirely", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "manageable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "manageable"},
                {"text": "through targeted community banking safeguards.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these temporary hurdles", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "are heavily", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "overshadowed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "overshadow"},
                {"text": "by the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transformative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "transformative"},
                {"text": "speed of digital commerce,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which unlocks", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unprecedented", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "unprecedented"},
                {"text": "entrepreneurial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prosperity", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "prosperity"},
                {"text": "across urban and rural markets alike.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "诚然，逐步淘汰实体货币会给老年公民带来过渡期的不便以及轻微的隐私风险，但通过银行安全保障措施，这两项隐忧依然是可控的。"
                "然而，与数字商业变革性的效率相比，这些暂时性障碍显得微不足道——数字商业在城乡市场释放了史无前例的创业繁荣。"
            ),
            "comprehensionCheck": {
                "question": "观察这段 55 词浓缩示范，它是靠哪两组对比形容词把『天平为什么向利倾斜』讲得铁证如山的？",
                "options": [
                    "用过渡暂时与可控给弊端减重，用变革性与空前繁荣给数字商业速度加码，再借黯然失色被动结构显式压过前者",
                    "通过列举移动支付在城乡普及的精确交易额百分比，直接证明无现金社会在隐私安全与老年群体使用上毫无短板",
                    "先等量罗列老年群体出行不便与青年创业便利两项事实，不加任何程度修饰词，留给读者自行权衡哪一端更为深远",
                ],
                "correctIndex": 0,
                "explanation": "范段给弊端贴上『transitional（过渡暂时的）+ manageable（可控的）』减重标签，给优势贴上『transformative（变革性的）+ unprecedented（空前的）』加码标签，并用 heavily overshadowed 显式拉开量级差距。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "诚然，无现金支付给老年人带来了过渡期风险，但通过社区培训这些障碍是可控的。",
                "grammarHint": "Granted, + 主谓宾(entail transitional risks for...,) + yet these barriers remain manageable through...。",
                "chunks": [
                    "granted,",
                    "cashless payments entail",
                    "transitional risks for",
                    "elderly citizens,",
                    "yet these barriers remain",
                    "manageable through community training",
                ],
                "distractorChunks": ["entails transition", "remains manageably"],
                "fullSentence": "Granted, cashless payments entail transitional risks for elderly citizens, yet these barriers remain manageable through community training.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "然而，与移动金融变革性的效率相比，这些轻微短板完全显得微不足道。",
                "grammarHint": "Nevertheless, + these minor shortcomings + are heavily overshadowed by + the transformative efficiency of...。",
                "chunks": [
                    "nevertheless,",
                    "these minor shortcomings",
                    "are heavily overshadowed",
                    "by the transformative",
                    "efficiency of",
                    "mobile finance",
                ],
                "distractorChunks": ["heavily overshadowing", "transformatively efficient"],
                "fullSentence": "Nevertheless, these minor shortcomings are heavily overshadowed by the transformative efficiency of mobile finance.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总体而言，国际旅游业创造的长期经济繁荣远远大于其可控的环境压力。",
                "grammarHint": "Overall, + 复杂主语(the long-term economic prosperity generated by...) + 单三谓语(far outweighs) + 宾语。",
                "chunks": [
                    "overall,",
                    "the long-term economic prosperity",
                    "generated by",
                    "international tourism",
                    "far outweighs its",
                    "manageable environmental pressures",
                ],
                "distractorChunks": ["far outweigh", "generating by"],
                "fullSentence": "Overall, the long-term economic prosperity generated by international tourism far outweighs its manageable environmental pressures.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "利弊权重题『过渡阵痛可控 vs 空前红利碾压』标准骨架",
                "zhChain": ["跨境电子商务不可避免地伴随着小微实体店转型的短期阵痛", "但这些阶段性挑战完全可以通过数字化扶持政策加以管控", "而其为消费者释放的空前实惠与贸易繁荣远远盖过上述代价"],
                "sentenceTemplate": "Although global e-commerce [0] transitional challenges for local shops, these hurdles are [1] by unprecedented consumer convenience.",
                "wordBank": ["entails", "overshadowed", "demolishes", "fluctuated"],
                "expectedSlots": ["entails", "overshadowed"],
                "fullModelSentence": "Although global e-commerce entails transitional challenges for local shops, these hurdles are overshadowed by unprecedented consumer convenience.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "inevitably bring certain costs", "paraphrase": "entail certain costs", "zh": "不可避免地伴随一定代价", "ruleType": "学术升级"},
                    {"stem": "temporary and short-lived", "paraphrase": "transitional", "zh": "过渡期的，暂时阶段性的", "ruleType": "近义替换"},
                    {"stem": "make minor flaws look tiny", "paraphrase": "overshadow minor flaws", "zh": "使次要瑕疵显得微不足道", "ruleType": "释义改写"},
                    {"stem": "economic wealth and growth", "paraphrase": "economic prosperity", "zh": "经济繁荣兴旺", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Advantages outweigh disadvantages 模板", "显式权重对比 overshadow", "利弊题 复数 advantages 写法"],
    },
    {
        "lessonId": "L5.11",
        "stageId": "stage_5",
        "order": 51,
        "skillTag": "writing",
        "title": "Task 2 大作文（六）题型 4：报告类 Causes & Solutions / Effects —— 成因与靶向对策闭环",
        "subtitle": "严禁套用“我同意”双边模板！掌握「主诱因 + 叠加恶化诱因 ⇄ 政府立法补贴 + 学校社区执行」一把钥匙开一把锁",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台完成 1 篇公共健康、青少年犯罪或生态退化类报告型大作文，实现『两成因 ⇄ 两靶向对策』严密闭环",
        "slides": [
            {
                "slideId": "L5.11_s1",
                "badge": "报告题禁令 1/3",
                "headline": "双问号报告题没人问你同不同意！首段写 I agree 直接判文不对题",
                "explanation": (
                    "看清报告类题尾标志：*What are the **causes** of this problem and what **measures** can be taken to solve it?*（或问 *causes and negative effects*）：\n"
                    "- ❌ **套错模板惨案**：首段写 *While some people agree with youth obesity, I firmly disagree*（肥胖率上升是题干给的客观事实，不是观点争议！）；\n"
                    "- ✅ **7.5 分报告首段公式**：第 1 句同义改写社会痛点现象 + 第 2 句**功能预告句**：`This worrying trend is primarily attributable to two underlying factors, yet concerted interventions by lawmakers and schools can effectively reverse it.`"
                ),
                "visualExample": {
                    "sentence": "This troubling trend is primarily attributable to commercial and lifestyle shifts, yet concerted policy measures can effectively curb it.",
                    "highlights": [
                        {"text": "This troubling trend", "role": "subject", "label": "回指首句社会痛点现象"},
                        {"text": "is primarily attributable to", "role": "verb", "label": "报告题黄金归因词伙(主要归因于)"},
                        {"text": "commercial and lifestyle shifts,", "role": "object", "label": "高度概括第2段两大成因"},
                        {"text": "concerted policy measures can effectively curb it", "role": "modifier", "label": "预告第3段多主体协同对策"},
                    ],
                    "zhTranslation": "这一令人担忧的趋势主要归因于商业与生活方式的转变，但多方协同的政策举措能够有效加以遏制。",
                },
                "quickCheck": {
                    "question": "题目问 'Why are fewer young people choosing science degrees, and how can this be addressed?'，首段第 2 句怎么写最专业？",
                    "options": [
                        "While I acknowledge that humanities subjects enrich culture, I firmly contend that science degrees outweigh arts degrees in value.",
                        "This decline stems mainly from daunting course workloads and lucrative finance careers, yet targeted school reforms can reverse it.",
                        "Some people argue that teenagers should freely choose any major, whereas others maintain that universities ought to mandate STEM.",
                    ],
                    "correctIndex": 1,
                    "why": "双问号报告题询问的是客观现象的成因（Why）与解决措施（How），没人问你同不同意或哪科更重要；套用 Agree/Disagree 或双边讨论模板会直接判偏题，点明成因方向并预告改革对策才精准切题。",
                },
            },
            {
                "slideId": "L5.11_s2",
                "badge": "双重成因链 2/3",
                "headline": "第 2 段挖成因：拒绝 Reason 1 / Reason 2，用「首要归因 + 雪上加霜」递进",
                "explanation": (
                    "在 Causes 段（约 95 词）深挖两个层面的诱因时，用这套**因果叠加骨架**替代机械编号：\n"
                    "1. **首要根源（45 词）**：`The primary driver behind [问题] is...` 或 `...is largely attributable to...` + 一句机制解释；\n"
                    "2. **叠加催化剂（50 词）**：**`This problem is further compounded by...`**（这一问题因…而进一步恶化/雪上加霜）+ 一句现实结果。"
                ),
                "visualExample": {
                    "sentence": "Rising childhood obesity is largely attributable to aggressive junk-food marketing, a problem further compounded by shrinking outdoor play hours.",
                    "highlights": [
                        {"text": "Rising childhood obesity", "role": "subject", "label": "核心社会痛点主语"},
                        {"text": "is largely attributable to", "role": "verb", "label": "引出成因1(主要归因于)"},
                        {"text": "aggressive junk-food marketing,", "role": "object", "label": "成因1:商业营销诱导"},
                        {"text": "a problem further compounded by", "role": "modifier", "label": "同位语递进成因2(因…雪上加霜)"},
                        {"text": "shrinking outdoor play hours", "role": "modifier", "label": "成因2:户外运动时间萎缩"},
                    ],
                    "zhTranslation": "儿童肥胖率上升在很大程度上归因于铺天盖地的垃圾食品营销，而户外活动时间的缩水使这一问题雪上加霜。",
                },
                "quickCheck": {
                    "question": "在写了成因 1『房价高企推迟年轻人生育』后，想丝滑引出成因 2『职场缺乏弹性育儿假』，哪个衔接最地道？",
                    "options": [
                        "This financial pressure is further compounded by rigid workplace cultures that penalise parental leave.",
                        "On the contrary, rigid workplace cultures that penalise parental leave alleviate this financial burden.",
                        "Nevertheless, this housing burden heavily overshadows flexible workplace policies for young households.",
                    ],
                    "correctIndex": 0,
                    "why": "be further compounded by... 专门用于递进叠加第二个负面诱因（『因…而进一步恶化/雪上加霜』），把经济压力与职场制度两重成因紧密拧成一股逻辑链；On the contrary 表正反对立，不能用于同向叠加成因。",
                },
            },
            {
                "slideId": "L5.11_s3",
                "badge": "靶向开药 3/3",
                "headline": "第 3 段开对策：戒掉万能水话“提高意识”！必须「一锁配一匙 + 明确施策主体」",
                "explanation": (
                    "为什么你的对策段拿不到 7 分？因为全在写空话 *Governments should raise people's awareness*，且跟第 2 段写的成因毫不相干！\n"
                    "- **7.5 分靶向闭环铁律**：第 2 段写了哪两把锁，第 3 段就精确配哪两把钥匙，并绑定**具体动作主体**：\n"
                    "  🔑 **针对商业营销/排污诱因 ➔ 政府（Lawmakers）**：立法限流或征税威慑（`legislate against... / impose a financial deterrent`）+ 补贴健康/绿色替代品（`subsidise`）；\n"
                    "  🔑 **针对校园/职场诱因 ➔ 学校或雇主（Schools / Employers）**：落地具体制度（`implement mandatory daily PE / flexible hours`）！"
                ),
                "visualExample": {
                    "sentence": "To tackle these roots, authorities should legislate against sugary-drink adverts targeting children while schools implement mandatory daily sports.",
                    "highlights": [
                        {"text": "To tackle these roots,", "role": "signal", "label": "回扣前段成因的总起目的状语"},
                        {"text": "authorities", "role": "subject", "label": "具体施策主体1(政府监管部门)"},
                        {"text": "should legislate against sugary-drink adverts", "role": "verb", "label": "靶向钥匙1(精准击破成因1营销)"},
                        {"text": "while schools implement mandatory daily sports", "role": "modifier", "label": "靶向钥匙2(精准击破成因2缺运动)"},
                    ],
                    "zhTranslation": "为根治上述诱因，主管部门应立法限制针对儿童的含糖饮料广告，同时学校应落实每日强制体育锻炼。",
                },
                "quickCheck": {
                    "question": "若第 2 段分析城市塑料垃圾泛滥的两大成因是『外卖过度包装免费』与『社区回收分类桶缺失』，第 3 段哪组对策最严丝合缝？",
                    "options": [
                        "政府在主流媒体持续投放公益广告呼吁市民提高环保意识，同时学校组织中小学生周末赴海滩捡拾废弃塑料瓶",
                        "立法全面取缔城市餐饮外卖配送业务并关停塑料制品工厂，同时对乱扔生活垃圾的居民处以高额行政拘留处罚",
                        "政府对一次性塑料包装征环保税作经济威慑并补贴可降解餐盒，同时市政部门在住宅区铺设便捷分类回收站",
                    ],
                    "correctIndex": 2,
                    "why": "报告题对策段必须与成因段『一锁配一匙』且明确施策主体：针对免费过度包装由政府征税作经济威慑（deterrent）并补贴替代品，针对回收桶缺失由市政铺设分类站；泛谈提高意识或极端一刀切都会丢掉逻辑分。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "attributable",
                "syllables": ["at", "trib", "u", "ta", "ble"],
                "morphemeTip": "at(向) + tribut(归于) + able ➔ 可归因于…的（报告题 Causes 段头号词伙：be primarily attributable to...）",
                "phonetic": "/əˈtrɪbjətəbl/",
                "pos": "adj.",
                "zh": "可归因于…的（搭 be attributable to）",
            },
            {
                "word": "compound",
                "syllables": ["com", "pound"],
                "morphemeTip": "com(叠加在一起) + pound(放置) ➔ 作动词意为“使负面问题雪上加霜、进一步恶化”（常被动 be compounded by）",
                "phonetic": "/kəmˈpaʊnd/",
                "pos": "v.",
                "zh": "使恶化，使雪上加霜（搭 be compounded by）",
            },
            {
                "word": "legislate",
                "syllables": ["leg", "is", "late"],
                "morphemeTip": "legis(法律，同 legal) + late ➔ 制定法律、通过立法管控（替换 make a law，常搭 legislate against...）",
                "phonetic": "/ˈledʒɪsleɪt/",
                "pos": "v.",
                "zh": "立法，制定法律（搭 legislate against）",
            },
            {
                "word": "subsidise",
                "syllables": ["sub", "si", "dise"],
                "morphemeTip": "subsid(财政补助) + ise(动词) ➔ 由政府财政补贴、资助以降低民众使用成本",
                "phonetic": "/ˈsʌbsɪdaɪz/",
                "pos": "v.",
                "zh": "给…发放补贴，资助",
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "im(使) + ple(填满落实) + ment ➔ 贯彻执行、落地实施（政策、改革或课程，替换 carry out / do）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，贯彻执行（搭 implement reforms/policies）",
            },
            {
                "word": "deterrent",
                "syllables": ["de", "ter", "rent"],
                "morphemeTip": "de(离开) + terr(震慑害怕) + ent ➔ 威慑物、震慑手段（罚款与刑罚类对策神词：act as a strong deterrent against...）",
                "phonetic": "/dɪˈterənt/",
                "pos": "n.",
                "zh": "威慑手段，震慑因素",
            },
            {
                "word": "concerted",
                "syllables": ["con", "cert", "ed"],
                "morphemeTip": "concert(协奏曲齐心协力) + ed ➔ 多方协同一致的、共同努力的（报告题结论段标配词伙：concerted efforts）",
                "phonetic": "/kənˈsɜːtɪd/",
                "pos": "adj.",
                "zh": "协同一致的，共同筹划的（搭 concerted efforts）",
            },
        ],
        "microReading": {
            "title": "青少年肥胖激增成因与靶向对策闭环（Youth Obesity Causes & Remedies）",
            "segments": [
                {"text": "Surging childhood obesity", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "is primarily", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "attributable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "attributable"},
                {"text": "to ultra-processed fast food,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a crisis further", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "compounded", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "compound"},
                {"text": "by exam-heavy schedules displacing outdoor play.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Addressing these twin roots", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demands", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concerted", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "concerted"},
                {"text": "action.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "First, governments", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "should", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "legislate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "legislate"},
                {"text": "sugar taxes as a financial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deterrent", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "deterrent"},
                {"text": "while choosing to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "subsidise", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidise"},
                {"text": "fresh school fruit.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Simultaneously, schools", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "one mandatory hour of daily athletics.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "飙升的儿童肥胖率主要归因于超加工快餐食品，而重考试轻运动的课表挤占了户外玩耍时间，使这一危机雪上加霜。"
                "解决这两个孪生病根需要多方协同行动。"
                "首先，政府应立法征收糖税作为经济威慑，同时补贴校园新鲜水果；与此同时，学校必须落实每天一小时的强制体育锻炼。"
            ),
            "comprehensionCheck": {
                "question": "这段 55 词浓缩示范为什么是报告题（Causes & Solutions）的教科书级闭环？",
                "options": [
                    "前半段客观对比家庭饮食与校园课业谁对肥胖影响更大，后半段呼吁家长自主提升营养意识而未提具体干预主体",
                    "前两句锁死超加工快餐与课业挤占运动两大成因，后两句由政府征糖税补蔬果、学校落实每日体育课逐一靶向破解",
                    "用四个并列句一口气罗列快餐营销、睡眠不足、电子屏幕与体育缺位四重诱因，最后用一句综合健康倡议概括收尾",
                ],
                "correctIndex": 1,
                "explanation": "成因 1（超加工高糖快餐）精准对应对策 1（政府立法征糖税作经济威慑并补贴校园鲜果），成因 2（课业挤占户外活动）精准对应对策 2（学校落实每日一小时体育），施策主体明确、严丝合缝零脱节。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "儿童肥胖率上升主要归因于激进的快餐营销，而校园体育课时缩水使这一问题雪上加霜。",
                "grammarHint": "主语 + is primarily attributable to + 名词短语1, + 同位语挂件(a trend further compounded by + 名词短语2)。",
                "chunks": [
                    "rising childhood obesity",
                    "is primarily attributable to",
                    "aggressive fast-food marketing,",
                    "a trend further",
                    "compounded by shrinking",
                    "school sports hours",
                ],
                "distractorChunks": ["attributable for", "compounding with"],
                "fullSentence": "Rising childhood obesity is primarily attributable to aggressive fast-food marketing, a trend further compounded by shrinking school sports hours.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "为根治这些诱因，政府应立法限制垃圾食品广告，并为低收入家庭补贴新鲜果蔬。",
                "grammarHint": "To tackle these roots, + authorities should legislate against... + while subsidising... for low-income families。",
                "chunks": [
                    "to tackle these roots,",
                    "authorities should",
                    "legislate against",
                    "junk-food advertisements",
                    "while subsidising fresh produce",
                    "for low-income families",
                ],
                "distractorChunks": ["legislate laws", "while subsidised"],
                "fullSentence": "To tackle these roots, authorities should legislate against junk-food advertisements while subsidising fresh produce for low-income families.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "总之，扭转青少年健康危机需要立法者与学校共同努力，落地切实可行的保障措施。",
                "grammarHint": "In conclusion, + 动名词单数主语(reversing...) + requires concerted efforts from... + to implement...。",
                "chunks": [
                    "in conclusion,",
                    "reversing youth health crises",
                    "requires concerted efforts",
                    "from lawmakers and schools",
                    "to implement",
                    "practical safeguards",
                ],
                "distractorChunks": ["require concerted", "implementing practical"],
                "fullSentence": "In conclusion, reversing youth health crises requires concerted efforts from lawmakers and schools to implement practical safeguards.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "报告类大作文『网络诈骗成因 ⇄ 立法威慑对策』闭环",
                "zhChain": ["电信诈骗激增在很大程度上归因于个人隐私数据监管松散", "要遏制这一乱象政府必须推进严格的数据保护立法", "重罚违规泄露机构从而对网络犯罪形成强有力的法律威慑"],
                "sentenceTemplate": "Since cyber fraud is largely [0] to weak data protection, heavy corporate fines must serve as a strict legal [1].",
                "wordBank": ["attributable", "deterrent", "cyclical", "negligible"],
                "expectedSlots": ["attributable", "deterrent"],
                "fullModelSentence": "Since cyber fraud is largely attributable to weak data protection, heavy corporate fines must serve as a strict legal deterrent.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "is mainly caused by", "paraphrase": "is primarily attributable to", "zh": "主要归因于…", "ruleType": "学术升级"},
                    {"stem": "made even worse by", "paraphrase": "further compounded by", "zh": "因…而进一步恶化/雪上加霜", "ruleType": "学术升级"},
                    {"stem": "put new policies into practice", "paraphrase": "implement new policies", "zh": "落地实施新政策", "ruleType": "近义替换"},
                    {"stem": "joint action by multiple groups", "paraphrase": "concerted efforts", "zh": "多方协同一致的努力", "ruleType": "释义改写"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 Causes and Solutions 结构", "报告类大作文 首段怎么写", "be attributable to 归因句型"],
    },
    {
        "lessonId": "L5.12",
        "stageId": "stage_5",
        "order": 52,
        "skillTag": "writing",
        "title": "Task 2 大作文（七）十大母题万能辐射网 & 第五阶通关考",
        "subtitle": "拒绝死背 100 篇范文！用「财政效率/身心福祉/生态可持续/公平凝聚」四大底层逻辑 + 无痕指代衔接通杀冷门怪题",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台开启 40 分钟倒计时独立完成 1 篇冷门跨界新题盲打模考，并用 CC 无痕指代与 GRA 清单自检",
        "slides": [
            {
                "slideId": "L5.12_s1",
                "badge": "万能辐射网 1/3",
                "headline": "碰到“太空探索/濒危小语种/现代艺术拨款”冷门题不慌！四大底层价值引擎秒破题",
                "explanation": (
                    "剑桥十大母题（教育、科技、政府预算、环保、犯罪、媒体、全球化、职场、文化建筑、健康）看似庞杂，底层逻辑其实只有 **4 颗万能发动机**：\n"
                    "1. **财政机会成本（Fiscal Priority）**：税收有限，应优先划拨（`allocate`）给医疗教育住房等紧迫民生，保障公平获取（`equitable access`）；\n"
                    "2. **社会凝聚与精神福祉（Social Cohesion）**：艺术、博物馆、老街与方言是维系文化认同、建设有凝聚力社区（`cohesive society`）的纽带；\n"
                    "3. **预防胜于补救（Prevention > Cure）**：提前资助健康筛查/职业教育，能从源头缓和（`mitigate`）医院挤兑与犯罪成本；\n"
                    "4. **长远可持续（Sustainability）**：平衡短期商业逐利与生态长远存续（`sustainable development`）。"
                ),
                "visualExample": {
                    "sentence": "Allocating public tax revenue toward free community museums preserves cultural identity and fosters a more cohesive urban society.",
                    "highlights": [
                        {"text": "Allocating public tax revenue toward free community museums", "role": "subject", "label": "引擎1:财政拨款动名词单数主语"},
                        {"text": "preserves", "role": "verb", "label": "单数谓语1(保护传承)"},
                        {"text": "cultural identity", "role": "object", "label": "文化认同核心价值"},
                        {"text": "fosters a more cohesive urban society", "role": "modifier", "label": "引擎2:促进有凝聚力的城市社会"},
                    ],
                    "zhTranslation": "将公共税收划拨给免费社区博物馆，能够保存文化认同并培育更具凝聚力的城市社会。",
                },
                "quickCheck": {
                    "question": "考场上抽到冷门怪题 'Governments should stop funding space exploration and spend money on Earth instead'，怎么调用四大引擎最快写出两段饱满论点？",
                    "options": [
                        "用两段详细回顾人类登月与火星探测的航天工程发展史，列举火箭推进器技术参数来证明太空探索比地球基建更具科学魅力",
                        "放弃对航天预算本身的讨论，把两个主体段重心全部用来阐述城市公立医院扩建与农村义务教育师资补贴的具体行政细则",
                        "让步段调财政民生引擎承认医疗脱贫亟需公平拨款，主力段调科技可持续引擎论证气象卫星与新材料研发恰能反哺农业防灾",
                    ],
                    "correctIndex": 2,
                    "why": "冷门太空题根本无需生僻航天专业词汇：让步段用财政机会成本引擎（allocate tax revenue / equitable healthcare）肯定地球民生诉求，主力段用预防与可持续引擎（mitigate climate risks）论证航天技术对地球农业防灾的反哺即可稳拿高分。",
                },
            },
            {
                "slideId": "L5.12_s2",
                "badge": "无痕指代 2/3",
                "headline": "CC（连贯与衔接）6.0 跃迁 7.5 分水岭：用「Such + 概括名词」替代机械 Firstly",
                "explanation": (
                    "考官看到满篇句首都是 `Firstly... Secondly... Thirdly... Moreover...` 会判定连接词使用机械（mechanical linker use = CC 6.0）！\n"
                    "- **7.5 分无痕指代衔接术（Cohesive Referencing）**：用 **`Such preventive investment...` / `This short-sighted cutback...` / `Left unchecked, such misinformation...`** 把前一句的整件事优雅打包成后一句的主语，上下句像齿轮一样死死咬合！"
                ),
                "visualExample": {
                    "sentence": "False health rumours proliferate rapidly online; left unchecked, such misinformation proves deeply detrimental to public vaccination campaigns.",
                    "highlights": [
                        {"text": "False health rumours", "role": "subject", "label": "前句核心概念"},
                        {"text": "proliferate", "role": "verb", "label": "7.5分不及物动词(迅速泛滥)"},
                        {"text": "rapidly online;", "role": "modifier", "label": "分号规范连接两独立句"},
                        {"text": "such misinformation", "role": "subject", "label": "CC高分指代衔接(回指前句rumours)"},
                        {"text": "proves deeply detrimental to public vaccination campaigns", "role": "modifier", "label": "导出有害后果(彻底告别is bad for)"},
                    ],
                    "zhTranslation": "虚假健康谣言在网上迅速泛滥；若放任不管，此类不实信息将对公共疫苗接种行动造成严重危害。",
                },
                "quickCheck": {
                    "question": "前一句写了 'Municipal authorities are building protected cycle lanes across downtown.'，下一句用什么开头最显 7.5 分无痕衔接功力？",
                    "options": [
                        "Secondly, riding bicycles every morning is beneficial for physical health, and moreover it saves household fuel money.",
                        "Such green infrastructure investment not only mitigates exhaust pollution but also encourages active daily commuting.",
                        "On the contrary, building downtown motorways costs considerable tax revenue, whereas citizens prefer convenient buses.",
                    ],
                    "correctIndex": 1,
                    "why": "『Such + 概括名词短语（Such green infrastructure investment）』把前一句『建设受保护自行车道』整件事打包浓缩为后一句主语，无需生硬堆砌序数词就实现了齿轮般严密的因果延展。",
                },
            },
            {
                "slideId": "L5.12_s3",
                "badge": "第五阶验收 3/3",
                "headline": "第五阶句法终极铁律：动名词主语必配单数谓语，分号终结逗号粘连！",
                "explanation": (
                    "在迈向第六阶口语与考前冲刺前，把这三条保障写作 GRA 7.0+ 的铁律刻进指尖肌肉：\n"
                    "1. **动名词短语作主语 = 第三人称单数**：`Allocating public funds to rural clinics **mitigates**...`（别被中间的复数 clinics 迷惑漏掉 `-s`！）；\n"
                    "2. **不及物动词零被动**：`proliferate / plummet / fluctuate / stem from` 绝不写 `is proliferated`；\n"
                    "3. **告别 Comma Splice**：两个独立主谓句之间要么用**分号 `;`**，要么加并列/从属连词（`, whereas / , thereby -ing`），绝不只点一个逗号！"
                ),
                "visualExample": {
                    "sentence": "Allocating tax revenue toward preventive healthcare mitigates hospital overcrowding and builds a sustainable medical system.",
                    "highlights": [
                        {"text": "Allocating tax revenue toward preventive healthcare", "role": "subject", "label": "动名词短语作主语(视为单数!)"},
                        {"text": "mitigates", "role": "verb", "label": "单数谓语1(必加-s)"},
                        {"text": "hospital overcrowding", "role": "object", "label": "缓解的具体痛点"},
                        {"text": "builds", "role": "verb", "label": "并列单数谓语2(必加-s)"},
                        {"text": "a sustainable medical system", "role": "object", "label": "长远可持续成果"},
                    ],
                    "zhTranslation": "将税收收入划拨给预防性医疗保健，能够减轻医院过度拥挤并构建可持续的医疗体系。",
                },
                "quickCheck": {
                    "question": "检查以下考生原句，哪一句完全零语法错误（Error-free C1 sentence）？",
                    "options": [
                        "Allocating public funds toward rural broadband networks bridges the digital divide and fosters equitable learning.",
                        "Online rumours are proliferated rapidly across social platforms, this trend proves deeply detrimental to teenagers.",
                        "Funding free municipal museums preserve local cultural heritage and builds a more cohesive urban community spirit.",
                    ],
                    "correctIndex": 0,
                    "why": "Allocating... 动名词短语作主语视为第三人称单数，并列谓语 bridges 与 fosters 单复数严丝合缝；其余两项分别犯了『不及物动词 proliferate 误用被动 + 逗号粘连』以及『动名词主语 Funding 误配复数动词 preserve』的高频硬伤。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "allocate",
                "syllables": ["al", "lo", "cate"],
                "morphemeTip": "al(去) + loc(位置) + ate ➔ 划拨、分配（资金、预算或资源，政府财政母题第一动词，搭 to/toward）",
                "phonetic": "/ˈæləkeɪt/",
                "pos": "v.",
                "zh": "划拨，分配（常搭 allocate public funds toward...）",
            },
            {
                "word": "mitigate",
                "syllables": ["mit", "i", "gate"],
                "morphemeTip": "miti(变温和缓和) + gate ➔ 减轻、缓和（负面风险、拥挤或气候灾害）",
                "phonetic": "/ˈmɪtɪɡeɪt/",
                "pos": "v.",
                "zh": "减轻，缓和（负面冲击或风险）",
            },
            {
                "word": "equitable",
                "syllables": ["eq", "ui", "ta", "ble"],
                "morphemeTip": "equit(公平公正) + able ➔ 公平合理的、普惠兼顾弱势群体的（教育医疗文化母题通吃词）",
                "phonetic": "/ˈekwɪtəbl/",
                "pos": "adj.",
                "zh": "公平合理的，普惠公正的",
            },
            {
                "word": "sustainable",
                "syllables": ["sus", "tain", "a", "ble"],
                "morphemeTip": "sus(在底下撑住) + tain(维持) + able ➔ 长远可持续的（环保、经济与社保体系万能收束词）",
                "phonetic": "/səˈsteɪnəbl/",
                "pos": "adj.",
                "zh": "可持续的，长久稳健的",
            },
            {
                "word": "cohesive",
                "syllables": ["co", "he", "sive"],
                "morphemeTip": "co(共同) + hes(粘合紧密) + ive ➔ 有凝聚力的（修饰社区社会）；连贯紧凑的（修饰文章论证）",
                "phonetic": "/kəʊˈhiːsɪv/",
                "pos": "adj.",
                "zh": "有凝聚力的；连贯紧凑的",
            },
            {
                "word": "proliferate",
                "syllables": ["pro", "lif", "er", "ate"],
                "morphemeTip": "proli(增殖) + fer + ate ➔ 迅速激增、泛滥扩散（不及物动词！常主语为谣言、快餐店、电子垃圾）",
                "phonetic": "/prəˈlɪfəreɪt/",
                "pos": "v.",
                "zh": "激增，迅速扩散泛滥（不及物）",
            },
            {
                "word": "detrimental",
                "syllables": ["det", "ri", "men", "tal"],
                "morphemeTip": "detriment(损害) + al ➔ 有害的、不利的（彻底替换低幼的 bad/harmful，搭 be detrimental to）",
                "phonetic": "/ˌdetrɪˈmentl/",
                "pos": "adj.",
                "zh": "有害的，不利的（搭 be detrimental to）",
            },
        ],
        "microReading": {
            "title": "预防性公共医疗预算倾斜论证段（Preventive Healthcare Fiscal Priority）",
            "segments": [
                {"text": "Allocating", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "allocate"},
                {"text": "a greater share of tax revenue toward preventive health education", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "builds", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a far more", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sustainable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "sustainable"},
                {"text": "healthcare system.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Currently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "chronic illnesses linked to poor nutrition", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proliferate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "proliferate"},
                {"text": "across urban populations,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "proves deeply", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detrimental", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "detrimental"},
                {"text": "to overstretched emergency wards.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Such early screening investment", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "effectively", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mitigates", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "mitigate"},
                {"text": "preventable conditions,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ensuring", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "equitable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "equitable"},
                {"text": "medical access and", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cohesive", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "cohesive"},
                {"text": "community wellbeing.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "将更大比例的税收收入划拨给预防性健康教育，能够构建一个远为可持续的医疗体系。"
                "目前，与不良饮食相关的慢性疾病在城市人口中迅速蔓延，这对不堪重负的急诊病房极为有害。"
                "此类早期筛查投入能有效缓和可预防疾病，从而确保更公平的就医机会与更具凝聚力的社区健康福祉。"
            ),
            "comprehensionCheck": {
                "question": "这段第五阶收官示范段同时展示了哪两项冲击 7.5+ 的核心指标？",
                "options": [
                    "既用序数连接词清晰标注段落层次，又通过被动语态凸显慢性营养疾病在城市人群中的快速蔓延趋势",
                    "既引用城市急诊病房床位缺口的精确统计数据增强说服力，又在段末用祈使句呼吁地方政府全面接管社区医疗",
                    "既借概括性指代主语无缝回扣上文预防投入，又在动名词主语与概括主语后严格保持第三人称单数谓语一致",
                ],
                "correctIndex": 2,
                "explanation": "范段一方面用 Such early screening investment 自然回指上文预防性健康投入（CC 无痕衔接），另一方面保持 Allocating... builds...、chronic illnesses... proliferate（主动不及物）、Such investment... mitigates... 零语法失误。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "将更多公共税收划拨给预防性医疗，能够减轻医院拥挤并促进公平的社区福祉。",
                "grammarHint": "动名词单数主语(Allocating more public tax revenue toward...) + 并列单三谓语(mitigates... and fosters...)。",
                "chunks": [
                    "allocating more",
                    "public tax revenue",
                    "toward preventive healthcare",
                    "mitigates hospital overcrowding",
                    "and fosters equitable",
                    "community wellbeing",
                ],
                "distractorChunks": ["mitigate hospital", "equitably community"],
                "fullSentence": "Allocating more public tax revenue toward preventive healthcare mitigates hospital overcrowding and fosters equitable community wellbeing.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "未经核实的谣言在网上迅速泛滥；若放任不管，此类不实信息对公众信任极为有害。",
                "grammarHint": "主句1(Unverified rumours proliferate rapidly online;) + 分号后接分词条件(left unchecked,) + 指代主语(such misinformation proves...)。",
                "chunks": [
                    "unverified rumours",
                    "proliferate rapidly online;",
                    "left unchecked,",
                    "such misinformation",
                    "proves deeply detrimental",
                    "to public trust",
                ],
                "distractorChunks": ["are proliferated", "detrimentally to"],
                "fullSentence": "Unverified rumours proliferate rapidly online; left unchecked, such misinformation proves deeply detrimental to public trust.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "资助免费地方博物馆既能保护文化遗产，又能构建更具凝聚力和可持续性的城市。",
                "grammarHint": "动名词单数主语(Funding free local museums) + preserves... + and builds a more cohesive and sustainable city。",
                "chunks": [
                    "funding free",
                    "local museums",
                    "preserves cultural heritage",
                    "and builds",
                    "a more cohesive",
                    "and sustainable city",
                ],
                "distractorChunks": ["preserve cultural", "cohesively city"],
                "fullSentence": "Funding free local museums preserves cultural heritage and builds a more cohesive and sustainable city.",
            },
            {
                "kind": "causal_chain_builder",
                "theme": "十大母题跨界迁移：城乡教育资源公平分配引擎",
                "zhChain": ["将财政专项资金划拨给偏远乡村数字化课堂建设", "能够有效缓和城乡师资失衡带来的升学鸿沟", "确保每位学童享有公平合理的优质教育机会"],
                "sentenceTemplate": "Choosing to [0] state funding toward rural digital classrooms helps bridge the urban-rural divide and ensures [1] educational access.",
                "wordBank": ["allocate", "equitable", "proliferate", "detrimental"],
                "expectedSlots": ["allocate", "equitable"],
                "fullModelSentence": "Choosing to allocate state funding toward rural digital classrooms helps bridge the urban-rural divide and ensures equitable educational access.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "assign government money to", "paraphrase": "allocate public funds toward", "zh": "将公共资金划拨给…", "ruleType": "学术升级"},
                    {"stem": "reduce severe disaster risks", "paraphrase": "mitigate disaster risks", "zh": "减轻缓和灾害风险", "ruleType": "近义替换"},
                    {"stem": "harmful and damaging to", "paraphrase": "detrimental to", "zh": "对…有害/不利", "ruleType": "学术升级"},
                    {"stem": "multiply and spread wildly", "paraphrase": "proliferate rapidly", "zh": "迅速激增泛滥", "ruleType": "学术升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思大作文 十大母题 万能论点", "雅思写作 7.5分 指代衔接 Such", "政府投资类大作文 万能逻辑"],
    },
    # =========================================================================
    # STAGE 6: 口语三段全覆盖 & 剑桥真题限时冲刺飞轮 (L6.1 .. L6.8 | order 53 .. 60)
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
                "headline": "真人口语不是背诵大作文！死背 35 词书面长难句会直接触发背稿降档",
                "explanation": (
                    "零基础最怕口语“自己造短句拿不到分”，于是去背网上的华丽定语从句稿——结果说到一半忘词瞪眼，语调僵硬如机器人，被考官一眼识破背稿压到 5.0！\n"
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
                        "Honestly, I'm no master chef, but I really enjoy whipping up quick pasta dishes on weekends.",
                        "With the rapid development of culinary culture, cooking plays an indispensable role in my life.",
                        "Yes, I like cooking at home very much because cooking food every day is healthy and delicious.",
                    ],
                    "correctIndex": 0,
                    "why": "真人口语讲究松弛自然的短句接力与地道口语词伙（Honestly 起手 + I'm no master chef + whipping up quick pasta dishes）；照搬 With the rapid development... 书面八股腔会被判背稿，而机械重复 like cooking 则词汇分偏低。",
                },
            },
            {
                "slideId": "L6.1_s2",
                "badge": "口语缓冲垫 2/3",
                "headline": "四大母语级「自然路标短语」，帮你边说边想、彻底告别“呃…嗯…”",
                "explanation": (
                    "卡壳时别发呆说 `uh... um...`，把这 4 个零背诵痕迹的口语连接词练成条件反射：\n"
                    "1. 开口讲真话：**`Honestly,` / `To be fair,`**\n"
                    "2. 引出最难忘细节：**`What struck me most was...`**（最触动我的是…）\n"
                    "3. 转折讲应对动作：**`Instead of panicking, I...`**\n"
                    "4. 结尾复盘谈收获：**`Looking back, it felt surprisingly rewarding.`**"
                ),
                "visualExample": {
                    "sentence": "Looking back, fixing that glitch myself felt surprisingly rewarding and saved me a small fortune.",
                    "highlights": [
                        {"text": "Looking back,", "role": "signal", "label": "复盘总结口语标志"},
                        {"text": "fixing that glitch myself", "role": "subject", "label": "动名词短主语"},
                        {"text": "felt", "role": "verb", "label": "感官系动词(过去时)"},
                        {"text": "surprisingly rewarding", "role": "object", "label": "地道情感词伙"},
                        {"text": "saved me a small fortune", "role": "modifier", "label": "鲜活口语习语(省了一大笔钱)"},
                    ],
                    "zhTranslation": "回想起来，自己动手修好那个小故障让人格外有成就感，还帮我省了一大笔钱。",
                },
                "quickCheck": {
                    "question": "口语讲到故事结尾想总结“回想起来那次经历虽然尴尬但很值得”，最自然的起手词是？",
                    "options": [
                        "In conclusion, it is widely acknowledged that overcoming technical failures fosters resilience.",
                        "Looking back, although it felt awkward at first, fixing it myself was genuinely rewarding.",
                        "According to my personal trajectory, my confidence witnessed a dramatic upward surge then.",
                    ],
                    "correctIndex": 1,
                    "why": "Looking back,... 是口语回忆复盘个人经历最自然地道的路标词；In conclusion, it is widely acknowledged... 属于大作文议论腔，而 trajectory / dramatic surge 属于图表小作文腔，混入日常口语会显得生硬违和。",
                },
            },
            {
                "slideId": "L6.1_s3",
                "badge": "过去时肌肉 3/3",
                "headline": "讲个人经历第一保分点：把过去式动词练成嘴巴肌肉，说漏了顺嘴微修！",
                "explanation": (
                    "中国考生口语掉到 5.5 的头号语法杀手不是没用倒装句，而是**讲去年的故事全程用一般现在时（`Last year I go there and I feel happy`）**！\n"
                    "- 平时跟读专门盯紧核心过去式声音：`crashed / searched / figured out / felt relieved`；\n"
                    "- 万一考场嘴瓢说成了 `I go`，立刻顺嘴微修 **`I go—sorry, I went there`**，及时自纠反而证明你有语法监控力！"
                ),
                "visualExample": {
                    "sentence": "After following an online tutorial step by step, I finally rebooted the drive and felt hugely relieved.",
                    "highlights": [
                        {"text": "After following an online tutorial step by step,", "role": "modifier", "label": "精简前置动作挂件"},
                        {"text": "I", "role": "subject", "label": "第一人称主语"},
                        {"text": "finally rebooted", "role": "verb", "label": "过去时动作1"},
                        {"text": "the drive", "role": "object", "label": "具体对象"},
                        {"text": "felt hugely relieved", "role": "modifier", "label": "过去时情绪结果2"},
                    ],
                    "zhTranslation": "照着网上的教程一步步操作后，我终于重启了硬盘，整个人如释重负。",
                },
                "quickCheck": {
                    "question": "题目要求 'Describe a time you helped a friend'，整段故事的核心时态应该怎么控制？",
                    "options": [
                        "为保证语速流利全程统一使用一般现在时陈述事件经过，只在开头第一句加上过去时间状语交代背景",
                        "背景句与高潮动作句全部使用过去完成时推进叙事，结尾感想句统一改用一般将来时表达未来打算",
                        "主体叙事全程稳锁一般过去时交代动作与心情，仅在结尾最后一句谈及对当下的启发时切回现在时",
                    ],
                    "correctIndex": 2,
                    "why": "Describe a time... 叙述已发生的具体往事，主体动作与情绪（helped / was / figured out / felt）必须稳锁一般过去时，结尾谈当下影响再自然切回现在时；只加过去时间词却通篇用现在时是口语卡在 5.5 的头号语法硬伤。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "spontaneous",
                "syllables": ["spon", "ta", "ne", "ous"],
                "morphemeTip": "spont(自发意愿) + aneous ➔ 随性的、说走就走的、不死背稿即兴自然的",
                "phonetic": "/spɒnˈteɪniəs/",
                "pos": "adj.",
                "zh": "随性的，即兴自发的",
            },
            {
                "word": "panic",
                "syllables": ["pan", "ic"],
                "morphemeTip": "源自森林之神 Pan ➔ 惊慌失措（注意变分词和过去式必须先加 k：panicked / panicking！）",
                "phonetic": "/ˈpænɪk/",
                "pos": "v.",
                "zh": "惊慌，慌神（搭 instead of panicking）",
            },
            {
                "word": "tutorial",
                "syllables": ["tu", "to", "ri", "al"],
                "morphemeTip": "tutor(辅导老师) + ial ➔ 分步教学视频、实用教程（自学技能/排障万能故事素材词）",
                "phonetic": "/tjuːˈtɔːriəl/",
                "pos": "n.",
                "zh": "教程，辅导视频（搭 an online tutorial）",
            },
            {
                "word": "relieved",
                "syllables": ["re", "lieved"],
                "morphemeTip": "re + liev(变轻) + ed ➔ 心头大石落地的、如释重负的（讲完难题化解必用情绪词）",
                "phonetic": "/rɪˈliːvd/",
                "pos": "adj.",
                "zh": "如释重负的，松了一口气的",
            },
            {
                "word": "awkward",
                "syllables": ["awk", "ward"],
                "morphemeTip": "awk(别扭) + ward ➔ 场面尴尬的、棘手笨拙的（社交/初学技能高频真情实感词）",
                "phonetic": "/ˈɔːkwəd/",
                "pos": "adj.",
                "zh": "尴尬的，棘手别扭的",
            },
            {
                "word": "genuine",
                "syllables": ["gen", "u", "ine"],
                "morphemeTip": "gen(本真) + uine ➔ 真诚不装的、发自内心的（替换 real/true）",
                "phonetic": "/ˈdʒenjuɪn/",
                "pos": "adj.",
                "zh": "真诚的，发自内心的",
            },
            {
                "word": "rewarding",
                "syllables": ["re", "ward", "ing"],
                "morphemeTip": "reward(回报) + ing ➔ 虽花力气但极有成就感与收获的（口语万能正向评价词）",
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
                "question": "这段 70 词的口语高分回答为什么听起来毫不做作、极易自然脱口而出？",
                "options": [
                    "单句控制在十五词左右，靠自然口语路标词推进，且过去式动作链与真实情绪词伙准确鲜活",
                    "每句话都嵌套了双层非限制性定语从句与被动语态，并用高难度学术抽象名词替代日常动词",
                    "省去了所有过渡连接词，直接按时间顺序密集罗列十余个电脑硬件维修专业术语来展现词汇量",
                ],
                "correctIndex": 0,
                "explanation": "高分口语从不靠死背 35 词书面长难句，而是靠 15 词左右的鲜活短句 + 自然话语路标（Honestly / Instead of panicking / Looking back）+ 稳准的过去式动词（crashed / searched / reconnected / felt）与情绪词伙。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "戒掉书面定语从句！用 3 句松弛短句开口讲出『答辩前自己照教程修好死机笔记本的经历』：",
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
                "zhIdea": "日常周末偏好跟读：用 3 句自然短句表达『工作日日程太满，周末偏爱随性溜达放松』：",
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
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "说实话，我的旧笔记本在截止日期前死机了，让我陷入了相当尴尬棘手的境地。",
                "grammarHint": "口语起手缓冲垫(Honestly,) + 过去时主句(my old laptop crashed...) + 非限制性定从(, which put me in an awkward spot)。",
                "chunks": [
                    "honestly,",
                    "my old laptop crashed",
                    "right before my deadline,",
                    "which put me",
                    "in an",
                    "awkward spot",
                ],
                "distractorChunks": ["crashes yesterday", "in a awkward"],
                "fullSentence": "Honestly, my old laptop crashed right before my deadline, which put me in an awkward spot.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我并没有惊慌失措，而是照着手机上的维修教程一步步操作，最终彻底松了一口气。",
                "grammarHint": "Instead of panicking, (注意加 k!) + 过去时并列动作(I followed... and finally felt hugely relieved)。",
                "chunks": [
                    "instead of panicking,",
                    "I followed",
                    "a repair tutorial",
                    "on my phone",
                    "and finally felt",
                    "hugely relieved",
                ],
                "distractorChunks": ["instead of panic", "feel hugely relief"],
                "fullSentence": "Instead of panicking, I followed a repair tutorial on my phone and finally felt hugely relieved.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "In conclusion, it helped me", "paraphrase": "Looking back, it felt rewarding", "zh": "回想起来，这很有成就感", "ruleType": "口语自然化"},
                    {"stem": "I did not lose calm", "paraphrase": "Instead of panicking", "zh": "我并没有慌神", "ruleType": "口语自然化"},
                    {"stem": "unplanned and free-spirited", "paraphrase": "spontaneous", "zh": "随性即兴的", "ruleType": "近义替换"},
                    {"stem": "stopped worrying at last", "paraphrase": "felt hugely relieved", "zh": "彻底松了一大口气", "ruleType": "释义改写"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 自然连接词 discourse markers", "Part 2 过去时短句叙事", "如何避免雅思口语背稿降分"],
    },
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
                "headline": "Part 1 是破冰快问快答！最佳长度 = 15~22 秒（2~3 句鲜活短话）",
                "explanation": (
                    "Part 1 考官要在 4~5 分钟内问完 3 个日常话题（共约 11 道小题），千万避开两类极端失分：\n"
                    "- ❌ **审讯式蹦单字**：*Do you drink coffee? — Yes, every morning.*（话太短，考官根本测不出你的词汇和句法上限，只能给 5.0~5.5）；\n"
                    "- ❌ **演讲式背大段**：一口气背 90 秒咖啡历史，考官被迫强行打断且怀疑你背模板！\n"
                    "- ✅ **20 秒黄金公式**：**`1 句换词程度表态 + 1~2 句具体生活画面或今昔小对比`**，干脆利落收尾！"
                ),
                "visualExample": {
                    "sentence": "Definitely — grabbing an iced americano before my morning commute helps me power through a hectic schedule.",
                    "highlights": [
                        {"text": "Definitely —", "role": "signal", "label": "鲜活程度表态(绝不干说Yes)"},
                        {"text": "grabbing an iced americano", "role": "subject", "label": "具象日常动作(不说drinking coffee)"},
                        {"text": "before my morning commute", "role": "modifier", "label": "真实生活时间场景"},
                        {"text": "helps me power through", "role": "verb", "label": "地道口语动词短语(撑过/高效扛住)"},
                        {"text": "a hectic schedule", "role": "object", "label": "7分日常高频词伙(忙碌紧凑日程)"},
                    ],
                    "zhTranslation": "那是肯定的——早高峰通勤前买杯冰美式，能帮我精力充沛地扛过忙碌紧凑的日程。",
                },
                "quickCheck": {
                    "question": "Part 1 考官问 'Do you like your current neighbourhood?'，以下哪个回答节奏与自然度最契合 7.0 分标准？",
                    "options": [
                        "Yes, I like my current neighbourhood very much because my neighbourhood is very convenient and very clean.",
                        "Quite a lot, actually. It's a vibrant area near a metro station, though the night market gets a bit noisy.",
                        "From a macroeconomic perspective, urban residential districts require holistic municipal planning to thrive.",
                    ],
                    "correctIndex": 1,
                    "why": "Part 1 最佳节奏是 15~22 秒（2~3 句自然短话）：用 Quite a lot, actually 换词表态，紧接 vibrant area 与地铁距离的具体画面，再顺带一句夜市小吐槽；原词复读 very convenient 词汇分不足，宏大书面议论则答非所问。",
                },
            },
            {
                "slideId": "L6.2_s2",
                "badge": "表态不复读 2/3",
                "headline": "首句表态严禁原词复读题干！正反四组母语程度词伙张口就来",
                "explanation": (
                    "考官问 *Do you like watching films?*，如果你答 *Yes, I like watching films*，Lexical Resource（词汇分）一分都加不到！立刻换成母语者高频态度壳：\n"
                    "- **非常喜欢**：`I'm really into...` / `Absolutely, it's my go-to way to unwind after work.`（这是我下班解压的首选方式）\n"
                    "- **看情况/偶尔**：`Only occasionally, when my schedule allows.`\n"
                    "- **不太感冒**：`Not really, loud cinemas aren't quite my cup of tea — I'd rather curl up at home.`"
                ),
                "visualExample": {
                    "sentence": "Listening to jazz podcasts is my go-to way to unwind in a cosy corner after a hectic day.",
                    "highlights": [
                        {"text": "Listening to jazz podcasts", "role": "subject", "label": "具体休闲方式主语"},
                        {"text": "is my go-to way to unwind", "role": "verb", "label": "7.5分口语王牌表态(首选解压方式)"},
                        {"text": "in a cosy corner", "role": "modifier", "label": "温馨画面感词伙"},
                        {"text": "after a hectic day", "role": "modifier", "label": "日常时间背景"},
                    ],
                    "zhTranslation": "在忙碌一天后窝在温馨舒适的角落听爵士播客，是我首选的放松解压方式。",
                },
                "quickCheck": {
                    "question": "考官问到你不擅长的运动 'Do you play tennis often?'，怎么回答最地道得体？",
                    "options": [
                        "No, I do not play tennis often because tennis courts are scarce and playing tennis is too tiring for me.",
                        "It is widely debated whether professional tennis tournaments bring economic prosperity to modern host cities.",
                        "Not really — racket sports aren't quite my thing, so I usually go jogging along the river to unwind instead.",
                    ],
                    "correctIndex": 2,
                    "why": "遇到不常做的事切忌生硬复读三次 tennis 把天聊死，更不能背诵无关议论套话；用『Not really — racket sports aren't quite my thing, so I usually... instead』委婉否定并顺势拐到熟悉的慢跑解压场景，词汇与流利度双赢。",
                },
            },
            {
                "slideId": "L6.2_s3",
                "badge": "今昔对比钩 3/3",
                "headline": "Part 1 暗秀多时态神技：用「I used to..., whereas nowadays I prioritise...」秒提 GRA",
                "explanation": (
                    "谁说 Part 1 只能用一般现在时？在睡眠、阅读、穿衣、社交等任何日常习惯题里，只要用 **`I used to + 过去习惯, whereas nowadays I prioritise + 现在习惯`** 做个今昔小对比：\n"
                    "- 不仅完全不需要费脑子编复杂理由，**一句话里自然秀出了过去习惯 `used to` + 转折连词 `whereas` + 现在时动词 `prioritise`**，考官在 GRA 栏直接给你打高分！"
                ),
                "visualExample": {
                    "sentence": "I used to stay up late scrolling through short videos, whereas nowadays I prioritise early sleep on weekdays.",
                    "highlights": [
                        {"text": "I used to stay up late", "role": "verb", "label": "过去习惯结构(自然秀时态变化)"},
                        {"text": "scrolling through short videos,", "role": "modifier", "label": "鲜活现代生活分词细节"},
                        {"text": "whereas nowadays", "role": "signal", "label": "今昔转折对比路标"},
                        {"text": "I prioritise", "role": "verb", "label": "现在时高分动词(优先重视)"},
                        {"text": "early sleep on weekdays", "role": "object", "label": "当下健康习惯"},
                    ],
                    "zhTranslation": "我以前经常熬夜刷短视频，而现在工作日期间我会优先保证早睡。",
                },
                "quickCheck": {
                    "question": "考官问 'Do you prefer shopping online or in physical stores?'，怎么用场景分层法在 20 秒内答出高分？",
                    "options": [
                        "It depends — for bulky daily groceries I rely on delivery apps, whereas I browse vibrant weekend markets for clothes.",
                        "I generally prefer shopping online for routine items because physical retail stores feel crowded on weekday evenings.",
                        "Online shopping has both advantages and disadvantages, and different consumers hold different views on retail malls.",
                    ],
                    "correctIndex": 0,
                    "why": "『It depends — for A I..., whereas for B I...』分场景对比法与『I used to..., whereas nowadays...』今昔对比法一样，无需编造深奥理由就能在一句话内自然展现转折复合句与鲜活生活词伙。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "hectic",
                "syllables": ["hec", "tic"],
                "morphemeTip": "源自希腊语持续发热忙碌 ➔ 日程极度忙碌紧凑的（Part 1 学习与工作必考题替换 very busy 头号神词！）",
                "phonetic": "/ˈhektɪk/",
                "pos": "adj.",
                "zh": "忙碌紧凑的（常搭 a hectic schedule / week）",
            },
            {
                "word": "unwind",
                "syllables": ["un", "wind"],
                "morphemeTip": "un(解开) + wind(拧紧的发条) ➔ 把紧绷一天的发条松开 ➔ 放松解压（彻底替换小学生词 relax！）",
                "phonetic": "/ˌʌnˈwaɪnd/",
                "pos": "v.",
                "zh": "放松，解压（下班/周末休闲题核心动词）",
            },
            {
                "word": "cosy",
                "syllables": ["co", "sy"],
                "morphemeTip": "英式拼写（美式 cozy）➔ 温暖舒适惬意的（形容卧室、小咖啡馆、书店氛围感满分词）",
                "phonetic": "/ˈkəʊzi/",
                "pos": "adj.",
                "zh": "温馨舒适的，惬意的",
            },
            {
                "word": "vibrant",
                "syllables": ["vi", "brant"],
                "morphemeTip": "vibr(震动活力) + ant ➔ 充满活力的、热闹生机勃勃的（家乡、街区、夜市、色彩话题王牌词）",
                "phonetic": "/ˈvaɪbrənt/",
                "pos": "adj.",
                "zh": "充满活力的，热闹生动的",
            },
            {
                "word": "commute",
                "syllables": ["com", "mute"],
                "morphemeTip": "com + mute(往返移动) ➔ 上下班/上下学通勤路程（既可作名词 morning commute 也可作动词）",
                "phonetic": "/kəˈmjuːt/",
                "pos": "n.",
                "zh": "上下班（或上下学）通勤路程；v. 通勤",
            },
            {
                "word": "prioritise",
                "syllables": ["pri", "or", "i", "tise"],
                "morphemeTip": "priority(优先事项) + ise(动词) ➔ 优先考虑、把…放在首位（谈时间管理与生活习惯高分动词）",
                "phonetic": "/praɪˈɒrətaɪz/",
                "pos": "v.",
                "zh": "优先考虑，优先保证",
            },
            {
                "word": "occasionally",
                "syllables": ["oc", "ca", "sion", "al", "ly"],
                "morphemeTip": "occasion(场合时机) + al + ly ➔ 偶尔，有时候（替换 sometimes，拉长自然语流节奏）",
                "phonetic": "/əˈkeɪʒnəli/",
                "pos": "adv.",
                "zh": "偶尔，有时候",
            },
        ],
        "microReading": {
            "title": "Part 1 工作学习与居住街区快答串联（Work Routine & Neighbourhood Chat）",
            "segments": [
                {"text": "Honestly,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "my final-year university timetable", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "gets pretty", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hectic", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "hectic"},
                {"text": "on weekdays,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "so I listen to comedy podcasts during my morning subway", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commute.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "commute"},
                {"text": "Luckily,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I live in a", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vibrant", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "vibrant"},
                {"text": "riverside neighbourhood.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I used to stay up late gaming,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "whereas nowadays", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prioritise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "prioritise"},
                {"text": "early rest", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "occasionally", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "occasionally"},
                {"text": "drop into a", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "cosy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "cosy"},
                {"text": "bakery downstairs to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "unwind", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "unwind"},
                {"text": "with hot cocoa.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "说实话，我大四的课表在工作日相当忙碌紧凑，所以我会在早高峰地铁通勤时听喜剧播客。"
                "幸运的是，我住在一个充满活力的滨江街区。"
                "我以前经常熬夜打游戏，而现在我会优先保证早睡，偶尔还会溜达到楼下温馨的面包房喝杯热可可放松解压。"
            ),
            "comprehensionCheck": {
                "question": "这段 60 词的 Part 1 示范语料是如何一石三鸟通吃『Study/Work』『Accommodation/Area』『Evening Routine』三大必考话题的？",
                "options": [
                    "针对每个话题分别背诵一段正式学术定义，全程采用被动语态与抽象统计名词来提升日常问答的书面严谨度",
                    "不堆砌生僻书面大词，靠鲜活日常词伙串联通勤与街区画面，并用过去习惯句式与转折连词亮出今昔时态对比",
                    "用简短的肯定单句逐一回应三个话题，刻意省略所有时间状语与转折连词，把每道题作答时长严格压缩在五秒内",
                ],
                "correctIndex": 1,
                "explanation": "Part 1 考官最看重地道鲜活的生活化词伙（hectic timetable / morning commute / vibrant neighbourhood / cosy bakery / unwind）以及 used to... whereas nowadays... 自然融入闲聊的今昔对比句式。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 1 必考题『Do you have a busy daily routine?』——20 秒表态 + 通勤解压细节跟读：",
                "shortSentences": [
                    {
                        "en": "Quite hectic, actually, especially from Monday to Thursday.",
                        "zh": "其实相当忙碌紧凑，尤其是周一到周四。",
                    },
                    {
                        "en": "During my morning subway commute, I usually listen to music to wake up.",
                        "zh": "在早高峰地铁通勤路上，我通常会听听音乐提神。",
                    },
                    {
                        "en": "After dinner, strolling around a cosy park nearby is my go-to way to unwind.",
                        "zh": "晚饭后，去附近温馨的小公园散步是我首选的放松解压方式。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 1 必考题『Has your sleeping or leisure habit changed recently?』——今昔对比秀时态：",
                "shortSentences": [
                    {
                        "en": "Definitely, my evening routine has shifted quite a bit over the past year.",
                        "zh": "那肯定变了，过去一年我的晚间习惯改变了不少。",
                    },
                    {
                        "en": "I used to stay up past midnight scrolling through short videos.",
                        "zh": "我以前经常熬夜过半夜刷短视频。",
                    },
                    {
                        "en": "Nowadays, I prioritise sleeping early and occasionally read fiction in bed.",
                        "zh": "现在我会优先保证早睡，偶尔在睡前读会儿小说。",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在忙碌紧凑的一天结束后，去温馨的街角咖啡馆坐坐是我首选的解压方式。",
                "grammarHint": "前置时间挂件(After a hectic day,) + 动名词主语(visiting a cosy corner cafe) + is my go-to way to unwind。",
                "chunks": [
                    "after a hectic day,",
                    "visiting a cosy",
                    "corner cafe",
                    "is my",
                    "go-to way",
                    "to unwind",
                ],
                "distractorChunks": ["visit cosy", "to unwinding"],
                "fullSentence": "After a hectic day, visiting a cosy corner cafe is my go-to way to unwind.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "我以前经常熬夜打游戏，而现在我会在早高峰通勤前优先保证充足睡眠。",
                "grammarHint": "I used to stay up late gaming, + whereas nowadays + I prioritise getting enough sleep + before my morning commute。",
                "chunks": [
                    "I used to",
                    "stay up late gaming,",
                    "whereas nowadays",
                    "I prioritise",
                    "getting enough sleep",
                    "before my morning commute",
                ],
                "distractorChunks": ["I am used to stay", "prioritises sleep"],
                "fullSentence": "I used to stay up late gaming, whereas nowadays I prioritise getting enough sleep before my morning commute.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "very busy and fast-paced", "paraphrase": "hectic", "zh": "忙碌紧凑的", "ruleType": "口语升级"},
                    {"stem": "relax after tiring work", "paraphrase": "unwind after work", "zh": "下班后放松解压", "ruleType": "口语升级"},
                    {"stem": "warm and comfortable", "paraphrase": "cosy", "zh": "温馨舒适惬意的", "ruleType": "近义替换"},
                    {"stem": "full of life and energy", "paraphrase": "vibrant", "zh": "充满活力的，热闹的", "ruleType": "近义替换"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 1 20秒答题公式", "Part 1 工作学习家乡 高频词伙", "雅思口语 替换 relax busy 的地道词"],
    },
    {
        "lessonId": "L6.3",
        "stageId": "stage_6",
        "order": 55,
        "skillTag": "speaking",
        "title": "Part 2 四大母题（人物/地点/物品/事件）一卡串多题工程与 60 秒白板法",
        "subtitle": "拒绝死背 50 篇逐字稿！打磨 4 个核心真故事改头尾通杀题库，考场 60 秒只画「十字四格 10 个过去式关键词」",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "speaking",
        "star3Homework": "打磨个人专属『人/地/物/事』4 张十字白板关键词卡，并在口语模考室完成 3 组 Part 2 120 秒脱稿自录",
        "slides": [
            {
                "slideId": "L6.3_s1",
                "badge": "四大母题串讲 1/3",
                "headline": "每季 50+ 道题卡怎么背得完？4 张真实母题卡「改头换尾」通杀 80% 题库！",
                "explanation": (
                    "剑桥 Part 2 题库全归属**「人物、地点、物品、事件」四大母题**。中间 85 秒真实感官故事完全复用，**只改开头第 1 句与结尾最后 1 句扣题钩（Hook）**，瞬间一卡串八题：\n"
                    "- 🌧️ **地点+事件双栖卡（暴雨封路改道 `detour`，偶遇宁静临江古镇老茶馆）** ➔ 串讲：*计划被打乱 / 远离喧嚣安静地 / 省钱活动 / 难忘旅行 / 和朋友共度时光*；\n"
                    "- 💻 **物品+技能双栖卡（照视频修好死机笔记本 / 降噪耳机）** ➔ 串讲：*离不开的物品 / 省钱经历 / 网上学技能 / 克服困难*；\n"
                    "- 👩‍🏫 **万能人物卡（耐心带我破冰的学姐导师 `mentor`）** ➔ 串讲：*乐于助人的人 / 擅长沟通的人 / 给好建议的人 / 钦佩的长辈或前辈*。"
                ),
                "visualExample": {
                    "sentence": "Taking that unexpected detour turned into pure serendipity because we stumbled upon a tranquil riverside town free of commercialised shops.",
                    "highlights": [
                        {"text": "Taking that unexpected detour", "role": "subject", "label": "串题核心转折事件"},
                        {"text": "turned into pure serendipity", "role": "verb", "label": "7.5分亮点词伙(变成意外惊喜)"},
                        {"text": "a tranquil riverside town", "role": "object", "label": "精准扣住“安静之地/好去处”"},
                        {"text": "free of commercialised shops", "role": "modifier", "label": "摆脱过度商业化景区细节"},
                    ],
                    "zhTranslation": "那次意料之外的改道变成了一场纯粹的机缘巧合，因为我们意外撞见了一座没有商业化店铺的宁静临江古镇。",
                },
                "quickCheck": {
                    "question": "用同一个『暴雨改道去临江老茶馆喝十块钱竹叶青』故事串讲 'Describe an inexpensive outdoor/leisure activity' 时，头尾怎么扣题？",
                    "options": [
                        "保留中间暴雨改道与临江听雨的感官故事核，在首尾两句点明古镇免门票、一壶茉莉花茶人均不到十元却收获了顶级松弛感",
                        "将原本故事全部推倒重写为自己在家里免费看电视的日常习惯，放弃所有具体时间地点与人物冲突细节以求稳妥切题",
                        "一字不改照背原本计划被打乱题卡的开头与结尾，全程不提任何茶水花费或免门票细节，留给考官自行推断古镇消费不高",
                    ],
                    "correctIndex": 0,
                    "why": "一卡串多题的精髓在于『核不变、壳变』：中间 85 秒真实感官故事完全复用，首尾两句必须显式嵌入当前题卡的核心限定词（如免门票、茶水便宜对应 inexpensive），绝不能漏扣题眼让考官去猜。",
                },
            },
            {
                "slideId": "L6.3_s2",
                "badge": "60秒十字白板 2/3",
                "headline": "考场 1 分钟准备期写完整句 = 自杀！画「十字四格 10 个过去式关键词」",
                "explanation": (
                    "真考只给你 **60 秒** 准备！如果你低头默写第一句长句或写中文字，写完一行半就被叫停开口，说到第 40 秒必大脑空白！\n"
                    "- **十字四格白板法**：在草稿纸画个十字分成 4 格：\n"
                    "  ① **背景格**：`last autumn / highway flooded`；\n"
                    "  ② **转折格**：`took detour / stone bridge`；\n"
                    "  ③ **五感动作格**：`sipped jasmine tea / misty river / zero commercialised stalls`；\n"
                    "  ④ **升华扣题格**：`pure serendipity / memorable & cheap`。扫一个词脱口说两句短话，稳稳即兴（`improvise`）填满 120 秒！"
                ),
                "visualExample": {
                    "sentence": "Jotting down ten past-tense action keywords lets you improvise smoothly for two full minutes without awkward pauses.",
                    "highlights": [
                        {"text": "Jotting down ten past-tense action keywords", "role": "subject", "label": "60秒十字白板核心动作"},
                        {"text": "lets", "role": "verb", "label": "使役动词"},
                        {"text": "you improvise smoothly for two full minutes", "role": "object", "label": "脱稿即兴说满120秒"},
                        {"text": "without awkward pauses", "role": "modifier", "label": "告别忘词死寂卡顿"},
                    ],
                    "zhTranslation": "快速记下十个过去式动作关键词，能让你顺畅即兴发挥满整整两分钟，毫无尴尬停顿。",
                },
                "quickCheck": {
                    "question": "Part 2 的 60 秒准备时间里，白板上最应该记录哪类词？",
                    "options": [
                        "工工整整默写开头前三句完整的三十词定语从句英文稿，力求前二十秒语法零瑕疵后再现场构思后续情节",
                        "用中文快速列出四段详细故事情节提纲与成语修辞，开口后再一边回忆中文草稿一边在脑海里逐句中译英",
                        "按十字四格写下约十个英文过去式动作词、五感画面短语与结尾扣题形容词，直接给嘴巴喂好正确时态",
                    ],
                    "correctIndex": 2,
                    "why": "60 秒写完整长句最多写完一行半，后面必卡壳；写中文提纲则会造成考场『边想情节边中译英边变过去式』的三重脑力过载。直接记 10 个英文过去式动词与感官短语才能轻松即兴讲满 2 分钟。",
                },
            },
            {
                "slideId": "L6.3_s3",
                "badge": "被叫停别慌 3/3",
                "headline": "讲到 2 分钟被考官微笑打断（Thank you）是大好事！证明续航完全达标",
                "explanation": (
                    "无数第一次上考场的同学因为讲得正嗨被考官抬手说 `Thank you.` 打断，出来哭着以为自己说砸了——\n"
                    "- **考场真相**：考官手里掐着秒表，Part 2 上限硬卡 **120 秒**，到点**必须打断**进入 Part 3！能说到被考官打断，恰恰证明你没有在 1 分 10 秒时词穷冷场，流利度续航稳居 6.5~7.5 档！"
                ),
                "visualExample": {
                    "sentence": "My patient lab mentor shared practical tips that turned an overwhelming research project into a memorable milestone.",
                    "highlights": [
                        {"text": "My patient lab mentor", "role": "subject", "label": "万能人物母题核心主角"},
                        {"text": "shared", "role": "verb", "label": "过去时核心动词"},
                        {"text": "practical tips", "role": "object", "label": "具体帮助内容"},
                        {"text": "that turned an overwhelming research project into a memorable milestone", "role": "modifier", "label": "前后反差扣题(难忘里程碑)"},
                    ],
                    "zhTranslation": "我耐心的实验室导师学姐分享了许多实用技巧，把一项令人抓狂的科研项目变成了一段难忘的成长里程碑。",
                },
                "quickCheck": {
                    "question": "如果讲到 1 分 35 秒发现四格笔记已经说完了，考官还没叫停而是在点头看着你，怎么自然续命 25 秒？",
                    "options": [
                        "主动说出 That's everything I prepared for this topic card, thank you very much 提前停嘴，静等秒表走完剩余时间",
                        "顺势接上 If I get another chance next summer, I'd love to bring my parents 未来展望钩，自然再聊两句撞线两分钟",
                        "切回开头把 I'd like to talk about a memorable trip to a riverside town 整段原话放慢语速重新背诵一遍来填补空白时间",
                    ],
                    "correctIndex": 1,
                    "why": "Part 2 讲满近 2 分钟最显流利度续航；若提前 25 秒讲完笔记，挂上一句『If I get another chance..., I'd love to...』未来展望钩，既自然填满时间又能顺手秀出虚拟/条件句式，切忌提前停嘴冷场或机械复读开头。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "detour",
                "syllables": ["de", "tour"],
                "morphemeTip": "de(偏离原线) + tour(旅程) ➔ 绕道、临时改道（串讲旅行/意外/计划打乱故事灵魂词）",
                "phonetic": "/ˈdiːtʊə(r)/",
                "pos": "n.",
                "zh": "绕道，临时改道（搭 take a detour）",
            },
            {
                "word": "serendipity",
                "syllables": ["ser", "en", "dip", "i", "ty"],
                "morphemeTip": "源自童话意外发现宝藏 ➔ 机缘巧合、意外发现的美好惊喜（Part 2 考官眼前一亮的 7.5 分神词）",
                "phonetic": "/ˌserənˈdɪpəti/",
                "pos": "n.",
                "zh": "机缘巧合，意外的美好惊喜",
            },
            {
                "word": "commercialised",
                "syllables": ["com", "mer", "cial", "ised"],
                "morphemeTip": "commercial(商业的) + ised(分词形容词) ➔ 过度商业化的（吐槽热门景区、夸赞原生态小镇必用词）",
                "phonetic": "/kəˈmɜːʃəlaɪzd/",
                "pos": "adj.",
                "zh": "商业化的（常搭 overly commercialised）",
            },
            {
                "word": "tranquil",
                "syllables": ["tran", "quil"],
                "morphemeTip": "tran(穿过) + quil(平静安宁) ➔ 宁静祥和的、远离喧嚣的（地点母题替换 quiet 高级感拉满）",
                "phonetic": "/ˈtræŋkwɪl/",
                "pos": "adj.",
                "zh": "宁静的，静谧祥和的",
            },
            {
                "word": "improvise",
                "syllables": ["im", "pro", "vise"],
                "morphemeTip": "im(不) + pro(预先) + vise(看稿) ➔ 不看逐字稿即兴自然发挥；临时灵活应变",
                "phonetic": "/ˈɪmprəvaɪz/",
                "pos": "v.",
                "zh": "即兴发挥，临时应变",
            },
            {
                "word": "mentor",
                "syllables": ["men", "tor"],
                "morphemeTip": "源自荷马史诗智慧良师 Mentor ➔ 良师益友、带教前辈导师（人物母题一卡串多题核心身份词）",
                "phonetic": "/ˈmentɔː(r)/",
                "pos": "n.",
                "zh": "良师益友，带教导师/前辈",
            },
            {
                "word": "memorable",
                "syllables": ["mem", "o", "ra", "ble"],
                "morphemeTip": "memor(记忆) + able ➔ 令人难忘的、值得回味的（替换 unforgettable 更好发音不拗口）",
                "phonetic": "/ˈmemərəbl/",
                "pos": "adj.",
                "zh": "难忘的，值得纪念的",
            },
        ],
        "microReading": {
            "title": "一卡串六题核心故事：暴雨改道邂逅静谧古镇（Rainstorm Detour to a River Town）",
            "segments": [
                {"text": "Last autumn,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "my former lab", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "mentor", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "mentor"},
                {"text": "and I", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "had to", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "improvise", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "improvise"},
                {"text": "our weekend road trip when heavy rain closed the main highway.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Forced to take a", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "detour,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "detour"},
                {"text": "we", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stumbled upon", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tranquil", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "tranquil"},
                {"text": "riverside village untouched by", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "commercialised", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "commercialised"},
                {"text": "souvenir stalls.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "By pure", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serendipity,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "serendipity"},
                {"text": "sipping cheap jasmine tea beside the misty water", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "became", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "our most", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "memorable", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "memorable"},
                {"text": "escape.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "去年秋天，由于暴雨封闭了主高速，我和以前的实验室带教学姐不得不临时应变调整周末自驾计划。"
                "被迫绕道下高速后，我们意外撞见了一座宁静的临江村落，那里完全没有商业化的纪念品摊位。"
                "纯属机缘巧合，在烟雨江畔品着便宜的茉莉花茶，成了我们最难忘的一次放松之旅。"
            ),
            "comprehensionCheck": {
                "question": "仔细看上面这段 56 词万能故事核，它同时埋下了哪几个母题的嫁接锚点？",
                "options": [
                    "专门聚焦极端暴雨成因与高速公路排水工程设计缺陷，适合用来直接回答第三部分关于城市防洪基础设施建设的宏观追问",
                    "重点围绕景区纪念品商店的商业化运营模式展开利弊辩论，适合嫁接所有关于现代消费电子产品与线上购物的物品题卡",
                    "既包含同行前辈导师的人物锚点与暴雨改道的突发事件锚点，又兼具非商业化静谧古镇与平价茉莉花茶的地点休闲锚点",
                ],
                "correctIndex": 2,
                "explanation": "该故事核把良师益友（mentor ➔ 人物题）、突发改道即兴应变（improvise / detour ➔ 计划改变题）、远离商业喧嚣的静谧江畔与平价热茶（tranquil / cheap tea ➔ 安静地点与省钱活动题）融为一体，换头换尾即可通杀多张题卡。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "一卡串六题核心示范：用 3 句富有画面感的短句讲出『暴雨改道意外邂逅宁静临江古镇』：",
                "shortSentences": [
                    {
                        "en": "Last autumn, heavy rain closed the highway and forced us to take a detour.",
                        "zh": "去年秋天，暴雨封了高速，迫使我们临时绕道下高速。",
                    },
                    {
                        "en": "By pure serendipity, we stumbled upon a tranquil riverside town with zero commercialised shops.",
                        "zh": "纯属机缘巧合，我们撞见了一座毫无商业化店铺的宁静临江古镇。",
                    },
                    {
                        "en": "Sipping cheap jasmine tea by the misty river made it my most memorable trip.",
                        "zh": "在烟雨江边喝着便宜的茉莉花茶，让那趟旅程成了我最难忘的回忆。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "万能人物母题卡：用 3 句自然过去时短句串讲『耐心帮我渡过科研难关的带教学姐（通吃助人/善沟通/钦佩的人）』：",
                "shortSentences": [
                    {
                        "en": "Someone I really admire is Senior Lin, who was my patient lab mentor.",
                        "zh": "我特别钦佩的人是林学姐，她曾是我耐心的实验室带教前辈。",
                    },
                    {
                        "en": "When my experiment failed twice, she broke down complex steps into simple sketches.",
                        "zh": "当我实验连续失败两次时，她把复杂的步骤拆解成了简单易懂的手绘草图。",
                    },
                    {
                        "en": "Her calm encouragement taught me how to improvise under pressure without giving up.",
                        "zh": "她温和沉稳的鼓励教会了我如何在高压下灵活应变、绝不轻言放弃。",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "那次意料之外的改道变成了一场机缘巧合，因为我们避开了过度商业化的游客人潮。",
                "grammarHint": "动名词主语(Taking that unexpected detour) + turned into pure serendipity + because 从句。",
                "chunks": [
                    "taking that",
                    "unexpected detour",
                    "turned into",
                    "pure serendipity",
                    "because we escaped",
                    "commercialised tourist crowds",
                ],
                "distractorChunks": ["turn into", "commercialise crowd"],
                "fullSentence": "Taking that unexpected detour turned into pure serendipity because we escaped commercialised tourist crowds.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在白板上快速记下十个过去式动作词，能让你顺畅即兴讲满两分钟。",
                "grammarHint": "动名词主语(Jotting down ten past-tense action words) + 单三使役动词(lets you improvise smoothly) + 时长状语。",
                "chunks": [
                    "jotting down",
                    "ten past-tense",
                    "action words",
                    "lets you",
                    "improvise smoothly",
                    "for two full minutes",
                ],
                "distractorChunks": ["let you", "improvising smooth"],
                "fullSentence": "Jotting down ten past-tense action words lets you improvise smoothly for two full minutes.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "a lucky unexpected discovery", "paraphrase": "pure serendipity", "zh": "纯粹的机缘巧合/意外惊喜", "ruleType": "口语亮点"},
                    {"stem": "calm, peaceful and quiet", "paraphrase": "wonderfully tranquil", "zh": "静谧祥和的", "ruleType": "近义替换"},
                    {"stem": "spoiled by tourist souvenir shops", "paraphrase": "overly commercialised", "zh": "过度商业化的", "ruleType": "释义改写"},
                    {"stem": "speak naturally without a script", "paraphrase": "improvise smoothly", "zh": "顺畅即兴发挥", "ruleType": "口语升级"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 2 四大母题 一卡串多题", "Part 2 1分钟白板笔记关键词法", "serendipity detour 口语故事造句"],
    },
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
                "headline": "Part 3 第一红线：跳出“我、我妈、我室友”，把主语升维成宏观社会群体！",
                "explanation": (
                    "Part 2 考官让你讲个人经历，但一进入 **Part 3 双向抽象讨论**，考官问的是 *Why do people in general...?*\n"
                    "- ❌ **5.5 分原地踏步**：`Because I like it. My cousin Tom also likes historic towns.`（只会拿身边个例当普遍规律）；\n"
                    "- ✅ **7.0+ 社会视角升维**：开口先定性 `This phenomenon largely stems from...`，把主语换成 **`young urban commuters`**（年轻都市通勤族）、**`older retirees`**（退休长辈）与 **`households with rising disposable income`**（可支配收入提升的家庭）！"
                ),
                "visualExample": {
                    "sentence": "This phenomenon largely stems from rising disposable income and intense workplace pressure among young urban commuters.",
                    "highlights": [
                        {"text": "This phenomenon", "role": "subject", "label": "宏观社会现象主语"},
                        {"text": "largely stems from", "role": "verb", "label": "高分归因动词短语(源于)"},
                        {"text": "rising disposable income and intense workplace pressure", "role": "object", "label": "经济与社会双维动因"},
                        {"text": "among young urban commuters", "role": "modifier", "label": "宏观社会群体定位"},
                    ],
                    "zhTranslation": "这一现象在很大程度上源于年轻城市通勤族不断增长的可支配收入以及巨大的职场压力。",
                },
                "quickCheck": {
                    "question": "Part 3 考官问 'Why are slow-paced small towns becoming popular tourist spots?'，哪句切入了真正的 Part 3 社会视角？",
                    "options": [
                        "Because last month my college roommate and I travelled to a small riverside town and ate handmade noodles together.",
                        "I think this phenomenon reflects a growing desire among stressed city dwellers to escape fast-paced digital routines.",
                        "The line graph clearly illustrates that the proportion of domestic tourists visiting small towns surged dramatically.",
                    ],
                    "correctIndex": 1,
                    "why": "Part 3 考察对普遍社会现象的抽象分析能力：用 this phenomenon + stressed city dwellers 从都市通勤族逃离高压数字生活的群体心理解读成因，跳出了『我和室友』的个人叙事局限。",
                },
            },
            {
                "slideId": "L6.4_s2",
                "badge": "代际对比法 2/3",
                "headline": "Part 3 万能 45 秒展开器：「代际分群对比法（年轻人 vs 长辈）」永远有话聊",
                "explanation": (
                    "遇到任何“人们怎么看待 X”的追问，只要不把话说死，而是切出**代际差异（`a noticeable generational divide`）**，瞬间就能有条有理讲满 45 秒：\n"
                    "① 总起定调：`Well, there's actually quite a clear generational divide here.`\n"
                    "② 青年诉求：`Younger professionals tend to gravitate towards...`\n"
                    "③ 长辈诉求：`By contrast, older generations often feel nostalgic for...`"
                ),
                "visualExample": {
                    "sentence": "There is a clear generational divide: younger travellers seek novelty, whereas older residents feel nostalgic for traditional neighbourhoods.",
                    "highlights": [
                        {"text": "There is a clear generational divide:", "role": "signal", "label": "点明代际差异总纲"},
                        {"text": "younger travellers", "role": "subject", "label": "青年群体主语"},
                        {"text": "seek novelty,", "role": "verb", "label": "青年诉求(追求新奇)"},
                        {"text": "whereas", "role": "signal", "label": "分群对比路标"},
                        {"text": "older residents feel nostalgic for traditional neighbourhoods", "role": "modifier", "label": "长辈怀旧情结对比"},
                    ],
                    "zhTranslation": "这里存在明显的代际差异：年轻旅行者追求新奇感，而年长居民则对传统街区怀有怀旧情结。",
                },
                "quickCheck": {
                    "question": "Part 3 被问到 'Do people prefer reading paper books or e-books?'，怎么展开最显思辨深度？",
                    "options": [
                        "直接给出单一笼统结论，认定智能手机已全面替代传统印刷读物，如今各个年龄层的读者都只习惯在电子屏幕上快速浏览",
                        "跳过人群阅读偏好不谈，改用两分钟详细介绍古代造纸印刷技术演进历程以及现代电子墨水显示屏的硬件制造工艺流程",
                        "切出代际与场景差异：年轻通勤族偏爱电子书便携检索，而年长读者与深度阅读者仍珍视纸质书真实可触的质感与专注感",
                    ],
                    "correctIndex": 2,
                    "why": "Part 3 最忌一句话把天聊死或背诵无关科普史料；运用『代际与场景分群法（年轻通勤族看重便携 vs 年长及深度读者珍视 tangible 实体质感）』能轻松撑满 45 秒并自然调动高分对比词汇。",
                },
            },
            {
                "slideId": "L6.4_s3",
                "badge": "冷门救场 3/3",
                "headline": "考官突然问“未来实体博物馆会过时消失吗？”——先买 3 秒思考时间再辩证破题！",
                "explanation": (
                    "Part 3 考官的职责就是不断追问试探你的语言上限！碰到从未想过的冷门哲学/未来预测题，**干瞪眼沉默 5 秒会暴扣 Fluency**，而用母语者思考缓冲句则**反而加地道交流分**：\n"
                    "- **救场起手**：`That's a tricky question — I haven't thought much about it before, but off the top of my head, I'd say...`（凭我第一直觉来说…）\n"
                    "- **科技 vs 传统通杀辩证骨架**：承认数字技术提供沉浸式便利（`immersive`），但实体真实可触的震撼（`tangible`）永远不会过时被淘汰（`never become obsolete`）！"
                ),
                "visualExample": {
                    "sentence": "Off the top of my head, virtual tours offer immersive previews, yet tangible historic artefacts will never become obsolete.",
                    "highlights": [
                        {"text": "Off the top of my head,", "role": "signal", "label": "7.5分即兴救场缓冲句(凭第一直觉)"},
                        {"text": "virtual tours", "role": "subject", "label": "数字科技主语"},
                        {"text": "offer immersive previews,", "role": "object", "label": "退一步承认沉浸式预览便利"},
                        {"text": "yet", "role": "signal", "label": "辩证转折"},
                        {"text": "tangible historic artefacts will never become obsolete", "role": "modifier", "label": "点出实体触感永不过时"},
                    ],
                    "zhTranslation": "凭我第一直觉来说，虚拟导览能提供沉浸式预览，但真实可触的历史文物永远不会过时。",
                },
                "quickCheck": {
                    "question": "Part 3 遇到完全陌生的抽象难题大脑一时空白，考场上哪种反应最能保住 7 分流利度？",
                    "options": [
                        "自然接话 That's an intriguing angle — off the top of my head, I'd say... 赢得三秒构思缓冲，再从经济或代际切口展开",
                        "先低头沉默七八秒在心里把中文腹稿译成从句，再用 From an academic standpoint, it is universally true that... 开启作答",
                        "直接开口说 Sorry, I have no ideas about museums right now, please change the question 要求考官换个日常题",
                    ],
                    "correctIndex": 0,
                    "why": "雅思口语考官在 Part 3 无权替考生更换题目，而长时间冷场沉默会重扣流利度；用『That's an intriguing angle — off the top of my head...』属于母语者自然的观点构思标记（content planning），既不扣分还能体面买下 3 秒破题时间。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "phenomenon",
                "syllables": ["phe", "nom", "e", "non"],
                "morphemeTip": "phen(显现) + omenon ➔ 社会普遍现象（Part 3 第一句把具体问题拔高到宏观社会分析的定海神针）",
                "phonetic": "/fəˈnɒmɪnən/",
                "pos": "n.",
                "zh": "（社会或自然）现象",
            },
            {
                "word": "generational",
                "syllables": ["gen", "er", "a", "tion", "al"],
                "morphemeTip": "generation(一代人) + al ➔ 代际之间的（Part 3 分群展开王牌词伙：a generational divide / shift）",
                "phonetic": "/ˌdʒenəˈreɪʃənl/",
                "pos": "adj.",
                "zh": "代际的，两代人之间的",
            },
            {
                "word": "nostalgic",
                "syllables": ["nos", "tal", "gic"],
                "morphemeTip": "nost(归家) + alg(思念) + ic ➔ 怀旧的、眷恋往昔的（分析长辈心理与老街老物件高频词，搭 for）",
                "phonetic": "/nɒˈstældʒɪk/",
                "pos": "adj.",
                "zh": "怀旧的，念旧的（搭 feel nostalgic for）",
            },
            {
                "word": "disposable",
                "syllables": ["dis", "pos", "a", "ble"],
                "morphemeTip": "dispose(自由支配) + able ➔ 可自由支配的（disposable income 可支配收入，分析一切消费旅游热潮底层经济词）",
                "phonetic": "/dɪˈspəʊzəbl/",
                "pos": "adj.",
                "zh": "可自由支配的；一次性的",
            },
            {
                "word": "immersive",
                "syllables": ["im", "mer", "sive"],
                "morphemeTip": "im(浸入) + mers + ive ➔ 身临其境沉浸式的（讨论 VR、在线教育、电影院与展览必用词）",
                "phonetic": "/ɪˈmɜːsɪv/",
                "pos": "adj.",
                "zh": "沉浸式的，身临其境的",
            },
            {
                "word": "tangible",
                "syllables": ["tan", "gi", "ble"],
                "morphemeTip": "tang(触摸) + ible ➔ 真实可触的、有形的（对比纸书 vs 电子屏幕、实体店 vs 网购、博物馆 vs 虚拟游核心词）",
                "phonetic": "/ˈtændʒəbl/",
                "pos": "adj.",
                "zh": "真实可触的，有形的",
            },
            {
                "word": "obsolete",
                "syllables": ["ob", "so", "lete"],
                "morphemeTip": "ob(离开) + solete(惯常使用) ➔ 过时的、被时代淘汰的（通杀一切“未来 X 会不会消失”Part 3 预测题！）",
                "phonetic": "/ˈɒbsəliːt/",
                "pos": "adj.",
                "zh": "过时的，被淘汰的（搭 become obsolete）",
            },
        ],
        "microReading": {
            "title": "Part 3 深度追问：数字浪潮下传统博物馆与历史街区会过时吗？（Digital Era vs Heritage）",
            "segments": [
                {"text": "That's an intriguing question —", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "off the top of my head,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "I doubt", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "physical museums or historic streets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "will ever become", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "obsolete.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "obsolete"},
                {"text": "Granted,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "3D headsets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deliver", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remarkably", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "immersive", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "immersive"},
                {"text": "virtual tours.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Yet this cultural travel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "phenomenon", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "phenomenon"},
                {"text": "keeps growing with rising", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "disposable", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "disposable"},
                {"text": "income.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Despite a", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generational", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "generational"},
                {"text": "gap where seniors feel", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "nostalgic", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "nostalgic"},
                {"text": "and youths chase novelty,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "everyone craves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tangible", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "tangible"},
                {"text": "human connection beyond glowing screens.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "这是个很有意思的问题——凭我第一直觉来说，我认为实体博物馆或历史老街绝不会过时被淘汰。"
                "诚然，3D 头显能提供极具沉浸感的虚拟导览。但随着可支配收入的提高，这种文化实地探访现象仍在持续升温。"
                "尽管存在长辈怀旧、年轻人猎奇的代际差异，但每个人都渴望在发光屏幕之外获得真实可触的人文联结。"
            ),
            "comprehensionCheck": {
                "question": "这段 63 词的 Part 3 满分回答同时调用了哪三大高分武器？",
                "options": [
                    "先用即兴救场短语自然缓冲开篇，再做数字沉浸与实体可触的辩证让步对比，最后切入可支配收入与代际差异升维收尾",
                    "先讲述自己童年参观博物馆的详细个人故事，再逐年列举三维头显设备的硬件销量数据，最后呼吁政府全面免除景区门票",
                    "全程保持中立不表达个人判断，仅用六个并列简单句依次罗列虚拟旅游与传统历史街区各自在票价和交通上的表面优劣",
                ],
                "correctIndex": 0,
                "explanation": "示范段将『即兴救场缓冲（off the top of my head）➔ 科技与传统辩证对比（immersive vs tangible / obsolete）➔ 经济与代际宏观升维（disposable income + generational gap）』融为一体，可迁移至一切文化与科技碰撞题。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 代际对比万能模板：用 3 句短句对比『年轻上班族与长辈对历史老街的不同情感诉求』：",
                "shortSentences": [
                    {
                        "en": "Well, I think this phenomenon shows a clear generational divide in urban life.",
                        "zh": "嗯，我觉得这一现象体现了城市生活中明显的代际差异。",
                    },
                    {
                        "en": "Older residents often feel nostalgic for historic alleys that preserve childhood memories.",
                        "zh": "年长居民往往对保存着童年记忆的历史老巷怀有深厚的怀旧感。",
                    },
                    {
                        "en": "Meanwhile, young commuters with higher disposable income visit them mainly to unwind.",
                        "zh": "与此同时，可支配收入较高的年轻通勤族逛老街主要是为了放松解压。",
                    },
                ],
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "Part 3 冷门未来预测救场：被问『数字屏幕会让实体博物馆或纸质书彻底过时吗？』：",
                "shortSentences": [
                    {
                        "en": "That's a tricky question, but off the top of my head, I doubt they'll ever become obsolete.",
                        "zh": "这问题挺有挑战的，不过凭第一直觉，我觉得它们绝不会过时被淘汰。",
                    },
                    {
                        "en": "Granted, virtual reality offers an immersive and convenient preview from home.",
                        "zh": "诚然，虚拟现实确实能在家里提供沉浸式又方便的预览体验。",
                    },
                    {
                        "en": "Yet standing right beside tangible historic objects creates awe that screens cannot replace.",
                        "zh": "但亲身站在真实可触的历史器物旁所带来的震撼，是屏幕无法取代的。",
                    },
                ],
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "这一现象很大程度上源于年轻城市通勤族不断增长的可支配收入与巨大职场压力。",
                "grammarHint": "宏观主语(This phenomenon) + largely stems from + 并列名词宾语 + among young urban commuters。",
                "chunks": [
                    "this phenomenon",
                    "largely stems from",
                    "rising disposable income",
                    "and intense",
                    "workplace pressure among",
                    "young urban commuters",
                ],
                "distractorChunks": ["is stemmed from", "phenomena stems"],
                "fullSentence": "This phenomenon largely stems from rising disposable income and intense workplace pressure among young urban commuters.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "凭我第一直觉来说，虚拟导览能提供沉浸式预览，但真实可触的文物永远不会过时。",
                "grammarHint": "Off the top of my head, + 主句1(virtual tours offer immersive previews,) + yet 主句2(tangible artefacts will never become obsolete)。",
                "chunks": [
                    "off the top of my head,",
                    "virtual tours offer",
                    "immersive previews,",
                    "yet tangible",
                    "historic artefacts will",
                    "never become obsolete",
                ],
                "distractorChunks": ["on top of my head", "never obsolete"],
                "fullSentence": "Off the top of my head, virtual tours offer immersive previews, yet tangible historic artefacts will never become obsolete.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "money left to spend freely", "paraphrase": "disposable income", "zh": "可支配收入", "ruleType": "近义替换"},
                    {"stem": "attitude gap between age groups", "paraphrase": "generational divide", "zh": "代际差异，代沟", "ruleType": "学术升级"},
                    {"stem": "physical and able to be touched", "paraphrase": "tangible", "zh": "真实可触的，有形的", "ruleType": "近义替换"},
                    {"stem": "outdated and replaced by new tech", "paraphrase": "obsolete", "zh": "过时的，被淘汰的", "ruleType": "近义替换"},
                ],
            },
        ],
        "optionalSearchKeywords": ["雅思口语 Part 3 买时间缓冲句", "Part 3 社会视角 代际对比法", "immersive tangible obsolete 口语万金油"],
    },
    {
        "lessonId": "L6.5",
        "stageId": "stage_6",
        "order": 57,
        "skillTag": "listening",
        "title": "考前冲刺（一）听力 1.2x 盲打压测、黄金 30 秒抢读与剑桥四步精听复盘 SOP",
        "subtitle": "平时练 1.2 倍速首键反应 < 1.5 秒，上考场听原速就像慢动作！死守机考最后 2 分钟大小写单复数生死排查",
        "estimatedMinutes": 35,
        "practiceMinutes": 95,
        "arenaJumpModule": "listening",
        "star3Homework": "在听力语料盲打舱开启 1.2x 倍速压测完成 50 个双写易错必拼词零错闯关，确保首键反应时间低于 1.5 秒",
        "slides": [
            {
                "slideId": "L6.5_s1",
                "badge": "降维压测 1/3",
                "headline": "为什么在家 1.0x 能听懂，上考场却漏听？用 1.2x 盲打练出零延迟指尖本能",
                "explanation": (
                    "考场紧张情绪会吃掉约 30% 的工作记忆：如果你听到 `accommodation` 还要停下来想 3 秒“到底几个 c 几个 m”，音频后面两道题已经滑过去了！\n"
                    "- 冲刺期进入**听力语料盲打舱开启 `1.2x` 倍速压测**：要求听到词首音节 **`1.5 秒内`** 手指自动敲击键盘，把双写与长词内化为不占脑容量的肌肉本能。"
                ),
                "visualExample": {
                    "sentence": "Please note that campus accommodation requires advance confirmation, whereas shuttle maintenance occurs every Tuesday.",
                    "highlights": [
                        {"text": "Please note that", "role": "signal", "label": "Part 2 答案预警信号"},
                        {"text": "campus accommodation", "role": "subject", "label": "头号必拼词(双c双m且不可数!)"},
                        {"text": "requires", "role": "verb", "label": "单数谓语印证不可数"},
                        {"text": "advance confirmation,", "role": "object", "label": "核心宾语"},
                        {"text": "whereas shuttle maintenance occurs every Tuesday", "role": "modifier", "label": "高频易错词(main-te-nance)"},
                    ],
                    "zhTranslation": "请注意，校内住宿需要提前确认，而班车维护则在每周二进行。",
                },
                "quickCheck": {
                    "question": "以下哪一组是剑桥听力拼写错误率最高、冲刺期必须 100% 盲打零失误的正确拼写？",
                    "options": [
                        "acommodation / maintainance / enviroment",
                        "accomodation / maintenence / enviornment",
                        "accommodation / maintenance / environment",
                    ],
                    "correctIndex": 2,
                    "why": "这三词是剑桥听力高频拼写杀手：accommodation 必须双 c 双 m；maintenance 中间音节是 -ten-（切忌受动词 maintain 干扰误写为 -tain-）；environment 中间绝不能漏掉字母 n。",
                },
            },
            {
                "slideId": "L6.5_s2",
                "badge": "黄金30秒 2/3",
                "headline": "播音前黄金 30 秒三步锁定：字数红线 ➔ 冠词语法槽 ➔ 英文发音预演",
                "explanation": (
                    "音频给你的读题间隙千万别发呆只看中文意思！飞速完成三步预判：\n"
                    "1. 看清 **`ONE WORD AND/OR A NUMBER`**（超字数直接判零分）；\n"
                    "2. 圈出空前限定词：看到 `a / an / each` 锁死**单数可数名词**；看到 `various / free of` 预判复数或不可数；\n"
                    "3. 在脑海里**默念一遍题干锚点词的英文读音**（只看字形不激活声音记忆，耳朵抓不住连读与 179 同义改写！）。"
                ),
                "visualExample": {
                    "sentence": "Completing an introductory statistics module is a mandatory prerequisite before accessing confidential survey archives.",
                    "highlights": [
                        {"text": "Completing an introductory statistics module", "role": "subject", "label": "题干同义替换主语"},
                        {"text": "is", "role": "verb", "label": "系动词"},
                        {"text": "a mandatory prerequisite", "role": "object", "label": "冠词 a 锁死单数可数答案词"},
                        {"text": "before accessing confidential survey archives", "role": "modifier", "label": "学术档案场景限定"},
                    ],
                    "zhTranslation": "在查阅机密调查档案之前，修完一门统计学入门模块是强制性的先决条件。",
                },
                "quickCheck": {
                    "question": "填空题干为 'Delegates must retain an original ____ for travel reimbursement.'，未听音频前你能 100% 确定什么？",
                    "options": [
                        "受空前不定冠词与形容词限定，空格处必填单数可数名词，检查时绝不能误加复数词尾",
                        "受空前元音不定冠词直接决定，填入空格的那个核心名词本身也必须以元音音素开头才合规",
                        "既然句尾出现了差旅报销抽象名词，空格处应填入副词或过去分词来共同构成复合定语修饰",
                    ],
                    "correctIndex": 0,
                    "why": "空前有『不定冠词 an + 形容词 original』，空格处在语法槽位上铁定是单数可数名词（如 invoice 或 receipt），绝不能加复数 -s；注意 an 是因为紧邻的 original 以元音音素开头，并不要求空格里的名词也以元音开头！",
                },
            },
            {
                "slideId": "L6.5_s3",
                "badge": "急救与复盘 3/3",
                "headline": "机考最后 120 秒生死排查 & 剑桥真题「四步精听复盘 SOP」",
                "explanation": (
                    "**机考听力结束后只有 2 分钟检查时间**（没有纸笔考的 10 分钟）！必须边听边直接把词敲进框里：\n"
                    "- **最后 120 秒只查三件事**：① 填空统一用标准首字母大写或 **全大写（ALL CAPS）** 规避专名漏大写；② 无冠词可数名词查漏 `-s`；③ 双写字母手滑检查；\n"
                    "- **考后四步精听 SOP**：① 原速模考 ➔ ② 不看文本重听错题句抓漏音 ➔ ③ 对照文本标出**连读吞音**与 **179 同义替换对** ➔ ④ 调至 `1.2x` 跟读盲打入错词库！"
                ),
                "visualExample": {
                    "sentence": "Actually, the keynote venue shifted from the main library to the central auditorium near the east gate.",
                    "highlights": [
                        {"text": "Actually,", "role": "signal", "label": "自我修正排雷路标(前文library作废!)"},
                        {"text": "the keynote venue", "role": "subject", "label": "题干定位主语"},
                        {"text": "shifted", "role": "verb", "label": "变更动词"},
                        {"text": "from the main library", "role": "modifier", "label": "被推翻的前置干扰项"},
                        {"text": "to the central auditorium", "role": "modifier", "label": "最终有效答案词"},
                    ],
                    "zhTranslation": "实际上，主旨演讲的场地已经从主图书馆改到了东门附近的中央大礼堂。",
                },
                "quickCheck": {
                    "question": "机考听力填空时，关于大小写最省心且雅思官方 100% 认可的做法是什么？",
                    "options": [
                        "不论普通名词还是月份、星期与城市专有名词，一律统一采用全小写字母输入，阅卷系统会自动忽略大小写差异",
                        "拿不准星期、街道或场馆专名是否需首字母大写时，填空答案统一采用全大写字母输入，拼写准确即判满分",
                        "对大小写或单复数拿不准时，在同一个输入框内用斜杠并列写出两种候选形式，阅卷系统只要扫到正确项即给分",
                    ],
                    "correctIndex": 1,
                    "why": "雅思官方阅卷规则明确认可听力与阅读填空全程使用全大写（ALL CAPS，如 AUDITORIUM / WEDNESDAY），彻底免除专名漏大写的失分风险；而在同一空内用斜杠并列写两个候选词会直接被判超字数或零分。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "accommodation",
                "syllables": ["ac", "com", "mo", "da", "tion"],
                "morphemeTip": "ac + com + mod + ation ➔ 住宿（听力必拼第一死穴：牢记【双 c 双 m】，且为不可数名词永不加 s！）",
                "phonetic": "/əˌkɒməˈdeɪʃn/",
                "pos": "n.",
                "zh": "住宿，膳宿（不可数，双c双m）",
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "main + ten(注意中间是 ten 不是 tain！) + ance ➔ 设施维护、保养（Part 1/2 场馆租房必拼词）",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养",
            },
            {
                "word": "itinerary",
                "syllables": ["i", "tin", "er", "a", "ry"],
                "morphemeTip": "itiner(行程路线) + ary ➔ 详细旅行日程单、考察安排表",
                "phonetic": "/aɪˈtɪnərəri/",
                "pos": "n.",
                "zh": "旅行日程，行程单",
            },
            {
                "word": "confidential",
                "syllables": ["con", "fi", "den", "tial"],
                "morphemeTip": "con + fid(信任) + ential ➔ 机密的、严格保密的",
                "phonetic": "/ˌkɒnfɪˈdenʃl/",
                "pos": "adj.",
                "zh": "机密的，保密的",
            },
            {
                "word": "prerequisite",
                "syllables": ["pre", "req", "ui", "site"],
                "morphemeTip": "pre(预先) + requis(要求) + ite ➔ 先决条件、选课前置要求",
                "phonetic": "/ˌpriːˈrekwɪzɪt/",
                "pos": "n.",
                "zh": "先决条件，前置必修课",
            },
            {
                "word": "reimbursement",
                "syllables": ["re", "im", "burse", "ment"],
                "morphemeTip": "re(退回) + im + burse(钱包) + ment ➔ 差旅费报销、偿还",
                "phonetic": "/ˌriːɪmˈbɜːsmənt/",
                "pos": "n.",
                "zh": "报销，费用偿还",
            },
            {
                "word": "auditorium",
                "syllables": ["au", "di", "to", "ri", "um"],
                "morphemeTip": "audi(听) + torium(大型场所) ➔ 大礼堂、学术报告厅（校园地图与讲座高频必拼词）",
                "phonetic": "/ˌɔːdɪˈtɔːriəm/",
                "pos": "n.",
                "zh": "大礼堂，学术报告厅",
            },
        ],
        "microReading": {
            "title": "学术会议场地变更与差旅报销音频脚本（Conference Briefing Audio Script）",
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
                "在下载更新后的会议日程单之前，各位代表请注意两项紧急变更。"
                "由于 B 厅正在进行空调维护，周五的开幕讲座已改至中央大礼堂举行。"
                "关于过夜住宿，保留酒店原始发票依然是申请差旅报销的严格先决条件。"
                "最后，所有参会者的医疗记录均予以严格保密。"
            ),
            "comprehensionCheck": {
                "question": "若题干问 'Friday's opening lecture will take place in the ____.'（ONE WORD ONLY），正确答案与排雷逻辑是？",
                "options": [
                    "填 central auditorium：必须完整保留方位修饰词与核心场馆名以确保表意精确，题干前的定冠词不计入一词上限",
                    "填 auditorium：前置听到的 Hall B 因空调维修已作废，迁往动词锁定最终场地，且受一词上限约束须舍弃修饰词",
                    "填 Hall B：音频最先明确报出的会议厅编号即为周五开幕讲座原定举办地，后半句提到的礼堂属于备用分论坛场地",
                ],
                "correctIndex": 1,
                "explanation": "听力冲刺必须同时防住双重陷阱：一是前置干扰项 Hall B 因空调维护已被替换作废，relocated to 才指向真实场地；二是严守 ONE WORD ONLY 红线，去掉修饰词 central 只填核心名词 auditorium（填两词超字数直接零分）。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【弱读与多音节重音特训】注意句中代词 their 弱读为 /ðə/，定冠词 the 在元音音素前读 /ðiː/，多音节长名词需紧抓重读音节与弱读央元音 /ə/：",
                "speakText": "Actually, all exchange students must confirm their campus accommodation before downloading the orientation itinerary.",
                "template": "Actually, all exchange students must confirm their campus [0] before downloading the orientation [1].",
                "expectedWords": ["accommodation", "itinerary"],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【失去爆破与介词弱读特训】注意过去分词词尾 /d/ 与介词 to 衔接时 to 弱读为 /tə/，三音节及以上名词的非重读中音节常弱化为央元音 /ə/：",
                "speakText": "Due to routine air-conditioning maintenance, Friday's keynote lecture has relocated to the central auditorium.",
                "template": "Due to routine air-conditioning [0], Friday's keynote lecture has relocated to the central [1].",
                "expectedWords": ["maintenance", "auditorium"],
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "compulsory prior requirement", "paraphrase": "mandatory prerequisite", "zh": "强制性的先决条件", "ruleType": "听力179替换"},
                    {"stem": "detailed travel schedule", "paraphrase": "updated itinerary", "zh": "更新后的行程单", "ruleType": "听力179替换"},
                    {"stem": "kept strictly private", "paraphrase": "kept confidential", "zh": "严格保密", "ruleType": "听力179替换"},
                    {"stem": "claiming travel money back", "paraphrase": "travel reimbursement", "zh": "差旅费用报销", "ruleType": "听力179替换"},
                ],
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "冠词槽位锁定：空前出现不定冠词 a 与形容词 mandatory，空格处必须填入单数可数名词：",
                "contextBefore": "Passing the laboratory safety quiz is a mandatory",
                "contextAfter": "for all first-year chemistry undergraduates.",
                "answers": ["prerequisite", "PREREQUISITE", "Prerequisite"],
                "speakText": "Before you touch any equipment, please remember that passing the laboratory safety quiz is a mandatory prerequisite for all first-year chemistry undergraduates.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "保留酒店原始发票依然是申请差旅报销的严格先决条件。",
                "grammarHint": "动名词单数主语(Retaining your original hotel invoice) + 单三系动词(remains) + a strict prerequisite for travel reimbursement。",
                "chunks": [
                    "retaining your",
                    "original hotel invoice",
                    "remains a",
                    "strict prerequisite",
                    "for travel",
                    "reimbursement",
                ],
                "distractorChunks": ["remain a", "reimbursements for"],
                "fullSentence": "Retaining your original hotel invoice remains a strict prerequisite for travel reimbursement.",
            },
        ],
        "optionalSearchKeywords": ["雅思听力 1.2倍速 必拼词", "雅思机考听力 最后2分钟检查清单", "剑桥真题 四步精听复盘法"],
    },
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
                "headline": "机考阅读 60 分钟零誊写缓冲！死守「18 + 20 + 22 分钟」分段止损红线",
                "explanation": (
                    "剑桥三篇阅读难度阶梯递增，平分各 20 分钟必导致 Passage 3 崩盘写不完！按机考顶栏倒计时硬卡三个止损节点：\n"
                    "- **Passage 1（倒计时剩 `42:00` 前收工 · 18 分钟）**：以按时间顺序（`chronological`）排列的填空与基础判断为主，目标错 `≤ 1` 题，拿满保底分；\n"
                    "- **Passage 2（剩 `22:00` 前收工 · 20 分钟）**：用平行阅读法处理段落配对 + 人名观点配对；\n"
                    "- **Passage 3（最后 `22` 分钟全力攻坚）**：拆解抽象长难句与 `YES/NO/NOT GIVEN` 思辨题。"
                ),
                "visualExample": {
                    "sentence": "Arranged in chronological order, Passage 1 gap-fills reward rapid anchor scanning rather than word-by-word translation.",
                    "highlights": [
                        {"text": "Arranged in chronological order,", "role": "modifier", "label": "按时间顺序排列特征"},
                        {"text": "Passage 1 gap-fills", "role": "subject", "label": "第一篇细节填空题主语"},
                        {"text": "reward", "role": "verb", "label": "核心动词"},
                        {"text": "rapid anchor scanning", "role": "object", "label": "快速锚点扫读策略"},
                        {"text": "rather than word-by-word translation", "role": "modifier", "label": "戒掉逐字慢翻恶习"},
                    ],
                    "zhTranslation": "第一篇填空题多按时间顺序排列，奖励快速锚点扫读，而非逐字翻译。",
                },
                "quickCheck": {
                    "question": "考场上做 Passage 2 某道乱序段落信息配对题已耗费 90 秒仍无头绪，此时最科学的“保 7 争 8”操作是？",
                    "options": [
                        "坚持按题号顺序死磕到底，把整篇文章从头逐词重读两遍直至百分之百锁定该题出处，绝不带着疑问往后做题",
                        "果断凭已读段落印象先选一个最可能字母并点亮机考复查小旗，立刻推进后面高性价比的顺序填空与人名观点题",
                        "暂时将该题留空不选以防干扰思路，等最后交卷铃响前十秒若仍未回头重读原文，再直接空着提交保住已做题目",
                    ],
                    "correctIndex": 1,
                    "why": "阅读 40 题每题分值完全相同且无倒扣分：绝不能为一道乱序配对难题耗掉 Passage 3 宝贵时间，也绝不能留空白交卷；先选最可能项并点亮机考 Review 小旗、优先稳拿顺序题分数才是考场最优止损策略。",
                },
            },
            {
                "slideId": "L6.6_s2",
                "badge": "平行清盘 2/3",
                "headline": "平行阅读冲刺纪律：先花 45 秒打包双题型锚点，顺读一段同时消两题！",
                "explanation": (
                    "遇到【乱序段落匹配 / Heading】+【人名观点】+【顺序判断/填空】组合篇时，严禁把 900 词长文返工读三遍：\n"
                    "1. 读正文前花 **45 秒** 圈全所有大写人名/年份，并记住顺序题的前 2 道锚点；\n"
                    "2. **从 A 段往后逐段精扫首二句与转折句**：每读完一段，低头把这段能解决的 Heading、人名观点和顺序题**一次性同步勾掉**；\n"
                    "3. 人名观点盯死让步从句逗号后的主句动词（`corroborate` 印证 vs `contradict` 反驳）！"
                ),
                "visualExample": {
                    "sentence": "While early historians voiced strong skepticism, recent empirical ice-core data corroborate the abrupt warming hypothesis.",
                    "highlights": [
                        {"text": "While early historians voiced strong skepticism,", "role": "modifier", "label": "让步从句旧质疑(常设诱饵选项!)"},
                        {"text": "recent empirical ice-core data", "role": "subject", "label": "核心实证主语"},
                        {"text": "corroborate", "role": "verb", "label": "538核心同义词(证实/印证)"},
                        {"text": "the abrupt warming hypothesis", "role": "object", "label": "被证实的核心假说"},
                    ],
                    "zhTranslation": "尽管早期历史学家曾表达强烈质疑，但近期冰芯实证数据印证了气候骤变假说。",
                },
                "quickCheck": {
                    "question": "Passage 3 某学者原话为 'Although initial shallow samples appeared ambiguous, deep-core measurements confirm rapid shifts.'，该学者的真正结论是什么？",
                    "options": [
                        "深层冰芯钻探测量数据证实了气候曾发生快速剧变",
                        "现有冰芯样本整体模棱两可，尚不足以得出确定结论",
                        "浅层样本与深层钻探结果相悖，说明古气候演进缓慢",
                    ],
                    "correctIndex": 0,
                    "why": "Although / While 让步复合句的核心结论永远落在逗号后的主句（deep-core measurements confirm rapid shifts）；剑桥阅读最常截取前半句让步从句中的 ambiguous 伪造干扰选项钓走跳读考生。",
                },
            },
            {
                "slideId": "L6.6_s3",
                "badge": "最后2分钟 3/3",
                "headline": "终场前 2 分钟科学止损口诀：定位句无比较/因果词秒判 NG，残余配对看高频主题",
                "explanation": (
                    "考场倒计时最后 2 分钟稳拿额外 2~3 分的急救纪律：\n"
                    "1. **NG 零脑补铁律**：定位句读两遍，原文只说 A 和 B 都空前增长（`unprecedented`），题干却问 *A 比 B 更快/更可靠* ➔ **找不到比较关系 = 1 秒选 `NOT GIVEN`**，绝不回翻全文找根本不存在的数据！\n"
                    "2. **残题零留白**：若剩最后 60 秒还有 2 道乱序选择题未做完，排除含极端绝对词（`all / only / completely eliminate`）的选项，优先选紧扣全文核心主题词的温和概括项，**40 题必须 100% 填满**！"
                ),
                "visualExample": {
                    "sentence": "This ambiguous inscription neither confirms nor contradicts the royal timeline proposed by earlier archaeologists.",
                    "highlights": [
                        {"text": "This ambiguous inscription", "role": "subject", "label": "含糊证据主语"},
                        {"text": "neither confirms nor contradicts", "role": "verb", "label": "既不证实也不反驳"},
                        {"text": "the royal timeline", "role": "object", "label": "争议焦点对象"},
                        {"text": "proposed by earlier archaeologists", "role": "modifier", "label": "过去分词后置修饰"},
                    ],
                    "zhTranslation": "这段含义模糊的铭文既未证实也未反驳早期考古学家提出的王室时间线。",
                },
                "quickCheck": {
                    "question": "倒计时仅剩 45 秒，Passage 3 最后两道单选题来不及精读原文，以下哪个选项从剑桥命题规律看大概率是错误干扰项？",
                    "options": [
                        "The new analytical method may help researchers address certain limitations of prior models.",
                        "Recent empirical findings suggest a more nuanced relationship than scholars earlier assumed.",
                        "The discovery will completely eliminate all future climate uncertainties worldwide.",
                    ],
                    "correctIndex": 2,
                    "why": "《剑桥真题》阅读选材源自严谨科普与学术期刊，正确选项往往使用 may help / certain limitations / suggest 等审慎分寸表达；凡出现 completely eliminate all... 等双重极端武断绝对词的选项，绝大多数属于故意捏造的错误干扰项。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "chronological",
                "syllables": ["chron", "o", "log", "i", "cal"],
                "morphemeTip": "chron(时间) + o + logical ➔ 按时间先后顺序排列的",
                "phonetic": "/ˌkrɒnəˈlɒdʒɪkl/",
                "pos": "adj.",
                "zh": "按时间先后顺序的",
            },
            {
                "word": "corroborate",
                "syllables": ["cor", "rob", "o", "rate"],
                "morphemeTip": "cor + robor(力量) + ate ➔ 用新实证数据证实、印证（阅读 538 高频替换 confirm / back up）",
                "phonetic": "/kəˈrɒbəreɪt/",
                "pos": "v.",
                "zh": "（用新证据）证实，印证",
            },
            {
                "word": "contradict",
                "syllables": ["con", "tra", "dict"],
                "morphemeTip": "contra(反) + dict(说) ➔ 反驳、与…正面矛盾（FALSE/NO 判定核心词）",
                "phonetic": "/ˌkɒntrəˈdɪkt/",
                "pos": "v.",
                "zh": "与…相矛盾，反驳",
            },
            {
                "word": "ambiguous",
                "syllables": ["am", "big", "u", "ous"],
                "morphemeTip": "ambi(两边) + ig + uous ➔ 模棱两可的、含糊不清的",
                "phonetic": "/æmˈbɪɡjuəs/",
                "pos": "adj.",
                "zh": "模棱两可的，含糊不清的",
            },
            {
                "word": "empirical",
                "syllables": ["em", "pir", "i", "cal"],
                "morphemeTip": "empir(实验观测) + ical ➔ 基于实验或实地观测实证的（对应纯理论猜想 theoretical）",
                "phonetic": "/ɪmˈpɪrɪkl/",
                "pos": "adj.",
                "zh": "实证的，以实验观测为依据的",
            },
            {
                "word": "skepticism",
                "syllables": ["skep", "ti", "cism"],
                "morphemeTip": "skept(审视怀疑) + icism ➔ 怀疑态度（Passage 3 人名态度配对必考词）",
                "phonetic": "/ˈskeptɪsɪzəm/",
                "pos": "n.",
                "zh": "怀疑态度，质疑",
            },
            {
                "word": "unprecedented",
                "syllables": ["un", "prec", "e", "dent", "ed"],
                "morphemeTip": "un(无) + precedent(先例) + ed ➔ 史无前例的、空前的",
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
                {"text": "initially voiced strong", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "skepticism", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "skepticism"},
                {"text": "over", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambiguous", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "ambiguous"},
                {"text": "shallow samples,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modern deep-drilling measurements", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clearly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "corroborate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "corroborate"},
                {"text": "abrupt temperature shifts", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and directly", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contradict", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "contradict"},
                {"text": "earlier textbook assumptions that pre-industrial climate change always unfolded gradually.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "跨越数千年、按时间顺序层层排列的南极冰芯，提供了关于远古大气碳含量的史无前例的实证记录。"
                "尽管几位地质学家起初曾对含义模糊的表层样本表示强烈质疑，但现代深钻测量数据清晰印证了气温骤变的存在，"
                "并直接推翻了此前教科书认为工业化前气候变化总是缓慢演进的假设。"
            ),
            "comprehensionCheck": {
                "question": "根据上述 Passage 3 节选，判断题 'Modern deep-drilling data support the textbook assumption of gradual ancient climate change.' 应如何判定？",
                "options": [
                    "判 TRUE：原文前半句提到地质学家曾质疑浅层样本，后半句印证了教科书关于前工业时代气候平稳演进的传统定论",
                    "判 NOT GIVEN：原文仅记录了南极冰芯中的远古碳含量变化，并未提及现代深钻数据与早期教科书假设是否存在冲突",
                    "判 FALSE：原文主句明确写深钻测量结果直接反驳了气候缓慢演进的旧教科书假设，与题干的支持形成正面反义冲突",
                ],
                "correctIndex": 2,
                "explanation": "锁定主句核心谓语 directly contradict（直接反驳推翻）与题干谓语 support（支持）的正面极性冲突，earlier textbook assumptions that... unfolded gradually 对应题干 gradual ancient climate change，铁证判 FALSE / NO。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "confirm with solid new data", "paraphrase": "corroborate", "zh": "（用实证）证实，印证", "ruleType": "阅读538替换"},
                    {"stem": "prove the exact opposite of", "paraphrase": "directly contradict", "zh": "直接反驳，与…相矛盾", "ruleType": "阅读538替换"},
                    {"stem": "open to unclear interpretations", "paraphrase": "ambiguous", "zh": "模棱两可的，含糊的", "ruleType": "阅读538替换"},
                    {"stem": "based on real observation tests", "paraphrase": "empirical", "zh": "实证的，基于实验观察的", "ruleType": "阅读538替换"},
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Deep-drilling measurements in Antarctica corroborate abrupt pre-industrial temperature shifts, while Greenland ice cores also reveal unprecedented atmospheric carbon fluctuations.",
                "evidencePhrase": "Greenland ice cores also reveal unprecedented atmospheric carbon fluctuations",
                "statement": "Antarctic ice-core measurements prove more reliable than Greenland ice cores for tracking ancient carbon fluctuations.",
                "answer": "NOT GIVEN",
                "step1Hint": "借助题干专有名词 Antarctica、Greenland 与概念词 carbon 定位到原文并列句后半分句，核对原文对两地冰芯测量数据的具体表述。",
                "explanation": "90 秒防脑补铁律：原文仅并列陈述两地冰芯各自的发现，对两者可靠度高低只字未提（强加比较级 = 秒选 NOT GIVEN）！",
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Although several geologists initially voiced strong skepticism over ambiguous shallow samples, modern deep-drilling measurements clearly corroborate abrupt temperature shifts and directly contradict gradualist assumptions.",
                "evidencePhrase": "directly contradict gradualist assumptions",
                "statement": "Recent deep-drilling evidence backs up the traditional belief that pre-industrial climate shifts occurred slowly.",
                "answer": "FALSE",
                "step1Hint": "借助题干锚点词 deep-drilling 定位到原文逗号之后的主句部分，重点核对主句后半截谓语对传统假设的态度表述。",
                "explanation": "题干 backs up（支持）与原文主句核心谓语 directly contradict（直接反驳）正面反义冲突，gradualist 对应 occurred slowly，必判 FALSE。",
            },
            {
                "kind": "svo_spotter",
                "prompt": "冲刺长难句秒拆：在这句 14 词高密度学术句中，跳过 Although 让步从句，点击选出主句的【核心主语名词（1词）】和【两个并列谓语动词（2词）】（共点选 3 个词块）：",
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
                "explanation": "逗号前是次要让步从句；主句脊椎骨是 measurements（索引5，测量数据）+ corroborate（索引7，证实）+ contradict（索引11，反驳）！",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "尽管早期历史学家曾表达强烈怀疑，但近期的实证数据清晰印证了快速变暖假说。",
                "grammarHint": "Although 让步从句(voiced strong skepticism,) + 主句(recent empirical data clearly corroborate...)（注意 data 在学术英语常作复数配原形动词 corroborate！）。",
                "chunks": [
                    "although early historians",
                    "voiced strong skepticism,",
                    "recent empirical data",
                    "clearly corroborate",
                    "the rapid",
                    "warming hypothesis",
                ],
                "distractorChunks": ["but recent data", "clearly corroborating"],
                "fullSentence": "Although early historians voiced strong skepticism, recent empirical data clearly corroborate the rapid warming hypothesis.",
            },
        ],
        "optionalSearchKeywords": ["雅思阅读 18+20+22 时间分配", "机考阅读 Review 标记止损技巧", "阅读最后2分钟 蒙题与止损科学策略"],
    },
    {
        "lessonId": "L6.7",
        "stageId": "stage_6",
        "order": 59,
        "skillTag": "writing",
        "title": "考前冲刺（三）机考写作 20m + 40m 盲打时间轴与交卷前 3 分钟语法排雷清单",
        "subtitle": "死守右上角 40:00 强切大作文生死线！最后 3 分钟倒序专杀「主谓不一致、可数裸奔、逗号粘连与国家=百分比」四大硬伤",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "writing_task2",
        "star3Homework": "在机考写作台开启 60 分钟无暂停倒计时完成 Task 1 + Task 2 全真连写，预留最后 3 分钟执行五大语法排雷",
        "slides": [
            {
                "slideId": "L6.7_s1",
                "badge": "20+40生死线 1/3",
                "headline": "写作总分 = (小作文×1 + 大作文×2) ÷ 3！倒计时 40:00 必须强行切入大作文",
                "explanation": (
                    "机考写作 60 分钟连计时，系统**不会**自动收走你的小作文！每年都有大批考生花 32 分钟把小作文精雕细琢写到 230 词，结果占分 **2/3** 的大作文差一段没写完，总分直接暴跌至 5.0~5.5！\n"
                    "- **考场铁血时间轴**：\n"
                    "  ⏱️ **Task 1（前 20 分钟 · `60:00 ➔ 40:00`）**：`3m 分组圈极值 + 14m 盲打 170 词 + 3m 查时态主语`，到 `40:00` 准点切换！\n"
                    "  ⏱️ **Task 2（后 40 分钟 · `40:00 ➔ 00:00`）**：`5m 草稿框敲 4 行英文因果骨架 + 31m 盲打 275 词 + 4m 倒序抓语法虫`！"
                ),
                "visualExample": {
                    "sentence": "Drafting a concise four-line outline within five minutes ensures coherent progression and protects your proofreading buffer.",
                    "highlights": [
                        {"text": "Drafting a concise four-line outline within five minutes", "role": "subject", "label": "前5分钟核心动作(动名词单数主语)"},
                        {"text": "ensures", "role": "verb", "label": "单数谓语1(加-s)"},
                        {"text": "coherent progression", "role": "object", "label": "保障全篇逻辑连贯推进"},
                        {"text": "protects your proofreading buffer", "role": "modifier", "label": "留足交卷前3~4分钟排雷缓冲期"},
                    ],
                    "zhTranslation": "在五分钟内拟好一份简明扼要的四行提纲，能够确保论证连贯推进，并保住交卷前的检查缓冲时间。",
                },
                "quickCheck": {
                    "question": "考场上小作文写到第 20 分钟（倒计时显示 40:05），你已经写完首段、Overall 和两段数据（共 168 词），还想再补两句次要数据，该怎么做？",
                    "options": [
                        "立即停笔切换到大作文：168 词且结构完整已完全达标，死守大作文整整四十分钟才是总分稳上目标档的生命线",
                        "再花八分钟把图表中剩余次要年份数字全部补齐凑满 230 词，确保小作文拿到满分后再用三十二分钟突击写大作文",
                        "先留在小作文界面花六分钟逐词替换生僻同义词，等大作文只剩三十四分钟时再跳过列提纲环节直接凭直觉盲打正文",
                    ],
                    "correctIndex": 0,
                    "why": "写作总分中大作文权重占 2/3、小作文仅占 1/3：小作文超过 150 词且具备清晰 Overall 与核心数据对比即无任何字数短板，恋战超时挤占大作文时间是考场最惨重的失分原因。",
                },
            },
            {
                "slideId": "L6.7_s2",
                "badge": "五大抓虫单 2/3",
                "headline": "交卷前最后 3 分钟「倒序逐句扫描法」，专杀四大 GRA 语法扣分王！",
                "explanation": (
                    "顺着从头读自己的文章会自动脑补跳读看不出错！**从最后一句倒着往前逐句检查**这四大高频硬伤，每抓出两处就能把 GRA 从 6.0 抬上 7.0：\n"
                    "1. **逗号粘连句（Comma Splice）**：❌ `Housing is costly, young people rent.` ➔ 立刻把逗号改为**分号 `;`** 或加 `, so / , whereas`！\n"
                    "2. **动名词主语漏单数 `-s`**：`Eliminating fossil subsidies **reduces**...`（主语是 Eliminating，谓语必加 `-s`！）；\n"
                    "3. **可数名词裸奔**：❌ `Government should build hospital` ➔ 泛指全加复数 `Governments should build hospitals`；\n"
                    "4. **小作文主谓错位与时态漂移**：❌ `China was 42%` ➔ `The figure for China stood at 42%`；未来年份严禁用过去时！"
                ),
                "visualExample": {
                    "sentence": "Rectifying comma splices and bare singular nouns before submission significantly elevates your grammatical accuracy score.",
                    "highlights": [
                        {"text": "Rectifying comma splices and bare singular nouns", "role": "subject", "label": "交卷前核心排雷动作(动名词单数主语)"},
                        {"text": "before submission", "role": "modifier", "label": "时间挂件"},
                        {"text": "significantly elevates", "role": "verb", "label": "单数谓语(必加-s!)"},
                        {"text": "your grammatical accuracy score", "role": "object", "label": "直接拉升GRA无错句占比"},
                    ],
                    "zhTranslation": "在交卷前纠正逗号粘连句和裸奔的可数单数名词，能够显著提升你的语法准确度得分。",
                },
                "quickCheck": {
                    "question": "交卷前最后 2 分钟扫描自己的大作文，发现写了：'Online courses are cheap, students from rural villages can afford them.' 怎么最快在 3 秒内修成 7 分无错句？",
                    "options": [
                        "保留中间逗号不变，只在逗号后面直接插入连接副词 therefore 完成前后两句之间的因果逻辑衔接",
                        "把中间粘连两句的逗号直接改为『; consequently,』或『, so』，彻底消除逗号粘连语法硬伤",
                        "删去中间逗号并把后半句谓语 can afford 直接改为不定式 to afford 以合并成紧凑单句结构",
                    ],
                    "correctIndex": 1,
                    "why": "两个完整主谓独立句绝不能只靠一个逗号硬连（即便写成 `, therefore ` 没加分号依然属于 Comma Splice 逗号粘连！）；将逗号改为『; consequently,』『; therefore,』或并列连词『, so』，三秒即可升级为标准高分句。",
                },
            },
            {
                "slideId": "L6.7_s3",
                "badge": "机考优势 3/3",
                "headline": "榨干机考编辑器三大天然红利：空行分段、实时字数统计与无痕插入过渡词",
                "explanation": (
                    "机考写作比纸笔考舒服十倍，记住三个版面细节让考官阅卷赏心悦目：\n"
                    "1. **顶格空行分段（Block Style）**：段与段之间直接按两次回车**空出一整行**（首行无需敲空格缩进），四段结构在屏幕上清清楚楚；\n"
                    "2. **不凑冗余水话**：追求用词简明有力（`concise`），消除（`eliminate`）一切 *With the rapid development of modern society* 废话模板；\n"
                    "3. **小作文收尾复核**：检查历史落差（`discrepancy`）、未来超越（`surpass`）与企稳（`stabilise`）是否拼写全对（机考无红线自动纠错！）。"
                ),
                "visualExample": {
                    "sentence": "Solar power narrowed the historical discrepancy with coal and is projected to surpass it before demand stabilises in 2035.",
                    "highlights": [
                        {"text": "Solar power", "role": "subject", "label": "指标主语"},
                        {"text": "narrowed the historical discrepancy with coal", "role": "verb", "label": "历史区间过去时(缩小历史落差)"},
                        {"text": "is projected to surpass it", "role": "verb", "label": "未来区间切换预测结构"},
                        {"text": "before demand stabilises in 2035", "role": "modifier", "label": "时间状语从句用一般现在时表将来!"},
                    ],
                    "zhTranslation": "太阳能缩小了与煤炭的历史落差，并预计在 2035 年需求趋于稳定之前完成反超。",
                },
                "quickCheck": {
                    "question": "注意上面例句末尾 'before demand stabilises in 2035'：为什么在 before 引导的 2035 年时间状语从句里用一般现在时 stabilises 而不是 will stabilise？",
                    "options": [
                        "在小作文预测句中，超过 2030 年的远期节点如 in 2035 须统一退回一般现在时，主从句均忌用 will stabilise",
                        "因为 stabilise 与 plateau 均属静态系动词，在英语主从句语境下都不存在 will stabilise 这一将来搭配",
                        "遵循英语『主将从现』语法铁律：在 before / when / once / until 引导的时间状语从句中须用一般现在时表将来",
                    ],
                    "correctIndex": 2,
                    "why": "主句用 is projected to surpass 表达未来预测意义，而 before / when / once / until 引导的时间或条件状语从句（before demand stabilises in 2035）严格遵循『主将从现』原则用一般现在时表将来，极显扎实的 GRA 功底。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "concise",
                "syllables": ["con", "cise"],
                "morphemeTip": "con + cise(剪裁干净，同 scissors 剪刀) ➔ 简明扼要的、不拖泥带水零废话的",
                "phonetic": "/kənˈsaɪs/",
                "pos": "adj.",
                "zh": "简明扼要的，精炼的",
            },
            {
                "word": "coherent",
                "syllables": ["co", "her", "ent"],
                "morphemeTip": "co(共同) + her(粘合) + ent ➔ 条理清晰的、逻辑连贯一致的（CC 评分项 Coherence 的形容词本尊！）",
                "phonetic": "/kəʊˈhɪərənt/",
                "pos": "adj.",
                "zh": "条理清晰的，逻辑连贯的",
            },
            {
                "word": "eliminate",
                "syllables": ["e", "lim", "i", "nate"],
                "morphemeTip": "e(出) + limin(门槛边界) + ate ➔ 彻底消除、剔除（语法错误、通勤浪费或贫困壁垒）",
                "phonetic": "/ɪˈlɪmɪneɪt/",
                "pos": "v.",
                "zh": "消除，剔除，根除",
            },
            {
                "word": "rectify",
                "syllables": ["rec", "ti", "fy"],
                "morphemeTip": "rect(直/正确，同 correct) + i + fy(使…化) ➔ 纠正、矫正（错误、偏差或不公，替换 fix mistakes）",
                "phonetic": "/ˈrektɪfaɪ/",
                "pos": "v.",
                "zh": "纠正，矫正（错误或弊端）",
            },
            {
                "word": "discrepancy",
                "syllables": ["dis", "crep", "an", "cy"],
                "morphemeTip": "dis(不一致) + crep + ancy ➔ 数据或群体之间的显著差异、落差（Task 1 替换 big gap 高分词）",
                "phonetic": "/dɪˈskrepənsi/",
                "pos": "n.",
                "zh": "差异，落差（搭 a wide discrepancy）",
            },
            {
                "word": "surpass",
                "syllables": ["sur", "pass"],
                "morphemeTip": "sur(超越) + pass ➔ 超越、突破某数值或对手（替换 exceed / overtake）",
                "phonetic": "/səˈpɑːs/",
                "pos": "v.",
                "zh": "超越，超过",
            },
            {
                "word": "stabilise",
                "syllables": ["sta", "bi", "lise"],
                "morphemeTip": "stabil(稳定) + ise ➔ 趋于稳定、保持平稳（动态图表走平与经济社会企稳双通词）",
                "phonetic": "/ˈsteɪbəlaɪz/",
                "pos": "v.",
                "zh": "趋于稳定，使稳固",
            },
        ],
        "microReading": {
            "title": "机考写作 60 分钟控时与排雷总纲（Computer-Delivered Writing Discipline）",
            "segments": [
                {"text": "Strict exam time management", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "separates", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Band 7 writers from rushed candidates.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "In Task 1,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "summarising how renewable output will", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "surpass", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "surpass"},
                {"text": "coal, narrow the regional", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discrepancy,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "discrepancy"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stabilise", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "stabilise"},
                {"text": "must finish within twenty minutes.", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "For Task 2,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "planning a", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "concise", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "concise"},
                {"text": "outline", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "produces", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "coherent", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "coherent"},
                {"text": "paragraphs", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while leaving three final minutes to", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "rectify", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "rectify"},
                {"text": "spelling slips and", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eliminate", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "comma splices.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
            ],
            "fullZhTranslation": (
                "严格的考场时间管理将 7 分写作者与仓促赶工的考区分开来。"
                "在小作文中，概括可再生能源产量如何超越煤炭、缩小地区落差并趋于稳定，必须在二十分钟内收尾。"
                "在大作文中，拟定简明扼要的提纲能产出条理连贯的段落，同时留出最后三分钟来纠正拼写笔误并消除逗号粘连句。"
            ),
            "comprehensionCheck": {
                "question": "这段考前冲刺总纲中，为什么大作文动笔前花 5 分钟列一份 concise outline 反而能帮你更快写完并留出 3 分钟检查期？",
                "options": [
                    "动笔前锁死四段论点与因果链走向能杜绝写到一半卡壳推翻重来，一气呵成产出连贯段落，稳稳省出最后三分钟排雷窗口",
                    "留在机考输入框顶部的四行英文提纲关键词可直接计入二百五十词正文总字数，帮考生少写一整段主体论证也能免于扣分",
                    "提前在首行写好英文提纲后就无需再撰写第四段结论段，阅卷考官会直接对照提纲补全作者立场并给予完整的语篇衔接分",
                ],
                "correctIndex": 0,
                "explanation": "机考 40 分钟最怕边想边敲写到中途发现逻辑跑偏大段删改；前 5 分钟锁死四行英文因果骨架能保证一气呵成产出 coherent 正文（注意正文敲完后务必删掉草稿提纲行！），稳留最后 3~4 分钟倒序抓语法虫。",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "城市房价急剧飙升；因此，年轻毕业生面临沉重的经济压力。（消灭逗号粘连！）",
                "grammarHint": "两个独立主谓句绝不能只用逗号粘连！用分号 + consequently, 规范衔接：...have soared dramatically; consequently, young graduates face...。",
                "chunks": [
                    "urban housing prices",
                    "have soared dramatically;",
                    "consequently,",
                    "young graduates face",
                    "severe financial",
                    "pressure",
                ],
                "distractorChunks": ["soared dramatically, young", "faces severely"],
                "fullSentence": "Urban housing prices have soared dramatically; consequently, young graduates face severe financial pressure.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "在交卷前纠正逗号粘连和裸奔单数名词，能显著提升你的语法得分。",
                "grammarHint": "动名词短语作主语视为单数(Rectifying comma splices and bare singular nouns...) + 单三谓语(significantly elevates...)。",
                "chunks": [
                    "rectifying comma splices",
                    "and bare singular nouns",
                    "before submission",
                    "significantly elevates",
                    "your grammatical",
                    "accuracy score",
                ],
                "distractorChunks": ["significantly elevate", "rectify comma"],
                "fullSentence": "Rectifying comma splices and bare singular nouns before submission significantly elevates your grammatical accuracy score.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "太阳能缩小了与煤炭的历史落差，并预计在 2035 年需求趋于稳定前超越煤炭。",
                "grammarHint": "历史过去时(narrowed the historical discrepancy with coal) + 预测结构(and is projected to surpass it) + before 从句主将从现(demand stabilises)。",
                "chunks": [
                    "solar power narrowed",
                    "the historical discrepancy",
                    "with coal and",
                    "is projected to surpass it",
                    "before demand stabilises",
                    "in 2035",
                ],
                "distractorChunks": ["will stabilises", "was projected surpass"],
                "fullSentence": "Solar power narrowed the historical discrepancy with coal and is projected to surpass it before demand stabilises in 2035.",
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "brief and free of wordiness", "paraphrase": "concise", "zh": "简明扼要的，精炼的", "ruleType": "学术升级"},
                    {"stem": "logically connected and clear", "paraphrase": "coherent", "zh": "条理清晰的，连贯的", "ruleType": "学术升级"},
                    {"stem": "correct a flaw or mistake", "paraphrase": "rectify an error", "zh": "纠正错误或偏差", "ruleType": "近义替换"},
                    {"stem": "remove completely", "paraphrase": "eliminate", "zh": "彻底消除，剔除", "ruleType": "近义替换"},
                ],
            },
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【冠词连读与弱读前缀听辨】注意不定冠词 a 与后续辅音的自然衔接，非重读首音节前缀常弱化为 /kə/ 或 /kən/，双元音与词尾清辅音需听清边界：",
                "speakText": "Drafting a concise outline ensures a coherent essay and leaves three minutes to rectify spelling slips.",
                "template": "Drafting a [0] outline ensures a [1] essay and leaves three minutes to [2] spelling slips.",
                "expectedWords": ["concise", "coherent", "rectify"],
            },
        ],
        "optionalSearchKeywords": ["雅思机考写作 20+40 时间分配", "Comma Splice 逗号粘连 改错", "雅思写作 交卷前3分钟自检清单"],
    },
    {
        "lessonId": "L6.8",
        "stageId": "stage_6",
        "order": 60,
        "skillTag": "overview",
        "title": "考前冲刺（四）《剑桥真题 15–19》全真模考飞轮与错题 30 秒回流遗忘曲线",
        "subtitle": "六阶 60 课圆满收官！建立「上午 9:00 三科连考生物钟 ➔ 四维错因精准归档 ➔ FSRS 记忆飞轮保温」一战分手闭环",
        "estimatedMinutes": 35,
        "practiceMinutes": 100,
        "arenaJumpModule": "cambridge",
        "star3Homework": "按上午 09:00–11:40 严格限时无暂停完成 1 套《剑桥真题 15–19》三科连考，并将筛出的 8 组同义替换对录入错题回流舱",
        "slides": [
            {
                "slideId": "L6.8_s1",
                "badge": "真题铁律 1/3",
                "headline": "《剑桥雅思 15–19》是最贴近现行机考的风向标：按上午 9:00 生物钟三科连考！",
                "explanation": (
                    "恭喜你走到了《六阶 60 课 · 180 小时全题型通关体系》的最后一课！此时你已完整装备听说读写全题型底层方法论，正式进入**《剑桥真题 15–19》（20 套权威真题）**终极验收飞轮：\n"
                    "- **盲刷 12 套不复盘不如吃透 4 套**：每周精模考 `2~3 套`，严格按真实考场上午 **`09:00–11:40`** 连续完成 **听力(30m) + 阅读(60m) + 写作(60m)** 全程零暂停、零查词，锻造整整 150 分钟的高专注考场耐力（`stamina`）并校准配速（`calibrate`）！"
                ),
                "visualExample": {
                    "sentence": "Simulating full morning exams builds cognitive stamina and helps you calibrate your pacing across all three written modules.",
                    "highlights": [
                        {"text": "Simulating full morning exams", "role": "subject", "label": "全真连考策略主语"},
                        {"text": "builds", "role": "verb", "label": "核心动词1"},
                        {"text": "cognitive stamina", "role": "object", "label": "150分钟考场脑力耐力"},
                        {"text": "helps you calibrate your pacing", "role": "modifier", "label": "精确校准笔试三科时间节奏"},
                    ],
                    "zhTranslation": "模拟完整的上午连考能锻造认知耐力，并帮助你精准校准笔试三科的时间节奏。",
                },
                "quickCheck": {
                    "question": "使用《剑桥真题 15–19》冲刺模考时，以下哪种做法提分转化率最高？",
                    "options": [
                        "把一套 C15–C19 真题拆成四天在晚间分段完成，遇生词长难句随时暂停查词典，力求初做正确率达 85% 以上再进入下一套",
                        "每天连续刷完三套 C15–C19 听力与阅读客观题，对完答案算出总分后立刻开启新卷，把大作文限时写作与错因复盘留到考前夜",
                        "上午 9:00–11:40 严格限时零暂停完成听读写三科连考，下午逐题做四维错因诊断并将核心同义对回流至间隔复习队列",
                    ],
                    "correctIndex": 2,
                    "why": "模考一半练『上午 9:00 生物钟下 150 分钟连续高压耐力（stamina）与止损配速』，一半练『考后四维错因诊断与 FSRS 记忆回流』；分段查词做题或只刷题不复盘都会白白浪费珍贵的剑桥真题。",
                },
            },
            {
                "slideId": "L6.8_s2",
                "badge": "四维病根 2/3",
                "headline": "拒绝笼统写“粗心了”！每一道剑桥错题必须贴上四张精准诊断标签之一",
                "explanation": (
                    "对完答案后，用系统化诊断复盘（`methodical diagnostic review`）给每道错题贴上唯一病根标签：\n"
                    "1. **`[拼写/语法槽失误]`**：听到了词但双写漏字母，或忽视空前冠词漏加复数 `-s`（回盲打舱 `1.2x` 消灭）；\n"
                    "2. **`[538/179 同义替换盲区]`**：定位到了原文句，但没认出题干与原文是一对同义改写（`synonymous`）；\n"
                    "3. **`[百句长难句主干看反]`**：被 `Although / -ed 后置分词` 绕晕搞反了极性（回百句精拆舱强化）；\n"
                    "4. **`[NG 过度脑补]`**：原文根本没出现比较词，自己替作者强行推理。"
                ),
                "visualExample": {
                    "sentence": "Methodical diagnostic review reveals whether an error stemmed from missed synonymous phrasing or unwarranted over-inference.",
                    "highlights": [
                        {"text": "Methodical diagnostic review", "role": "subject", "label": "有条不紊的错因诊断主语"},
                        {"text": "reveals", "role": "verb", "label": "核心动词"},
                        {"text": "whether an error stemmed from missed synonymous phrasing", "role": "object", "label": "病根A:漏认同义替换表达"},
                        {"text": "or unwarranted over-inference", "role": "modifier", "label": "病根B:无根据的过度脑补"},
                    ],
                    "zhTranslation": "有条不紊的诊断式复盘能够揭示：一道错题究竟是源于漏认了同义替换表达，还是源于无根据的过度脑补。",
                },
                "quickCheck": {
                    "question": "复盘剑桥阅读发现：原文写 'empirical measurements corroborated the shift'，题干写 'experimental data confirmed the change'，你因不认识 corroborated 选错。该怎么处理？",
                    "options": [
                        "贴上同义替换盲区标签，立即将 corroborate 与 confirm、empirical 与 experimental 成对录入回流舱交由系统排期巩固",
                        "将其简单归因为考场粗心走神，把整篇九百词原文手抄两遍，不再单独拆出 corroborate ⇄ confirm 与 empirical 等跨篇高频同义对",
                        "认定 corroborated 与 empirical 属于只考一次的古气候学专有术语直接略过，转而去背诵拼写更复杂的 biodiversity 拉丁词表",
                    ],
                    "correctIndex": 0,
                    "why": "empirical ⇄ experimental 与 corroborate ⇄ confirm 均是剑桥阅读跨话题反复重现的核心学术同义替换对（绝非冷门学科专名）；拒绝用『粗心』敷衍，成对提取喂入 FSRS 回流舱才是最精准的提分捷径。",
                },
            },
            {
                "slideId": "L6.8_s3",
                "badge": "决胜48小时 3/3",
                "headline": "30 秒回流 FSRS 遗忘曲线 + 考前 48 小时稳态清单：自信一战分手雅思！",
                "explanation": (
                    "点击本课底部一键进入**「剑桥错题 30 秒回流舱」**：每次模考只挑最痛的 **5~8 组同义替换对与易错拼写词** 喂入系统，**FSRS 算法** 会在遗忘临界点自动排入「今日课表」，最大化长期记忆留存率（`retention`）！\n"
                    "- **考前最后 48 小时稳态铁律**：不再开任何生僻新卷制造焦虑！只需：① 清空 FSRS 当日到期错词队列；② 默写一遍小作文 4 图型与大作文 4 问法骨架；③ 开口顺一遍 4 张口语母题白板卡，早睡早起，水到渠成（`culminate in`）拿下目标分！"
                ),
                "visualExample": {
                    "sentence": "Feeding genuine exam errors into spaced-repetition schedules maximises long-term lexical retention and culminates in target-band success.",
                    "highlights": [
                        {"text": "Feeding genuine exam errors into spaced-repetition schedules", "role": "subject", "label": "错题回流FSRS飞轮主语"},
                        {"text": "maximises", "role": "verb", "label": "单数谓语1(最大化)"},
                        {"text": "long-term lexical retention", "role": "object", "label": "长期词汇与同义对留存率"},
                        {"text": "culminates in target-band success", "role": "modifier", "label": "最终水到渠成斩获目标总分"},
                    ],
                    "zhTranslation": "将真题模考错题汇入间隔重复复习计划，能够最大化长期词汇记忆留存，并最终水到渠成斩获目标分数。",
                },
                "quickCheck": {
                    "question": "距离正式机考还剩最后 48 小时，以下哪种考前节奏最科学稳健？",
                    "options": [
                        "暂停复习已积攒的个人错题本，突击背诵一本全新的万词偏僻学术词典，力求在进考场前再多塞入五百个从未见过的超纲生僻大词",
                        "清空记忆库到期个人错词与同义快反卡，默写复盘大小作文四段骨架并开口热身四张口语母题卡，调准上午九点清醒生物钟",
                        "连续熬夜刷完五套高难预测偏卷且不做任何错因复盘，考前当晚将睡眠时间压缩至四小时以榨干最后一点考前冲刺刷题时间",
                    ],
                    "correctIndex": 1,
                    "why": "考前最后 48 小时拼的是确定性与生物钟稳定度：清空亲手积攒的 FSRS 高频错词同义队列、唤醒写作与口语核心骨架、调好上午 9:00 专注状态，远胜过盲目开新偏卷或熬夜背生词制造焦虑。",
                },
            },
        ],
        "vocabWords": [
            {
                "word": "diagnostic",
                "syllables": ["di", "ag", "nos", "tic"],
                "morphemeTip": "dia(看透) + gnos(认知) + tic ➔ 诊断性的、精准揪出病根的",
                "phonetic": "/ˌdaɪəɡˈnɒstɪk/",
                "pos": "adj.",
                "zh": "诊断性的，找准病根的",
            },
            {
                "word": "synonymous",
                "syllables": ["syn", "on", "y", "mous"],
                "morphemeTip": "syn(相同) + onym(词名) + ous ➔ 同义的；等同于…的（写作亦常搭 be synonymous with...）",
                "phonetic": "/sɪˈnɒnɪməs/",
                "pos": "adj.",
                "zh": "同义的；等同于…的",
            },
            {
                "word": "retention",
                "syllables": ["re", "ten", "tion"],
                "morphemeTip": "re(留住) + ten(握持) + tion ➔ 记忆留存率；人才保留率",
                "phonetic": "/rɪˈtenʃn/",
                "pos": "n.",
                "zh": "记忆留存；保持，保留",
            },
            {
                "word": "stamina",
                "syllables": ["stam", "i", "na"],
                "morphemeTip": "长时间高强度专注的耐力、持久精力（搭 mental / cognitive stamina）",
                "phonetic": "/ˈstæmɪnə/",
                "pos": "n.",
                "zh": "耐力，持久力，精力",
            },
            {
                "word": "calibrate",
                "syllables": ["cal", "i", "brate"],
                "morphemeTip": "calibr(刻度口径) + ate ➔ 精确校准、调校（配速或预期标准）",
                "phonetic": "/ˈkælɪbreɪt/",
                "pos": "v.",
                "zh": "校准，精确调整",
            },
            {
                "word": "methodical",
                "syllables": ["me", "thod", "i", "cal"],
                "morphemeTip": "method(方法条理) + ical ➔ 有条不紊的、系统严谨的",
                "phonetic": "/məˈθɒdɪkl/",
                "pos": "adj.",
                "zh": "有条不紊的，系统严谨的",
            },
            {
                "word": "culminate",
                "syllables": ["cul", "mi", "nate"],
                "morphemeTip": "culmin(顶峰) + ate ➔ 经长期积累最终水到渠成达到高潮、以…圆满告终（必搭 in）",
                "phonetic": "/ˈkʌlmɪneɪt/",
                "pos": "v.",
                "zh": "最终水到渠成达到（成果），以…圆满告终",
            },
        ],
        "microReading": {
            "title": "剑桥真题模考与 FSRS 提分飞轮收官篇（Cambridge Mock & FSRS Flywheel）",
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
                "成功通关的考生不会盲目追求刷题数量，而是会进行有条不紊的诊断式核查，捕捉漏认的同义替换表达与拼写陷阱。"
                "当每一道记录在案的错题都直接汇入间隔重复复习，每日稳扎稳打的记忆留存终将水到渠成，助你自信斩获目标分数。"
            ),
            "comprehensionCheck": {
                "question": "走完六阶 60 课转入《剑桥真题 15–19》模考冲刺后，把每一套真题压榨出 200% 提分价值的三步飞轮是什么？",
                "options": [
                    "先不限时借助词典精读做完真题以追求高正确率，对完客观题分数后直接开启下一套新卷，把大小作文与口语留到考前集中背稿",
                    "上午三科限时连考锻造耐力与校准配速，下午做系统化错因诊断捕捉同义替换与拼写盲区，再借间隔复习稳固长期记忆留存",
                    "只挑剑桥真题前两篇简单阅读与听力填空反复刷高分，主动跳过第三篇抽象学术长文与大小作文限时产出练习以规避考前挫败感",
                ],
                "correctIndex": 1,
                "explanation": "『全真上午限时连考（stamina + calibrate pacing）➔ 四维诊断式错因核查（methodical diagnostic checks + synonymous expressions）➔ FSRS 间隔重复闭环（spaced review + retention）』正是助你稳健斩获目标分的终极提分飞轮！",
            },
        },
        "scaffoldedDrills": [
            {
                "kind": "sentence_dictation",
                "phoneticTip": "【词尾辅音簇与重音节奏特训】注意单三词尾 /dz/、/ps/ 与后续辅音的紧凑过渡，多音节实词首音节重读后接弱读央元音 /ə/ 时切勿吞掉中间音节：",
                "speakText": "Simulating full morning exams builds mental stamina and helps candidates calibrate their exam-day pacing.",
                "template": "Simulating full morning exams builds mental [0] and helps candidates [1] their exam-day pacing.",
                "expectedWords": ["stamina", "calibrate"],
            },
            {
                "kind": "paraphrase_reflex",
                "pairs": [
                    {"stem": "carrying the exact same meaning", "paraphrase": "synonymous", "zh": "同义的，等同的", "ruleType": "近义替换"},
                    {"stem": "fine-tune and adjust accurately", "paraphrase": "calibrate", "zh": "精确校准，调校", "ruleType": "学术升级"},
                    {"stem": "systematic and well-organised", "paraphrase": "methodical", "zh": "有条不紊的，系统的", "ruleType": "近义替换"},
                    {"stem": "eventually reach a triumphant peak in", "paraphrase": "culminate in", "zh": "水到渠成达到，以…圆满告终", "ruleType": "学术升级"},
                ],
            },
            {
                "kind": "tfng_guided",
                "passageSnippet": "Rather than chasing sheer test volume, successful candidates conduct methodical diagnostic checks to capture missed synonymous expressions and feed every logged mistake into spaced review.",
                "evidencePhrase": "Rather than chasing sheer test volume, successful candidates conduct methodical diagnostic checks",
                "statement": "Completing as many practice test papers as possible is the primary factor behind high-scoring candidates' success.",
                "answer": "FALSE",
                "step1Hint": "根据题干关于刷题数量与高分考生的线索，定位到原文句首的对比介词短语及紧随其后的主句主谓结构，比对两者所述的成功要素。",
                "explanation": "原文明确指出成功考生不靠盲目堆砌刷题量（Rather than chasing sheer test volume），而是靠有条不紊的诊断式错因核查，与题干 the primary factor 正面冲突，判 FALSE。",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "成功的考生会进行有条不紊的诊断式复盘，以捕捉漏认的同义替换表达。",
                "grammarHint": "主语(Successful candidates) + 谓语(conduct) + 宾语(methodical diagnostic reviews) + 目的不定式(to capture missed synonymous expressions)。",
                "chunks": [
                    "successful candidates",
                    "conduct methodical",
                    "diagnostic reviews",
                    "to capture",
                    "missed synonymous",
                    "expressions",
                ],
                "distractorChunks": ["conducts methodically", "synonymously expression"],
                "fullSentence": "Successful candidates conduct methodical diagnostic reviews to capture missed synonymous expressions.",
            },
            {
                "kind": "dual_mode_sentence_builder",
                "zhPrompt": "将真题错题汇入间隔重复计划，能最大化长期记忆留存并最终水到渠成斩获目标分。",
                "grammarHint": "动名词单数主语(Feeding genuine exam errors into...) + 并列单三谓语(maximises... and culminates in...)。",
                "chunks": [
                    "feeding genuine exam errors",
                    "into spaced-repetition schedules",
                    "maximises long-term retention",
                    "and culminates in",
                    "target-band",
                    "success",
                ],
                "distractorChunks": ["maximise retention", "culminate to"],
                "fullSentence": "Feeding genuine exam errors into spaced-repetition schedules maximises long-term retention and culminates in target-band success.",
            },
        ],
        "optionalSearchKeywords": ["剑桥雅思 15-19 模考错题复盘法", "FSRS 间隔重复 雅思同义替换", "考前48小时 雅思冲刺保温清单"],
    },
]
