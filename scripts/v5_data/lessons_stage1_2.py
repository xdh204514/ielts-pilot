"""IELTS Pilot V5 — Self-Contained Interactive Curriculum Data: Stage 1 (L1.1–L1.6) & Stage 2 (L2.1–L2.8).

Stage 1 (order 1–6): 破冰筑基期 ——「把长单词切碎、把简单句看穿」
Stage 2 (order 7–14): 长难句剥洋葱与五大生活场景期 ——「看穿 40 词剑桥长句」
"""

from __future__ import annotations

LESSONS_STAGE_1_2: list[dict] = [
    # =========================================================================
    # STAGE 1: 破冰筑基期 (L1.1 – L1.6)
    # =========================================================================
    {
        "lessonId": "L1.1",
        "stageId": "stage_1",
        "order": 1,
        "skillTag": "grammar_vocab",
        "title": "英文句子的脊椎骨：一眼揪出主谓宾",
        "subtitle": "不背语法黑话，3 分钟学会抓出「谁 + 核心动作 + 对象」",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L1.1_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么单词都眼熟，连成句却像天书？",
                "explanation": "很多零基础同学看英文习惯“从左往右挨个词硬凑中文”，一旦句子超过 10 个词就会乱成一团。其实 90% 的英文句子都像一串烤肉，中间穿起整串肉的铁签子只有三块骨头：【谁（主语 Subject）】+【做了什么核心动作（谓语 Verb）】+【作用在谁身上（宾语 Object）】。先抓这根脊椎骨，句子大意一秒就懂！",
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
                    "options": ["New freshmen", "register", "online courses"],
                    "correctIndex": 1,
                    "why": "register（注册/选课）表示主语发出的核心动作；左边 New freshmen 是发出动作的人（主语），右边 online courses 是注册的对象（宾语）。"
                }
            },
            {
                "slideId": "L1.1_s2",
                "badge": "核心概念 2/3",
                "headline": "拆句第一步：永远先找「核心动作 Verb」！",
                "explanation": "英文每句完整的话，通常只有【一个】真正的发动机（核心谓语动词）。找准了这个动作，往左一看就能揪出“是谁干的（主语）”，往右一看就能揪出“干了什么（宾语）”。记住：名词负责扮演人或物，只有动词能充当句子的发动机！",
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
                        "因为 written 在这里只是修饰 assignment（书面的作业），真正的动作是 check",
                        "因为英文句子可以随便放两个并列谓语",
                        "因为 advisors 不是人，不能发出动作"
                    ],
                    "correctIndex": 0,
                    "why": "check（检查）才是导师发出的核心动作；written 放在名词 assignment 前面只是形容词性质的修饰语（“书面的”）。"
                }
            },
            {
                "slideId": "L1.1_s3",
                "badge": "考场避坑 3/3",
                "headline": "警惕“假发动机”：带 to 的动词不是主干谓语！",
                "explanation": "新手最容易踩的坑，就是把 “to + 动词原形”（比如 to submit / to study）当成句子的核心谓语。记住铁律：一旦动词前面戴上了小帽子 “to”，它就变成了表示“目的或计划要做的事”的配件，绝对不是整句话的主发动机！",
                "visualExample": {
                    "sentence": "Undergraduate students plan to submit essays tomorrow.",
                    "highlights": [
                        {"text": "Undergraduate students", "role": "subject", "label": "主语(谁)"},
                        {"text": "plan", "role": "verb", "label": "真谓语(核心动作)"},
                        {"text": "to submit essays", "role": "object", "label": "宾语(计划的内容)"},
                        {"text": "tomorrow", "role": "modifier", "label": "时间挂件"},
                    ],
                    "zhTranslation": "本科生计划明天提交论文。"
                },
                "quickCheck": {
                    "question": "读句子 “Applicants need to confirm their email.” 谁才是真正的【主干谓语动词】？",
                    "options": ["Applicants", "confirm", "need"],
                    "correctIndex": 2,
                    "why": "confirm 前面戴了 to，属于 need 的宾语部分（需要去确认…）；真正代表主语当前状态的谓语动词是 need！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "register",
                "syllables": ["reg", "is", "ter"],
                "morphemeTip": "reg(规则/记录) + is + ter ➔ 把名字记入名册 ➔ 注册、登记",
                "phonetic": "/ˈredʒɪstə(r)/",
                "pos": "v.",
                "zh": "注册，登记，选（课）"
            },
            {
                "word": "confirm",
                "syllables": ["con", "firm"],
                "morphemeTip": "con(完全) + firm(坚定/稳固) ➔ 彻底敲定 ➔ 确认、证实",
                "phonetic": "/kənˈfɜːm/",
                "pos": "v.",
                "zh": "确认，证实"
            },
            {
                "word": "submit",
                "syllables": ["sub", "mit"],
                "morphemeTip": "sub(在下面/向上递) + mit(送出) ➔ 呈递上去 ➔ 提交（作业/申请）",
                "phonetic": "/səbˈmɪt/",
                "pos": "v.",
                "zh": "提交，呈递"
            },
            {
                "word": "schedule",
                "syllables": ["sched", "ule"],
                "morphemeTip": "sched(纸片清单) + ule ➔ 排好的时间清单 ➔ 日程表、课表",
                "phonetic": "/ˈʃedjuːl/",
                "pos": "n.",
                "zh": "日程安排，时刻表，课表"
            },
            {
                "word": "campus",
                "syllables": ["cam", "pus"],
                "morphemeTip": "camp(场地/营地) + us ➔ 大学的一整片场地 ➔ 大学校园",
                "phonetic": "/ˈkæmpəs/",
                "pos": "n.",
                "zh": "（大学）校园"
            },
            {
                "word": "assignment",
                "syllables": ["as", "sign", "ment"],
                "morphemeTip": "assign(分配给你的任务) + ment(名词尾巴) ➔ 老师布置的课程作业",
                "phonetic": "/əˈsaɪnmənt/",
                "pos": "n.",
                "zh": "（布置的）作业，任务"
            },
            {
                "word": "advisor",
                "syllables": ["ad", "vi", "sor"],
                "morphemeTip": "advis(建议 advise) + or(表示人) ➔ 给你选课和学业提建议的人 ➔ 导师",
                "phonetic": "/ədˈvaɪzə(r)/",
                "pos": "n.",
                "zh": "学业导师，顾问"
            }
        ],
        "microReading": {
            "title": "First Week on Campus（大学开学第一周指南）",
            "segments": [
                {"text": "Every September,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "new students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "explore", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the university", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "campus.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "campus"},
                {"text": "First,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "they", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "register", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "register"},
                {"text": "their core courses", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "online.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Next,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a helpful", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "advisor", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "advisor"},
                {"text": "helps", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "each freshman", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "confirm", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "confirm"},
                {"text": "a weekly", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "schedule.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "schedule"},
                {"text": "Before Friday,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "all learners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "submit", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "submit"},
                {"text": "their first short", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "assignment", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "assignment"},
                {"text": "through the student portal.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年九月，新生们都会探索大学校园。首先，他们在线注册核心课程。接着，一位热心的导师会帮助每位新生确认每周课表。在周五之前，所有学生都要通过学生门户网站提交他们的第一份小作业。",
            "comprehensionCheck": {
                "question": "根据短文，新生在导师（advisor）的帮助下完成了哪件事？",
                "options": [
                    "在周五前批改完所有人的作业",
                    "确认每周的课程日程表（weekly schedule）",
                    "独自设计学生门户网站"
                ],
                "correctIndex": 1,
                "explanation": "原文第三句主干为 “advisor helps each freshman to confirm a weekly schedule”，即导师协助每位新生确认每周课表。"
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
                "prompt": "避开带 to 的假谓语陷阱！点击找出这句话唯一真正的【主干谓语动词】（点选 1 个词）：",
                "tokens": ["International", "freshmen", "decide", "to", "submit", "their", "assignment", "early."],
                "targetIndices": [2],
                "explanation": "decide（决定）才是整句话真正的谓语发动机！后面的 to submit 戴了 to，只是 decide 的宾语内容（决定去提交作业）。"
            }
        ],
        "optionalSearchKeywords": ["英语简单句 主谓宾 零基础", "英语核心谓语动词 识别方法"]
    },

    {
        "lessonId": "L1.2",
        "stageId": "stage_1",
        "order": 2,
        "skillTag": "grammar_vocab",
        "title": "专治单词“又长又臭”：元音切音节与四大词性尾巴",
        "subtitle": "掌握元音切块法与 -tion / -ment / -able / -ive 词性雷达，12 字母长词一眼看穿",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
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
                        "e · n · v · i · r · o · n · ment",
                        "en · vi · ron · ment（4 块，清楚提醒中间有个 ron！）",
                        "envir · onm · ent"
                    ],
                    "correctIndex": 1,
                    "why": "切成 en · vi · ron · ment 四块后，不仅一口气就能顺畅读出来，还能治好 80% 考生漏写中间字母 n 的老毛病！"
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
                        "名词（尾巴是 -tion，大概率是这句话的主语！）",
                        "动词（句首第一个词一定是动词）",
                        "副词（用来修饰时间）"
                    ],
                    "correctIndex": 0,
                    "why": "-tion 是英文最标准的名词后缀，站在句首紧跟谓语动词前，妥妥就是主语核心词！"
                }
            },
            {
                "slideId": "L1.2_s3",
                "badge": "核心概念 3/3",
                "headline": "形容词两大高频尾巴：-able（能…的）与 -ive（有…性质的）",
                "explanation": "看到词尾挂着 -able / -ible（表示“可以…的、值得…的”，如 affordable 买得起的）或者 -ive（表示“具有某种属性”，如 effective 有效的），它们通常是【形容词】，专门站在名词前面给名词“化妆”，自己不单独当主语！",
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
                    "options": ["an", "effective（-ive 尾巴）", "requirement（-ment 尾巴）"],
                    "correctIndex": 2,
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
                "morphemeTip": "alter(改变/另一个) + native ➔ 另一条可选的路 ➔ 替代方案；可替代的",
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
                {"text": "for international students.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Every spring,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "applicants", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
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
                {"text": "for budget travelers.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "寻找价格实惠的住宿对国际学生来说是一项迫切要求。每年春天，申请者都要在五月前完成线上申请。许多现代化宿舍使用高效的太阳能供暖来建设可持续的校园环境。地铁线附近的合租公寓也为注重预算的出行者提供了一个实用的替代方案。",
            "comprehensionCheck": {
                "question": "短文中现代学生宿舍采用太阳能供暖的目的是什么？",
                "options": [
                    "提高学生的住宿申请费",
                    "营造可持续的（sustainable）校园环境",
                    "取消五月前的线上申请流程"
                ],
                "correctIndex": 1,
                "explanation": "原文第三句明确指出 “use effective solar heating to build a sustainable campus environment”，即打造可持续的环保校园环境。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有形容词 affordable（买得起的），且后面谓语是单数 includes ➔ 填“双写 c 双写 m”的不可数住宿长词：",
                "contextBefore": "The university guarantees affordable",
                "contextAfter": "for all first-year overseas students.",
                "answers": ["accommodation"],
                "speakText": "The university guarantees affordable accommodation for all first-year overseas students."
            },
            {
                "kind": "svo_spotter",
                "prompt": "利用刚学的词性尾巴雷达（-tion 是名词，-ive/-able 是形容词），点击找出这句话的【主语核心名词】与【核心谓语动词】（共 2 个词）：",
                "tokens": ["Early", "application", "secures", "an", "affordable", "dormitory", "room."],
                "targetIndices": [1, 2],
                "explanation": "application 带 -tion 尾巴是主语核心名词（申请），secures（确保拿到）是核心谓语动词；affordable 带 -able 尾巴是修饰 room 的形容词。"
            }
        ],
        "optionalSearchKeywords": ["英语自然拼读 音节划分法", "雅思高频词根词缀 tion ment able"]
    },

    {
        "lessonId": "L1.3",
        "stageId": "stage_1",
        "order": 3,
        "skillTag": "grammar_vocab",
        "title": "句子的“括号挂件”：剥离介词短语秒懂长句",
        "subtitle": "看到 in / of / during / from / by 先打括号跳过，18 词长句瞬间瘦身成 4 词主干",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L1.3_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么 18 个词的简单句看起来像迷宫？都是“介词挂件”搞的鬼！",
                "explanation": "什么是介词短语？就是【介词（in / on / at / during / from / to / by / with / of）+ 名词】。它们在句子里只负责交代“什么时间、在哪个地点、通过什么方式、属于谁的”，就像挂在圣诞树上的小挂件。黄金铁律：介词后面的名词，永远不可能当整句话的主语！",
                "visualExample": {
                    "sentence": "During rush hours, commuters from quiet suburbs travel by subway.",
                    "highlights": [
                        {"text": "During rush hours,", "role": "modifier", "label": "时间挂件(可先折叠)"},
                        {"text": "commuters", "role": "subject", "label": "真正主语"},
                        {"text": "from quiet suburbs", "role": "modifier", "label": "地点挂件(修饰人)"},
                        {"text": "travel", "role": "verb", "label": "核心动词"},
                        {"text": "by subway", "role": "modifier", "label": "方式挂件"},
                    ],
                    "zhTranslation": "在高峰时段，来自安静郊区的通勤族乘坐地铁出行。（剥掉挂件只剩 2 个词：commuters travel！）"
                },
                "quickCheck": {
                    "question": "把上面例句里的三个介词短语（During... / from... / by...）全部打括号拿掉后，剩下的句子主干是什么？",
                    "options": [
                        "Rush hours travel.",
                        "Quiet suburbs subway.",
                        "Commuters travel.（通勤族出行——两秒看穿全句骨架！）"
                    ],
                    "correctIndex": 2,
                    "why": "rush hours 在 During 后面，suburbs 在 from 后面，subway 在 by 后面，统统是介词宾语挂件；只有 commuters 是没被介词管辖的真主语！"
                }
            },
            {
                "slideId": "L1.3_s2",
                "badge": "核心概念 2/3",
                "headline": "专治主谓分离：主语和动词中间插了一串 of / in 怎么办？",
                "explanation": "雅思阅读最喜欢在【主语】和【谓语动词】中间塞进两三个介词短语，让你读到动词时早就忘了主语是谁。破解招数超简单：从主语后面的第一个介词（of / in / near）开始画左括号 “(”，一直画到真正的谓语动词前画右括号 “)”，先把括号跳过去把主谓连上！",
                "visualExample": {
                    "sentence": "The sports facility near central subway stations attracts many pedestrians.",
                    "highlights": [
                        {"text": "The sports facility", "role": "subject", "label": "真主语(单数)"},
                        {"text": "near central subway stations", "role": "modifier", "label": "方位挂件(跳过!)"},
                        {"text": "attracts", "role": "verb", "label": "核心动词"},
                        {"text": "many pedestrians", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "靠近市中心地铁站的那座体育设施吸引了许多行人。"
                },
                "quickCheck": {
                    "question": "为什么例句里的动词用的是单数 “attracts”，而不是跟着紧挨着它的复数 “stations” 用 attract？",
                    "options": [
                        "因为 stations 被介词 near 管着，只是地点挂件；真正的主语是前面的单数 facility！",
                        "因为英国人随便加 s",
                        "因为 pedestrians 是复数"
                    ],
                    "correctIndex": 0,
                    "why": "主谓一致永远只看【括号外面的真正主语】！stations 在介词 near 短语里，绝不能决定谓语单复数。"
                }
            },
            {
                "slideId": "L1.3_s3",
                "badge": "考场避坑 3/3",
                "headline": "写作与听力高分习惯：先看主谓，再补时间地点挂件",
                "explanation": "很多同学写英文习惯按中文语序写：“我 每天 在市中心 坐公交 上班（I every day in central district by bus commute ❌）”。地道英文永远是【主谓宾脊椎骨先站稳，时间/地点/方式介词短语统一挂在句尾（或时间放句首加逗号）】！",
                "visualExample": {
                    "sentence": "Office workers commute to the business district by train every morning.",
                    "highlights": [
                        {"text": "Office workers", "role": "subject", "label": "主语"},
                        {"text": "commute", "role": "verb", "label": "核心动词"},
                        {"text": "to the business district", "role": "modifier", "label": "方向挂件"},
                        {"text": "by train", "role": "modifier", "label": "方式挂件"},
                        {"text": "every morning", "role": "modifier", "label": "时间挂件"},
                    ],
                    "zhTranslation": "上班族每天早上坐火车通勤去商业区。"
                },
                "quickCheck": {
                    "question": "下面哪一句才是符合英文习惯的地道语序？",
                    "options": [
                        "Students in the library every evening study.",
                        "Students study in the library every evening.（先摆主谓 Students study，再挂地点和时间！）",
                        "In the library study students every evening."
                    ],
                    "correctIndex": 1,
                    "why": "先把主干 Students study 立住，再依次在后面挂上地点（in the library）和时间（every evening），零语病又清晰！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "suburb",
                "syllables": ["sub", "urb"],
                "morphemeTip": "sub(在周边/次一级的) + urb(城市 urban) ➔ 城市外围的生活区 ➔ 郊区、城郊",
                "phonetic": "/ˈsʌbɜːb/",
                "pos": "n.",
                "zh": "郊区，城郊住宅区"
            },
            {
                "word": "commute",
                "syllables": ["com", "mute"],
                "morphemeTip": "com(来回共同) + mute(移动变换) ➔ 每天在居住地和公司之间来回跑 ➔ 通勤",
                "phonetic": "/kəˈmjuːt/",
                "pos": "v.",
                "zh": "上下班往返，通勤（亦可作 n.）"
            },
            {
                "word": "facility",
                "syllables": ["fa", "cil", "i", "ty"],
                "morphemeTip": "facil(容易/便利) + ity(名词尾巴) ➔ 让生活变便利的场所或器材 ➔ 设施（复数 facilities）",
                "phonetic": "/fəˈsɪləti/",
                "pos": "n.",
                "zh": "设施，场所，设备"
            },
            {
                "word": "pedestrian",
                "syllables": ["pe", "des", "tri", "an"],
                "morphemeTip": "ped(脚，联想到脚踏板 pedal) + estrian(…的人) ➔ 用脚走路的人 ➔ 行人、步行者",
                "phonetic": "/pəˈdestriən/",
                "pos": "n.",
                "zh": "行人，步行者"
            },
            {
                "word": "district",
                "syllables": ["dis", "trict"],
                "morphemeTip": "dis(划分开) + trict(拉出界限) ➔ 城市里划分出来的功能片区 ➔ 区域、行政区",
                "phonetic": "/ˈdɪstrɪkt/",
                "pos": "n.",
                "zh": "地区，区域（如商业区）"
            },
            {
                "word": "convenient",
                "syllables": ["con", "ve", "ni", "ent"],
                "morphemeTip": "con(一起) + veni(来) + ent(形容词) ➔ 四面八方都能顺畅到达的 ➔ 便利的、方便的",
                "phonetic": "/kənˈviːniənt/",
                "pos": "adj.",
                "zh": "方便的，便利的"
            }
        ],
        "microReading": {
            "title": "Daily Commute from the Suburbs（城郊通勤与步行街区改造）",
            "segments": [
                {"text": "During weekday mornings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "thousands of workers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in a quiet", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suburb", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "suburb"},
                {"text": "commute", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "commute"},
                {"text": "to the central financial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "district", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "district"},
                {"text": "by express train.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Near the station,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a modern fitness", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "facility", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "facility"},
                {"text": "with", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "convenient", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "convenient"},
                {"text": "lockers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "serves", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "busy office staff.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Meanwhile,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "wide sidewalks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "along the main avenue", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pedestrian", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "pedestrian"},
                {"text": "from heavy traffic.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在工作日的早晨，居住在安静郊区的数千名上班族乘坐快轨列车通勤前往市中心金融区。在车站附近，一座配有便利储物柜的现代化健身设施服务着忙碌的职场人员。与此同时，主干道旁宽阔的人行道保护每一位行人免受繁忙车流的影响。",
            "comprehensionCheck": {
                "question": "把短文第二句 “Near the station, a modern fitness facility with convenient lockers serves busy office staff.” 的介词挂件全剥掉后，真正的主谓宾主干是？",
                "options": [
                    "Station serves lockers.",
                    "A modern fitness facility serves busy office staff.（健身设施服务职场人员）",
                    "Convenient lockers serves staff."
                ],
                "correctIndex": 1,
                "explanation": "Near the station（地点挂件）和 with convenient lockers（伴随特征挂件）都是介词短语；真正的主干是 facility（主语）+ serves（谓语）+ busy office staff（宾语）。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "剥洋葱实战：跳过句中 2 个介词短语挂件（of... / in...），点击揪出真正决定单复数的【主语核心名词】和【谓语动词】（共 2 个词）：",
                "tokens": ["The", "cost", "of", "public", "facilities", "in", "outer", "suburbs", "remains", "affordable."],
                "targetIndices": [1, 8],
                "explanation": "of public facilities 和 in outer suburbs 全是介词短语挂件！真正的主语是单数名词 cost（成本），所以谓语动词用的是单数 remains。"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "城市通勤与公共设施",
                "zhChain": ["郊区修建快捷地铁站", "上班族每天乘地铁便利通勤", "大幅减少中心商业区车流"],
                "sentenceTemplate": "With a [0] subway station, residents [1] to the central district by train every day.",
                "wordBank": ["convenient", "commute", "pedestrian", "suburb"],
                "expectedSlots": ["convenient", "commute"],
                "fullModelSentence": "With a convenient subway station, residents commute to the central district by train every day."
            }
        ],
        "optionalSearchKeywords": ["英语介词短语 后置定语 拆解", "长难句括号法 剥洋葱"]
    },

    {
        "lessonId": "L1.4",
        "stageId": "stage_1",
        "order": 4,
        "skillTag": "grammar_vocab",
        "title": "雅思最核心的三大时态：不用死背 16 种表格",
        "subtitle": "吃透「一般现在 · 一般过去 · 现在完成」，搞定 90% 的图表写作与口语故事",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L1.4_s1",
                "badge": "核心概念 1/3",
                "headline": "一般现在时（do / does）：讲客观事实、常态规律与流程图",
                "explanation": "不要看到中文没写“正在”就瞎用原形，也别滥用 be 动词（如 people are commute ❌）！只要描述现在的普遍现象、大作文的客观规律、或小作文无年份流程图，直接用【一般现在时】。唯一要盯紧的是：主语是第三人称单数（he / it / 单数名词）时，动词尾巴必须加 -s！",
                "visualExample": {
                    "sentence": "Public transport reduces fuel consumption in major cities.",
                    "highlights": [
                        {"text": "Public transport", "role": "subject", "label": "不可数单数主语"},
                        {"text": "reduces", "role": "verb", "label": "一般现在时(必加 -s)"},
                        {"text": "fuel consumption", "role": "object", "label": "宾语"},
                        {"text": "in major cities", "role": "modifier", "label": "地点挂件"},
                    ],
                    "zhTranslation": "公共交通能减少大城市的燃料消耗。（客观规律 ➔ 一般现在时）"
                },
                "quickCheck": {
                    "question": "在大作文里表达“现代科技改变了日常沟通（客观常态）”，哪一句语法完全正确？",
                    "options": [
                        "Modern technology is transform daily communication.",
                        "Modern technology transform daily communication.",
                        "Modern technology transforms daily communication.（单数主语 + 一般现在时加 -s！）"
                    ],
                    "correctIndex": 2,
                    "why": "transform 本身就是实义动词，绝不能在前面乱加 is；且主语 Modern technology 是第三人称单数，动词必须加 -s 变成 transforms。"
                }
            },
            {
                "slideId": "L1.4_s2",
                "badge": "核心概念 2/3",
                "headline": "一般过去时（did）：过去年份图表与口语讲往事的唯一主力！",
                "explanation": "中国考生口语和写作第一大扣分重灾区，就是“嘴上讲着 last year / in 2010 的事，动词却全用现在时”。记住死规矩：只要时间点已经彻底成为历史（如 in 2005, ten years ago, yesterday），动作跟现在已断开，100% 切换成【一般过去时（-ed 或不规则过去式）】！",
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
                    "question": "小作文折线图横轴是 1990 年到 2010 年，写“煤炭使用量在 2008 年下降了”，该选哪个词形？",
                    "options": [
                        "declines",
                        "declined（2008 年已彻底过去，果断用一般过去时！）",
                        "has declined"
                    ],
                    "correctIndex": 1,
                    "why": "in 2008 是明确完结的过去时间点，绝对不能用现在完成时 has declined，必须用一般过去时 declined。"
                }
            },
            {
                "slideId": "L1.4_s3",
                "badge": "核心概念 3/3",
                "headline": "现在完成时（have / has + done）：连接“过去 ➔ 现在”的桥梁",
                "explanation": "什么时候才用 have / has + 过去分词？只有当一个动作【从过去某刻开始，一直延续到今天】或者【至今仍在产生直接影响】！看到三大金牌路标词：since + 过去年份（自…以来）、over the past decade（在过去十年间）、recently（近期以来），闭眼上现在完成时！",
                "visualExample": {
                    "sentence": "Over the past decade, digital libraries have expanded rapidly.",
                    "highlights": [
                        {"text": "Over the past decade,", "role": "signal", "label": "贯通至今信号词"},
                        {"text": "digital libraries", "role": "subject", "label": "复数主语"},
                        {"text": "have expanded", "role": "verb", "label": "现在完成时(have+done)"},
                        {"text": "rapidly", "role": "modifier", "label": "程度修饰"},
                    ],
                    "zhTranslation": "在过去的十年间，数字图书馆迅速扩张（从十年前一直扩到现在）。"
                },
                "quickCheck": {
                    "question": "看到句首写着 “Since 2018, the city government ___ three new metro lines.” 空格该填哪个？",
                    "options": [
                        "built",
                        "builds",
                        "has built（看到 Since + 过去年份，从 2018 累计至今，必用现在完成时！）"
                    ],
                    "correctIndex": 2,
                    "why": "Since 2018 表示“从 2018 年算起直到今天”，主语 government 为单数，因此标准答案是 has built。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "expand",
                "syllables": ["ex", "pand"],
                "morphemeTip": "ex(向外) + pand(摊开/伸展) ➔ 向外扩张、扩大规模（过去式/分词：expanded）",
                "phonetic": "/ɪkˈspænd/",
                "pos": "v.",
                "zh": "扩大，扩张，拓展"
            },
            {
                "word": "decline",
                "syllables": ["de", "cline"],
                "morphemeTip": "de(向下) + cline(倾斜) ➔ 往斜下方走 ➔ 下降、减少（小作文核心词，过去式：declined）",
                "phonetic": "/dɪˈklaɪn/",
                "pos": "v.",
                "zh": "下降，减少，衰退（亦可作 n.）"
            },
            {
                "word": "transform",
                "syllables": ["trans", "form"],
                "morphemeTip": "trans(跨越/转换) + form(形态) ➔ 彻底改头换面 ➔ 改造、改变（过去式：transformed）",
                "phonetic": "/trænsˈfɔːm/",
                "pos": "v.",
                "zh": "彻底改变，使改观"
            },
            {
                "word": "overtake",
                "syllables": ["o", "ver", "take"],
                "morphemeTip": "over(越过头顶) + take(拿下) ➔ 从后面追上并反超！（不规则变化：overtook / overtaken）",
                "phonetic": "/ˌəʊvəˈteɪk/",
                "pos": "v.",
                "zh": "超过，反超（折线图交点必用词）"
            },
            {
                "word": "maintain",
                "syllables": ["main", "tain"],
                "morphemeTip": "main(手) + tain(握住) ➔ 牢牢握在手里不掉下去 ➔ 维持、保持（过去式：maintained）",
                "phonetic": "/meɪnˈteɪn/",
                "pos": "v.",
                "zh": "维持，保持；维修保养"
            },
            {
                "word": "gradually",
                "syllables": ["grad", "u", "al", "ly"],
                "morphemeTip": "grad(步子/台阶 grade) + ual + ly(副词尾巴) ➔ 一步一个台阶地 ➔ 逐渐地、平缓地",
                "phonetic": "/ˈɡrædʒuəli/",
                "pos": "adv.",
                "zh": "逐渐地，逐步地"
            },
            {
                "word": "decade",
                "syllables": ["dec", "ade"],
                "morphemeTip": "dec(十，如 December 原为古罗马十月) + ade ➔ 十年的周期 ➔ 十年",
                "phonetic": "/ˈdekeɪd/",
                "pos": "n.",
                "zh": "十年，十年期"
            }
        ],
        "microReading": {
            "title": "How Digital Reading Changed Libraries（十年间图书馆的数字化变迁）",
            "segments": [
                {"text": "In 2012,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "paper book borrowing", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "declined", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "decline"},
                {"text": "gradually", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "gradually"},
                {"text": "across city libraries,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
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
                {"text": "their online databases", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "transformed", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "transform"},
                {"text": "old reading halls", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "into multimedia spaces.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Today,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "these centers", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "still", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintain", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "maintain"},
                {"text": "high visitor numbers.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "2012 年，全市图书馆的纸质书借阅量逐渐下降，而电子下载量最终在 2018 年反超了纸质借阅。在过去十年间，公共图书馆扩大了线上数据库，并将旧阅览室改造成了多媒体空间。如今，这些中心依然保持着很高的访客量。",
            "comprehensionCheck": {
                "question": "为什么短文第一句用过去式 “overtook”，而第二句却改用现在完成时 “have expanded”？",
                "options": [
                    "因为第一句绑定了已结束的历史年份 in 2018，而第二句的时间状语是贯通至今的 Over the past decade",
                    "因为 expand 不能用一般过去时",
                    "纯粹为了凑字数随机换时态"
                ],
                "correctIndex": 0,
                "explanation": "in 2018 是彻底结束的过去时间点，必用一般过去时 overtook；Over the past decade（过去十年至今）跨越过去直达现在，必用现在完成时 have expanded。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "图表趋势与三大时态精准匹配",
                "zhChain": ["2016年清洁能源发电反超煤炭", "过去十年政府持续扩大风电规模", "如今风电场保持稳定电力输出"],
                "sentenceTemplate": "In 2016, clean power [0] coal, and wind farms [1] steadily over the past decade.",
                "wordBank": ["overtook", "have expanded", "overtakes", "expand"],
                "expectedSlots": ["overtook", "have expanded"],
                "fullModelSentence": "In 2016, clean power overtook coal, and wind farms have expanded steadily over the past decade."
            },
            {
                "kind": "speaking_short_shadow",
                "zhIdea": "口语 Part 1/2 聊“家附近的图书馆怎么变了”——用对比时态讲出地道三句短话（告别时态乱跳）：",
                "shortSentences": [
                    {
                        "en": "Five years ago, our local library only offered old printed books.",
                        "zh": "五年前，我们当地图书馆只提供旧纸质书。（过去时间 ➔ offered）"
                    },
                    {
                        "en": "Over the past few years, the council has transformed the whole building.",
                        "zh": "在过去几年里，市政厅彻底改造了整栋楼。（持续至今 ➔ has transformed）"
                    },
                    {
                        "en": "Now it maintains quiet study rooms and fast wireless internet.",
                        "zh": "现在它保持着安静的自习室和高速无线网络。（当前常态 ➔ maintains）"
                    }
                ]
            }
        ],
        "optionalSearchKeywords": ["雅思小作文 时态选择 过去时 完成时", "英语三大核心时态 零基础"]
    },

    {
        "lessonId": "L1.5",
        "stageId": "stage_1",
        "order": 5,
        "skillTag": "listening",
        "title": "听力生存底盘（一）：数字、金额、连报电话与英式邮编",
        "subtitle": "秒分 13 vs 30 重音差异，拿下 Part 1 必考的 double/triple 与两段式邮编送分题",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L1.5_s1",
                "badge": "核心概念 1/3",
                "headline": "彻底治好 14 和 40 傻傻分不清：别光听尾巴 n，要听【重音】！",
                "explanation": "语速一快，十几（-teen）尾巴的鼻音 /n/ 经常被吞得很轻，光靠听有没有 n 必栽跟头！真正的母语者辨音秘诀是听【重音拍子落在哪】：“十几（-teen）”重音在后面且元音拖得很长（four-TEEN ━）；“几十（-ty）”重音砸在第一个音节，尾巴极短促干脆（FOR-ty ·）！",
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
                    "options": ["15", "50（首音节重读且短促，一定是几十 -ty！）", "55"],
                    "correctIndex": 1,
                    "why": "FIF-ty 重音在第一音节，代表 50；如果是 15，录音会把重音拖在后面的 -TEEN 上（fif-TEEN）。"
                }
            },
            {
                "slideId": "L1.5_s2",
                "badge": "核心概念 2/3",
                "headline": "电话号码与金额速记：0 读作“oh”，连号必听 double / triple",
                "explanation": "雅思听力报电话号码有两大铁律：① 数字 0 极少读 zero，90% 读成英文字母 O 的音“oh”；② 遇到两个相同数字连着读 double（如 double seven = 77），三个连着读 triple（如 triple eight = 888）。报金额 £16.50 时，常省略 pence 直接读作 “sixteen pounds fifty”！",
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
                    "options": ["RF04449", "RFO349", "RF0449"],
                    "correctIndex": 0,
                    "why": "前两位是字母 RF，数字串里的 oh 是 0，triple four 是三个 4（444），最后跟上 9，合起来是 RF04449。"
                }
            },
            {
                "slideId": "L1.5_s3",
                "badge": "考场必杀 3/3",
                "headline": "英式邮编（Postcode）标准长相：「字母数字 + 空格 + 数字字母」",
                "explanation": "中国邮编是 6 位纯数字，但英国/澳洲雅思 Part 1 的 Postcode 几乎永远是【两段混合码】（例如 SW18 4PB 或 MK4 7RJ）：前半段“1~2个大写字母 + 1~2个数字”，中间空一格，后半段“1个数字 + 2个大写字母”。拼写字母时，高度警惕易混音：B vs P、M vs N、G vs J、A vs 8！",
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
                    "question": "如果题目写着 “Postcode: ______”，下面哪一个格式最符合地道英式邮编规律？",
                    "options": [
                        "100084（纯六位数字）",
                        "GL52 9AT（全部大写，两段字母+数字标准组合）",
                        "gl fifty-two nine at"
                    ],
                    "correctIndex": 1,
                    "why": "英式邮编由大写字母与阿拉伯数字组成两段结构（如 GL52 9AT），所有字母一律大写，数字直接写阿拉伯数字即可。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "postcode",
                "syllables": ["post", "code"],
                "morphemeTip": "post(邮政) + code(编码) ➔ 英式英语最常考的“邮政编码”（美式叫 zip code）",
                "phonetic": "/ˈpəʊstkəʊd/",
                "pos": "n.",
                "zh": "邮政编码"
            },
            {
                "word": "deposit",
                "syllables": ["de", "pos", "it"],
                "morphemeTip": "de(放下来) + posit(放置 position) ➔ 先押在那儿的钱 ➔ 押金、订金（Part 1 租房必考！）",
                "phonetic": "/dɪˈpɒzɪt/",
                "pos": "n.",
                "zh": "押金，订金；存款"
            },
            {
                "word": "surname",
                "syllables": ["sur", "name"],
                "morphemeTip": "sur(在上面/传承家族) + name(名字) ➔ 家族姓氏（等于 last name / family name）",
                "phonetic": "/ˈsɜːneɪm/",
                "pos": "n.",
                "zh": "姓，姓氏"
            },
            {
                "word": "minimum",
                "syllables": ["min", "i", "mum"],
                "morphemeTip": "mini(迷你/最小) + mum ➔ 最低限度、最少金额（反义词 maximum）",
                "phonetic": "/ˈmɪnɪməm/",
                "pos": "n.",
                "zh": "最低限度，最小值（亦可作 adj. 最低的）"
            },
            {
                "word": "discount",
                "syllables": ["dis", "count"],
                "morphemeTip": "dis(去掉一部分) + count(计算金额) ➔ 算账时减掉一截 ➔ 折扣",
                "phonetic": "/ˈdɪskaʊnt/",
                "pos": "n.",
                "zh": "折扣，优惠"
            },
            {
                "word": "avenue",
                "syllables": ["av", "e", "nue"],
                "morphemeTip": "av + e + nue ➔ 城市宽阔的林荫大道（听力填地址高频词，作路名时首字母大写 Avenue）",
                "phonetic": "/ˈævənjuː/",
                "pos": "n.",
                "zh": "大街，林荫大道"
            },
            {
                "word": "reference",
                "syllables": ["ref", "er", "ence"],
                "morphemeTip": "refer(查阅/指向) + ence(名词尾巴) ➔ 供查询核对的预约编号/订单参考号；也可指推荐信",
                "phonetic": "/ˈrefrəns/",
                "pos": "n.",
                "zh": "查询编号，参考号；推荐人"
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
                {"text": "on the registration form.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Our hostel", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "stands", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "on Park", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Avenue", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "avenue"},
                {"text": "with the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "postcode", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "postcode"},
                {"text": "MK14 7PB.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "minimum", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "minimum"},
                {"text": "deposit", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "deposit"},
                {"text": "of thirty pounds,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "full-time students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "claim", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a fifteen percent", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "discount", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "discount"},
                {"text": "using their booking", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reference.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "reference"}
            ],
            "fullZhTranslation": "在抵达之前，每位客人都要在登记表上清晰拼写出自己的姓氏。我们的旅舍位于公园大道，邮政编码为 MK14 7PB。访客需支付最低 30 英镑的押金，全日制学生凭预订参考编号可享受 15% 的折扣。",
            "comprehensionCheck": {
                "question": "根据确认单，旅客需要支付的最低押金（minimum deposit）与学生折扣（discount）分别是多少？",
                "options": [
                    "押金 13 英镑，折扣 50%",
                    "押金 30 英镑（thirty pounds），折扣 15%（fifteen percent）",
                    "押金 15 英镑，折扣 30%"
                ],
                "correctIndex": 1,
                "explanation": "原文明确区分了 -ty 与 -teen：minimum deposit of thirty (30) pounds，以及 a fifteen (15) percent discount。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "空前有不定冠词 a 和形容词 refundable（可退还的），表示租房先交的一笔担保金，必填单数名词：",
                "contextBefore": "Every guest must pay a refundable",
                "contextAfter": "of forty pounds upon arrival.",
                "answers": ["deposit"],
                "speakText": "Every guest must pay a refundable deposit of forty pounds upon arrival."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "注意听重音在后半拍的 -TEEN 还是前半拍的 -TY，可填阿拉伯数字或英文单词：",
                "contextBefore": "Full-time university students receive a",
                "contextAfter": "percent discount on weekly tickets.",
                "answers": ["15", "fifteen"],
                "speakText": "Full-time university students receive a fifteen percent discount on weekly tickets."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 Part1 数字 13 30 辨音", "雅思听力 英国邮编 postcode 电话号码"]
    },

    {
        "lessonId": "L1.6",
        "stageId": "stage_1",
        "order": 6,
        "skillTag": "listening",
        "title": "听力生存底盘（二）：星期月份零失误拼写与冠词预判红线",
        "subtitle": "攻克 Wednesday / February 拼写死角，学会播音前靠 a / an 提前锁死答案单复数",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L1.6_s1",
                "badge": "核心概念 1/3",
                "headline": "考场最冤枉的丢分：明明听懂了“周三/二月”，拼写却少一个哑音字母！",
                "explanation": "雅思听力拼错一个字母就是 0 分！星期和月份是 Part 1 雷打不动的必考词，最容易栽在两个“吃音怪兽”上：① 星期三 Wed·nes·day（中间藏着不发音的 d，按音节念成“歪德-尼斯-得”就绝不会漏！）；② 二月 Feb·ru·ar·y（前有 r 后也有 r，千万别写成 Febuary！）。此外，所有星期和月份【首字母必须大写】！",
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
                        "Wensday, Febuary",
                        "wednesday, february（首字母没大写）",
                        "Wednesday, February（首字母大写 + 哑音 d 与双 r 全部到位！）"
                    ],
                    "correctIndex": 2,
                    "why": "专有名词星期与月份首字母必须大写，且 Wednesday 的 d、February 的第一个 r 缺一不可。"
                }
            },
            {
                "slideId": "L1.6_s2",
                "badge": "核心概念 2/3",
                "headline": "播音前黄金 20 秒：看空前冠词 a / an / various 提前给答案“画像”",
                "explanation": "高手听录音前绝不发呆！扫一眼空格左边的词，就能提前排掉一半错误：① 空前印着 **a** ➔ 答案必是辅音开头的【可数单数名词】（绝不加 s）；② 空前印着 **an** ➔ 答案必是元音音素（a/e/i/o/u 等）开头的【单数名词】（如 an exhibition / an umbrella）；③ 空前印着 **various / several / many** ➔ 答案必加 **-s 复数**！",
                "visualExample": {
                    "sentence": "Visitors collect a free brochure at the main entrance to an exhibition.",
                    "highlights": [
                        {"text": "a free brochure", "role": "object", "label": "a 锁定辅音单数名词"},
                        {"text": "the main entrance", "role": "modifier", "label": "the + 名词(主入口)"},
                        {"text": "an exhibition", "role": "modifier", "label": "an 锁定元音单数名词"},
                    ],
                    "zhTranslation": "访客可在展览主入口处领取一份免费宣传册。"
                },
                "quickCheck": {
                    "question": "还没放录音，看到题干写着 “Cyclists must bring a ______.” 你能在心里提前立下什么规矩？",
                    "options": [
                        "等会儿不管听到什么词，词尾都必须加 s",
                        "空前已经有 a 了，答案一定是【单数可数名词】，而且千万不能在框里再重复写一遍 a！",
                        "空里一定填动词过去式"
                    ],
                    "correctIndex": 1,
                    "why": "题干已印好冠词 a，说明后面紧跟单数可数名词（如 helmet）；若再多抄一个 a 就会变成 “a a helmet”，语法错误且超字数直接判零分！"
                }
            },
            {
                "slideId": "L1.6_s3",
                "badge": "考场红线 3/3",
                "headline": "审题生死红线：ONE WORD ONLY vs AND/OR A NUMBER",
                "explanation": "每节听力开头必看全大写黑体字要求！如果印着 **ONE WORD ONLY**（仅限一词），哪怕你多写一个冠词 a 或介词 in，系统直接判错归零；如果印着 **ONE WORD AND/OR A NUMBER**，则允许填 “14 February” 或 “30 pounds”（1 个数字 + 1 个单词完全合法）！",
                "visualExample": {
                    "sentence": "Riders wear a protective helmet during the October charity race.",
                    "highlights": [
                        {"text": "Riders", "role": "subject", "label": "主语"},
                        {"text": "wear", "role": "verb", "label": "核心动词"},
                        {"text": "a protective helmet", "role": "object", "label": "ONE WORD 仅填 helmet"},
                        {"text": "during the October charity race", "role": "modifier", "label": "时间活动挂件"},
                    ],
                    "zhTranslation": "骑手在十月慈善赛期间须佩戴防护头盔。"
                },
                "quickCheck": {
                    "question": "题目要求 ONE WORD ONLY，卷面印着 “ collect brochure at the ______”，录音说 “at the main entrance”，你该填什么？",
                    "options": [
                        "main entrance（两个词，直接超字数暴毙！）",
                        "entrance（去掉修饰形容词 main，精准留下最核心的单数名词 entrance！）",
                        "the entrance"
                    ],
                    "correctIndex": 1,
                    "why": "在 ONE WORD ONLY 铁律下，遇到“形容词 + 核心名词”（main entrance），果断砍掉修饰词，只填决定意义的灵魂名词 entrance！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "Wednesday",
                "syllables": ["Wed", "nes", "day"],
                "morphemeTip": "按三块记：Wed + nes + day ➔ 牢牢锁住中间不发音的字母 d，且首字母大写！",
                "phonetic": "/ˈwenzdeɪ/",
                "pos": "n.",
                "zh": "星期三"
            },
            {
                "word": "February",
                "syllables": ["Feb", "ru", "ar", "y"],
                "morphemeTip": "Feb + ru + ar + y ➔ 两个 r 前后呼应（ru + ar），彻底告别漏写第一个 r！",
                "phonetic": "/ˈfebruəri/",
                "pos": "n.",
                "zh": "二月"
            },
            {
                "word": "October",
                "syllables": ["Oc", "to", "ber"],
                "morphemeTip": "Octo(八，古罗马历八月，联想到八爪章鱼 octopus) + ber ➔ 现行公历十月",
                "phonetic": "/ɒkˈtəʊbə(r)/",
                "pos": "n.",
                "zh": "十月"
            },
            {
                "word": "exhibition",
                "syllables": ["ex", "hi", "bi", "tion"],
                "morphemeTip": "ex(向外摆出) + hibi(拿/展示) + tion(名词) ➔ 展览会（注意中间 h 不发音，前面配冠词 an！）",
                "phonetic": "/ˌeksɪˈbɪʃn/",
                "pos": "n.",
                "zh": "展览，展览会"
            },
            {
                "word": "brochure",
                "syllables": ["bro", "chure"],
                "morphemeTip": "bro + chure(发 /ʃʊə/ 音) ➔ 景点、博物馆或酒店装订精美的小宣传册",
                "phonetic": "/ˈbrəʊʃə(r)/",
                "pos": "n.",
                "zh": "资料手册，宣传小册子"
            },
            {
                "word": "entrance",
                "syllables": ["en", "trance"],
                "morphemeTip": "entr(进入 enter) + ance(名词尾巴) ➔ 建筑或公园的入口、入场费",
                "phonetic": "/ˈentrəns/",
                "pos": "n.",
                "zh": "入口，大门；入场权"
            },
            {
                "word": "helmet",
                "syllables": ["hel", "met"],
                "morphemeTip": "hel(遮护保护) + met ➔ 骑行、攀岩与工地场景必考的“防护头盔”",
                "phonetic": "/ˈhelmɪt/",
                "pos": "n.",
                "zh": "头盔，安全帽"
            },
            {
                "word": "annual",
                "syllables": ["an", "nu", "al"],
                "morphemeTip": "annu(年，联想到周年纪念 anniversary) + al(形容词) ➔ 一年一度的、每年的",
                "phonetic": "/ˈænjuəl/",
                "pos": "adj.",
                "zh": "每年的，年度的"
            }
        ],
        "microReading": {
            "title": "City Museum Cycling & Art Poster（市博物馆年度展览与骑行通知）",
            "segments": [
                {"text": "Every", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "February,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "February"},
                {"text": "the municipal museum", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hosts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "an", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "annual"},
                {"text": "sculpture", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "exhibition", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "exhibition"},
                {"text": "in the central hall.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "On", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Wednesday", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "Wednesday"},
                {"text": "mornings,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "local visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "collect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a free guide", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "brochure", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "brochure"},
                {"text": "at the north", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "entrance.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "entrance"},
                {"text": "In", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "October,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "October"},
                {"text": "club cyclists", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "also borrow", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a safety", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "helmet", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "helmet"},
                {"text": "for the riverside tour.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年二月，市博物馆都会在中央大厅举办一年一度的雕塑展览。每逢周三上午，当地访客可以在北入口领取一份免费导览手册。到了十月，俱乐部的骑行者还可以借用安全头盔参加河畔骑行游览。",
            "comprehensionCheck": {
                "question": "根据活动通知，访客在周三上午可以在北入口（north entrance）免费领到什么？",
                "options": [
                    "一顶骑行头盔（helmet）",
                    "一份免费导览宣传册（brochure）",
                    "十月雕塑展的门票退款"
                ],
                "correctIndex": 1,
                "explanation": "原文第二句指出 “On Wednesday mornings, local visitors collect a free guide brochure at the north entrance”，周三上午在北入口领取的是导览宣传册。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【ONE WORD ONLY】空前印有元音冠词 an！答案必定是元音音素开头的单数名词（注意中间不发音的 h）：",
                "contextBefore": "The gallery will organize an",
                "contextAfter": "of modern wildlife photographs next month.",
                "answers": ["exhibition"],
                "speakText": "The gallery will organize an exhibition of modern wildlife photographs next month."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【ONE WORD ONLY】填星期专有名词：首字母大写，千万别漏掉音节 Wed-nes-day 中间不发音的 d！",
                "contextBefore": "Guided museum tours are free every",
                "contextAfter": "afternoon for college students.",
                "answers": ["Wednesday"],
                "speakText": "Guided museum tours are free every Wednesday afternoon for college students."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 星期月份 高频拼写易错词", "雅思听力 冠词单复数预判 ONE WORD ONLY"]
    },

    # =========================================================================
    # STAGE 2: 长难句剥洋葱与五大生活场景期 (L2.1 – L2.8)
    # =========================================================================
    {
        "lessonId": "L2.1",
        "stageId": "stage_2",
        "order": 7,
        "skillTag": "grammar_vocab",
        "title": "名词后面的“拖车”：which / that / who 定语从句拆解法",
        "subtitle": "戒掉倒装硬翻中文的坏习惯，把定语从句当成挂在名词后面的“补充说明小拖车”",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.1_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么英文总爱把解释放到名词屁股后面？",
                "explanation": "中文习惯把一大串修饰词全堆在名词前面：“【住在高速公路旁边每天饱受尾气困扰的】居民”。英文最讨厌头重脚轻！它会先干脆地抛出核心名词 **Residents（居民）**，然后在后面挂一个挂钩词 **who / which / that**，像挂小拖车一样慢慢补充“到底是哪群居民”。读句秘诀：顺着读，不用倒回去硬翻！",
                "visualExample": {
                    "sentence": "Local authorities introduced a policy which reduces traffic congestion.",
                    "highlights": [
                        {"text": "Local authorities", "role": "subject", "label": "主句主语"},
                        {"text": "introduced", "role": "verb", "label": "主句真谓语"},
                        {"text": "a policy", "role": "object", "label": "先行词(被钩住的名词)"},
                        {"text": "which reduces traffic congestion", "role": "modifier", "label": "定语拖车(解释 policy)"},
                    ],
                    "zhTranslation": "地方当局出台了一项政策——（什么样的政策呢？）能缓解交通拥堵的政策。"
                },
                "quickCheck": {
                    "question": "在例句 “Local authorities introduced a policy which reduces traffic congestion.” 中，挂钩词 which 指代前面的哪一个词？",
                    "options": ["Local authorities", "a policy（紧挨在 which 左边的核心名词！）", "traffic congestion"],
                    "correctIndex": 1,
                    "why": "定语从句挂钩词（which/that/who）默认钩住紧挨在它前面的那个核心名词（先行词 a policy），整节车厢都在解释这项政策的作用。"
                }
            },
            {
                "slideId": "L2.1_s2",
                "badge": "核心概念 2/3",
                "headline": "三大挂钩分工明确：who 钩人，which 钩物，that 人和物通吃！",
                "explanation": "看到这三个词紧跟在一个名词后面，立刻在脑海里拉响警报——“小拖车来了！”：\n• 名词是人 + **who / that**（如 residents who commute...）\n• 名词是物/概念 + **which / that**（如 emissions which pollute...）\n• 名词是地点 + **where**（如 habitats where birds nest...）",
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
                    "question": "想在写作里表达“排放有毒尾气的工厂”，空格该用哪个挂钩词？“factories ______ release toxic emissions”",
                    "options": [
                        "who（who 只能钩人，factories 是物）",
                        "which 或 that（先行词 factories 是物，后面缺主语，用 which/that 完美钩住！）",
                        "where"
                    ],
                    "correctIndex": 1,
                    "why": "factories（工厂）属于事物，且从句里紧跟动词 release 缺少主语，用 which 或 that 最标准。"
                }
            },
            {
                "slideId": "L2.1_s3",
                "badge": "考场必杀 3/3",
                "headline": "最凶险的位置：主语后面直接挂拖车，别把车厢里的动词当成真谓语！",
                "explanation": "当小拖车挂在句尾宾语后面时很好懂；但剑桥阅读最爱把拖车直接挂在【句首主语】后面！这时句子里会出现【两个动词】：第一个动词被关在 who/which 拖车里，**第二个动词才是整句话真正的谓语发动机**！括起拖车，真谓语立刻现形！",
                "visualExample": {
                    "sentence": "Urban residents who live near busy highways suffer from air pollution.",
                    "highlights": [
                        {"text": "Urban residents", "role": "subject", "label": "整句真主语"},
                        {"text": "who live near busy highways", "role": "modifier", "label": "定语拖车(括号跳过!)"},
                        {"text": "suffer", "role": "verb", "label": "整句真谓语!"},
                        {"text": "from air pollution", "role": "object", "label": "承受的结果"},
                    ],
                    "zhTranslation": "（住在繁忙高速公路附近的）城市居民饱受空气污染之苦。[主干：Urban residents suffer from air pollution.]"
                },
                "quickCheck": {
                    "question": "在句子 “Vehicles that burn diesel fuel produce harmful emissions.” 中，整句话真正的【主句谓语动词】是哪个？",
                    "options": [
                        "burn（它被关在 that burn diesel fuel 拖车里修饰 Vehicles！）",
                        "produce（跳过 that...fuel 拖车后的第二个动词，才是主句真谓语！）",
                        "diesel"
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
                "morphemeTip": "e(向外) + miss(发送/排出) + ion(名词) ➔ 排向空气中的废气 ➔ 排放物（环保题常考复数 emissions）",
                "phonetic": "/ɪˈmɪʃn/",
                "pos": "n.",
                "zh": "排放物，尾气，气体排放"
            },
            {
                "word": "pollution",
                "syllables": ["pol", "lu", "tion"],
                "morphemeTip": "pollut(弄脏/污染 pollute) + ion(名词尾巴) ➔ 污染（牢记不可数，绝不加 s！）",
                "phonetic": "/pəˈluːʃn/",
                "pos": "n.",
                "zh": "污染（不可数名词）"
            },
            {
                "word": "congestion",
                "syllables": ["con", "ges", "tion"],
                "morphemeTip": "con(全挤在一起) + gest(搬运/堆积) + ion ➔ 车全堵成一锅粥 ➔ 交通拥堵（高级替换 traffic jam）",
                "phonetic": "/kənˈdʒestʃən/",
                "pos": "n.",
                "zh": "（交通）拥堵，塞车（不可数）"
            },
            {
                "word": "authority",
                "syllables": ["au", "thor", "i", "ty"],
                "morphemeTip": "author(拍板制定规则者) + ity ➔ 官方管理机构、当局（写作常写 local authorities 替代 government）",
                "phonetic": "/ɔːˈθɒrəti/",
                "pos": "n.",
                "zh": "当局，官方机构；权威"
            },
            {
                "word": "policy",
                "syllables": ["pol", "i", "cy"],
                "morphemeTip": "polic(城邦治理，同源 police) + y ➔ 政府治理城市的方针政策（复数 policies）",
                "phonetic": "/ˈpɒləsi/",
                "pos": "n.",
                "zh": "政策，方针"
            },
            {
                "word": "habitat",
                "syllables": ["hab", "i", "tat"],
                "morphemeTip": "habit(居住栖息) + at ➔ 野生动植物世代栖息的自然家园 ➔ 栖息地",
                "phonetic": "/ˈhæbɪtæt/",
                "pos": "n.",
                "zh": "（动植物的）栖息地"
            },
            {
                "word": "preserve",
                "syllables": ["pre", "serve"],
                "morphemeTip": "pre(提前在破坏发生前) + serve(守护保持) ➔ 原汁原味守护好生态或古迹 ➔ 保护、保存",
                "phonetic": "/prɪˈzɜːv/",
                "pos": "v.",
                "zh": "保护，维护，保存"
            }
        ],
        "microReading": {
            "title": "Clean Air Zones & Urban Wildlife（城市低排放区与生态保护新政）",
            "segments": [
                {"text": "City", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "authorities", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "authority"},
                {"text": "that manage crowded capitals", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "have launched", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a transport", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "policy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "policy"},
                {"text": "which limits severe road", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "congestion.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "congestion"},
                {"text": "Older trucks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "which release toxic", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "emissions", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "emission"},
                {"text": "now pay", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daily charges", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "in central zones.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "urban", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "residents", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "resident"},
                {"text": "who cycle to work", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "experience", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far less air", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pollution,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "pollution"},
                {"text": "and", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "suburban parks", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "successfully", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "preserve", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "preserve"},
                {"text": "natural wetland", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "habitats", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "habitat"},
                {"text": "that support wild birds.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "管理拥挤首都的城市当局推出了一项能限制严重道路拥堵的交通政策。排放有毒尾气的旧卡车如今在中心城区需缴纳每日费用。因此，骑车上班的城市居民遭遇的空气污染大幅减少，城郊公园也成功保护了养育野生鸟类的天然湿地栖息地。",
            "comprehensionCheck": {
                "question": "开启【拆解句子主干】思维，看短文第二句 “Older trucks which release toxic emissions now pay daily charges...”，旧卡车（Older trucks）真正发出的主句核心动作是什么？",
                "options": [
                    "pay（缴纳每日费用——which release toxic emissions 只是修饰哪类旧卡车的定语拖车！）",
                    "release（排放有毒尾气是主句唯一谓语）",
                    "limit（限制拥堵）"
                ],
                "correctIndex": 0,
                "explanation": "把定语从句 “[which release toxic emissions]” 括起来折叠后，主句脊椎骨瞬间浮现：Older trucks now pay daily charges（旧卡车如今需缴纳每日费用）。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "括起 who 定语从句小拖车！点击找出整句话真正的【主句核心主语】和【主句谓语动词】（千万别点从句里的动词，共点选 2 个词）：",
                "tokens": ["Local", "residents", "who", "commute", "along", "crowded", "highways", "demand", "cleaner", "buses."],
                "targetIndices": [1, 7],
                "explanation": "who commute along crowded highways 整串都是挂在 residents 后面的定语拖车！跳过拖车后，真正的主句主谓是 residents（居民们）+ demand（要求）。"
            },
            {
                "kind": "svo_spotter",
                "prompt": "找先行词微练：点击指出句中挂钩词 “which” 到底在修饰前面哪一个【核心名词】（点选 1 个词）：",
                "tokens": ["Municipal", "authorities", "approved", "strict", "policies", "which", "curb", "carbon", "emissions."],
                "targetIndices": [4],
                "explanation": "which 紧跟在名词 policies（政策）后面，整串 which curb carbon emissions（遏制碳排放的）都是在补充说明 policies！"
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 定语从句 先行词 拆解", "英语 which that who 定语从句零基础"]
    },

    {
        "lessonId": "L2.2",
        "stageId": "stage_2",
        "order": 8,
        "skillTag": "grammar_vocab",
        "title": "雅思第一黄金逻辑：Although / While 让步转折重心法则",
        "subtitle": "为什么逗号后面的主句 B 永远是阅读主旨题答案与大作文核心立场？",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.2_s1",
                "badge": "核心概念 1/3",
                "headline": "第一铁律：有 Although / While，后面绝不能再写 but！",
                "explanation": "受中文“虽然…但是…”影响，无数考生一上来就写 “Although electric cars are clean, but they are expensive ❌”——这在雅思考官眼里是直接压到 5.5 分的硬伤！英文规定一句话只能有一个连接老板：既然前半句用了 **Although / While / Even though**，逗号后面直接写干净的主句，绝不加 but！",
                "visualExample": {
                    "sentence": "Although electric buses require high initial investment, cities save maintenance costs.",
                    "highlights": [
                        {"text": "Although", "role": "signal", "label": "让步信号(绝不配 but!)"},
                        {"text": "electric buses require high initial investment,", "role": "modifier", "label": "次要让步从句(退一步)"},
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
                        "Although remote work is flexible, teamwork may suffer.（去掉多余的 but，逗号后直接立主句！）",
                        "Although remote work is flexible, however teamwork may suffer."
                    ],
                    "correctIndex": 1,
                    "why": "Although 是从属连词，本身已经把两半句连起来了，后面再加并列连词 but 就多了一个连词；选项 B 干净标准。"
                }
            },
            {
                "slideId": "L2.2_s2",
                "badge": "核心概念 2/3",
                "headline": "阅读与听力定位神器：看到 While / Although A, B ➔ 重心 100% 在【B】！",
                "explanation": "想象老板对你说：“虽然你这个月天天加班很辛苦（A），但这个方案客户还是不满意（B）。”老板真正想表达的是夸你还是让你改方案？当然是后面的 **B**！剑桥阅读考“作者核心态度”时，总爱拿前半句 A 做诱饵选项坑人——记住：**主句 B 才是作者真正的底牌！**",
                "visualExample": {
                    "sentence": "While tourism boosts local income, fragile ecosystems deteriorate rapidly.",
                    "highlights": [
                        {"text": "While tourism boosts local income,", "role": "modifier", "label": "诱饵铺垫(干扰项来源)"},
                        {"text": "fragile ecosystems", "role": "subject", "label": "★作者真正担忧的主语"},
                        {"text": "deteriorate", "role": "verb", "label": "★重心核心谓语(恶化)"},
                        {"text": "rapidly", "role": "modifier", "label": "程度副词"},
                    ],
                    "zhTranslation": "尽管旅游业能增加当地收入，脆弱的生态系统却在迅速恶化。"
                },
                "quickCheck": {
                    "question": "读完上面这句 “While tourism boosts local income, fragile ecosystems deteriorate rapidly.”，作者对当地无节制旅游业的真正态度是？",
                    "options": [
                        "大力赞扬，因为它增加了当地收入（掉进前半句 While 诱饵坑！）",
                        "担忧与警示，重心在逗号后面“脆弱生态系统正在迅速恶化”",
                        "完全中立，没有倾向"
                    ],
                    "correctIndex": 1,
                    "why": "While 放在句首意为“尽管/虽然”，只做礼貌让步；逗号后面的主句 “fragile ecosystems deteriorate rapidly” 才是作者真正要敲响的警钟！"
                }
            },
            {
                "slideId": "L2.2_s3",
                "badge": "高分进阶 3/3",
                "headline": "对比双子星：句中对比用 whereas，句间强转折用 nevertheless",
                "explanation": "除了句首的 Although / While，再记两个让阅读提速、写作升档的黄金信号词：\n1. **whereas**（然而/反观）：专门连接两个正好相反的群体对比（A 喜欢 X，whereas B 偏爱 Y）；\n2. **Nevertheless,**（然而/尽管如此）：等于高级版 However，放在第二句开头加逗号，气场瞬间拉满！",
                "visualExample": {
                    "sentence": "Older citizens prefer printed newspapers, whereas young adults rely on mobile feeds.",
                    "highlights": [
                        {"text": "Older citizens prefer printed newspapers,", "role": "modifier", "label": "对比甲方"},
                        {"text": "whereas", "role": "signal", "label": "对称强对比信号词"},
                        {"text": "young adults", "role": "subject", "label": "对比乙方主语"},
                        {"text": "rely", "role": "verb", "label": "核心动词"},
                        {"text": "on mobile feeds", "role": "object", "label": "对比乙方对象"},
                    ],
                    "zhTranslation": "年长市民偏爱纸质报纸，反观年轻人则依赖手机信息流。"
                },
                "quickCheck": {
                    "question": "小作文对比两类数据时：“法国核电占比高达 70%，______ 邻国德国更依赖风能和太阳能。” 空格填哪个词最地道？",
                    "options": ["because", "whereas（专门用于两类对象的鲜明反差对比！）", "therefore"],
                    "correctIndex": 1,
                    "why": "法国重核电 vs 德国重风光，属于典型的双边对称反差，用 whereas 连接两分句既紧凑又极具学术感。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "although",
                "syllables": ["al", "though"],
                "morphemeTip": "al(全部 all) + though(尽管) ➔ 尽管如此、虽然（铁律：用了它，后半句绝不再写 but！）",
                "phonetic": "/ɔːlˈðəʊ/",
                "pos": "conj.",
                "zh": "虽然，尽管"
            },
            {
                "word": "whereas",
                "syllables": ["where", "as"],
                "morphemeTip": "where(在…之处) + as(正如) ➔ 反观另一边则是… ➔ 然而、鉴于（小作文对比神器）",
                "phonetic": "/ˌweərˈæz/",
                "pos": "conj.",
                "zh": "然而，鉴于（用于前后对比）"
            },
            {
                "word": "nevertheless",
                "syllables": ["nev", "er", "the", "less"],
                "morphemeTip": "三词合一超好拼：never(从不) + the + less(更少) ➔ 一点也不减损转折力度 ➔ 然而、尽管如此",
                "phonetic": "/ˌnevəðəˈles/",
                "pos": "adv.",
                "zh": "然而，不过，尽管如此"
            },
            {
                "word": "investment",
                "syllables": ["in", "vest", "ment"],
                "morphemeTip": "in(投进去) + vest(资金装备) + ment(名词尾巴) ➔ 资金或精力的投入、投资",
                "phonetic": "/ɪnˈvestmənt/",
                "pos": "n.",
                "zh": "投资，投入"
            },
            {
                "word": "maintenance",
                "syllables": ["main", "te", "nance"],
                "morphemeTip": "来自动词 maintain（维持），但拼写巨坑预警：变名词时中间变成 **te**（main·te·nance），不是 tain！",
                "phonetic": "/ˈmeɪntənəns/",
                "pos": "n.",
                "zh": "维护，保养；维持"
            },
            {
                "word": "deteriorate",
                "syllables": ["de", "te", "ri", "o", "rate"],
                "morphemeTip": "de(往下掉) + terio(更差) + rate ➔ 情况一路往下滑 ➔ 恶化、变坏（阅读替换 get worse 的头号王牌）",
                "phonetic": "/dɪˈtɪəriəreɪt/",
                "pos": "v.",
                "zh": "恶化，变坏，退化"
            },
            {
                "word": "beneficial",
                "syllables": ["ben", "e", "fi", "cial"],
                "morphemeTip": "bene(好，如 benefit 好处) + ficial(形容词尾巴) ➔ 带来好处的 ➔ 有益的（替换 good 的救星！）",
                "phonetic": "/ˌbenɪˈfɪʃl/",
                "pos": "adj.",
                "zh": "有益的，有利的"
            },
            {
                "word": "initial",
                "syllables": ["in", "i", "tial"],
                "morphemeTip": "in(进入) + it(走) + ial ➔ 刚迈出第一步的 ➔ 最初的、初期的（常搭配 initial cost 初期成本）",
                "phonetic": "/ɪˈnɪʃl/",
                "pos": "adj.",
                "zh": "最初的，初期的，开始的"
            }
        ],
        "microReading": {
            "title": "Electric Buses: Short-Term Cost vs Long-Term Value（电动公交的成本与生态账本）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "although"},
                {"text": "battery buses demand substantial", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "initial", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "initial"},
                {"text": "investment,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "investment"},
                {"text": "clean public fleets", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "highly", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "beneficial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "beneficial"},
                {"text": "for crowded cities.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Diesel engines", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "need expensive mechanical", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "maintenance,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "maintenance"},
                {"text": "whereas", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "whereas"},
                {"text": "electric motors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "contain", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "far fewer moving parts.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Some critics", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "question", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "charging speed.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Nevertheless,", "grammarRole": "connector", "isTargetVocab": True, "vocabWord": "nevertheless"},
                {"text": "urban air quality", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "will", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deteriorate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "deteriorate"},
                {"text": "further", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "without zero-emission transit.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "虽然电池电动公交需要可观的初期投资，清洁公共交通车队对拥挤的城市而言依然极为有益。柴油发动机需要昂贵的机械维护，反观电动机包含的活动零件则少得多。一些批评者质疑充电速度。然而，如果没有零排放公共交通，城市空气质量将会进一步恶化。",
            "comprehensionCheck": {
                "question": "综合全文的 Although 与 Nevertheless 两大转折重心，作者对推广电动公交车的核心立场是？",
                "options": [
                    "反对推广，因为初期投资太贵且充电太慢",
                    "坚定支持推广：尽管前期投入高且有人质疑充电速度，但电动公交维护更省且能防止空气质量恶化",
                    "建议继续扩大传统柴油公交车队"
                ],
                "correctIndex": 1,
                "explanation": "首句 Although 让步完前期投入后，主句立刻亮明核心态度 “remain highly beneficial”；末句更在 Nevertheless 后强调没有它空气质量将继续恶化（deteriorate）。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "重心捕捉实战：跳过句首 While 引导的次要让步从句，点击找出代表作者真正立场的【主句核心主语】和【主句谓语动词】（共 2 个词）：",
                "tokens": ["While", "highway", "expansion", "demands", "heavy", "investment,", "rail", "networks", "prevent", "severe", "congestion."],
                "targetIndices": [7, 8],
                "explanation": "逗号前的 While highway expansion demands heavy investment 只是让步铺垫；逗号后的主句主干 networks（主语核心词）+ prevent（主句谓语）才是整句话真正的重心！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "大作文双边让步逻辑造句",
                "zhChain": ["承认：环保设施前期需要高额初期投资", "转折立主句：它能大幅削减长期维护费用", "结果：对城市可持续发展极为有益"],
                "sentenceTemplate": "[0] green facilities require high [1] investment, they reduce long-term maintenance costs and prove highly [2].",
                "wordBank": ["Although", "initial", "beneficial", "whereas", "deteriorate"],
                "expectedSlots": ["Although", "initial", "beneficial"],
                "fullModelSentence": "Although green facilities require high initial investment, they reduce long-term maintenance costs and prove highly beneficial."
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 让步转折 Although While 定位", "雅思大作文 让步段写法 避免 although but"]
    },

    {
        "lessonId": "L2.3",
        "stageId": "stage_2",
        "order": 9,
        "skillTag": "grammar_vocab",
        "title": "高分浓缩器：-ing 与 -ed 分词如何把两句话压成一句",
        "subtitle": "读懂没有 which/that 连接词的剑桥学术长句，一秒分清主动 -ing 与被动 -ed 挂件",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.3_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么一句话里突然冒出两个 -ed？揭秘“定语从句瘦身术”！",
                "explanation": "新手读剑桥阅读最崩溃的瞬间：“The components **manufactured** in Asia **passed** the test.”——怎么还没有连词就冒出两个动词？！真相是：第一个 `manufactured in Asia` 原本是 `which were manufactured in Asia`，老外嫌 `which were` 啰嗦直接删掉了！记住：**名词后面紧跟【-ed + 介词短语】，99% 是“被…的”修饰挂件，跳过它，后面那个才是真谓语！**",
                "visualExample": {
                    "sentence": "Electronic components manufactured in automated plants require strict inspection.",
                    "highlights": [
                        {"text": "Electronic components", "role": "subject", "label": "整句真主语"},
                        {"text": "manufactured in automated plants", "role": "modifier", "label": "-ed 被动挂件(被工厂制造的)"},
                        {"text": "require", "role": "verb", "label": "★整句唯一真谓语!"},
                        {"text": "strict inspection", "role": "object", "label": "宾语"},
                    ],
                    "zhTranslation": "（在自动化工厂里被制造出来的）电子零件需要经过严格检验。"
                },
                "quickCheck": {
                    "question": "读句子 “Products designed by innovative engineers attract global buyers.” 谁才是整句话真正的【主干谓语动词】？",
                    "options": [
                        "designed（如果它是真谓语，那后面的 attract 就悬空没主语了！）",
                        "attract（designed by innovative engineers 是修饰 Products 的“被…设计的”挂件，attract 才是真谓语！）",
                        "innovative"
                    ],
                    "correctIndex": 1,
                    "why": "designed by... = which are designed by...（由创新工程师设计的产品），把这串被动分词挂件括起来，主干就是 Products attract global buyers！"
                }
            },
            {
                "slideId": "L2.3_s2",
                "badge": "核心概念 2/3",
                "headline": "-ing 主动 vs -ed 被动一秒口诀：看前面的名词是“自己干”还是“被别人干”！",
                "explanation": "同样是删掉 `who/which + be` 浓缩出来的后置挂件，到底用 `-ing` 还是 `-ed`？只需问自己一句：前面那个名词跟这个动作是什么关系？\n• 名词**自己主动发出动作** ➔ 用 **`-ing`**（如 `factories using clean energy` 使用清洁能源的工厂）\n• 名词**被动承受动作** ➔ 用 **`-ed`**（如 `energy generated by wind` 被风力发出来的能源）",
                "visualExample": {
                    "sentence": "Companies adopting innovative software boost workforce productivity.",
                    "highlights": [
                        {"text": "Companies", "role": "subject", "label": "真主语(主动采用)"},
                        {"text": "adopting innovative software", "role": "modifier", "label": "-ing 主动挂件(采用软件的)"},
                        {"text": "boost", "role": "verb", "label": "真谓语(提升)"},
                        {"text": "workforce productivity", "role": "object", "label": "宾语(员工生产力)"},
                    ],
                    "zhTranslation": "（主动采用创新软件的）公司提升了员工生产力。"
                },
                "quickCheck": {
                    "question": "想表达“由智能机器人组装的汽车”，空格该填哪个分词形式？“cars ______ by smart robots”",
                    "options": [
                        "assembling（汽车自己组装别人？）",
                        "assembled（汽车是“被机器人组装”，被动承受动作 + by 信号，必用 -ed 分词！）",
                        "assemble"
                    ],
                    "correctIndex": 1,
                    "why": "汽车（cars）与组装（assemble）是被动关系，且后面有明显的被动标志词 by smart robots，果断用过去分词 assembled。"
                }
            },
            {
                "slideId": "L2.3_s3",
                "badge": "写作提分 3/3",
                "headline": "句尾 “, doing...” 结果伴随挂件：大作文不写啰嗦短句的秘密武器",
                "explanation": "写完一个完整主句后，如果你想顺便说出“这件事情自然带来的好结果/坏影响”，不用另起一句写 “And this improves...”，直接在句尾打个逗号加 **`,从而 doing...`**（如 `, eliminating human errors.` / `, boosting overall efficiency.`），考官看到立刻给你勾选“复杂句式运用娴熟”！",
                "visualExample": {
                    "sentence": "Factories automate assembly lines, eliminating repetitive manual tasks.",
                    "highlights": [
                        {"text": "Factories", "role": "subject", "label": "主语"},
                        {"text": "automate", "role": "verb", "label": "核心动词"},
                        {"text": "assembly lines,", "role": "object", "label": "宾语"},
                        {"text": "eliminating repetitive manual tasks", "role": "modifier", "label": ", doing 自然结果状语"},
                    ],
                    "zhTranslation": "工厂使流水线实现自动化，从而消除了重复性的体力任务。"
                },
                "quickCheck": {
                    "question": "用句尾分词升级句子：“Cities expand metro lines, ______ road congestion.”（从而缓解了道路拥堵），该填哪个？",
                    "options": [
                        "reduce（逗号不能直接连接两个独立谓语动词！）",
                        "reduced",
                        "reducing（逗号后用 -ing 分词作自然结果状语，表示前面扩建地铁这件事主动带来的结果！）"
                    ],
                    "correctIndex": 2,
                    "why": "英文严禁仅靠一个逗号连接两个完整谓语（逗号拼接错误）；改成 reducing 后变成非谓语伴随结果挂件，既地道又高级！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "automate",
                "syllables": ["au", "to", "mate"],
                "morphemeTip": "auto(自动，如汽车 automobile) + mate(动词化) ➔ 使生产流程实现自动化",
                "phonetic": "/ˈɔːtəmeɪt/",
                "pos": "v.",
                "zh": "使自动化"
            },
            {
                "word": "efficiency",
                "syllables": ["ef", "fi", "cien", "cy"],
                "morphemeTip": "ef(出成果) + fic(做) + iency(名词尾巴) ➔ 花最少时间做出最多成果 ➔ 效率",
                "phonetic": "/ɪˈfɪʃnsi/",
                "pos": "n.",
                "zh": "效率，效能"
            },
            {
                "word": "productivity",
                "syllables": ["pro", "duc", "tiv", "i", "ty"],
                "morphemeTip": "product(产出产品) + iv + ity(名词尾巴) ➔ 单位时间的产出能力 ➔ 生产力、生产率",
                "phonetic": "/ˌprɒdʌkˈtɪvəti/",
                "pos": "n.",
                "zh": "生产力，生产率"
            },
            {
                "word": "manufacture",
                "syllables": ["man", "u", "fac", "ture"],
                "morphemeTip": "manu(手 manual) + fact(制作 factory) + ure ➔ 工业化批量制造、生产",
                "phonetic": "/ˌmænjuˈfæktʃə(r)/",
                "pos": "v.",
                "zh": "（大规模）制造，生产（亦可作 n.）"
            },
            {
                "word": "component",
                "syllables": ["com", "po", "nent"],
                "morphemeTip": "com(共同) + pon(放置组合) + ent ➔ 组装成整机的各个零部件、组成部分",
                "phonetic": "/kəmˈpəʊnənt/",
                "pos": "n.",
                "zh": "零部件，组成部分，要素"
            },
            {
                "word": "innovative",
                "syllables": ["in", "no", "va", "tive"],
                "morphemeTip": "in(进入) + nov(全新 novel) + ative(形容词尾巴) ➔ 推陈出新的 ➔ 创新的、革新的",
                "phonetic": "/ˈɪnəveɪtɪv/",
                "pos": "adj.",
                "zh": "创新的，采用新方法的"
            },
            {
                "word": "workforce",
                "syllables": ["work", "force"],
                "morphemeTip": "work(工作) + force(力量/队伍) ➔ 一家企业或一个国家的全体员工、劳动力大军",
                "phonetic": "/ˈwɜːkfɔːs/",
                "pos": "n.",
                "zh": "劳动力，全体员工"
            },
            {
                "word": "eliminate",
                "syllables": ["e", "lim", "i", "nate"],
                "morphemeTip": "e(向外踢出) + limin(门槛界限 limit) + ate ➔ 彻底扫出门槛之外 ➔ 消除、剔除",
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
                {"text": "strict global standards.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Enterprises", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "using", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "innovative", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "innovative"},
                {"text": "sensors", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "automate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "automate"},
                {"text": "dangerous assembly lines,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "eliminating", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "eliminate"},
                {"text": "costly human errors.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Consequently,", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "operational", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "efficiency", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "efficiency"},
                {"text": "rises", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sharply,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "training programs", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "organized by senior engineers", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "help", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the existing", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "workforce", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "workforce"},
                {"text": "achieve higher", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "productivity", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "productivity"},
                {"text": "across every workshop.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在现代机器人制造厂里生产出的精密零部件符合严格的全球标准。使用创新传感器的企业能够使危险的装配流水线实现自动化，从而消除代价高昂的人为失误。因此，运营效率大幅上升，同时由资深工程师组织的培训项目也帮助现有员工队伍在各个车间实现更高的生产力。",
            "comprehensionCheck": {
                "question": "在短文第一句 “Precision components manufactured in modern robotics plants meet strict global standards.” 中，谁才是真正的谓语动词？",
                "options": [
                    "manufactured（被制造出来的）",
                    "meet（满足/符合——manufactured in... 只是修饰 components 的 -ed 被动分词挂件！）",
                    "robotics"
                ],
                "correctIndex": 1,
                "explanation": "manufactured in modern robotics plants 是后置被动分词短语（= which are manufactured...），用来修饰前面的 components；整句主干是 Precision components meet strict global standards！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "火眼金睛识破 -ed 与 -ing 双挂件！在下面 12 词无连词长句中，点击揪出唯一真正的【主干谓语动词】（只点选 1 个词）：",
                "tokens": ["Software", "developed", "by", "engineers", "working", "in", "Berlin", "improves", "factory", "efficiency."],
                "targetIndices": [7],
                "explanation": "developed by engineers（被工程师开发的）是 -ed 被动挂件，working in Berlin（在柏林工作的）是 -ing 主动挂件；两个挂件全剥掉后，主干是 Software improves factory efficiency！"
            },
            {
                "kind": "causal_chain_builder",
                "theme": "科技自动化高分分词浓缩句",
                "zhChain": ["企业引进由本土团队研发的创新系统", "自动处理繁琐的数据录入流程", "从而消除人为失误并提升整体生产力"],
                "sentenceTemplate": "Firms adopt [0] systems designed by local teams, [1] manual errors and boosting [2].",
                "wordBank": ["innovative", "eliminating", "productivity", "eliminate", "manufactured"],
                "expectedSlots": ["innovative", "eliminating", "productivity"],
                "fullModelSentence": "Firms adopt innovative systems designed by local teams, eliminating manual errors and boosting productivity."
            }
        ],
        "optionalSearchKeywords": ["雅思阅读 过去分词 后置定语 拆解", "雅思写作 分词作伴随状语 提分句型"]
    },

    {
        "lessonId": "L2.4",
        "stageId": "stage_2",
        "order": 10,
        "skillTag": "grammar_vocab",
        "title": "客观学术腔的秘密：被动语态与 It is...that 形式主语",
        "subtitle": "戒掉满篇 I think / People say 大白话，学会剑桥考官偏爱的客观科研表达",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.4_s1",
                "badge": "核心概念 1/3",
                "headline": "为什么剑桥文章很少出现“我们/人们”？被动语态让观点瞬间变客观！",
                "explanation": "口语聊天可以说 “Scientists did a survey and found solid evidence.”，但学术阅读和雅思写作更关心【实验本身和结果】，而不是谁去做的！只需把受事对象提到前面，套上公式 **【be 动词（is / are / was / were / has been）+ 过去分词 (-ed)】**，大白话瞬间升级为地道剑桥学术腔！",
                "visualExample": {
                    "sentence": "Controlled experiments were conducted in a university laboratory.",
                    "highlights": [
                        {"text": "Controlled experiments", "role": "subject", "label": "承受动作的主语(实验)"},
                        {"text": "were conducted", "role": "verb", "label": "被动谓语(被实施)"},
                        {"text": "in a university laboratory", "role": "modifier", "label": "地点挂件"},
                    ],
                    "zhTranslation": "对照实验在一所大学实验室里进行（字面：被实施）。"
                },
                "quickCheck": {
                    "question": "小作文流程图写“废玻璃首先在工厂里被分类和清洗”，下面哪一句被动语态完全正确？",
                    "options": [
                        "Waste glass first sorts and cleans in the plant.",
                        "Waste glass is first sorted and cleaned in the plant.（glass 不可数单数 + is sorted and cleaned 被分类和清洗！）",
                        "Workers are sorted waste glass in the plant."
                    ],
                    "correctIndex": 1,
                    "why": "废玻璃（waste glass）不会自己去分类别人，它是“被分类、被清洗”，因此必须用 be + 过去分词（is sorted and cleaned）。"
                }
            },
            {
                "slideId": "L2.4_s2",
                "badge": "核心概念 2/3",
                "headline": "告别 Many people think：万能学术开场白 It is + 被动词 + that...",
                "explanation": "如果一句话的主语是一整条观点（比如“长期睡眠不足会损害记忆力这件事已被广泛公认”），把长长的 `That...` 放句首会极度笨重。英文派出了“假替身” **It** 先占住句首主语位，把真正的主语从句甩到 **that** 后面！背熟这组黄金句壳，大作文开头段直接起飞：\n• **It is widely acknowledged that...**（人们普遍公认…）\n• **It has been demonstrated that...**（已有研究证实…）",
                "visualExample": {
                    "sentence": "It is widely acknowledged that early childhood education shapes lifelong habits.",
                    "highlights": [
                        {"text": "It", "role": "signal", "label": "形式假主语(占位替身)"},
                        {"text": "is widely acknowledged", "role": "verb", "label": "客观被动框架(人们普遍公认)"},
                        {"text": "that early childhood education shapes lifelong habits", "role": "subject", "label": "★真正的核心内容从句"},
                    ],
                    "zhTranslation": "人们普遍公认，幼儿早期教育塑造终身习惯。"
                },
                "quickCheck": {
                    "question": "在阅读中看到 “It is frequently argued by economists that...”，读懂整句核心观点的最快做法是？",
                    "options": [
                        "死抠第一个词 It 指代前文哪件具体物品",
                        "一眼认出 It is...that 是客观引出观点的壳子，目光直接跳到 that 后面抓真正的主谓宾核心命题！",
                        "把 that 后面的内容当成无关挂件删掉"
                    ],
                    "correctIndex": 1,
                    "why": "这种句型里的 It 并不指代前文某件物品，只是给后面的 that 从句占位置的假替身；真正的营养 100% 在 that 引导的完整分句里！"
                }
            },
            {
                "slideId": "L2.4_s3",
                "badge": "考场避坑 3/3",
                "headline": "学术铁律：evidence（证据）不可数，且不及物动词绝无被动！",
                "explanation": "升级学术腔时千万避开两个高频雷区：\n1. **evidence（证据 / 依据）** 是纯正的【不可数名词】！绝对不能写 `an evidence` 或 `evidences`，想说“大量有力证据”要写 `abundant / significant evidence`；\n2. 像 `happen / occur（发生）`、`disappear（消失）`、`deteriorate（恶化）` 这类自己发生变化的词，**永远没有被动语态**（严禁写 `was happened ❌`）！",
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
                    "question": "下面哪一句是符合剑桥学术规范的零语病表达？",
                    "options": [
                        "Many evidences were happened in the laboratory.",
                        "Clear evidence was collected to test the hypothesis.（evidence 不可数配单数 was collected，完美无瑕！）",
                        "An evidence demonstrates the hypothesis."
                    ],
                    "correctIndex": 1,
                    "why": "evidence 不可数，既不能加 an 也不能加 s，搭配单数被动谓语 was collected（被收集来检验假说）最纯正地道。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "acknowledge",
                "syllables": ["ac", "knowl", "edge"],
                "morphemeTip": "ac(去) + knowledge(知识/知晓) ➔ 公开知晓并认可 ➔ 承认、公认（写作王牌：It is widely acknowledged that...）",
                "phonetic": "/əkˈnɒlɪdʒ/",
                "pos": "v.",
                "zh": "承认，公认；致谢"
            },
            {
                "word": "conduct",
                "syllables": ["con", "duct"],
                "morphemeTip": "con(共同组织) + duct(引导带领) ➔ 组织开展（实验、调查、研究）➔ 黄金搭配 conduct research / surveys",
                "phonetic": "/kənˈdʌkt/",
                "pos": "v.",
                "zh": "实施，进行（实验或调查）"
            },
            {
                "word": "analyze",
                "syllables": ["an", "a", "lyze"],
                "morphemeTip": "ana(拆散开) + lyze(解开松开) ➔ 把复杂数据一层层剖析开 ➔ 分析（英式亦拼作 analyse）",
                "phonetic": "/ˈænəlaɪz/",
                "pos": "v.",
                "zh": "分析，剖析"
            },
            {
                "word": "demonstrate",
                "syllables": ["dem", "on", "strate"],
                "morphemeTip": "de + monstr(展示给众人看，同源 monitor) + ate ➔ 用铁证展示并证明（高级替换 show / prove）",
                "phonetic": "/ˈdemənstreɪt/",
                "pos": "v.",
                "zh": "证明，证实；演示"
            },
            {
                "word": "evidence",
                "syllables": ["ev", "i", "dence"],
                "morphemeTip": "e(出来) + vid(看见 video) + ence(名词) ➔ 摆在眼前看得见的凭据 ➔ 证据（牢记：不可数名词，零复数！）",
                "phonetic": "/ˈevɪdəns/",
                "pos": "n.",
                "zh": "证据，根据（不可数名词）"
            },
            {
                "word": "hypothesis",
                "syllables": ["hy", "poth", "e", "sis"],
                "morphemeTip": "hypo(在下面垫底) + thesis(论点论文) ➔ 实验验证前先立下的“科学假说、假设”（Part 3/阅读科研必考词）",
                "phonetic": "/haɪˈpɒθəsɪs/",
                "pos": "n.",
                "zh": "假说，假设，前提"
            },
            {
                "word": "laboratory",
                "syllables": ["la", "bor", "a", "to", "ry"],
                "morphemeTip": "labor(动手做实验劳动) + atory(场所尾巴) ➔ 科学家做实验的场所 ➔ 实验室（口语简称 lab，正式听写拼全称！）",
                "phonetic": "/ləˈbɒrətri/",
                "pos": "n.",
                "zh": "实验室"
            },
            {
                "word": "significant",
                "syllables": ["sig", "nif", "i", "cant"],
                "morphemeTip": "sign(标志信号) + ific + ant ➔ 有明显标志性变化的 ➔ 显著的、重大的（小作文和大作文替换 big/important 必背！）",
                "phonetic": "/sɪɡˈnɪfɪkənt/",
                "pos": "adj.",
                "zh": "显著的，重大的，有意义的"
            }
        ],
        "microReading": {
            "title": "Sleep Deprivation Research Findings（睡眠剥夺与认知能力实验室报告）",
            "segments": [
                {"text": "It is widely", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "acknowledged", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "acknowledge"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "sufficient rest", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "protects", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "brain health.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "To test", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a clinical", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "hypothesis,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "hypothesis"},
                {"text": "three memory trials", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "conducted", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "conduct"},
                {"text": "in a university", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "laboratory.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "laboratory"},
                {"text": "After brain scans", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "were", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "analyzed", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "analyze"},
                {"text": "by neurologists,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "significant", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "significant"},
                {"text": "evidence", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "evidence"},
                {"text": "was obtained.", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "The results", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "clearly", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "demonstrate", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "demonstrate"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "late-night screen habits", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reduce", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "daytime concentration.", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "人们普遍公认，充足的休息能保护大脑健康。为了验证一项临床假说，研究人员在一所大学实验室里进行了三次记忆测试。在脑部扫描结果由神经科专家分析之后，获得了显著有力的证据。研究结果清晰地证明，深夜看屏幕的习惯会降低白天的注意力。",
            "comprehensionCheck": {
                "question": "短文中为了保持客观严谨的科研语体，是如何表达“在大学实验室做了三次记忆测试”的？",
                "options": [
                    "We did three memory trials in a lab.",
                    "Three memory trials were conducted in a university laboratory.（采用被动语态 were conducted 突出实验本身！）",
                    "A clinical hypothesis conducted three trials."
                ],
                "correctIndex": 1,
                "explanation": "原文采用标准学术被动句 “three memory trials were conducted in a university laboratory”，既客观严谨又避免了口语化人称。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "causal_chain_builder",
                "theme": "口语大白话一键升级剑桥客观学术腔",
                "zhChain": ["把 Many people think 升级为形式主语客观句壳", "把 Scientists did surveys 升级为被动语态", "用确凿证据证明显著效果"],
                "sentenceTemplate": "It is widely [0] that regular reading benefits children, after national surveys were [1] and [2] evidence was gathered.",
                "wordBank": ["acknowledged", "conducted", "significant", "acknowledge", "evidences"],
                "expectedSlots": ["acknowledged", "conducted", "significant"],
                "fullModelSentence": "It is widely acknowledged that regular reading benefits children, after national surveys were conducted and significant evidence was gathered."
            },
            {
                "kind": "svo_spotter",
                "prompt": "穿透形式主语外壳！在 “It is widely acknowledged that...” 句型中，点击找出 that 从句内部真正讲述事实的【核心主语名词】与【谓语动词】（共 2 个词）：",
                "tokens": ["It", "is", "widely", "acknowledged", "that", "balanced", "diets", "prevent", "chronic", "illness."],
                "targetIndices": [6, 7],
                "explanation": "It is widely acknowledged that 是引出观点的客观句壳；that 后面真正的核心事实主干是 diets（核心主语）+ prevent（核心谓语动词）！"
            }
        ],
        "optionalSearchKeywords": ["雅思写作 被动语态 形式主语 It is widely acknowledged", "雅思流程图 被动语态 衔接"]
    },

    {
        "lessonId": "L2.5",
        "stageId": "stage_2",
        "order": 11,
        "skillTag": "listening",
        "title": "生存场景（一）租房与校园：押金水电词包与不可数零复数铁律",
        "subtitle": "攻克 Part 1/3 必考租房迎新词汇，死记 equipment / furniture / luggage 永不加 -s",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.5_s1",
                "badge": "考场红线 1/3",
                "headline": "多写一个 s 直接 0 分！听力四大“永远不可数”天王",
                "explanation": "中文说“三件行李、两套设备、好多家具”，听起来全像可数复数——但在英文里，下面这四大听力高频词属于【抽象总称不可数名词】！请刻进 DNA：**accommodation（住宿）、equipment（设备）、furniture（家具）、luggage / baggage（行李）**——它们前面永远不能加 `a/an`，尾巴永远不能加 `-s`！",
                "visualExample": {
                    "sentence": "The landlord provides new furniture and kitchen equipment, plus storage for heavy luggage.",
                    "highlights": [
                        {"text": "The landlord", "role": "subject", "label": "房东(主语)"},
                        {"text": "provides", "role": "verb", "label": "提供"},
                        {"text": "new furniture", "role": "signal", "label": "不可数! 严禁加 s"},
                        {"text": "kitchen equipment", "role": "signal", "label": "不可数! 严禁加 s"},
                        {"text": "heavy luggage", "role": "signal", "label": "不可数! 双写 g 零复数"},
                    ],
                    "zhTranslation": "房东提供全新家具和厨房设备，外加大件行李储物间。"
                },
                "quickCheck": {
                    "question": "听力填空卷面印着 “Students can store extra ______ in the basement.” 录音说 “extra luggage”，下面哪个写法能得分？",
                    "options": [
                        "luggages（画蛇添足加了 s，直接判 0 分！）",
                        "a luggage（不可数名词前乱加 a，0 分！）",
                        "luggage（双写 g，零复数，一分稳拿！）"
                    ],
                    "correctIndex": 2,
                    "why": "luggage 是听力必考不可数名词，无论有多少件行李，永远只写原形 luggage！"
                }
            },
            {
                "slideId": "L2.5_s2",
                "badge": "场景词库 2/3",
                "headline": "Part 1 校外租房（Renting）高频必考关系网",
                "explanation": "Part 1 十场考试有四场跟住宿租房有关！把这套角色和账单词一次理顺：\n• **房东 `landlord` / 房东太太 `landlady`** ⇄ **租客 `tenant`**\n• **水电燃气账单 `utilities` / `bills`**（如果录音说 rent includes water and electricity，即包水电）\n• **带全套家具的 `furnished`** vs 不带家具的 `unfurnished`",
                "visualExample": {
                    "sentence": "Each tenant signs a contract with the landlord before moving furniture inside.",
                    "highlights": [
                        {"text": "Each tenant", "role": "subject", "label": "每位租客"},
                        {"text": "signs", "role": "verb", "label": "签署"},
                        {"text": "a contract", "role": "object", "label": "租房合同"},
                        {"text": "with the landlord", "role": "modifier", "label": "与房东"},
                    ],
                    "zhTranslation": "每位租客在把家具搬进去之前，都要与房东签订合同。"
                },
                "quickCheck": {
                    "question": "听力题干问 “Who repairs broken heating in the flat?” 录音里房客说 “The owner of the house fixes it free of charge.” 对应哪个一词答案？",
                    "options": ["tenant（租客）", "landlord（房东 = owner of the house！）", "advisor"],
                    "correctIndex": 1,
                    "why": "owner of the house（房屋主人）正是房东 landlord 的经典同义解释；tenant 是租房子住的人，别把角色搞反！"
                }
            },
            {
                "slideId": "L2.5_s3",
                "badge": "场景词库 3/3",
                "headline": "Part 1/3 大学迎新与赶论文（Campus & Essay）生存包",
                "explanation": "进入校园与 Part 3 师生讨论场景，这三个词出现频率极高：\n1. **orientation**（新生迎新周/入学说明会，帮新生熟悉图书馆和选课）；\n2. **deadline**（论文或申请的最后截止期限，严格合写成一个词，中间无空格！）；\n3. **extension**（因生病等特殊原因向导师申请“论文延期提交”，ask for an extension）。",
                "visualExample": {
                    "sentence": "During orientation, tutors explain how to request an extension before the essay deadline.",
                    "highlights": [
                        {"text": "During orientation,", "role": "modifier", "label": "迎新周期间"},
                        {"text": "tutors", "role": "subject", "label": "导师"},
                        {"text": "explain", "role": "verb", "label": "讲解"},
                        {"text": "an extension", "role": "object", "label": "延期申请(配冠词 an)"},
                        {"text": "before the essay deadline", "role": "modifier", "label": "论文截止期前"},
                    ],
                    "zhTranslation": "在迎新周期间，导师会讲解如何在论文截止日期前申请延期。"
                },
                "quickCheck": {
                    "question": "Part 3 对话里学生感冒发烧写不完报告，去问教授能不能晚三天交，他是在申请什么？",
                    "options": [
                        "an orientation（迎新会）",
                        "an extension（延期宽限——注意元音开头配冠词 an！）",
                        "a landlord"
                    ],
                    "correctIndex": 1,
                    "why": "推迟截止期晚交作业在英文学术场景里固定叫 ask for / grant an extension。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "tenant",
                "syllables": ["ten", "ant"],
                "morphemeTip": "ten(持有占有) + ant(表示人) ➔ 付房租暂住使用房屋的人 ➔ 租客、房客",
                "phonetic": "/ˈtenənt/",
                "pos": "n.",
                "zh": "租客，房客，承租人"
            },
            {
                "word": "landlord",
                "syllables": ["land", "lord"],
                "morphemeTip": "land(土地房产) + lord(主人领主) ➔ 房产的主人 ➔ 房东（合成词合写，无空格！）",
                "phonetic": "/ˈlændlɔːd/",
                "pos": "n.",
                "zh": "房东"
            },
            {
                "word": "furniture",
                "syllables": ["fur", "ni", "ture"],
                "morphemeTip": "furni(配备 furnish) + ture(名词尾巴) ➔ 屋里配齐的桌椅床柜总称 ➔ 家具（铁律：不可数，永不加 s！）",
                "phonetic": "/ˈfɜːnɪtʃə(r)/",
                "pos": "n.",
                "zh": "家具（不可数名词）"
            },
            {
                "word": "equipment",
                "syllables": ["e", "quip", "ment"],
                "morphemeTip": "equip(装备配备) + ment(名词尾巴) ➔ 实验室、健身房或厨房的器材设备（铁律：不可数，永不加 s！）",
                "phonetic": "/ɪˈkwɪpmənt/",
                "pos": "n.",
                "zh": "设备，器材（不可数名词）"
            },
            {
                "word": "luggage",
                "syllables": ["lug", "gage"],
                "morphemeTip": "lug(用力拖拉行李箱) + gage ➔ 出门拖着走的行李总称（双写 g，且不可数永不加 s！）",
                "phonetic": "/ˈlʌɡɪdʒ/",
                "pos": "n.",
                "zh": "行李（不可数名词）"
            },
            {
                "word": "orientation",
                "syllables": ["o", "ri", "en", "ta", "tion"],
                "morphemeTip": "orient(东方/找准方向) + ation ➔ 帮刚入学的萌新找准校园方向 ➔ 新生迎新培训周",
                "phonetic": "/ˌɔːriənˈteɪʃn/",
                "pos": "n.",
                "zh": "（大学新生）迎新介绍会；方向"
            },
            {
                "word": "deadline",
                "syllables": ["dead", "line"],
                "morphemeTip": "dead(死线/越过即失效) + line(界线) ➔ 最后截止日期（合成词连写，别拆成两个词！）",
                "phonetic": "/ˈdedlaɪn/",
                "pos": "n.",
                "zh": "截止日期，最后期限"
            },
            {
                "word": "extension",
                "syllables": ["ex", "ten", "sion"],
                "morphemeTip": "ex(向外) + tens(拉伸拉长) + ion ➔ 把期限往后拉长 ➔ 论文延期；电话分机号；房屋扩建（一词三考！）",
                "phonetic": "/ɪkˈstenʃn/",
                "pos": "n.",
                "zh": "延期；电话分机；扩建部分"
            }
        ],
        "microReading": {
            "title": "Off-Campus Housing & Orientation Guide（新生迎新与校外租房手册）",
            "segments": [
                {"text": "Before campus", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "orientation", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "orientation"},
                {"text": "begins,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every new", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "tenant", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "tenant"},
                {"text": "contacts", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "landlord", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "landlord"},
                {"text": "to inspect", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "bedroom", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "furniture", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "furniture"},
                {"text": "and laundry", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "equipment.", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "equipment"},
                {"text": "Students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who arrive early", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "can leave", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "heavy", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "luggage", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "luggage"},
                {"text": "in the reception hall.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "During academic terms,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "learners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "must respect", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "each project", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "deadline,", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "deadline"},
                {"text": "unless", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a medical", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "extension", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "extension"},
                {"text": "is approved", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "by their department.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在校园迎新周开始之前，每位新租客都会联系房东，检查卧室家具和洗衣设备。提前抵达的学生可以把沉重的行李寄存在接待大厅。在学期期间，学生必须遵守每个项目的截止日期，除非因病延期获得了院系批准。",
            "comprehensionCheck": {
                "question": "仔细观察短文第一、二句中的 furniture、equipment 和 luggage 三个词，它们在语法形式上有什么共同点？",
                "options": [
                    "前面都加了不定冠词 a",
                    "全部采用不可数单数原形，词尾一个 s 都没有加！",
                    "全部变成了复数形式"
                ],
                "correctIndex": 1,
                "explanation": "furniture（家具）、equipment（设备）、luggage（行李）同属雅思听力核心不可数名词，文中全部使用零复数原形。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【不可数红线预警】空前有 all fitness（所有健身器材），但“设备/器材”在英文里绝对不可数，千万别手抖加 s！",
                "contextBefore": "Rent includes free access to all fitness",
                "contextAfter": "in the ground-floor gym.",
                "answers": ["equipment"],
                "speakText": "Rent includes free access to all fitness equipment in the ground-floor gym."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【合成词拼写】空前有 the Friday（周五的最后期限），注意“截止日期”是一个完整的连写单词，中间不加空格：",
                "contextBefore": "You must upload your housing form before the Friday",
                "contextAfter": "at five o'clock.",
                "answers": ["deadline"],
                "speakText": "You must upload your housing form before the Friday deadline at five o'clock."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 租房场景 高频词 不可数名词", "雅思听力 Part3 选课论文 deadline extension"]
    },

    {
        "lessonId": "L2.6",
        "stageId": "stage_2",
        "order": 12,
        "skillTag": "listening",
        "title": "生存场景（二）医疗与旅游：识破 but / actually 转折自我修正陷阱",
        "subtitle": "为什么你听到了单词却填错？学会躲开剑桥听力最爱的“先报假答案、再改口”套路",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.6_s1",
                "badge": "核心套路 1/3",
                "headline": "剑桥听力第一阴招：你听到的第一个答案，80% 是故意喂给你的“毒饵”！",
                "explanation": "很多新手听 Part 1 一听到跟题干能对上的词就狂喜写下，然后心满意足看下一题——结果对答案错一片！因为剑桥命题组最爱设计【自我修正（Self-Correction）】：说话人先随口报一个时间、价格或地点，半秒后突然拍脑袋改口！铁律：**听到第一个疑似答案先稳住笔尖，等这句话说完没改口再落笔！**",
                "visualExample": {
                    "sentence": "Let's book the clinic appointment for Tuesday—oh sorry, actually Thursday works better.",
                    "highlights": [
                        {"text": "clinic appointment", "role": "object", "label": "题眼: 诊所预约"},
                        {"text": "Tuesday", "role": "modifier", "label": "❌前置假答案(毒饵!)"},
                        {"text": "oh sorry, actually", "role": "signal", "label": "🚨改口警报信号!"},
                        {"text": "Thursday", "role": "object", "label": "✅最终有效真答案!"},
                    ],
                    "zhTranslation": "咱们把诊所预约定在周二吧——噢不好意思，其实周四更合适。"
                },
                "quickCheck": {
                    "question": "录音里旅客说：“I need travel insurance for ten days... oh wait, make that fourteen days including the flight.” 保险天数该填多少？",
                    "options": [
                        "10（第一个听到的数字）",
                        "14（听到 oh wait, make that... 立刻划掉前面的 10，锁定改口后的 14！）",
                        "24"
                    ],
                    "correctIndex": 1,
                    "why": "“oh wait, make that...” 是典型的自我修正口头禅，前面的 ten days 已被说话人自己推翻，最终成交天数是 fourteen (14)。"
                }
            },
            {
                "slideId": "L2.6_s2",
                "badge": "核心套路 2/3",
                "headline": "竖起耳朵抓五大“改口雷达词”：but / actually / instead / sorry / rather",
                "explanation": "只要在对话里捕捉到下面任意一个信号词，说明前面刚说的信息大概率已作废，真正的金子就在信号词后面：\n1. **but / however**（对方无情否决：“我想约上午，**but** 上午全满了…”）\n2. **actually / in fact**（自己翻本子核实后改口：“我以为是 30 镑，**actually** 是 35 镑”）\n3. **instead**（放在新方案句尾：“我们改去街角的药房 **instead**”）",
                "visualExample": {
                    "sentence": "Patients used to collect medicine at reception, but now they visit the pharmacy instead.",
                    "highlights": [
                        {"text": "used to", "role": "signal", "label": "过去旧做法(高频干扰!)"},
                        {"text": "at reception,", "role": "modifier", "label": "❌旧地点(已淘汰)"},
                        {"text": "but now", "role": "signal", "label": "🚨转折+现在信号!"},
                        {"text": "the pharmacy", "role": "object", "label": "✅现行真答案(药房)"},
                        {"text": "instead", "role": "signal", "label": "确认替代标志"},
                    ],
                    "zhTranslation": "病人以前在服务台取药，但现在他们改去药房取药了。"
                },
                "quickCheck": {
                    "question": "除了 but，录音里听到 “The museum tour originally included a free lunch; ______ now visitors receive a souvenir.” 看到 used to / originally 时要警惕什么？",
                    "options": [
                        "originally / used to 说的永远是“过去老黄历”，专坑不听后半句的人，真答案在后面 now 的 souvenir！",
                        "originally 后面的一定是正确答案",
                        "两个都填上去"
                    ],
                    "correctIndex": 0,
                    "why": "used to（过去常常）和 originally（原本）是剑桥听力除了 sorry 之外最隐蔽的时间排雷信号，考题问现行安排时，答案必在 but now 之后！"
                }
            },
            {
                "slideId": "L2.6_s3",
                "badge": "场景词库 3/3",
                "headline": "医疗看病与旅游出行（Medical & Travel）八大必拼硬词",
                "explanation": "去校医院看病与报旅行团是 Part 1 两大常青树场景，重点攻克这几个容易漏字母的拼写：\n• 挂号预约 **ap·point·ment**（双写 p）➔ 说出症状 **symp·tom**（中间有 p！）与过敏 **al·ler·gy**（双写 l）➔ 医生开处方 **pre·scrip·tion** ➔ 去药房 **phar·ma·cy**（ph 发 /f/）拿药；\n• 出门前买旅游保险 **in·sur·ance**，核对行程单 **i·tin·er·ar·y**，买纪念品 **sou·ve·nir**。",
                "visualExample": {
                    "sentence": "The doctor checked her allergy symptoms and wrote a prescription for the pharmacy.",
                    "highlights": [
                        {"text": "The doctor", "role": "subject", "label": "主语"},
                        {"text": "checked", "role": "verb", "label": "检查"},
                        {"text": "her allergy symptoms", "role": "object", "label": "过敏症状(双 l + 中间 p)"},
                        {"text": "a prescription", "role": "object", "label": "处方单"},
                        {"text": "for the pharmacy", "role": "modifier", "label": "去药房(ph 开头)"},
                    ],
                    "zhTranslation": "医生检查了她的过敏症状，并开了一张去药房拿药的处方。"
                },
                "quickCheck": {
                    "question": "录音说 “Please bring details of any food ______ you have, such as peanuts or seafood.”（对花生或海鲜的食物过敏），正确拼写是？",
                    "options": ["alergy", "allergy（al·ler·gy，牢记双写 l！）", "allegry"],
                    "correctIndex": 1,
                    "why": "花生和海鲜是听力最常举例的过敏原，对应核心词 allergy（双写 l，复数为 allergies）。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "appointment",
                "syllables": ["ap", "point", "ment"],
                "morphemeTip": "ap(去) + point(指定时间点) + ment ➔ 跟医生或导师约好的时间 ➔ 预约、挂号（双写 p！）",
                "phonetic": "/əˈpɔɪntmənt/",
                "pos": "n.",
                "zh": "预约，挂号，约会"
            },
            {
                "word": "symptom",
                "syllables": ["symp", "tom"],
                "morphemeTip": "sym(共同出现) + p + tom ➔ 发烧咳嗽一起冒出来的迹象 ➔ 症状（拼写必记：m 后面紧跟不明显的 p！）",
                "phonetic": "/ˈsɪmptəm/",
                "pos": "n.",
                "zh": "症状，征兆"
            },
            {
                "word": "prescription",
                "syllables": ["pre", "scrip", "tion"],
                "morphemeTip": "pre(拿药之前提前) + scrip(写 script) + tion ➔ 医生提前写好签字的药方 ➔ 处方",
                "phonetic": "/prɪˈskrɪpʃn/",
                "pos": "n.",
                "zh": "处方，药方"
            },
            {
                "word": "allergy",
                "syllables": ["al", "ler", "gy"],
                "morphemeTip": "al + ler + gy ➔ 对花粉、坚果、青霉素的不良排斥反应 ➔ 过敏症（双写 l，复数 allergies）",
                "phonetic": "/ˈælədʒi/",
                "pos": "n.",
                "zh": "过敏，过敏症"
            },
            {
                "word": "insurance",
                "syllables": ["in", "sur", "ance"],
                "morphemeTip": "in + sur(确保安全 sure) + ance(名词尾巴) ➔ 给旅行、医疗或汽车兜底的安全保障 ➔ 保险（不可数）",
                "phonetic": "/ɪnˈʃʊərəns/",
                "pos": "n.",
                "zh": "保险"
            },
            {
                "word": "souvenir",
                "syllables": ["sou", "ve", "nir"],
                "morphemeTip": "法语借词三音节 sou·ve·nir ➔ 旅行带回来留作纪念的小礼物 ➔ 纪念品（注意重音在最后一个音节 nir！）",
                "phonetic": "/ˌsuːvəˈnɪə(r)/",
                "pos": "n.",
                "zh": "纪念品，旅游纪念物"
            },
            {
                "word": "itinerary",
                "syllables": ["i", "tin", "er", "ar", "y"],
                "morphemeTip": "i + tin(旅途路线) + er + ar + y ➔ 旅行社发给你的每日详细行程表、旅行路线",
                "phonetic": "/aɪˈtɪnərəri/",
                "pos": "n.",
                "zh": "旅行日程表，行程路线"
            },
            {
                "word": "pharmacy",
                "syllables": ["phar", "ma", "cy"],
                "morphemeTip": "phar(药物，注意 ph 发 /f/ 音，别写成 f 开头！) + ma + cy ➔ 领处方药的药房、药店（同义词 chemist）",
                "phonetic": "/ˈfɑːməsi/",
                "pos": "n.",
                "zh": "药房，药店"
            }
        ],
        "microReading": {
            "title": "Travel Health & Tour Update Note（海外游学医疗保险与行程修正通知）",
            "segments": [
                {"text": "Before departure,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "every traveler", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "purchases", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "medical", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "insurance", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "insurance"},
                {"text": "and reviews", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "the updated tour", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "itinerary.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "itinerary"},
                {"text": "Students", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "with a severe nut", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "allergy", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "allergy"},
                {"text": "originally booked", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a Friday clinic check,", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "but", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "actually", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "their doctor", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "appointment", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "appointment"},
                {"text": "was moved", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "to Thursday morning.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "If fever", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "symptoms", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "symptom"},
                {"text": "appear,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "visitors", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "take", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a signed", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "prescription", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "prescription"},
                {"text": "to the central", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "pharmacy", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "pharmacy"},
                {"text": "next to the", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "souvenir", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "souvenir"},
                {"text": "shop.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "在出发之前，每位旅客都要购买医疗保险并查看更新后的旅行日程表。患有严重坚果过敏的学生原本预约了周五的诊所检查，但实际上他们的医生预约已改到了周四上午。如果出现发烧症状，访客可携带医生签字的处方前往纪念品商店旁的中心药房取药。",
            "comprehensionCheck": {
                "question": "躲开 originally 前置陷阱！患有坚果过敏的学生最终的医生预约（doctor appointment）定在什么时候？",
                "options": [
                    "周五（Friday——被 originally booked 淘汰的旧时间！）",
                    "周四上午（Thursday morning——紧跟在 but actually 转折修正后的最终有效时间！）",
                    "出发当天下午"
                ],
                "correctIndex": 1,
                "explanation": "文中 “originally booked a Friday clinic check, but actually their doctor appointment was moved to Thursday morning” 完美演示了剑桥听力的转折改口套路，最终有效时间是周四上午。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【转折改口排雷】认真听说话人说到 sorry, actually 之后的改口地点！注意“药房”是以 ph 开头（不是 f）：",
                "contextBefore": "Collect your tablets from the street-corner",
                "contextAfter": "opposite the train station.",
                "answers": ["pharmacy"],
                "speakText": "You can collect your tablets at the hospital desk—oh sorry, actually the desk closes at noon, so collect your tablets from the street-corner pharmacy opposite the train station."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【instead 修正排雷 + 双写字母】前面先提到了 walk-in check，随后用 but... instead 改口为必须提前预约（注意双写 p）：",
                "contextBefore": "New patients must book an online",
                "contextAfter": "before visiting the dental clinic.",
                "answers": ["appointment"],
                "speakText": "We used to accept walk-in checks, but now new patients must book an online appointment instead before visiting the dental clinic."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 转折干扰项 but actually 自我修正", "雅思听力 医疗看病 旅游场景高频词"]
    },

    {
        "lessonId": "L2.7",
        "stageId": "stage_2",
        "order": 13,
        "skillTag": "listening",
        "title": "生存场景（三）金融求职与词尾 -s / -ies 复数反推法",
        "subtitle": "专治连读吞音导致的词尾 -s 漏听，用「主谓一致语法反推」锁死最后 0.5 分",
        "estimatedMinutes": 15,
        "arenaJumpModule": None,
        "slides": [
            {
                "slideId": "L2.7_s1",
                "badge": "痛点破局 1/3",
                "headline": "为什么你总漏听复数尾巴 -s？因为连读时它被下一个词“吃掉”了！",
                "explanation": "很多同学苦恼：“我竖起耳朵听了三遍，录音里真没读 s 啊！”真相是：当复数词尾 `/s/` 或 `/z/` 后面紧跟一个 `s / sh / t / d` 开头的词（比如 `current vacancies start in June`），两个 `/s/` 会自然合并成一个音！**光靠耳朵硬辨复数，神仙也会漏；考场真正百发百中的底牌是——用上下文语法反推！**",
                "visualExample": {
                    "sentence": "Current job vacancies start in June and offer competitive salaries.",
                    "highlights": [
                        {"text": "Current job vacancies", "role": "subject", "label": "无 a/an + 后配动词原形 start ➔ 必是复数!"},
                        {"text": "start", "role": "verb", "label": "复数谓语(没加 -s!)"},
                        {"text": "competitive salaries", "role": "object", "label": "泛指多岗位薪水 ➔ 复数 -ies"},
                    ],
                    "zhTranslation": "目前的空缺职位将于六月入职，并提供极具竞争力的薪资。"
                },
                "quickCheck": {
                    "question": "在检查听力答案时，看到卷面印着 “Qualified ______ are invited to an interview.” 哪怕录音里连读没听清词尾 s，你也必须写成复数 applicants，为什么？",
                    "options": [
                        "因为后面印着复数 be 动词 are！单数 applicant 绝对不可能配 are！",
                        "因为 interview 是单数",
                        "因为所有求职词汇都只能写复数"
                    ],
                    "correctIndex": 0,
                    "why": "空后赫然印着复数谓语动词 are invited，且空前没有冠词 a/an——语法铁证直接锁死空格 100% 必须填复数 applicants！"
                }
            },
            {
                "slideId": "L2.7_s2",
                "badge": "核心法则 2/3",
                "headline": "考场封卷 10 秒复数自检口诀：「左看有无 a，右看谓语动词单复数」",
                "explanation": "填完任何一个可数名词（如 applicant / colleague / certificate / budget），立刻做两步扫描：\n1. **往左看**：如果没有 `a / an / the / this / each / one`，英文可数名词绝不能“裸奔”，**95% 要加复数 `-s`**！\n2. **往右看**：如果空格当主语，右边紧跟 `are / were / have / require`（动词不带 s），**空格 100% 必须是复数名词**！",
                "visualExample": {
                    "sentence": "Experienced colleagues assist new applicants during technical interviews.",
                    "highlights": [
                        {"text": "Experienced colleagues", "role": "subject", "label": "无冠词 a + 配动词原形 assist ➔ 复数!"},
                        {"text": "assist", "role": "verb", "label": "复数谓语"},
                        {"text": "new applicants", "role": "object", "label": "泛指新求职者(无 a 裸奔必变复数!)"},
                        {"text": "during technical interviews", "role": "modifier", "label": "泛指多场技术面试"},
                    ],
                    "zhTranslation": "经验丰富的同事们会在技术面试期间协助新求职者。"
                },
                "quickCheck": {
                    "question": "对比两道题：① “submit a language ______” vs ② “hold professional ______”。关于填 certificate（证书）的单复数，正确判断是？",
                    "options": [
                        "① 填单数 certificate（前面有 a），② 填复数 certificates（可数名词前无冠词裸奔，泛指多项专业证书！）",
                        "两题都填单数 certificate",
                        "① 填复数，② 填单数"
                    ],
                    "correctIndex": 0,
                    "why": "certificate 是标准可数名词：① 有冠词 a 锁定单数；② 形容词 professional 前没有任何冠词限定，可数名词泛指必须加 -s 变复数 certificates！"
                }
            },
            {
                "slideId": "L2.7_s3",
                "badge": "拼写死角 3/3",
                "headline": "辅音字母 + y 结尾变复数：忘了把 y 变 ies 等于白听！",
                "explanation": "求职与商业场景有一批极高频的 `-y` 结尾词：**vacancy（空缺职位）、salary（薪水）、facility（设施）、company（公司）、subsidy（补贴）**。变复数时严禁直接加 s（写成 vacancys ❌ 判 0 分）！因为 y 前面都是辅音字母（c / r / t / n / d），必须**先把 y 变成 i，再加 es**（`vacancies / salaries / facilities`）！",
                "visualExample": {
                    "sentence": "Engineering vacancies require language qualifications and strict department budgets.",
                    "highlights": [
                        {"text": "Engineering vacancies", "role": "subject", "label": "vacancy ➔ vacancies (-ies!)"},
                        {"text": "require", "role": "verb", "label": "复数谓语线索"},
                        {"text": "language qualifications", "role": "object", "label": "语言资格证书(复数)"},
                        {"text": "strict department budgets", "role": "object", "label": "部门预算(d 不发音)"},
                    ],
                    "zhTranslation": "工程类空缺职位要求具备语言资质以及严格的部门预算管理能力。"
                },
                "quickCheck": {
                    "question": "下面哪一组职场高频复数词的拼写全部正确？",
                    "options": [
                        "vacancys, salarys, colleagues",
                        "vacancies, salaries, colleagues（辅音 + y 乖乖变 ies，colleague 结尾 gue + s！）",
                        "vacances, salaries, collegues"
                    ],
                    "correctIndex": 1,
                    "why": "vacancy ➔ vacancies，salary ➔ salaries（辅音字母 + y 变 ies）；colleague（双写 l，结尾 gue）直接加 s 变成 colleagues。"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "vacancy",
                "syllables": ["va", "can", "cy"],
                "morphemeTip": "vac(空，如假期 vacation) + ancy ➔ 公司空出来的岗位或酒店空房 ➔ 空缺职位（复数必变 vacancies！）",
                "phonetic": "/ˈveɪkənsi/",
                "pos": "n.",
                "zh": "（职位的）空缺；空房"
            },
            {
                "word": "applicant",
                "syllables": ["ap", "pli", "cant"],
                "morphemeTip": "applic(申请 apply) + ant(表示人) ➔ 递交简历求职或申校的人 ➔ 申请人、求职者",
                "phonetic": "/ˈæplɪkənt/",
                "pos": "n.",
                "zh": "申请人，求职者"
            },
            {
                "word": "colleague",
                "syllables": ["col", "league"],
                "morphemeTip": "col(共同) + league(联盟团队) ➔ 在同一个团队并肩作战的人 ➔ 同事（注意双写 l，且尾巴 gue 不发音！）",
                "phonetic": "/ˈkɒliːɡ/",
                "pos": "n.",
                "zh": "同事，同僚"
            },
            {
                "word": "salary",
                "syllables": ["sal", "a", "ry"],
                "morphemeTip": "sal(古罗马发买盐的钱 salt) + ary ➔ 按月/年发放的固定薪水（复数必变 salaries！）",
                "phonetic": "/ˈsæləri/",
                "pos": "n.",
                "zh": "薪水，工资"
            },
            {
                "word": "qualification",
                "syllables": ["qual", "i", "fi", "ca", "tion"],
                "morphemeTip": "qual(质量水准) + ifi + cation(名词) ➔ 证明你够格胜任的学历、资历或专业资格（常考复数 qualifications）",
                "phonetic": "/ˌkwɒlɪfɪˈkeɪʃn/",
                "pos": "n.",
                "zh": "资格，学历，资质证书"
            },
            {
                "word": "budget",
                "syllables": ["budg", "et"],
                "morphemeTip": "budg(中间字母 d 不发音，发 /ˈbʌdʒɪt/！) + et ➔ 企业或旅行的经费预算",
                "phonetic": "/ˈbʌdʒɪt/",
                "pos": "n.",
                "zh": "预算，经费"
            },
            {
                "word": "interview",
                "syllables": ["in", "ter", "view"],
                "morphemeTip": "inter(相互面对面) + view(看/观察) ➔ 招聘官与求职者互相考察 ➔ 面试；采访",
                "phonetic": "/ˈɪntəvjuː/",
                "pos": "n.",
                "zh": "面试；采访（亦可作 v.）"
            },
            {
                "word": "certificate",
                "syllables": ["cer", "tif", "i", "cate"],
                "morphemeTip": "cert(确定无疑 certain) + ific + ate ➔ 官方盖章证明你合格的纸质“证书、结业证”",
                "phonetic": "/səˈtɪfɪkət/",
                "pos": "n.",
                "zh": "证书，证明书，执照"
            }
        ],
        "microReading": {
            "title": "Graduate Recruitment & Finance Survey（企业校招要求与薪酬预算调研）",
            "segments": [
                {"text": "Several graduate", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "vacancies", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "vacancy"},
                {"text": "in financial firms", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "attract", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "ambitious", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "applicants", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "applicant"},
                {"text": "every autumn.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "Candidates", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "who hold accounting", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "qualifications", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "qualification"},
                {"text": "and training", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "certificates", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "certificate"},
                {"text": "attend", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a formal panel", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "interview.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "interview"},
                {"text": "During probation,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "senior", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "colleagues", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "colleague"},
                {"text": "teach", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "newcomers", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "how to manage", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a department", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "budget,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "budget"},
                {"text": "while", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "starting", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "salaries", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "salary"},
                {"text": "increase", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "after twelve months.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "每年秋天，金融机构里的若干应届生空缺职位都会吸引雄心勃勃的求职者。持有会计资质证书与培训合格证的候选人将参加正式的小组面试。在试用期内，资深同事会教新人如何管理部门预算，而起薪则会在十二个月后上调。",
            "comprehensionCheck": {
                "question": "观察短文最后一句 “…while starting ______ increase after twelve months.” 就算捂住该词尾巴，单看后面的动词 “increase（原形未加 s）”，也能反推出主语必须是？",
                "options": [
                    "单数 salary",
                    "复数 salaries（辅音 r + y 变 ies，与复数动词 increase 严格保持主谓一致！）",
                    "错误拼写 salarys"
                ],
                "correctIndex": 1,
                "explanation": "谓语动词 increase 没有加第三人称单数 -s，且前面无冠词 a，说明主语必为复数；salary 变复数需去 y 变 ies 为 salaries。"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【语法反推复数 + y 变 ies】空前没有 a/an，且空后谓语动词是复数 are advertised！千万记得把 vacancy 的 y 变 ies：",
                "contextBefore": "All part-time",
                "contextAfter": "are advertised on the university career website.",
                "answers": ["vacancies"],
                "speakText": "All part-time vacancies are advertised on the university career website."
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【语法反推复数 + 哑音结尾 gue】空前有 helpful（无冠词 a），空后谓语是复数 share，必填“同事”的复数形式：",
                "contextBefore": "Helpful",
                "contextAfter": "share practical tips during the first training week.",
                "answers": ["colleagues"],
                "speakText": "Helpful colleagues share practical tips during the first training week."
            }
        ],
        "optionalSearchKeywords": ["雅思听力 单复数预判 主谓一致检查", "雅思听力 求职面试 商业金融高频词"]
    },

    {
        "lessonId": "L2.8",
        "stageId": "stage_2",
        "order": 14,
        "skillTag": "grammar_vocab",
        "title": "第二阶通关综合挑战：剑桥 45 词长难句快拆与五大场景总验收",
        "subtitle": "综合运用「定语从句 + 让步转折 + 分词挂件」剥穿真题同构长句，打通四科听力实战舱",
        "estimatedMinutes": 15,
        "arenaJumpModule": "listening",
        "slides": [
            {
                "slideId": "L2.8_s1",
                "badge": "通关总纲 1/3",
                "headline": "三刀剥穿任何 45 词剑桥长难句的终极口诀！",
                "explanation": "恭喜走到第二阶终极关！不管剑桥真题句子延长到 35 词还是 50 词，它无非是把前几课的零件叠在一起。记住【三刀剥洋葱法】：\n• **第一刀（切逻辑）**：句首有 `Although / While`？逗号前整段让步先放一边，**重心锁死逗号后主句**！\n• **第二刀（括拖车）**：看到 `in/of` 介词短语与 `which / that / who` 定语拖车？统统打括号折叠！\n• **第三刀（跳分词）**：名词后紧跟 `-ing / -ed` 短语？跳过它，后面那个动词才是唯一真谓语！",
                "visualExample": {
                    "sentence": "While public subsidies funded by taxpayers face criticism, transport strategies that prioritize rail infrastructure remain crucial.",
                    "highlights": [
                        {"text": "While public subsidies funded by taxpayers face criticism,", "role": "modifier", "label": "第一刀: While 让步从句(含 -ed 挂件)"},
                        {"text": "transport strategies", "role": "subject", "label": "★主句核心主语"},
                        {"text": "that prioritize rail infrastructure", "role": "modifier", "label": "第二刀: that 定语拖车"},
                        {"text": "remain", "role": "verb", "label": "★主句核心系动词"},
                        {"text": "crucial", "role": "object", "label": "★主句表语重心(至关重要)"},
                    ],
                    "zhTranslation": "尽管（由纳税人资助的）公共补贴面临批评，（优先发展铁路基础设施的）交通战略依然至关重要。"
                },
                "quickCheck": {
                    "question": "把上面这句 16 词高密度学术复合句砍掉所有挂件和让步从句后，作者真正想说的 3 词核心底牌是？",
                    "options": [
                        "Taxpayers face criticism.",
                        "Transport strategies remain crucial.（交通战略依然至关重要！）",
                        "Public subsidies prioritize rail."
                    ],
                    "correctIndex": 1,
                    "why": "切掉逗号前的 While 让步从句，再折叠主语后面的 [that prioritize rail infrastructure] 定语拖车，剩下的主句脊椎骨就是 Transport strategies remain crucial！"
                }
            },
            {
                "slideId": "L2.8_s2",
                "badge": "综合实战 2/3",
                "headline": "一处学透，四科通吃：这套长句骨架同时是阅读题眼与大作文 7 分模板！",
                "explanation": "为什么前两阶死磕这套句法？因为它在四科里全面复用：\n• **做阅读时**：你不再从头傻译，3 秒锁定主句 `strategies remain crucial` 秒选态度题；\n• **写大作文时**：直接借用 `While [反方担忧], [己方策略 + 定语修饰] remain crucial.`，一句话同时秀出让步状语从句 + 定语从句 + 学术词汇！",
                "visualExample": {
                    "sentence": "Strict regulations implemented by financial authorities protect household savings.",
                    "highlights": [
                        {"text": "Strict regulations", "role": "subject", "label": "核心主语(严格法规)"},
                        {"text": "implemented by financial authorities", "role": "modifier", "label": "-ed 被动分词挂件(被金融当局实施的)"},
                        {"text": "protect", "role": "verb", "label": "真谓语(保护)"},
                        {"text": "household savings", "role": "object", "label": "核心宾语(家庭储蓄)"},
                    ],
                    "zhTranslation": "（由金融监管当局实施的）严格法规保护着家庭储蓄。"
                },
                "quickCheck": {
                    "question": "在例句 “Strict regulations implemented by financial authorities protect household savings.” 中，为什么 implemented 不是主干谓语？",
                    "options": [
                        "因为法规是“被实施”，若它是真谓语应写 were implemented，且后面的真谓语 protect 就会多出来；这里它是后置被动分词修饰语！",
                        "因为 implement 是形容词",
                        "因为 authorities 才是整句主语"
                    ],
                    "correctIndex": 0,
                    "why": "implemented by financial authorities (= which are implemented by...) 是修饰 regulations 的被动分词挂件，整句唯一真谓语是 protect！"
                }
            },
            {
                "slideId": "L2.8_s3",
                "badge": "听力封卷清单 3/3",
                "headline": "五大生存场景听力通关前“三秒防丢分自检表”",
                "explanation": "完成本课后，你就可以随时去【副轨 B · 15章听力盲打舱】真刀真枪练耳朵了！每次提交听力答案前默念这三条救命铁律：\n1. **查不可数红线**：`accommodation / equipment / furniture / luggage / evidence` 绝对零复数，多一个 s 全白干！\n2. **查可数复数与 -ies**：空前没 `a/an`、空后配 `are/were/原形动词`，果断加 `-s`，辅音+y 乖乖变 **`-ies`**（`vacancies / subsidies / priorities / strategies`）！\n3. **查改口排雷**：听到 `but / actually / sorry / instead`，一定填改口后的最终词！",
                "visualExample": {
                    "sentence": "Government subsidies actually target rural infrastructure rather than urban stadiums.",
                    "highlights": [
                        {"text": "Government subsidies", "role": "subject", "label": "subsidy 复数变 -ies!"},
                        {"text": "actually", "role": "signal", "label": "事实修正强调词"},
                        {"text": "target", "role": "verb", "label": "复数谓语(针对)"},
                        {"text": "rural infrastructure", "role": "object", "label": "✅真正目标(农村基建, 不可数)"},
                        {"text": "rather than urban stadiums", "role": "modifier", "label": "❌被排除干扰项(而非城市体育场)"},
                    ],
                    "zhTranslation": "政府补贴实际上针对的是农村基础设施，而非城市体育场馆。"
                },
                "quickCheck": {
                    "question": "听力卷面写着 “Top funding ______ are public hospitals and rural railways.” 听到 priority（优先事项），封卷时应该写成什么？",
                    "options": [
                        "priority（单数原形）",
                        "prioritys（直接加 s）",
                        "priorities（空后是复数谓语 are，且辅音字母 r + y 必须变 ies！）"
                    ],
                    "correctIndex": 2,
                    "why": "空后 be 动词是复数 are，锁定复数名词；priority 以辅音 r + y 结尾，变复数必须去 y 改 ies 写成 priorities！"
                }
            }
        ],
        "vocabWords": [
            {
                "word": "infrastructure",
                "syllables": ["in", "fra", "struc", "ture"],
                "morphemeTip": "infra(在底层支撑) + struct(建造建造物) + ure ➔ 撑起城市运转的道路桥梁水电网 ➔ 基础设施（通常不可数）",
                "phonetic": "/ˈɪnfrəstrʌktʃə(r)/",
                "pos": "n.",
                "zh": "基础设施，公共建设"
            },
            {
                "word": "regulation",
                "syllables": ["reg", "u", "la", "tion"],
                "morphemeTip": "regul(规则尺子 regular) + ation(名词尾巴) ➔ 官方制定的规章制度、监管法规（常考复数 regulations）",
                "phonetic": "/ˌreɡjuˈleɪʃn/",
                "pos": "n.",
                "zh": "规章制度，法规，监管"
            },
            {
                "word": "subsidy",
                "syllables": ["sub", "si", "dy"],
                "morphemeTip": "sub(在底下托底扶持) + sid(坐稳) + y ➔ 政府给公交、农业或学生的财政扶持金 ➔ 补贴（复数必变 subsidies！）",
                "phonetic": "/ˈsʌbsədi/",
                "pos": "n.",
                "zh": "政府补贴，津贴，补助金"
            },
            {
                "word": "priority",
                "syllables": ["pri", "or", "i", "ty"],
                "morphemeTip": "prior(更早更优先的) + ity(名词尾巴) ➔ 排在第一位要先办的事 ➔ 优先事项、当务之急（复数 priorities）",
                "phonetic": "/praɪˈɒrəti/",
                "pos": "n.",
                "zh": "优先事项，重点，优先权"
            },
            {
                "word": "financial",
                "syllables": ["fi", "nan", "cial"],
                "morphemeTip": "financ(财政金融 finance) + ial(形容词尾巴) ➔ 财政的、金融的、经济上的",
                "phonetic": "/faɪˈnænʃl/",
                "pos": "adj.",
                "zh": "财政的，金融的，财务的"
            },
            {
                "word": "implement",
                "syllables": ["im", "ple", "ment"],
                "morphemeTip": "im(使进入) + ple(填满落实) + ment ➔ 把纸面上的政策法规真正落地执行 ➔ 实施、贯彻（写作替换 carry out！）",
                "phonetic": "/ˈɪmplɪment/",
                "pos": "v.",
                "zh": "实施，执行，贯彻（政策或计划）"
            },
            {
                "word": "strategy",
                "syllables": ["strat", "e", "gy"],
                "morphemeTip": "strat(统筹谋略) + e + gy ➔ 长远规划好的行动策略、战略（复数必变 strategies！）",
                "phonetic": "/ˈstrætədʒi/",
                "pos": "n.",
                "zh": "策略，战略，规划方案"
            },
            {
                "word": "crucial",
                "syllables": ["cru", "cial"],
                "morphemeTip": "cruc(十字路口 cross) + ial ➔ 站在决定成败的十字路口上的 ➔ 至关重要的（替换 very important 的金牌词！）",
                "phonetic": "/ˈkruːʃl/",
                "pos": "adj.",
                "zh": "至关重要的，决定性的"
            }
        ],
        "microReading": {
            "title": "National Public Transit & Renewal Report（国家公共交通补贴与基建更新综合报告）",
            "segments": [
                {"text": "Although", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "generous", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "financial", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "financial"},
                {"text": "subsidies", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "subsidy"},
                {"text": "allocated to regional railways", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strain", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "annual budgets,", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "modernizing", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "aging", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "infrastructure", "grammarRole": "subject", "isTargetVocab": True, "vocabWord": "infrastructure"},
                {"text": "that connects outer towns", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "remains", "grammarRole": "verb", "isTargetVocab": False, "vocabWord": ""},
                {"text": "a national", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "priority.", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "priority"},
                {"text": "It is", "grammarRole": "normal", "isTargetVocab": False, "vocabWord": ""},
                {"text": "crucial", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "crucial"},
                {"text": "that", "grammarRole": "connector", "isTargetVocab": False, "vocabWord": ""},
                {"text": "city planners", "grammarRole": "subject", "isTargetVocab": False, "vocabWord": ""},
                {"text": "implement", "grammarRole": "verb", "isTargetVocab": True, "vocabWord": "implement"},
                {"text": "a long-term", "grammarRole": "object", "isTargetVocab": False, "vocabWord": ""},
                {"text": "strategy", "grammarRole": "object", "isTargetVocab": True, "vocabWord": "strategy"},
                {"text": "supported by strict safety", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "regulations,", "grammarRole": "modifier", "isTargetVocab": True, "vocabWord": "regulation"},
                {"text": "ensuring", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "reliable daily travel", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""},
                {"text": "for millions of commuters.", "grammarRole": "modifier", "isTargetVocab": False, "vocabWord": ""}
            ],
            "fullZhTranslation": "尽管拨给区域铁路的慷慨财政补贴给年度预算带来了压力，对连接外围城镇的老旧基础设施进行现代化改造依然是一项国家优先事项。至关重要的一点是，城市规划者应当实施一项有严格安全法规支撑的长期战略，从而确保数百万通勤族可靠的日常出行。",
            "comprehensionCheck": {
                "question": "用第二阶学的“三刀剥洋葱法”解剖首句（24 词长难句）：跳过句首 Although 让步从句（含 allocated... 分词）与 that connects outer towns 定语拖车后，作者的核心结论是？",
                "options": [
                    "应该立刻取消区域铁路的财政补贴",
                    "改造老旧基础设施依然是国家的优先要务（modernizing aging infrastructure remains a national priority）",
                    "外围城镇不需要连接铁路"
                ],
                "correctIndex": 1,
                "explanation": "Although 引导的前半句只是承认财政预算有压力；逗号后的主句主干 “modernizing aging infrastructure... remains a national priority” 才是全句不可动摇的重心结论！"
            }
        },
        "scaffoldedDrills": [
            {
                "kind": "svo_spotter",
                "prompt": "【第二阶 BOSS 拆句挑战】下面这句 18 词剑桥同构长句同时包含 While 让步从句、-ed 被动分词与 that 定语从句！请点击找出【主句核心主语名词】与【主句核心谓语动词】（共 2 个词）：",
                "tokens": [
                    "While", "subsidies", "approved", "last", "year", "helped", "farmers,",
                    "new", "strategies", "that", "upgrade", "rural", "infrastructure", "deliver", "lasting", "benefits."
                ],
                "targetIndices": [8, 13],
                "explanation": "太棒了！逗号前 While...farmers 是让步从句；主句里 that upgrade rural infrastructure 是修饰 strategies 的定语拖车；剥干所有挂件后，主句脊椎骨就是 strategies（新战略）+ deliver（带来）+ lasting benefits！"
            },
            {
                "kind": "guided_listening_cloze",
                "grammarTip": "【转折 actually + 复数 -ies 双重考验】听清 sorry, actually 改口后的真词，且空后谓语动词是复数 receive，注意把 y 变 ies：",
                "contextBefore": "Clean-energy projects receive government",
                "contextAfter": "during their first three years.",
                "answers": ["subsidies"],
                "speakText": "Clean-energy projects used to apply for bank loans—oh sorry, actually clean-energy projects receive government subsidies during their first three years."
            },
            {
                "kind": "causal_chain_builder",
                "theme": "剑桥 7 分级“让步 + 被动分词 + 核心立场”终极组装",
                "zhChain": ["让步：升级老旧基础设施需要庞大的初期财政投入", "核心立场：实施严格的环保监管法规依然至关重要", "长远效果：保障城市未来的可持续发展"],
                "sentenceTemplate": "Although upgrading aging [0] requires financial input, it remains [1] to [2] strict environmental regulations.",
                "wordBank": ["infrastructure", "crucial", "implement", "subsidies", "priority"],
                "expectedSlots": ["infrastructure", "crucial", "implement"],
                "fullModelSentence": "Although upgrading aging infrastructure requires financial input, it remains crucial to implement strict environmental regulations."
            }
        ],
        "optionalSearchKeywords": ["剑桥雅思阅读 长难句三步拆解法", "雅思听力 Part1 Part2 五大生存场景词汇汇总"]
    }
]
