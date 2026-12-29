# -*- coding: utf-8 -*-
"""
100% original, self-authored CET-4 benchmark dataset (`track_cet4.json`).
License: CC-BY-SA-4.0 (`origin: "self_generated"`). Zero past-paper content copied.
"""

from __future__ import annotations

from typing import Any, Dict

SELF_GEN_SOURCE: Dict[str, str] = {
    "origin": "self_generated",
    "license": "CC-BY-SA-4.0",
    "attribution": "IELTS Pilot Project V9 Original Multi-Track Curriculum (self_generated)",
}

CET4_TRACK_RAW: Dict[str, Any] = {
    "packId": "v9_track_cet4",
    "trackId": "cet4",
    "titleZh": "大学英语四级（CET-4）原创实战题包",
    "rubricId": "cet4_15pt_v1",
    "spriteLessonId": "cet_cet4_listening",
    "listening": [
        {
            "passageId": "cet4_lis_news_01",
            "sectionKind": "short_news",
            "topicTag": "transport_travel",
            "title": "Electric Campus Shuttle Expansion in Harbour City",
            "subtitle": "短篇新闻 · 市政电动接驳巴士扩线与学生夜间通勤保障",
            "recommendedMinutes": 4,
            "speakers": [
                {"id": "ANCHOR", "role": "News Anchor (US)", "accent": "US", "voice": "af_kore"},
            ],
            "turns": [
                {
                    "speaker": "ANCHOR",
                    "voice": "af_kore",
                    "text": "Harbour City Transit announced this morning that six quiet electric shuttle buses will begin serving the university district starting next Monday.",
                },
                {
                    "speaker": "ANCHOR",
                    "voice": "af_kore",
                    "text": "The new loop connects three student residence halls directly with the central railway station and the public science library.",
                },
                {
                    "speaker": "ANCHOR",
                    "voice": "af_kore",
                    "text": "Although regular daytime fares remain two dollars per trip, full-time students can ride free of charge after eight in the evening by tapping their campus cards.",
                },
                {
                    "speaker": "ANCHOR",
                    "voice": "af_kore",
                    "text": "Transport officials expect the evening service to cut late-night taxi demand around the campus gates by nearly a third.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet4_lis_news_01_q1",
                    "qType": "mcq",
                    "prompt": "What did Harbour City Transit announce about the new electric shuttle service?",
                    "options": [
                        "It will launch across the university district next Monday.",
                        "It will replace all downtown underground trains next month.",
                        "It will operate only during summer vacation weekends.",
                        "It will carry cargo between local factories and the port.",
                    ],
                    "answer": "It will launch across the university district next Monday.",
                    "evidenceTurnIdx": 0,
                    "evidenceQuote": "six quiet electric shuttle buses will begin serving the university district starting next Monday",
                    "distractorNoteZh": "新闻导语首句即给出核心事实（下周一起在大学片区投运），其余选项偷换了交通工具或运营时段。",
                    "explanationZh": "新闻首句导语明确指出，六辆静音电动接驳巴士将从下周一起服务大学片区。",
                    "errorTag": "cet:listening_news_lead",
                },
                {
                    "questionId": "cet4_lis_news_01_q2",
                    "qType": "mcq",
                    "prompt": "How can full-time students travel for free on the new shuttle loop?",
                    "options": [
                        "By boarding after eight in the evening with a campus card.",
                        "By booking a weekly seat pass at the railway ticket desk.",
                        "By volunteering as student safety guides on Friday mornings.",
                        "By transferring from a suburban bus before noon on weekdays.",
                    ],
                    "answer": "By boarding after eight in the evening with a campus card.",
                    "evidenceTurnIdx": 2,
                    "evidenceQuote": "full-time students can ride free of charge after eight in the evening by tapping their campus cards",
                    "distractorNoteZh": "注意区分白天常规票价（two dollars）与晚八点后刷校园卡免费的限定条件。",
                    "explanationZh": "录音第三句指出，尽管日间票价维持两美元，全日制学生在晚八点后刷校园卡即可免费乘车。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_news_01_q3",
                    "qType": "mcq",
                    "prompt": "What outcome do transport officials anticipate from the evening shuttle runs?",
                    "options": [
                        "A noticeable drop in late-night taxi trips near campus.",
                        "A sharp rise in daytime parking fees outside the library.",
                        "An immediate closure of three older student residence halls.",
                        "A twofold surge in weekend tourist traffic at the central station.",
                    ],
                    "answer": "A noticeable drop in late-night taxi trips near campus.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "cut late-night taxi demand around the campus gates by nearly a third",
                    "distractorNoteZh": "原文 cut ... by nearly a third 同义对应 A noticeable drop。",
                    "explanationZh": "交通部门预计晚间班次将使校门口周边的夜间打车需求减少近三分之一。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
            ],
        },
        {
            "passageId": "cet4_lis_conv_01",
            "sectionKind": "long_conversation",
            "topicTag": "education",
            "title": "Adjusting a Summer Museum Internship Schedule",
            "subtitle": "长对话 · 博物馆暑期实习排班调整与公众导览培训",
            "recommendedMinutes": 5,
            "speakers": [
                {"id": "A", "role": "Clara (Museum Coordinator, UK)", "accent": "UK", "voice": "bf_isabella"},
                {"id": "B", "role": "Ethan (Undergraduate Intern, US)", "accent": "US", "voice": "am_puck"},
            ],
            "turns": [
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Good afternoon, Ethan. Welcome to the Maritime Museum education team. Have you checked the draft rota for July?",
                },
                {
                    "speaker": "B",
                    "voice": "am_puck",
                    "text": "Thanks, Clara. I looked through it an hour ago. Everything looks clear except Wednesday mornings, because my statistics lab runs until eleven thirty.",
                },
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "That is easy to fix. We can move your shift to Thursday afternoon, when family groups visit the navigation gallery.",
                },
                {
                    "speaker": "B",
                    "voice": "am_puck",
                    "text": "Thursday afternoon suits me well. Will I start leading school tours right away in the first week?",
                },
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Not immediately. During your first week, you will shadow two senior guides and help update our bilingual audio handset labels.",
                },
                {
                    "speaker": "B",
                    "voice": "am_puck",
                    "text": "That takes a lot of pressure off. Should I bring anything special on Monday morning?",
                },
                {
                    "speaker": "A",
                    "voice": "bf_isabella",
                    "text": "Just bring a photo ID for your staff badge and wear comfortable walking shoes, as the exhibition floors are quite large.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet4_lis_conv_01_q1",
                    "qType": "mcq",
                    "prompt": "Why does Ethan ask to change his Wednesday morning shift?",
                    "options": [
                        "He has a university statistics lab scheduled that morning.",
                        "He needs to repair his bicycle before riding to the harbour.",
                        "He promised to tutor high school students on Wednesdays.",
                        "He works part-time at a campus bookshop until noon.",
                    ],
                    "answer": "He has a university statistics lab scheduled that morning.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "my statistics lab runs until eleven thirty",
                    "distractorNoteZh": "紧抓 because 引导的原因细节：周三上午有持续到 11:30 的统计学实验课。",
                    "explanationZh": "男士明确说明周三上午有统计学实验课直到十一点半，因此无法出勤早班。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_conv_01_q2",
                    "qType": "mcq",
                    "prompt": "Which shift does Clara assign to Ethan instead?",
                    "options": [
                        "Thursday afternoon in the navigation gallery.",
                        "Tuesday evening at the museum ticket counter.",
                        "Friday morning in the archive restoration room.",
                        "Saturday afternoon inside the museum gift shop.",
                    ],
                    "answer": "Thursday afternoon in the navigation gallery.",
                    "evidenceTurnIdx": 2,
                    "evidenceQuote": "We can move your shift to Thursday afternoon, when family groups visit the navigation gallery.",
                    "distractorNoteZh": "注意对话中双方确认的最终改期方案（Thursday afternoon）。",
                    "explanationZh": "Clara 提议将班次调至周四下午负责航海展厅接待，男士随即确认该时间合适。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_conv_01_q3",
                    "qType": "mcq",
                    "prompt": "What will Ethan mainly do during his first week at the museum?",
                    "options": [
                        "Observe experienced guides and revise audio handset labels.",
                        "Lead independent tours for visiting primary school classes.",
                        "Design promotional posters for an upcoming autumn exhibition.",
                        "Organize ticket refunds for cancelled weekend boat trips.",
                    ],
                    "answer": "Observe experienced guides and revise audio handset labels.",
                    "evidenceTurnIdx": 4,
                    "evidenceQuote": "you will shadow two senior guides and help update our bilingual audio handset labels",
                    "distractorNoteZh": "shadow two senior guides 同义替换为 Observe experienced guides；update ... labels 对应 revise ... labels。",
                    "explanationZh": "第一周男士不会立即独立带团，而是跟岗观摩资深讲解员并协助更新双语导览机标签。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_conv_01_q4",
                    "qType": "mcq",
                    "prompt": "What does Clara remind Ethan to wear on his first day?",
                    "options": [
                        "Comfortable shoes suitable for walking across large halls.",
                        "A formal dark suit with a white shirt and tie.",
                        "A bright yellow vest borrowed from the security desk.",
                        "A waterproof jacket for outdoor deck demonstrations.",
                    ],
                    "answer": "Comfortable shoes suitable for walking across large halls.",
                    "evidenceTurnIdx": 6,
                    "evidenceQuote": "wear comfortable walking shoes, as the exhibition floors are quite large",
                    "distractorNoteZh": "对话尾轮叮嘱事项：携带照片证件办工牌，并穿舒适的步行鞋。",
                    "explanationZh": "由于展厅面积较大，Clara 提醒他周一穿舒适好走的鞋子。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
            ],
        },
        {
            "passageId": "cet4_lis_pass_01",
            "sectionKind": "passage_listening",
            "topicTag": "environment",
            "title": "Neighbourhood Repair Cafes and Everyday Sustainability",
            "subtitle": "短文听力 · 社区维修工坊如何延长家电寿命并促进邻里互助",
            "recommendedMinutes": 5,
            "speakers": [
                {"id": "NARRATOR", "role": "Speaker (UK)", "accent": "UK", "voice": "bm_george"},
            ],
            "turns": [
                {
                    "speaker": "NARRATOR",
                    "voice": "bm_george",
                    "text": "When a kitchen kettle or a desk lamp stops working, most urban residents simply throw it away and order a replacement online.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bm_george",
                    "text": "Over the past five years, however, weekend repair cafes have opened in dozens of community centres to challenge this throwaway habit.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bm_george",
                    "text": "At these gatherings, retired engineers and hobbyists bring toolkits and teach visitors how to mend loose wires, broken zippers, or wobbly wooden chairs.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bm_george",
                    "text": "Instead of dropping off an item and walking away, owners sit beside the volunteer so they can learn practical maintenance skills themselves.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bm_george",
                    "text": "Organizers report that nearly seventy percent of damaged household items brought in on Saturdays return home in working order, keeping tons of waste out of landfills.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet4_lis_pass_01_q1",
                    "qType": "mcq",
                    "prompt": "Why have weekend repair cafes been established in community centres?",
                    "options": [
                        "To reduce the habit of discarding fixable household goods.",
                        "To sell second-hand kitchen appliances for commercial profit.",
                        "To train factory apprentices for full-time industrial jobs.",
                        "To collect antique wooden furniture for local history museums.",
                    ],
                    "answer": "To reduce the habit of discarding fixable household goods.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "weekend repair cafes have opened in dozens of community centres to challenge this throwaway habit",
                    "distractorNoteZh": "however 转折后揭示主旨：challenge this throwaway habit（改变随手丢弃可修物品的习惯）。",
                    "explanationZh": "短文第二句通过 however 转折指出，周末维修工坊旨在扭转人们轻易丢弃日常用品的消费习惯。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_pass_01_q2",
                    "qType": "mcq",
                    "prompt": "What are item owners expected to do during a repair cafe session?",
                    "options": [
                        "Stay beside the volunteer and learn basic repair techniques.",
                        "Leave broken items at the counter and return the next week.",
                        "Pay an hourly service fee based on the weight of the appliance.",
                        "Bring their own professional soldering irons from home.",
                    ],
                    "answer": "Stay beside the volunteer and learn basic repair techniques.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "owners sit beside the volunteer so they can learn practical maintenance skills themselves",
                    "distractorNoteZh": "Instead of dropping off... 明确排除了“放前台就走”的干扰项。",
                    "explanationZh": "物主并非放下东西就离开，而是坐在志愿者身旁亲自学习实用的维护技能。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
                {
                    "questionId": "cet4_lis_pass_01_q3",
                    "qType": "mcq",
                    "prompt": "What proportion of damaged items brought to the Saturday events are successfully fixed?",
                    "options": [
                        "Close to seventy percent of them.",
                        "Slightly under twenty percent of them.",
                        "Roughly forty percent of them.",
                        "Almost every single item without exception.",
                    ],
                    "answer": "Close to seventy percent of them.",
                    "evidenceTurnIdx": 4,
                    "evidenceQuote": "nearly seventy percent of damaged household items brought in on Saturdays return home in working order",
                    "distractorNoteZh": "nearly seventy percent 同义对应 Close to seventy percent。",
                    "explanationZh": "组织者统计表明，周六带到现场的受损家用物品中有近七成能够修好带走。",
                    "errorTag": "cet4:listening_news_keyfact",
                },
            ],
        },
    ],
    "bankedCloze": [
        {
            "passageId": "cet4_bc_01",
            "topicTag": "education",
            "title": "Why Handwritten Notes Still Boost University Learning",
            "subtitle": "15 选 10 选词填空 · 手写课堂笔记与深度信息加工机制",
            "recommendedMinutes": 8,
            "passageText": (
                "Walk into any modern university lecture hall and you will see rows of glowing laptop screens. "
                "Typing allows students to record a lecturer's remarks at high speed, yet educational researchers "
                "have [1] whether faster transcription actually produces deeper understanding. In several controlled "
                "classroom studies, learners who took handwritten notes performed noticeably better on conceptual "
                "questions a week later than peers who typed.\n\n"
                "The primary reason lies in cognitive processing. Because handwriting is slower than typing, "
                "listeners cannot copy every spoken sentence word for word. Instead, they must [2] listen for "
                "central arguments, condense lengthy examples, and organize ideas in their own phrasing. This mental "
                "[3] builds stronger memory links before the class even ends. By contrast, fast typists often fall "
                "into shallow transcription, capturing dense pages of text while [4] grasping the underlying logic.\n\n"
                "Handwriting also offers flexible spatial [5]. On a blank sheet of paper, a student can draw arrows "
                "between related theories, circle [6] formulas in the margin, or sketch a quick timeline without "
                "fighting formatting menus. Of course, digital tools remain highly [7] for storing large reading "
                "archives and searching keywords across an entire semester. Many academic advisors therefore recommend "
                "a balanced [8]: capture core diagrams and summaries by hand during class, and then review or organize "
                "supplementary references digitally in the evening. Adopting this [9] habit turns passive listening "
                "into deliberate reflection and helps undergraduates retain [10] knowledge long after final exams."
            ),
            "wordBank": [
                {"letter": "A", "word": "actively", "pos": "adv.", "morphHintZh": "副词（-ly）：修饰动词，表示动作方式", "zh": "主动地；积极地"},
                {"letter": "B", "word": "approach", "pos": "n.", "morphHintZh": "可数单数名词（也可作动词）：接在形容词后作宾语", "zh": "方法；路径"},
                {"letter": "C", "word": "barely", "pos": "adv.", "morphHintZh": "频度/程度否定副词（-ly）：修饰分词或动词，表“几乎不”", "zh": "几乎不；勉强"},
                {"letter": "D", "word": "convenient", "pos": "adj.", "morphHintZh": "形容词（-ent）：位于系动词 remain 与副词 highly 之后作表语", "zh": "便捷的；实用的"},
                {"letter": "E", "word": "crucial", "pos": "adj.", "morphHintZh": "形容词（-ial）：置于名词前作定语，表重要性", "zh": "关键的；至关重要的"},
                {"letter": "F", "word": "effort", "pos": "n.", "morphHintZh": "名词：位于形容词 mental 之后作主语核心词", "zh": "努力；心力投入"},
                {"letter": "G", "word": "freedom", "pos": "n.", "morphHintZh": "不可数抽象名词（-dom）：位于形容词 spatial 后作宾语", "zh": "自由度；自主空间"},
                {"letter": "H", "word": "lasting", "pos": "adj.", "morphHintZh": "形容词（-ing 分词形容词）：修饰不可数名词 knowledge", "zh": "持久的；长效的"},
                {"letter": "I", "word": "practical", "pos": "adj.", "morphHintZh": "形容词（-al）：位于指示代词 this 与单数名词 habit 之间", "zh": "切实可行的；实用的"},
                {"letter": "J", "word": "questioned", "pos": "v.-ed", "morphHintZh": "过去分词（-ed）：接在助动词 have 后构成现在完成时谓语", "zh": "质疑；探究"},
                {"letter": "K", "word": "reluctantly", "pos": "adv.", "morphHintZh": "副词（-ly）：表“不情愿地”（干扰项）", "zh": "不情愿地"},
                {"letter": "L", "word": "shortage", "pos": "n.", "morphHintZh": "可数/不可数名词（-age）：表“短缺”（干扰项）", "zh": "短缺；不足"},
                {"letter": "M", "word": "shrink", "pos": "v.", "morphHintZh": "动词原形：表“缩减”（干扰项）", "zh": "收缩；减少"},
                {"letter": "N", "word": "suspicious", "pos": "adj.", "morphHintZh": "形容词（-ous）：表“可疑的；多疑的”（干扰项）", "zh": "可疑的；怀疑的"},
                {"letter": "O", "word": "wandered", "pos": "v.-ed", "morphHintZh": "不及物动词过去分词：后不可直接接 whether 宾语从句（干扰项）", "zh": "漫游；走神"},
            ],
            "blanks": [
                {
                    "blankNumber": 1,
                    "answerLetter": "J",
                    "answerWord": "questioned",
                    "expectedPos": "v.-ed",
                    "slotSyntaxHintZh": "助动词 have 后接及物动词过去分词，且能引导 whether 宾语从句",
                    "explanationZh": "have questioned whether... 意为“教育研究者一直探究/质疑更快的记录是否真能带来更深的理解”。wandered 为不及物动词，不能接 whether 从句。",
                    "errorTag": "cet4:banked_cloze_inflection",
                },
                {
                    "blankNumber": 2,
                    "answerLetter": "A",
                    "answerWord": "actively",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "情态动词 must 与动词原形 listen 之间需填副词修饰听课方式",
                    "explanationZh": "actively listen for central arguments 表示“主动倾听核心论点”，与后文浓缩例证、重组语言形成正向呼应。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 3,
                    "answerLetter": "F",
                    "answerWord": "effort",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "指示代词 This + 形容词 mental 后需填单数或不可数名词作主语",
                    "explanationZh": "This mental effort 指代前句“筛选、概括并用自己语言组织观点”的脑力加工过程。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 4,
                    "answerLetter": "C",
                    "answerWord": "barely",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "连词 while 与现在分词 grasping 之间需填副词，与 By contrast 转折呼应",
                    "explanationZh": "while barely grasping the underlying logic 表示“却几乎没有领会内在逻辑”，与前文深度加工构成鲜明对比。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 5,
                    "answerLetter": "G",
                    "answerWord": "freedom",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "形容词 flexible spatial 后需填抽象名词作 offers 的宾语",
                    "explanationZh": "spatial freedom 意为“版面空间自由度”，契合下文在白纸上画箭头、圈公式、画时间轴的描述。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 6,
                    "answerLetter": "E",
                    "answerWord": "crucial",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "及物动词 circle 与复数名词 formulas 之间需填形容词作定语",
                    "explanationZh": "circle crucial formulas in the margin 意为“在页边圈出关键公式”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 7,
                    "answerLetter": "D",
                    "answerWord": "convenient",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "系动词 remain + 程度副词 highly 后需填形容词作表语，常搭配 for doing",
                    "explanationZh": "remain highly convenient for storing... 意为“数字工具在存储海量文献与检索关键词方面依然非常便捷”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 8,
                    "answerLetter": "B",
                    "answerWord": "approach",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "不定冠词 a + 形容词 balanced 后需填可数名词单数",
                    "explanationZh": "a balanced approach 意为“一种兼顾平衡的做法”，冒号后具体展开课堂手写+晚间数字整理的双轨策略。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 9,
                    "answerLetter": "I",
                    "answerWord": "practical",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "指示代词 this 与单数名词 habit 之间需填形容词",
                    "explanationZh": "Adopting this practical habit 意为“养成这一切实可行的学习习惯”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 10,
                    "answerLetter": "H",
                    "answerWord": "lasting",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "及物动词 retain 与名词 knowledge 之间需填形容词，呼应 long after final exams",
                    "explanationZh": "retain lasting knowledge 意为“保留持久的知识记忆”，与句尾期末考后长期留存语义严丝合缝。",
                    "errorTag": "cet4:banked_cloze_inflection",
                },
            ],
        },
        {
            "passageId": "cet4_bc_02",
            "topicTag": "city_housing",
            "title": "Pocket Parks Transforming Crowded Urban Blocks",
            "subtitle": "15 选 10 选词填空 · 城市微更新中的“口袋公园”与邻里活力",
            "recommendedMinutes": 8,
            "passageText": (
                "Large botanical gardens are wonderful urban assets, yet rapidly growing cities rarely possess enough "
                "vacant land in downtown districts to build new ones. To bring nature closer to daily commuters, "
                "municipal planners have [1] converted unused street corners and narrow alleys into pocket parks.\n\n"
                "Although many of these green spaces are smaller than a tennis court, their ecological and social "
                "[2] can be remarkable. Native shrubs and permeable paving stones absorb heavy summer rainwater, "
                "easing pressure on ageing underground [3] pipes. At noon, shade trees lower surrounding pavement "
                "temperatures and provide office workers with a quiet [4] from traffic noise. Even brief contact "
                "with greenery has been shown to [5] mental fatigue during demanding workdays.\n\n"
                "Successful pocket parks depend [6] on neighbourhood participation rather than top-down blueprints "
                "alone. Before planting begins, designers invite nearby shopkeepers, parents, and elderly residents "
                "to [7] practical ideas about seating, lighting, and wheelchair access. When locals help choose "
                "features that match everyday routines, the space remains lively and well cared for. By contrast, "
                "poorly lit corners without clear lines of sight may sit [8] even in busy commercial streets. Ultimately, "
                "thoughtful micro-parks prove that improving urban liveability does not always require [9] budgets; "
                "modest, well-placed greenery can [10] strengthen community bonds block by block."
            ),
            "wordBank": [
                {"letter": "A", "word": "contribute", "pos": "v.", "morphHintZh": "动词原形：接在不定式符号 to 后作宾语补足语", "zh": "贡献；提出（想法）"},
                {"letter": "B", "word": "drainage", "pos": "n.", "morphHintZh": "名词（-age）：可作定语修饰复数名词 pipes", "zh": "排水；排水系统"},
                {"letter": "C", "word": "empty", "pos": "adj.", "morphHintZh": "形容词：接在状态系动词 sit 后作主语补足语/表语", "zh": "空置的；无人问津的"},
                {"letter": "D", "word": "enormous", "pos": "adj.", "morphHintZh": "形容词（-ous）：修饰复数名词 budgets", "zh": "庞大的；巨额的"},
                {"letter": "E", "word": "fiercely", "pos": "adv.", "morphHintZh": "副词（-ly）：表“激烈地；凶猛地”（干扰项）", "zh": "猛烈地；激烈地"},
                {"letter": "F", "word": "fragile", "pos": "adj.", "morphHintZh": "形容词：表“易碎的；脆弱的”（干扰项）", "zh": "脆弱的；易碎的"},
                {"letter": "G", "word": "heavily", "pos": "adv.", "morphHintZh": "程度副词（-ly）：常见搭配 depend ___ on", "zh": "很大程度上；高度地"},
                {"letter": "H", "word": "hesitate", "pos": "v.", "morphHintZh": "不及物动词原形：后接 to do，不直接接名词宾语（干扰项）", "zh": "犹豫"},
                {"letter": "I", "word": "impact", "pos": "n.", "morphHintZh": "名词：位于形容词 ecological and social 之后作主语", "zh": "影响；成效"},
                {"letter": "J", "word": "increasingly", "pos": "adv.", "morphHintZh": "副词（-ly）：位于助动词 have 与过去分词 turned 之间表趋势", "zh": "越来越多地；日益"},
                {"letter": "K", "word": "penalty", "pos": "n.", "morphHintZh": "可数名词：表“处罚；罚金”（干扰项）", "zh": "惩罚；罚款"},
                {"letter": "L", "word": "relieve", "pos": "v.", "morphHintZh": "及物动词原形：位于不定式 to 后，宾语为 mental fatigue", "zh": "缓解；减轻"},
                {"letter": "M", "word": "retreat", "pos": "n.", "morphHintZh": "可数单数名词：位于冠词 a quiet 后，常搭配 from...", "zh": "休憩处；避静之所"},
                {"letter": "N", "word": "steadily", "pos": "adv.", "morphHintZh": "副词（-ly）：位于情态动词 can 与动词原形 strengthen 之间", "zh": "稳步地；持续地"},
                {"letter": "O", "word": "violated", "pos": "v.-ed", "morphHintZh": "动词过去式/过去分词：表“违反”（干扰项）", "zh": "违反；侵犯"},
            ],
            "blanks": [
                {
                    "blankNumber": 1,
                    "answerLetter": "J",
                    "answerWord": "increasingly",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "助动词 have 与过去分词 converted 之间需填副词，描述城市规划的新趋势",
                    "explanationZh": "have increasingly converted... into pocket parks 表示“市政规划者正越来越多地把被忽视的街角改造成口袋公园”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 2,
                    "answerLetter": "I",
                    "answerWord": "impact",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "形容词物主代词 their + 并列形容词后需填名词作从句后主句的主语",
                    "explanationZh": "their ecological and social impact can be remarkable 意为“尽管面积不大，其生态与社会成效却十分显著”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 3,
                    "answerLetter": "B",
                    "answerWord": "drainage",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "形容词 underground 与名词 pipes 之间需填名词作定语，呼应前文雨水吸收",
                    "explanationZh": "underground drainage pipes 意为“地下排水管道”，与前句透水铺装吸收夏季暴雨逻辑一致。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 4,
                    "answerLetter": "M",
                    "answerWord": "retreat",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "不定冠词 a + 形容词 quiet 后需填单数可数名词，且与介词 from 搭配",
                    "explanationZh": "a quiet retreat from traffic noise 意为“远离交通噪音的静谧休憩角落”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 5,
                    "answerLetter": "L",
                    "answerWord": "relieve",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "不定式符号 to 后需填及物动词原形，宾语为 mental fatigue",
                    "explanationZh": "relieve mental fatigue 为地道动宾搭配，意为“缓解脑力疲劳”。",
                    "errorTag": "cet4:banked_cloze_inflection",
                },
                {
                    "blankNumber": 6,
                    "answerLetter": "G",
                    "answerWord": "heavily",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "动词 depend 与介词 on 之间需填程度副词",
                    "explanationZh": "depend heavily on... 为固定高频词伙，意为“很大程度上取决于社区居民参与”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 7,
                    "answerLetter": "A",
                    "answerWord": "contribute",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "invite sb. to ___ + 名词短语 practical ideas，需填及物动词原形",
                    "explanationZh": "contribute practical ideas 意为“贡献/提出切实可行的建议”。hesitate 为不及物动词，不可接名词宾语。",
                    "errorTag": "cet4:banked_cloze_inflection",
                },
                {
                    "blankNumber": 8,
                    "answerLetter": "C",
                    "answerWord": "empty",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "动词 sit 此处作连系动词，后接形容词描述场所状态，与 lively 构成反义对比",
                    "explanationZh": "sit empty 意为“闲置空荡、无人光顾”，与前句 remains lively 形成 By contrast 对比。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 9,
                    "answerLetter": "D",
                    "answerWord": "enormous",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "及物动词 require 与复数名词 budgets 之间需填形容词，与分号后 modest 形成对比",
                    "explanationZh": "does not always require enormous budgets 与后半句 modest, well-placed greenery 呼应，意为“并不总是需要巨额预算”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
                {
                    "blankNumber": 10,
                    "answerLetter": "N",
                    "answerWord": "steadily",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "情态动词 can 与动词原形 strengthen 之间需填积极正向副词",
                    "explanationZh": "can steadily strengthen community bonds 意为“能够逐个街区稳步增强邻里纽带”。",
                    "errorTag": "cet4:banked_cloze_pos",
                },
            ],
        },
    ],
    "paragraphMatching": [
        {
            "passageId": "cet4_pm_01",
            "topicTag": "work_economy",
            "title": "How Regional Libraries Evolved into Community Innovation Hubs",
            "subtitle": "长篇阅读段落匹配（A–J）· 公共图书馆数字化转型与跨代际公共服务",
            "recommendedMinutes": 13,
            "allowRepeatedParagraphs": True,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Twenty years ago, municipal officials in several mid-sized towns predicted that internet search engines would gradually make public libraries obsolete. Instead, annual visitor numbers across renovated town libraries have climbed steadily over the past decade, proving that physical civic spaces fulfil needs that home screens alone cannot satisfy.",
                },
                {
                    "id": "B",
                    "text": "While quiet reading rooms remain protected on upper floors, ground-level halls have been redesigned to support collaborative work. Acoustic glass booths allow remote freelancers and job seekers to attend video interviews without background noise, sparing them the expense of commercial shared-office memberships.",
                },
                {
                    "id": "C",
                    "text": "Bridging the digital divide among older citizens has become one of the most valued services in suburban branches. Every Tuesday morning, trained student volunteers run patience-first clinics teaching retirees how to spot phishing messages, book hospital appointments online, and adjust privacy settings on smartphones.",
                },
                {
                    "id": "D",
                    "text": "Local libraries have also expanded lending catalogues far beyond printed books and magazines. Under a 'Library of Things' programme, residents can borrow thermal cameras to check home window insulation, sewing machines, or air-quality monitors for up to seven days at zero cost.",
                },
                {
                    "id": "E",
                    "text": "Architectural historians note that nineteenth-century reading rooms were originally funded by industrial philanthropists who insisted on tall windows to maximize natural daylight before electric lamps became affordable.",
                },
                {
                    "id": "F",
                    "text": "Small business owners increasingly rely on municipal library databases that would be prohibitively expensive to purchase individually. Bakery founders and independent designers consult market demographic maps and patent archives with guidance from specialist reference librarians.",
                },
                {
                    "id": "G",
                    "text": "During extreme summer heatwaves and winter cold snaps, town councils officially designate central libraries as neighbourhood climate shelters. Extended evening hours ensure that vulnerable residents without strong home air-conditioning have a safe, welcoming place to rest without feeling obliged to buy food or drinks.",
                },
                {
                    "id": "H",
                    "text": "Children's literacy programmes have shifted toward bilingual storytelling and hands-on science kits. Parents who recently moved from other provinces report that weekend reading circles helped their families make local friends within weeks of arrival.",
                },
                {
                    "id": "I",
                    "text": "Regional book-printing factories have recently adopted water-based inks and recycled cardboard packaging to lower freight emissions across domestic distribution routes.",
                },
                {
                    "id": "J",
                    "text": "Funding these broader civic roles nevertheless requires careful budget persuasion. Library directors now present city treasurers with concrete social-return data—tracking workshop attendance, job-application support, and equipment sharing—rather than counting book checkouts alone.",
                },
            ],
            "distractorParagraphs": ["E", "I"],
            "statements": [
                {
                    "statementId": "cet4_pm_01_s1",
                    "statementNumber": 1,
                    "statement": "Households can temporarily check out practical household tools and testing devices free of charge.",
                    "answerParagraph": "D",
                    "evidenceQuote": "residents can borrow thermal cameras to check home window insulation, sewing machines, or air-quality monitors for up to seven days at zero cost",
                    "paraphraseNoteZh": "temporarily check out 同义对应 borrow ... for up to seven days；free of charge 对应 at zero cost。",
                    "explanationZh": "D 段介绍“物品图书馆”项目，居民可免费借用热成像仪、缝纫机或空气质量检测仪最长七天。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s2",
                    "statementNumber": 2,
                    "statement": "Soundproof spaces enable independent workers to hold online meetings without paying for private office clubs.",
                    "answerParagraph": "B",
                    "evidenceQuote": "Acoustic glass booths allow remote freelancers and job seekers to attend video interviews without background noise, sparing them the expense of commercial shared-office memberships.",
                    "paraphraseNoteZh": "Soundproof spaces 对应 Acoustic glass booths；paying for private office clubs 对应 expense of commercial coworking memberships。",
                    "explanationZh": "B 段指出隔音玻璃舱可供自由职业者和求职者参加视频面试，省去商业共享办公会员费用。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s3",
                    "statementNumber": 3,
                    "statement": "To secure municipal funding, library leaders measure community service outcomes instead of relying solely on borrowing totals.",
                    "answerParagraph": "J",
                    "evidenceQuote": "present city treasurers with concrete social-return data—tracking workshop attendance, job-application support, and equipment sharing—rather than counting book checkouts alone",
                    "paraphraseNoteZh": "borrowing totals 同义对应 book checkouts；community service outcomes 对应 concrete social-return data。",
                    "explanationZh": "J 段说明馆长向市财政部门展示讲座参与度、求职帮扶等社会回报数据，而非只统计借书册数。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s4",
                    "statementNumber": 4,
                    "statement": "Contrary to early forecasts that web search tools would empty libraries, foot traffic at upgraded branches has grown.",
                    "answerParagraph": "A",
                    "evidenceQuote": "Instead, annual visitor numbers across renovated town libraries have climbed steadily over the past decade",
                    "paraphraseNoteZh": "foot traffic ... has grown 对应 annual visitor numbers ... have climbed steadily。",
                    "explanationZh": "A 段指出与二十年前认为搜索引擎会淘汰图书馆的预测相反，翻新后的图书馆年到访人数稳步上升。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s5",
                    "statementNumber": 5,
                    "statement": "Elderly residents receive hands-on coaching to recognize online fraud and manage medical bookings.",
                    "answerParagraph": "C",
                    "evidenceQuote": "teaching retirees how to spot phishing messages, book hospital appointments online, and adjust privacy settings on smartphones",
                    "paraphraseNoteZh": "recognize online fraud 同义替换 spot phishing messages；manage medical bookings 对应 book hospital appointments online。",
                    "explanationZh": "C 段描述每周二上午学生志愿者辅导退休老人识别钓鱼诈骗信息及网上预约挂号。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s6",
                    "statementNumber": 6,
                    "statement": "Libraries serve as cost-free public refuges where people can stay safe during severe weather events.",
                    "answerParagraph": "G",
                    "evidenceQuote": "During extreme summer heatwaves and winter cold snaps, town councils officially designate central libraries as neighbourhood climate shelters.",
                    "paraphraseNoteZh": "severe weather events 对应 extreme summer heatwaves and winter cold snaps；public refuges 对应 climate shelters。",
                    "explanationZh": "G 段提到酷暑热浪与寒潮期间，中心图书馆被指定为社区气候避护所且无需消费即可休息。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s7",
                    "statementNumber": 7,
                    "statement": "Entrepreneurs gain free access to specialist commercial research tools with professional staff assistance.",
                    "answerParagraph": "F",
                    "evidenceQuote": "Bakery founders and independent designers consult market demographic maps and patent archives with guidance from specialist reference librarians.",
                    "paraphraseNoteZh": "Entrepreneurs 对应 Small business owners / Bakery founders；professional staff assistance 对应 guidance from specialist reference librarians。",
                    "explanationZh": "F 段指出小微创业者可在参考咨询馆员指导下免费查阅昂贵的市场人口地图与专利档案。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s8",
                    "statementNumber": 8,
                    "statement": "Family reading activities help newly relocated households build social connections in a new town.",
                    "answerParagraph": "H",
                    "evidenceQuote": "Parents who recently moved from other provinces report that weekend reading circles helped their families make local friends within weeks of arrival.",
                    "paraphraseNoteZh": "newly relocated households 对应 Parents who recently moved from other provinces；build social connections 对应 make local friends。",
                    "explanationZh": "H 段说明周末亲子阅读圈帮助新迁入家庭在短短几周内结识本地朋友。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s9",
                    "statementNumber": 9,
                    "statement": "Quiet study zones are still preserved on higher levels even as lower floors welcome group activities.",
                    "answerParagraph": "B",
                    "evidenceQuote": "While quiet reading rooms remain protected on upper floors, ground-level halls have been redesigned to support collaborative work.",
                    "paraphraseNoteZh": "higher levels 对应 upper floors；lower floors welcome group activities 对应 ground-level halls ... support collaborative work。",
                    "explanationZh": "B 段首句指出二楼及以上仍保留安静阅览室，一楼大厅则改造为协作交流空间（体现 CET 同段复选规则）。",
                    "errorTag": "cet:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_01_s10",
                    "statementNumber": 10,
                    "statement": "Visitors resting in library halls during harsh temperatures are under no pressure to purchase refreshments.",
                    "answerParagraph": "G",
                    "evidenceQuote": "have a safe, welcoming place to rest without feeling obliged to buy food or drinks",
                    "paraphraseNoteZh": "under no pressure to purchase refreshments 对应 without feeling obliged to buy food or drinks。",
                    "explanationZh": "G 段末句强调脆弱群体在极端天气进入图书馆避暑御寒时无需被迫购买餐饮。",
                    "errorTag": "cet:paragraph_matching",
                },
            ],
        },
        {
            "passageId": "cet4_pm_02",
            "topicTag": "health",
            "title": "Rethinking Workplace Lunch Breaks for Cognitive Recovery",
            "subtitle": "长篇阅读段落匹配（A–J）· 职场午休质量与下午专注力恢复研究",
            "recommendedMinutes": 13,
            "allowRepeatedParagraphs": True,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Eating a sandwich in front of a spreadsheet has become a badge of busyness in many modern offices. Yet occupational psychologists warn that skipping a genuine midday pause steadily erodes decision quality during afternoon hours.",
                },
                {
                    "id": "B",
                    "text": "Tracking data from three thousand administrative employees showed that concentration scores dropped sharply after two o'clock among workers who scrolled through work emails while eating at their desks.",
                },
                {
                    "id": "C",
                    "text": "Psychological detachment—mentally stepping away from pending tasks for even twenty minutes—proved far more important for afternoon energy than the total length of the lunch break itself.",
                },
                {
                    "id": "D",
                    "text": "Historical factory bells in the early twentieth century regulated meal shifts down to the exact minute so assembly lines could restart simultaneously.",
                },
                {
                    "id": "E",
                    "text": "Autonomy plays a decisive role in whether a break feels restorative. An introverted programmer forced into a loud team lunch may return more drained than refreshed, whereas choosing one's own break activity restores vigour.",
                },
                {
                    "id": "F",
                    "text": "Short outdoor walks combine gentle physical movement with natural daylight, helping regulate circadian alertness and easing stiff neck muscles caused by prolonged laptop posture.",
                },
                {
                    "id": "G",
                    "text": "Team culture often overrides written human-resources policies. Even when handbooks promise a full hour at midday, junior staff rarely step away if department managers routinely schedule meetings at twelve thirty.",
                },
                {
                    "id": "H",
                    "text": "Cafeteria redesigns in several technology parks have replaced long fluorescent halls with smaller sunlit tables and terrace planters, encouraging unhurried conversation away from computer monitors.",
                },
                {
                    "id": "I",
                    "text": "Commercial vending machine suppliers reported higher winter sales of herbal teabags than carbonated soft drinks across suburban business districts.",
                },
                {
                    "id": "J",
                    "text": "Forward-looking organizations have begun protecting a shared 'quiet hour' over lunch by silencing non-urgent chat notifications between noon and one o'clock, signalling that recovery is a normal part of sustainable performance.",
                },
            ],
            "distractorParagraphs": ["D", "I"],
            "statements": [
                {
                    "statementId": "cet4_pm_02_s1",
                    "statementNumber": 1,
                    "statement": "Younger employees hesitate to take real breaks when supervisors book midday meetings despite official rules.",
                    "answerParagraph": "G",
                    "evidenceQuote": "Even when handbooks promise a full hour at midday, junior staff rarely step away if department managers routinely schedule meetings at twelve thirty.",
                    "paraphraseNoteZh": "Younger employees 对应 junior staff；official rules 对应 handbooks；supervisors 对应 department managers。",
                    "explanationZh": "G 段指出即便员工手册承诺一小时午休，若主管常在十二点半排会，新员工也很少敢离开工位。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s2",
                    "statementNumber": 2,
                    "statement": "Disconnecting one's mind from job duties matters more for recovery than how many minutes the break lasts.",
                    "answerParagraph": "C",
                    "evidenceQuote": "Psychological detachment—mentally stepping away from pending tasks for even twenty minutes—proved far more important for afternoon energy than the total length of the lunch break itself.",
                    "paraphraseNoteZh": "Disconnecting one's mind from job duties 对应 mentally stepping away from pending tasks。",
                    "explanationZh": "C 段强调心理抽离对下午精力恢复的作用远大于午休总时长本身。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s3",
                    "statementNumber": 3,
                    "statement": "Strolling outside at midday relieves physical muscle tension and supports natural biological wakefulness.",
                    "answerParagraph": "F",
                    "evidenceQuote": "Short outdoor walks combine gentle physical movement with natural daylight, helping regulate circadian alertness and easing stiff neck muscles",
                    "paraphraseNoteZh": "natural biological wakefulness 对应 circadian alertness；muscle tension 对应 stiff neck muscles。",
                    "explanationZh": "F 段说明短暂户外散步结合自然光照，有助于调节昼夜节律警觉度并舒缓颈部僵硬肌肉。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s4",
                    "statementNumber": 4,
                    "statement": "Having personal freedom to decide how to spend midday downtime determines whether energy is truly restored.",
                    "answerParagraph": "E",
                    "evidenceQuote": "Autonomy plays a decisive role in whether a break feels restorative.",
                    "paraphraseNoteZh": "personal freedom to decide 对应 Autonomy；determines 对应 plays a decisive role。",
                    "explanationZh": "E 段指出自主选择权（Autonomy）对休息是否真正恢复精力起决定性作用。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s5",
                    "statementNumber": 5,
                    "statement": "Staff members who checked business messages over desk meals suffered a clear drop in afternoon focus.",
                    "answerParagraph": "B",
                    "evidenceQuote": "concentration scores dropped sharply after two o'clock among workers who scrolled through work emails while eating at their desks",
                    "paraphraseNoteZh": "checked business messages 对应 scrolled through work emails；afternoon focus 对应 concentration scores ... after two o'clock。",
                    "explanationZh": "B 段数据显示边在工位吃饭边刷工作邮件的员工在下午两点后专注度评分显著下降。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s6",
                    "statementNumber": 6,
                    "statement": "Pausing routine instant-messaging alerts at noon helps companies normalize healthy midday rest.",
                    "answerParagraph": "J",
                    "evidenceQuote": "silencing non-urgent chat notifications between noon and one o'clock, signalling that recovery is a normal part of sustainable performance",
                    "paraphraseNoteZh": "Pausing routine instant-messaging alerts 对应 silencing non-urgent chat notifications。",
                    "explanationZh": "J 段介绍前瞻性企业通过在十二点至一点静音非紧急聊天通知来保障共同午休时段。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s7",
                    "statementNumber": 7,
                    "statement": "Working straight through lunch is widely treated as a symbol of diligence, yet it harms afternoon judgement.",
                    "answerParagraph": "A",
                    "evidenceQuote": "Yet occupational psychologists warn that skipping a genuine midday pause steadily erodes decision quality during afternoon hours.",
                    "paraphraseNoteZh": "harms afternoon judgement 对应 erodes decision quality during afternoon hours。",
                    "explanationZh": "A 段指出工位匆忙就餐虽常被当作忙碌勋章，但跳过真正午休会侵蚀下午的决策质量。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s8",
                    "statementNumber": 8,
                    "statement": "Updated dining spaces with natural light and greenery invite employees to converse away from screens.",
                    "answerParagraph": "H",
                    "evidenceQuote": "replaced long fluorescent halls with smaller sunlit tables and terrace planters, encouraging unhurried conversation away from computer monitors",
                    "paraphraseNoteZh": "away from screens 对应 away from computer monitors；Updated dining spaces 对应 Cafeteria redesigns。",
                    "explanationZh": "H 段说明部分科技园区改造食堂采光与绿植餐桌，鼓励员工远离显示器从容交流。",
                    "errorTag": "cet4:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s9",
                    "statementNumber": 9,
                    "statement": "Mandatory group dining can actually exhaust quiet personalities instead of recharging them.",
                    "answerParagraph": "E",
                    "evidenceQuote": "An introverted programmer forced into a loud team lunch may return more drained than refreshed",
                    "paraphraseNoteZh": "quiet personalities 对应 introverted programmer；exhaust ... instead of recharging 对应 more drained than refreshed。",
                    "explanationZh": "E 段举例说明被迫参加喧闹团队聚餐的内向程序员回来时反而更加疲惫。",
                    "errorTag": "cet:paragraph_matching",
                },
                {
                    "statementId": "cet4_pm_02_s10",
                    "statementNumber": 10,
                    "statement": "Unwritten departmental habits frequently carry more weight than formal employee manuals.",
                    "answerParagraph": "G",
                    "evidenceQuote": "Team culture often overrides written human-resources policies.",
                    "paraphraseNoteZh": "Unwritten departmental habits 对应 Team culture；formal employee manuals 对应 written human-resources policies。",
                    "explanationZh": "G 段首句概括指出团队日常文化往往凌驾于书面人事制度之上。",
                    "errorTag": "cet:paragraph_matching",
                },
            ],
        },
    ],
    "carefulReading": [
        {
            "passageId": "cet4_cr_01",
            "tier": "medium_450",
            "topicTag": "technology",
            "title": "Why Smart Home Appliances Need Simpler Physical Controls",
            "subtitle": "仔细阅读（5 道四选一）· 智能家电触控化浪潮与实体旋钮的人体工学回归",
            "recommendedMinutes": 9,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Over the past decade, appliance manufacturers have raced to replace physical dials and buttons on washing machines, ovens, and rice cookers with sleek glass touchscreens. In brightly lit showrooms, flat panels look futuristic and easy to wipe clean. Once installed in real kitchens, however, complicated submenus and tiny glowing icons often frustrate the very households they were meant to assist.",
                },
                {
                    "id": "B",
                    "text": "Ergonomics researchers at Northern Industrial University recently tested twelve modern kitchen appliances with volunteers aged twenty to seventy-five. Participants were asked to complete routine tasks—such as adjusting oven heat while wearing damp cooking gloves or setting a delayed wash cycle—under normal kitchen lighting. Across all age groups, flat touch panels took nearly twice as long to operate as textured rotary knobs, and error rates tripled when users' fingers were slightly wet.",
                },
                {
                    "id": "C",
                    "text": "The difficulty is not merely a matter of age or unfamiliarity with technology. Touchscreens demand full visual attention because every virtual button feels identical under the fingertip. By contrast, a mechanical dial provides instant tactile clicks, allowing an experienced cook to lower a flame by two notches without looking away from a simmering pot. Removing physical feedback shifts extra cognitive load onto everyday chores.",
                },
                {
                    "id": "D",
                    "text": "Encouragingly, industrial design is beginning to swing back toward hybrid interfaces. Several European and Asian appliance makers have reintroduced sturdy metallic dials paired with high-contrast displays that show only essential time and temperature numbers. Rather than packing thirty rarely used modes into a companion smartphone app, designers are learning that true convenience means effortless operation on a busy weekday evening.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet4_cr_01_q1",
                    "qType": "mcq",
                    "prompt": "What problem with flat glass touchscreens is highlighted in Paragraph A?",
                    "paragraphRef": "A",
                    "options": [
                        "They look appealing in shops but prove awkward in daily use.",
                        "They consume far more household electricity than heating elements do.",
                        "They crack easily whenever cold water splashes onto kitchen counters.",
                        "They cannot be cleaned with ordinary household washing-up liquid.",
                    ],
                    "answer": "They look appealing in shops but prove awkward in daily use.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "Once installed in real kitchens, however, complicated submenus and tiny glowing icons often frustrate the very households they were meant to assist.",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "A 段通过展厅美观（showrooms... futuristic）与真实厨房繁琐挫败（Once installed in real kitchens, however... frustrate）对比揭示痛点。",
                },
                {
                    "questionId": "cet4_cr_01_q2",
                    "qType": "mcq",
                    "prompt": "What did the Northern Industrial University experiment reveal about touch panels?",
                    "paragraphRef": "B",
                    "options": [
                        "They slowed down users of all ages and failed more often with damp hands.",
                        "They puzzled elderly retirees while young adults operated them effortlessly.",
                        "They worked reliably only when connected to a home wireless network.",
                        "They shortened cooking times despite requiring extra setup steps.",
                    ],
                    "answer": "They slowed down users of all ages and failed more often with damp hands.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "Across all age groups, flat touch panels took nearly twice as long to operate as textured rotary knobs, and error rates tripled when users' fingers were slightly wet.",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "B 段实验表明在所有年龄段中，平面触控屏耗时几乎翻倍，且手指微湿时出错率增加两倍（tripled）。",
                },
                {
                    "questionId": "cet4_cr_01_q3",
                    "qType": "mcq",
                    "prompt": "Why do mechanical dials require less visual attention than touchscreens?",
                    "paragraphRef": "C",
                    "options": [
                        "Users can feel distinct physical clicks without taking eyes off their cooking.",
                        "Mechanical dials automatically adjust cooking heat using steam sensors.",
                        "Printed instruction manuals are no longer needed for rotary appliances.",
                        "Mechanical dials glow brighter than glass screens in dark kitchens.",
                    ],
                    "answer": "Users can feel distinct physical clicks without taking eyes off their cooking.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "a mechanical dial provides instant tactile clicks, allowing an experienced cook to lower a flame by two notches without looking away from a simmering pot",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "C 段指出机械旋钮提供即时触觉刻度反馈（tactile clicks），使用者无需移开视线即可盲操调节火力。",
                },
                {
                    "questionId": "cet4_cr_01_q4",
                    "qType": "mcq",
                    "prompt": "What trend is emerging among appliance designers according to Paragraph D?",
                    "paragraphRef": "D",
                    "options": [
                        "Combining tactile dials with clear displays showing core information.",
                        "Moving all temperature controls exclusively onto smartphone apps.",
                        "Eliminating digital timers completely in favour of vintage clockwork.",
                        "Adding voice assistants to replace both screens and physical knobs.",
                    ],
                    "answer": "Combining tactile dials with clear displays showing core information.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "reintroduced sturdy metallic dials paired with high-contrast displays that show only essential time and temperature numbers",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "D 段介绍工业设计正回归混合交互界面：将扎实金属旋钮与仅显示核心时间温度的高对比显示屏相结合。",
                },
                {
                    "questionId": "cet4_cr_01_q5",
                    "qType": "mcq",
                    "prompt": "What is the author's overall attitude toward recent hybrid appliance designs?",
                    "paragraphRef": "D",
                    "options": [
                        "Approving of their focus on practical everyday usability.",
                        "Sceptical about whether manufacturers can afford metallic parts.",
                        "Disappointed that thirty specialized modes were removed.",
                        "Indifferent toward how household kitchen tools are styled.",
                    ],
                    "answer": "Approving of their focus on practical everyday usability.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "Encouragingly, industrial design is beginning to swing back toward hybrid interfaces.",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "D 段首词 Encouragingly 及尾句对 true convenience 的肯定表明作者对回归实用易用性的混合设计持赞许态度。",
                },
            ],
        },
        {
            "passageId": "cet4_cr_02",
            "tier": "medium_450",
            "topicTag": "society_culture",
            "title": "Second-Hand Textbook Exchanges on University Campuses",
            "subtitle": "仔细阅读（5 道四选一）· 校园二手教材循环平台、批注传承与出版商新版策略",
            "recommendedMinutes": 9,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "At the start of every autumn semester, first-year undergraduates often experience sticker shock at the campus bookshop. Core textbooks in economics, chemistry, and engineering frequently cost a substantial portion of a student's monthly living budget, only to sit untouched on a shelf once final exams conclude in January.",
                },
                {
                    "id": "B",
                    "text": "To ease this financial burden, student unions across dozens of universities have replaced chaotic pavement book stalls with verified campus exchange platforms. Graduating seniors scan a book's barcode, upload photos showing page condition, and hand the volume to a dormitory collection locker. Incoming students then reserve needed titles at roughly a third of the retail price without worrying about online shipping delays.",
                },
                {
                    "id": "C",
                    "text": "Interestingly, campus surveys show that buyers do not always prefer spotless pages. While heavily damaged copies are rejected, books containing neat margin summaries or highlighted theorem proofs from previous top students are snapped up first. Many sophomores say those handwritten notes feel like quiet guidance from an experienced peer who navigated the same difficult chapter a year earlier.",
                },
                {
                    "id": "D",
                    "text": "One obstacle, however, threatens circular textbook reuse: frequent minor edition updates coupled with single-use online homework codes. When a course requires a disposable digital access key bundled only with brand-new copies, older printed editions lose their resale value overnight. Several university faculties have responded by separating homework assessment platforms from textbook purchases, ensuring that durable printed books can serve multiple cohorts.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet4_cr_02_q1",
                    "qType": "mcq",
                    "prompt": "What does 'sticker shock' in Paragraph A refer to?",
                    "paragraphRef": "A",
                    "options": [
                        "Dismay at the unexpectedly high retail prices of new textbooks.",
                        "Confusion caused by misplaced price labels in campus bookshops.",
                        "Excitement over collecting commemorative university stickers.",
                        "Anxiety about failing introductory science examinations.",
                    ],
                    "answer": "Dismay at the unexpectedly high retail prices of new textbooks.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "Core textbooks in economics, chemistry, and engineering frequently cost a substantial portion of a student's monthly living budget",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "结合后句“核心教材动辄占去学生每月生活费的一大块”，可知 sticker shock 指看到高昂标价时的震惊与压力。",
                },
                {
                    "questionId": "cet4_cr_02_q2",
                    "qType": "mcq",
                    "prompt": "How have student unions improved second-hand textbook trading?",
                    "paragraphRef": "B",
                    "options": [
                        "By operating barcode platforms with dormitory locker pickup.",
                        "By hiring commercial courier companies to mail books overseas.",
                        "By printing unauthorized photocopies of expensive chemistry books.",
                        "By offering free brand-new textbooks to every graduating senior.",
                    ],
                    "answer": "By operating barcode platforms with dormitory locker pickup.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "Graduating seniors scan a book's barcode, upload photos showing page condition, and hand the volume to a dormitory collection locker.",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "B 段说明学生会用扫码核验与宿舍自提柜平台替代了杂乱的路边书摊。",
                },
                {
                    "questionId": "cet4_cr_02_q3",
                    "qType": "mcq",
                    "prompt": "Why are used textbooks with neat margin notes popular among buyers?",
                    "paragraphRef": "C",
                    "options": [
                        "Clear notes from past learners help readers grasp tough chapters.",
                        "Bookshops charge lower prices for pages marked with ink.",
                        "Professors award bonus credits to students who buy marked copies.",
                        "Handwritten remarks contain official answers to upcoming exams.",
                    ],
                    "answer": "Clear notes from past learners help readers grasp tough chapters.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "those handwritten notes feel like quiet guidance from an experienced peer who navigated the same difficult chapter a year earlier",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "C 段指出整洁的页边小结如同上一届学长学姐攻克同一难点章节时的无声指引。",
                },
                {
                    "questionId": "cet4_cr_02_q4",
                    "qType": "mcq",
                    "prompt": "What practice reduces the resale value of older printed textbooks?",
                    "paragraphRef": "D",
                    "options": [
                        "Bundling one-time digital homework codes with new copies.",
                        "Printing university textbooks on heavier recycled paper stock.",
                        "Allowing campus libraries to lend reference copies overnight.",
                        "Storing used volumes inside metal dormitory collection lockers.",
                    ],
                    "answer": "Bundling one-time digital homework codes with new copies.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "When a course requires a disposable digital access key bundled only with brand-new copies, older printed editions lose their resale value overnight.",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "D 段指出随新书捆绑的一次性在线作业激活码会使旧版纸质书一夜之间失去转售价值。",
                },
                {
                    "questionId": "cet4_cr_02_q5",
                    "qType": "mcq",
                    "prompt": "How have some university faculties supported textbook reuse?",
                    "paragraphRef": "D",
                    "options": [
                        "By separating course homework systems from textbook purchases.",
                        "By banning lecturers from assigning any printed reading materials.",
                        "By requiring publishers to lower book prices by seventy percent.",
                        "By cancelling all online homework assignments for first-year courses.",
                    ],
                    "answer": "By separating course homework systems from textbook purchases.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "separating homework assessment platforms from textbook purchases, ensuring that durable printed books can serve multiple cohorts",
                    "errorTag": "cet4:careful_reading_inference",
                    "explanationZh": "D 段末句指出部分院系将平时作业评测平台与购书解绑，使耐用的纸质教材能够循环服务多届学生。",
                },
            ],
        },
    ],
    "writing": [
        {
            "promptId": "cet4_wr_01",
            "taskType": "cet4_practical_letter",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "environment",
            "title": "A Proposal Letter on Expanding Campus Bicycle Sharing Zones",
            "scenarioZh": "假定你是大学生李明，针对教学楼周边高峰期自行车停放杂乱及短途跨区通勤不便的问题，给学校后勤管理处写一封英文倡议信（120–180 词）。",
            "promptEn": (
                "Directions: Suppose you are Li Ming, an undergraduate student. Write a proposal letter to the "
                "University Campus Facilities Office suggesting improvements to bicycle parking zones and short-trip "
                "cycling paths between dormitories and lecture buildings. You should write at least 120 words but "
                "no more than 180 words."
            ),
            "minWords": 120,
            "maxWords": 180,
            "recommendedMinutes": 30,
            "outlineScaffold": [
                "首段（写信目的）：礼貌表明身份，点明早高峰教学楼前自行车拥堵的现状及写信提议的初衷。",
                "主体段（两条具体可行建议）：① 在主教学楼侧翼增设带遮雨棚的分区停车架；② 划定连接宿舍区与实验楼的连续慢行绿道。",
                "尾段（预期收益与致谢）：简述举措对提升准点率与绿色校园风貌的益处，表达诚挚感谢并期待回复。",
            ],
            "collocations": [
                {"phrase": "alleviate morning congestion", "zh": "缓解早高峰拥堵"},
                {"phrase": "designated parking racks", "zh": "指定停放车架"},
                {"phrase": "green campus commuting", "zh": "绿色环保校园通勤"},
                {"phrase": "put forward practical suggestions", "zh": "提出切实可行的建议"},
                {"phrase": "foster an orderly environment", "zh": "营造井然有序的校园环境"},
            ],
            "pitfallAlertZh": "避免堆砌空洞口号或中式祈使句（如 You must build...），应用文倡议信宜采用礼貌委婉的建议句式（It would be advisable to... / Could the office consider...）。",
            "modelEssayEn": (
                "Dear Campus Facilities Office,\n\n"
                "As a junior undergraduate who cycles between the eastern dormitories and the main lecture halls every day, "
                "I am writing to put forward two practical suggestions for improving our campus cycling facilities.\n\n"
                "Currently, narrow racks outside Lecture Building B overflow before eight o'clock each morning, leaving "
                "dozens of bicycles blocking pedestrian walkways. First, it would be advisable to install covered, "
                "clearly marked parking racks along the vacant courtyard behind the hall so riders can park neatly even "
                "on rainy days. Second, painting a continuous bicycle lane along Willow Avenue would separate fast-moving "
                "cyclists from walking crowds during class transitions and reduce minor collisions.\n\n"
                "These modest upgrades would alleviate morning congestion, encourage green campus commuting, and "
                "foster an orderly learning environment. Thank you very much for considering my feedback, and I look "
                "forward to seeing our campus become safer and greener.\n\n"
                "Yours sincerely,\n"
                "Li Ming"
            ),
            "modelEssayZh": (
                "尊敬的校园后勤管理处：\n\n"
                "作为一名每天骑车往返于东区宿舍与主教学楼的大三本科生，我写信想就完善校园骑行设施提出两点切实建议。\n\n"
                "目前，B 教学楼门前的狭窄车架每天早八点前便已爆满，导致数十辆自行车占用人行通道。首先，建议在教学楼后方闲置庭院增设带遮雨棚且标识清晰的停车架，方便同学在雨天也能规范停放。其次，在柳林大道划设连续非机动车道，可在课间人流高峰期实现骑行与步行分流，减少擦碰隐患。\n\n"
                "这些务实举措将有效缓解早高峰拥堵、倡导绿色校园出行并营造有序的育人环境。非常感谢审阅我的建议，期待我们的校园更加安全绿色。\n\n"
                "谨上，\n李明"
            ),
            "errorTag": "cet4:writing_cohesion",
        },
        {
            "promptId": "cet4_wr_02",
            "taskType": "cet4_outline_essay",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "education",
            "title": "Balancing Fragmented Mobile Reading and Deep Book Reading",
            "scenarioZh": "观察下方关于大学生阅读习惯调查的图表，围绕“碎片化手机阅读与深度整书阅读的平衡”写一篇 120–180 词的四级议论文。",
            "promptEn": (
                "Directions: For this part, you are allowed 30 minutes to write a short essay based on the chart "
                "showing undergraduates' daily reading habits. Start by briefly describing the contrast between "
                "short mobile articles and full-length books, analyse why deep reading still matters, and suggest "
                "how students can balance both habits. Write 120–180 words."
            ),
            "minWords": 120,
            "maxWords": 180,
            "recommendedMinutes": 30,
            "visualSvg": (
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 190" role="img" aria-label="Undergraduate Daily Reading Time Chart">'
                '<rect width="420" height="190" rx="12" fill="#f8fafc"/>'
                '<text x="20" y="28" font-size="13" font-weight="bold" fill="#0f172a">Campus Survey: Average Daily Reading Minutes</text>'
                '<text x="20" y="72" font-size="12" fill="#334155">Short Mobile Posts</text>'
                '<rect x="155" y="56" width="205" height="22" rx="4" fill="#3b82f6"/>'
                '<text x="368" y="72" font-size="12" font-weight="bold" fill="#1e3a8a">68 min</text>'
                '<text x="20" y="116" font-size="12" fill="#334155">Academic &amp; Print Books</text>'
                '<rect x="155" y="100" width="72" height="22" rx="4" fill="#10b981"/>'
                '<text x="235" y="116" font-size="12" font-weight="bold" fill="#065f46">24 min</text>'
                '<line x1="155" y1="45" x2="155" y2="140" stroke="#cbd5e1" stroke-width="1.5"/>'
                '<text x="20" y="166" font-size="11" fill="#64748b">Source: Campus Learning Habits Questionnaire (N = 1,200 students)</text>'
                '</svg>'
            ),
            "outlineScaffold": [
                "首段（描述图表特征）：概括调查显示的鲜明反差——大学生日均浏览碎片化手机短文时长远超整本纸质或学术书籍阅读。",
                "主体段（剖析深层原因与价值）：承认移动端获取资讯的高效性，但指出深度整书阅读对锤炼长链条逻辑推理与专注力不可替代。",
                "尾段（平衡行动建议）：建议利用通勤碎片看简讯，而在晚间留出至少三十分钟免打扰整书精读时间。",
            ],
            "collocations": [
                {"phrase": "fragmented digital information", "zh": "碎片化数字资讯"},
                {"phrase": "sustained critical thinking", "zh": "持续的批判性思考"},
                {"phrase": "strike a sensible balance", "zh": "取得合理的平衡"},
                {"phrase": "set aside distraction-free time", "zh": "留出免受干扰的专属时间"},
            ],
            "pitfallAlertZh": "切勿把手机阅读一棍子打死（绝对化表达），四级高分议论文重在呈现“各有分工、主次分明”的辩证逻辑与清晰段间衔接。",
            "modelEssayEn": (
                "As illustrated in the campus survey, undergraduates spend an average of sixty-eight minutes a day "
                "skimming short mobile posts, nearly triple the twenty-four minutes devoted to full-length academic "
                "or print books. This contrast reflects how smartphones have reshaped everyday reading routines.\n\n"
                "Admittedly, mobile feeds offer rapid access to breaking news and practical tips between lectures. "
                "However, relying solely on fragmented digital information weakens our patience for complex arguments. "
                "Deep book reading remains indispensable because following an author's reasoning across chapters "
                "cultivates sustained critical thinking and richer vocabulary.\n\n"
                "Rather than abandoning digital screens altogether, university students should strike a sensible "
                "balance. We can use brief transit breaks for news updates while setting aside at least thirty "
                "distraction-free minutes each evening with notifications silenced to immerse ourselves in complete "
                "books. Combining quick information scanning with patient reflection builds truly rounded minds."
            ),
            "modelEssayZh": (
                "正如校园调查所示，大学生日均花费 68 分钟浏览手机短帖，几乎是投入整本学术或纸质书阅读时长（24 分钟）的三倍。这一反差反映出智能手机如何重塑了日常阅读习惯。\n\n"
                "诚然，手机资讯流便于在课间快速获取新闻与实用贴士。但若仅依赖碎片化数字信息，便会削弱我们研读复杂论证的耐心。深度整书阅读依然不可或缺，因为跨章节追踪作者推演过程能培育持续的批判性思维与扎实词汇。\n\n"
                "大学生无需彻底摒弃电子屏幕，而应取得明智平衡：利用短暂通勤浏览简讯，每晚则静音通知，留出至少三十分钟免打扰时间沉浸于完整著作。兼顾快速检索与沉潜思考，方能塑造健全心智。"
            ),
            "errorTag": "cet4:writing_cohesion",
        },
    ],
    "translation": [
        {
            "translationId": "cet4_trans_01",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "society_culture",
            "title": "中国竹编工艺的生态智慧与现代焕新",
            "themeCategory": "chinese_culture",
            "recommendedMinutes": 30,
            "sourceParagraphZh": (
                "竹编是中国历史悠久的传统民间手工艺，在竹林丰茂的南方乡村尤为常见。"
                "经验丰富的工匠将柔韧的竹篾巧妙编织成果篮、凉席和灯罩等结实耐用的家用器物。"
                "如今，许多年轻设计师将现代审美融入古老编织技法，使精美的竹编作品走进城市书店与国际文化展览。"
                "作为一种生长迅速的可再生材料，竹子不仅绿色环保，也承载着中国人顺应自然的古老智慧。"
            ),
            "referenceParagraphEn": (
                "Bamboo weaving is a time-honoured traditional folk craft in China, especially common in bamboo-rich southern villages. "
                "Experienced artisans skilfully weave flexible bamboo strips into sturdy household utensils such as fruit baskets, cooling mats, and lampshades. "
                "Nowadays, many young designers blend modern aesthetics into ancient weaving techniques, bringing exquisite bamboo artworks into urban bookshops and international cultural exhibitions. "
                "As a fast-growing renewable material, bamboo is not only environmentally friendly, but also embodies the ancient Chinese wisdom of living in harmony with nature."
            ),
            "vocabularyScaffold": [
                {"phrase": "bamboo weaving / bamboo strips", "zh": "竹编 / 竹篾"},
                {"phrase": "time-honoured traditional folk craft", "zh": "历史悠久的传统民间手工艺"},
                {"phrase": "blend modern aesthetics into...", "zh": "将现代审美融入……"},
                {"phrase": "live in harmony with nature", "zh": "顺应自然 / 与自然和谐共生"},
            ],
            "segments": [
                {
                    "segmentId": "cet4_trans_01_s1",
                    "zh": "竹编是中国历史悠久的传统民间手工艺，在竹林丰茂的南方乡村尤为常见。",
                    "referenceEn": "Bamboo weaving is a time-honoured traditional folk craft in China, especially common in bamboo-rich southern villages.",
                    "keyPatterns": ["is a time-honoured traditional folk craft", "especially common in"],
                    "upgradeTipZh": "后半句“尤为常见”无需另起主谓句造成逗号拼接，直接用形容词短语 especially common in... 作补充说明更地道。",
                    "errorTag": "cet:translation_comma_splice",
                },
                {
                    "segmentId": "cet4_trans_01_s2",
                    "zh": "经验丰富的工匠将柔韧的竹篾巧妙编织成果篮、凉席和灯罩等结实耐用的家用器物。",
                    "referenceEn": "Experienced artisans skilfully weave flexible bamboo strips into sturdy household utensils such as fruit baskets, cooling mats, and lampshades.",
                    "keyPatterns": ["weave ... into ...", "such as"],
                    "upgradeTipZh": "注意中文“果篮……等家用器物”译成英文时，先放中心词 sturdy household utensils，再用 such as 引出具体列举项（前置中心词原则）。",
                    "errorTag": "cet4:translation_clause_order",
                },
                {
                    "segmentId": "cet4_trans_01_s3",
                    "zh": "如今，许多年轻设计师将现代审美融入古老编织技法，使精美的竹编作品走进城市书店与国际文化展览。",
                    "referenceEn": "Nowadays, many young designers blend modern aesthetics into ancient weaving techniques, bringing exquisite bamboo artworks into urban bookshops and international cultural exhibitions.",
                    "keyPatterns": ["blend ... into ...", "bringing ... into ..."],
                    "upgradeTipZh": "中文连动句“融入……，使……走进……”切忌直译成两个并列谓语动词，后半句用现在分词结果状语 bringing... 即可避免双谓语红线。",
                    "errorTag": "cet4:translation_double_verb",
                },
                {
                    "segmentId": "cet4_trans_01_s4",
                    "zh": "作为一种生长迅速的可再生材料，竹子不仅绿色环保，也承载着中国人顺应自然的古老智慧。",
                    "referenceEn": "As a fast-growing renewable material, bamboo is not only environmentally friendly, but also embodies the ancient Chinese wisdom of living in harmony with nature.",
                    "keyPatterns": ["As a fast-growing renewable material", "not only ... but also embodies"],
                    "upgradeTipZh": "单数主语 bamboo 连接 not only is... but also embodies... 时，务必注意第三人称单数谓语 embodies 的主谓一致。",
                    "errorTag": "cet4:translation_sva",
                },
            ],
        },
        {
            "translationId": "cet4_trans_02",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "city_housing",
            "title": "城市社区长者食堂与邻里互助温情",
            "themeCategory": "social_development",
            "recommendedMinutes": 30,
            "sourceParagraphZh": (
                "近年来，中国许多城市街道纷纷在居民小区旁开设社区食堂，重点解决高龄独居老人做饭不便的现实难题。"
                "这些食堂每天供应少油少盐、营养均衡的热乎饭菜，价格也十分亲民实惠。"
                "除了方便老年居民按时就餐，不少社区食堂在非高峰时段还向周边忙碌的年轻上班族开放。"
                "这一务实惠民举措既减轻了双职工家庭的日常负担，也让城市邻里关系变得更加温暖融洽。"
            ),
            "referenceParagraphEn": (
                "In recent years, many urban neighbourhoods across China have opened community canteens next to residential compounds, focusing on solving the practical cooking difficulties faced by elderly residents living alone. "
                "These canteens serve freshly cooked, nutritionally balanced meals low in oil and salt every day at very affordable prices. "
                "Besides offering convenient, timely dining for senior citizens, quite a few community canteens also welcome busy young office workers nearby during off-peak hours. "
                "This practical public-benefit initiative not only eases the daily burden on dual-income families, but also makes urban neighbourhood relations warmer and more harmonious."
            ),
            "vocabularyScaffold": [
                {"phrase": "community canteens", "zh": "社区食堂"},
                {"phrase": "nutritionally balanced meals", "zh": "营养均衡的饭菜"},
                {"phrase": "during off-peak hours", "zh": "在非高峰时段"},
                {"phrase": "dual-income families", "zh": "双职工家庭"},
            ],
            "segments": [
                {
                    "segmentId": "cet4_trans_02_s1",
                    "zh": "近年来，中国许多城市街道纷纷在居民小区旁开设社区食堂，重点解决高龄独居老人做饭不便的现实难题。",
                    "referenceEn": "In recent years, many urban neighbourhoods across China have opened community canteens next to residential compounds, focusing on solving the practical cooking difficulties faced by elderly residents living alone.",
                    "keyPatterns": ["In recent years, ... have opened", "focusing on solving"],
                    "upgradeTipZh": "见到时间状语“近年来（In recent years）”，主句谓语优先采用现在完成时 have opened；后半句用分词状语 focusing on... 衔接。",
                    "errorTag": "cet:translation_tense_voice",
                },
                {
                    "segmentId": "cet4_trans_02_s2",
                    "zh": "这些食堂每天供应少油少盐、营养均衡的热乎饭菜，价格也十分亲民实惠。",
                    "referenceEn": "These canteens serve freshly cooked, nutritionally balanced meals low in oil and salt every day at very affordable prices.",
                    "keyPatterns": ["nutritionally balanced meals low in oil and salt", "at very affordable prices"],
                    "upgradeTipZh": "“价格十分亲民实惠”用介词短语 at very affordable prices 直接并入句尾，比生硬另写 price is cheap 简洁自然得多。",
                    "errorTag": "cet4:translation_clause_order",
                },
                {
                    "segmentId": "cet4_trans_02_s3",
                    "zh": "除了方便老年居民按时就餐，不少社区食堂在非高峰时段还向周边忙碌的年轻上班族开放。",
                    "referenceEn": "Besides offering convenient, timely dining for senior citizens, quite a few community canteens also welcome busy young office workers nearby during off-peak hours.",
                    "keyPatterns": ["Besides offering", "during off-peak hours"],
                    "upgradeTipZh": "“除了……还……”属于递进包含关系，应选用 Besides / In addition to + doing，切勿误用表示排除的 Except for。",
                    "errorTag": "cet4:translation_clause_order",
                },
                {
                    "segmentId": "cet4_trans_02_s4",
                    "zh": "这一务实惠民举措既减轻了双职工家庭的日常负担，也让城市邻里关系变得更加温暖融洽。",
                    "referenceEn": "This practical public-benefit initiative not only eases the daily burden on dual-income families, but also makes urban neighbourhood relations warmer and more harmonious.",
                    "keyPatterns": ["not only eases ... but also makes", "warmer and more harmonious"],
                    "upgradeTipZh": "单数主语 This practical public-benefit initiative 搭配并列第三人称单数动词 eases 与 makes，且 make + 宾语 + 形容词比较级作宾补。",
                    "errorTag": "cet4:translation_sva",
                },
            ],
        },
    ],
    "speaking": [
        {
            "speakingId": "cet4_sp_01",
            "taskKind": "campus_topic_talk",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "education",
            "title": "Choosing a Practical Campus Skill Workshop",
            "scenarioZh": "四级口语个人陈述：学校本学期开设“急救常识”“公共演讲”与“数据分析基础”三门周末工作坊，请用 90 秒说明你的首选及理由。",
            "promptEn": "Your university is offering three free weekend workshops this semester: Basic First Aid, Public Speaking, and Introductory Data Analysis. Explain which workshop you would sign up for and how it will benefit your future.",
            "prepSeconds": 45,
            "speakSeconds": 90,
            "structureBullets": [
                "开门见山表明自己选择的工作坊名称。",
                "结合自身专业或个人短板给出两个具体原因（带简短实例）。",
                "总结该技能对未来学习或求职的长远帮助。",
            ],
            "usefulChunks": [
                {"phrase": "step out of my comfort zone", "zh": "走出舒适区"},
                {"phrase": "deliver clear presentations", "zh": "进行清晰流畅的汇报"},
                {"phrase": "equip me with practical confidence", "zh": "赋予我切实的自信"},
                {"phrase": "in group seminar discussions", "zh": "在小组研讨发言中"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "Do you prefer hands-on workshops or traditional lecture courses?",
                    "angleHintZh": "可从即时练习反馈（immediate feedback）与同伴互动角度作答。",
                },
                {
                    "questionEn": "How can universities encourage shy students to speak up in class?",
                    "angleHintZh": "可提议先进行三至四人小组预热讨论，降低当众开口焦虑。",
                },
            ],
            "sampleResponseEn": (
                "If I could choose one weekend workshop this semester, I would definitely sign up for Public Speaking. "
                "Although I prepare thorough slides for my major courses, my voice still trembles whenever forty classmates "
                "look at me in a seminar room. Joining a supportive workshop would help me step out of my comfort zone "
                "and practise organizing main points, pacing my breathing, and maintaining natural eye contact. "
                "Moreover, clear spoken communication is valued in every profession, whether I explain a technical report "
                "during an internship interview or lead a team meeting after graduation. Therefore, building confidence "
                "on stage now will benefit both my academic studies and my future career."
            ),
            "errorTag": "general:speaking_fluency_chunks",
        },
        {
            "speakingId": "cet4_sp_02",
            "taskKind": "scenario_response",
            "rubricId": "cet4_15pt_v1",
            "topicTag": "transport_travel",
            "title": "Planning a Low-Budget Weekend Cultural Trip",
            "scenarioZh": "四级口语情景交流：室友提议周末结伴去邻近古镇做两天一夜低预算文化短途游，请规划交通、住宿与文化体验重点。",
            "promptEn": "Your roommate invites you to plan an affordable two-day weekend trip to a nearby historic town. Outline how you would plan transport, budget accommodation, and meaningful cultural activities.",
            "prepSeconds": 45,
            "speakSeconds": 90,
            "structureBullets": [
                "交通安排：优先选早班城际高铁或拼乘校园巴士以节省时间与路费。",
                "住宿与餐饮：预订评价良好的青年旅舍并品尝街巷本地小吃。",
                "文化亮点：避开商业化纪念品街，预约当地非遗工坊或博物馆免费讲解。",
            ],
            "usefulChunks": [
                {"phrase": "keep our travel expenses reasonable", "zh": "把旅行开销控制在合理范围"},
                {"phrase": "intercity high-speed rail", "zh": "城际高铁"},
                {"phrase": "avoid overcrowded souvenir shops", "zh": "避开拥挤的纪念品商店"},
                {"phrase": "experience authentic local customs", "zh": "体验原汁原味的当地风俗"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "Why do some young travellers prefer quiet historic towns over famous theme parks?",
                    "angleHintZh": "可对比慢节奏文化沉浸与排队娱乐的差异。",
                },
                {
                    "questionEn": "What preparation helps prevent disagreements when travelling with friends?",
                    "angleHintZh": "可提出出发前明确预算上限与每日核心行程节奏。",
                },
            ],
            "sampleResponseEn": (
                "To make our two-day trip both memorable and affordable, I suggest taking the early intercity high-speed "
                "rail on Saturday morning, which takes less than an hour and keeps our travel expenses reasonable. "
                "For Saturday night, we can book a clean twin room at a youth hostel near the old canal rather than "
                "an expensive resort hotel. Instead of spending hours in overcrowded souvenir shops, we should reserve "
                "free tickets for the local folk museum and join an afternoon pottery or tea-making workshop run by "
                "town artisans. Travelling light and focusing on authentic local customs will give us a refreshing "
                "break from midterm exam stress."
            ),
            "errorTag": "general:speaking_tense_consistency",
        },
    ],
}
