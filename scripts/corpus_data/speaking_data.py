# -*- coding: utf-8 -*-
"""
IELTS Pilot V3.2 — Public-domain / original exam-isomorphic Speaking Part 2 + Part 3 corpus.
8 universal story frameworks (covering 35+ Part 2 topics) + 2 abstract Part 3 follow-ups each.
"""

SPEAKING_FRAMEWORKS = [
    {
        "title": "深夜排查棘手线上故障（职场/学业救火万能串题卡）",
        "linked_themes": ["解决的棘手难题", "熬夜的经历", "感到自豪的成果", "团队协作经历", "帮助同事/朋友", "压力巨大的时刻"],
        "cue_card": "Describe a time when you solved a difficult problem at work or in your studies.",
        "bullets": [
            "When and where this problem occurred",
            "What caused the problem and why it was urgent",
            "How you diagnosed and resolved it step by step",
            "And explain how you felt after solving it"
        ],
        "sample_keywords": "last spring / payment timeout / isolate logs / rollback config / relieved",
        "hidden_story_notes": (
            "【过去时态强提醒：happened / crashed / panicked / isolated / rolled back / breathed a sigh of relief】\n"
            "故事主线：去年春天某周五晚11点，系统升级后支付接口突然大面积超时。我没有盲目重启，而是先拉取最近变更日志二分定位到一条错误的连接池超时配置，"
            "迅速回滚并在沙箱验证恢复，前后不到25分钟止损，既收获了复盘习惯也体会到沉着排障的成就感。"
        ),
        "part3_questions": [
            {
                "question": "Why do people sometimes rely too much on automated technology in modern workplaces, and what risks does that bring?",
                "angle_hint": "切忌继续讲个人故事！从社会层面谈：自动化节省重复人力（boosts routine efficiency），但过度依赖会导致底层排障直觉退化（skill atrophy）与系统单点失效风险。"
            },
            {
                "question": "Should schools prioritize teaching practical problem-solving skills over memorising theoretical facts?",
                "angle_hint": "辩证分层：基础学科概念是排障的前提框架（foundational mental models），但评估方式应从死记硬背转向开放式项目协作。"
            }
        ],
        "collocations": [
            {"phrase": "keep a cool head under immense pressure", "zh": "在巨大压力下保持冷静头脑"},
            {"phrase": "pinpoint the root cause systematically", "zh": "系统性地精准定位根本原因"},
            {"phrase": "breathe a huge sigh of relief", "zh": "长舒一口气"}
        ],
    },
    {
        "title": "暴雨改道意外邂逅古镇（出行/意外/风景万能串题卡）",
        "linked_themes": ["难忘的跨城旅行", "计划被天气打乱", "迷路或意外发现", "远离喧嚣的地方", "想再次造访的城镇"],
        "cue_card": "Describe a journey that did not go as planned but turned out to be enjoyable.",
        "bullets": [
            "Where you were planning to go and with whom",
            "What unexpected disruption happened along the way",
            "What you did instead after changing your plan",
            "And explain why the unexpected experience became memorable"
        ],
        "sample_keywords": "autumn holiday / mountain landslide / detour riverside town / bamboo tea-house / serendipity",
        "hidden_story_notes": (
            "【过去时态强提醒：set off / got stranded / diverted / wandered / stumbled upon / savoured】\n"
            "故事主线：去年秋天原本自驾去热门景区，半途遇暴雨封路被迫在临江古镇下高速过夜。意外避开了人山人海，清晨在石板街和老茶馆听江声喝热茶，"
            "体会到旅行不必执着打卡清单（rigid itinerary），意外反而成就最好风景。"
        ),
        "part3_questions": [
            {
                "question": "Why do many modern tourists prefer tightly scheduled itineraries instead of spontaneous exploration?",
                "angle_hint": "从假期稀缺性（limited annual leave）与社交媒体打卡焦虑（fear of missing iconic spots）两个普遍社会心理切入。"
            },
            {
                "question": "How can popular historic towns balance tourism revenue with the daily wellbeing of local residents?",
                "angle_hint": "提出分流预约制（timed ticketing）、淡旺季阶梯定价以及把门票收入反哺社区基础设施。"
            }
        ],
        "collocations": [
            {"phrase": "be thrown off course by torrential rain", "zh": "因倾盆大雨而被迫偏离原定行程"},
            {"phrase": "a blessing in disguise", "zh": "因祸得福，塞翁失马"},
            {"phrase": "escape the commercialised tourist traps", "zh": "避开高度商业化的游客陷阱"}
        ],
    },
    {
        "title": "从零死磕学会自由泳换气（学技能/克服恐惧/好习惯串题卡）",
        "linked_themes": ["课外掌握的实用技能", "坚持下来的健康习惯", "起初很难后来享受的事", "听取的宝贵建议", "克服心理障碍"],
        "cue_card": "Describe a practical skill you took a long time to learn outside school.",
        "bullets": [
            "What the skill is and why you decided to learn it",
            "Who taught or guided you during the process",
            "What specific difficulty you struggled with at first",
            "And explain how this skill benefits your life today"
        ],
        "sample_keywords": "freestyle swimming / stiff neck / choked water / exhale underwater rhythm / cervical relief",
        "hidden_story_notes": (
            "【过去时态强提醒：signed up / panicked / choked / slowed down / practised drills / paid off】\n"
            "故事主线：长期久坐写代码颈椎酸痛，决定学标准自由泳。头两周总怕呛水抬头换气导致下半身下沉，后来听老教练建议“水下持续吐气、转头不抬头”，"
            "用浮板拆解动作练了两个月终于能丝滑游完一千米，现在成了每周最解压的冥想时刻。"
        ),
        "part3_questions": [
            {
                "question": "Why do adults often find it harder to acquire new physical or artistic skills than young children?",
                "angle_hint": "除工作时间碎片化外，重点点出成年人更害怕当众出丑的完美主义包袱（heightened self-consciousness and fear of looking clumsy）。"
            },
            {
                "question": "Do short instructional videos online replace the need for in-person coaches when learning practical skills?",
                "angle_hint": "短视频适合入门建立概念，但无法提供实时动作纠偏反馈（real-time corrective feedback），错误发力容易固化受伤。"
            }
        ],
        "collocations": [
            {"phrase": "counteract a sedentary desk-bound lifestyle", "zh": "抵消久坐伏案的生活方式伤害"},
            {"phrase": "break complex movements into manageable drills", "zh": "将复杂动作拆解为可控的分解练习"},
            {"phrase": "enter a meditative state of flow", "zh": "进入冥想般的心流状态"}
        ],
    },
    {
        "title": "老城区顶楼改建的社区静音图书馆（建筑/安静场所/免费去处串题卡）",
        "linked_themes": ["闹中取静的场所", "常去阅读或学习的地方", "设计巧妙的公共建筑", "不花钱就能享受的好去处", "周末放松角落"],
        "cue_card": "Describe a quiet public place in your city where you like to spend time.",
        "bullets": [
            "Where this place is located and how you found it",
            "What the interior environment looks like",
            "What you usually do when you go there",
            "And explain why you prefer this place to staying at home"
        ],
        "sample_keywords": "converted textile mill / skylight / acoustic timber / zero phone policy / laser focus",
        "hidden_story_notes": (
            "【一般现在时描写场所 + 过去时讲首次发现：stumbled across / features / filters out / keeps me accountable】\n"
            "故事主线：离家地铁两站由旧红砖纺织厂顶层改造的市政阅览室，保留了高挑锯齿天窗引入柔和自然光，铺了吸音木地板。在家容易刷手机躺平，"
            "但在那里看到周围不同年龄的人安静翻书，自己也会瞬间进入高度专注状态。"
        ),
        "part3_questions": [
            {
                "question": "Why is noise pollution becoming harder to control in modern high-density cities?",
                "angle_hint": "结合城市立体交通扩张、全天候外卖物流配送以及紧凑住宅隔音标准滞后三方面作答。"
            },
            {
                "question": "Should municipal governments continue funding physical public libraries when e-books are widely available?",
                "angle_hint": "实体图书馆早已超越借书功能，它是弥合数字鸿沟、提供平等安静自习与社区讲座的“第三公共空间（inclusive civic third spaces）”。"
            }
        ],
        "collocations": [
            {"phrase": "an oasis of calm amid urban hustle", "zh": "都市喧嚣中的一片宁静绿洲"},
            {"phrase": "flood the reading hall with diffused natural daylight", "zh": "让漫射自然日光洒满阅览大厅"},
            {"phrase": "foster peer accountability without social pressure", "zh": "营造无社交压力的同侪专注氛围"}
        ],
    },
    {
        "title": "修钟表与老相机四十年的街角匠人（人物/榜样/热爱职业串题卡）",
        "linked_themes": ["敬佩的手艺人或专业人士", "热爱自己工作的人", "耐心细致的长辈", "对你有启发的一次交谈", "社区里的好邻居"],
        "cue_card": "Describe a person you know who is deeply passionate about their craft or profession.",
        "bullets": [
            "Who this person is and how you met them",
            "What kind of work they do on a daily basis",
            "What qualities make them stand out in their field",
            "And explain how their attitude has influenced you"
        ],
        "sample_keywords": "Mr Chen / vintage camera repair / magnifying loupe / custom brass gear / craftsmanship",
        "hidden_story_notes": (
            "【过去时结识 + 现在时品质描写：inherited / took my grandfather's camera / machined a tiny gear / embodies patience】\n"
            "故事主线：为修爷爷留下的旧胶片相机结识了巷口陈师傅。连锁店都说停产没零件劝我扔掉，他戴着目镜排查半小时，自己用黄铜车出一个微型齿轮修好了快门，"
            "收费极公道。他让我明白真正的专业不是追逐快钱风口，而是把一门手艺打磨到极致。"
        ),
        "part3_questions": [
            {
                "question": "Why has a 'throwaway culture' replaced repairing broken goods in many consumer societies?",
                "angle_hint": "对比流水线规模化制造成本下降、人工维修工时昂贵，以及部分厂商故意采取计划性报废（planned obsolescence）与不可拆卸设计。"
            },
            {
                "question": "What motivates people to stay committed to one profession for decades besides financial reward?",
                "angle_hint": "从内在自主感、技艺精进的掌控感（intrinsic mastery）以及亲手解决他人实际困难的尊严感展开。"
            }
        ],
        "collocations": [
            {"phrase": "take immense pride in meticulous craftsmanship", "zh": "对一丝不苟的匠心手艺深感自豪"},
            {"phrase": "resist the prevailing throwaway consumer culture", "zh": "抵制盛行的用完即弃消费文化"},
            {"phrase": "bring cherished heirlooms back to life", "zh": "让珍贵的传家老物件重获新生"}
        ],
    },
    {
        "title": "亲手更换电池复活旧平板作电子阅读器（物品/省钱/环保再利用串题卡）",
        "linked_themes": ["保留多年的旧物品", "坏了又修好的东西", "省钱的聪明决定", "日常学习离不开的工具"],
        "cue_card": "Describe an old object you repaired or repurposed instead of buying a new one.",
        "bullets": [
            "What the object was and how long you had owned it",
            "What went wrong with it",
            "How you repaired or adapted it for a new purpose",
            "And explain why keeping it meant a lot to you"
        ],
        "sample_keywords": "five-year-old tablet / swollen battery / suction cup toolkit / monochrome PDF reader / zero e-waste",
        "hidden_story_notes": (
            "【过去时态强提醒：degraded / shut down / ordered a replacement kit / pried open / uninstalled distractions】\n"
            "故事主线：用了五年的旧平板电池老化半小时就关机，换新要四千多块。我花八十元买了电芯和吸盘工具包，照着拆机指南小心翼翼除胶换好，"
            "顺手卸载所有娱乐软件调成护眼灰度模式专门看英文文献，既省下大笔开销又减少了电子垃圾。"
        ),
        "part3_questions": [
            {
                "question": "Should governments force electronics manufacturers to make smartphones and laptops easier for users to repair?",
                "angle_hint": "支持“维修权立法（Right-to-Repair legislation）”：要求公开维修手册、提供平价原厂配件、禁止胶水封死电池，从源头削减电子废弃物。"
            },
            {
                "question": "Do frequent product launches genuinely improve consumers' lives, or mainly create artificial dissatisfaction?",
                "angle_hint": "早期迭代解决功能痛点，成熟期微创新更多靠营销制造身份焦虑（manufactured obsolescence），理性消费应回归真实使用场景。"
            }
        ],
        "collocations": [
            {"phrase": "extend the usable lifespan of consumer electronics", "zh": "延长消费电子产品的可用寿命"},
            {"phrase": "curb hazardous electronic waste", "zh": "减少有害电子废弃物"},
            {"phrase": "repurpose an ageing device into a distraction-free study tool", "zh": "将老旧设备改造为无干扰的学习利器"}
        ],
    },
    {
        "title": "组织社区闲置书籍漂流市集（活动/新朋友/积极改变串题卡）",
        "linked_themes": ["参与组织的社区/校园活动", "热闹但有意义的聚会", "结识志同道合新朋友", "为邻里带来的积极小改变"],
        "cue_card": "Describe a community or campus event you helped organise that brought people together.",
        "bullets": [
            "What the event was and why it was organised",
            "What specific responsibilities you took on",
            "How participants interacted during the event",
            "And explain why you considered the event a success"
        ],
        "sample_keywords": "courtyard book swap / handwritten review cards / rain canopy / neighbours chatted / 300 books circulated",
        "hidden_story_notes": (
            "【过去时态强提醒：initiated / designed posters / attached sticky notes / broke the ice / exchanged over 300 books】\n"
            "故事主线：现代公寓邻里互不相识，我和物业合作在周末中庭办“以书换书漂流市集”。我设计了一个巧思：每本捐出的书封面贴一张前主人的手写推荐便签，"
            "原本害羞的邻居围绕书评迅速破冰聊了起来，一天流转了三百多本书，还建起了延续至今的社区读书群。"
        ),
        "part3_questions": [
            {
                "question": "Why has neighbourly interaction declined in modern urban apartment blocks compared with traditional neighbourhoods?",
                "angle_hint": "分析高层电梯住宅缺乏过渡半公共院落、租客流动性高（high tenant turnover）以及线上娱乐替代了线下互助需求。"
            },
            {
                "question": "What benefits do volunteers personally gain from organising unpaid community activities?",
                "angle_hint": "除了归属感（civic belonging），还能锤炼跨人群协调沟通能力并缓解都市原子化孤独感。"
            }
        ],
        "collocations": [
            {"phrase": "break the ice among reserved urban neighbours", "zh": "在拘谨的城市邻里间打破沉默破冰"},
            {"phrase": "attach handwritten recommendation notes", "zh": "附上亲笔书写的推荐便签"},
            {"phrase": "rebuild grassroots community cohesion", "zh": "重建基层社区凝聚力"}
        ],
    },
    {
        "title": "周日全天断网徒步山脊线（数字排毒/户外运动/放松方式串题卡）",
        "linked_themes": ["不看手机的充实一天", "喜欢的户外运动", "缓解脑力疲劳的方式", "贴近大自然的经历"],
        "cue_card": "Describe a day when you intentionally stayed away from digital screens and social media.",
        "bullets": [
            "Why you decided to disconnect from digital devices",
            "Where you went and whom you spent the day with",
            "What activities filled your time without a phone",
            "And explain how you felt at the end of that day"
        ],
        "sample_keywords": "notification burnout / ridge trail hike / paper contour map / pine scent / deep sleep",
        "hidden_story_notes": (
            "【过去时态强提醒：switched off / packed a paper map / climbed / noticed birdcalls / slept soundly】\n"
            "故事主线：连续赶项目几周后注意力彻底碎片化，周日索性把手机关机锁抽屉，带纸质等高线地图和保温杯去郊外走15公里山脊线。"
            "不用拍照修图发朋友圈，感官突然变得敏锐，听到风吹松针声，晚上睡了半年来最踏实的一觉。"
        ),
        "part3_questions": [
            {
                "question": "Why do many people feel anxious when they cannot check their smartphones for just a few hours?",
                "angle_hint": "剖析即时工作响应期待（always-on workplace culture）与间歇性多巴胺奖赏机制制造的错失恐惧（FOMO）。"
            },
            {
                "question": "Should employers be legally restricted from sending work messages to staff outside contracted hours?",
                "angle_hint": "讨论“离线权（Right to Disconnect）”：对常规岗位有必要立法划清红线防止隐形加班，同时为医疗运维等应急岗保留带补贴的值班机制。"
            }
        ],
        "collocations": [
            {"phrase": "combat fragmented attention spans", "zh": "对抗碎片化的注意力"},
            {"phrase": "unplug from relentless notification pings", "zh": "从无休止的消息弹窗提示中抽离断联"},
            {"phrase": "experience genuine mental rejuvenation", "zh": "获得真正的精神焕新恢复"}
        ],
    },
]
