# -*- coding: utf-8 -*-
"""
IELTS Pilot V7 — Original Everyday-Adult Speaking Corpus (Part 1 + Part 2 & Part 3).
32 original speaking topic cards:
  - 14 Part 1 Everyday Rapid-Fire Topics (part="part1", category="part1_daily")
  - 18 Part 2 + Part 3 Cue Cards (part="part2_3", balanced across person/place/object/event/experience)
"""

SPEAKING_FRAMEWORKS = [
    # ==================== Part 1: 14 Everyday Rapid-Fire Topics ====================
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "家乡与城市变化（Part 1 日常快答）",
        "linked_themes": ["家乡风貌", "近五年城市改造", "宜居程度", "适合年轻人的设施"],
        "cue_card": "Part 1 Topic: Hometown & Urban Changes — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Where is your hometown located, and what is it best known for?",
            "Has your hometown changed much over the past few years?",
            "Is your hometown an attractive place for young people to live?"
        ],
        "sample_keywords": "medium-sized river city / herbal cuisine / metro lines / riverside greenway / affordable rent",
        "hidden_story_notes": (
            "【Part 1 黄金法则：直接表态 Direct Answer + 1 个生活化细节 Concrete Detail，2–3 句即停】\n"
            "Q1 思路：直接点明家乡是南方一座中型滨江城市，最出名的是慢节奏早茶文化与沿江老骑楼街区。\n"
            "Q2 思路：变化很大（过去完成/现在完成时 has transformed），新修了两条地铁线，还把废弃货运码头改造成了市民傍晚散步的滨水绿道。\n"
            "Q3 思路：辩证回答——生活成本比一线大都市友好得多，不过新兴文创与跨国岗位相对有限，更适合追求工作生活平衡的人。"
        ),
        "part3_questions": [
            {
                "question": "Where is your hometown located, and what is it best known for?",
                "angle_hint": "先给地理方位定性（medium-sized coastal/river city），再举一个最有烟火气的饮食或地标细节即可。"
            },
            {
                "question": "Has your hometown changed much over the past few years?",
                "angle_hint": "善用现在完成时（has undergone a noticeable facelift），聚焦公共交通或旧工业区改造一处具体变化。"
            },
            {
                "question": "Is your hometown an attractive place for young people to live?",
                "angle_hint": "一分为二对比住房可负担性（manageable living costs）与职业晋升空间，显得自然客观。"
            }
        ],
        "collocations": [
            {"phrase": "a medium-sized riverside city with a laid-back pace", "zh": "节奏舒缓的中型滨江城市"},
            {"phrase": "undergo a noticeable urban facelift", "zh": "经历了显著的城市面貌焕新"},
            {"phrase": "strike a healthy work-life balance", "zh": "实现健康的工作与生活平衡"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "工作或学业日常（Part 1 日常快答）",
        "linked_themes": ["目前从事的工作或专业", "一天中最高效的时段", "团队沟通与独立完成", "未来进修计划"],
        "cue_card": "Part 1 Topic: Work or Study Routine — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Do you currently work or are you a student, and what does your typical day involve?",
            "What part of your work or studies do you find most rewarding?",
            "Do you prefer working on tasks independently or collaborating in a group?"
        ],
        "sample_keywords": "project coordinator / morning planning / cross-team schedules / tangible progress / quiet focus",
        "hidden_story_notes": (
            "【Part 1 黄金法则：用日常通俗语言描述职责，切忌堆砌行业黑话】\n"
            "Q1 思路：简述自己是普通职场项目协调员（或在校生），每天上午核对进度清单、回复邮件，下午组织简短沟通会推进任务。\n"
            "Q2 思路：最有成就感的是把原本杂乱无章的待办事项梳理成清晰日程，看到活动或课题按期落地。\n"
            "Q3 思路：偏好“先合后分”——头脑风暴阶段喜欢集体碰撞想法，但撰写报告或阅读资料时更需要安静独处。"
        ),
        "part3_questions": [
            {
                "question": "Do you currently work or are you a student, and what does your typical day involve?",
                "angle_hint": "用一般现在时概括早晚两件核心日常事务（juggling schedules / drafting reports），简洁接地气。"
            },
            {
                "question": "What part of your work or studies do you find most rewarding?",
                "angle_hint": "聚焦“把混乱理顺”或“学以致用解决实际小问题”带来的踏实获得感。"
            },
            {
                "question": "Do you prefer working on tasks independently or collaborating in a group?",
                "angle_hint": "按任务阶段区分（depends on the stage of the task）：讨论重协作，执行重独处。"
            }
        ],
        "collocations": [
            {"phrase": "keep daily tasks running smoothly on schedule", "zh": "让日常事务按计划顺畅运转"},
            {"phrase": "turn a messy checklist into tangible progress", "zh": "把杂乱清单变成看得见的进展"},
            {"phrase": "bounce fresh ideas off one another", "zh": "彼此碰撞交流新鲜想法"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "居住的房屋与街区（Part 1 日常快答）",
        "linked_themes": ["公寓还是独栋住宅", "家里最喜欢的角落", "窗外视野", "街区生活便利度"],
        "cue_card": "Part 1 Topic: Accommodation & Neighbourhood — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Do you live in a house or an apartment, and how long have you lived there?",
            "Which room or corner in your home do you spend the most time in?",
            "What facilities in your immediate neighbourhood make daily life convenient?"
        ],
        "sample_keywords": "sixth-floor flat / three years / south-facing balcony / potted herbs / bakery downstairs",
        "hidden_story_notes": (
            "【Part 1 黄金法则：注意 have been living 完成进行时与方位细节】\n"
            "Q1 思路：住在一栋安静居民楼六层的小两居公寓里，已经住了整整三年，采光和通风都很理想。\n"
            "Q2 思路：最爱朝南的小阳台，摆了一张折叠木桌和几盆迷迭香、薄荷，周末早上常在那里晒太阳喝咖啡。\n"
            "Q3 思路：步行五分钟内有生鲜菜市场、社区诊所和地铁口，下班顺路买菜做饭特别省心。"
        ),
        "part3_questions": [
            {
                "question": "Do you live in a house or an apartment, and how long have you lived there?",
                "angle_hint": "结合 have been living there for... 自然秀出完成进行时，顺带提一句采光或楼层。"
            },
            {
                "question": "Which room or corner in your home do you spend the most time in?",
                "angle_hint": "不要泛泛说卧室，选朝南阳台或窗边书桌，补一个种绿植或晒太阳的画面感细节。"
            },
            {
                "question": "What facilities in your immediate neighbourhood make daily life convenient?",
                "angle_hint": "围绕“十五分钟步行生活圈”（within easy walking distance）列举生鲜超市与地铁站。"
            }
        ],
        "collocations": [
            {"phrase": "a cosy flat flooded with morning sunlight", "zh": "洒满晨光的温馨公寓"},
            {"phrase": "a south-facing balcony lined with potted herbs", "zh": "摆满盆栽香草的朝南阳台"},
            {"phrase": "within a five-minute stroll of fresh groceries", "zh": "步行五分钟即可买到新鲜蔬果"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "周末业余爱好（Part 1 日常快答）",
        "linked_themes": ["周末固定消遣", "动静结合的爱好", "花费成本", "想尝试的新兴趣"],
        "cue_card": "Part 1 Topic: Hobbies & Weekend Leisure — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "How do you usually spend your free time on weekends?",
            "Did you have different hobbies when you were a child compared with now?",
            "Is there a new hobby you would love to take up in the near future?"
        ],
        "sample_keywords": "Saturday farmers market / watercolour sketching / childhood stamp collecting / pottery wheel",
        "hidden_story_notes": (
            "【Part 1 黄金法则：对比过去习惯用 used to do，谈未来愿望用 would love to give... a try】\n"
            "Q1 思路：周六上午爱去逛早市买食材做顿慢午餐，周日下午常带巴掌大的水彩本去公园写生半小时放空大脑。\n"
            "Q2 思路：小时候迷恋集邮和拼塑料模型（used to be obsessed with...），成年后工作常对着屏幕，反而更偏爱户外散步和动手下厨。\n"
            "Q3 思路：一直想报名社区的手工陶艺拉坯课，亲手捏几只粗陶马克杯送朋友。"
        ),
        "part3_questions": [
            {
                "question": "How do you usually spend your free time on weekends?",
                "angle_hint": "讲一动一静两件日常小事（逛早市下厨 + 公园速写/散步），比空喊“看电影睡觉”鲜活得多。"
            },
            {
                "question": "Did you have different hobbies when you were a child compared with now?",
                "angle_hint": "用 used to 着重对比童年室内收集类爱好与成年后远离屏幕的放松需求。"
            },
            {
                "question": "Is there a new hobby you would love to take up in the near future?",
                "angle_hint": "选陶艺、木工或室内攀岩等亲手体验型爱好，解释一句“喜欢亲手做出实物的踏实感”。"
            }
        ],
        "collocations": [
            {"phrase": "unwind after a hectic working week", "zh": "在忙碌一周后彻底放松解压"},
            {"phrase": "take my mind off everyday obligations", "zh": "让思绪暂时抽离日常琐务"},
            {"phrase": "try my hand at wheel-thrown pottery", "zh": "亲手尝试陶艺拉坯"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "天气与偏爱的季节（Part 1 日常快答）",
        "linked_themes": ["最舒适的季节", "阴雨天心情与安排", "极端高温影响", "关注天气预报习惯"],
        "cue_card": "Part 1 Topic: Weather & Favourite Seasons — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "What is your favourite season of the year, and why do you enjoy it?",
            "Does rainy or overcast weather affect your mood and daily plans?",
            "Have summers in your city become noticeably hotter in recent years?"
        ],
        "sample_keywords": "crisp autumn breeze / golden ginkgo leaves / rainy day reading / humid July heatwaves",
        "hidden_story_notes": (
            "【Part 1 黄金法则：多用感官形容词 crisp / muggy / scorching 替代单调的 good / hot】\n"
            "Q1 思路：最偏爱十月中旬的深秋，暑气散尽、空气干爽清冽，街道两旁银杏叶变黄，最适合穿薄外套骑车兜风。\n"
            "Q2 思路：工作日赶地铁遇暴雨确实狼狈，但如果是周末微雨，反而喜欢窝在窗边听雨声泡壶热红茶看书。\n"
            "Q3 思路：确实明显变热了，七八月闷热桑拿天拉长，现在大家户外散步都推迟到晚上八点以后。"
        ),
        "part3_questions": [
            {
                "question": "What is your favourite season of the year, and why do you enjoy it?",
                "angle_hint": "用体感湿度（low humidity）和视觉色彩（golden foliage）两个具体感官细节支撑偏好。"
            },
            {
                "question": "Does rainy or overcast weather affect your mood and daily plans?",
                "angle_hint": "区分通勤日与休息日的不同心境（a nuisance on commuting mornings vs soothing on lazy Sundays）。"
            },
            {
                "question": "Have summers in your city become noticeably hotter in recent years?",
                "angle_hint": "结合切身生活变化作答，如夜间纳凉时间推迟、随身带便携遮阳伞。"
            }
        ],
        "collocations": [
            {"phrase": "crisp autumn air with low humidity", "zh": "湿度低、清爽宜人的秋日空气"},
            {"phrase": "sweltering and muggy mid-summer afternoons", "zh": "酷热难耐又潮湿闷热的盛夏午后"},
            {"phrase": "curl up by the window listening to the drizzle", "zh": "窝在窗边听淅沥细雨"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "日常公共交通出行（Part 1 日常快答）",
        "linked_themes": ["主力通勤交通工具", "早晚高峰体验", "共享单车接驳", "公交改进建议"],
        "cue_card": "Part 1 Topic: Public Transport & Daily Commuting — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Which form of public transport do you use most frequently in daily life?",
            "What do you usually do to pass the time during your daily commute?",
            "How could public transport in your city be improved for commuters?"
        ],
        "sample_keywords": "underground metro / punctual / shared bike last mile / audio podcasts / night-bus frequency",
        "hidden_story_notes": (
            "【Part 1 黄金法则：结合“地铁 + 共享单车最后一公里”真实生活场景】\n"
            "Q1 思路：主力坐地铁上下班，不受路面堵车影响、准点率极高；出站再骑五分钟共享单车解决最后一公里。\n"
            "Q2 思路：早高峰车厢拥挤不便翻书，通常戴降噪耳机听二十分钟英语播客或每日新闻简报。\n"
            "Q3 思路：希望加密郊区支线公交的晚间班次，并在换乘通道增设更多无障碍扶梯方便拖行李的老人。"
        ),
        "part3_questions": [
            {
                "question": "Which form of public transport do you use most frequently in daily life?",
                "angle_hint": "突出地铁准时免堵车（immune to surface traffic jams），顺带提共享单车接驳。"
            },
            {
                "question": "What do you usually do to pass the time during your daily commute?",
                "angle_hint": "结合车厢拥挤实况，谈戴耳机听播客把通勤碎片时间变成缓冲带。"
            },
            {
                "question": "How could public transport in your city be improved for commuters?",
                "angle_hint": "给出一项具体可感的小建议，例如延长夜间支线接驳巴士或完善无障碍换乘。"
            }
        ],
        "collocations": [
            {"phrase": "bridge the last-mile gap with a shared bicycle", "zh": "用共享单车打通最后一公里接驳"},
            {"phrase": "immune to surface road congestion", "zh": "不受地面道路拥堵影响"},
            {"phrase": "packed like sardines during morning rush hour", "zh": "早高峰挤得像沙丁鱼罐头"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "家常烹饪与街头美食（Part 1 日常快答）",
        "linked_themes": ["自己下厨频率", "拿手家常菜", "外卖与堂食权衡", "地方特色小吃"],
        "cue_card": "Part 1 Topic: Home Cooking & Local Food — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Do you prefer cooking meals at home or eating out at restaurants?",
            "What was the first dish you ever learned to cook by yourself?",
            "Are there any traditional street snacks from your region that visitors must try?"
        ],
        "sample_keywords": "weekday home cooking / less oil and salt / tomato scrambled eggs / crispy scallion pancakes",
        "hidden_story_notes": (
            "【Part 1 黄金法则：讲吃食自带香气与口感词 crispy / savoury / comforting】\n"
            "Q1 思路：工作日偏爱自己做快手简餐，少油少盐更可控，而且切菜备菜的过程其实很解压；周末聚餐才下馆子。\n"
            "Q2 思路：中学暑假第一次独立下厨做番茄炒蛋，起初盐放多了点，但拌在热米饭上依然吃得底朝天。\n"
            "Q3 思路：强烈推荐老巷口现烙的香葱脆皮煎饼，外皮金黄酥脆、刷一层微甜酱料，趁热咬一口满嘴麦香。"
        ),
        "part3_questions": [
            {
                "question": "Do you prefer cooking meals at home or eating out at restaurants?",
                "angle_hint": "按工作日（健康省钱、切菜解压）与周末（社交尝鲜）自然拆分，内容饱满不生硬。"
            },
            {
                "question": "What was the first dish you ever learned to cook by yourself?",
                "angle_hint": "注意全程用一般过去时（tried / added too much salt / tasted），讲一道接地气的家常菜。"
            },
            {
                "question": "Are there any traditional street snacks from your region that visitors must try?",
                "angle_hint": "用口感词（crispy on the outside, tender inside）描绘现做小吃，切忌只报中文拼音。"
            }
        ],
        "collocations": [
            {"phrase": "whip up a wholesome dinner from scratch", "zh": "用新鲜食材快手做一顿健康晚餐"},
            {"phrase": "go easy on cooking oil and sodium", "zh": "少放食用油和盐"},
            {"phrase": "golden and crispy straight off the griddle", "zh": "刚出铁板金黄酥脆"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "阅读习惯与纸质书（Part 1 日常快答）",
        "linked_themes": ["纸质书还是电子墨水屏", "睡前阅读习惯", "偏爱的书籍题材", "重读老书的乐趣"],
        "cue_card": "Part 1 Topic: Reading Habits & Printed Books — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Do you prefer reading printed paper books or e-books on a screen?",
            "What kinds of books or articles do you enjoy reading in your spare time?",
            "Have you ever read the same book more than once?"
        ],
        "sample_keywords": "tactile paper pages / pencilled margin notes / biographies and travelogues / twenty pages before bed",
        "hidden_story_notes": (
            "【Part 1 黄金法则：从触感、无弹窗干扰两个微细节讲纸质书】\n"
            "Q1 思路：通勤赶路看电子墨水屏方便，但睡前深度阅读还是钟爱纸质书——既喜欢纸张翻页的触感，也不会被任何消息通知打断。\n"
            "Q2 思路：偏爱人物传记和历史地理游记，读不同时代普通人如何应对生活变迁让人眼界开阔。\n"
            "Q3 思路：有几本散文集每隔两三年重读一遍，不同人生阶段再看当年用铅笔画线的句子，常有全新感悟。"
        ),
        "part3_questions": [
            {
                "question": "Do you prefer reading printed paper books or e-books on a screen?",
                "angle_hint": "场景化对比：差旅图轻便用电子阅读器，居家深读享受纸张质感与零消息干扰。"
            },
            {
                "question": "What kinds of books or articles do you enjoy reading in your spare time?",
                "angle_hint": "选非虚构传记或人文旅行随笔（biographies and travel essays），顺口谈一句收获。"
            },
            {
                "question": "Have you ever read the same book more than once?",
                "angle_hint": "抓住“重看旧日铅笔批注（revisiting pencilled margin notes）产生新共鸣”这一高分细节。"
            }
        ],
        "collocations": [
            {"phrase": "savour the tactile feel of printed pages", "zh": "品味纸质书页的真实触感"},
            {"phrase": "jot down pencilled notes in the margins", "zh": "在书页空白处用铅笔随手批注"},
            {"phrase": "gain fresh perspective upon a second reading", "zh": "重读时收获全新的视角感悟"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "城市公园与绿地散步（Part 1 日常快答）",
        "linked_themes": ["逛公园的频率", "公园里最常见的市民活动", "口袋公园的价值", "自然绿意对情绪的作用"],
        "cue_card": "Part 1 Topic: City Parks & Green Spaces — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "How often do you visit parks or public gardens in your city?",
            "What do local residents usually do when they gather in city parks?",
            "Do you think modern cities have enough green spaces for everyone?"
        ],
        "sample_keywords": "twice a week / evening brisk walk / tai chi and choir / pocket parks / shade trees",
        "hidden_story_notes": (
            "【Part 1 黄金法则：描绘清晨老人太极与傍晚家庭散步的鲜活市民图景】\n"
            "Q1 思路：每周至少去两三次，晚饭后常绕着家附近的湖滨公园快走四十分钟消食透气。\n"
            "Q2 思路：特别热闹且分时段——清晨大多是退休长辈打太极、合唱老歌，傍晚则是年轻父母溜娃和上班族慢跑。\n"
            "Q3 思路：大型郊野公园不少，但高密度居民区中间还缺步行五分钟可达的街角“口袋公园（pocket parks）”。"
        ),
        "part3_questions": [
            {
                "question": "How often do you visit parks or public gardens in your city?",
                "angle_hint": "给出明确频次（two or three evenings a week）并绑定饭后快走等固定生活习惯。"
            },
            {
                "question": "What do local residents usually do when they gather in city parks?",
                "angle_hint": "按清晨与傍晚两拨人群对比描绘，画面感立刻拉满。"
            },
            {
                "question": "Do you think modern cities have enough green spaces for everyone?",
                "angle_hint": "引入街角口袋公园（neighbourhood pocket parks）概念，展现地道城市生活词汇。"
            }
        ],
        "collocations": [
            {"phrase": "go for a brisk post-dinner stroll around the lake", "zh": "晚饭后绕湖快步走一圈"},
            {"phrase": "shaded neighbourhood pocket parks", "zh": "绿树成荫的街角口袋公园"},
            {"phrase": "a vibrant community hub across generations", "zh": "跨代际共享的活力社区空间"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "线上与线下购物（Part 1 日常快答）",
        "linked_themes": ["网购与实体店分工", "比价与冲动消费", "街边小店的魅力", "退换货体验"],
        "cue_card": "Part 1 Topic: Online & In-Store Shopping — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "What items do you prefer buying online, and what do you still buy in physical shops?",
            "Have you ever bought something on impulse and regretted it later?",
            "Do you enjoy browsing small independent shops or large shopping malls?"
        ],
        "sample_keywords": "bulky household supplies / try on shoes / livestream impulse buy / waffle maker / independent bookshops",
        "hidden_story_notes": (
            "【Part 1 黄金法则：用品类分流（日用品网购 vs 鞋服生鲜线下挑）给出地道回答】\n"
            "Q1 思路：纸巾洗衣液等沉重日用品一律网购送货上门；但跑鞋、外套和新鲜果蔬一定要去实体店亲自试穿挑选。\n"
            "Q2 思路：有一次大促冲动买过一台华夫饼机（bought it on a whim），新鲜了两天就落灰闲置，后来学会加购物车冷静三天再下单。\n"
            "Q3 思路：比起千篇一律的连锁商场，更爱逛街角独立书店和手作杂货铺，店主选品往往充满个人品味。"
        ),
        "part3_questions": [
            {
                "question": "What items do you prefer buying online, and what do you still buy in physical shops?",
                "angle_hint": "按“重物标品网购（bulky staples）vs 需试穿体验品线下买”分类作答，逻辑极其清晰。"
            },
            {
                "question": "Have you ever bought something on impulse and regretted it later?",
                "angle_hint": "举一件吃灰小家电（gathering dust in the cupboard）的真实趣事，注意用过去时。"
            },
            {
                "question": "Do you enjoy browsing small independent shops or large shopping malls?",
                "angle_hint": "对比连锁商场的同质化与独立小店独特选品（curated with personal character）。"
            }
        ],
        "collocations": [
            {"phrase": "have bulky household staples delivered to the doorstep", "zh": "让沉重的家庭日用品直接送货上门"},
            {"phrase": "buy a kitchen gadget on a whim", "zh": "一时兴起冲动买下厨房小工具"},
            {"phrase": "end up gathering dust in the cupboard", "zh": "最终在橱柜里吃灰闲置"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "早晨作息与时间管理（Part 1 日常快答）",
        "linked_themes": ["早起型还是夜猫子", "出门前的晨间惯例", "用清单管理待办事项", "避免迟到的小窍门"],
        "cue_card": "Part 1 Topic: Morning Routine & Time Management — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "Are you more of a morning person, or do you feel more energetic late at night?",
            "What is the very first thing you usually do after waking up?",
            "How do you keep track of important appointments and daily tasks?"
        ],
        "sample_keywords": "early riser / glass of warm water / open curtains / paper desk planner / ten-minute buffer",
        "hidden_story_notes": (
            "【Part 1 黄金法则：把微不足道的晨间动作讲出秩序感】\n"
            "Q1 思路：典型的早起型人（a morning lark），早上七点到十点头脑最清醒，到了晚上十点半以后思路就转不动了。\n"
            "Q2 思路：醒来绝不先摸手机，而是先拉开窗帘让自然光照进来，再喝一大杯温水唤醒身体。\n"
            "Q3 思路：桌上常备一本纸质周历本，每天列出不超过三件核心要事，赴约前习惯预留十五分钟交通缓冲期。"
        ),
        "part3_questions": [
            {
                "question": "Are you more of a morning person, or do you feel more energetic late at night?",
                "angle_hint": "活用地道习语 a morning lark / a night owl，点明自己精力最集中的黄金三小时。"
            },
            {
                "question": "What is the very first thing you usually do after waking up?",
                "angle_hint": "强调“忍住不刷手机，先拉窗帘喝温水”这个具体微习惯，很有生活质感。"
            },
            {
                "question": "How do you keep track of important appointments and daily tasks?",
                "angle_hint": "提及只列三件高优事项（top three priorities）和预留路途缓冲时间（buffer time）。"
            }
        ],
        "collocations": [
            {"phrase": "resist the urge to reach for my phone first thing", "zh": "克制醒来第一件事就摸手机的冲动"},
            {"phrase": "jot down the top three priorities on a desk pad", "zh": "在桌垫便签上记下三件最优先事项"},
            {"phrase": "build in a fifteen-minute buffer against delays", "zh": "预留十五分钟缓冲时间以防延误"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "音乐与日常放松方式（Part 1 日常快答）",
        "linked_themes": ["常听的音乐流派", "专注学习/办公时的背景音", "现场演出体验", "小时候学过的乐器"],
        "cue_card": "Part 1 Topic: Music & Everyday Relaxation — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "What types of music do you listen to in different moods or situations?",
            "Can you concentrate well with background music playing while studying or working?",
            "Did you ever learn to play a musical instrument at school?"
        ],
        "sample_keywords": "acoustic jazz / upbeat pop for jogging / lyrics distract / instrumental piano / recorder at primary school",
        "hidden_story_notes": (
            "【Part 1 黄金法则：区分带歌词音乐与纯器乐对注意力的不同影响】\n"
            "Q1 思路：看场景切换——夜跑快走时听节奏明快的流行乐提神，睡前洗漱则换舒缓的原声吉他或轻爵士。\n"
            "Q2 思路：带歌词的歌会分散阅读注意力，但如果是轻柔的钢琴纯音乐或白噪音，反而能帮我隔绝周围嘈杂杂音。\n"
            "Q3 思路：小学音乐课学过两年竖笛，虽然现在只会吹几首简单民谣，但帮我培养了基本的识谱和节奏感。"
        ),
        "part3_questions": [
            {
                "question": "What types of music do you listen to in different moods or situations?",
                "angle_hint": "绑定运动健身与睡前放松两个具体场景对比曲风（upbeat tracks vs mellow acoustic jazz）。"
            },
            {
                "question": "Can you concentrate well with background music playing while studying or working?",
                "angle_hint": "精准区分带人声歌词（tracks with vocals）与纯器乐（instrumental pieces）对专注度的影响。"
            },
            {
                "question": "Did you ever learn to play a musical instrument at school?",
                "angle_hint": "诚实说学过基础课堂乐器且略显生疏（a bit rusty now），自然真实不编造。"
            }
        ],
        "collocations": [
            {"phrase": "put on mellow instrumental tracks to block out chatter", "zh": "播放舒缓纯音乐隔绝周围闲聊杂音"},
            {"phrase": "upbeat rhythms that keep my walking pace steady", "zh": "让我保持稳健步频的欢快节奏"},
            {"phrase": "my fingerwork is admittedly a bit rusty now", "zh": "老实说我的指法现在有点生疏了"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "体育锻炼与步行健身（Part 1 日常快答）",
        "linked_themes": ["日常坚持的低门槛运动", "健身房还是户外锻炼", "久坐族颈肩放松", "运动对睡眠的帮助"],
        "cue_card": "Part 1 Topic: Sports, Walking & Staying Fit — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "What kind of physical exercise do you do regularly to stay healthy?",
            "Do you prefer exercising outdoors in nature or indoors at a gym?",
            "What is the biggest challenge that stops busy adults from exercising?"
        ],
        "sample_keywords": "brisk evening walks / weekend swimming / fresh breeze outdoors / weather-proof pool / mental inertia",
        "hidden_story_notes": (
            "【Part 1 黄金法则：坦诚讲低门槛可持续运动，比吹嘘极限运动更打动考官】\n"
            "Q1 思路：不追求高强度撸铁，主要靠工作日傍晚快走五千步加周末去游泳馆游四十分钟，温和护膝又好坚持。\n"
            "Q2 思路：天气晴朗时绝对首选户外河边步道，吹着自然风比盯着跑步机屏幕惬意得多；梅雨或严冬才转去室内泳池。\n"
            "Q3 思路：最大阻碍不是缺那一小时，而是下班精疲力尽后的启动惰性（mental inertia），换上运动鞋出门最难。"
        ),
        "part3_questions": [
            {
                "question": "What kind of physical exercise do you do regularly to stay healthy?",
                "angle_hint": "强调“低冲击、可持续”（low-impact and sustainable）的快走或游泳，贴合成年人真实生活。"
            },
            {
                "question": "Do you prefer exercising outdoors in nature or indoors at a gym?",
                "angle_hint": "对比户外风景新鲜感与室内场馆不受天气限制的互补优势。"
            },
            {
                "question": "What is the biggest challenge that stops busy adults from exercising?",
                "angle_hint": "点破下班后的精神疲惫与启动阻力（overcoming post-work mental inertia），见解深刻。"
            }
        ],
        "collocations": [
            {"phrase": "stick to low-impact workouts that are easy on the joints", "zh": "坚持对关节友好的低冲击运动"},
            {"phrase": "beat staring at a treadmill screen indoors", "zh": "比在室内盯着跑步机屏幕强得多"},
            {"phrase": "overcome post-work mental inertia", "zh": "克服下班后的精神启动惰性"}
        ],
    },
    {
        "part": "part1",
        "category": "part1_daily",
        "title": "邻里互助与社区氛围（Part 1 日常快答）",
        "linked_themes": ["与邻居熟悉程度", "代收快递或照看植物", "理想的邻里边界感", "社区节庆小活动"],
        "cue_card": "Part 1 Topic: Neighbours & Community Atmosphere — Answer 3 rapid-fire examiner questions naturally in 20–30 seconds each.",
        "bullets": [
            "How well do you know the neighbours living next door to you?",
            "Have you ever helped a neighbour or received help from one?",
            "What qualities make someone a considerate neighbour in an apartment building?"
        ],
        "sample_keywords": "nods in lift / retired couple / watered plants / homegrown lemons / quiet nights",
        "hidden_story_notes": (
            "【Part 1 黄金法则：用“帮忙浇花获赠柠檬”的小故事展现温和有分寸的邻里温情】\n"
            "Q1 思路：和同层对门的一对退休老夫妻挺熟，平时电梯遇到会聊几句天气和菜价，既有礼貌招呼又不越界打扰。\n"
            "Q2 思路：上个月他们回老家探亲一周，托我每隔两天帮忙给门口盆栽浇水，回来还特意送了我一袋自家亲戚种的鲜柠檬。\n"
            "Q3 思路：公寓楼里最好的邻居就是晚上十点后放轻脚步和电视音量，并且保持楼道整洁不堆放杂物。"
        ),
        "part3_questions": [
            {
                "question": "How well do you know the neighbours living next door to you?",
                "angle_hint": "描绘温和友善且尊重隐私的分寸感（on warm speaking terms while respecting privacy）。"
            },
            {
                "question": "Have you ever helped a neighbour or received help from one?",
                "angle_hint": "用一般过去时讲“出差代浇绿植或代收生鲜包裹”的一件小事即可。"
            },
            {
                "question": "What qualities make someone a considerate neighbour in an apartment building?",
                "angle_hint": "聚焦夜间噪音控制（keeping noise down after 10 p.m.）与公共走廊整洁。"
            }
        ],
        "collocations": [
            {"phrase": "be on warm speaking terms with the couple next door", "zh": "与隔壁夫妇保持热络友好的交谈关系"},
            {"phrase": "water their balcony plants while they were away", "zh": "趁他们外出期间帮忙给阳台植物浇水"},
            {"phrase": "keep household noise to a minimum late at night", "zh": "深夜将居家声响降到最低"}
        ],
    },

    # ==================== Part 2 + Part 3: 18 Cue Cards across 5 Categories ====================
    # ---------- Category 1: person (3 cards) ----------
    {
        "part": "part2_3",
        "category": "person",
        "title": "修钟表与老相机四十年的街角匠人（人物/榜样/热爱职业串题卡）",
        "linked_themes": ["敬佩的手艺人或专业人士", "热爱自己工作的人", "耐心细致的长辈", "对你有启发的一次交谈", "社区里的老街坊"],
        "cue_card": "Describe a person you know who is deeply passionate about their craft or profession.",
        "bullets": [
            "Who this person is and how you first met them",
            "What kind of work they do on a daily basis",
            "What qualities make them stand out in their field",
            "And explain how their attitude has influenced you"
        ],
        "sample_keywords": "Mr Chen / vintage camera repair / magnifying loupe / custom brass gear / patient craftsmanship",
        "hidden_story_notes": (
            "【过去时结识 + 现在时品质描写：inherited / took my grandfather's camera / machined a tiny gear / embodies patience】\n"
            "故事主线：为修爷爷留下的旧机械胶片相机结识了老街巷口的陈师傅。大型商场售后都说早就停产没零件劝我买新的，"
            "他戴着放大目镜耐心排查半小时，自己用黄铜车出一个微型齿轮修好了快门，收费却十分公道。他让我明白真正的专业不是追逐短期快钱，而是沉下心把一门手艺打磨到极致。"
        ),
        "part3_questions": [
            {
                "question": "Why has a 'throwaway culture' replaced repairing broken goods in many modern consumer societies?",
                "angle_hint": "对比流水线规模化制造成本下降、人工维修工时昂贵，以及部分厂商采取计划性报废（planned obsolescence）与不可拆卸设计。"
            },
            {
                "question": "What motivates people to stay committed to one profession for decades besides financial reward?",
                "angle_hint": "从内在自主感、技艺精进的掌控感（intrinsic mastery）以及亲手解决他人实际困难的职业尊严感展开。"
            }
        ],
        "collocations": [
            {"phrase": "take immense pride in meticulous craftsmanship", "zh": "对一丝不苟的匠心手艺深感自豪"},
            {"phrase": "resist the prevailing throwaway consumer culture", "zh": "抵制盛行的用完即弃消费文化"},
            {"phrase": "bring cherished family heirlooms back to life", "zh": "让珍贵的家庭老物件重获新生"}
        ],
    },
    {
        "part": "part2_3",
        "category": "person",
        "title": "手把手教我做传统家常菜的外婆（人物/长辈/生活智慧串题卡）",
        "linked_themes": ["耐心教你生活技能的长辈", "擅长烹饪的人", "家庭中重要的成员", "善于倾听与鼓励的人"],
        "cue_card": "Describe an older family member or mentor who patiently taught you a useful everyday life skill.",
        "bullets": [
            "Who this person is and what your relationship is like",
            "What everyday skill they taught you step by step",
            "How they encouraged you when you made mistakes at first",
            "And explain why their teaching remains meaningful to you"
        ],
        "sample_keywords": "maternal grandmother / handmade dumplings / rolling dough / cracked wrappers / family recipes",
        "hidden_story_notes": (
            "【过去时态强提醒：invited / demonstrated / kneaded / burst open / reassured / passed down】\n"
            "故事主线：刚独立租房时只会煮速冻食品，周末外婆特意叫我回家手把手教擀饺子皮和调馅。起初我擀的皮厚薄不一、下锅破了好几个，"
            "她非但没责备，还笑着把破皮饺子盛自己碗里说“片儿汤更入味”，慢动作示范如何边转面团边发力。如今自己下厨宴请朋友时，总能想起她厨房里的温和耐心。"
        ),
        "part3_questions": [
            {
                "question": "Why are traditional household skills like cooking from scratch or mending clothes becoming less common among young adults?",
                "angle_hint": "结合城市青年学业职场时间挤压、即时外卖与平价成衣极其便利，导致代际家务技能传承断层。"
            },
            {
                "question": "In what ways can grandparents and younger generations mutually benefit from spending regular time together?",
                "angle_hint": "双向互惠视角：长辈传递情绪韧性与生活经验并缓解晚年孤独，年轻人则帮长辈跨越智能手机与挂号出行等数字鸿沟。"
            }
        ],
        "collocations": [
            {"phrase": "pass down time-honoured family recipes", "zh": "传承历史悠久的家庭私房食谱"},
            {"phrase": "guide a clumsy beginner without a trace of impatience", "zh": "毫无不耐烦地引导笨拙的初学者"},
            {"phrase": "bridge the generational gap around the kitchen table", "zh": "在厨房餐桌旁拉近跨代际距离"}
        ],
    },
    {
        "part": "part2_3",
        "category": "person",
        "title": "把荒废角落改成楼下共享花园的退休邻居（人物/好邻居/社区公益串题卡）",
        "linked_themes": ["热心公益的邻居", "喜爱园艺植物的人", "充满活力的退休老人", "为周围带来积极改变的人"],
        "cue_card": "Describe a neighbour or local resident who has made a positive contribution to your community.",
        "bullets": [
            "Who this neighbour is and how you got to know them",
            "What voluntary project or effort they started in the neighbourhood",
            "How other residents reacted and got involved",
            "And explain why you admire their community spirit"
        ],
        "sample_keywords": "retired botany teacher / Auntie Lin / neglected courtyard corner / compost bin / children watering plants",
        "hidden_story_notes": (
            "【过去时叙事 + 现在时影响：cleared / planted / labelled / inspired / greets passers-by】\n"
            "故事主线：小区北角原本有块杂草丛生、堆满废弃花盆的闲置空地。一楼退休生物老师林阿姨主动找物业沟通，自费买了月季苗和木栅栏清理翻土，"
            "还给每种植物挂上手绘科普小木牌。渐渐地不少住户捐出闲置多肉、周末带孩子来认植物除草，一块死角变成了全楼最有人情味的落脚点。"
        ),
        "part3_questions": [
            {
                "question": "Why do people in high-rise urban neighbourhoods often hesitate to take the initiative in improving shared public spaces?",
                "angle_hint": "剖析“旁观者效应与权责模糊（diffusion of responsibility）”——住户普遍认为公共区域纯属物业职责，且担心贴钱出力反惹邻里意见分歧。"
            },
            {
                "question": "How can cities encourage retired professionals to stay socially engaged and contribute their expertise?",
                "angle_hint": "建议设立社区微基金、老年智库志愿者津贴或跨龄导师项目（intergenerational mentoring programmes），盘活银发群体专业经验。"
            }
        ],
        "collocations": [
            {"phrase": "turn an eyesore corner into a thriving pocket garden", "zh": "把碍眼荒废角落变成生机勃勃的小花园"},
            {"phrase": "lead by quiet example rather than preaching", "zh": "用默默行动树立榜样而非说教"},
            {"phrase": "rekindle a sense of shared neighbourhood stewardship", "zh": "重燃邻里共同呵护家园的主人翁意识"}
        ],
    },

    # ---------- Category 2: place (4 cards) ----------
    {
        "part": "part2_3",
        "category": "place",
        "title": "暴雨改道意外邂逅的临江古镇（地点/出行意外/风景串题卡）",
        "linked_themes": ["远离喧嚣的静谧之地", "计划被天气打乱的旅行", "意外发现的好去处", "想带朋友重访的小镇"],
        "cue_card": "Describe a quiet town or scenic place you discovered unexpectedly during a trip.",
        "bullets": [
            "Where you were originally planning to go and with whom",
            "How you ended up visiting this unexpected place instead",
            "What the scenery and local atmosphere were like",
            "And explain why this place left a deeper impression than famous attractions"
        ],
        "sample_keywords": "autumn holiday / mountain road closure / detour riverside town / misty stone alleys / bamboo tea-house",
        "hidden_story_notes": (
            "【过去时态强提醒：set off / got diverted / checked into / wandered / stumbled upon / savoured】\n"
            "故事主线：去年秋天原本和朋友乘车去热门山区景区，半途遇大雨山路临时封闭，被迫在地图上毫不起眼的一座临江古镇落脚过夜。"
            "意外避开了人山人海，次日清晨薄雾未散时走在青石板老街上，在江边竹椅老茶馆听水声喝热茶、看当地渔船收网，体会到不赶打卡清单的松弛之美。"
        ),
        "part3_questions": [
            {
                "question": "Why do many modern tourists prefer tightly packed sightseeing checklists instead of spontaneous exploration?",
                "angle_hint": "从带薪年假稀缺导致的“回本心态（maximising limited annual leave）”与社交媒体打卡从众焦虑切入分析。"
            },
            {
                "question": "How can small historic towns attract tourism revenue without destroying the peaceful daily life of local residents?",
                "angle_hint": "提出游客日承载量预约限流（daily visitor caps）、划定纯居民静音街巷以及将旅游税收反哺老屋修缮。"
            }
        ],
        "collocations": [
            {"phrase": "be diverted off course by torrential rain", "zh": "因倾盆大雨被迫改道偏离原定路线"},
            {"phrase": "turn out to be a blessing in disguise", "zh": "结果证明是因祸得福"},
            {"phrase": "unspoiled by aggressive commercial tourist traps", "zh": "未被过度商业化的游客陷阱所破坏"}
        ],
    },
    {
        "part": "part2_3",
        "category": "place",
        "title": "老城区顶楼改建的社区静音图书馆（地点/安静场所/免费去处串题卡）",
        "linked_themes": ["闹中取静的公共场所", "常去阅读或自习的地方", "设计巧妙的老建筑改造", "不花钱就能享受的好去处"],
        "cue_card": "Describe a quiet public place in your city where you enjoy reading, studying, or thinking.",
        "bullets": [
            "Where this place is located and how you first found it",
            "What the architectural design and interior atmosphere are like",
            "What you usually do when you spend an afternoon there",
            "And explain why you prefer going there instead of staying at home"
        ],
        "sample_keywords": "converted brick textile mill / sawtooth skylight / acoustic timber floor / phone-free zone / focused readers",
        "hidden_story_notes": (
            "【一般现在时描写场所 + 过去时讲首次发现：stumbled across / features / filters out / keeps me focused】\n"
            "故事主线：离家两站地铁、由上世纪旧红砖纺织厂顶层改造的区级公益阅览室。设计师保留了高挑锯齿形天窗引入柔和北向自然光，地面铺了吸音老木板。"
            "在家独处容易分心躺平，但一走进那间静音大厅，看到白发老人和备考青年都沉浸在书页里，自己也能立刻沉下心读完大部头。"
        ),
        "part3_questions": [
            {
                "question": "Why is urban noise pollution becoming increasingly difficult to manage in densely populated cities?",
                "angle_hint": "结合立体高架路网昼夜车流、全天候即时配送交通以及高层紧凑住宅楼板隔音标准偏低三方面作答。"
            },
            {
                "question": "Should municipal governments continue investing tax money in physical public libraries in the digital e-book era?",
                "angle_hint": "强调实体图书馆作为“包容性城市第三空间（inclusive civic third spaces）”的不可替代性：为所有收入阶层提供免费空调暖气、安静书桌与社区文化归属。"
            }
        ],
        "collocations": [
            {"phrase": "an oasis of calm amid bustling city streets", "zh": "繁华都市街区中的一片宁静绿洲"},
            {"phrase": "bathe the reading tables in soft diffused daylight", "zh": "让柔和漫射自然光洒满阅览桌"},
            {"phrase": "foster quiet peer focus without social pressure", "zh": "营造无社交压力的同侪专注氛围"}
        ],
    },
    {
        "part": "part2_3",
        "category": "place",
        "title": "旧货运码头改造的城市河滨湿地公园（地点/城市更新/户外绿地串题卡）",
        "linked_themes": ["喜欢的户外运动或散步场所", "水边的美丽地方", "污染治理成功的环境案例", "周末免费休闲地"],
        "cue_card": "Describe a park, riverside, or natural area in your city that has been attractively renovated.",
        "bullets": [
            "Where this area is and what it used to look like in the past",
            "How the city redesigned and restored the environment",
            "What activities you and other residents enjoy doing there",
            "And explain how this place has improved the quality of urban life"
        ],
        "sample_keywords": "former cargo wharf / rusted cranes preserved / reed wetlands / elevated boardwalk / egrets returned",
        "hidden_story_notes": (
            "【过去与现在对比：used to be fenced off / demolished warehouses / planted reed beds / attracts joggers】\n"
            "故事主线：市区东段河岸十年前还是铁丝网围住的废弃水泥货运码头，泥沙淤积且市民根本走不到水边。后来市政拆掉破旧仓库，铺设架空木栈道并引水种植芦苇湿地净化水质，"
            "还特意保留了两座橙色老起重机作工业历史地标。如今白鹭飞回浅滩，傍晚吹着江风慢跑看落日，成了全城最治愈的公共客厅。"
        ),
        "part3_questions": [
            {
                "question": "When cities redevelop old industrial land, should they prioritise commercial real estate or public parks?",
                "angle_hint": "辩证权衡：商业开发带来短期土地财政，但滨水公共绿地能缓解热岛效应、降低市民慢病医疗支出并提升整片城区的长期宜居价值。"
            },
            {
                "question": "Why is preserving historical landmarks inside newly renovated districts important for a city's identity?",
                "angle_hint": "防止千城一面（homogenised glass skylines），工业遗存或老建筑能锚定城市集体记忆与在地文化辨识度。"
            }
        ],
        "collocations": [
            {"phrase": "reclaim a fenced-off industrial waterfront for the public", "zh": "将封闭工业岸线重新还给公众"},
            {"phrase": "preserve heritage cranes as sculptural landmarks", "zh": "保留历史老起重机作为雕塑感地标"},
            {"phrase": "act as green lungs cooling down the concrete jungle", "zh": "充当为钢铁森林降温的城市绿肺"}
        ],
    },
    {
        "part": "part2_3",
        "category": "place",
        "title": "充满清晨烟火气的传统室内农贸早市（地点/市井烟火/热闹场所串题卡）",
        "linked_themes": ["热闹而充满活力的场所", "买到新鲜地道食材的地方", "带外地朋友体验本地生活的去处", "富有传统特色的街区"],
        "cue_card": "Describe a lively traditional market or shopping place in your city that you enjoy visiting.",
        "bullets": [
            "Where this market is and when is the best time to visit",
            "What kinds of fresh food or local goods are sold there",
            "What sights, sounds, and smells make the atmosphere memorable",
            "And explain why you still visit it despite modern supermarkets"
        ],
        "sample_keywords": "covered morning market / 7 a.m. bustle / dewy greens / sesame aroma / stallholder tips",
        "hidden_story_notes": (
            "【感官细节拉满：ventilated hall / neatly stacked bamboo baskets / aroma of freshly ground sesame / threw in extra spring onions】\n"
            "故事主线：老街文化宫旁翻新过的室内农贸早市，地面干净防滑却保留了十足烟火气。清早七点去最鲜活：竹筐里堆满带露水的时令春笋与河虾，"
            "空气里飘着现磨芝麻酱与刚出笼米糕的甜香。连锁超市虽然方便却冷冰冰，而在早市买鱼买菜时，摊主大叔总会热心教我怎么煲汤去腥，顺手多塞一把小葱。"
        ),
        "part3_questions": [
            {
                "question": "Will traditional local food markets eventually disappear because of large supermarket chains and instant grocery apps?",
                "angle_hint": "分析不会完全消失的原因：生鲜即时配送赢在效率，但升级卫生环境后的传统菜市场凭借超高鲜度、散装零浪费以及人情社交温度正在吸引年轻做饭群体回流。"
            },
            {
                "question": "What role do street markets and small family-run shops play in sustaining local employment and food culture?",
                "angle_hint": "降低个体创业门槛、为周边小农户提供直供销路（shortening farm-to-table supply chains），并守护非标准化地方风味。"
            }
        ],
        "collocations": [
            {"phrase": "brimming with vibrant early-morning energy", "zh": "洋溢着鲜活热闹的清晨烟火气"},
            {"phrase": "seasonal produce glistening with morning dew", "zh": "闪着晨露的时令新鲜蔬果"},
            {"phrase": "human warmth missing from self-checkout supermarkets", "zh": "自助结账超市所缺失的人情温度"}
        ],
    },

    # ---------- Category 3: object (3 cards) ----------
    {
        "part": "part2_3",
        "category": "object",
        "title": "亲手更换电池复活旧平板作专注阅读器（物品/省钱/环保再利用串题卡）",
        "linked_themes": ["保留多年的旧物品", "坏了又修好的东西", "省钱的明智决定", "日常阅读学习离不开的工具"],
        "cue_card": "Describe an old object you repaired or repurposed instead of throwing it away and buying a new one.",
        "bullets": [
            "What the object was and how long you had owned it",
            "What problem made it difficult to use",
            "How you repaired or adapted it for a new everyday purpose",
            "And explain why keeping it meant a lot to you"
        ],
        "sample_keywords": "five-year-old tablet / ageing battery / replacement battery kit / greyscale reading mode / less electronic waste",
        "hidden_story_notes": (
            "【过去时态强提醒：wore out / shut down / ordered a repair kit / pried open / cleared distractions】\n"
            "故事主线：陪伴了我五年的旧平板电脑屏幕依然清晰，唯独电池严重老化，看半小时文章就自动关机，买台新的得花好几千块。"
            "我花几十元买了新电池和吸盘小工具，对照维修图解耐心地用吹风机软化背胶换好电池，顺手清空所有视频购物娱乐应用、调成柔和灰阶护眼模式专门读英文书籍，既省下一笔开销又少制造一件电子垃圾。"
        ),
        "part3_questions": [
            {
                "question": "Should governments require electronics manufacturers to make everyday devices easier and cheaper for consumers to repair?",
                "angle_hint": "支持“维修权法规（Right-to-Repair regulations）”：要求厂商提供平价原厂电池配件、禁止用强力胶封死机身，从源头遏制有害电子废弃物。"
            },
            {
                "question": "Do yearly new product releases genuinely improve people's daily lives, or mostly create artificial dissatisfaction?",
                "angle_hint": "辩证指出：技术成熟期每年的外观微调更多是营销制造换机焦虑（manufactured obsolescence），理性消费者应按真实功能需求更新物品。"
            }
        ],
        "collocations": [
            {"phrase": "extend the usable lifespan of everyday electronics", "zh": "延长日常电子物品的可用寿命"},
            {"phrase": "cut down on hazardous electronic waste", "zh": "减少有害电子废弃物"},
            {"phrase": "turn an ageing device into a distraction-free book reader", "zh": "将老旧设备改造为无干扰的专属阅读器"}
        ],
    },
    {
        "part": "part2_3",
        "category": "object",
        "title": "贴满车票与手绘速写的旅行纸质笔记本（物品/珍藏纪念/非数码物品串题卡）",
        "linked_themes": ["绝不会扔掉的珍贵纪念品", "不贵却意义非凡的物品", "朋友送的贴心礼物", "与旅行回忆相关的物件"],
        "cue_card": "Describe a non-digital object you have kept for many years that holds special personal memories.",
        "bullets": [
            "What this object looks like and how it came into your possession",
            "How you have used it over the years",
            "What specific memories are recorded or preserved inside it",
            "And explain why no smartphone app could ever replace it"
        ],
        "sample_keywords": "leather-bound travel journal / graduation gift / museum ticket stubs / pressed maple leaf / ink handwriting",
        "hidden_story_notes": (
            "【过去时获赠 + 完成时积累：gifted / accompanied / pasted / faded slightly / evokes vivid memories】\n"
            "故事主线：大学毕业时挚友送的一本深绿色皮面空白手账本，七八年来每次去外地旅行都塞在背包侧袋里。里面贴满了博物馆纸质票根、古镇茶馆印章和一片京都捡的红枫书签，"
            "旁边配着当时坐在火车上随手画的街景速写与旅途感悟。手机云相册存了几万张照片反而很少翻看，唯独翻开这本边角磨损的纸本，当年的风声与心境瞬间扑面而来。"
        ),
        "part3_questions": [
            {
                "question": "Why do people still treasure physical keepsakes like handwritten letters or printed photos when cloud storage is practically limitless?",
                "angle_hint": "剖析“稀缺性与物质痕迹（tangible patina of time）”：数码照片复制零成本反而稀释了仪式感，而纸墨褪色与折痕承载着不可复制的时空温度。"
            },
            {
                "question": "Does taking too many photos on smartphones prevent people from truly experiencing important moments in real life?",
                "angle_hint": "指出“镜头中介效应”——过度执着构图修图发社交平台会把注意力从当下感官体验转移到他人点赞评价上。"
            }
        ],
        "collocations": [
            {"phrase": "worn around the edges with a warm patina of age", "zh": "边角微磨、带着岁月温润包浆质感"},
            {"phrase": "tuck ticket stubs and pressed leaves between pages", "zh": "把票根与压平的落叶夹进书页间"},
            {"phrase": "evoke vivid sensory memories that cloud albums lack", "zh": "唤起云端相册所缺乏的鲜活感官记忆"}
        ],
    },
    {
        "part": "part2_3",
        "category": "object",
        "title": "提升清晨幸福感的不锈钢手冲咖啡磨豆套装（物品/实用小工具/好购物串题卡）",
        "linked_themes": ["每天都会用到的实用物品", "物超所值的一次购物", "提升居家生活品质的小工具", "想推荐给朋友的好物"],
        "cue_card": "Describe a practical household or kitchen item you bought that noticeably improved your daily routine.",
        "bullets": [
            "What the item is and why you decided to buy it",
            "How you use it in your daily routine",
            "How much money or time it has saved you",
            "And explain why you are so satisfied with this purchase"
        ],
        "sample_keywords": "manual burr coffee grinder / gooseneck kettle / costly takeaway lattes / three-minute morning ritual / roasted aroma",
        "hidden_story_notes": (
            "【过去时购买 + 现在时日常使用：calculated / invested in / grind fresh beans / paid for itself / sets a calm tone】\n"
            "故事主线：以前每天上班路上去连锁咖啡店买拿铁，一个月不知不觉花掉五六百元还产生一堆一次性纸杯盖。去年生日给自己买了一套不锈钢手摇磨豆机和细嘴手冲壶，"
            "每天清晨花四分钟手摇研磨新鲜咖啡豆、看热水绕圈萃取出浓郁油脂香气，不到两个月就省回了器具钱，更成了开启一天最治愈的清醒仪式。"
        ),
        "part3_questions": [
            {
                "question": "Why are consumers willing to pay high prices for branded takeaway coffee or bubble tea every day?",
                "angle_hint": "不仅买饮品本身，更是在购买职场短暂喘息的“微犒赏心理（affordable daily micro-indulgence）”以及午休社交货币。"
            },
            {
                "question": "What measures work best to reduce single-use plastic and paper packaging in the food and beverage industry?",
                "angle_hint": "对比“自带杯实质性立减优惠（bring-your-own-cup discounts）”与一次性包装押金退还制，远比单纯口号宣传更有效。"
            }
        ],
        "collocations": [
            {"phrase": "pay for itself within less than two months", "zh": "不到两个月就省回了购买成本"},
            {"phrase": "a grounding four-minute morning ritual", "zh": "让人沉静下来的四分钟晨间仪式"},
            {"phrase": "cut out disposable plastic-lined takeaway cups", "zh": "告别带塑料淋膜的一次性外带纸杯"}
        ],
    },

    # ---------- Category 4: event (4 cards) ----------
    {
        "part": "part2_3",
        "category": "event",
        "title": "组织社区闲置书籍漂流市集（事件/组织活动/结识新友串题卡）",
        "linked_themes": ["参与组织的社区活动", "热闹而有意义的周末聚会", "结识志同道合新朋友", "为邻里带来的积极小改变"],
        "cue_card": "Describe a community or neighbourhood event you helped organise that brought local people together.",
        "bullets": [
            "What the event was and why you decided to organise it",
            "What specific preparation tasks you were responsible for",
            "How neighbours interacted with each other on that day",
            "And explain why you felt proud of how the event turned out"
        ],
        "sample_keywords": "courtyard book swap / handwritten review cards / rain canopy / shy neighbours chatted / 300 books exchanged",
        "hidden_story_notes": (
            "【过去时态强提醒：initiated / put up posters / attached sticky notes / broke the ice / circulated over 300 books】\n"
            "故事主线：现代公寓楼里大家每天同乘电梯却互不相识，我和几位爱看书的住户联合居委在中庭办了场周末“以书换书漂流市集”。我设计了一个小巧思："
            "请每位捐书人在扉页贴一张手写推荐卡写下最打动自己的一句话。原本拘谨的邻居围着书评卡片自然破冰聊得热火朝天，一天流转了三百多本好书，还组建了延续至今的月度读书会。"
        ),
        "part3_questions": [
            {
                "question": "Why has face-to-face interaction among neighbours declined so sharply in modern apartment buildings?",
                "angle_hint": "分析高层电梯住宅缺乏传统街巷院落过渡空间、城市租客流动性高（high tenant turnover）以及家政外卖消解了日常借物互助需求。"
            },
            {
                "question": "What personal benefits do citizens gain from volunteering in unpaid community events?",
                "angle_hint": "除增强在地归属感（sense of civic belonging）外，还能锻炼跨年龄层沟通协调力并有效缓解大都市原子化孤独。"
            }
        ],
        "collocations": [
            {"phrase": "break the ice among reserved apartment neighbours", "zh": "在拘谨的公寓邻里间打破沉默破冰"},
            {"phrase": "attach handwritten recommendation notes inside covers", "zh": "在扉页附上亲笔书写的推荐便签"},
            {"phrase": "strengthen grassroots neighbourhood cohesion", "zh": "增强基层邻里社区凝聚力"}
        ],
    },
    {
        "part": "part2_3",
        "category": "event",
        "title": "晚高峰地铁站帮外地年长夫妇规划换乘路线（事件/助人为乐/暖心经历串题卡）",
        "linked_themes": ["帮助陌生人的暖心经历", "公共交通上的难忘插曲", "解决紧急小困难", "被人真诚感谢的时刻"],
        "cue_card": "Describe an occasion when you went out of your way to help a stranger in public.",
        "bullets": [
            "When and where you encountered this person",
            "What difficulty they were facing at that moment",
            "How you helped them solve the problem step by step",
            "And explain how the interaction made you feel afterwards"
        ],
        "sample_keywords": "Friday rush hour / metro interchange / elderly couple / dead battery / drew transfer map",
        "hidden_story_notes": (
            "【过去时态强提醒：spotted / looked overwhelmed / lent my power bank / wrote down stops / escorted them to the lift】\n"
            "故事主线：某周五晚高峰换乘大站人潮汹涌，我注意到一对拎着大行李箱的外地老夫妻站在电子线路图前手足无措——老人手机没电关机了，赶去火车站看望刚生宝宝的女儿又怕坐反方向。"
            "我先借移动电源帮他们开机给女儿报平安，再用便签纸大字写清换乘站名和出站口，一路帮提箱子送到无障碍直梯进站，老人朴实的连声道谢让我整晚心里都暖洋洋的。"
        ),
        "part3_questions": [
            {
                "question": "Does rapid digitalisation of public services, such as QR-code tickets and cashless kiosks, unfairly exclude elderly citizens?",
                "angle_hint": "直击“无现金与纯扫码化弊端”：技术提效不应以牺牲老年与视障群体出行权为代价，车站医院必须保留人工现金窗口与清晰大字导视。"
            },
            {
                "question": "Why are people in big cities sometimes reluctant to offer help to strangers compared with small-town residents?",
                "angle_hint": "结合通勤节奏紧迫、信息过载导致的心理防御边界，以及对街头求助真伪缺乏安全感客观剖析。"
            }
        ],
        "collocations": [
            {"phrase": "look completely overwhelmed amid the rush-hour crowd", "zh": "在高峰人潮中显得完全不知所措"},
            {"phrase": "write down the transfer stops in bold legible print", "zh": "用清晰醒目的大字写下换乘站点"},
            {"phrase": "bridge the digital divide with a simple act of kindness", "zh": "用举手之劳的善意弥合数字鸿沟"}
        ],
    },
    {
        "part": "part2_3",
        "category": "event",
        "title": "因大雪高铁晚点改在候车室分享年货的除夕重逢（事件/延误改期/亲友聚会串题卡）",
        "linked_themes": ["因交通延误被打乱的计划", "一次难忘的亲友相聚", "漫长等待中的愉快时刻", "坏运气变成美好回忆"],
        "cue_card": "Describe an occasion when a transport delay or schedule change led to an unexpectedly warm experience.",
        "bullets": [
            "Where you were travelling and why the delay happened",
            "How long you had to wait and with whom",
            "How you made the best of the waiting time together",
            "And explain why you still remember that delayed gathering fondly"
        ],
        "sample_keywords": "winter blizzard / high-speed train delayed / old schoolmate same hall / shared thermos tea / roasted chestnuts",
        "hidden_story_notes": (
            "【过去时态强提醒：struck / got delayed four hours / bumped into / unpacked snacks / chatted non-stop】\n"
            "故事主线：前年冬末寒潮暴雪导致返乡高铁晚点近四个小时，候车大厅挤满焦急旅客。正当我叹气时，竟在检票口偶遇了五年没见的高中同桌！"
            "我们干脆找了两张边角座位，把各自背包里带给家人的糖炒栗子、卤牛肉和保温杯热茶摊开办了场“候车厅微型茶话会”，畅聊各自毕业后的跌宕经历，四小时一晃而过，成了那年最暖心的重逢。"
        ),
        "part3_questions": [
            {
                "question": "How has high-speed rail changed regional economic development and family lifestyles in countries with vast territories?",
                "angle_hint": "从“时空压缩效应”切入：催生跨城双城通勤圈、带动沿线中小城市周末旅游，也让异地工作子女高频返乡探望父母成为常态。"
            },
            {
                "question": "What responsibilities should airlines and railway operators fulfil when severe weather causes long passenger delays?",
                "angle_hint": "强调高频透明的信息通报（transparent real-time updates）、免费饮水热食保障以及便捷免手续费的退改签衔接。"
            }
        ],
        "collocations": [
            {"phrase": "be stranded in the departure hall by a sudden blizzard", "zh": "因突如其来的暴风雪滞留在候车大厅"},
            {"phrase": "bump into an old schoolmate purely by chance", "zh": "纯属巧合偶遇多年未见的老同学"},
            {"phrase": "make the best of a frustrating four-hour delay", "zh": "把原本恼人的四小时延误过得有声有色"}
        ],
    },
    {
        "part": "part2_3",
        "category": "event",
        "title": "夏夜在草坪露天剧场观看交响乐演出（事件/文化演出/难忘夜晚串题卡）",
        "linked_themes": ["观看过的精彩现场演出", "印象深刻的文化艺术活动", "户外的美好夏夜", "与家人朋友共享的时光"],
        "cue_card": "Describe a live performance, concert, or cultural show you attended that impressed you deeply.",
        "bullets": [
            "What kind of performance it was and where it was held",
            "Whom you went there with",
            "What made the live atmosphere special compared with recordings",
            "And explain how you felt during and after the performance"
        ],
        "sample_keywords": "open-air botanical garden / summer symphony concert / picnic mat / evening cicadas / acoustic resonance",
        "hidden_story_notes": (
            "【过去时态强提醒：booked / spread a mat / fell silent / echoed across the lawn / gave a standing ovation】\n"
            "故事主线：去年夏末和父母去植物园草坪露天剧场听了一场市民公益交响音乐会。没有传统音乐厅正襟危坐的拘束感，大家席地坐在野餐垫上吹着晚风；"
            "当大提琴独奏响起时，远处树梢蝉鸣与琴声奇妙交融，全场几百名观众自发屏息静听，结尾返场曲时全场鼓掌合唱，那种真实的声场共振是耳机里绝对听不到的。"
        ),
        "part3_questions": [
            {
                "question": "Why are people still eager to buy tickets for live concerts and theatre plays when high-definition recordings are free online?",
                "angle_hint": "剖析“不可复制的临场感与集体情绪共鸣（shared collective euphoria）”——现场声学震动、演员即兴火花与千人同频呼吸是屏幕无法模拟的。"
            },
            {
                "question": "Should governments subsidise symphony orchestras, traditional opera, and public art festivals with public funds?",
                "angle_hint": "肯定公共文化普惠价值：降低高雅艺术与非遗戏曲票价门槛，避免文化消费沦为少数精英特权，同时培育城市美育素养。"
            }
        ],
        "collocations": [
            {"phrase": "free from the stiff formality of traditional concert halls", "zh": "摆脱传统音乐厅正襟危坐的拘束感"},
            {"phrase": "experience goosebumps from live acoustic resonance", "zh": "因现场真实声学共鸣而震撼起鸡皮疙瘩"},
            {"phrase": "break into a spontaneous standing ovation", "zh": "自发爆发热烈的起立鼓掌"}
        ],
    },

    # ---------- Category 5: experience (4 cards) ----------
    {
        "part": "part2_3",
        "category": "experience",
        "title": "从零死磕学会自由泳换气（经历/实用技能/克服恐惧串题卡）",
        "linked_themes": ["课外掌握的实用技能", "坚持下来的健康习惯", "起初很难后来享受的事", "听取的宝贵建议", "克服心理障碍"],
        "cue_card": "Describe a practical physical or everyday skill you took a long time to master as an adult.",
        "bullets": [
            "What the skill is and why you decided to learn it",
            "Who taught or guided you during the learning process",
            "What specific difficulty frustrated you most at the beginning",
            "And explain how mastering this skill benefits your life today"
        ],
        "sample_keywords": "freestyle swimming / stiff neck / choked water / exhale underwater / shoulder relief",
        "hidden_story_notes": (
            "【过去时态强提醒：signed up / panicked / choked / slowed down / practised drills / paid off】\n"
            "故事主线：长期伏案办公学习导致颈肩僵硬酸痛，听医生建议报名学标准自由泳。头两周因为怕呛水总本能地猛抬头吸气，结果下半身立刻下沉游不出十米；"
            "后来泳池一位耐心的老教练点醒我“水下像吹泡泡一样持续匀速吐气，转头贴水面吸气”，我夹着浮板拆解动作苦练两个月，终于能一口气顺畅游完一千米，如今成了每周最解压的放空时刻。"
        ),
        "part3_questions": [
            {
                "question": "Why do adults often find it harder to acquire new physical or artistic skills than young children?",
                "angle_hint": "除业余时间碎片化外，重点点出成年人更害怕当众出丑的完美主义包袱（heightened self-consciousness and fear of looking clumsy）。"
            },
            {
                "question": "Can short instructional videos online replace in-person coaches when people learn practical physical skills?",
                "angle_hint": "短视频适合零成本入门看懂原理，但无法提供实时姿势纠偏反馈（real-time posture correction），盲目模仿反而容易发力错误受伤。"
            }
        ],
        "collocations": [
            {"phrase": "counteract a sedentary desk-bound routine", "zh": "抵消长期久坐伏案日常带来的身体负担"},
            {"phrase": "break complex movements into manageable drills", "zh": "将复杂动作拆解为易掌握的分解练习"},
            {"phrase": "slip into a meditative state of rhythmic flow", "zh": "进入富有节奏的冥想般心流状态"}
        ],
    },
    {
        "part": "part2_3",
        "category": "experience",
        "title": "周日全天断网徒步郊外山脊线（经历/远离屏幕/户外解压串题卡）",
        "linked_themes": ["不看手机的充实一天", "喜欢的户外徒步经历", "缓解脑力疲劳的有效方式", "贴近大自然的体验"],
        "cue_card": "Describe a memorable day when you intentionally disconnected from smartphones and digital screens.",
        "bullets": [
            "Why you decided to take a full break from digital devices",
            "Where you went and whom you spent that day with",
            "What activities filled your time without checking a phone",
            "And explain how you felt physically and mentally that evening"
        ],
        "sample_keywords": "notification fatigue / suburban ridge trail / paper contour map / pine forest breeze / deep restful sleep",
        "hidden_story_notes": (
            "【过去时态强提醒：switched off / packed a paper map / climbed / noticed birdcalls / slept soundly】\n"
            "故事主线：连续忙完一个高强度季度考核后感觉注意力彻底碎片化，连看两页书都想摸手机。某个晴朗周日我索性把智能手机留在家抽屉里，只带一张纸质等高线地图、公交卡和保温杯去郊区走十二公里山脊步道。"
            "没有了随时拍照发社交圈的念头，感官反而变得格外敏锐，听清了风吹松林的沙沙声，当晚睡了半年来最深沉踏实的一觉。"
        ),
        "part3_questions": [
            {
                "question": "Why do so many people feel restless or anxious when they cannot check their smartphones for just a couple of hours?",
                "angle_hint": "剖析即时工作消息响应压力（always-on availability expectations）与短视频信息流间歇性多巴胺反馈制造的错失恐惧（FOMO）。"
            },
            {
                "question": "Should companies be discouraged or restricted from messaging employees about non-urgent work outside contracted hours?",
                "angle_hint": "讨论“下班离线权（Right to Disconnect）”：对非应急岗位划清休息边界有助于防止职业倦怠（burnout），反而提升白天的真实专注效率。"
            }
        ],
        "collocations": [
            {"phrase": "recover from fragmented attention spans", "zh": "从碎片化的注意力损耗中恢复过来"},
            {"phrase": "unplug from relentless notification pings", "zh": "从无休止的消息提示音中彻底抽离断联"},
            {"phrase": "experience genuine mental rejuvenation in nature", "zh": "在大自然中获得真正的精神焕新恢复"}
        ],
    },
    {
        "part": "part2_3",
        "category": "experience",
        "title": "戒掉熬夜刷短视频养成晨间河畔快走习惯（经历/积极改变/自律作息串题卡）",
        "linked_themes": ["为改善健康做出的积极改变", "坚持下来的日常好习惯", "需要很强自律才能做到的事", "让你精力更充沛的决定"],
        "cue_card": "Describe a positive lifestyle change you made that significantly improved your daily energy and wellbeing.",
        "bullets": [
            "What unhealthy habit you wanted to replace and why",
            "What concrete small steps you took to build the new routine",
            "What temptations or setbacks almost made you quit early on",
            "And explain what noticeable changes you have experienced since then"
        ],
        "sample_keywords": "bedtime scrolling / charger outside / sneakers by door / morning river walk / sharper focus",
        "hidden_story_notes": (
            "【过去时改变动作 + 现在完成时持续收益：used to scroll past midnight / moved my charger / laid out trainers / has boosted】\n"
            "故事主线：过去常陷入“报复性熬夜”，关灯后躺床上刷短视频到凌晨一点，次日整天昏沉靠浓咖啡硬撑。三个月前我下决心调整环境而非空拼毅力："
            "把手机充电器移到客厅、买了个传统小闹钟放床头，睡前把运动鞋摆在玄关。头五天早起很挣扎，但走出门吹着清晨微风沿河快走半小时后浑身通泰，如今不仅入睡极快，上午专注力也翻了一倍。"
        ),
        "part3_questions": [
            {
                "question": "Why do preventive public health campaigns often fail to persuade people to change sedentary habits or poor diets?",
                "angle_hint": "运用行为经济学“当下偏见（present bias）”：垃圾食品和躺刷手机提供即时快感，而慢性病风险在几十年后才显现，单纯吓唬式宣传远不如改造步行道与食堂健康餐供给有效。"
            },
            {
                "question": "Do wearable fitness trackers and step-counting apps genuinely motivate long-term exercise, or lose their appeal quickly?",
                "angle_hint": "初期数据可视化与打卡勋章有助于建立基准意识，但长期坚持必须从外在数字攀比转向内生愉悦感，否则一旦断签反而容易彻底放弃。"
            }
        ],
        "collocations": [
            {"phrase": "break the cycle of revenge bedtime procrastination", "zh": "打破报复性熬夜的恶性循环"},
            {"phrase": "redesign the environment instead of relying on sheer willpower", "zh": "改造物理环境而非单纯硬拼意志力"},
            {"phrase": "wake up refreshed without groggy morning brain fog", "zh": "神清气爽地醒来，不再有晨起脑雾昏沉感"}
        ],
    },
    {
        "part": "part2_3",
        "category": "experience",
        "title": "第一次独自乘绿皮慢火车去陌生古城探索（经历/独自出行/跳出舒适圈串题卡）",
        "linked_themes": ["第一次独自尝试的新事物", "难忘的短途火车旅行", "让你变得更自信独立的经历", "不寻常的周末假期"],
        "cue_card": "Describe the first time you travelled to an unfamiliar city completely on your own.",
        "bullets": [
            "Which city you visited and why you chose to go solo",
            "How you prepared for the trip and travelled there",
            "What you did and whom you talked to during the journey",
            "And explain what you learned about yourself from travelling alone"
        ],
        "sample_keywords": "schedules clashed / overnight slow train / walled city / vintage bicycle / peaceful solitude",
        "hidden_story_notes": (
            "【过去时态强提醒：clashed / booked a solo ticket / felt hesitant / cycled along city walls / struck up a conversation / gained confidence】\n"
            "故事主线：去年五一原本约好同游的朋友临时加班去不了，我犹豫再三没有退票，人生第一次独自坐绿皮慢火车去了一座北方千年古城。"
            "第一天独自吃晚饭时还有点尴尬，第二天租了辆单车按自己节奏在老城墙根串巷子、在博物院对着一件青铜器足足看了半小时也没人催促，还在青年旅舍露台和天南海北的旅人聊得投机。这次独行让我发现自己完全有能力妥善安排陌生旅途并享受独处。"
        ),
        "part3_questions": [
            {
                "question": "Why has solo travel, solo dining, and living alone become much more socially accepted among young adults today?",
                "angle_hint": "结合都市晚婚单身比例上升、个体自我探索意识觉醒，以及一人食餐厅与完善治安交通大幅降低了独行门槛展开。"
            },
            {
                "question": "What qualities or life skills do young people develop through travelling independently that classroom textbooks cannot teach?",
                "angle_hint": "提炼三项实战软技能：突发状况应变决策力（on-the-spot troubleshooting）、预算规划自律以及对多元地域习俗的跨文化包容心。"
            }
        ],
        "collocations": [
            {"phrase": "step outside my comfort zone and travel solo", "zh": "跳出舒适圈开启独自旅行"},
            {"phrase": "explore winding alleys entirely at my own unhurried pace", "zh": "完全按自己从容不迫的节奏探索蜿蜒老巷"},
            {"phrase": "tell the difference between loneliness and rewarding solitude", "zh": "分清孤单寂寞与充实独处之间的差别"}
        ],
    },
]
