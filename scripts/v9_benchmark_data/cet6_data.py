# -*- coding: utf-8 -*-
"""
100% original, self-authored CET-6 benchmark dataset (`track_cet6.json`).
License: CC-BY-SA-4.0 (`origin: "self_generated"`). Zero past-paper content copied.
"""

from __future__ import annotations

from typing import Any, Dict

CET6_TRACK_RAW: Dict[str, Any] = {
    "packId": "v9_track_cet6",
    "trackId": "cet6",
    "titleZh": "大学英语六级（CET-6）原创实战题包",
    "rubricId": "cet6_15pt_v1",
    "spriteLessonId": "cet_cet6_listening",
    "listening": [
        {
            "passageId": "cet6_lis_conv_01",
            "sectionKind": "long_conversation",
            "topicTag": "technology",
            "title": "Replicating Open-Source Climate Simulation Models",
            "subtitle": "长对话 · 跨校科研数据集复现分歧、传感器校准与开源协议",
            "recommendedMinutes": 5,
            "speakers": [
                {"id": "A", "role": "Dr Daniel Brooks (Atmospheric Researcher, UK)", "accent": "UK", "voice": "bm_daniel"},
                {"id": "B", "role": "Dr Maya Lin (Computational Modeller, US)", "accent": "US", "voice": "af_kore"},
            ],
            "turns": [
                {
                    "speaker": "A",
                    "voice": "bm_daniel",
                    "text": "Maya, thanks for joining the call so early. Have you reviewed our replication output for the coastal rainfall model?",
                },
                {
                    "speaker": "B",
                    "voice": "af_kore",
                    "text": "I did, Daniel, and the winter curves match closely, yet your summer peak runs fifteen percent lower than our published benchmark.",
                },
                {
                    "speaker": "A",
                    "voice": "bm_daniel",
                    "text": "At first we suspected a coding bug in the humidity equation, but rechecking the scripts changed nothing.",
                },
                {
                    "speaker": "B",
                    "voice": "af_kore",
                    "text": "Did your team filter out readings from the older harbour buoys before training? Those sensors drifted noticeably during July storms.",
                },
                {
                    "speaker": "A",
                    "voice": "bm_daniel",
                    "text": "Ah, that explains the gap. We imported the raw archive directly without applying your July calibration table.",
                },
                {
                    "speaker": "B",
                    "voice": "af_kore",
                    "text": "I will upload our preprocessing script to the public repository tonight so future labs will not hit the same trap.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet6_lis_conv_01_q1",
                    "qType": "mcq",
                    "prompt": "What discrepancy did Maya notice in Daniel's replication results?",
                    "options": [
                        "The summer rainfall peak ran below the published benchmark.",
                        "The winter temperature curve rose twice as fast as expected.",
                        "The coastal wind measurements were missing three autumn months.",
                        "The ocean current simulation crashed after forty-eight hours.",
                    ],
                    "answer": "The summer rainfall peak ran below the published benchmark.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "your summer peak runs fifteen percent lower than our published benchmark",
                    "distractorNoteZh": "winter curves match closely 是让步肯定，yet 转折后才是真正差异（夏季峰值偏低 15%）。",
                    "explanationZh": "Maya 指出冬季曲线高度吻合，但 Daniel 团队复现的夏季降水峰值比已发表基准低 15%。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_conv_01_q2",
                    "qType": "mcq",
                    "prompt": "What did Daniel's team initially assume had caused the difference?",
                    "options": [
                        "A programming error inside the humidity calculation script.",
                        "A hardware failure in their university supercomputer cluster.",
                        "A typographical mistake in Maya's published journal tables.",
                        "A sudden power outage at the coastal weather observatory.",
                    ],
                    "answer": "A programming error inside the humidity calculation script.",
                    "evidenceTurnIdx": 2,
                    "evidenceQuote": "At first we suspected a coding bug in the humidity equation",
                    "distractorNoteZh": "区分初步猜测（At first we suspected a coding bug）与真实根因（未过滤老旧浮标漂移数据）。",
                    "explanationZh": "Daniel 表示起初怀疑是湿度方程代码存在漏洞，但复查脚本后排除了该假设。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_conv_01_q3",
                    "qType": "mcq",
                    "prompt": "What turned out to be the actual cause of the discrepancy?",
                    "options": [
                        "Raw sensor readings from older harbour buoys were left in the dataset.",
                        "Satellite images from neighbouring provinces were accidentally deleted.",
                        "Two postgraduate assistants entered Fahrenheit values as Celsius.",
                        "The model ran with half of the required atmospheric pressure layers.",
                    ],
                    "answer": "Raw sensor readings from older harbour buoys were left in the dataset.",
                    "evidenceTurnIdx": 4,
                    "evidenceQuote": "We imported the raw archive directly without applying your July calibration table.",
                    "distractorNoteZh": "结合第 3、4 轮对话可知，直接导入原始归档而未剔除/校准七月发生漂移的老旧港口浮标读数是真正原因。",
                    "explanationZh": "老旧港口浮标传感器在七月风暴中出现漂移，而 Daniel 团队直接使用了未应用校准表的原始数据。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_conv_01_q4",
                    "qType": "mcq",
                    "prompt": "What does Maya promise to do tonight to assist other research groups?",
                    "options": [
                        "Share her data-cleaning script on the open repository.",
                        "Draft a formal erratum letter to the journal editorial board.",
                        "Replace the damaged harbour sensors with new laser gauges.",
                        "Host a live weekend webinar on atmospheric equations.",
                    ],
                    "answer": "Share her data-cleaning script on the open repository.",
                    "evidenceTurnIdx": 5,
                    "evidenceQuote": "I will upload our preprocessing script to the public repository tonight",
                    "distractorNoteZh": "preprocessing script 同义对应 data-cleaning script；public repository 对应 open repository。",
                    "explanationZh": "Maya 承诺今晚将预处理脚本上传至公开代码库，避免后续实验室踩入同一陷阱。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
            ],
        },
        {
            "passageId": "cet6_lis_pass_01",
            "sectionKind": "passage_listening",
            "topicTag": "environment",
            "title": "Cool Roof Coatings and Urban Heat Island Mitigation",
            "subtitle": "篇章听力 · 高反射率建筑涂层如何缓解特大城市热岛效应",
            "recommendedMinutes": 5,
            "speakers": [
                {"id": "NARRATOR", "role": "Presenter (UK)", "accent": "UK", "voice": "bf_emma"},
            ],
            "turns": [
                {
                    "speaker": "NARRATOR",
                    "voice": "bf_emma",
                    "text": "Dense metropolitan centres routinely record summer night temperatures four to six degrees higher than surrounding farmland, a phenomenon known as the urban heat island effect.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bf_emma",
                    "text": "Dark asphalt roads and conventional tar roofs absorb intense solar radiation all afternoon and release that trapped warmth slowly after sunset.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bf_emma",
                    "text": "While planting street trees remains vital, civil engineers are testing ultra-white mineral roof coatings that reflect over ninety percent of incoming sunlight.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bf_emma",
                    "text": "Field trials across warehouse districts revealed that coated roofs stayed cooler than ambient air even at midday, cutting indoor air-conditioning electricity use by nearly a quarter.",
                },
                {
                    "speaker": "NARRATOR",
                    "voice": "bf_emma",
                    "text": "Researchers caution, however, that reflective coatings accumulate airborne dust in industrial zones and require periodic rain-wash formulas to preserve their cooling efficiency.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet6_lis_pass_01_q1",
                    "qType": "mcq",
                    "prompt": "Why do city centres stay warmer than nearby rural areas after sunset?",
                    "options": [
                        "Dark pavements and roofs release stored daytime solar heat slowly.",
                        "Suburban farmland reflects artificial streetlights back toward clouds.",
                        "Underground water pipes heat up concrete foundations during summer.",
                        "Tall glass towers block evening breezes from reaching upper floors.",
                    ],
                    "answer": "Dark pavements and roofs release stored daytime solar heat slowly.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "Dark asphalt roads and conventional tar roofs absorb intense solar radiation all afternoon and release that trapped warmth slowly after sunset.",
                    "distractorNoteZh": "紧扣吸热蓄热机制：深色沥青路面和传统焦油屋顶午后吸收太阳辐射，日落后缓慢释放热量。",
                    "explanationZh": "深色道路与传统屋顶白天吸收大量太阳辐射，入夜后缓慢释放蓄积热量，导致城市夜间温度偏高。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_pass_01_q2",
                    "qType": "mcq",
                    "prompt": "What benefit was observed during warehouse district trials of mineral roof coatings?",
                    "options": [
                        "Indoor cooling power use fell by nearly twenty-five percent.",
                        "Warehouse roof repair intervals doubled from ten to twenty years.",
                        "Outdoor humidity around industrial parks dropped by half at noon.",
                        "Solar panels mounted nearby generated triple their normal voltage.",
                    ],
                    "answer": "Indoor cooling power use fell by nearly twenty-five percent.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "cutting indoor air-conditioning electricity use by nearly a quarter",
                    "distractorNoteZh": "nearly a quarter 同义替换为 almost twenty-five percent。",
                    "explanationZh": "实地测试表明，涂覆高反射矿物涂层的仓库屋顶将室内空调耗电量降低了近四分之一。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_pass_01_q3",
                    "qType": "mcq",
                    "prompt": "What limitation of reflective coatings do researchers point out at the end of the talk?",
                    "options": [
                        "Surface dust buildup in industrial areas can weaken their reflectivity.",
                        "Heavy winter snowfall peels the mineral layer off metal roofs.",
                        "Bright roof glare interferes with low-altitude commercial aircraft.",
                        "Raw mineral ingredients are too scarce for large public schools.",
                    ],
                    "answer": "Surface dust buildup in industrial areas can weaken their reflectivity.",
                    "evidenceTurnIdx": 4,
                    "evidenceQuote": "reflective coatings accumulate airborne dust in industrial zones and require periodic rain-wash formulas to preserve their cooling efficiency",
                    "distractorNoteZh": "篇末 however 路标词引出局限性：工业区空气浮尘堆积会影响降温效率，需配自清洁雨水冲刷配方。",
                    "explanationZh": "研究者提醒高反射涂层在工业区易积聚浮尘，需借助雨水自洁配方维持反射降温效率。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
            ],
        },
        {
            "passageId": "cet6_lis_lect_01",
            "sectionKind": "academic_lecture",
            "topicTag": "education",
            "title": "Cognitive Offloading and Transactive Memory in the Digital Age",
            "subtitle": "学术讲座听力 · 外部数字工具如何改变人类的记忆检索策略与元认知判断",
            "recommendedMinutes": 6,
            "speakers": [
                {"id": "PROF", "role": "Professor Arthur Pendelton (Cognitive Psychology, UK)", "accent": "UK", "voice": "bm_george"},
            ],
            "turns": [
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "Good morning. In today's lecture on human memory, I want to examine a habit we all practise dozens of times a day: cognitive offloading.",
                },
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "Whenever we set a calendar alert or photograph a museum map instead of memorizing the route, we delegate mental storage to an external device.",
                },
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "Now, popular headlines often claim that smartphones are destroying human memory altogether, yet laboratory evidence paints a much more nuanced picture.",
                },
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "When participants know a list of facts will remain safely saved in a folder, they remember fewer details from that first list, but their recall for a second, unsaved list actually improves.",
                },
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "In other words, strategic offloading frees up limited working-memory bandwidth for fresh problem solving.",
                },
                {
                    "speaker": "PROF",
                    "voice": "bm_george",
                    "text": "The genuine risk lies elsewhere: instant search engines frequently create an illusion of personal competence, tricking learners into mistaking what they can look up online for knowledge they truly command internally.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet6_lis_lect_01_q1",
                    "qType": "mcq",
                    "prompt": "How does the professor define 'cognitive offloading' at the start of the lecture?",
                    "options": [
                        "Delegating mental storage tasks to external tools or reminders.",
                        "Forgetting unpleasant childhood memories during stressful exams.",
                        "Sharing complex laboratory duties equally among research partners.",
                        "Summarizing a lengthy academic textbook into brief margin notes.",
                    ],
                    "answer": "Delegating mental storage tasks to external tools or reminders.",
                    "evidenceTurnIdx": 1,
                    "evidenceQuote": "we delegate mental storage to an external device",
                    "distractorNoteZh": "delegate mental storage to an external device 同义对应 Transferring mental storage tasks onto external tools。",
                    "explanationZh": "教授通过设日历提醒、拍导览图两个日常例子，将认知卸载定义为把脑力存储任务委托给外部设备。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_lect_01_q2",
                    "qType": "mcq",
                    "prompt": "What is the professor's view on sensational media claims about smartphones and memory?",
                    "options": [
                        "Lab findings are far subtler than alarmist headlines claim.",
                        "Recent brain scans fully confirm that mobile screens shrink memory.",
                        "Only elderly users experience memory shifts when using digital tools.",
                        "Printed notebooks harm recall even more severely than smartphones do.",
                    ],
                    "answer": "Lab findings are far subtler than alarmist headlines claim.",
                    "evidenceTurnIdx": 2,
                    "evidenceQuote": "yet laboratory evidence paints a much more nuanced picture",
                    "distractorNoteZh": "讲座经典路标 Now, popular headlines often claim..., yet... 引出教授对大众夸张标题的修正（nuanced 对应 subtler）。",
                    "explanationZh": "教授指出媒体常宣称智能手机正在摧毁人类记忆，但实验室证据呈现的图景要微妙细致得多。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_lect_01_q3",
                    "qType": "mcq",
                    "prompt": "What happened in the experiment when subjects trusted that a first list of facts was saved?",
                    "options": [
                        "They remembered a subsequent unsaved list more accurately.",
                        "They memorized both the first and second lists without errors.",
                        "They refused to read the second list until given paper pens.",
                        "They forgot how to locate the folder where the file was stored.",
                    ],
                    "answer": "They remembered a subsequent unsaved list more accurately.",
                    "evidenceTurnIdx": 3,
                    "evidenceQuote": "their recall for a second, unsaved list actually improves",
                    "distractorNoteZh": "注意转折后实验关键发现：第一份已保存清单记的细节变少，但对第二份未保存清单的回忆表现反而提升。",
                    "explanationZh": "受试者确信第一份资料已妥善保存后，释放了有限的工作记忆带宽，从而对第二份未保存资料的记忆率显著提高。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
                {
                    "questionId": "cet6_lis_lect_01_q4",
                    "qType": "mcq",
                    "prompt": "According to the professor, what is the real danger of relying on instant search engines?",
                    "options": [
                        "Mistaking searchable online facts for true personal mastery.",
                        "Losing access to academic databases during wireless network outages.",
                        "Memorizing outdated statistics from unverified personal blogs.",
                        "Spending excessive study hours organizing digital bookmark folders.",
                    ],
                    "answer": "Mistaking searchable online facts for true personal mastery.",
                    "evidenceTurnIdx": 5,
                    "evidenceQuote": "tricking learners into mistaking what they can look up online for knowledge they truly command internally",
                    "distractorNoteZh": "The genuine risk lies elsewhere 路标词精准锁定讲座核心结论：能力错觉（mistaking what they can look up online for knowledge they truly command）。",
                    "explanationZh": "教授总结真正的风险在于即时搜索制造“个人能力错觉”，使学习者把“能上网查到的信息”误当成自己真正内化掌握的知识。",
                    "errorTag": "cet6:lecture_listening_signpost",
                },
            ],
        },
    ],
    "bankedCloze": [
        {
            "passageId": "cet6_bc_01",
            "topicTag": "technology",
            "title": "Algorithmic Recommendation Loops and Intellectual Curiosity",
            "subtitle": "15 选 10 学术选词填空 · 推荐算法同质化闭环与认知多样性保护",
            "recommendedMinutes": 8,
            "passageText": (
                "Modern streaming platforms and news aggregators rely on collaborative filtering to predict what "
                "users will click next. At first glance, personalized feeds feel remarkably [1], sparing busy "
                "readers from wading through irrelevant announcements. Over months of interaction, however, "
                "engagement-driven ranking models tend to [2] exposure to unfamiliar viewpoints.\n\n"
                "Because algorithms optimize for immediate watch time, they disproportionately reward content that "
                "[3] preexisting preferences rather than material that demands patient reflection. Gradually, "
                "curious generalists can find their daily reading diet reduced to a predictable [4] of repetitive "
                "themes. Sociologists warn that such invisible filtering does not merely shape entertainment choices; "
                "it also [5] public dialogue by making alternative interpretations appear fringe or implausible.\n\n"
                "Designing healthier information ecosystems therefore requires introducing [6] serendipity into "
                "digital interfaces. Several public-interest platforms now allow readers to audit why an article was "
                "recommended and dial down popularity signals when exploring [7] policy debates. Educators likewise "
                "encourage university students to [8] outside automated feeds by consulting primary journals and "
                "cross-disciplinary indexes. Cultivating intellectual [9] in an era of effortless personalization "
                "ultimately depends on our willingness to encounter ideas that [10] our initial assumptions."
            ),
            "wordBank": [
                {"letter": "A", "word": "abruptly", "pos": "adv.", "morphHintZh": "副词（-ly）：表“突然地”（干扰项）", "zh": "突然地；唐突地"},
                {"letter": "B", "word": "autonomy", "pos": "n.", "morphHintZh": "不可数抽象名词（-nomy）：位于形容词 intellectual 后作宾语", "zh": "自主性；独立思考权"},
                {"letter": "C", "word": "challenge", "pos": "v.", "morphHintZh": "及物动词原形：定语从句引导词 that 指代复数名词 ideas，从句谓语用原形", "zh": "挑战；质询"},
                {"letter": "D", "word": "controversial", "pos": "adj.", "morphHintZh": "形容词（-ial）：修饰名词词组 policy debates", "zh": "有争议的；众说纷纭的"},
                {"letter": "E", "word": "deliberate", "pos": "adj.", "morphHintZh": "形容词（-ate）：修饰不可数名词 serendipity，表“有意识设计的”", "zh": "刻意的；审慎设计的"},
                {"letter": "F", "word": "efficient", "pos": "adj.", "morphHintZh": "形容词（-ent）：位于系动词 feel 与副词 remarkably 之后作表语", "zh": "高效的；省力的"},
                {"letter": "G", "word": "fragments", "pos": "v.", "morphHintZh": "第三人称单数及物动词（或复数名词）：主语 it 后作并列谓语动词", "zh": "割裂；使碎片化"},
                {"letter": "H", "word": "narrow", "pos": "v.", "morphHintZh": "及物动词原形（亦可作形容词）：接在 tend to 后作不定式动词", "zh": "收窄；缩小"},
                {"letter": "I", "word": "obsolete", "pos": "adj.", "morphHintZh": "形容词：表“过时的；淘汰的”（干扰项）", "zh": "过时的；废弃的"},
                {"letter": "J", "word": "reinforces", "pos": "v.", "morphHintZh": "第三人称单数及物动词：定语从句先行词 content 为不可数单数", "zh": "强化；巩固"},
                {"letter": "K", "word": "scarcity", "pos": "n.", "morphHintZh": "抽象名词（-ity）：表“稀缺”（干扰项）", "zh": "稀缺；匮乏"},
                {"letter": "L", "word": "spectrum", "pos": "n.", "morphHintZh": "单数可数名词：常见结构 a ___ of...", "zh": "范围；谱系"},
                {"letter": "M", "word": "submissively", "pos": "adv.", "morphHintZh": "副词（-ly）：表“顺从地”（干扰项）", "zh": "顺从地"},
                {"letter": "N", "word": "venture", "pos": "v.", "morphHintZh": "不及物动词原形：encourage sb. to ___ outside... 固定搭配", "zh": "大胆探索；涉足"},
                {"letter": "O", "word": "withdrawn", "pos": "v.-ed", "morphHintZh": "过去分词：表“撤回的；孤僻的”（干扰项）", "zh": "撤回；退缩的"},
            ],
            "blanks": [
                {
                    "blankNumber": 1,
                    "answerLetter": "F",
                    "answerWord": "efficient",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "感官系动词 feel + 副词 remarkably 后需填正向形容词，呼应后半句免去翻找无关信息的麻烦",
                    "explanationZh": "feel remarkably efficient 意为“个性化信息流初看显得极为高效省力”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 2,
                    "answerLetter": "H",
                    "answerWord": "narrow",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "tend to 后需接及物动词原形（注意部分常见空间形容词亦可活用为及物动词），宾语为 exposure",
                    "explanationZh": "tend to narrow exposure to unfamiliar viewpoints 意为“倾向于收窄用户对陌生观点的接触面”（六级熟词活用：narrow 作及物动词）。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 3,
                    "answerLetter": "J",
                    "answerWord": "reinforces",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "定语从句先行词为不可数名词 content，需填第三人称单数及物动词",
                    "explanationZh": "content that reinforces preexisting preferences 意为“迎合强化固有偏好的内容”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 4,
                    "answerLetter": "L",
                    "answerWord": "spectrum",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "a predictable ___ of repetitive themes 需填单数可数名词",
                    "explanationZh": "a predictable spectrum of repetitive themes 意为“一成不变、可预测的重复主题范围”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 5,
                    "answerLetter": "G",
                    "answerWord": "fragments",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "not merely shape...; it also ___ public dialogue：单数主语 it 后需填第三人称单数及物动词",
                    "explanationZh": "it also fragments public dialogue 意为“它还会割裂公共对话”（熟词多词性：fragments 此处为第三人称单数动词）。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 6,
                    "answerLetter": "E",
                    "answerWord": "deliberate",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "动名词 introducing 与抽象名词 serendipity（偶遇发现）之间需填形容词",
                    "explanationZh": "introducing deliberate serendipity 构成精妙修辞，指在界面设计中“有意识地引入跨领域偶遇机制”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 7,
                    "answerLetter": "D",
                    "answerWord": "controversial",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "及物动词分词 exploring 与名词短语 policy debates 之间需填形容词",
                    "explanationZh": "exploring controversial policy debates 意为“探讨存在争议的公共政策议题”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 8,
                    "answerLetter": "N",
                    "answerWord": "venture",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "encourage sb. to ___ + 介词短语 outside automated feeds，需填不及物动词原形",
                    "explanationZh": "venture outside automated feeds 意为“走出自动推荐流去主动探索原始期刊与跨学科索引”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 9,
                    "answerLetter": "B",
                    "answerWord": "autonomy",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "动名词主语 Cultivating intellectual ___ 中形容词 intellectual 后需填抽象名词",
                    "explanationZh": "Cultivating intellectual autonomy 意为“在个性化时代涵养思想独立自主性”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 10,
                    "answerLetter": "C",
                    "answerWord": "challenge",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "定语从句先行词为复数名词 ideas，that 后需填及物动词原形，宾语为 our initial assumptions",
                    "explanationZh": "encounter ideas that challenge our initial assumptions 意为“直面那些挑战我们固有假设的思想”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
            ],
        },
        {
            "passageId": "cet6_bc_02",
            "topicTag": "environment",
            "title": "Restoring Peatlands as High-Density Carbon Sinks",
            "subtitle": "15 选 10 学术选词填空 · 泥炭地湿地生态修复、碳封存机制与流域防洪协同",
            "recommendedMinutes": 8,
            "passageText": (
                "Tropical rainforests dominate public conversations about climate mitigation, yet waterlogged "
                "peat bogs quietly store nearly twice as much carbon as all the world's forests combined. Although "
                "these wetlands cover barely three percent of terrestrial land, their oxygen-poor conditions [1] plant "
                "decay for millennia, locking organic matter into deep underground layers.\n\n"
                "For centuries, agricultural agencies viewed wetlands as unproductive marshes and cut [2] drainage "
                "ditches to convert them into pasture. Once the water table drops, however, air penetrates the "
                "dried peat and triggers rapid microbial decomposition, turning an ancient carbon sink into a [3] "
                "source of greenhouse emissions. Drained peat soils also subside physically, leaving downstream "
                "villages increasingly [4] to seasonal flooding.\n\n"
                "Reversing this degradation involves blocking historic ditches so Sphagnum mosses can [5] saturated "
                "basins. Wetland restoration rarely yields instant results, and ecologists must monitor methane "
                "fluxes [6] during the initial flooding phase. Nevertheless, long-term watershed studies confirm "
                "that revitalized bogs [7] purify drinking-water reservoirs by filtering upland sediment before it "
                "reaches treatment plants. To align conservation with rural livelihoods, regional programmes now "
                "[8] farmers for maintaining high water tables and harvesting flood-tolerant reed crops. Protecting "
                "these unglamorous landscapes proves [9] to meeting national climate pledges while safeguarding "
                "freshwater [10] across entire river basins."
            ),
            "wordBank": [
                {"letter": "A", "word": "carefully", "pos": "adv.", "morphHintZh": "方式副词（-ly）：修饰及物动词短语 monitor methane fluxes", "zh": "审慎地；细致地"},
                {"letter": "B", "word": "compensate", "pos": "v.", "morphHintZh": "及物动词原形：复数主语 programmes 后作谓语，搭配 ___ sb. for doing", "zh": "补偿；给予生态补贴"},
                {"letter": "C", "word": "excessive", "pos": "adj.", "morphHintZh": "形容词（-ive）：表“过度的”（干扰项）", "zh": "过度的"},
                {"letter": "D", "word": "extensive", "pos": "adj.", "morphHintZh": "形容词（-ive）：修饰名词短语 drainage ditches，表规模广阔", "zh": "大规模的；广泛的"},
                {"letter": "E", "word": "indispensable", "pos": "adj.", "morphHintZh": "形容词（-able）：接在系动词 proves 后作表语，搭配 to doing", "zh": "不可或缺的"},
                {"letter": "F", "word": "inhibit", "pos": "v.", "morphHintZh": "及物动词原形：复数主语 conditions 后作谓语，宾语为 plant decay", "zh": "抑制；延缓"},
                {"letter": "G", "word": "negligible", "pos": "adj.", "morphHintZh": "形容词（-ible）：表“微不足道的”（与句意相反的干扰项）", "zh": "微不足道的"},
                {"letter": "H", "word": "persistent", "pos": "adj.", "morphHintZh": "形容词（-ent）：修饰单数名词 source，表持续不断的排放源", "zh": "持续的；顽固的"},
                {"letter": "I", "word": "recolonize", "pos": "v.", "morphHintZh": "及物动词原形（re- + -ize）：位于情态动词 can 后，宾语为 saturated basins", "zh": "重新定殖；重新覆盖"},
                {"letter": "J", "word": "resilience", "pos": "n.", "morphHintZh": "不可数抽象名词（-ence）：位于名词定语 freshwater 后作 safeguarding 的宾语", "zh": "韧性；恢复力"},
                {"letter": "K", "word": "simultaneously", "pos": "adv.", "morphHintZh": "副词（-ly）：修饰动词 purify，表生态固碳之外的协同净水效益", "zh": "同时；协同地"},
                {"letter": "L", "word": "speculate", "pos": "v.", "morphHintZh": "不及物动词原形：常接 on/about（干扰项）", "zh": "推测；投机"},
                {"letter": "M", "word": "superficially", "pos": "adv.", "morphHintZh": "副词（-ly）：表“肤浅地；表面上”（干扰项）", "zh": "表面地；浅层地"},
                {"letter": "N", "word": "temptation", "pos": "n.", "morphHintZh": "抽象名词（-tion）：表“诱惑”（干扰项）", "zh": "诱惑"},
                {"letter": "O", "word": "vulnerable", "pos": "adj.", "morphHintZh": "形容词（-able）：leave + 宾语 + ___ to sth. 典型宾补结构", "zh": "易受侵害的；脆弱的"},
            ],
            "blanks": [
                {
                    "blankNumber": 1,
                    "answerLetter": "F",
                    "answerWord": "inhibit",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "复数主语 oxygen-poor conditions 后需填及物动词原形，呼应厌氧环境阻止植物腐烂从而封存有机质",
                    "explanationZh": "inhibit plant decay for millennia 意为“厌氧环境在数千年间抑制植物分解腐烂”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 2,
                    "answerLetter": "D",
                    "answerWord": "extensive",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "动词 cut 与名词短语 drainage ditches 之间需填形容词，描述开挖排水沟渠的规模",
                    "explanationZh": "cut extensive drainage ditches 意为“开挖大面积排水沟渠以将其改造成牧场”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 3,
                    "answerLetter": "H",
                    "answerWord": "persistent",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "turning an ancient carbon sink into a ___ source of greenhouse emissions 需填形容词",
                    "explanationZh": "a persistent source of greenhouse emissions 意为“持续不断的温室气体排放源”（注意排除反义干扰词 negligible）。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 4,
                    "answerLetter": "O",
                    "answerWord": "vulnerable",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "leaving downstream villages increasingly ___ to seasonal flooding 需填搭配介词 to 的形容词作宾补",
                    "explanationZh": "vulnerable to seasonal flooding 意为“面对季节性洪水愈发脆弱易损”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 5,
                    "answerLetter": "I",
                    "answerWord": "recolonize",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "情态动词 can 后接及物动词原形，主语为泥炭藓 Sphagnum mosses，宾语为饱水盆地",
                    "explanationZh": "Sphagnum mosses can recolonize saturated basins 意为“使泥炭藓得以在重新蓄满水的湿地盆地中恢复定殖”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 6,
                    "answerLetter": "A",
                    "answerWord": "carefully",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "完整主谓宾 monitor methane fluxes 后需填方式副词",
                    "explanationZh": "monitor methane fluxes carefully 意为“在重新蓄水初期审慎监测甲烷通量变化”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 7,
                    "answerLetter": "K",
                    "answerWord": "simultaneously",
                    "expectedPos": "adv.",
                    "slotSyntaxHintZh": "主语 revitalized bogs 与及物动词 purify 之间需填副词，表固碳之外的同步净水价值",
                    "explanationZh": "revitalized bogs simultaneously purify drinking-water reservoirs 意为“恢复活力的泥炭沼泽还能同时净化饮用水库”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 8,
                    "answerLetter": "B",
                    "answerWord": "compensate",
                    "expectedPos": "v.",
                    "slotSyntaxHintZh": "复数主语 regional programmes + now 后接及物动词原形，与后文 farmers for maintaining... 构成固定结构",
                    "explanationZh": "compensate farmers for maintaining high water tables 意为“向维持高水位与种植耐涝芦苇的农户提供生态补偿”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 9,
                    "answerLetter": "E",
                    "answerWord": "indispensable",
                    "expectedPos": "adj.",
                    "slotSyntaxHintZh": "系动词 proves 后接形容词作表语，且与介词 to + 动名词 meeting 搭配",
                    "explanationZh": "proves indispensable to meeting national climate pledges 意为“证明对兑现国家气候承诺不可或缺”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
                {
                    "blankNumber": 10,
                    "answerLetter": "J",
                    "answerWord": "resilience",
                    "expectedPos": "n.",
                    "slotSyntaxHintZh": "动名词 safeguarding + 定语 freshwater 后需填抽象名词作宾语",
                    "explanationZh": "safeguarding freshwater resilience across entire river basins 意为“保障整个流域的淡水生态韧性”。",
                    "errorTag": "cet6:banked_cloze_pos",
                },
            ],
        },
    ],
    "paragraphMatching": [
        {
            "passageId": "cet6_pm_01",
            "topicTag": "work_economy",
            "title": "Why Modular Repairability Is Reshaping Industrial Manufacturing",
            "subtitle": "快速段落匹配（A–K）· 模块化可维修工业设计、供应链韧性与全生命周期评估",
            "recommendedMinutes": 13,
            "allowRepeatedParagraphs": True,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "For nearly three decades, consumer electronics and industrial equipment grew thinner and lighter through irreversible adhesive assembly. Ultrasonic welds and proprietary fasteners shaved millimetres off enclosures, yet they turned minor battery or bearing failures into premature scrap events.",
                },
                {
                    "id": "B",
                    "text": "Supply-chain disruptions over recent years forced manufacturing executives to reexamine sealed product architectures from a purely economic angle. Firms able to swap standardized control boards across refurbished machines kept hospital and logistics clients operating when imported microchips faced six-month backlogs.",
                },
                {
                    "id": "C",
                    "text": "Regulatory momentum has accelerated this engineering shift. Right-to-repair statutes in multiple jurisdictions now compel manufacturers to publish diagnostic schematics, supply spare subassemblies at fair prices, and avoid software locks that disable independent part replacements.",
                },
                {
                    "id": "D",
                    "text": "Critics within miniaturized consumer tech argue that modular connectors inevitably introduce extra bulk and mechanical failure points, potentially compromising waterproof ratings in extreme outdoor environments.",
                },
                {
                    "id": "E",
                    "text": "Recent advances in rubber-sealed magnetic latches and compression seals have largely answered durability concerns. Field telemetry from ruggedized industrial tablets shows that modular units match sealed rivals in dust and splash resistance while cutting bench repair turnaround from weeks to twenty minutes.",
                },
                {
                    "id": "F",
                    "text": "Early nineteenth-century watchmakers in alpine valleys relied on hand-filed brass gears that varied slightly from workshop to workshop before interchangeable gauges emerged.",
                },
                {
                    "id": "G",
                    "text": "Business models are evolving alongside hardware geometry. Instead of maximizing unit replacement volume, several commercial lighting and medical-imaging producers now lease uptime performance, retaining ownership of modular frames and upgrading only optical sensors every five years.",
                },
                {
                    "id": "H",
                    "text": "Life-cycle carbon audits reveal that roughly seventy-five percent of a portable computer's total greenhouse footprint is generated during raw-mineral refining and semiconductor fabrication before the device ever reaches a customer.",
                },
                {
                    "id": "I",
                    "text": "Vocational colleges have updated mechatronics curricula to train technicians in board-level fault isolation and circular component harvesting rather than wholesale module disposal.",
                },
                {
                    "id": "J",
                    "text": "Maritime container insurers have separately revised premium formulas for refrigerated cargo vessels traversing equatorial shipping lanes.",
                },
                {
                    "id": "K",
                    "text": "Transparent repairability scores printed directly on retail packaging are beginning to influence institutional procurement. Universities and municipal agencies increasingly award tender bonus points to vendors whose laptops and laboratory instruments can be serviced in-house without voiding warranties.",
                },
            ],
            "distractorParagraphs": ["F", "J"],
            "statements": [
                {
                    "statementId": "cet6_pm_01_s1",
                    "statementNumber": 1,
                    "statement": "Most of a laptop's lifetime carbon emissions occur during upstream mining and chip manufacturing prior to first use.",
                    "answerParagraph": "H",
                    "evidenceQuote": "roughly seventy-five percent of a portable computer's total greenhouse footprint is generated during raw-mineral refining and semiconductor fabrication before the device ever reaches a customer",
                    "paraphraseNoteZh": "upstream mining and chip manufacturing 对应 raw-mineral refining and semiconductor fabrication；prior to first use 对应 before the device ever reaches a customer。",
                    "explanationZh": "H 段生命周期碳审计显示，便携电脑约 75% 的温室气体足迹产生于交付用户前的矿产精炼与芯片制造阶段。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s2",
                    "statementNumber": 2,
                    "statement": "New legislation obliges producers to share technical repair diagrams and refrain from blocking third-party spare parts via software.",
                    "answerParagraph": "C",
                    "evidenceQuote": "compel manufacturers to publish diagnostic schematics, supply spare subassemblies at fair prices, and avoid software locks that disable independent part replacements",
                    "paraphraseNoteZh": "share technical repair diagrams 对应 publish diagnostic schematics；blocking third-party spare parts via software 对应 software locks that disable independent part replacements。",
                    "explanationZh": "C 段指出维修权法规要求厂商公开诊断图纸、平价供应备件并禁止利用软件锁封杀独立换件。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s3",
                    "statementNumber": 3,
                    "statement": "Public-sector buyers favour equipment suppliers whose products carry high repairability ratings and permit internal servicing.",
                    "answerParagraph": "K",
                    "evidenceQuote": "Universities and municipal agencies increasingly award tender bonus points to vendors whose laptops and laboratory instruments can be serviced in-house without voiding warranties.",
                    "paraphraseNoteZh": "Public-sector buyers 对应 Universities and municipal agencies；permit internal servicing 对应 can be serviced in-house。",
                    "explanationZh": "K 段说明高校与市政机构在招标采购中愈发青睐支持内部自主维修且不影响保修的供应商。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s4",
                    "statementNumber": 4,
                    "statement": "Glued, non-removable enclosures made devices slimmer but caused whole machines to be discarded over trivial component faults.",
                    "answerParagraph": "A",
                    "evidenceQuote": "Ultrasonic welds and proprietary fasteners shaved millimetres off enclosures, yet they turned minor battery or bearing failures into premature scrap events.",
                    "paraphraseNoteZh": "trivial component faults 对应 minor battery or bearing failures；whole machines to be discarded 对应 premature scrap events。",
                    "explanationZh": "A 段指出不可逆胶封与焊接虽削薄了机身厚度，却使电池或轴承小故障演变成整机提前报废。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s5",
                    "statementNumber": 5,
                    "statement": "Some equipment makers now sell guaranteed operational service rather than relying on frequent whole-unit sales.",
                    "answerParagraph": "G",
                    "evidenceQuote": "Instead of maximizing unit replacement volume, several commercial lighting and medical-imaging producers now lease uptime performance",
                    "paraphraseNoteZh": "guaranteed operational service 对应 lease uptime performance；frequent whole-unit sales 对应 maximizing unit replacement volume。",
                    "explanationZh": "G 段介绍商业照明与医疗影像厂商正转向租赁设备可用时长，保留模块化机架产权并定期升级光学传感器。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s6",
                    "statementNumber": 6,
                    "statement": "Sceptics contend that detachable joints add thickness and could weaken protection against water intrusion.",
                    "answerParagraph": "D",
                    "evidenceQuote": "modular connectors inevitably introduce extra bulk and mechanical failure points, potentially compromising waterproof ratings in extreme outdoor environments",
                    "paraphraseNoteZh": "detachable joints 对应 modular connectors；weaken protection against water intrusion 对应 compromising waterproof ratings。",
                    "explanationZh": "D 段呈现质疑者观点：模块化连接器可能增加体积并削弱极端户外环境下的防水等级。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s7",
                    "statementNumber": 7,
                    "statement": "Component shortages demonstrated the commercial value of interchangeable circuit boards across restored machinery.",
                    "answerParagraph": "B",
                    "evidenceQuote": "Firms able to swap standardized control boards across refurbished machines kept hospital and logistics clients operating when imported microchips faced six-month backlogs.",
                    "paraphraseNoteZh": "Component shortages 对应 imported microchips faced six-month backlogs；interchangeable circuit boards 对应 swap standardized control boards。",
                    "explanationZh": "B 段说明在进口芯片延期六个月期间，能跨翻新整机互换标准控制板的厂商保障了医院与物流客户正常运转。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s8",
                    "statementNumber": 8,
                    "statement": "Technical training institutions are teaching students how to pinpoint circuit defects and recover reusable parts.",
                    "answerParagraph": "I",
                    "evidenceQuote": "Vocational colleges have updated mechatronics curricula to train technicians in board-level fault isolation and circular component harvesting",
                    "paraphraseNoteZh": "pinpoint circuit defects 对应 board-level fault isolation；recover reusable parts 对应 circular component harvesting。",
                    "explanationZh": "I 段指出职业院校已更新机电一体化课程，培养技术员进行板级故障定位与循环元器件拆解回收。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s9",
                    "statementNumber": 9,
                    "statement": "Improved sealing mechanisms allow modular tablets to equal sealed devices in harsh conditions while drastically shortening repair time.",
                    "answerParagraph": "E",
                    "evidenceQuote": "modular units match sealed rivals in dust and splash resistance while cutting bench repair turnaround from weeks to twenty minutes",
                    "paraphraseNoteZh": "equal sealed devices in harsh conditions 对应 match sealed rivals in dust and splash resistance；drastically shortening repair time 对应 cutting bench repair turnaround from weeks to twenty minutes。",
                    "explanationZh": "E 段实测数据表明，新型密封卡扣使模块化三防平板在防尘防溅上媲美胶封机型，并将维修周期从数周缩短至二十分钟。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_01_s10",
                    "statementNumber": 10,
                    "statement": "Clear repair scores displayed on product boxes are shaping purchasing decisions among large organizations.",
                    "answerParagraph": "K",
                    "evidenceQuote": "Transparent repairability scores printed directly on retail packaging are beginning to influence institutional procurement.",
                    "paraphraseNoteZh": "displayed on product boxes 对应 printed directly on retail packaging；purchasing decisions among large organizations 对应 institutional procurement。",
                    "explanationZh": "K 段首句指出直接印在包装上的透明可维修性评分正开始影响机构采购决策。",
                    "errorTag": "cet:paragraph_matching",
                },
            ],
        },
        {
            "passageId": "cet6_pm_02",
            "topicTag": "education",
            "title": "Interdisciplinary Laboratories and the Future of Scientific Discovery",
            "subtitle": "快速段落匹配（A–K）· 跨学科联合实验室如何打破院系壁垒并重塑科研评价激励",
            "recommendedMinutes": 13,
            "allowRepeatedParagraphs": True,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Nineteenth-century universities organized academic inquiry into distinct departmental silos—physics, chemistry, biology, and economics—each guarded by specialized journals and separate faculty buildings. While that division accelerated deep theoretical mastery, today's thorniest challenges rarely respect disciplinary borders.",
                },
                {
                    "id": "B",
                    "text": "Modelling infectious disease resilience or designing biodegradable medical implants simultaneously demands fluid dynamics, polymer chemistry, behavioural economics, and clinical ethics. No single traditional department possesses the full methodological toolkit required.",
                },
                {
                    "id": "C",
                    "text": "In response, leading research universities have constructed open-plan interdisciplinary institutes where computational linguists, neuroscientists, and materials engineers share instrument bays and common coffee lounges rather than occupying isolated wings.",
                },
                {
                    "id": "D",
                    "text": "Shared architecture alone, however, does not automatically produce intellectual synthesis. Without deliberate translation workshops, specialists seated three metres apart often stumble over incompatible terminology—using words like 'equilibrium' or 'network' in radically different mathematical senses.",
                },
                {
                    "id": "E",
                    "text": "Campus bookstores in college towns have expanded digital print-on-demand kiosks for out-of-print humanities monographs.",
                },
                {
                    "id": "F",
                    "text": "Dual-mentorship doctoral programmes have emerged as one of the most effective bridges across fields. PhD candidates co-supervised by an ecologist and a computer scientist act as daily bilingual ambassadors, translating field-sampling constraints into algorithmic parameters.",
                },
                {
                    "id": "G",
                    "text": "Academic promotion committees nevertheless remain a stubborn bottleneck. Junior professors coauthoring multidisciplinary papers frequently worry that traditional tenure panels in their home departments will undervalue publications appearing outside narrow flagship journals.",
                },
                {
                    "id": "H",
                    "text": "Grant agencies have started reforming peer-review panels by pairing domain specialists with integrative generalists trained to evaluate cross-boundary methodology rather than penalizing proposals that straddle two committees.",
                },
                {
                    "id": "I",
                    "text": "Undergraduate curricula are mirroring these research shifts through problem-based capstone studios, where mixed teams of engineering, law, and design majors spend an entire semester prototyping municipal water-saving solutions.",
                },
                {
                    "id": "J",
                    "text": "Medieval cathedral stonemasons passed geometric templates orally through guild apprenticeships across central Europe.",
                },
                {
                    "id": "K",
                    "text": "Longitudinal citation studies indicate that although interdisciplinary papers sometimes accumulate citations more slowly during their first two years, they achieve substantially broader impact across industries over a ten-year horizon than single-discipline articles.",
                },
            ],
            "distractorParagraphs": ["E", "J"],
            "statements": [
                {
                    "statementId": "cet6_pm_02_s1",
                    "statementNumber": 1,
                    "statement": "Researchers working side by side can still misunderstand one another when identical technical terms carry different meanings across fields.",
                    "answerParagraph": "D",
                    "evidenceQuote": "specialists seated three metres apart often stumble over incompatible terminology—using words like 'equilibrium' or 'network' in radically different mathematical senses",
                    "paraphraseNoteZh": "working side by side 对应 seated three metres apart；identical technical terms carry different meanings 对应 using words ... in radically different mathematical senses。",
                    "explanationZh": "D 段指出仅靠共享建筑并不足够，相邻而坐的专家仍常因同一术语在不同学科数学含义迥异而产生沟通障碍。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s2",
                    "statementNumber": 2,
                    "statement": "Cross-disciplinary publications may start off with slower recognition but exert wider decade-long influence.",
                    "answerParagraph": "K",
                    "evidenceQuote": "although interdisciplinary papers sometimes accumulate citations more slowly during their first two years, they achieve substantially broader impact across industries over a ten-year horizon",
                    "paraphraseNoteZh": "slower recognition 对应 accumulate citations more slowly；decade-long influence 对应 impact ... over a ten-year horizon。",
                    "explanationZh": "K 段引文追踪研究表明跨学科论文头两年引用增长较慢，但十年尺度下的跨行业影响力远超单一学科论文。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s3",
                    "statementNumber": 3,
                    "statement": "Early-career faculty members fear that home-department tenure reviewers may discount research published in cross-field venues.",
                    "answerParagraph": "G",
                    "evidenceQuote": "Junior professors coauthoring multidisciplinary papers frequently worry that traditional tenure panels in their home departments will undervalue publications appearing outside narrow flagship journals.",
                    "paraphraseNoteZh": "Early-career faculty members 对应 Junior professors；discount 对应 undervalue。",
                    "explanationZh": "G 段指出青年教师担心所在院系的传统职称评审委员会低估发表在本学科窄口径旗舰刊物之外的合作成果。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s4",
                    "statementNumber": 4,
                    "statement": "Graduate students advised jointly by professors from two disciplines serve as vital day-to-day connectors between labs.",
                    "answerParagraph": "F",
                    "evidenceQuote": "PhD candidates co-supervised by an ecologist and a computer scientist act as daily bilingual ambassadors, translating field-sampling constraints into algorithmic parameters.",
                    "paraphraseNoteZh": "advised jointly 对应 co-supervised；day-to-day connectors 对应 daily bilingual ambassadors。",
                    "explanationZh": "F 段强调双导师制博士生如同日常“双语大使”，把野外采样约束转化为计算机算法参数。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s5",
                    "statementNumber": 5,
                    "statement": "Funding bodies now include reviewers skilled in integrative methods so boundary-spanning proposals are judged fairly.",
                    "answerParagraph": "H",
                    "evidenceQuote": "Grant agencies have started reforming peer-review panels by pairing domain specialists with integrative generalists trained to evaluate cross-boundary methodology",
                    "paraphraseNoteZh": "Funding bodies 对应 Grant agencies；boundary-spanning 对应 cross-boundary / straddle two committees。",
                    "explanationZh": "H 段说明科研资助机构已改革同行评议专家组，为领域专家搭配跨界综合评审人。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s6",
                    "statementNumber": 6,
                    "statement": "Historical division into separate academic departments fostered specialized depth but struggles with complex modern problems.",
                    "answerParagraph": "A",
                    "evidenceQuote": "While that division accelerated deep theoretical mastery, today's thorniest challenges rarely respect disciplinary borders.",
                    "paraphraseNoteZh": "specialized depth 对应 deep theoretical mastery；complex modern problems 对应 today's thorniest challenges。",
                    "explanationZh": "A 段指出十九世纪以来的院系分科虽加速了理论纵深，但当代最棘手的难题极少遵循学科边界。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s7",
                    "statementNumber": 7,
                    "statement": "Bachelor's students from diverse majors collaborate for a full term on real-world civic design challenges.",
                    "answerParagraph": "I",
                    "evidenceQuote": "mixed teams of engineering, law, and design majors spend an entire semester prototyping municipal water-saving solutions",
                    "paraphraseNoteZh": "Bachelor's students 对应 Undergraduate curricula；full term 对应 entire semester。",
                    "explanationZh": "I 段介绍本科课程也设立了跨专业毕业课题工作坊，由工科、法学与设计专业学生组队研发市政节水方案。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s8",
                    "statementNumber": 8,
                    "statement": "New research buildings physically bring together scholars from disparate domains around shared equipment and social spaces.",
                    "answerParagraph": "C",
                    "evidenceQuote": "computational linguists, neuroscientists, and materials engineers share instrument bays and common coffee lounges rather than occupying isolated wings",
                    "paraphraseNoteZh": "scholars from disparate domains 对应 computational linguists, neuroscientists, and materials engineers。",
                    "explanationZh": "C 段描述顶尖高校兴建开放式跨学科研究院，让不同领域学者共享仪器间与公共休息区。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s9",
                    "statementNumber": 9,
                    "statement": "Solving challenges such as degradable medical devices requires expertise drawn from multiple scientific and social fields at once.",
                    "answerParagraph": "B",
                    "evidenceQuote": "Modelling infectious disease resilience or designing biodegradable medical implants simultaneously demands fluid dynamics, polymer chemistry, behavioural economics, and clinical ethics.",
                    "paraphraseNoteZh": "degradable medical devices 对应 biodegradable medical implants；at once 对应 simultaneously。",
                    "explanationZh": "B 段举例说明研发可降解医疗植入物同时需要流体力学、高分子化学、行为经济学与临床伦理学。",
                    "errorTag": "cet6:paragraph_matching",
                },
                {
                    "statementId": "cet6_pm_02_s10",
                    "statementNumber": 10,
                    "statement": "Putting researchers under the same roof does not guarantee genuine collaboration without structured communication efforts.",
                    "answerParagraph": "D",
                    "evidenceQuote": "Shared architecture alone, however, does not automatically produce intellectual synthesis.",
                    "paraphraseNoteZh": "Putting researchers under the same roof 对应 Shared architecture alone；genuine collaboration 对应 intellectual synthesis。",
                    "explanationZh": "D 段首句点明仅靠物理空间共享并不会自动产生思想融合，还需专门的术语互译研讨。",
                    "errorTag": "cet:paragraph_matching",
                },
            ],
        },
    ],
    "carefulReading": [
        {
            "passageId": "cet6_cr_01",
            "tier": "full_800",
            "topicTag": "work_economy",
            "title": "The Hidden Costs of Algorithmic Management in Knowledge Work",
            "subtitle": "深度学术阅读（5 道四选一）· 知识型组织量化绩效追踪的悖论、隐性协作损耗与古德哈特定律",
            "recommendedMinutes": 11,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Quantitative performance dashboards were originally designed for warehouse logistics and call centres, where task boundaries are standardized and output per hour can be counted directly. Over the past five years, however, automated productivity scoring has migrated into software engineering, academic publishing, and legal research—domains where value depends far less on visible keystrokes than on conceptual synthesis and preventative judgement.",
                },
                {
                    "id": "B",
                    "text": "Economists invoke the metric-target paradox to explain what happens next: once a proxy metric becomes a formal target for bonuses or promotion, rational professionals reshape their workflow to satisfy the indicator, often at the expense of the underlying mission. When a software division ranks developers by weekly tickets closed, engineers split coherent architectural upgrades into dozens of trivial patches while postponing structural security reviews that take days of quiet reading without producing immediate ticket counts.",
                },
                {
                    "id": "C",
                    "text": "Equally damaging is the erosion of unmeasured organizational citizenship. Healthy research and engineering teams rely on informal mentoring—a senior analyst spending forty minutes helping a newcomer untangle a statistical bias, or a designer sharing reusable templates across departments. Because automated trackers register only individual deliverables, high-pressure metric regimes quietly penalize generosity, encouraging defensive individualism that slows collective learning over subsequent quarters.",
                },
                {
                    "id": "D",
                    "text": "None of this implies that knowledge organizations should abandon empirical accountability. Mature institutions distinguish diagnostic telemetry from punitive individual rankings. Aggregated cycle-time metrics work exceedingly well for spotting systemic bottlenecks, such as slow test servers or ambiguous client approvals. However, final evaluation should combine peer review, qualitative problem complexity, and long-horizon reliability rather than reducing human intellect to a single weekly score.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet6_cr_01_q1",
                    "qType": "mcq",
                    "prompt": "Why does the author contrast warehouse logistics with legal or software work in Paragraph A?",
                    "paragraphRef": "A",
                    "options": [
                        "To show standardized output counts miss complex intellectual value.",
                        "To argue that call-centre employees deserve higher hourly bonuses than lawyers.",
                        "To prove that warehouse automation has declined over the past five years.",
                        "To suggest that academic publishers should adopt logistics tracking software.",
                    ],
                    "answer": "To show standardized output counts miss complex intellectual value.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "domains where value depends far less on visible keystrokes than on conceptual synthesis and preventative judgement",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "A 段将标准化计件的仓储呼叫中心与依赖概念综合及预防性判断的知识型工作作对比，点明机械量化指标难以衡量复杂智力价值。",
                },
                {
                    "questionId": "cet6_cr_01_q2",
                    "qType": "mcq",
                    "prompt": "How does the metric-target paradox manifest itself in the software division example in Paragraph B?",
                    "paragraphRef": "B",
                    "options": [
                        "Engineers split updates to boost ticket counts while delaying security checks.",
                        "Managers cancel weekly bonuses whenever engineers close too many minor tickets.",
                        "Programmers refuse to read architectural documents written by external consultants.",
                        "Security auditors automate code reviews so engineers can work fewer weekly hours.",
                    ],
                    "answer": "Engineers split updates to boost ticket counts while delaying security checks.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "engineers split coherent architectural upgrades into dozens of trivial patches while postponing structural security reviews",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "B 段以软件部门按周结单量排名为例，说明工程师会把完整架构升级拆成琐碎补丁刷指标，却推迟耗时且不产单量的底层安全审查。",
                },
                {
                    "questionId": "cet6_cr_01_q3",
                    "qType": "mcq",
                    "prompt": "What unintended social consequence of individual metric trackers is discussed in Paragraph C?",
                    "paragraphRef": "C",
                    "options": [
                        "Colleagues become reluctant to mentor peers because informal help goes unrewarded.",
                        "Newcomers spend excessive hours designing templates instead of analysing statistics.",
                        "Departments waste budgets hosting too many informal mentoring workshops.",
                        "Senior analysts delegate all their individual deliverables to junior trainees.",
                    ],
                    "answer": "Colleagues become reluctant to mentor peers because informal help goes unrewarded.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "Because automated trackers register only individual deliverables, high-pressure metric regimes quietly penalize generosity, encouraging defensive individualism",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "C 段指出由于自动追踪器只记录个人交付物，高压指标考核变相惩罚了辅导新人、跨部门共享模板等利他协作行为。",
                },
                {
                    "questionId": "cet6_cr_01_q4",
                    "qType": "mcq",
                    "prompt": "How do mature organizations use quantitative telemetry constructively according to Paragraph D?",
                    "paragraphRef": "D",
                    "options": [
                        "To spot team workflow bottlenecks alongside qualitative peer review.",
                        "To rank every researcher publicly on a weekly single-number leaderboard.",
                        "To replace human peer review completely with automated server logs.",
                        "To eliminate client approval stages from complex engineering projects.",
                    ],
                    "answer": "To spot team workflow bottlenecks alongside qualitative peer review.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "Aggregated cycle-time metrics work exceedingly well for spotting systemic bottlenecks, such as slow test servers or ambiguous client approvals.",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "D 段强调成熟机构将聚合指标用于排查系统级流程瓶颈，同时在终评中结合同行评议、问题复杂度与长期可靠性。",
                },
                {
                    "questionId": "cet6_cr_01_q5",
                    "qType": "mcq",
                    "prompt": "Which statement best summarizes the central thesis of the passage?",
                    "paragraphRef": "D",
                    "options": [
                        "Metrics should expose systemic friction, not dictate individual scores.",
                        "Knowledge organizations perform best when all performance evaluation is abolished.",
                        "Automated keystroke monitoring is essential for preventing workplace laziness.",
                        "The metric-target paradox applies exclusively to manufacturing and logistics industries.",
                    ],
                    "answer": "Metrics should expose systemic friction, not dictate individual scores.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "Mature institutions distinguish diagnostic telemetry from punitive individual rankings.",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "全文辩证剖析了知识型工作中机械个人量化排名的弊端，主张用诊断性指标识别系统摩擦而非将智力简化为单一周评分。",
                },
            ],
        },
        {
            "passageId": "cet6_cr_02",
            "tier": "full_800",
            "topicTag": "society_culture",
            "title": "Why Cities Are Reclaiming Buried Urban Streams",
            "subtitle": "深度学术阅读（5 道四选一）· 城市地下暗渠“重见天日（Daylighting）”工程的生态、降温与治理博弈",
            "recommendedMinutes": 11,
            "paragraphs": [
                {
                    "id": "A",
                    "text": "Beneath the asphalt avenues of dozens of industrial cities flow forgotten rivers. During rapid nineteenth- and twentieth-century urbanization, municipal engineers encased natural creeks inside concrete culverts and buried them underground to maximize buildable real estate and flush away factory effluent. At the time, sealing streams out of sight was celebrated as a triumph of sanitary modernization.",
                },
                {
                    "id": "B",
                    "text": "Climate volatility has exposed the fragility of that subterranean strategy. Smooth concrete pipes accelerate storm runoff velocity during cloudbursts, overwhelming downstream treatment plants when intense rainfall exceeds historical design capacities. Over the past fifteen years, urban hydrologists from Zurich to Seoul have championed 'stream uncovering'—excavating paved surfaces to restore buried waterways into open, meandering channels lined with wetland vegetation.",
                },
                {
                    "id": "C",
                    "text": "Ecological monitoring of uncovered river corridors demonstrates compounding civic returns. Restored riverbanks slow peak flood pulses like natural sponges, filter heavy-metal runoff through root microbes, and carve cooling ventilation channels that lower nearby street temperatures by up to three degrees Celsius during July heatwaves. Property surveys further indicate that revitalized stream promenades attract pedestrian commerce to formerly neglected industrial blocks.",
                },
                {
                    "id": "D",
                    "text": "Stream-uncovering projects nevertheless confront delicate social governance trade-offs. Rerouting traffic utilities and remediating contaminated soil demand substantial upfront capital, and rising neighbourhood desirability can inadvertently displace long-standing low-income tenants or small workshops through escalating rents. Urban planners increasingly pair stream restoration with community land trusts and commercial rent protections so ecological renewal enriches existing residents rather than pricing them out.",
                },
            ],
            "questions": [
                {
                    "questionId": "cet6_cr_02_q1",
                    "qType": "mcq",
                    "prompt": "Why did nineteenth- and twentieth-century engineers bury natural urban creeks underground?",
                    "paragraphRef": "A",
                    "options": [
                        "To expand building land and flush away factory wastewater.",
                        "To protect rare freshwater fish from harsh winter freezing.",
                        "To generate hydroelectric power for underground subway lines.",
                        "To preserve historic stone bridges beneath modern highways.",
                    ],
                    "answer": "To expand building land and flush away factory wastewater.",
                    "evidenceParagraph": "A",
                    "evidenceQuote": "buried them underground to maximize buildable real estate and flush away factory effluent",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "A 段指出工业化时期工程师将溪流封入地下混凝土暗渠，旨在最大化地表可建设用地并排走工厂废水。",
                },
                {
                    "questionId": "cet6_cr_02_q2",
                    "qType": "mcq",
                    "prompt": "What vulnerability of buried concrete culverts is highlighted in Paragraph B?",
                    "paragraphRef": "B",
                    "options": [
                        "They accelerate storm runoff and overload downstream treatment plants.",
                        "They leak excessive drinking water into dry agricultural aquifers.",
                        "They collapse whenever wetland vegetation grows on surface pavements.",
                        "They freeze solid during mild autumn evenings in coastal cities.",
                    ],
                    "answer": "They accelerate storm runoff and overload downstream treatment plants.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "Smooth concrete pipes accelerate storm runoff velocity during cloudbursts, overwhelming downstream treatment plants",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "B 段说明光滑的混凝土管道在暴雨时会加速雨水径流速度，超出历史设计容量时便会冲垮下游污水处理厂负荷。",
                },
                {
                    "questionId": "cet6_cr_02_q3",
                    "qType": "mcq",
                    "prompt": "What does 'stream uncovering' mean in the context of urban hydrology?",
                    "paragraphRef": "B",
                    "options": [
                        "Restoring buried streams into open vegetated waterways.",
                        "Installing solar streetlamps along dark suburban highway tunnels.",
                        "Pumping river water onto glass rooftops to cool office buildings.",
                        "Replacing concrete bridges with transparent pedestrian walkways.",
                    ],
                    "answer": "Restoring buried streams into open vegetated waterways.",
                    "evidenceParagraph": "B",
                    "evidenceQuote": "excavating paved surfaces to restore buried waterways into open, meandering channels lined with wetland vegetation",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "破折号后给出明确定义：开挖硬化路面，将被掩埋的水道恢复为两岸植有湿地植物的开放蜿蜒河道。",
                },
                {
                    "questionId": "cet6_cr_02_q4",
                    "qType": "mcq",
                    "prompt": "Which benefit of uncovered river corridors is explicitly mentioned in Paragraph C?",
                    "paragraphRef": "C",
                    "options": [
                        "They buffer flood peaks, cleanse runoff, cool streets, and boost foot traffic.",
                        "They eliminate the need for municipal wastewater treatment plants entirely.",
                        "They lower surrounding residential temperatures by ten degrees year-round.",
                        "They provide navigable shipping lanes for heavy industrial barges.",
                    ],
                    "answer": "They buffer flood peaks, cleanse runoff, cool streets, and boost foot traffic.",
                    "evidenceParagraph": "C",
                    "evidenceQuote": "Restored riverbanks slow peak flood pulses like natural sponges, filter heavy-metal runoff through root microbes, and carve cooling ventilation channels",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "C 段列举了削减洪峰、根系微生物过滤重金属径流、形成降温通风廊道及带动沿河步行商业四重复合收益。",
                },
                {
                    "questionId": "cet6_cr_02_q5",
                    "qType": "mcq",
                    "prompt": "Why do planners combine stream restoration with community land trusts and rent protections?",
                    "paragraphRef": "D",
                    "options": [
                        "To keep rising rents from displacing current residents and shops.",
                        "To raise extra property taxes from low-income tenants near the river.",
                        "To restrict public access to fragile wetland plants along the banks.",
                        "To fund private luxury apartments overlooking the restored water.",
                    ],
                    "answer": "To keep rising rents from displacing current residents and shops.",
                    "evidenceParagraph": "D",
                    "evidenceQuote": "pair stream restoration with community land trusts and commercial rent protections so ecological renewal enriches existing residents rather than pricing them out",
                    "errorTag": "cet6:academic_reading_logic",
                    "explanationZh": "D 段指出生态修复提升街区吸引力后可能推高房租挤走原有低收入租户与小作坊，配套社区土地信托与租金保护可防止原住民被挤出。",
                },
            ],
        },
    ],
    "writing": [
        {
            "promptId": "cet6_wr_01",
            "taskType": "cet6_commentary_essay",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "work_economy",
            "title": "The Value of Patient Craftsmanship in an Era of Instant Results",
            "scenarioZh": "六级哲理评论写作：围绕格言“Fast tools multiply output, yet patient craftsmanship builds enduring value”，结合当代科研、工程或个人成长写一篇 150–200 词的评论议论文。",
            "promptEn": (
                "Directions: For this part, you are allowed 30 minutes to write an essay commenting on the remark "
                "'Fast tools multiply output, yet patient craftsmanship builds enduring value.' You can cite examples "
                "from scientific inquiry, engineering, or personal learning to illustrate your point. You should write "
                "at least 150 words but no more than 200 words."
            ),
            "minWords": 150,
            "maxWords": 200,
            "recommendedMinutes": 30,
            "outlineScaffold": [
                "首段（破题立论）：阐释引语内涵——高效工具固然能放大短期产出规模，但经得起时间检验的价值仍源于沉潜打磨的匠心。",
                "主体段（正反论证与实例）：剖析唯速度论在软件工程或学术研究中的隐患（粗制滥造返工），正面论证严谨求证与反复校准如何构筑核心壁垒。",
                "尾段（辩证升华）：倡导以现代工具省去机械重复劳动，而将省下的精力倾注于深度雕琢与长期品质。",
            ],
            "collocations": [
                {"phrase": "pursue short-term velocity", "zh": "追逐短期速度"},
                {"phrase": "meticulous refinement and verification", "zh": "细致入微的打磨与核验"},
                {"phrase": "withstand the test of time", "zh": "经受住时间的考验"},
                {"phrase": "channel saved energy into...", "zh": "将节省下的精力倾注于……"},
                {"phrase": "superficial productivity", "zh": "流于表面的虚假高产"},
            ],
            "pitfallAlertZh": "六级评论作文忌写成空泛鸡汤口号排比；主体段须展开具体的因果推演机制（Why & How），体现从现象到本质的思辨纵深。",
            "modelEssayEn": (
                "Modern digital tools allow professionals and students to generate drafts, slides, and prototypes at "
                "unprecedented speed. Yet the remark rightly reminds us that while rapid instruments multiply surface "
                "output, only patient craftsmanship creates value capable of withstanding the test of time.\n\n"
                "In both engineering and scholarship, an obsession with sheer velocity often breeds fragile results. "
                "A software team rushing features to market without rigorous edge-case testing soon drowns in costly "
                "failures, whereas careful architects invest quiet weeks verifying reliability before launch. Likewise, "
                "meaningful academic breakthroughs rarely emerge from hasty summaries; they depend on meticulous "
                "refinement, repeated calibration, and willingness to revise flawed assumptions. Speed without depth "
                "merely accelerates superficial productivity.\n\n"
                "Embracing craftsmanship today does not mean rejecting modern efficiency. Rather, wise learners let "
                "automated tools handle routine formatting so they can channel saved energy into deeper judgement and "
                "ethical care. When technological speed serves human rigor instead of replacing it, enduring excellence "
                "becomes possible."
            ),
            "modelEssayZh": (
                "现代数字工具使职场人士与学生能够以前所未有的速度生成初稿、演示文稿与原型。然而这句格言恰切地提醒我们：快捷工具固然能倍增表面产出，唯有耐心的匠心方能锻造经得起时间检验的恒久价值。\n\n"
                "无论在工程实践还是学术研究中，盲目迷恋速度往往催生脆弱的成果。仓促上线功能而忽视严密边界测试的软件团队很快会陷入高昂的故障泥潭；反观审慎的架构师则会在发布前投入数周潜心核验可靠性。同样，真正有分量的学术突破极少源于草率拼凑，而仰赖细致的打磨、反复的校准与修正错误假设的定力。缺乏深度的速度只是在加速表面的虚假高产。\n\n"
                "在当下秉持匠心绝非排斥现代效率。明智的学习者善用自动化工具接管机械排版，从而将节省的精力倾注于深度判断与责任担当。唯有让技术速度服务于人的严谨而非取而代之，恒久的卓越才成为可能。"
            ),
            "errorTag": "cet6:writing_argument_depth",
        },
        {
            "promptId": "cet6_wr_02",
            "taskType": "cet6_commentary_essay",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "society_culture",
            "title": "Intellectual Humility in Public and Academic Discourse",
            "scenarioZh": "六级分析议论写作：探讨为何在信息高度丰富的时代，“承认认知局限并愿意根据新证据修正观点（Intellectual Humility）”反而愈发珍贵（150–200 词）。",
            "promptEn": (
                "Directions: For this part, you are allowed 30 minutes to write an essay on the importance of "
                "intellectual humility—the willingness to recognize the limits of one's knowledge and revise opinions "
                "when presented with sound evidence. Explain why this quality matters in higher education and modern "
                "society. Write 150–200 words."
            ),
            "minWords": 150,
            "maxWords": 200,
            "recommendedMinutes": 30,
            "outlineScaffold": [
                "首段（界定概念与时代反差）：信息触手可及常诱发“无所不知”的傲慢，点明智识谦逊（认清认知边界、尊重证据）是理性社会的基石。",
                "主体段（双重价值剖析）：在学术上，智识谦逊促成跨学科倾听与理论自我纠错；在公共讨论中，它消解非黑即白的对立，把争吵转化为建设性求真。",
                "尾段（实践路径）：呼吁高校教育把“敢于基于证据修正前见”视为思辨成熟的标志而非软弱妥协。",
            ],
            "collocations": [
                {"phrase": "intellectual humility", "zh": "智识谦逊"},
                {"phrase": "acknowledge cognitive blind spots", "zh": "承认认知盲区"},
                {"phrase": "revise convictions in light of evidence", "zh": "基于确凿证据修正固有看法"},
                {"phrase": "constructive truth-seeking", "zh": "建设性的求真探索"},
            ],
            "pitfallAlertZh": "注意区分“智识谦逊（基于证据的理性开放）”与“毫无主见的盲从（blind conformity）”，一句精准界定即可显著拉开六级思辨档次。",
            "modelEssayEn": (
                "In an age when millions of articles sit a keystroke away, instant access to facts can easily breed "
                "overconfidence. Yet genuine wisdom begins with intellectual humility—not timid indecision, but the "
                "courage to acknowledge cognitive blind spots and revise convictions in light of stronger evidence.\n\n"
                "This quality is vital across both university laboratories and civic life. Scientific progress has "
                "always depended on scholars willing to test cherished hypotheses against inconvenient data rather "
                "than defending bruised egos. Furthermore, modern societal challenges such as climate adaptation and "
                "public health span multiple disciplines; no specialist commands the whole picture alone. When debaters "
                "approach disagreements with intellectual humility, conversations shift from scoring rhetorical victories "
                "to constructive truth-seeking.\n\n"
                "Cultivating such openness requires treating reasoned self-correction as a sign of rigour rather than "
                "weakness. By listening attentively to counterarguments and distinguishing solid proof from mere habit, "
                "educated citizens build wiser institutions and a far more resilient public sphere."
            ),
            "modelEssayZh": (
                "在数百万篇文献触手可及的时代，获取事实的便利极易滋生盲目自信。然而真正的智慧始于智识谦逊——它绝非怯懦犹疑，而是坦然承认认知盲区、并敢于在更充分证据面前修正成见的勇气。\n\n"
                "这一品质在大学科研与公共生活中皆至关重要。科学的演进历来仰赖学者将心爱的假说置于棘手数据下检验，而非死守受损的虚荣。此外，气候适应、公共卫生等当代挑战横跨众多学科，没有任何单一领域专家能独占全貌。当讨论者怀着智识谦逊面对分歧时，交锋便会从争夺口舌输赢转向建设性的共同求真。\n\n"
                "涵养这种开放胸襟，需要将理性的自我纠错视作治学谨严的标志而非软弱。倾听反方论据、明辨确凿证据与习惯偏见，受过良好教育的公民方能构筑更明智的制度与更具韧性的公共空间。"
            ),
            "errorTag": "cet6:writing_argument_depth",
        },
    ],
    "translation": [
        {
            "translationId": "cet6_trans_01",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "society_culture",
            "title": "中国古代敞肩石拱桥的力学智慧与千年防洪韧性",
            "themeCategory": "history_heritage",
            "recommendedMinutes": 30,
            "sourceParagraphZh": (
                "中国古代石拱桥凝聚着匠人卓越的力学智慧，其中始建于一千四百多年前的敞肩拱桥更是世界桥梁史上的创举。"
                "与传统实心石桥不同，工匠们在大石拱两侧巧妙增设四个对称的小拱洞，大幅减轻了桥身自重并节省了石料。"
                "这一精妙结构既能在平日稳固承载车马行人，又能在夏秋山洪暴发时分流湍急河水，显著削减洪峰对桥墩的冲击。"
                "历经十多个世纪的风雨洗礼，许多古桥至今依然屹立不倒，生动彰显了中华营造技艺因势利导的科学精神。"
            ),
            "referenceParagraphEn": (
                "Ancient Chinese stone arch bridges embody the remarkable mechanical wisdom of artisans, among which open-shoulder arch bridges built over fourteen hundred years ago stand as a pioneering achievement in global bridge history. "
                "Unlike traditional solid stone bridges, builders ingeniously added four symmetrical smaller arches on both flanks of the main span, greatly reducing the structure's dead weight and saving stone materials. "
                "This refined design not only steadily supports vehicles and pedestrians on ordinary days, but also diverts surging river currents during summer and autumn flash floods, markedly easing peak pressure on the piers. "
                "Having weathered more than ten centuries of storms, many ancient bridges still stand firm today, vividly exemplifying the scientific spirit of harnessing natural forces in Chinese architectural craft."
            ),
            "vocabularyScaffold": [
                {"phrase": "stone arch bridges / main span", "zh": "石拱桥 / 主拱跨"},
                {"phrase": "symmetrical smaller arches", "zh": "对称的小拱洞"},
                {"phrase": "divert surging river currents", "zh": "分流湍急河水"},
                {"phrase": "Having weathered more than ten centuries...", "zh": "历经十多个世纪的风雨洗礼（完成式分词）"},
            ],
            "segments": [
                {
                    "segmentId": "cet6_trans_01_s1",
                    "zh": "中国古代石拱桥凝聚着匠人卓越的力学智慧，其中始建于一千四百多年前的敞肩拱桥更是世界桥梁史上的创举。",
                    "referenceEn": "Ancient Chinese stone arch bridges embody the remarkable mechanical wisdom of artisans, among which open-shoulder arch bridges built over fourteen hundred years ago stand as a pioneering achievement in global bridge history.",
                    "keyPatterns": ["embody the remarkable mechanical wisdom", "among which ... stand as"],
                    "upgradeTipZh": "后半句“其中……更是……”用介词+关系代词非限制性定语从句 among which... stand as a pioneering achievement 衔接，避免断成两个松散短句。",
                    "errorTag": "cet6:translation_nonfinite",
                },
                {
                    "segmentId": "cet6_trans_01_s2",
                    "zh": "与传统实心石桥不同，工匠们在大石拱两侧巧妙增设四个对称的小拱洞，大幅减轻了桥身自重并节省了石料。",
                    "referenceEn": "Unlike traditional solid stone bridges, builders ingeniously added four symmetrical smaller arches on both flanks of the main span, greatly reducing the structure's dead weight and saving stone materials.",
                    "keyPatterns": ["Unlike traditional solid stone bridges", "greatly reducing ... and saving"],
                    "upgradeTipZh": "后半句自然产生的结果用并列现在分词短语 greatly reducing... and saving... 附着于主句之后，层次清晰。",
                    "errorTag": "cet6:translation_nonfinite",
                },
                {
                    "segmentId": "cet6_trans_01_s3",
                    "zh": "这一精妙结构既能在平日稳固承载车马行人，又能在夏秋山洪暴发时分流湍急河水，显著削减洪峰对桥墩的冲击。",
                    "referenceEn": "This refined design not only steadily supports vehicles and pedestrians on ordinary days, but also diverts surging river currents during summer and autumn flash floods, markedly easing peak pressure on the piers.",
                    "keyPatterns": ["not only steadily supports ... but also diverts", "markedly easing"],
                    "upgradeTipZh": "无灵主语 This refined design 搭配有灵及物动词 supports 与 diverts，句尾再用分词 markedly easing... 补充减压效果。",
                    "errorTag": "cet6:translation_passive_formal",
                },
                {
                    "segmentId": "cet6_trans_01_s4",
                    "zh": "历经十多个世纪的风雨洗礼，许多古桥至今依然屹立不倒，生动彰显了中华营造技艺因势利导的科学精神。",
                    "referenceEn": "Having weathered more than ten centuries of storms, many ancient bridges still stand firm today, vividly exemplifying the scientific spirit of harnessing natural forces in Chinese architectural craft.",
                    "keyPatterns": ["Having weathered", "still stand firm", "vividly exemplifying"],
                    "upgradeTipZh": "前用完成式分词 Having weathered 表先时经历，中用 stand firm 作唯一主句谓语，末用现在分词 vividly exemplifying 作伴随结论，彻底杜绝多动词堆叠。",
                    "errorTag": "cet6:translation_double_verb",
                },
            ],
        },
        {
            "translationId": "cet6_trans_02",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "technology",
            "title": "特高压输电与西部清洁能源跨区域协同消纳",
            "themeCategory": "economy_scitech",
            "recommendedMinutes": 30,
            "sourceParagraphZh": (
                "中国幅员辽阔，丰沛的太阳能和风能资源大多分布在西部内陆，而庞大的电力消费需求却高度聚集在东部沿海城市。"
                "为了破解清洁能源供需空间错位的难题，中国科研与工程团队自主攻克了特高压远距离大容量输电技术。"
                "依托横跨数千公里的输电走廊，西部戈壁荒漠上的绿电能够在瞬间输送至远方的工厂与千家万户，大幅降低了途中电能损耗。"
                "这一重大基础设施突破不仅加速了能源结构低碳转型，也为全球大规模可再生能源并网提供了宝贵经验。"
            ),
            "referenceParagraphEn": (
                "Across China's vast territory, abundant solar and wind energy resources are largely distributed in the western interior, whereas massive electricity demand is heavily clustered in eastern coastal cities. "
                "To overcome this spatial mismatch between clean-energy supply and demand, Chinese research and engineering teams independently mastered ultra-high-voltage, long-distance, high-capacity power transmission technology. "
                "Relying on transmission corridors spanning thousands of kilometres, green electricity generated in western Gobi deserts can be delivered instantaneously to distant factories and millions of households, substantially reducing line losses along the way. "
                "This major infrastructure breakthrough has not only accelerated the low-carbon transition of the energy mix, but also offered valuable experience for large-scale renewable grid integration worldwide."
            ),
            "vocabularyScaffold": [
                {"phrase": "spatial mismatch between supply and demand", "zh": "供需空间错位"},
                {"phrase": "ultra-high-voltage power transmission", "zh": "特高压输电"},
                {"phrase": "low-carbon transition of the energy mix", "zh": "能源结构低碳转型"},
                {"phrase": "renewable grid integration", "zh": "可再生能源并网"},
            ],
            "segments": [
                {
                    "segmentId": "cet6_trans_02_s1",
                    "zh": "中国幅员辽阔，丰沛的太阳能和风能资源大多分布在西部内陆，而庞大的电力消费需求却高度聚集在东部沿海城市。",
                    "referenceEn": "Across China's vast territory, abundant solar and wind energy resources are largely distributed in the western interior, whereas massive electricity demand is heavily clustered in eastern coastal cities.",
                    "keyPatterns": ["are largely distributed in", "whereas", "is heavily clustered in"],
                    "upgradeTipZh": "首分句“中国幅员辽阔”化为介词背景状语 Across China's vast territory，后两个对比分句用正式转折连词 whereas 对称衔接被动结构。",
                    "errorTag": "cet6:translation_passive_formal",
                },
                {
                    "segmentId": "cet6_trans_02_s2",
                    "zh": "为了破解清洁能源供需空间错位的难题，中国科研与工程团队自主攻克了特高压远距离大容量输电技术。",
                    "referenceEn": "To overcome this spatial mismatch between clean-energy supply and demand, Chinese research and engineering teams independently mastered ultra-high-voltage, long-distance, high-capacity power transmission technology.",
                    "keyPatterns": ["To overcome this spatial mismatch", "independently mastered"],
                    "upgradeTipZh": "“供需空间错位”地道译为 spatial mismatch between supply and demand，句首不定式 To overcome... 清晰标示工程研发目的。",
                    "errorTag": "cet6:translation_nonfinite",
                },
                {
                    "segmentId": "cet6_trans_02_s3",
                    "zh": "依托横跨数千公里的输电走廊，西部戈壁荒漠上的绿电能够在瞬间输送至远方的工厂与千家万户，大幅降低了途中电能损耗。",
                    "referenceEn": "Relying on transmission corridors spanning thousands of kilometres, green electricity generated in western Gobi deserts can be delivered instantaneously to distant factories and millions of households, substantially reducing line losses along the way.",
                    "keyPatterns": ["spanning thousands of kilometres", "can be delivered instantaneously", "substantially reducing"],
                    "upgradeTipZh": "主语 green electricity 与“输送”为被动关系，须用被动语态 can be delivered；句尾用现在分词 substantially reducing... 表自然结果。",
                    "errorTag": "cet6:translation_passive_formal",
                },
                {
                    "segmentId": "cet6_trans_02_s4",
                    "zh": "这一重大基础设施突破不仅加速了能源结构低碳转型，也为全球大规模可再生能源并网提供了宝贵经验。",
                    "referenceEn": "This major infrastructure breakthrough has not only accelerated the low-carbon transition of the energy mix, but also offered valuable experience for large-scale renewable grid integration worldwide.",
                    "keyPatterns": ["has not only accelerated ... but also offered", "renewable grid integration"],
                    "upgradeTipZh": "描述既成重大成就及其持续国际影响时，采用现在完成时 has not only accelerated... but also offered... 语体最为稳重。",
                    "errorTag": "cet:translation_tense_voice",
                },
            ],
        },
    ],
    "speaking": [
        {
            "speakingId": "cet6_sp_01",
            "taskKind": "campus_topic_talk",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "technology",
            "title": "Should Universities Require AI-Usage Disclosures in Coursework?",
            "scenarioZh": "六级口语思辨陈述：高校是否应当要求学生在课程论文中附上“生成式 AI 辅助使用说明（透明披露制度）”而非简单一刀切禁止？请作 2 分钟结构化论述。",
            "promptEn": "Many universities are replacing blanket bans on generative AI tools with mandatory 'AI-usage disclosure statements' attached to student essays. Present a two-minute analytical argument on whether transparent disclosure is a wiser academic policy.",
            "prepSeconds": 60,
            "speakSeconds": 120,
            "structureBullets": [
                "明确立场：支持透明披露制度替代难以执行的一刀切禁令。",
                "核心论据一：明确划定合理辅助（文献检索、语法润色）与学术代写越界的红线，培养学术诚信。",
                "核心论据二：引导师生把评价重心转向一手实证数据、课堂答辩追问与原创论证深度。",
            ],
            "usefulChunks": [
                {"phrase": "replace unenforceable blanket bans", "zh": "取代难以执行的一刀切禁令"},
                {"phrase": "draw a transparent ethical boundary", "zh": "划定透明的学术伦理边界"},
                {"phrase": "preserve independent critical reasoning", "zh": "守护独立的批判性推理能力"},
                {"phrase": "verify authorship through oral defence", "zh": "通过口头答辩核验作者真实理解"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "Which learning stages still require completely unassisted drafting without digital tools?",
                    "angleHintZh": "可指出基础逻辑建构、闭卷方法论考核与外语主动造句阶段仍需独立裸写以建立神经通路。",
                },
                {
                    "questionEn": "How might workplace expectations around AI transparency influence university policies?",
                    "angleHintZh": "可结合科研期刊、咨询与工程行业对工具可追溯性（auditability）的职业规范作答。",
                },
            ],
            "sampleResponseEn": (
                "I strongly believe that requiring transparent AI-usage disclosures is far wiser than imposing "
                "unenforceable blanket bans. In practice, total prohibition drives tool usage underground while failing "
                "to teach undergraduates how to use emerging technologies responsibly. By contrast, a mandatory "
                "disclosure note compels students to draw a clear ethical boundary. They must explain whether "
                "they used software merely to check grammar or to brainstorm outline questions, while taking full "
                "accountability for every cited source and core argument. Furthermore, transparent policies encourage "
                "professors to redesign assessments around primary data analysis and brief oral defences that genuinely "
                "verify a student's independent critical reasoning. Preparing graduates for professional integrity "
                "requires guided accountability rather than denial."
            ),
            "errorTag": "general:speaking_fluency_chunks",
        },
        {
            "speakingId": "cet6_sp_02",
            "taskKind": "scenario_response",
            "rubricId": "cet6_15pt_v1",
            "topicTag": "city_housing",
            "title": "Balancing Heritage Preservation and Modern Housing Needs",
            "scenarioZh": "六级口语专题回应：老城区改造中如何在保留历史街巷肌理与改善老旧院落居住条件之间取得平衡？请结合“适应性再利用”理念作答。",
            "promptEn": "Historic urban districts often face tension between preserving traditional street architecture and upgrading residents' living standards. Discuss how cities can reconcile cultural heritage with modern comfort.",
            "prepSeconds": 60,
            "speakSeconds": 120,
            "structureBullets": [
                "直面矛盾：历史老街既不是静止的露天博物馆，也不应被推土机夷为千篇一律的高楼。",
                "解决策略：采用“外保风貌肌理、内升级水电保温管网”的微更新与适应性改造（adaptive reuse）。",
                "社区维度：保障原住民留居权与传统老手艺生计，保存活态街区烟火气。",
            ],
            "usefulChunks": [
                {"phrase": "adaptive reuse of historic courtyards", "zh": "历史院落的适应性再利用"},
                {"phrase": "preserve architectural heritage", "zh": "保护建筑历史风貌"},
                {"phrase": "upgrade interior plumbing and insulation", "zh": "升级内部水电管网与保温性能"},
                {"phrase": "keep living neighbourhood culture alive", "zh": "留住鲜活的街坊生活文化"},
            ],
            "followUpQuestions": [
                {
                    "questionEn": "Why do overly commercialized heritage streets often lose their appeal after a single visit?",
                    "angleHintZh": "可从同质化连锁商铺取代本土手艺与真实居民生活的角度剖析。",
                },
                {
                    "questionEn": "Who should share the cost of renovating privately lived-in historic houses?",
                    "angleHintZh": "可提出市政专项修缮基金与住户按比例共担的合作模式。",
                },
            ],
            "sampleResponseEn": (
                "Reconciling heritage conservation with modern living standards requires viewing historic districts as "
                "living communities rather than frozen museum exhibits. Tearing down traditional courtyards erases "
                "irreplaceable local memory, yet forcing residents to endure damp walls and outdated wiring is equally "
                "unsustainable. The most effective path is micro-scale adaptive reuse: preserving authentic brick "
                "facades, timber roofs, and human-scale alleyways on the outside while quietly upgrading interior "
                "plumbing, thermal insulation, and fire safety. Equally important, municipal subsidies should help "
                "long-term residents remain in their neighbourhoods instead of turning every lane into identical "
                "tourist snack stalls. True heritage thrives when historic architecture continues to shelter vibrant "
                "everyday life."
            ),
            "errorTag": "general:speaking_tense_consistency",
        },
    ],
}
