# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Speaking Final Shard (`shard_17_is06_is09.py`)
=================================================================================

Covers Units `IS06` .. `IS09` for `ielts_speaking_course`:
  - `IS06`: Part 2 Event narrative — Three-tense layering, conflict-to-closure & 1-to-4 transfer
  - `IS07`: Part 3 Abstract Depth I — De-personalised demographic segmentation & societal drivers
  - `IS08`: Part 3 Abstract Depth II — Spoken concession, generational contrast & hedged speculation
  - `IS09`: Live Exam Rescue — Buying-time buffers, polite clarification, self-repair & 14-min flywheel
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List

_REPO_ROOT = Path(__file__).resolve().parents[3]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))

from scripts.v10_mastery_data._shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_spot_and_fix_choice,
    make_surgery_point,
    make_variant,
)

SHARD_ID = "shard_17_is06_is09"
TARGET_PACK_KEY = "ielts_speaking_course"

_DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "前往雅思口语全真三部分模考飞轮",
    "descriptionZh": "在连续 Part 1→2→3 仿真压测中检验母题迁移、抽象分层与自然救场。",
    "targetHash": "#/benchmark/ielts/speaking",
    "estimatedMinutes": 15,
}


# =============================================================================
# Unit IS06 — Part 2 Event & Experience Mother-Topic
# =============================================================================

_IS06_DRAFT_BEFORE = (
    "Last autumn I went to Edinburgh with my teammates for a design pitch, and our train stopped "
    "near York for two hours. Also, we could not practise offline because I forgot to save our "
    "new slides before leaving, so I felt very nervous. With only forty minutes left, we used "
    "mobile data in a quiet station café to give our opening talk. From that trip, I learned to "
    "stay calm and always keep an offline backup."
)

_IS06_DRAFT_AFTER = (
    "Last autumn, while my teammates and I were travelling to Edinburgh for a university design "
    "pitch, our train came to a sudden halt outside York. To make matters worse, we couldn't "
    "practise offline because I had forgotten to save our updated slides before we left. With barely "
    "forty minutes before our slot, I made the tough call to deliver our opening live from a "
    "quiet station café over mobile data. Looking back, that close call taught me to stay calm "
    "under pressure and always keep an offline backup."
)

IS06: Dict[str, Any] = {
    "unitId": "IS06",
    "atomId": "atom:ielts:speaking_is06",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 6,
    "code": "IS06",
    "titleZh": "Part 2 四大母题深拆（四）：事件与经历类（Event — 背景铺垫 → 突发冲突转折 → 解决闭环与时态三叠浪）",
    "subtitleZh": "戒掉全程一般过去时记流水账：用过去进行时铺动态背景、过去完成时补前因、一般过去时推突发高潮，一套真实经历灵活迁移四大事件题卡",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么你的 Part 2 事件题从头到尾没卡壳，语法项（GRA）和流利连贯度（FC）却依然卡在 5.5？",
        "scenarioContextZh": "90% 考生讲经历只用单一一般过去时（I went... Then it rained... Then I waited... Finally I arrived...）平铺直叙记流水账！考官在 Part 2 事件题最期待听到“动态背景 + 事先隐患 + 突发转折”的时态立体层次与真实冲突张力。",
        "contrastivePair": {
            "wrongSentence": "Last winter I travelled to York. The train stopped on the track. I forgot my charger at home, so my phone died.",
            "wrongNoteZh": "连续四个单薄的一般过去时短句像报电报流水账，看不出事件发生时的场景纵深与先后因果折叠。",
            "rightSentence": "While I was travelling to York last winter, our train ground to a halt — and panic set in because I had left my charger behind.",
            "rightNoteZh": "was travelling 铺开行进画面，ground to a halt 切入突发冲突，had left 精准回溯事先落下的隐患，三层时态一气呵成！",
            "speakRightText": "While I was travelling to York last winter, our train ground to a halt, and panic set in because I had left my charger behind.",
        },
        "cognitiveInsightZh": "事件母题 7 分叙事公式 = 时态三叠浪（过去进行时铺底 + 过去完成时埋前因 + 一般过去时炸高潮）+ 感官冲突细节 → 具体破局动作 → 去说教化真实余味，同一经历换聚光灯即可迁移四类事件题！",
        "entryQuickCheck": make_quick_check(
            "is06_s1_qc1",
            "在 Part 2 描述“一次旅途突发延误”的开场 15 秒，哪句最能瞬间亮出 Band 7+ 的时态层次感（GRA）？",
            "I was heading to Manchester for an interview when a signal failure halted our train, and I panicked because I had left my charger at home.",
            [
                (
                    "I went to Manchester last month, then the train stopped on the way, then my laptop battery ran out, and then I felt very sad deep inside my heart.",
                    "全程只重复 then + 单一一般过去时记流水账，且 very sad deep inside my heart 属中式直译空洞抒情。",
                    "core:tense_boundary",
                ),
                (
                    "With reference to transportation delays, railway malfunctions frequently exert detrimental consequences on passengers' punctuality in society.",
                    "把 Part 2 个人亲历故事背成了 Task 2 交通议论文套话，完全偏离“描述你的一次经历”题卡要求。",
                    "ielts:speaking_intonation",
                ),
                (
                    "Next month I usually travel to Manchester by train while the railway signal is failing and my battery has already died before yesterday.",
                    "时间副词 Next month、频度词 usually 与现在完成时、过去时间 yesterday 严重混搭冲突，时间轴彻底崩塌。",
                    "core:tense_boundary",
                ),
            ],
            "在同一复合句内自然叠合 was heading（背景进行）、halted/panicked（突发主线）与 had left（过去的过去前因），画面与语法双高分。",
            speak_text="I was heading to Manchester for an interview when a signal failure halted our train, and I panicked because I had left my laptop charger at home.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is06_sl1_tense_trilogy",
                "branchTag": "event_tense_trilogy",
                "badge": "叙事机制 1",
                "headlineZh": "时态三叠浪（Three-Tense Layering）：背景进行时 + 前因完成时 + 高潮过去时",
                "explanationZh": "告别从头到尾只会 did / went / saw！开篇用 Past Continuous（I was preparing for...）把考官拉进正在推进的现场；紧接着用 Past Simple（when suddenly...）引爆意外转折；再用 Past Perfect（because I had overlooked...）交代转折发生前早已埋下的伏笔。",
                "formulaText": "I was preparing for [背景进行] + when suddenly [突发高潮 Past Simple] + because I had overlooked [前因回溯 Past Perfect].",
                "contrastivePair": {
                    "wrongSentence": "I prepared for our club concert, and I noticed the microphone did not work because nobody checked the cables before.",
                    "wrongNoteZh": "“准备进行中”与“事先没检查”全部挤压在同一平面的一般过去时里，失去叙事远近景纵深。",
                    "rightSentence": "I was preparing for our club concert when suddenly the main microphone cut out, largely because we had overlooked testing the spare cables beforehand.",
                    "rightNoteZh": "was preparing 营造临上场紧张镜头，cut out 制造突发故障，had overlooked 精准锚定事发前的疏漏。",
                    "speakRightText": "I was preparing for our club concert when suddenly the main microphone cut out, largely because we had overlooked testing the spare cables beforehand.",
                },
                "microCheck": make_quick_check(
                    "is06_s2_qc1",
                    "想表达“当我们正在登机口排队时，我突然发现自己事先把护照落在了安检托盘里”，哪句时态折叠最精准？",
                    "While we were queueing at the boarding gate, I suddenly realised that I had left my passport in the security tray.",
                    [
                        (
                            "While we queued at the boarding gate tomorrow, I suddenly realise that I leave my passport in the security tray.",
                            "tomorrow 将过去经历误写成将来，且主从句 realise / leave 滞留在一般现在时，时态全面失控。",
                            "core:tense_boundary",
                        ),
                        (
                            "While we had queued at the boarding gate, I was suddenly realising that I left my passport in the security tray.",
                            "把背景排队与事先落护照的先后顺序彻底颠倒，且瞬间动词 realise 不宜用于进行时 was realising。",
                            "core:tense_boundary",
                        ),
                        (
                            "We are queueing at the boarding gate last summer when I have suddenly realised my passport is staying in the tray.",
                            "过去明确时间 last summer 严禁搭配现在进行时 are queueing 与现在完成时 have realised。",
                            "core:tense_boundary",
                        ),
                    ],
                    "背景持续动作用 were queueing（过去进行），突发察觉用 realised（一般过去），更早发生的遗落动作用 had left（过去完成）。",
                    speak_text="While we were queueing at the boarding gate, I suddenly realised that I had left my passport in the security tray.",
                ),
            },
            {
                "sliceId": "is06_sl2_conflict_closure",
                "branchTag": "sensory_conflict_closure",
                "badge": "叙事机制 2",
                "headlineZh": "感官张力 → 具象破局闭环 → 去口号化真实复盘（Genuine Takeaway）",
                "explanationZh": "别用 I felt very nervous, finally I solved it 一笔带过核心高潮！用时间倒计时与体感细节（with barely twenty minutes to spare, my heart sank）拉满张力，写出分步自救动作（Instead of panicking, I broke the task down...），结尾拒绝背诵道德口号，只谈具体的认知改变（Looking back, that hiccup taught me...）。",
                "formulaText": "时间/体感张力 (With barely... to spare, my heart sank) → 破局动作 (Instead of panicking, I ended up -ing) → 真实余味 (Looking back, it taught me...)",
                "contrastivePair": {
                    "wrongSentence": "I was very anxious about the problem, but finally I tried my best to solve it, which taught me failure is the mother of success.",
                    "wrongNoteZh": "跳过具体怎么解决的过程，结尾硬贴中式谚语口号 failure is the mother of success，考官一听就觉空洞虚假。",
                    "rightSentence": "With barely twenty minutes to spare, my heart sank — yet instead of panicking, I sketched our key charts on a flip chart, which taught me to stay adaptable when tech fails.",
                    "rightNoteZh": "倒计时紧迫感 + 手绘图表替代投影的真实细节 + “技术掉链子时保持灵活”的具体复盘，真实可信。",
                    "speakRightText": "With barely twenty minutes to spare, my heart sank, yet instead of panicking, I sketched our key charts on a flip chart, which taught me to stay adaptable when tech fails.",
                },
                "microCheck": make_quick_check(
                    "is06_s2_qc2",
                    "Part 2 事件题最后 15 秒收尾谈“这件事带给你的收获”时，哪句最自然真实、零背书口号感？",
                    "Looking back, that unexpected hiccup taught me to stay level-headed under pressure and always pack an offline backup.",
                    [
                        (
                            "In conclusion, as the famous proverb goes, where there is a will there is a way for every citizen in the world.",
                            "堆砌书面结尾词 In conclusion、老套谚语与泛指 every citizen，背诵模板味极重且脱离具体经历。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "To sum up the aforementioned incident, transport authorities ought to allocate substantial public funds to prevent regional rail delays.",
                            "用公文词 aforementioned 与政府拨款宏大倡议收尾，把个人叙事跑偏成了大作文政策建议段。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "From that day I became a completely perfect person who never made any mistake again in my entire academic career.",
                            "夸张失真的绝对化表态“从此变成零失误完人”缺乏真实生活质感，也无法展现细腻的反思词汇。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "用口语回望词 Looking back + 小插曲 hiccup + 具体行为习惯改变（冷静应对、常备离线备份），自然收束闭环。",
                    speak_text="Looking back, that unexpected hiccup taught me to stay level-headed under pressure and always pack an offline backup.",
                ),
            },
            {
                "sliceId": "is06_sl3_episode_pivot",
                "branchTag": "event_cross_topic_pivot",
                "badge": "迁移机制 3",
                "headlineZh": "一材四迁聚光灯法则：同一段车站应急经历覆盖四大高频事件题卡",
                "explanationZh": "考前无需死背二十篇故事！准备一段包含“旅途受阻 + 两难拍板 + 顺手助人 + 团队补位”的立体真实经历（如参赛途中列车因暴风雨停运），根据题卡关键词切换聚光灯权重即可零违和迁移。",
                "formulaText": "旅途延误题→放大停运与改签 | 艰难决定题→放大远程连线拍板 | 帮助他人题→放大共享热点帮老人改签 | 团队挑战题→放大四人拆页补位",
                "contrastivePair": {
                    "wrongSentence": "Card: Describe a time you helped someone. -> I want to talk about our train delay to Edinburgh. We waited two hours and won the design prize. Oh, I also smiled at a passenger.",
                    "wrongNoteZh": "生搬硬套旧素材却忘了调焦，前 90 秒全在讲自己比赛获奖，最后两秒才顺带提一句别人，严重偏题扣分！",
                    "rightSentence": "While our team was stranded at York Station during a rail delay, I spotted an elderly traveller struggling with the railway ticket app, so I shared my hotspot and sorted out her replacement ticket.",
                    "rightNoteZh": "保留熟悉的“约克站列车停运”真实背景仅用半句铺垫，聚光灯立刻锁定“帮老奶奶共享热点改签车票”的核心助人动作！",
                    "speakRightText": "While our team was stranded at York Station during a rail delay, I spotted an elderly traveller struggling with the railway ticket app, so I shared my hotspot and sorted out her replacement ticket.",
                },
                "microCheck": make_quick_check(
                    "is06_s2_qc3",
                    "用“赴爱丁堡参赛途中列车停运”同一经历迁移回答 'Describe a difficult decision you had to make' 时，高潮段聚光灯应锁定哪里？",
                    "重点展开距离答辩仅剩四十分钟时，权衡继续死等列车还是果断在站台咖啡馆用手机热点远程开讲的两难抉择",
                    [
                        (
                            "花整整九十秒背诵爱丁堡城堡的历史建筑风貌与当地特色美食，只在最后一句随口补一句我当时决定去那里旅游散心",
                            "把事件抉择题讲成了地点风光描写题，核心考点“为什么这个决定艰难”完全悬空。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "全程抱怨铁路公司票价太贵并背诵三段城市轨道交通基础设施改革与公共财政补贴的大作文议论模板",
                            "脱离个人具体决定经过，滑向泛泛的公共政策抱怨，违背 Part 2 个人叙事评分要求。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "只背诵三个队友各自的性格外貌与业余爱好，完全不提当天旅途中遇到了什么突发状况或备选应急方案",
                            "错把人物题素材原封不动照搬到事件决定题，缺乏选项冲突与拍板闭环。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "迁移母题的铁律是“背景可复用，高潮必扣题”：艰难决定题必须让考官听见两个选项的利弊拉锯与拍板结果。",
                    speak_text="With barely forty minutes before our slot, I had to weigh waiting on the train against pitching live from a quiet platform café.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is06_bac_event_decision",
            "title": "Part 2 事件母题精修：从单调过去时流水账到“时态三叠浪 + 冲突闭环”",
            "promptContextZh": "题卡：Describe a time when you had to make a difficult decision or deal with an unexpected delay during a trip.（观察三层时态如何自然嵌合！）",
            "beforeLabel": "Band 5.5 单一时态平铺流水账原答",
            "draftBefore": _IS06_DRAFT_BEFORE,
            "afterLabel": "Band 7.0+ 自然分层高分口语答法",
            "draftAfter": _IS06_DRAFT_AFTER,
            "speakTextAfter": _IS06_DRAFT_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is06_sp1",
                    _IS06_DRAFT_BEFORE,
                    _IS06_DRAFT_AFTER,
                    "Last autumn I went to Edinburgh with my teammates for a design pitch, and our train stopped near York for two hours.",
                    "Last autumn, while my teammates and I were travelling to Edinburgh for a university design pitch, our train came to a sudden halt outside York.",
                    "GRA 过去进行时铺底",
                    "两句一般过去时用 and 平铺直叙，缺少“正在赶路途中突然停运”的临场感与突发转折冲击力。",
                    "用 while... were travelling（过去进行时）铺设动态旅途背景，配 came to a sudden halt 点亮突发停运瞬间。",
                ),
                make_surgery_point(
                    "is06_sp2",
                    _IS06_DRAFT_BEFORE,
                    _IS06_DRAFT_AFTER,
                    "Also, we could not practise offline because I forgot to save our new slides before leaving, so I felt very nervous.",
                    "To make matters worse, we couldn't practise offline because I had forgotten to save our updated slides before we left.",
                    "GRA 过去完成时回溯",
                    "forgot 与前句 stopped 停留在同一时态平面，未能拉开“出发前就漏存课件”的时间纵深，且 Also / very nervous 表达平白。",
                    "用 To make matters worse 推进危机升级，并以过去完成时 had forgotten to save 精准锚定出发前的疏忽。",
                ),
                make_surgery_point(
                    "is06_sp3",
                    _IS06_DRAFT_BEFORE,
                    _IS06_DRAFT_AFTER,
                    "With only forty minutes left, we used mobile data in a quiet station café to give our opening talk.",
                    "With barely forty minutes before our slot, I made the tough call to deliver our opening live from a quiet station café over mobile data.",
                    "FC 冲突与拍板细节",
                    "used mobile data ... to give our opening talk 仅交代了结果动作，未突出高压下拍板抉择的过程。",
                    "补足 barely forty minutes before our slot 倒计时张力，用地道词块 made the tough call 展现站台咖啡馆连线破局。",
                ),
                make_surgery_point(
                    "is06_sp4",
                    _IS06_DRAFT_BEFORE,
                    _IS06_DRAFT_AFTER,
                    "From that trip, I learned to stay calm and always keep an offline backup.",
                    "Looking back, that close call taught me to stay calm under pressure and always keep an offline backup.",
                    "LR 自然回望真实复盘",
                    "From that trip, I learned... 收尾较为平淡，缺少对惊险化险为夷的口语化定性与高压情境限定。",
                    "换口语复盘词 Looking back + close call（惊险一幕），补全 stay calm under pressure 与常备离线备份的真实习惯。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "came to a sudden halt",
                    "zh": "突然停下；戛然而止（旅途/进程突发受阻）",
                    "exampleEn": "We were cruising along the coastal motorway when traffic came to a sudden halt ahead.",
                    "exampleZh": "我们正沿着海滨高速公路行驶时，前方车流突然停了下来。",
                },
                {
                    "phrase": "made the tough call to",
                    "zh": "在压力下做出艰难决定去……",
                    "exampleEn": "With storm clouds gathering fast, our guide made the tough call to turn back early.",
                    "exampleZh": "眼看暴风雨乌云迅速聚集，向导做出了提前折返的艰难决定。",
                },
                {
                    "phrase": "that close call taught me to",
                    "zh": "那次惊险经历让我学会了……",
                    "exampleEn": "Looking back, that close call taught me to double-check departure platforms before putting headphones on.",
                    "exampleZh": "回想起来，那次惊险经历让我学会了在戴上耳机前先仔细核对发车站台。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills([
        {
            "drillId": "is06_s3_d1",
            "tierLabel": "locate",
            "branchTag": "event_tense_trilogy",
            "errorTags": ["core:tense_boundary"],
            "drill": {
                "kind": "mcq_single",
                "title": "识别事件叙事中的“过去的过去”时态槽位",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "When we reached the mountain shelter at dusk, we discovered that the caretaker had already locked the main gate.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is06_mcq_1",
                        "听并观察原句 'When we reached the mountain shelter at dusk, we discovered that the caretaker had already locked the main gate.'，为什么后半句要用 had already locked？",
                        "因为“管理员锁大门”发生在“我们傍晚抵达并发现”这组过去动作之前，需用过去完成时标明前因",
                        [
                            (
                                "因为只要是在雅思口语第二部分讲故事，句中每一个动词都必须无脑统一替换成过去完成时才能加分",
                                "滥用过去完成时会导致时间参考系错乱；主线推进动作（reached / discovered）仍须用一般过去时。",
                                "core:tense_boundary",
                            ),
                            (
                                "因为这个动作从去年冬天一直延续到说话的今天此时此刻仍未结束，等价于现在完成进行时的用法",
                                "延续到“现在”归现在完成进行时管，而 had locked 锚定的是过去某时刻（reached）之前已完成的动作。",
                                "core:tense_boundary",
                            ),
                            (
                                "因为口语里用助动词 had 纯粹是为了凑够复杂句字数要求，即使换成将来时 will lock 意思也完全相同",
                                "时态直接承载时间先后逻辑，换成 will lock 会把“早已锁门”篡改成“尚未锁门”，语义彻底反转。",
                                "core:tense_boundary",
                            ),
                        ],
                        "过去完成时（had + 过去分词）的核心功能就是以某个过去时刻（reached/discovered）为基准，回溯更早发生的背景前因。",
                    )
                ],
            },
        },
        {
            "drillId": "is06_s3_d2",
            "tierLabel": "discriminate",
            "branchTag": "sensory_conflict_closure",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is06_saf_1",
                    "描述团队活动现场电脑死机后我们冷静应急，并说出地道自然的口语收获，砍掉结尾生硬的大作文口号。",
                    [
                        "With ten minutes left before our workshop,",
                        "the projector suddenly froze,",
                        "so we handed out printed sketches instead —",
                        "and in conclusion adaptability is vital for all citizens.",
                    ],
                    3,
                    "and looking back, that hiccup taught me to always carry a backup plan.",
                    [
                        (
                            "and pursuant to the aforementioned paragraph, citizens must prepare backups.",
                            "法律公文词 pursuant to / aforementioned 与书面指代 paragraph 在口语叙事中极度刺耳。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "and from a macroeconomic perspective, authorities ought to subsidise projectors.",
                            "把个人工作坊应急小故事强行拔高成宏观经济与政府补贴口号，严重跑题脱节。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "and next week that incident teaches me how I am preparing backup plans tomorrow.",
                            "过去经历的复盘总结与将来时间词 next week / tomorrow 及现在进行时严重冲突。",
                            "core:tense_boundary",
                        ),
                    ],
                    "With ten minutes left before our workshop, the projector suddenly froze, so we handed out printed sketches instead — and looking back, that hiccup taught me to always carry a backup plan.",
                    "Part 2 结尾切忌背诵 in conclusion... for all citizens；用 looking back, that hiccup taught me to... 自然落地个人成长。",
                    grammar_hint="把结尾的书面议论口号换成第一人称真实口语复盘。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "With ten minutes left before our workshop, the projector suddenly froze, so we handed out printed sketches instead. Looking back, that hiccup taught me to always carry a backup plan.",
            },
        },
        {
            "drillId": "is06_s3_d3",
            "tierLabel": "discriminate",
            "branchTag": "event_cross_topic_pivot",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "一材四迁聚光灯调焦判别（助人题 vs 团队挑战题）",
                "audioScript": [
                    {
                        "speaker": "B",
                        "text": "While our coach was stuck in heavy snow, I noticed a nervous international student whose phone had died, so I lent him my power bank and helped him call his host family.",
                        "accent": "en-GB",
                        "gender": "male",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is06_mcq_2",
                        "考生把“大雪大巴延误”母题调焦成了上面这段话，它最精准扣住了哪张 Part 2 事件题卡的核心采分点？",
                        "Describe an occasion when you helped a stranger or someone in need during a journey",
                        [
                            (
                                "Describe a traditional festival food that your grandparents cooked every winter in your hometown",
                                "录音核心动作是借充电宝帮陌生留学生联系寄宿家庭，与传统节日美食烹饪毫无交集。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Describe an expensive piece of sports equipment that you saved money for six months to purchase",
                                "片段中仅提到随身充电宝应急借人，并未展开攒钱半年购买昂贵运动器材的经过。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Describe an indoor museum exhibition about ancient sculptures that left a deep impression on you",
                                "场景发生在暴雪受阻的长途大巴车厢内，完全不涉及室内博物馆雕塑展览。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "保留大雪延误作半句动态背景（was stuck），把过去完成时前因（phone had died）与核心动作（lent power bank / helped call）全部聚光到“助人”上。",
                    )
                ],
            },
        },
        {
            "drillId": "is06_s3_d4",
            "tierLabel": "discriminate",
            "branchTag": "event_tense_trilogy",
            "errorTags": ["core:tense_boundary"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is06_saf_2",
                    "修正事件高潮句中的时态扁平失误：当我们正在往山顶徒步时下起暴雨，糟糕的是我出发前忘了带防水外套。",
                    [
                        "While we were hiking towards the ridge,",
                        "a sudden downpour soaked us through",
                        "because I forget to pack my waterproof jacket",
                        "before leaving the hostel that morning.",
                    ],
                    2,
                    "because I had forgotten to pack my waterproof jacket",
                    [
                        (
                            "because I am forgetting to pack my waterproof jacket",
                            "现在进行时 am forgetting 与过去徒步时间轴冲突，且无法表达出发前已发生的遗忘。",
                            "core:tense_boundary",
                        ),
                        (
                            "because I will forget to pack my waterproof jacket",
                            "一般将来时 will forget 与那天早晨离开旅舍的过去时间状语 that morning 直接矛盾。",
                            "core:tense_boundary",
                        ),
                        (
                            "because I have forgotten packing waterproof jackets every tomorrow",
                            "现在完成时不能搭配过去时间点 that morning，且 every tomorrow 属于非法英语词组。",
                            "core:tense_boundary",
                        ),
                    ],
                    "While we were hiking towards the ridge, a sudden downpour soaked us through because I had forgotten to pack my waterproof jacket before leaving the hostel that morning.",
                    "淋雨（soaked）已是过去，而“出发前忘装冲锋衣”发生在淋雨之前，必须用过去完成时 had forgotten 拉开时间纵深。",
                    grammar_hint="观察时间锚点 before leaving the hostel that morning 与主句过去式 soaked 的先后关系。",
                    error_tag="core:tense_boundary",
                ),
                "speakText": "While we were hiking towards the ridge, a sudden downpour soaked us through because I had forgotten to pack my waterproof jacket before leaving the hostel that morning.",
            },
        },
        {
            "drillId": "is06_s3_d5",
            "tierLabel": "transform",
            "branchTag": "sensory_conflict_closure",
            "errorTags": ["core:tense_boundary", "ielts:speaking_intonation"],
            "drill": {
                "kind": "causal_chain_builder",
                "skillLabel": "口语展开逻辑链",
                "theme": "Part 2 团队挑战母题：背景铺垫 → 前因隐患 → 应急破局闭环",
                "zhChain": [
                    "动态背景：正当全组在后台彩排决赛季展示时，主笔记本突然黑屏",
                    "前因回溯：更糟的是我们事先疏忽了把视频素材拷进备用U盘",
                    "具象破局：我们没有慌神，而是分工改用白板手绘流程并顺利拿下了高分",
                ],
                "sentenceTemplate": "____ our team was rehearsing backstage, the main laptop crashed — mainly because we ____ copying the demo clip onto a spare drive, so ____ panicking, we sketched the workflow live on a whiteboard.",
                "wordBank": ["instead of", "While", "had overlooked", "Furthermore", "will overlook"],
                "expectedSlots": ["While", "had overlooked", "instead of"],
                "fullModelSentence": "While our team was rehearsing backstage, the main laptop crashed — mainly because we had overlooked copying the demo clip onto a spare drive, so instead of panicking, we sketched the workflow live on a whiteboard.",
                "speakText": "While our team was rehearsing backstage, the main laptop crashed because we had overlooked copying the demo clip. Instead of panicking, we sketched the workflow live on a whiteboard.",
            },
        },
        {
            "drillId": "is06_s3_d6",
            "tierLabel": "transform",
            "branchTag": "event_cross_topic_pivot",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "speaking_short_shadow",
                "zhIdea": "跟读事件母题“时态三叠浪 + 惊险复盘”核心句，重音落在 sudden halt、overlooked 与 close call 上",
                "speakText": "While we were travelling to Edinburgh, our train came to a sudden halt because of storm damage. Looking back, that close call taught me to stay calm and always keep an offline backup.",
                "shortSentences": [
                    {
                        "en": "While we were travelling to Edinburgh, our train came to a sudden halt because of storm damage.",
                        "zh": "当我们正乘车前往爱丁堡时，列车因暴风雨受损突然停运。",
                    },
                    {
                        "en": "Looking back, that close call taught me to stay calm and always keep an offline backup.",
                        "zh": "回想起来，那次惊险经历让我学会了保持冷静并常备离线备份。",
                    },
                ],
            },
        },
        {
            "drillId": "is06_s3_d7",
            "tierLabel": "transform",
            "branchTag": "event_tense_trilogy",
            "errorTags": ["core:tense_boundary"],
            "drill": {
                "kind": "mcq_single",
                "title": "事件冲突转折连接词与动作衔接精挑",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Everything seemed on track while we were setting up our charity stall, until a sudden gust of wind knocked over our display board minutes before opening.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is06_mcq_3",
                        "在讲完背景 'Everything seemed on track while we were setting up our charity stall,' 后，哪句转折最能自然引出突发小插曲？",
                        "until a sudden gust of wind knocked over our display board minutes before opening.",
                        [
                            (
                                "furthermore citizens in modern metropolises universally appreciate charitable stalls.",
                                "书面连接词 furthermore 加泛泛宏大议论瞬间打断个人叙事悬念，且与前半句过去进行时脱节。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "until a sudden gust of wind knocks over our wooden display board tomorrow afternoon.",
                                "前半句已是过去语境 seemed / were setting up，后半句却跳成一般现在时 knocks 与 tomorrow。",
                                "core:tense_boundary",
                            ),
                            (
                                "in accordance with section three, wind velocity exerts pressure on wooden boards.",
                                "把生动的口语现场突发状况写成了物理工程报告公文腔，毫无口语真实画面感。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Everything seemed on track while... until + 一般过去时突发动作（knocked over），是英语母语者讲故事制造转折的黄金骨架。",
                    )
                ],
            },
        },
    ]),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "is06_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "event_tense_trilogy",
                "errorTags": ["core:tense_boundary"],
                "drill": {
                    **make_spot_and_fix_choice(
                        "is06_s4_saf1",
                        "迁移实战（免麦克风重构）：修复“帮助迷路游客”事件句中的前因时态失误，构成完整时态三叠浪。",
                        [
                            "While I was walking back from the library,",
                            "an anxious tourist asked me for help",
                            "because her phone battery dies right after",
                            "she stepped off the airport express bus.",
                        ],
                        2,
                        "because her phone battery had died right after",
                        [
                            (
                                "because her phone battery is dying tomorrow after",
                                "现在进行时搭配 tomorrow 与过去叙事主句 asked / stepped off 完全冲突。",
                                "core:tense_boundary",
                            ),
                            (
                                "because her phone battery will die right after",
                                "一般将来时 will die 无法解释她在过去向我求助之前已经没电的既成原因。",
                                "core:tense_boundary",
                            ),
                            (
                                "because her phone battery has died every weekday after",
                                "现在完成时不能与过去时间从句 stepped off 搭配，且 every weekday 把偶发事件误写成日常习惯。",
                                "core:tense_boundary",
                            ),
                        ],
                        "While I was walking back from the library, an anxious tourist asked me for help because her phone battery had died right after she stepped off the airport express bus.",
                        "游客向我求助（asked）发生在过去，手机没电发生在求助之前，用过去完成时 had died 衔接 was walking 与 asked 构成标准三叠浪！",
                        grammar_hint="观察 was walking（背景）与 asked（突发）之间，“手机事先没电”应使用哪种回溯时态。",
                        error_tag="core:tense_boundary",
                    ),
                    "speakText": "While I was walking back from the library, an anxious tourist asked me for help because her phone battery had died right after she stepped off the airport express bus.",
                },
            },
            {
                "drillId": "is06_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "sensory_conflict_closure",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_short_shadow",
                    "zhIdea": "跟读事件高潮与破局节奏：在连词前自然微换气，突出 tough call 与 mobile data 的对比重音（静音环境可跳过）",
                    "speakText": "With barely forty minutes before our slot, I made the tough call to pitch live from a station café over mobile data. Instead of panicking, my teammates redistributed the slides in five minutes flat.",
                    "shortSentences": [
                        {
                            "en": "With barely forty minutes before our slot, I made the tough call to pitch live from a station café over mobile data.",
                            "zh": "距离上场仅剩不到四十分钟，我果断拍板在车站咖啡馆用手机流量远程直播开讲。",
                        },
                        {
                            "en": "Instead of panicking, my teammates redistributed the slides in five minutes flat.",
                            "zh": "队友们没有慌乱，而是在短短五分钟内重新分配好了演示页面。",
                        },
                    ],
                },
            },
            {
                "drillId": "is06_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "event_cross_topic_pivot",
                "errorTags": ["core:tense_boundary", "ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_cue_response",
                    "title": "Part 2 事件母题全真开口迁移：旅途突发延误与团队应急抉择",
                    "partLabel": "Part 2",
                    "promptEn": "Describe an unexpected travel delay or team challenge you experienced and explain how you dealt with it.",
                    "promptZh": "描述一次你亲历的旅途突发延误或团队挑战，并说明你是如何应对解决的。",
                    "cueKeywords": [
                        "was travelling when... (Past Continuous + Past Simple)",
                        "because I had overlooked... (Past Perfect)",
                        "made the tough call / instead of panicking",
                        "Looking back, that close call taught me...",
                    ],
                    "targetSeconds": 55,
                    "minVoicedRatio": 0.35,
                    "modelResponseEn": "I'd like to talk about an unexpected rail delay last autumn while my teammates and I were travelling to Edinburgh for a university design pitch. Halfway there, our train came to a sudden halt outside York due to storm damage on the line. Worse still, panic set in because I had overlooked downloading our revised slides beforehand. With barely forty minutes to spare, instead of panicking, I made the tough call to redistribute our talking points. We delivered our opening live from a quiet station café over mobile data, and I even helped a stranded elderly passenger check platform updates nearby. Everything went surprisingly smoothly, and looking back, that close call taught me to stay adaptable under pressure and always carry an offline backup.",
                    "modelResponseZh": "我想聊聊去年秋天我和队友乘车去爱丁堡参加大学设计答辩时遇到的一次突发铁路延误。走到半路，列车因暴风雨损坏线路在约克站外突然停运。更糟的是，我事先疏忽了下载修改后的离线课件，大家顿时有些慌神。在仅剩不到四十分钟时，我没有慌乱，而是果断拍板重分发言模块，在安静的车站咖啡馆用手机热点远程直播开讲，顺手还帮旁边一位受困的老奶奶查看了改签广播。最终答辩出奇顺利；回想起来，那次惊险经历让我学会了在高压下保持灵活，并永远备好离线方案。",
                    "upgradedChunks": [
                        {"phrase": "came to a sudden halt", "zh": "突然停运/戛然而止"},
                        {"phrase": "had overlooked downloading", "zh": "事先疏忽了下载（过去完成时）"},
                        {"phrase": "made the tough call to", "zh": "果断做出艰难决定去……"},
                        {"phrase": "stay adaptable under pressure", "zh": "在压力下保持灵活应变"},
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is06_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 2 事件母题“时态三叠浪”立体叙事铁律",
                "coreFormula": "背景 Past Continuous (was -ing) + 突发 Past Simple (when suddenly V-ed) + 前因 Past Perfect (because ... had V-pp)",
                "pitfallSummaryZh": "严禁从头到尾只用单一一般过去时 then... then... 记流水账；凡是发生在突发节点之前的疏漏或准备，一律退半格用 had + V-pp。",
                "remediationRoute": {
                    "unitId": "IS06",
                    "atomId": "atom:ielts:speaking_is06",
                    "stageIndex": 2,
                    "sliceId": "is06_sl1_tense_trilogy",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS06&stage=2",
                    "labelZh": "回看 IS06 事件母题时态三叠浪解剖卡",
                },
                "variants": [
                    make_variant(
                        "is06_v_1",
                        "在 Part 2 讲“一次忘带钥匙/证件的尴尬经历”时，哪句准确用出了时态三叠浪？",
                        "While I was rushing to the exam hall, I suddenly realised that I had left my student ID card on my desk.",
                        [
                            (
                                "I rush to the exam hall last Tuesday, and I suddenly realise I leave my student ID card on my desk.",
                                "明确过去时间 last Tuesday 下全程漏变过去时，rush / realise / leave 全部停留在现在时原形。",
                                "core:tense_boundary",
                            ),
                            (
                                "While I had rushed to the exam hall tomorrow, I was realising I will leave my ID card on my desk.",
                                "过去完成时、将来时间词 tomorrow 与一般将来时混乱拼凑，时间先后关系完全颠倒。",
                                "core:tense_boundary",
                            ),
                            (
                                "Firstly exam halls are important, secondly student cards prove identity, thirdly citizens must obey rules.",
                                "完全脱离个人经历叙事，背诵机械序号与空洞规则说教，直接触发偏题与背诵降分。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "was rushing 铺开赶考动态画面，realised 切入顿悟瞬间，had left 回溯出门前早已发生的遗落动作。",
                        speak_text="While I was rushing to the exam hall, I suddenly realised that I had left my student ID card on my desk.",
                    ),
                    make_variant(
                        "is06_v_2",
                        "想在口语叙事中自然引出“更糟糕的是，我们事先没留意天气预报”，哪句最地道且时态精准？",
                        "Worse still, none of us had checked the mountain weather forecast before setting off.",
                        [
                            (
                                "Furthermore, meteorological forecasting plays an indispensable role for contemporary hikers.",
                                "在讲自己淋雨狼狈经历的高潮处突然插入书面学术公文句子，语域断裂极其生硬。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Worse still, none of us has checked the mountain weather forecast next weekend morning.",
                                "现在完成时 has checked 与将来时间词 next weekend 搭配矛盾，且脱离过去叙事主轴。",
                                "core:tense_boundary",
                            ),
                            (
                                "Worse still, none of us are checking the mountain weather forecast before we set off yesterday.",
                                "现在进行时 are checking 与过去时间从句 before we set off yesterday 时态严重冲撞。",
                                "core:tense_boundary",
                            ),
                        ],
                        "Worse still 自然推进口语情节危机，had checked 准确表达在过去出发（setting off）之前未做的动作。",
                        speak_text="Worse still, none of us had checked the mountain weather forecast before setting off.",
                    ),
                    make_variant(
                        "is06_v_3",
                        "为什么 Part 2 事件题建议主动创造一处 'because I had overlooked / forgotten...' 结构？",
                        "它能顺理成章亮出高分过去完成时语法标尺，并为后文突发冲突埋下合情合理的前因伏笔",
                        [
                            (
                                "因为雅思口语规定必须自我批评至少三次才能及格，不承认自己犯错就会被直接扣掉两分流利连贯度",
                                "官方评分标准并无“必须自我批评”的规定，用 had overlooked 纯粹是为了自然触发复杂时态与戏剧张力。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为只要说出一个过去完成时短语，后面剩下的九十秒就算全程沉默不说话也能保底拿到七分",
                                "流利度（FC）要求持续充分展开满 1.5~2 分钟话轮，长时间沉默会直接跌入 5 分以下。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为过去完成时专门用来预测未来三十年后的科技发展趋势，能帮考官提前进入第三部分讨论",
                                "过去完成时锚定“过去的过去”，绝不用于未来趋势预测；Part 2 也严禁自行跳题空谈未来科技。",
                                "core:tense_boundary",
                            ),
                        ],
                        "过去完成时在日常闲聊中很难自然出现，而在事件叙事里解释“事先疏忽的前因”是最浑然天成的 GRA 7+ 炫技窗口。",
                        speak_text="Panic set in because I had overlooked saving our updated slides onto a spare flash drive.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is06_2",
                "cardType": "rule",
                "ruleTitleZh": "事件母题“冲突破局闭环 + 一材四迁聚光灯调焦”法则",
                "coreFormula": "时间/体感紧迫感 → Instead of panicking, made the tough call to... → Looking back, that close call taught me...（背景共享，高潮按题卡调焦）",
                "pitfallSummaryZh": "结尾严禁背诵 Failure is the mother of success / In conclusion... 等口号；迁移旧故事时绝不能前 90 秒不扣新题卡关键词！",
                "remediationRoute": {
                    "unitId": "IS06",
                    "atomId": "atom:ielts:speaking_is06",
                    "stageIndex": 2,
                    "sliceId": "is06_sl3_episode_pivot",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS06&stage=2",
                    "labelZh": "回看 IS06 事件冲突收尾与一材四迁解剖卡",
                },
                "variants": [
                    make_variant(
                        "is06_v_4",
                        "把同一段“车站停运团队远程答辩”故事迁移到 'Describe a team challenge' 题卡时，最核心的调焦动作是？",
                        "把停运背景压缩到二十秒内交代完毕，重点展开四名队员如何迅速拆解图表、互补救场完成协作闭环",
                        [
                            (
                                "一字不改背诵原本准备的“约克火车站建筑外观描写稿”，全程只字不提队友分工与团队配合",
                                "不调焦照搬旧稿会导致“team challenge”核心采分点缺失，被考官判定为背诵偏题稿（memorised script）。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "在考场上直接告诉考官自己准备过另一张旅途延误题卡，要求考官把题目更换成自己背熟的那张卡片",
                                "Part 2 题卡一经发放严禁要求更换题目；必须掌握现场调焦迁移能力把既有经历扣到当前题面上。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "花一分半钟脱离具体事件去抽象定义什么是团队精神，并引用三位管理学家的书面学术名言",
                                "Part 2 考查具体个人经历叙事（a time when...），空谈抽象定义与名人名言完全偏离任务体裁。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "高分母题迁移的核心就是“压缩背景、放大扣题切面”：团队题就必须让分工补位成为 60 秒主舞台。",
                        speak_text="Instead of panicking, the four of us split the slides on the spot and backed each other up seamlessly.",
                    ),
                    make_variant(
                        "is06_v_5",
                        "在描述高压时刻自己没有慌乱、果断采取补救行动时，哪组口语词块最地道鲜活？",
                        "Instead of panicking, I made the tough call to switch to a live audio walkthrough.",
                        [
                            (
                                "Pursuant to emergency regulations, citizens executed remedial countermeasures promptly.",
                                "生硬公文套话加第三人称泛指 citizens，完全不像真人在讲述自己的亲身应急经历。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Instead of panic, I make a tough calling for switch into live audio yesterday.",
                                "介词 of 后漏动名词 -ing（应为 panicking），make a tough calling 搭配错乱，for switch 语法错误。",
                                "core:verb_valency",
                            ),
                            (
                                "I was very sad and very scared, so I cried loudly until the problem disappeared itself.",
                                "词汇停留在幼态重复的 very sad / very scared，且 disappeared itself 不及物动词误用反身代词。",
                                "core:verb_valency",
                            ),
                        ],
                        "Instead of panicking + made the tough call to... 紧凑有力地勾勒出心理定力与决断动作，地道达到 Band 7.5。",
                        speak_text="Instead of panicking, I made the tough call to switch to a live audio walkthrough.",
                    ),
                    make_variant(
                        "is06_v_6",
                        "Part 2 事件题结尾句想表达“回想起来，那次小插曲让我养成了提前备份的习惯”，哪句最地道？",
                        "Looking back, that little hiccup taught me never to rely on cloud Wi-Fi alone.",
                        [
                            (
                                "In conclusion, cloud wireless infrastructure exhibits inherent vulnerability worldwide.",
                                "大作文学术综述腔 In conclusion... exhibits inherent vulnerability 在个人故事结尾极度违和。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "As an old saying goes, a fall into the pit is a gain in your wit for every student.",
                                "生搬硬套中式英语俗语押韵句并泛指 every student，典型低分背诵模板痕迹。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Looking back tomorrow, that little hiccup will teach me how I relied on Wi-Fi last year.",
                                "回望词 Looking back 搭配 tomorrow 自相矛盾，且主从句将来时与过去时逻辑错位。",
                                "core:tense_boundary",
                            ),
                        ],
                        "Looking back + that little hiccup（小插曲/小波折）+ 具体经验教训，松弛真实、毫无模板味。",
                        speak_text="Looking back, that little hiccup taught me never to rely on cloud Wi-Fi alone.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Speaking Mastery (IS06)"),
}


# =============================================================================
# Unit IS07 — Part 3 Abstract Depth I (De-personalisation & Societal Drivers)
# =============================================================================

_IS07_DRAFT_BEFORE = (
    "Yes, young workers in shared flats have very small kitchens and long commutes, so my "
    "roommate orders noodles almost every night. However, working parents still cook meals for "
    "their children at home. Also, food delivery apps are very cheap and fast for busy people "
    "in big cities."
)

_IS07_DRAFT_AFTER = (
    "Well, it mostly comes down to a person's life stage — for young renters in shared flats, "
    "tiny kitchens and tiring commutes leave very little energy to cook, whereas working parents "
    "still make proper meals for their kids at home. On top of that, cheap delivery apps and "
    "long city workdays make ordering in a real time-saver."
)

IS07: Dict[str, Any] = {
    "unitId": "IS07",
    "atomId": "atom:ielts:speaking_is07",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 7,
    "code": "IS07",
    "titleZh": "Part 3 抽象深度追问（一）：去私人化群体切分法与深层社会动因链（告别“拿表弟举例”降维踩坑）",
    "subtitleZh": "跳出开口就聊“我室友/我表弟喜欢……”的 Part 1 降维陷阱：用人群情境二分法与经济·节奏·基建三维动因链撑起 Band 7+ 社会讨论",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.4"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Part 1 聊得很欢，一进 Part 3 开口说“Yes, for example my cousin likes...”考官眉头就微皱、分数锁死 5.5？",
        "scenarioContextZh": "Part 1 考个人日常，而 Part 3 明确考查**去私人化的抽象社会思辨（abstract societal discussion）**！考官问“为什么现代都市人越来越晚婚/少做饭？”，你一开口就退回“我室友懒得洗碗、我表弟爱点外卖”，在评分标准里叫**未能从个人轶事上升到普遍机制（inability to generalise beyond personal anecdotes）**！",
        "contrastivePair": {
            "wrongSentence": "Q: Why do many young people change jobs frequently? -> A: Because my cousin changed three jobs last year. His boss was too strict and he wanted more money.",
            "wrongNoteZh": "把宏观职场流动性追问直接降维成“我表弟去年换了三份工”的家庭八卦，抽象概括力判为 Band 5.5。",
            "rightSentence": "You tend to see a clear split between entry-level staff and senior managers — for recent graduates, slow pay rises within one firm often push them to switch roles for faster career growth.",
            "rightNoteZh": "用 You tend to see a clear split between... 自然切分职级群体，指出“内部调薪慢→跳槽换更快成长”的经济激励机制，精准击中 Part 3 靶心！",
            "speakRightText": "You tend to see a clear split between entry-level staff and senior managers. For recent graduates, slow pay rises within one firm often push them to switch roles for faster career growth.",
        },
        "cognitiveInsightZh": "Part 3 高分破局两步走：① 戒掉一刀切 Yes/No 和“拿亲友举例”，灵活轮换四句母语级切分起手式（It largely depends on which group we look at / That really varies depending on where people live / You tend to see a clear split between... / It mostly comes down to a person's life stage）；② 拒绝车轱辘废话（because it is popular），深挖经济激励、都市节奏或数字基建三条底层社会动因链！",
        "entryQuickCheck": make_quick_check(
            "is07_s1_qc1",
            "考官在 Part 3 追问 'Why do people in major cities spend less time socialising with neighbours nowadays?'，哪句开场最契合 Band 7+ 抽象思辨语域？",
            "Well, it largely comes down to hectic urban work schedules and high rental turnover, leaving flat dwellers with little time to build local ties.",
            [
                (
                    "Well, I usually stay in my flat watching dramas after lectures, and the student living next door rarely comes out into the corridor to chat either.",
                    "开口直接退回“我自己下课窝在屋里看剧、隔壁学生也不出来聊天”的个人日常，缺乏 Part 3 必需的社会群体结构性归因。",
                    "ielts:speaking_intonation",
                ),
                (
                    "Neighbours do not chat with neighbours nowadays mainly because chatting with neighbours is no longer very popular among urban neighbours today.",
                    "用“不聊天是因为聊天不流行”原地同义反复绕圈，没有任何经济、居住或生活节奏层面的实质动因。",
                    "ielts:speaking_intonation",
                ),
                (
                    "Last Saturday afternoon I knocked on my neighbour's door to borrow a screwdriver, and we drank green tea together for nearly twenty minutes.",
                    "答非所问地讲起了上周六借螺丝刀的 Part 2 个人小故事，既未正面解释成因也偏离了题目趋势方向。",
                    "ielts:speaking_intonation",
                ),
            ],
            "用群体词 flat dwellers 替代我室友，直接点出都市高强度作息（hectic schedules）与租房高流动性（high rental turnover）两大结构性成因。",
            speak_text="Well, it largely comes down to hectic urban work schedules and high rental turnover, which leave flat dwellers with scant energy or time to build local ties.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is07_sl1_depersonalise",
                "branchTag": "depersonalised_framing",
                "badge": "抽象机制 1",
                "headlineZh": "去私人化主语升级术：把“我室友/表弟”抬升为精准社会群体画像",
                "explanationZh": "Part 3 并非绝对不能举例，但严禁拿私人亲戚顶替论点本身！先把主语升级为具体社会群体（office commuters / dual-income households / budget-conscious students），阐明普遍规律后，若需具象化也用泛化场景例（Take young commuters working late shifts, for instance...）。",
                "formulaText": "禁用 My roommate / cousin likes... → 群体主语 Broadly speaking, dual-income families / young urban commuters tend to...",
                "contrastivePair": {
                    "wrongSentence": "My aunt always buys clothes online because the shopping centre near her flat is too noisy.",
                    "wrongNoteZh": "以“我阿姨嫌商场吵”以偏概全代表全社会消费者，视角狭隘且词汇停留在日常寒暄层。",
                    "rightSentence": "Broadly speaking, time-poor urban shoppers tend to favour e-commerce platforms, mainly because transparent price comparisons save hours of weekend travel.",
                    "rightNoteZh": "主语升级为 time-poor urban shoppers（时间紧缺的都市消费者），配价格透明比价与节省奔波时间的普遍机制。",
                    "speakRightText": "Broadly speaking, time-poor urban shoppers tend to favour e-commerce platforms, mainly because transparent price comparisons save hours of weekend travel.",
                },
                "microCheck": make_quick_check(
                    "is07_s2_qc1",
                    "考官问 'Do people prefer working for large corporations or small start-ups?'，若想举一个例子佐证论点，哪种表达符合 Part 3 去私人化规范？",
                    "Take mid-career staff with mortgages, for instance — stable corporate benefits often weigh heavier for them than risky equity.",
                    [
                        (
                            "For example, my elder sister works in a small flower shop near our local railway station and she really likes her kind manager.",
                            "再次滑入“我姐姐在花店上班喜欢店长”的私人家庭个案，既无创业公司对比也无法支撑宏观职业选择机制。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "I personally want to find a marketing job in London next autumn because I visited London once when I was twelve years old.",
                            "考官问的是社会人群的普遍择业偏好（Do people...），却完全答成自己的个人求职愿望与童年旅游回忆。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "My neighbour Uncle Chen told me yesterday evening that large factories are always better than every small company in history.",
                            "引用邻居长辈的主观武断口号充当论据，既私人化又缺乏理性的利弊机制拆解。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "用 Take [具象社会群体], for instance — ... 既保留了鲜活画面感，又稳稳站在社会群体规律的抽象高度上。",
                    speak_text="Take mid-career professionals with mortgages, for instance, stable corporate benefits often weigh heavier for them than risky equity.",
                ),
            },
            {
                "sliceId": "is07_sl2_demographic_split",
                "branchTag": "demographic_segmentation",
                "badge": "切分机制 2",
                "headlineZh": "四句母语级群体/场景切分起手式轮换（拒绝题题复读同一句开头）",
                "explanationZh": "遇到考官问“人们普遍更看重薪水还是兴趣？”“公共交通是否总比私家车好？”这类宽泛大题，千万别硬答一刀切的 Yes 或 No，也别每道题都机械复读同一句 It depends！灵活轮换四句自然口语切分起手式：① 按群体切（It largely depends on which group we look at — ...）；② 按地域切（That really varies depending on where people live — ...）；③ 直点分化（You tend to see a clear split between [A] and [B] — ...）；④ 按人生阶段切（It mostly comes down to a person's life stage — ...），天然拉出 35 秒严密逻辑层次！",
                "formulaText": "① It largely depends on which group we look at — ... | ② That really varies depending on where people live — ... | ③ You tend to see a clear split between [Group A] and [Group B] — ... | ④ It mostly comes down to a person's life stage — ...",
                "contrastivePair": {
                    "wrongSentence": "Yes, everyone in my country prefers high salaries over personal hobbies because money is everything.",
                    "wrongNoteZh": "极端武断的一刀切（everyone / money is everything），既经不起考官反问追击，也一句话就把话题聊死了。",
                    "rightSentence": "It largely depends on which group we look at — for recent graduates, steep learning curves often matter most, whereas for working parents, predictable hours and steady pay naturally take priority.",
                    "rightNoteZh": "先用 It largely depends on which group we look at 控场，再用 for recent graduates... whereas for working parents... 拉出鲜明对比张力。",
                    "speakRightText": "It largely depends on which group we look at. For recent graduates, steep learning curves often matter most, whereas for working parents, predictable hours and steady pay naturally take priority.",
                },
                "microCheck": make_quick_check(
                    "is07_s2_qc2",
                    "考官追问 'Is public transport always better than driving a private car?'，哪句切分回答最显 Band 7.5 辩证思维与连贯度？",
                    "That really varies depending on where people live — for city commuters, metro lines beat traffic jams, whereas for rural families, a car stays vital.",
                    [
                        (
                            "Yes, public buses and metro lines are always a better choice than private cars for commuters in both major cities and small country towns.",
                            "无视城乡交通基建差异的一刀切肯定断言，不仅逻辑脆弱易被考官反驳，还失去了展开对比从句的机会。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Not really, mainly because I got my driving licence last summer and driving my own car to weekend football practice feels much more comfortable.",
                            "用“我去年拿驾照开车去踢球更舒服”的个人日常偏好回答公共出行优劣比较，落入私人化降维陷阱。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Public transport means city buses and underground trains, and private cars have four rubber wheels that drivers steer on roads every day.",
                            "停留在低幼的字面常识解释（公交是车、汽车有四个轮子），完全没有回应“哪种更好及适用条件”的思辨要求。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "用地域切分起手式 That really varies depending on where people live 控场，再用 whereas 串起都市通勤族与乡村家庭各自的刚需，辩证严密且口语感极佳。",
                    speak_text="That really varies depending on where people live. For city-centre commuters, metro lines beat traffic jams hands down, whereas for rural families, a car remains essential.",
                ),
            },
            {
                "sliceId": "is07_sl3_societal_drivers",
                "branchTag": "societal_driver_chain",
                "badge": "动因机制 3",
                "headlineZh": "三维深层社会动因链：经济激励 · 都市生活节奏 · 数字基础设施",
                "explanationZh": "当考官追问 Why is that? 时，戒掉 because it is convenient and popular 的同义反复！从三个核心底层齿轮任选两个扣合：① 经济激励/成本约束（rising housing costs / fierce job competition）；② 都市节奏（long commutes / time poverty）；③ 数字基建（on-demand apps / seamless mobile payments）。",
                "formulaText": "结构性齿轮 (economic incentives / hectic urban pace / digital infrastructure) → 现实传导 (lowers the barrier to...) → 普遍社会行为",
                "contrastivePair": {
                    "wrongSentence": "Second-hand apps are popular nowadays because many people like buying second-hand things and think it is very good.",
                    "wrongNoteZh": "“二手平台流行是因为大家爱买二手觉得好”，零信息增量的原地打转，考官会立刻继续追问 Why do they like it?",
                    "rightSentence": "Two main forces are driving this trend: rising living costs make younger consumers more budget-conscious, while verified resale platforms have removed much of the trust barrier.",
                    "rightNoteZh": "经济成本压力（rising living costs）+ 数字平台信任基建（verified resale platforms）双轮驱动，一针见血！",
                    "speakRightText": "Two main forces are driving this trend: rising living costs make younger consumers more budget-conscious, while verified resale platforms have removed much of the trust barrier.",
                },
                "microCheck": make_quick_check(
                    "is07_s2_qc3",
                    "解释“为什么越来越多成年人利用业余时间付费上网课充电”时，哪条解释打通了“社会结构动因 → 行为结果”链条？",
                    "Fierce job-market competition creates pressure to upskill, while mobile platforms let busy commuters study on the go.",
                    [
                        (
                            "Working adults take online courses nowadays mainly because online video courses exist on the internet and many adults click on them.",
                            "同义反复车轱辘话（上网课是因为网课在网上且大家点开），未触及任何职场压力或技术便利动因。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Because my deskmate bought an English vocabulary course yesterday evening for thirty pounds on her tablet computer at home.",
                            "把成年人终身学习的宏观社会动因窄化成了“我同桌昨晚花三十英镑买课”的个人小事。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "In conclusion, lifelong education has been the cornerstone of human civilisation ever since ancient Greek philosophers taught.",
                            "空喊人类文明基石的书面大口号，没有具体解释“当今成年人为何倾向线上业余付费充电”的现实机制。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "前半句抓职场自动化带来的技能更新激励（economic/career incentive），后半句抓碎片化移动基建降低了通勤学习门槛（digital infrastructure）。",
                    speak_text="Rapid automation in the job market creates pressure to upskill, while bite-sized mobile platforms allow busy commuters to study on the go.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is07_bac_city_cooking",
            "title": "Part 3 社会原因追问精修：从“平白短句+室友举例”到“人生阶段切分+双轮省时动因”",
            "promptContextZh": "考官追问（Part 3）：Why do people in big cities seem less likely to cook meals at home nowadays?",
            "beforeLabel": "Band 5.5 平白短句/夹杂室友个案原答",
            "draftBefore": _IS07_DRAFT_BEFORE,
            "afterLabel": "Band 7.0+ 自然分层高分口语答法",
            "draftAfter": _IS07_DRAFT_AFTER,
            "speakTextAfter": (
                "Well, it mostly comes down to a person's life stage. For young renters in shared flats, "
                "tiny kitchens and tiring commutes leave very little energy to cook, whereas working parents "
                "still make proper meals for their kids at home. On top of that, cheap delivery apps and "
                "long city workdays make ordering in a real time-saver."
            ),
            "surgeryPoints": [
                make_surgery_point(
                    "is07_sp1",
                    _IS07_DRAFT_BEFORE,
                    _IS07_DRAFT_AFTER,
                    "Yes, young workers in shared flats have very small kitchens and long commutes, so my roommate orders noodles almost every night.",
                    "Well, it mostly comes down to a person's life stage — for young renters in shared flats, tiny kitchens and tiring commutes leave very little energy to cook,",
                    "TR 去私人化分层控场",
                    "一开口用 Yes 简单肯定，虽提到合租小厨房与长通勤，却滑回“我室友每晚点面条”的宿舍个案，概括高度不足。",
                    "用人生阶段起手式 it mostly comes down to a person's life stage 控场，去私人化聚焦 young renters 并点透精力约束（leave very little energy to cook）。",
                ),
                make_surgery_point(
                    "is07_sp2",
                    _IS07_DRAFT_BEFORE,
                    _IS07_DRAFT_AFTER,
                    "However, working parents still cook meals for their children at home.",
                    "whereas working parents still make proper meals for their kids at home.",
                    "FC 一口气群体对照衔接",
                    "把独立句首书面副词 However 生硬搬进短促口语对比，把两个群体的对照切碎成孤立短句。",
                    "换用口语对比连词 whereas 顺滑接住前半句青年租客，配 make proper meals for their kids 自然拉出育儿家庭对照面。",
                ),
                make_surgery_point(
                    "is07_sp3",
                    _IS07_DRAFT_BEFORE,
                    _IS07_DRAFT_AFTER,
                    "Also, food delivery apps are very cheap and fast for busy people in big cities.",
                    "On top of that, cheap delivery apps and long city workdays make ordering in a real time-saver.",
                    "LR 数字平台与工时动因",
                    "用平淡口水词 Also 与 are very cheap and fast 停留在表面形容，没讲出外卖平台与都市长工时如何共同塑造省时刚需。",
                    "升级为地道口语递进词块 On top of that，把平价外卖应用与漫长都市工作日并置为主语，落脚在 ordering in a real time-saver。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "it mostly comes down to a person's life stage",
                    "zh": "这主要取决于一个人所处的人生阶段",
                    "exampleEn": "When it comes to housing choices, it mostly comes down to a person's life stage.",
                    "exampleZh": "谈到住房选择时，这主要取决于一个人所处的人生阶段。",
                },
                {
                    "phrase": "that really varies depending on where people live",
                    "zh": "这真的因人们的居住地不同而异",
                    "exampleEn": "That really varies depending on where people live — dense city centres favour metro lines over private cars.",
                    "exampleZh": "这真的因居住地不同而异——密集的市中心坐地铁比开私家车划算得多。",
                },
                {
                    "phrase": "you tend to see a clear split between",
                    "zh": "你往往会看到……与……之间有明显分化",
                    "exampleEn": "You tend to see a clear split between young renters and retired homeowners on weekend leisure spending.",
                    "exampleZh": "在周末休闲消费上，你往往会看到年轻租客与退休房主之间有明显分化。",
                },
                {
                    "phrase": "leave very little energy to",
                    "zh": "几乎没有剩余精力去……（都市快节奏动因高频词块）",
                    "exampleEn": "Hour-long underground commutes often leave very little energy to cook from scratch on weeknights.",
                    "exampleZh": "长达一小时的地铁通勤往往让人工作日晚间几乎没有剩余精力从头买菜做饭。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills([
        {
            "drillId": "is07_s3_d1",
            "tierLabel": "locate",
            "branchTag": "depersonalised_framing",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "诊断 Part 3 “私人化降维”失分病灶",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Examiner: Why are public libraries still funded in the digital age? Candidate: Because my younger brother goes to our local library every Tuesday to do his maths homework.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is07_mcq_1",
                        "考官在 Part 3 问“数字时代为何仍需公共财政资助图书馆”，上面这位考生的回答最大的失分病灶是什么？",
                        "把宏观公共文化政策追问矮化成了“我弟弟每周二去写数学作业”的私人家庭个案，缺乏群体公平与社会功能视角",
                        [
                            (
                                "因为提到了星期二和数学作业这两个具体名词，违反了雅思口语第三部分绝对禁止出现星期名称的硬性规定",
                                "口语没有任何禁止说星期几的规定；真正扣分点是以弟弟个案替代公共教育公平与社区空间机制。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为考生没有在第一句先背诵一段关于现代科技飞速发展的书面议论文标准背景套话",
                                "Part 3 同样反感机械背诵陈旧大作文开头模板，考官期待的是自然的口语化抽象分析。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为一般现在时 goes 用错了，谈论公共图书馆的现实功能必须全程改用过去完成进行时才能拿高分",
                                "讨论当今普遍常态本就应当以一般现在时为主轴，强塞过去完成进行时反而造成时态失真。",
                                "core:tense_boundary",
                            ),
                        ],
                        "Part 3 谈公共财政资助图书馆，应切入低收入群体数字鸿沟弥合、安静公共学习空间等社会公共品机制，而非弟弟写作业。",
                    )
                ],
            },
        },
        {
            "drillId": "is07_s3_d2",
            "tierLabel": "discriminate",
            "branchTag": "demographic_segmentation",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is07_saf_1",
                    "把 Part 3 谈“人们更喜欢住市中心还是郊区”的回答中突兀的私人家庭举例替换为地道的育儿家庭群体切分对比。",
                    [
                        "You tend to see a clear split between single staff and young families —",
                        "for single workers, city centres cut commuting time,",
                        "whereas my older sister moved to a quiet suburb near a park last year",
                        "since quieter streets offer more green play space.",
                    ],
                    2,
                    "whereas for families with young kids, outer suburbs appeal far more",
                    [
                        (
                            "whereas I personally prefer staying in a quiet flat near campus",
                            "从前半句的职场群体切分突然退回 I personally 的个人住宿偏好，破坏了 Part 3 群体对比的抽象语域。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "whereas in accordance with municipal urban zoning statutes, citizens relocate outward",
                            "生硬套用书面法规公文词 in accordance with municipal urban zoning statutes，在口语对话中矫揉造作。",
                            "ielts:speaking_register",
                        ),
                        (
                            "whereas single office workers also like living near city-centre offices",
                            "顺着前半句重复单身职场青年偏好，漏掉了句首铺垫好的育儿家庭另一端对比群体，且与后文 green play space 脱节。",
                            "ielts:speaking_coherence",
                        ),
                    ],
                    "You tend to see a clear split between single staff and young families — for single workers, city centres cut commuting time, whereas for families with young kids, outer suburbs appeal far more since quieter streets offer more green play space.",
                    "句首已用 You tend to see a clear split between... 点明两类人群分化，后半句必须对称匹配 whereas for families with young kids，保持抽象高度一致！",
                    grammar_hint="与前半句单身职场人群切分保持去私人化的育儿家庭群体平行对称，并统一使用一般现在时。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "You tend to see a clear split between single staff and young families. For single workers, city centres cut commuting time, whereas for families with young kids, outer suburbs appeal far more since quieter streets offer more green play space.",
            },
        },
        {
            "drillId": "is07_s3_d3",
            "tierLabel": "discriminate",
            "branchTag": "societal_driver_chain",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "破除同义反复：补全“共享出行/短租流行”的深层动因链",
                "audioScript": [
                    {
                        "speaker": "B",
                        "text": "Steep urban parking fees make car ownership costly, while app-based unlocking makes hourly hire effortless for weekend trips.",
                        "accent": "en-GB",
                        "gender": "male",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is07_mcq_2",
                        "考官问 'Why do many young city dwellers prefer renting cars by the hour rather than buying one?'，哪项动因分析最具 Band 7.5 含金量？",
                        "Steep urban parking fees make car ownership costly, while app-based unlocking makes hourly hire effortless for weekend trips.",
                        [
                            (
                                "Young city dwellers rent cars by the hour nowadays mainly because hourly car rental is very popular among young city residents.",
                                "典型的零信息量循环论证（按小时租车是因为按小时租车很流行），完全没有解释背后的成本或技术动因。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Because my best friend failed his driving test twice last summer and cried in his dormitory for a whole afternoon.",
                                "滑向“我好朋友去年挂了两次驾考哭了一下午”的私人轶事，偏离了城市青年租购权衡的普遍机制。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Cars have engines and four tyres, furthermore driving fast on motorways can transport passengers between two places.",
                                "背诵低幼物体常识定义加书面连词 furthermore，完全答非所问，未触及“为何租而不买”的核心比较。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "紧密串联“高昂停车养护成本（经济激励）”与“手机扫码解锁随用随取（数字基建）”双层社会齿轮，说服力拉满。",
                    )
                ],
            },
        },
        {
            "drillId": "is07_s3_d4",
            "tierLabel": "discriminate",
            "branchTag": "depersonalised_framing",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is07_saf_2",
                    "修正 Part 3 讨论“为什么纸质咖啡馆自习受自由职业者欢迎”时的私人化开场，升级为普遍职业群体概括。",
                    [
                        "When it comes to why cafés attract remote workers,",
                        "my sister goes to a bakery every morning with her laptop,",
                        "since moderate ambient noise helps independent creatives stay focused",
                        "without the isolation of working alone in a small flat.",
                    ],
                    1,
                    "many self-employed professionals gravitate towards neighbourhood coffee shops,",
                    [
                        (
                            "I usually take my laptop to the bakery downstairs after lunch,",
                            "退回“我午饭后带电脑去楼下面包店”的个人作息汇报，无法与后半句 independent creatives 的复数群体因果从句衔接。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "in accordance with contemporary sociological surveys, catering venues attract citizens,",
                            "堆砌生硬书面学术公文词 in accordance with contemporary sociological surveys，严重脱离面对面自然口语语域。",
                            "ielts:speaking_register",
                        ),
                        (
                            "neighbourhood coffee shops are very popular places for drinking hot coffee,",
                            "陷入“咖啡馆喝热咖啡很受欢迎”的表层同义反复，完全没点出自由职业者受其吸引的行为主体。",
                            "ielts:speaking_coherence",
                        ),
                    ],
                    "When it comes to why cafés attract remote workers, many self-employed professionals gravitate towards neighbourhood coffee shops, since moderate ambient noise helps independent creatives stay focused without the isolation of working alone in a small flat.",
                    "主句用 many self-employed professionals gravitate towards... 与后半句 independent creatives 形成严丝合缝的群体机制闭环。",
                    grammar_hint="将“我姐姐每天去面包店”的私人主句升级为自由职业群体的普遍行为倾向。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "Many self-employed professionals gravitate towards neighbourhood coffee shops. Moderate ambient noise helps independent creatives stay focused without the isolation of working alone.",
            },
        },
        {
            "drillId": "is07_s3_d5",
            "tierLabel": "transform",
            "branchTag": "demographic_segmentation",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "causal_chain_builder",
                "skillLabel": "口语展开逻辑链",
                "theme": "Part 3 人群二分法 + 社会动因链组装（旅游偏好：打卡热门景点 vs 深度慢游）",
                "zhChain": [
                    "切分控场：这很大程度上取决于我们观察哪个年龄与职业群体",
                    "群体A机制：对于假期有限的上班族，成熟打卡路线能降低规划试错成本",
                    "群体B对比：而对于时间充裕的大学生或退休群体，小众慢游则更具吸引力",
                ],
                "sentenceTemplate": "It ____ depends on which group we look at — for full-time office workers with tight annual leave, well-known landmarks cut planning hassle, ____ for retirees with flexible schedules, slower off-the-beaten-track trips ____ far more.",
                "wordBank": ["whereas", "largely", "appeal", "personally", "furthermore"],
                "expectedSlots": ["largely", "whereas", "appeal"],
                "fullModelSentence": "It largely depends on which group we look at — for full-time office workers with tight annual leave, well-known landmarks cut planning hassle, whereas for retirees with flexible schedules, slower off-the-beaten-track trips appeal far more.",
                "speakText": "It largely depends on which group we look at. For office workers with tight annual leave, famous landmarks cut planning hassle, whereas for retirees, slower trips appeal far more.",
            },
        },
        {
            "drillId": "is07_s3_d6",
            "tierLabel": "transform",
            "branchTag": "societal_driver_chain",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "speaking_short_shadow",
                "zhIdea": "跟读 Part 3 地域与人生阶段两大高分切分起手式，在分句边界与 whereas 处清晰微停换气",
                "speakText": "That really varies depending on where people live. City commuters rely on subways, whereas rural households still need a car. It mostly comes down to a person's life stage. Recent graduates chase fast growth, whereas working parents value flexible hours.",
                "shortSentences": [
                    {
                        "en": "That really varies depending on where people live — city commuters rely on subways, whereas rural households still need a car.",
                        "zh": "这真的因人们的居住地而异——城市通勤族依赖地铁，而乡村家庭依然离不开汽车。",
                    },
                    {
                        "en": "It mostly comes down to a person's life stage — recent graduates chase fast growth, whereas working parents value flexible hours.",
                        "zh": "这主要取决于一个人所处的人生阶段——应届生追求快速成长，而在职父母更看重弹性工时。",
                    },
                ],
            },
        },
        {
            "drillId": "is07_s3_d7",
            "tierLabel": "transform",
            "branchTag": "societal_driver_chain",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "社会文化现象的三维动因选择（博物馆文创与国潮升温）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Interactive digital displays lower the entry barrier, while short-video apps turn museum visits into shareable social currency.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is07_mcq_3",
                        "考官追问 'Why have traditional museum exhibitions suddenly become popular among young people?'，哪句最能展现机制化归因深度？",
                        "Interactive digital displays lower the entry barrier, while short-video apps turn museum visits into shareable social currency.",
                        [
                            (
                                "Because my classmate visited a local history museum last month and bought two cute paper bookmarks for her younger sister.",
                                "又掉进“我同学上个月买了两张书签送妹妹”的私人个案陷阱，撑不起全国青年文博热潮的宏观归因。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Young people enjoy visiting city museums today mainly because public museums are liked by lots of young people nowadays.",
                                "把主动句换成被动句原地重复“年轻人喜欢是因为被年轻人喜欢”，属于典型的低分同义反复。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Notwithstanding hitherto archaeological statutes, citizens must memorise every ancient dynasty date inside school textbooks.",
                                "古旧法律词堆砌且答非所问地空谈背诵朝代年份，既不自然又完全偏离当代展览升温的现实原因。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "数字交互展陈降低理解门槛（技术基建）+ 短视频社交货币属性（传播激励），两层机制精准地道、极富洞察力！",
                    )
                ],
            },
        },
    ]),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "is07_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "demographic_segmentation",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "这很大程度上取决于我们看哪个年龄群体——对应届毕业生而言职业成长更重要，而对在职父母来说稳定收入优先。（请用 It largely depends on which age group we look at 起手，并用 whereas 连接对比）",
                    "scene": "Part 3 职场价值观抽象讨论",
                    "keySkeleton": "It largely depends on which age group we look at — for recent graduates, ..., whereas for working parents, ....",
                    "hintKeywords": ["largely depends on", "age group", "recent graduates", "whereas", "working parents"],
                    "requiredPatterns": ["depends on", "whereas"],
                    "acceptableAnswers": [
                        "It largely depends on which age group we look at — for recent graduates, career growth matters more, whereas for working parents, steady income takes priority.",
                        "It largely depends on which age group we look at: for recent graduates, career growth is more important, whereas for working parents, stable pay comes first.",
                    ],
                    "naturalRef": "It largely depends on which age group we look at — for recent graduates, career growth matters more, whereas for working parents, steady income takes priority.",
                    "formalRef": "Preferences vary considerably across life stages: recent graduates typically prioritise career progression, whereas working parents value financial stability.",
                    "pitfallTip": "严禁写成 My cousin is a graduate and likes growth；直接用 for recent graduates..., whereas for working parents... 建立去私人化群体对比。",
                    "errorTag": "ielts:speaking_intonation",
                    "speakText": "It largely depends on which age group we look at. For recent graduates, career growth matters more, whereas for working parents, steady income takes priority.",
                },
            },
            {
                "drillId": "is07_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "societal_driver_chain",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_short_shadow",
                    "zhIdea": "跟读“数字基建 + 都市节奏”双驱动口语高分句，重音点亮 dense delivery infrastructure 与 time-saver（静音环境可跳过）",
                    "speakText": "Beyond personal habits, dense delivery infrastructure and fast-paced urban schedules make ordering in a practical time-saver. On top of that, rising rents leave many shared flats with tiny kitchens.",
                    "shortSentences": [
                        {
                            "en": "Beyond personal habits, dense delivery infrastructure and fast-paced urban schedules make ordering in a practical time-saver.",
                            "zh": "除了个人习惯外，密集的配送基础设施与快节奏都市作息让点外卖成了务实的省时选择。",
                        },
                        {
                            "en": "On top of that, rising rents leave many shared flats with tiny kitchens.",
                            "zh": "除此之外，高企的房租让许多合租公寓只配有狭小的厨房。",
                        },
                    ],
                },
            },
            {
                "drillId": "is07_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "demographic_segmentation",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_cue_response",
                    "title": "Part 3 抽象追问脱稿实战：去私人化人群切分 + 深层社会动因链",
                    "partLabel": "Part 3",
                    "promptEn": "Why do people nowadays spend so much money on convenience services such as food delivery or home cleaning, and is this true for everyone?",
                    "promptZh": "为什么如今人们在外卖或家政保洁等便利服务上花费这么多钱？所有人群都是如此吗？",
                    "cueKeywords": [
                        "You tend to see a clear split between...",
                        "for young professionals..., whereas retirees...",
                        "long urban workdays (time poverty)",
                        "app-based platforms (infrastructure)",
                    ],
                    "targetSeconds": 35,
                    "minVoicedRatio": 0.35,
                    "modelResponseEn": "Well, you tend to see a clear split between busy office workers and retired residents — for young professionals working long hours, outsourcing chores buys back scarce rest time, whereas many retirees still prefer cooking and tidying up themselves. Behind this shift, long urban workdays create real time poverty, while competitive app-based platforms have made doorstep delivery and hourly cleaning far more affordable than before.",
                    "modelResponseZh": "你往往会看到忙碌上班族与退休居民之间有明显分化——对于长时间工作的青年职场人来说，把家务外包能买回稀缺的休息时间；而许多退休长辈依然更喜欢自己做饭收拾。这一趋势背后，漫长的都市工作日造成了真实的时间匮乏，同时竞争激烈的线上平台也让送餐上门与按小时保洁比过去平价得多。",
                    "upgradedChunks": [
                        {"phrase": "you tend to see a clear split between", "zh": "你往往会看到……与……之间有明显分化"},
                        {"phrase": "buys back scarce rest time", "zh": "买回稀缺的休息时间"},
                        {"phrase": "long urban workdays", "zh": "漫长的都市工作日"},
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is07_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 去私人化铁律与四句母语级“人群/场景切分”轮换起手式",
                "coreFormula": "禁拿亲友轶事顶替论点 | 四句轮换：It largely depends on which group we look at / That really varies depending on where people live / You tend to see a clear split between A and B / It mostly comes down to a person's life stage",
                "pitfallSummaryZh": "Part 3 一开口退回个人亲友轶事会被判定为缺乏抽象概括能力（封顶 5.5）；一刀切回答 Yes, everyone... 会丧失辩证展开空间。",
                "remediationRoute": {
                    "unitId": "IS07",
                    "atomId": "atom:ielts:speaking_is07",
                    "stageIndex": 2,
                    "sliceId": "is07_sl2_demographic_split",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS07&stage=2",
                    "labelZh": "回看 IS07 去私人化群体切分解剖卡",
                },
                "variants": [
                    make_variant(
                        "is07_v_1",
                        "考官在 Part 3 问 'Do people prefer reading news online or in print?'，哪句切入最能稳拿 Band 7+ 抽象分层分？",
                        "You tend to see a clear split between younger commuters and older readers — young staff check mobile feeds, whereas older readers still value weekend print papers.",
                        [
                            (
                                "Well, I usually check news headlines on my phone on the metro, while my dad still reads a morning paper at breakfast.",
                                "直接把社会媒介习惯分化降维成了“我看手机、我爸早饭看报”的家庭日常汇报。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Yes, printed newspapers have lost their readership across every age group nowadays, so everyone gets news solely from short mobile clips.",
                                "无视老年读者与深度阅读刚需的一刀切武断断言，彻底堵死了后文对比深挖的逻辑通道。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Online news appears on digital screens and printed news stays on paper, furthermore both formats contain English or Chinese words.",
                                "机械罗列低幼表面常识加书面连词 furthermore，完全没有分析受众群体差异与媒介偏好原因。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "用 You tend to see a clear split between... 点亮代际分化，配合实时推送与周末深度报纸的媒介特性对比，立体自然。",
                        speak_text="You tend to see a clear split between younger commuters and older readers. Young staff check real-time mobile feeds, whereas many older readers still value weekend newspapers.",
                    ),
                    make_variant(
                        "is07_v_2",
                        "如果在 Part 3 阐述完普遍群体规律后，确实想举一个具体例子让论述更鲜活，正确的做法是？",
                        "使用去私人化的典型群体情境例，聚焦诸如合租应届毕业生或双职工育儿家庭等一类人群的共同现实处境",
                        [
                            (
                                "立刻花整整四十秒详细讲述自己表弟上周三晚上因为厨房卫生问题和房东吵架搬家的完整对话与经过细节",
                                "把 Part 3 拖回冗长的私人叙事故事会冲淡抽象议论焦点，被判定为体裁与语域跑偏。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "现场编造精确到小数点后两位的国家统计局年度百分比数据，声称百分之八十三点六四的市民都完全这样认为",
                                "口语考官反感生硬背诵虚假伪造的精确统计数字，自然可信的群体机制远胜假数据。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "完全拒绝提及任何具体社会生活场景，连续重复五遍现代社会非常复杂而且每个人都有各自截然不同的想法",
                                "空喊正确的废话而不落地具体群体处境（如房租、通勤、育儿）会让论述显得空洞苍白。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Take [某类典型社会人群], for instance... 既避开了私人家庭八卦感，又能瞬间带出具体生活约束细节。",
                        speak_text="Take recent graduates renting shared flats, for instance, cramped kitchens make daily cooking impractical.",
                    ),
                    make_variant(
                        "is07_v_3",
                        "为什么在 Part 3 回答 'Do you think X is important?' 时，先按行业或人生阶段切分比直接喊 'Yes, very important' 更高分？",
                        "切分法能自然激活对比状语从句，并展现考官在七分以上最看重的边界思辨力",
                        [
                            (
                                "因为雅思规定第三部分绝对不允许正面表态，只要说出肯定或否定倾向就会被直接判为零分不及格",
                                "Part 3 完全允许明确表态，切分是为了先界定适用边界再精准给立场，绝非逃避回答。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为把一句话故意绕成模棱两可的谜语能拖延考官提问速度，从而少回答四道难题顺利蒙混过关",
                                "清晰的人群切分是高信息密度的结构化展开，而非故弄玄虚拖延时间的空话。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为只要背出取决于这两个英文单词，后面就算接单复数全错的破碎短语也完全不会扣任何语法分",
                                "GRA 评分全程监控从句完整度与主谓一致，框架词必须搭配完整准确的对比分句才有效。",
                                "core:verb_valency",
                            ),
                        ],
                        "分类讨论不仅避免武断片面，更能在句法上顺势带出对比状语从句与精准群体词汇，一举托高 FC、LR、GRA 三项。",
                        speak_text="It largely depends on the sector: creative roles thrive on flexibility, whereas hospital shifts require strict schedules.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is07_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 破除车轱辘废话：经济·节奏·基建三维社会动因链",
                "coreFormula": "经济激励/成本约束 (rising living costs / fierce competition) + 都市节奏 (time poverty) + 数字基建 (app-based platforms) → 普遍行为趋势",
                "pitfallSummaryZh": "严禁用 'People do X because X is very convenient and popular' 同义反复绕圈；必须点出是什么现实压力或基础设施让它变得划算便捷！",
                "remediationRoute": {
                    "unitId": "IS07",
                    "atomId": "atom:ielts:speaking_is07",
                    "stageIndex": 2,
                    "sliceId": "is07_sl3_societal_drivers",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS07&stage=2",
                    "labelZh": "回看 IS07 三维社会动因链解剖卡",
                },
                "variants": [
                    make_variant(
                        "is07_v_4",
                        "考官追问 'Why are fewer young adults eager to buy a private car straight after graduation?'，哪句抓住了真实社会动因链？",
                        "Steep parking fees and insurance deter entry-level earners, while metro lines and ride-hailing apps cover daily travel.",
                        [
                            (
                                "Young university graduates do not buy private cars mainly because buying private cars is no longer popular among graduates.",
                                "用“不买车是因为买车不流行”做零信息增量循环解释，考官听完仍不知道背后的经济与交通原因。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Well, after finishing university last summer I decided not to buy a car, so I just ride my bike to the office.",
                                "退回“我自己去年毕业没买车骑车上班”的个人经历，丢失了青年群体普遍经济账与基建替代视角。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "In accordance with urban environmental regulations, private vehicle ownership generates carbon emissions across metropolitan motorways.",
                                "生搬硬套书面环保公文腔且答非所问地空谈尾气排放，未解释年轻人自身在购车成本与出行便利上的现实权衡。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "停车与保险经济门槛（economic disincentive）+ 地铁与网约车替代基建（transport/digital infrastructure），因果严丝合缝。",
                        speak_text="High city parking costs deter entry-level earners, while dense metro networks and ride-hailing apps cover daily travel.",
                    ),
                    make_variant(
                        "is07_v_5",
                        "在 Part 3 追问中表达“都市长通勤几乎没给上班族留下在家做晚饭的精力”时，哪句既符合去私人化抽象语域又地道自然？",
                        "Long daily commutes often leave urban office workers with very little energy to cook from scratch.",
                        [
                            (
                                "Well, my flatmate commutes an hour each way by bus, so by the time he gets home he just orders takeaway rather than cooking.",
                                "语法虽自然通顺，但仅依赖“我室友坐一小时公交回家点外卖”的身边个案，未上升到都市上班族的普遍精力约束机制。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Urban office workers rarely cook dinner at home after work mainly because home cooking is no longer popular among daily commuters.",
                                "陷入“下班不做饭是因为做饭在通勤族中不流行”的同义反复绕圈，完全没有点出通勤耗竭精力这一实质动因。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "In accordance with contemporary sociological research, protracted commuting durations markedly diminish citizens' domestic culinary engagement.",
                                "生搬硬套僵硬的书面学术论文腔（In accordance with... / protracted... durations），严重脱离面对面自然口语语域。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "锁定群体 urban office workers，搭配地道母语表达 leave sb with very little energy to cook from scratch（几乎没留精力从头买菜做饭），抽象得体且口语感十足。",
                        speak_text="Long daily commutes often leave urban office workers with very little energy to cook from scratch.",
                    ),
                    make_variant(
                        "is07_v_6",
                        "当考官问完表层现象紧接着追问 'What lies behind that change?' 时，哪组衔接词最适合引出深层社会结构动因？",
                        "Beyond personal habits, two structural shifts are driving this — rising living costs and seamless mobile payment apps.",
                        [
                            (
                                "Firstly I really like it, secondly my mother likes it too, and thirdly my deskmate also thinks it is super nice every day.",
                                "用三个亲友的主观喜好拼盘应付深层结构追问，既幼稚琐碎又完全偏离“背后成因”的提问核心。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "In accordance with contemporary sociological literature, multifaceted urban phenomena invariably encompass numerous complex dimensions.",
                                "生搬硬套书面学术论文空话套句，既背书感刺耳又没有给出任何实质的经济或基建动因。",
                                "ielts:speaking_register",
                            ),
                            (
                                "Nothing at all lies behind that change because social things just happen randomly without any reason in modern big cities.",
                                "放弃分析直接消极敷衍“毫无原因随机发生”，等同于主动放弃 Part 3 话轮展开与流利连贯采分。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Beyond individual preferences, two structural shifts are driving this... 瞬间把对话从个人喜好拔高至结构性社会力量！",
                        speak_text="Beyond individual preferences, two structural shifts are driving this: rising housing costs and seamless mobile payment apps.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Speaking Mastery (IS07)"),
}


# =============================================================================
# Unit IS08 — Part 3 Abstract Depth II (Concession, Generational Shift & Future)
# =============================================================================

_IS08_DRAFT_BEFORE = (
    "Twenty years ago, employees went to offices for nine-to-five work every day, and now many "
    "employees want flexible hybrid work. Working remotely saves a lot of commuting time, however "
    "it makes daily teamwork weaker. In the future, companies will definitely close big offices "
    "and only keep smaller meeting spaces."
)

_IS08_DRAFT_AFTER = (
    "Compared with twenty years ago, employees used to treat daily nine-to-five commuting as "
    "unavoidable, whereas people nowadays tend to expect flexible hybrid work. At first glance, "
    "remote work saves a huge amount of commuting time; that said, the downside is weaker "
    "day-to-day teamwork. Looking ahead, in all likelihood, we're bound to see a gradual shift "
    "towards smaller collaboration hubs rather than big offices closing for good."
)

IS08: Dict[str, Any] = {
    "unitId": "IS08",
    "atomId": "atom:ielts:speaking_is08",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 8,
    "code": "IS08",
    "titleZh": "Part 3 抽象深度追问（二）：口语化利弊让步、代际今昔对比与未来谨慎预测",
    "subtitleZh": "卸载 Every coin has two sides 烂俗套话与“未来100%毁灭”武断预言：掌握地道口语让步转折、二十年今昔对称句与情态谨慎预测",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么你在 Part 3 一说 'Every coin has two sides' 和 'Robots will replace all teachers'，词汇与语法很难冲上 7 分？",
        "scenarioContextZh": "Part 3 后半程必考三大经典题型：**利弊权衡（Advantages & Disadvantages）、今昔对比（Past vs Present）与未来预测（Future Speculation）**。拿烂俗中式模板套话应付利弊、用没有时态对比的干瘪句讲今昔、用极端武断的 will destroy everything 预测未来，正是卡在 6.0 无法突破的三大病根！",
        "contrastivePair": {
            "wrongSentence": "Every coin has two sides. Cashless payment is good, however old people cannot use it, and cash will completely disappear next year.",
            "wrongNoteZh": "陈旧套话开场 + 空泛形容词 good + 极端绝对化预言 completely disappear next year，缺乏口语自然度与分寸感。",
            "rightSentence": "At first glance, cashless payment speeds up checkout enormously; that said, the downside is that elderly residents without smartphones risk being left behind.",
            "rightNoteZh": "At first glance 先扬直观红利，that said, the downside is... 自然收折点出老年群体数字排斥隐忧，松弛老练！",
            "speakRightText": "At first glance, cashless payment speeds up checkout enormously; that said, the downside is that elderly residents without smartphones risk being left behind.",
        },
        "cognitiveInsightZh": "Part 3 三大思辨句型全替换：① 利弊让步用 At first glance...; that said, the downside is...；② 今昔对比用 Compared with twenty years ago, people used to..., whereas nowadays...；③ 未来预测必加概率缓冲 In all likelihood, we're bound to see a gradual shift towards...！",
        "entryQuickCheck": make_quick_check(
            "is08_s1_qc1",
            "考官在 Part 3 问 'Do the benefits of working from home outweigh the drawbacks?'，哪句口语利弊权衡最自然地道、零模板背诵腔？",
            "At first glance, cutting out the commute saves huge time; that said, the downside is junior staff miss out on casual mentoring.",
            [
                (
                    "In accordance with contemporary human-resource literature, the merits of remote employment conspicuously outweigh the demerits for corporate personnel.",
                    "照搬生硬书面论文套话（In accordance with... / conspicuously outweigh the demerits），背书痕迹刺耳且毫无面对面交谈感。",
                    "ielts:speaking_register",
                ),
                (
                    "Working from home is good and bad, mainly because sometimes it feels very nice and sometimes it feels very boring for office workers.",
                    "全程只用 good / bad / nice / boring 初级形容词原地兜圈，没有点出任何具体的通勤收益或协作代价。",
                    "ielts:speaking_intonation",
                ),
                (
                    "Well, I worked from my bedroom desk twice last month when it rained heavily, and I drank hot coffee while replying to emails.",
                    "回避利弊权衡的普遍思辨要求，退回讲述“我上个月下雨天在家喝咖啡回邮件”的个人日常流水账。",
                    "ielts:speaking_intonation",
                ),
            ],
            "At first glance 先承认省去通勤的直观利好，that said, the downside is... 顺滑转入新人缺乏日常带教的具体代价，语域与深度俱佳。",
            speak_text="At first glance, cutting out the daily commute saves a huge amount of time; that said, the downside is that junior staff miss out on casual mentoring.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is08_sl1_spoken_concession",
                "branchTag": "spoken_concession_tradeoff",
                "badge": "思辨机制 1",
                "headlineZh": "口语化利弊让步（Spoken Concession & Trade-Off）：彻底戒掉 Every coin has two sides",
                "explanationZh": "母语者在谈话中权衡利弊绝不背大作文套话！先用 At first glance, ... 或 Admittedly, ... 肯定最显眼的好处（saves a huge amount of time / lowers entry costs）；紧接着用短促地道的口语转折枢轴 that said, / having said that, 引出 the downside is... 或 it comes at the cost of...。",
                "formulaText": "At first glance, [直观红利]; that said, the downside is that [隐性代价 / 受损群体].",
                "contrastivePair": {
                    "wrongSentence": "Every coin has two sides. Short videos bring entertainment; nevertheless, the deleterious repercussions impair adolescents.",
                    "wrongNoteZh": "前半句烂俗中式套话，后半句突然蹦出书面生僻词 deleterious repercussions，口语听感割裂失真。",
                    "rightSentence": "At first glance, short-video feeds offer instant entertainment after work; that said, the downside is that endless scrolling quietly erodes our attention span.",
                    "rightNoteZh": "口语转折枢轴 that said 衔接流畅，instant entertainment 与 erodes our attention span 精准地道又自然。",
                    "speakRightText": "At first glance, short-video feeds offer instant entertainment after work; that said, the downside is that endless scrolling quietly erodes our attention span.",
                },
                "microCheck": make_quick_check(
                    "is08_s2_qc1",
                    "想在口语中先承认“旅游旺季能带动小镇餐饮收入”，再转折指出“代价是推高当地居民生活成本”，哪句最自然？",
                    "At first glance, peak-season tourism boosts local cafés; that said, the downside is steeper living costs for year-round residents.",
                    [
                        (
                            "Holiday tourism possesses both positive merits and negative demerits, and furthermore advantages and disadvantages always coexist in coastal towns.",
                            "空洞堆砌四组“有利有弊”同义抽象词原地兜圈，既没提餐饮增收也没提当地居民生活成本上涨。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Notwithstanding aforementioned fiscal revenue, municipal inhabitants encounter inflationary detriment pursuant to seasonal tourism.",
                            "生硬拼凑公文法律大词 Notwithstanding / pursuant to，完全违背口语面对面自然交流的语域要求。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Peak-season tourism boosts local cafés; because of that, there is zero downside and nothing bad ever happens to local residents.",
                            "顺承因果词 because of that 彻底弄丢了题目要求的“让步转折点出隐性代价”逻辑功能。",
                            "core:verb_valency",
                        ),
                    ],
                    "At first glance...; that said, the downside is... 是英语口语讨论权衡取舍（trade-offs）最高频、最松弛的自然骨架。",
                    speak_text="At first glance, peak-season tourism boosts local cafés and guesthouses; that said, the downside is steeper living costs for year-round residents.",
                ),
            },
            {
                "sliceId": "is08_sl2_generational_shift",
                "branchTag": "generational_past_present",
                "badge": "对比机制 2",
                "headlineZh": "代际与今昔动态对比（Generational Shift）：used to 旧常态 vs nowadays tend to 新趋势",
                "explanationZh": "考官问 How has X changed compared to the past? 时，严禁过去与现在全用一般现在时混成一团！句首亮出二十年时间标尺（Compared with twenty years ago, ...），前半句用 people used to + V 原形锁定旧时代常态，后半句用 whereas people nowadays tend to... 切回当今趋势，顺带点破推动变迁的时代齿轮。",
                "formulaText": "Compared with twenty years ago, people used to [旧常态], whereas people nowadays tend to [新趋势].",
                "contrastivePair": {
                    "wrongSentence": "Twenty years ago people buy things in street shops, and now people buy things on phones.",
                    "wrongNoteZh": "Twenty years ago 后漏变过去时（buy），且前后两句重复 buy things，语法与词汇双双停留在 5 分段。",
                    "rightSentence": "Compared with twenty years ago, shoppers used to spend Saturday afternoons browsing high-street department stores, whereas people nowadays tend to order daily essentials online within minutes.",
                    "rightNoteZh": "used to spend 锁定昔日逛百货商场常态，whereas... nowadays tend to order 鲜明对照如今指尖网购趋势。",
                    "speakRightText": "Compared with twenty years ago, shoppers used to spend Saturday afternoons browsing high-street department stores, whereas people nowadays tend to order daily essentials online within minutes.",
                },
                "microCheck": make_quick_check(
                    "is08_s2_qc2",
                    "考官问 'How have career expectations changed compared with your parents' generation?'，哪句在时态对称与词汇地道度上最出色？",
                    "Compared with twenty years ago, older workers used to prize a job for life, whereas young entrants nowadays value skill mobility.",
                    [
                        (
                            "Compared with twenty years ago, our parents' generation usually prizes a job for life, whereas young entrants nowadays valued skill mobility.",
                            "过去与现在的时态完全写反（二十年前误配一般现在时 prizes，当今青年却误配一般过去时 valued）。",
                            "core:tense_boundary",
                        ),
                        (
                            "My father worked in a textile factory for thirty years and liked drinking green tea, and I study computer science at university today.",
                            "再次把代际宏观职业观变迁窄化成了“我爸爸喝茶干三十年、我读计算机”的个人家庭简历。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Twenty years ago belongs to past time and nowadays belongs to present time, so career expectations differ greatly between two periods.",
                            "原地解释“二十年前是过去、现在是现在所以很不同”，没有任何实质职业观念对比内容。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "used to prize a job for life（曾看重铁饭碗终身职位）对仗 nowadays tend to value skill mobility（如今看重技能可迁移性），精准呈现 GRA 时态掌控力。",
                    speak_text="Compared with twenty years ago, our parents' generation used to prize a job for life, whereas young entrants nowadays tend to value skill mobility and work-life balance.",
                ),
            },
            {
                "sliceId": "is08_sl3_hedged_speculation",
                "branchTag": "hedged_future_speculation",
                "badge": "预测机制 3",
                "headlineZh": "未来趋势谨慎预测（Hedged Speculation）：告别武断算命，启用母语概率缓冲词块",
                "explanationZh": "考官问 How do you think X will change in the future? 本质是在测**情态动词与概率限定词（epistemic hedging）**！未来充满变数，切忌脱口而出 X will definitely disappear / destroy everything。改用 In all likelihood, we're bound to see a gradual shift towards...，并指出旧事物更可能“退居细分市场（become more of a niche choice）”而非一夜灭绝！",
                "formulaText": "禁用 will definitely destroy / vanish → 升级 In all likelihood, we're bound to see a gradual shift towards..., rather than [旧事物] vanishing overnight.",
                "contrastivePair": {
                    "wrongSentence": "E-books will completely destroy all paper books and every bookshop will close down within five years.",
                    "wrongNoteZh": "像算命一样下极端绝对化断语（completely destroy all / every），毫无情态层次，极易被考官一句反问问倒。",
                    "rightSentence": "In all likelihood, we're bound to see a gradual shift towards digital textbooks for daily study, though independent bookshops will probably thrive as cosy cultural spaces rather than vanish overnight.",
                    "rightNoteZh": "In all likelihood + bound to see a gradual shift + will probably thrive... rather than vanish overnight，分寸感堪比母语评论员！",
                    "speakRightText": "In all likelihood, we're bound to see a gradual shift towards digital textbooks for daily study, though independent bookshops will probably thrive as cosy cultural spaces rather than vanish overnight.",
                },
                "microCheck": make_quick_check(
                    "is08_s2_qc3",
                    "考官问 'Will cash disappear completely in the next decade?'，哪句预测既展现了高阶词汇语法，又保持了严谨的口语分寸感？",
                    "In all likelihood, we're bound to see cash become a rare backup in cities, though it will probably stay vital in rural markets.",
                    [
                        (
                            "Paper banknotes and coins will definitely disappear across both major cities and rural towns within a couple of years, leaving mobile apps as the only option.",
                            "缺乏任何情态缓冲的一刀切绝对化断言，忽视了老年群体与乡村集市的现实支付需求。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "I cannot predict the future at all because I am not an economist, so I have nothing to say about paper cash over the next ten years.",
                            "直接放弃预测拒绝展开话轮，错失了展示将来情态结构（bound to / likely to / might）的黄金评分窗口。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Last decade shoppers used silver coins in neighbourhood supermarkets when I was buying fruit sweets after primary school lessons.",
                            "考官明确用 Will 追问未来十年趋势，回答却全程倒退回十年前小学买糖的过去时回忆，时态与方向全错。",
                            "core:tense_boundary",
                        ),
                    ],
                    "In all likelihood + bound to see... + will probably remain... 兼顾主流无现金大趋势与老年/乡村细分刚需，无懈可击。",
                    speak_text="In all likelihood, we're bound to see cash become a rare backup in big cities, though it will probably remain vital for elderly residents and rural markets.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is08_bac_remote_work_future",
            "title": "Part 3 今昔对比 + 利弊让步 + 未来预测三连击精修",
            "promptContextZh": "考官追问（Part 3）：How has remote working changed office culture compared with the past, and will physical offices disappear in the future?",
            "beforeLabel": "Band 5.5 平铺陈述/武断预言原答",
            "draftBefore": _IS08_DRAFT_BEFORE,
            "afterLabel": "Band 7.0+ 自然分层高分口语答法",
            "draftAfter": _IS08_DRAFT_AFTER,
            "speakTextAfter": _IS08_DRAFT_AFTER,
            "surgeryPoints": [
                make_surgery_point(
                    "is08_sp1",
                    _IS08_DRAFT_BEFORE,
                    _IS08_DRAFT_AFTER,
                    "Twenty years ago, employees went to offices for nine-to-five work every day, and now many employees want flexible hybrid work.",
                    "Compared with twenty years ago, employees used to treat daily nine-to-five commuting as unavoidable, whereas people nowadays tend to expect flexible hybrid work.",
                    "GRA 今昔时态对比",
                    "仅用一般过去时 went 配 and now 平铺陈述，重复 employees 与 work，未能凸显“昔日习以为常的旧常态 vs 如今普遍期待的新趋势”。",
                    "升级为 Compared with twenty years ago + used to treat... 对仗 whereas people nowadays tend to expect flexible hybrid work。",
                ),
                make_surgery_point(
                    "is08_sp2",
                    _IS08_DRAFT_BEFORE,
                    _IS08_DRAFT_AFTER,
                    "Working remotely saves a lot of commuting time, however it makes daily teamwork weaker.",
                    "At first glance, remote work saves a huge amount of commuting time; that said, the downside is weaker day-to-day teamwork.",
                    "FC 口语让步权衡",
                    "把书面副词 however 当连词直接用逗号粘连两句，且缺乏先扬后抑的口语权衡路标词，语流生硬局促。",
                    "升级为地道口语权衡框架 At first glance, ... saves a huge amount of commuting time; that said, the downside is...。",
                ),
                make_surgery_point(
                    "is08_sp3",
                    _IS08_DRAFT_BEFORE,
                    _IS08_DRAFT_AFTER,
                    "In the future, companies will definitely close big offices and only keep smaller meeting spaces.",
                    "Looking ahead, in all likelihood, we're bound to see a gradual shift towards smaller collaboration hubs rather than big offices closing for good.",
                    "LR 谨慎预测情态降调",
                    "用 will definitely close ... and only keep 下绝对化断语，缺乏英语讨论未来不确定趋势时必备的概率缓冲与渐进分寸。",
                    "换用 Looking ahead, in all likelihood, we're bound to see a gradual shift towards... rather than big offices closing for good。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "that said, the downside is that",
                    "zh": "话虽如此，负面代价/弊端在于……",
                    "exampleEn": "Budget airlines make weekend breaks cheap; that said, the downside is that strict baggage fees add up quickly.",
                    "exampleZh": "廉价航空让周末短途游很便宜；话虽如此，弊端在于苛刻的行李附加费很快就会累加起来。",
                },
                {
                    "phrase": "Compared with twenty years ago",
                    "zh": "与二十年前相比（激活 used to vs nowadays 时态对比）",
                    "exampleEn": "Compared with twenty years ago, families used to watch television together, whereas members nowadays stream shows individually.",
                    "exampleZh": "与二十年前相比，一家人过去常围坐一起看电视，而如今各自在屏幕上点播节目。",
                },
                {
                    "phrase": "we're bound to see a gradual shift towards",
                    "zh": "我们势必会看到向……的渐进转变",
                    "exampleEn": "In all likelihood, we're bound to see a gradual shift towards electric delivery vans across major city centres.",
                    "exampleZh": "十有八九，我们势必会看到各大城市中心向电动配送货车的渐进转变。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills([
        {
            "drillId": "is08_s3_d1",
            "tierLabel": "locate",
            "branchTag": "spoken_concession_tradeoff",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is08_saf_1",
                    "砍掉口语利弊讨论开头的生硬公文套话，替换为地道的 At first glance...; that said, the downside is... 口语让步结构。",
                    [
                        "From a dual-aspect perspective, self-checkout systems possess both merits and demerits:",
                        "automated supermarket checkouts speed up short queues,",
                        "that said, the downside is that",
                        "elderly shoppers often struggle without friendly staff assistance.",
                    ],
                    0,
                    "At first glance, self-service technology offers real convenience:",
                    [
                        (
                            "In accordance with retail management essays, self-service presents dual aspects:",
                            "生搬硬套书面论文腔 In accordance with... presents dual aspects，与口语自然权衡语域格格不入。",
                            "ielts:speaking_register",
                        ),
                        (
                            "I personally used a self-checkout machine at our local supermarket last night:",
                            "退回“我昨晚在超市用过自助结账机”的个人流水账，与后文普遍利弊权衡及 that said 让步结构无法衔接。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Because of that, automated checkouts have no drawbacks at all for shoppers:",
                            "句首误用因果词并断言“毫无弊端”，与后半句 that said, the downside is... 指出的老年顾客困境自相矛盾。",
                            "ielts:speaking_coherence",
                        ),
                    ],
                    "At first glance, self-service technology offers real convenience: automated supermarket checkouts speed up short queues, that said, the downside is that elderly shoppers often struggle without friendly staff assistance.",
                    "At first glance... 配后文 that said, the downside is that... 构成地道自然的口语先扬后抑链条。",
                    grammar_hint="把句首生硬的书面利弊公文套话换成自然口语先扬起手式。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "At first glance, automated checkouts speed up short queues; that said, the downside is that elderly shoppers often struggle without friendly staff assistance.",
            },
        },
        {
            "drillId": "is08_s3_d2",
            "tierLabel": "discriminate",
            "branchTag": "generational_past_present",
            "errorTags": ["core:tense_boundary"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is08_saf_2",
                    "修正今昔对比句中的时态漏变：与二十年前相比，人们过去常靠纸质地图问路，而如今出行者往往依赖实时手机导航。",
                    [
                        "Compared with twenty years ago,",
                        "travellers usually rely on folded paper maps and passers-by,",
                        "whereas commuters nowadays tend to trust",
                        "real-time satellite navigation on their smartphones.",
                    ],
                    1,
                    "travellers used to rely on folded paper maps and passers-by,",
                    [
                        (
                            "travellers are relying on folded paper maps and passers-by,",
                            "现在进行时 are relying 表示眼下正在发生的动作，与句首二十年前（twenty years ago）的过去时间标尺冲突。",
                            "core:tense_boundary",
                        ),
                        (
                            "travellers have relied on folded paper maps and passers-by,",
                            "现在完成时强调持续至今，不能用来锚定二十年前早已改变的旧习惯。",
                            "core:tense_boundary",
                        ),
                        (
                            "travellers will rely on folded paper maps and passers-by,",
                            "一般将来时 will rely 指向未来，与句首回顾二十年前旧常态的时间方向完全相反。",
                            "core:tense_boundary",
                        ),
                    ],
                    "Compared with twenty years ago, travellers used to rely on folded paper maps and passers-by, whereas commuters nowadays tend to trust real-time satellite navigation on their smartphones.",
                    "used to + 动词原形专门刻画“过去常常如此、如今已改变”的旧常态，与后半句 whereas... nowadays tend to 形成满分时态呼应！",
                    grammar_hint="观察句首时间标尺 Compared with twenty years ago，旧时代习惯应使用哪种过去结构。",
                    error_tag="core:tense_boundary",
                ),
                "speakText": "Compared with twenty years ago, travellers used to rely on folded paper maps, whereas commuters nowadays tend to trust real-time satellite navigation on their smartphones.",
            },
        },
        {
            "drillId": "is08_s3_d3",
            "tierLabel": "discriminate",
            "branchTag": "hedged_future_speculation",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "未来趋势预测的“情态谨慎降调”判别",
                "audioScript": [
                    {
                        "speaker": "B",
                        "text": "Looking ahead, in all likelihood, we're bound to see AI tools handle routine translation drafts, though human interpreters will still be needed for sensitive negotiations.",
                        "accent": "en-GB",
                        "gender": "male",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is08_mcq_1",
                        "考官问 'Will artificial intelligence replace learning foreign languages in the future?'，上面这段录音示范为什么能拿到 Band 7.5？",
                        "运用概率词块做出有分寸的渐进预测，并切分出常规翻译初稿与高敏感谈判的不同分工前景",
                        [
                            (
                                "因为它直接断言全球所有人类口译员明天就会彻底失业，用绝对化极端立场震慑住了考官",
                                "录音恰恰避免了“彻底失业”的极端断言，明确保留了敏感谈判仍需人工口译的边界（though... will still be needed）。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为它全程使用过去完成时回顾了十九世纪欧洲外语词典的印刷历史，巧妙避开了谈论未来",
                                "录音以 Looking ahead 明确面向未来，使用的是将来情态与被动结构（will still be needed），并未跑题谈十九世纪。",
                                "core:tense_boundary",
                            ),
                            (
                                "因为它连续举了自己家里三个表妹学法语背单词的私人成长故事来替代抽象行业趋势预测",
                                "录音零私人亲友轶事，全程聚焦常规翻译初稿与高敏感谈判的行业分工演变。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "高分预测秘诀：概率词块（in all likelihood / bound to see）+ 功能分化（常规事务自动化 vs 高阶人文场景保留），逻辑无懈可击。",
                    )
                ],
            },
        },
        {
            "drillId": "is08_s3_d4",
            "tierLabel": "discriminate",
            "branchTag": "spoken_concession_tradeoff",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "口语转折枢轴选词（that said / having said that vs 书面古词）",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Admittedly, living in a high-rise flat offers great city views; having said that, lift breakdowns can be a real headache.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is08_mcq_2",
                        "完成口语权衡句：'Admittedly, living in a high-rise flat offers great city views; ____, lift breakdowns can be a real headache.' 哪个连接词最自然？",
                        "that said / having said that",
                        [
                            (
                                "hitherto notwithstanding the aforementioned premise",
                                "十九世纪法律公文古词堆砌，在口语对话聊电梯故障时极度荒诞违和。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "in conclusion to sum up paragraph four",
                                "这是书面文章末段总结全文的字眼，既不能表转折也不能出现在口语句中。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "for instance because of great views",
                                "举例与顺承因果词无法承载从“视野好（褒）”到“电梯坏令人头疼（贬）”的语义大转折。",
                                "core:verb_valency",
                            ),
                        ],
                        "Admittedly...; that said / having said that... 是母语者日常口语中承上启下做让步转折的黄金拍档。",
                    )
                ],
            },
        },
        {
            "drillId": "is08_s3_d5",
            "tierLabel": "transform",
            "branchTag": "generational_past_present",
            "errorTags": ["core:tense_boundary", "ielts:speaking_intonation"],
            "drill": {
                "kind": "causal_chain_builder",
                "skillLabel": "口语展开逻辑链",
                "theme": "Part 3 今昔对比 + 利弊让步 + 未来预测三合一逻辑链组装（实体商场 vs 线上购物）",
                "zhChain": [
                    "今昔对比：与二十年前相比，人们过去常周末逛百货商场，如今则习惯指尖下单",
                    "口语让步：乍看网购省下了大量奔波时间；话虽如此，弊端是少了线下逛街的社交体验",
                    "谨慎预测：十有八九，未来实体商场势必会逐步转型为餐饮休闲社交中心而非一夜消失",
                ],
                "sentenceTemplate": "Compared with twenty years ago, shoppers ____ browse department stores, whereas nowadays they order online. At first glance, e-commerce saves hours; ____, it lacks social warmth, so in all likelihood, malls are ____ evolve into leisure hubs rather than vanish.",
                "wordBank": ["that said", "used to", "bound to", "for instance", "nowadays"],
                "expectedSlots": ["used to", "that said", "bound to"],
                "fullModelSentence": "Compared with twenty years ago, shoppers used to browse department stores, whereas nowadays they order online. At first glance, e-commerce saves hours; that said, it lacks social warmth, so in all likelihood, malls are bound to evolve into leisure hubs rather than vanish.",
                "speakText": "Compared with twenty years ago, shoppers used to browse department stores, whereas nowadays they order online. At first glance, e-commerce saves hours; that said, malls are bound to evolve into leisure hubs rather than vanish.",
            },
        },
        {
            "drillId": "is08_s3_d6",
            "tierLabel": "transform",
            "branchTag": "hedged_future_speculation",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "speaking_short_shadow",
                "zhIdea": "跟读“口语让步 + 谨慎未来预测”高分连贯句，注意 that said 后的半拍微停顿与 bound to 的自然重读",
                "speakText": "At first glance, remote work saves a huge amount of commuting time; that said, the downside is weaker spontaneous teamwork. In all likelihood, we're bound to see a gradual shift towards flexible hybrid offices.",
                "shortSentences": [
                    {
                        "en": "At first glance, remote work saves a huge amount of commuting time; that said, the downside is weaker spontaneous teamwork.",
                        "zh": "乍看之下，远程办公省下了大量通勤时间；话虽如此，弊端是自发的团队磨合变弱了。",
                    },
                    {
                        "en": "In all likelihood, we're bound to see a gradual shift towards flexible hybrid offices.",
                        "zh": "十有八九，我们势必会看到向灵活混合办公模式的渐进转变。",
                    },
                ],
            },
        },
        {
            "drillId": "is08_s3_d7",
            "tierLabel": "transform",
            "branchTag": "hedged_future_speculation",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "避免极端化预言：电影院未来前景的 Band 7.5 表达",
                "audioScript": [
                    {
                        "speaker": "B",
                        "text": "Streaming has eaten into routine ticket sales, yet cinemas will probably survive as social outings rather than vanish altogether.",
                        "accent": "en-GB",
                        "gender": "male",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is08_mcq_3",
                        "考官问 'With home streaming services everywhere, what does the future hold for cinemas?'，哪句回答分寸最老练？",
                        "Streaming has eaten into routine ticket sales, yet cinemas will probably survive as social outings rather than vanish altogether.",
                        [
                            (
                                "Online streaming platforms will definitely put all city cinemas out of business within a few years, so nobody will watch films on big screens anymore.",
                                "缺乏任何情态缓冲的绝对化消亡断言，忽视了大银幕视听效果与朋友聚会观影的细分社交刚需。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "City cinemas have wide screens and loud sound systems, while home streaming apps offer many films and drama series on television.",
                                "只静态罗列影院与流媒体当下的表面特征，完全没有回答“未来电影院将如何演变”的预测指令。",
                                "ielts:speaking_coherence",
                            ),
                            (
                                "Twenty years ago people bought paper cinema tickets at the box office window, whereas people book seats on mobile apps today.",
                                "错把面向未来的趋势预测题（what does the future hold）答成了过去与现在的购票方式对比。",
                                "core:tense_boundary",
                            ),
                        ],
                        "先用 has certainly eaten into 承认流媒体冲击，再用 will probably survive as... rather than disappear altogether 给出细分留存预测。",
                    )
                ],
            },
        },
    ]),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "is08_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "hedged_future_speculation",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    **make_spot_and_fix_choice(
                        "is08_s4_saf1",
                        "迁移实战（免麦克风重构）：把预测“实体书店未来前景”时的武断毁灭口号修正为 Band 7.5 谨慎渐进预测。",
                        [
                            "At first glance, e-readers are lighter for commuters;",
                            "that said, many readers still cherish tactile paper pages.",
                            "Looking ahead, digital screens will definitely put all local bookshops out of business,",
                            "especially those hosting weekend author talks and coffee corners.",
                        ],
                        2,
                        "Looking ahead, in all likelihood, independent bookshops will evolve into cultural hubs,",
                        [
                            (
                                "Looking ahead, independent bookshops used to host community readings twenty years ago,",
                                "句首 Looking ahead 明确展望未来，后半句却倒退回 used to ... twenty years ago 的过去常态，时间轴前后冲撞。",
                                "core:tense_boundary",
                            ),
                            (
                                "Looking ahead, I personally enjoy buying paperback novels at airport bookshops,",
                                "在展望行业未来趋势的推进句中突然跳回个人逛机场书店的日常喜好，脱离了未来预测与社会群体语域。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Looking ahead, in accordance with retail publishing reports, printed paper faces decline,",
                                "生搬硬套书面行业报告公文腔，且与后半句 especially those hosting weekend author talks 的书店正面修饰无法衔接。",
                                "ielts:speaking_register",
                            ),
                        ],
                        "At first glance, e-readers are lighter for commuters; that said, many readers still cherish tactile paper pages. Looking ahead, in all likelihood, independent bookshops will evolve into cultural hubs, especially those hosting weekend author talks and coffee corners.",
                        "后半句既然补充了举办周末作者分享会与咖啡角的优势，主句正该用 in all likelihood... will evolve into cultural hubs 顺理成章承接！",
                        grammar_hint="观察后半句周末作者沙龙与咖啡角的正面转型方向，将武断的全面消亡断言替换为谨慎渐进的未来演进预测。",
                        error_tag="ielts:speaking_intonation",
                        slot_index=2,
                    ),
                    "speakText": "At first glance, e-readers are lighter for commuters; that said, many readers still cherish tactile paper pages. Looking ahead, in all likelihood, independent bookshops will evolve into cultural hubs.",
                },
            },
            {
                "drillId": "is08_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "generational_past_present",
                "errorTags": ["core:tense_boundary", "ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_short_shadow",
                    "zhIdea": "跟读“二十年今昔对比 + 渐进未来预测”组合句，突出 used to 与 nowadays 的时态对比重音（静音环境可跳过）",
                    "speakText": "Compared with twenty years ago, employees used to treat nine-to-five commuting as unavoidable, whereas people nowadays expect hybrid flexibility. Looking ahead, we're bound to see smaller neighbourhood collaboration hubs.",
                    "shortSentences": [
                        {
                            "en": "Compared with twenty years ago, employees used to treat nine-to-five commuting as unavoidable, whereas people nowadays expect hybrid flexibility.",
                            "zh": "与二十年前相比，员工过去常把朝九晚五通勤视为理所当然，而如今人们期待混合办公弹性。",
                        },
                        {
                            "en": "Looking ahead, we're bound to see smaller neighbourhood collaboration hubs.",
                            "zh": "展望未来，我们势必会看到更小巧的社区协作办公中心。",
                        },
                    ],
                },
            },
            {
                "drillId": "is08_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "spoken_concession_tradeoff",
                "errorTags": ["core:tense_boundary", "ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_cue_response",
                    "title": "Part 3 思辨三连击实战：线上学习今昔对比、利弊权衡与未来走势",
                    "partLabel": "Part 3",
                    "promptEn": "How has the way adults learn new skills changed compared with twenty years ago, and do you think online courses will completely replace face-to-face classrooms in the future?",
                    "promptZh": "与二十年前相比，成年人学习新技能的方式发生了怎样的变化？你认为未来线上课程会完全取代线下面对面课堂吗？",
                    "cueKeywords": [
                        "Compared with twenty years ago, ... used to...",
                        "At first glance...; that said, the downside is...",
                        "In all likelihood, we're bound to see...",
                        "rather than vanish / replace altogether",
                    ],
                    "targetSeconds": 35,
                    "minVoicedRatio": 0.35,
                    "modelResponseEn": "Compared with twenty years ago, working adults used to enrol in fixed evening classes at local colleges, whereas learners nowadays tend to pick up new skills through flexible on-demand video modules. At first glance, online courses save a huge amount of travel time; that said, the downside is that completion rates drop without peer accountability. Looking ahead, in all likelihood, we're bound to see a gradual shift towards blended learning rather than face-to-face workshops disappearing altogether.",
                    "modelResponseZh": "与二十年前相比，职场成年人过去常报名当地学院固定时间的夜校班，而如今学习者往往通过灵活的点播视频模块掌握新技能。乍看之下，线上课省下了大量奔波时间；话虽如此，弊端是缺乏同伴监督导致完课率偏低。展望未来，十有八九我们势必会看到向混合式学习的渐进转变，而非线下面授工坊彻底消失。",
                    "upgradedChunks": [
                        {"phrase": "Compared with twenty years ago", "zh": "与二十年前相比"},
                        {"phrase": "that said, the downside is that", "zh": "话虽如此，弊端在于……"},
                        {"phrase": "we're bound to see a gradual shift towards", "zh": "我们势必会看到向……的渐进转变"},
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is08_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 口语化利弊让步与代际今昔对称时态铁律",
                "coreFormula": "利弊：At first glance, [红利]; that said, the downside is [代价] | 今昔：Compared with twenty years ago, ... used to..., whereas nowadays ... tend to...",
                "pitfallSummaryZh": "彻底禁用 Every coin has two sides / merits outweigh demerits 等书面烂套话；讲今昔对比严禁漏写过去习惯标记 used to！",
                "remediationRoute": {
                    "unitId": "IS08",
                    "atomId": "atom:ielts:speaking_is08",
                    "stageIndex": 2,
                    "sliceId": "is08_sl1_spoken_concession",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS08&stage=2",
                    "labelZh": "回看 IS08 口语让步与今昔对比解剖卡",
                },
                "variants": [
                    make_variant(
                        "is08_v_1",
                        "想在 Part 3 口语中替代陈旧书面套话 'Every coin has two sides. Although X is fast, it is expensive'，哪句最地道？",
                        "At first glance, high-speed rail saves hours on intercity trips; that said, the downside is pricey last-minute fares.",
                        [
                            (
                                "In accordance with transport economics, high-speed rail exhibits conspicuous merits, notwithstanding demerits exist in ticket fares.",
                                "照搬生硬书面论文公文词 In accordance with / notwithstanding / merits and demerits，背书味浓重。",
                                "ielts:speaking_register",
                            ),
                            (
                                "High-speed rail is very good and very bad mainly because train tickets are fast and train tickets are expensive too.",
                                "幼态形容词 good / bad 原地重复，且 train tickets are fast（车票跑得快）主谓语义搭配不当。",
                                "core:verb_valency",
                            ),
                            (
                                "Last month I took a morning train to Birmingham and bought a cheese sandwich in coach four for five pounds.",
                                "完全跑题退回讲述上个月坐火车买三明治的个人小事，丢失了高铁利弊权衡的核心任务。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "At first glance 先亮省时优势，分号后用口语高频枢轴 that said, the downside is... 引出临期票价偏高，松弛地道。",
                        speak_text="At first glance, high-speed rail saves hours on intercity trips; that said, the downside is pricey last-minute fares.",
                    ),
                    make_variant(
                        "is08_v_2",
                        "回答 'How have family gatherings changed compared with twenty years ago?' 时，哪句时态对称最精准？",
                        "Compared with twenty years ago, families used to cook huge banquets at home, whereas people nowadays often book restaurant rooms.",
                        [
                            (
                                "Compared with twenty years ago, extended families usually cook huge banquets at home, whereas people nowadays booked restaurants.",
                                "把二十年前的旧常态错用一般现在时 usually cook，却把如今的新趋势错用过去式 booked，时态完全颠倒。",
                                "core:tense_boundary",
                            ),
                            (
                                "Twenty years ago my dear grandmother cooked pork dumplings for me, and yesterday evening my mother also cooked dumplings at home.",
                                "退回家庭吃饺子流水账，且讲述两代人都包饺子反而没答出题目问的“发生了什么变化（How have... changed）”。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Family gatherings twenty years ago took place in the past, whereas family gatherings nowadays always happen in the present.",
                                "零信息量的时间名词同义反复，完全没有提供居家做饭与餐厅预订等具体聚会方式演变。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "used to cook（昔日居家大餐旧习）对仗 whereas... nowadays often book（如今订包间省心新常态），时态与内容双满分。",
                        speak_text="Compared with twenty years ago, families used to cook huge banquets at home, whereas people nowadays often book restaurant rooms.",
                    ),
                    make_variant(
                        "is08_v_3",
                        "在口语中除了 'that said'，下列哪个短语同样是母语者极自然的高频让步转折枢轴？",
                        "having said that, / mind you, there is a catch —",
                        [
                            (
                                "pursuant to subsection B of the aforementioned clause,",
                                "纯粹的商业合同与法规条文措辞，在口语对话中既不表转折又极度违和。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "in conclusion to summarise the above chart,",
                                "把 Task 1 图表作文结尾套话背进了口语考场，当场暴露跨科机械串模板。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "because therefore as a direct consequence,",
                                "三个因果顺承词机械叠罗汉，不仅语法冗余错误，语义也是顺承而非让步转折。",
                                "core:verb_valency",
                            ),
                        ],
                        "having said that 与 that said 都是 Band 7.5+ 口语中最地道、毫不做作的转折过渡词块。",
                        speak_text="Admittedly, budget tablets are affordable; having said that, their batteries tend to age faster.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is08_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 未来预测“谨慎情态降调 + 渐进细分演化”铁律",
                "coreFormula": "Looking ahead, in all likelihood, we're bound to see a gradual shift towards [主流方向], rather than [旧事物] vanishing overnight.",
                "pitfallSummaryZh": "严禁用 100% will completely destroy / vanish forever 等武断算命式断言；旧事物往往退居高体验细分场景（become a niche choice）而非一夜灭绝。",
                "remediationRoute": {
                    "unitId": "IS08",
                    "atomId": "atom:ielts:speaking_is08",
                    "stageIndex": 2,
                    "sliceId": "is08_sl3_hedged_speculation",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS08&stage=2",
                    "labelZh": "回看 IS08 未来谨慎预测解剖卡",
                },
                "variants": [
                    make_variant(
                        "is08_v_4",
                        "考官问 'Will printed newspapers completely disappear in the next twenty years?'，哪句预测最显 Band 7.5 思辨成熟度？",
                        "In all likelihood, print circulation will shrink further, though weekend broadsheets will probably survive rather than vanish.",
                        [
                            (
                                "Yes, printed newspapers will definitely close down across every age group within a couple of years, leaving zero print readers anywhere.",
                                "缺乏任何情态缓冲的绝对化消亡预言，忽视了深度周末读物的细分受众，也丧失了对比从句展开机会。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "No, nothing at all will change over the next twenty years and daily newspapers will stay completely identical to nineteen ninety.",
                                "无视数字媒体冲击的僵化绝对否定，同样落入非黑即白的二元武断陷阱。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "When I was ten years old, I sold bundles of old newspapers to buy a vanilla ice cream near my primary school front gate.",
                                "考官用 Will 问未来二十年行业走向，回答却跑偏成十岁卖旧报纸买冰淇淋的童年琐事。",
                                "core:tense_boundary",
                            ),
                        ],
                        "主流发行量继续萎缩（bound to see... shrink further）+ 周末深度大报留存细分市场（survive as a niche read），严谨地道。",
                        speak_text="In all likelihood, we're bound to see print circulation shrink further, though weekend broadsheets will probably survive as a niche read rather than vanish overnight.",
                    ),
                    make_variant(
                        "is08_v_5",
                        "为什么口语预测未来趋势时，考官格外欣赏 'in all likelihood / will probably / might shift towards' 这类谨慎限定表达？",
                        "准确运用概率副词与情态结构正是英文表达不确定推理的核心语法能力，同时使观点严密耐追问",
                        [
                            (
                                "因为考官讨厌有任何立场的考生，只要把每句话都说成我不知道就能自动获得流利度满分",
                                "谨慎限定（hedging）是有理有据地给出高概率趋势方向，绝非一问三不知地逃避立场。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为这些短语音节比较长，只要慢速把四个单词拖长念二十秒就能不讲干货凑满考试时间",
                                "故意拖音凑时长会被判定为语速异常迟缓（slow speech rate / hesitation），直接拉低 FC 与 P 项。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为雅思规定谈论未来绝对禁止出现助动词 will，只要说出一个 will 就会被扣掉整整一分语法分",
                                "will probably / will likely 完全合法且高频，扣分的是毫无分寸的极端化武断断言而非 will 本身。",
                                "core:tense_boundary",
                            ),
                        ],
                        "Epistemic modality（认识情态缓冲）是区分 Band 6 直白独断与 Band 7.5+ 母语级思辨口语的标志性分水岭。",
                        speak_text="Looking ahead, in all likelihood, autonomous buses will be trialled on fixed airport routes first.",
                    ),
                    make_variant(
                        "is08_v_6",
                        "想在口语中表达“传统手工艺不太可能一夜消失，更可能成为高附加值文化体验”，哪句最自然？",
                        "Traditional crafts are unlikely to vanish overnight; instead, they're bound to thrive as hands-on cultural workshops.",
                        [
                            (
                                "Traditional handmade crafts will definitely replace automated factory production across major consumer industries in the near future.",
                                "不切实际的绝对化断言，既缺乏情态降调分寸，也与手工艺走向精品文化体验的现实定位相悖。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Traditional handmade crafts was unlikely vanish yesterday afternoon; instead, they thrived tomorrow morning as workshops.",
                                "复数主语 crafts 误配单数过去式 was，漏不定式符号 to，且 yesterday / tomorrow 时态彻底错乱。",
                                "core:tense_boundary",
                            ),
                            (
                                "Pursuant to municipal artisan statutes, traditional handmade commodities exhibit permanent non-extinction probabilities.",
                                "生造机器翻译公文怪词 non-extinction probabilities，毫无真实英语母语者的口语自然感。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "unlikely to vanish overnight 与 bound to thrive as hands-on cultural workshops 搭配得当、地道流畅。",
                        speak_text="Traditional crafts are unlikely to vanish overnight; instead, they're bound to thrive as hands-on cultural workshops.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Speaking Mastery (IS08)"),
}


# =============================================================================
# Unit IS09 — Exam Rescue (Buying Time, Self-Repair & 14-Min Pacing Flywheel)
# =============================================================================

_IS09_DRAFT_BEFORE = (
    "Do I think city governments spend too much money saving old industrial buildings? Umm, I "
    "have not thought about this before, but I think fixing them is worth it. Repairing empty "
    "warehouses costs lots of money at first — sorry, wrong words, let me start again — it needs "
    "big public money, but turning them into cultural spaces helps local small businesses later."
)

_IS09_DRAFT_AFTER = (
    "That's quite a tough question — I haven't really thought about it from that angle before, "
    "though off the top of my head, I'd say renovating them often pays off. Turning empty "
    "warehouses around costs a fortune upfront — or rather, to put it more precisely, takes heavy "
    "initial public funding — yet adapting them into cultural spaces boosts local small "
    "businesses in the long run."
)

IS09: Dict[str, Any] = {
    "unitId": "IS09",
    "atomId": "atom:ielts:speaking_is09",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 9,
    "code": "IS09",
    "titleZh": "考场实战救场缓冲（Buying Time）、地道自我纠错（Self-Repair）与 14 分钟全真模考飞轮",
    "subtitleZh": "被冷门难题突袭不死寂、听遇生词不瞎猜、嘴瓢说错不推倒重背：掌握母语级 3 秒缓冲自纠话术与三部分体能配速飞轮",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.8"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么真考被 Part 3 冷门题突袭时，“瞪眼沉默 4 秒”或“把考官原题一字不差复读一遍”会瞬间砸穿流利度（FC）？",
        "scenarioContextZh": "Part 3 考官本来就会故意往深水区追问（如工业遗产保护、太空探索预算），直到试探出你的语言上限！遇到没想过的话题完全正常——母语者也会边想边接话；真正扣分的是**死寂卡壳（dead silence）、机械复读原问句（verbatim echoing）和嘴瓢后要求重头再背一遍**！",
        "contrastivePair": {
            "wrongSentence": "Q: Should governments fund deep-sea exploration? -> A: Should governments fund deep-sea exploration? Umm... err... wait, let me start again.",
            "wrongNoteZh": "机械复读考官原句 + 连续无意义嗯啊卡顿 + 要求推倒重背，直接触发 FC 项“长停顿与重复”5.0~5.5 判罚！",
            "rightSentence": "That's quite a tough question — I haven't really thought about it from that angle before, though off the top of my head, I'd say marine research brings vital climate insights.",
            "rightNoteZh": "用真诚自然的元话语缓冲赢得黄金 3 秒构思期，紧接 off the top of my head 切出第一直觉观点，流利度反升不降！",
            "speakRightText": "That's quite a tough question. I haven't really thought about it from that angle before, though off the top of my head, I'd say marine research brings vital climate insights.",
        },
        "cognitiveInsightZh": "考场 14 分钟稳拿 7+ 的四大安全气囊：① 冷门难题用 3 秒自然缓冲话术抢构思时间，绝不死寂或复读题干；② 听遇关键生词礼貌澄清（Sorry, by X do you mean...?），绝不瞎猜跑题；③ 半句嘴瓢用 or rather, to put it more precisely... 顺势自纠；④ Part 1 短快、Part 2 记动词满两分钟、Part 3 视考官打断为正常控时信号！",
        "entryQuickCheck": make_quick_check(
            "is09_s1_qc1",
            "在 Part 3 突然被问到一道从未准备过的冷门题 'How might urban architecture affect community mental health?'，大脑一片空白时前 3 秒最佳开口方式是？",
            "That's quite a tough question — I haven't thought about it from that angle before, though off the top of my head, green courtyards cut stress.",
            [
                (
                    "How might urban architecture affect community mental health? Umm... architecture... mental health... please give me ten seconds to think silently.",
                    "一字不差复读考官问句并主动请求沉默十秒，在官方评分中属于典型的 language-related hesitation，严重拉低 FC。",
                    "ielts:speaking_intonation",
                ),
                (
                    "I did not recite this architectural topic before the examination today, could you please ask me an easier question about my favourite sport?",
                    "承认背题并要求考官换简单题违反考场规则；考官无权随意改换题库话题方向。",
                    "ielts:speaking_intonation",
                ),
                (
                    "Firstly tall buildings have concrete walls and roofs, secondly mental health stays in our brains, in conclusion citizens enjoy sunny weather.",
                    "慌乱中拼凑毫无因果联系的低幼常识碎句加书面套词 in conclusion，逻辑连贯度彻底散架。",
                    "ielts:speaking_intonation",
                ),
            ],
            "官方 Fluency 7+ 明确认可自然的内容构思缓冲（content-related hesitation handled with natural fillers），边接话边激活“绿地庭院减压”切口。",
            speak_text="That's quite a tough question. I haven't really thought about it from that angle before, though off the top of my head, greener courtyards probably reduce daily stress.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "is09_sl1_buying_time",
                "branchTag": "buying_time_buffer",
                "badge": "救场机制 1",
                "headlineZh": "冷门难题 3 秒缓冲气囊（Buying Time Naturally）：拒绝死寂与原句复读",
                "explanationZh": "注意！只有遇到真正冷门的 Part 3 抽象题时才用长缓冲句（绝不要在 Part 1 考官问 Do you work or study? 时说“这题好难我从没想过”，那会暴露死记模板！）。在 Part 3 深水区，真诚评价题目角度新颖 + off the top of my head（凭第一直觉想），能自然争取 3~4 秒大脑检索期。",
                "formulaText": "仅限 Part 3 冷门难题：That's quite a tough question — I haven't really thought about it from that angle before, though off the top of my head, I'd say...",
                "contrastivePair": {
                    "wrongSentence": "Q: What is your major? -> A: That's a deeply philosophical question I have never pondered before in my life.",
                    "wrongNoteZh": "在 Part 1 基础个人信息题乱套难题缓冲句，显得滑稽虚假，考官当场识破你在机械背诵救场金句！",
                    "rightSentence": "Q (Part 3): Should street art require city permits? -> A: That's quite a tricky one — I haven't really looked at it from a legal angle before, though off the top of my head, designated mural walls seem a fair compromise.",
                    "rightNoteZh": "紧扣题干的法规视角微调缓冲句（looked at it from a legal angle），3 秒后顺势给出“指定涂鸦墙”折中方案，浑然天成！",
                    "speakRightText": "That's quite a tricky one. I haven't really looked at it from a legal angle before, though off the top of my head, designated mural walls seem a fair compromise.",
                },
                "microCheck": make_quick_check(
                    "is09_s2_qc1",
                    "关于考场“买时间缓冲话术（Buying Time）”的使用边界，下列哪项策略 100% 符合雅思考官真实评判逻辑？",
                    "只在第三部分遭遇陌生抽象难题时自然调用一两次，且缓冲词贴合题干切角，绝不在第一部分简单题滥用",
                    [
                        (
                            "从 Part 1 第一题问家乡开始，每一道题开头都固定背诵一遍长达十五秒的“这真是个我从未思考过的深奥难题”",
                            "每题必背同一段缓冲套话且无视题目难易度，属于最容易被考官扣分的机械模板（overused memorised filler）。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "只要遇到冷门题就把考官的英文原句慢速重复朗读两遍，因为复读原句既准确又不用自己动脑造新句子",
                            "机械复读题干（repeating examiner's words verbatim）在雅思流利度评分细则中被明确列为低分拖延特征。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "遇到冷门题先闭口紧盯桌面沉默思考整整八秒钟，等在脑海里把整段中文翻译成英文背熟后再开口",
                            "超过两三秒的死寂停顿（silent pause）会直接切断交际话轮，导致 FC 分数大幅滑坡。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "好钢用在刀刃上：全场 Part 3 用 1~2 次自然贴题的缓冲句是母语级高光，题题滥用则沦为模板灾难。",
                    speak_text="That's quite a tricky one, though off the top of my head, designated mural walls seem a fair compromise.",
                ),
            },
            {
                "sliceId": "is09_sl2_clarify_self_repair",
                "branchTag": "clarify_and_self_repair",
                "badge": "自纠机制 2",
                "headlineZh": "礼貌澄清追问（Clarification）与句中顺势自我纠错（Mid-Sentence Self-Repair）",
                "explanationZh": "考场两大免扣分保命权：① Part 3 若听见一个核心生词拿不准，官方明确允许礼貌请考官解释或换词（Sorry, by [生词] do you mean...? / Could you rephrase that slightly?），不扣分且远胜瞎猜跑题！② 说一半发现用词太糙或语法嘴瓢，严禁停下来懊恼喊 Let me restart，直接用 or rather, to put it more precisely... 顺势升级改口！",
                "formulaText": "词义确认：Sorry, by [关键词] do you mean...? | 句中自纠升级：... — or rather, to put it more precisely, [更精准表达] — ...",
                "contrastivePair": {
                    "wrongSentence": "Old buildings cost too much money — oh no, wrong grammar, sorry examiner, please let me start my whole answer again!",
                    "wrongNoteZh": "为一处小用词惊慌中断整个话轮并向考官讨饶重背，把原本不伤大雅的微瑕放大成了严重的流利度崩盘。",
                    "rightSentence": "Restoring historic districts costs a lot of money upfront — or rather, to put it more precisely, demands heavy initial public funding — yet it revitalises local tourism.",
                    "rightNoteZh": "把口语大白话 costs a lot of money 顺势用 or rather, to put it more precisely 升级为 demands heavy initial public funding，反而秀出 LR 7.5 实力！",
                    "speakRightText": "Restoring historic districts costs a lot of money upfront, or rather, to put it more precisely, demands heavy initial public funding, yet it revitalises local tourism.",
                },
                "microCheck": make_quick_check(
                    "is09_s2_qc2",
                    "在 Part 3 考官问 'Does urban gentrification benefit local shopkeepers?' 时，如果你拿不准 gentrification 的确切含义，最佳应对是？",
                    "微笑向考官礼貌请求确认该术语在当前城市语境下的确切含义，或请考官稍微换一种浅白说法重新表述问题",
                    [
                        (
                            "把 gentrification 瞎猜成“绅士礼貌行为”，滔滔不绝讲四十秒店员向顾客微笑鞠躬能提升服装销量",
                            "抓错核心词硬答会导致整段回答彻底文不对题，连累后续追问节奏与词汇准确度判评。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "低头盯着考场地板一言不发，消极等待考官自己猜出你没听懂并主动跳到下一道完全不同的新题目",
                            "消极沉默不沟通既损失流利度，也放弃了雅思 Part 3 官方允许的正常交际澄清权利。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "打断考官并严厉抱怨这个生僻单词超出了基础词汇表范围，要求考官立刻删除这道题当场重新抽签",
                            "生硬对抗破坏考场自然对话礼仪；Part 3 本就允许考官自由改写解释问题（rephrase in Part 3）。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "在 Part 3 礼貌请求考官解释某个陌生术语是完全合法的真实交际策略，听懂后再精准切分作答稳保高分！",
                    speak_text="Sorry, could you briefly explain what you mean by gentrification, or rephrase the question slightly?",
                ),
            },
            {
                "sliceId": "is09_sl3_exam_flywheel",
                "branchTag": "full_exam_pacing_flywheel",
                "badge": "模考飞轮 3",
                "headlineZh": "14 分钟全真模考配速与能量飞轮（Part 1→2→3 Stamina & Cut-Off Mindset）",
                "explanationZh": "全真 11~14 分钟是一场有节奏的配速赛：① Part 1（4~5分钟）每题 2~3 句轻快直答（15~20秒），别长篇大论把精力耗光；② Part 2（1分钟准备只写**动词过去式与感官关键词**，绝不写完整长句低头照念！说满 2 分钟被考官说 Thank you 叫停是满分常态，绝非扣分！）；③ Part 3（4~5分钟）每题 4~5 句分层思辨，考官中途礼貌接话打断代表你已给足评分样本、正带你进下一层追问！",
                "formulaText": "Part 1 (2~3句轻快热身) → Part 2 (笔记只写动词+时态词；满2分钟被叫停=正常达标) → Part 3 (4~5句分层思辨；被考官接话打断=样本充足无需慌)",
                "contrastivePair": {
                    "wrongSentence": "Part 2 prep: writes three full sentences on paper, reads them aloud for twenty seconds, then runs out of notes and stares at the table in panic.",
                    "wrongNoteZh": "1 分钟准备期狂写完整句子，20 秒念完立刻断粮停摆 40 秒，是 Part 2 考场最惨烈的配速事故！",
                    "rightSentence": "Part 2 prep: jots down six tense-marked verbs and sensory cues (was heading / halted / had overlooked / tough call / station café / offline backup), speaking smoothly until the two-minute prompt.",
                    "rightNoteZh": "只记带时态标记的动词锚点与场景词，抬头看着考官自然展开满 2 分钟，从容接住 Thank you 转入 Part 3！",
                    "speakRightText": "Jotting down six tense-marked verbs and sensory cues keeps your eyes up and your story flowing right up to the two-minute mark.",
                },
                "microCheck": make_quick_check(
                    "is09_s2_qc3",
                    "在 Part 2 讲到正起劲或 Part 3 刚讲完第四句时，考官微笑着抬手说 'Thank you — and moving on, do you think...?'，这代表什么？",
                    "考官严格执行官方时间节点控制且已采集到充足的高质量语言样本，只需微笑点头顺势接住下一题即可",
                    [
                        (
                            "代表你刚才说错了致命语法错误导致本题已经被判不及格，必须在下一题开头先花十秒钟为刚才被打断道歉",
                            "考官按秒表控时打断与扣分毫无关系；为被打断而惊慌道歉反而会无端破坏下一题的开场流利度。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "代表考官嫌你讲得太短，你应该无视考官的新问题，强行提高音量把自己没背完的最后两段模板背完",
                            "无视考官转场指令强行抢话背完旧题，会暴露机械背诵痕迹并导致新问题答非所问。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "代表整场口语考试已经提前失败结束，接下来几分钟考官只是走过场不再记录任何词汇或发音表现",
                            "Part 3 恰恰是决定 6.5 与 7.5 分水岭的核心赛段，越往后越要保持昂扬清晰的意群节奏。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "雅思考官受极其严格的分段时间上限约束，礼貌控时打断是考场最正常的节奏信号，稳住心态接下一棒就是胜利！",
                    speak_text="Being politely stopped at the two-minute mark simply means you spoke fully and kept strong momentum.",
                ),
            },
        ],
        "beforeAfterCritique": {
            "critiqueId": "is09_bac_heritage_rescue",
            "title": "Part 3 冷门难题实战救场：从“复读题干+惊慌重来”到“3秒自然缓冲+句中精准自纠”",
            "promptContextZh": "考官追问（Part 3 冷门城市规划题）：Do you think municipal authorities spend too much money preserving old industrial buildings?",
            "beforeLabel": "Band 5.5 复读题干/惊慌重来原答",
            "draftBefore": _IS09_DRAFT_BEFORE,
            "afterLabel": "Band 7.0+ 自然分层高分口语答法",
            "draftAfter": _IS09_DRAFT_AFTER,
            "speakTextAfter": (
                "That's quite a tough question. I haven't really thought about it from that angle before, "
                "though off the top of my head, I'd say renovating them often pays off. Turning empty "
                "warehouses around costs a fortune upfront, or rather, to put it more precisely, takes heavy "
                "initial public funding, yet adapting them into cultural spaces boosts local small "
                "businesses in the long run."
            ),
            "surgeryPoints": [
                make_surgery_point(
                    "is09_sp1",
                    _IS09_DRAFT_BEFORE,
                    _IS09_DRAFT_AFTER,
                    "Do I think city governments spend too much money saving old industrial buildings? Umm, I have not thought about this before, but I think fixing them is worth it.",
                    "That's quite a tough question — I haven't really thought about it from that angle before, though off the top of my head, I'd say renovating them often pays off.",
                    "FC 自然缓冲救场",
                    "把考官长问句机械复读一遍加嗯啊卡顿拖时间，随后连用两个平淡的 I think，缓冲与立场切入略显生涩。",
                    "换用真诚自然的 3 秒缓冲评价 + off the top of my head 第一直觉切入“翻新往往划算（renovating them often pays off）”。",
                ),
                make_surgery_point(
                    "is09_sp2",
                    _IS09_DRAFT_BEFORE,
                    _IS09_DRAFT_AFTER,
                    "Repairing empty warehouses costs lots of money at first — sorry, wrong words, let me start again — it needs big public money,",
                    "Turning empty warehouses around costs a fortune upfront — or rather, to put it more precisely, takes heavy initial public funding —",
                    "LR 句中顺势自纠升级",
                    "嫌前面用词直白就惊慌道歉喊 sorry, wrong words, let me start again 推倒重来，打断了话轮连贯性。",
                    "先说出地道口语词 costs a fortune upfront 无妨，直接用 or rather, to put it more precisely 顺势精炼为 takes heavy initial public funding！",
                ),
                make_surgery_point(
                    "is09_sp3",
                    _IS09_DRAFT_BEFORE,
                    _IS09_DRAFT_AFTER,
                    "but turning them into cultural spaces helps local small businesses later.",
                    "yet adapting them into cultural spaces boosts local small businesses in the long run.",
                    "TR 长远经济回报闭环",
                    "连词 but 与动词 helps / 副词 later 表意偏平淡，未能充分凸显前期公共投入与长期商业活力的权衡。",
                    "用 yet 转折配 adapting... boosts local small businesses in the long run，自然扣紧长期带动效应。",
                ),
            ],
            "reusableChunks": [
                {
                    "phrase": "off the top of my head",
                    "zh": "凭我第一直觉想；脱口想到的（地道缓冲切入词块）",
                    "exampleEn": "Off the top of my head, I'd say stricter noise limits near hospitals would help residents immediately.",
                    "exampleZh": "凭我第一直觉想，我认为医院周边更严格的噪音限制能立刻帮到居民。",
                },
                {
                    "phrase": "or rather, to put it more precisely",
                    "zh": "或者更确切地说（母语级句中自我修正与词汇升级）",
                    "exampleEn": "City cycling is cheap — or rather, to put it more precisely, saves commuters hundreds of pounds annually.",
                    "exampleZh": "城市骑行很便宜——或者更确切地说，每年能帮通勤族省下好几百英镑。",
                },
                {
                    "phrase": "in the long run",
                    "zh": "从长远来看（权衡前期投入与长期回报高频词块）",
                    "exampleEn": "Planting native street trees costs council money upfront, yet it cools neighbourhoods noticeably in the long run.",
                    "exampleZh": "种植本土行道树前期要花市政资金，但从长远来看能显著给街区降温。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills([
        {
            "drillId": "is09_s3_d1",
            "tierLabel": "locate",
            "branchTag": "buying_time_buffer",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is09_saf_1",
                    "把被 Part 3 冷门科技伦理题问懵时的“原句复读 + 嗯啊请求暂停”替换成母语级 3 秒自然缓冲切入。",
                    [
                        "Should driverless cars prioritise passengers or pedestrians? Umm, please wait five seconds.",
                        "Off the top of my head,",
                        "strict speed caps in residential zones",
                        "would prevent most collisions before any moral dilemma arises.",
                    ],
                    0,
                    "That's quite a tough question — I haven't really thought about it from that angle before.",
                    [
                        (
                            "Should driverless cars prioritise passengers? Sorry examiner, please let me restart twice.",
                            "依然保留了原句复读与惊慌讨饶重背两大流利度扣分雷区。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "Pursuant to autonomous vehicular statutes, hitherto citizens pause silently in courtrooms.",
                            "生拼不通顺的公文怪词且完全偏离自动驾驶限速预防的交际语境。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "My younger cousin bought a second-hand mountain bicycle near his college dormitory yesterday.",
                            "完全偏离自动驾驶伦理提问，强塞“表弟昨天买二手自行车”的无关私人往事。",
                            "core:tense_boundary",
                        ),
                    ],
                    "That's quite a tough question — I haven't really thought about it from that angle before. Off the top of my head, strict speed caps in residential zones would prevent most collisions before any moral dilemma arises.",
                    "自然承认角度棘手（That's quite a tough question...）赢得黄金三秒，再以 Off the top of my head 顺畅导入限速预防方案！",
                    grammar_hint="删除原句复读与请求停顿五秒的生硬话术，换用自然元话语缓冲。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "That's quite a tough question. I haven't really thought about it from that angle before. Off the top of my head, strict speed caps in residential zones would prevent most collisions.",
            },
        },
        {
            "drillId": "is09_s3_d2",
            "tierLabel": "discriminate",
            "branchTag": "clarify_and_self_repair",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                **make_spot_and_fix_choice(
                    "is09_saf_2",
                    "当口语说出一半觉得 'bad for small shops' 用词太单薄时，不要停下来道歉重背，改用句中自纠枢轴顺势升级词汇。",
                    [
                        "Opening mega-malls on the outskirts can be bad for small shops —",
                        "oh sorry, my English word is too poor, let me start from word one —",
                        "it diverts weekend footfall away from independent family-run high-street stores",
                        "unless town centres offer distinctive cultural events.",
                    ],
                    1,
                    "or rather, to put it more precisely,",
                    [
                        (
                            "wait a minute, please erase my bad sentence from the tape,",
                            "请求考官抹掉录音既不现实，又会严重打断原本流畅推进的句子结构。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "in conclusion to sum up the aforementioned essay,",
                            "错把大作文结尾套话塞进句子中间，既不能做精确改写又彻底破坏句法连贯。",
                            "ielts:speaking_intonation",
                        ),
                        (
                            "which is why I personally prefer shopping online at weekends,",
                            "中途突然岔开去聊“我自己周末更喜欢网购”的个人习惯，未能重述升级前句 bad for small shops，且导致后半句语法断裂。",
                            "ielts:speaking_intonation",
                        ),
                    ],
                    "Opening mega-malls on the outskirts can be bad for small shops — or rather, to put it more precisely, it diverts weekend footfall away from independent family-run high-street stores unless town centres offer distinctive cultural events.",
                    "先说出直白词 bad for small shops 完全没关系，紧接 or rather, to put it more precisely, it diverts weekend footfall... 反而展现精准改写功力！",
                    grammar_hint="用母语者句中自我修辞升级短语替换自贬讨饶重背的断句。",
                    error_tag="ielts:speaking_intonation",
                ),
                "speakText": "Opening mega-malls on the outskirts can be bad for small shops, or rather, to put it more precisely, it diverts weekend footfall away from independent high-street stores.",
            },
        },
        {
            "drillId": "is09_s3_d3",
            "tierLabel": "discriminate",
            "branchTag": "full_exam_pacing_flywheel",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "14 分钟全真模考三段配速诊断（Part 1 忌过度透支 vs Part 2 1分钟笔记法）",
                "audioScript": [
                    {
                        "speaker": "B",
                        "text": "Jotting down six tense-marked verbs on your prep pad keeps your eyes up and your story flowing for two full minutes.",
                        "accent": "en-GB",
                        "gender": "male",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is09_mcq_1",
                        "关于雅思口语 11~14 分钟全流程配速与 Part 2 一分钟准备纸的用法，哪项做法最专业高效？",
                        "Part 1 控制在两三句轻快直答；Part 2 准备纸只速记带过去时态标记的动词与感官关键词，抬头自然讲满两分钟",
                        [
                            (
                                "Part 1 每一题都背满整整九十秒宏大社会议论，逼得考官题题打断；Part 2 准备纸逐字默写三句完整长难句照纸低头念",
                                "Part 1 过度冗长透支精力且文体错位，Part 2 写完整句二十秒念完就会陷入无字可念的断崖卡壳。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Part 1 只用 Yes 或 No 单字冷淡作答保存体力；Part 2 讲够四十秒就主动停下对考官说我已经讲完没词了",
                                "Part 1 单字作答无法提供语法词汇样本，Part 2 不足一分钟提前停摆会触发流利度长度不足的硬伤降分。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Part 2 准备的一分钟里不列关键词也不核对题卡小问，不管抽到建筑还是事件都生搬昨晚背熟的固定人物稿",
                                "不看题卡强背异类素材会导致整整两分钟完全跑题，且机械背诵语调会被考官一眼识破严厉压分。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Part 1 轻快 2~3 句热身 + Part 2 动词关键词驱动抬头交流满 2 分钟 + Part 3 全力输出分层思辨，是最科学的体能飞轮。",
                    )
                ],
            },
        },
        {
            "drillId": "is09_s3_d4",
            "tierLabel": "discriminate",
            "branchTag": "clarify_and_self_repair",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "Part 1 vs Part 3 听不清/听遇生词的合规澄清边界",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Sorry, by civic engagement, do you mean local residents volunteering and taking part in neighbourhood decisions?",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is09_mcq_2",
                        "如果在考场上没听清或对某个词拿不准，Part 1 与 Part 3 的考官回应规则有什么关键区别，考生应如何得体提问？",
                        "第一部分考官只能原句重读题目，而第三部分考官获准用浅白英语解释陌生词义或换种说法改写问题",
                        [
                            (
                                "无论在哪一部分，只要向考官开口确认问题，每一次都会从口语总分里固定倒扣零点五分流利度分",
                                "自然的澄清确认是真实口语交际的一部分，偶尔合规确认绝不倒扣分，总比瞎猜跑题强得多。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "考生可以要求考官用中文把题目完整翻译一遍，并在草稿纸上写出三个高分英文论点供考生挑选朗读",
                                "雅思考场全程纯英文交互，考官严禁使用非英语翻译题目或向考生提供论点提示。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "只要听见不认识的单词就应该假装听懂了，然后直接切换话题去背诵自己最擅长的家乡美食段落",
                                "强行切题背诵无关美食段落会被判定为完全答非所问与预制背诵稿，导致多项评分滑坡。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "摸清官方考官手册规则：Part 1 听漏请考官重读一次；Part 3 遇抽象术语大胆用 Sorry, by X do you mean...? 确认边界！",
                    )
                ],
            },
        },
        {
            "drillId": "is09_s3_d5",
            "tierLabel": "transform",
            "branchTag": "buying_time_buffer",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "causal_chain_builder",
                "skillLabel": "口语展开逻辑链",
                "theme": "Part 3 冷门难题“3秒自然缓冲 → 第一直觉立场 → 句中精准自纠升级”实战链",
                "zhChain": [
                    "3秒缓冲：这题挺棘手的，我以前还真没从这个角度想过",
                    "直觉切入：不过凭第一直觉想，免费夜间公交能帮到晚班服务业员工",
                    "句中自纠升级：这要花市政不少钱——或者更确切地说，需要地方财政补贴，但长远看能激活夜间经济",
                ],
                "sentenceTemplate": "That's quite a tough question — I haven't really thought about it from that angle before, though ____, night buses help late-shift staff. Running them costs council money — ____, requires targeted municipal subsidies — yet it boosts the evening economy ____.",
                "wordBank": [
                    "or rather, to put it more precisely",
                    "off the top of my head",
                    "in the long run",
                    "let me restart from zero",
                    "in conclusion",
                ],
                "expectedSlots": [
                    "off the top of my head",
                    "or rather, to put it more precisely",
                    "in the long run",
                ],
                "fullModelSentence": "That's quite a tough question — I haven't really thought about it from that angle before, though off the top of my head, night buses help late-shift staff. Running them costs council money — or rather, to put it more precisely, requires targeted municipal subsidies — yet it boosts the evening economy in the long run.",
                "speakText": "That's quite a tough question, though off the top of my head, night buses help late-shift staff. Running them costs council money, or rather, to put it more precisely, requires targeted municipal subsidies in the long run.",
            },
        },
        {
            "drillId": "is09_s3_d6",
            "tierLabel": "transform",
            "branchTag": "clarify_and_self_repair",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "speaking_short_shadow",
                "zhIdea": "跟读“3秒救场缓冲 + 句中顺势自纠”黄金双句，语调保持松弛对话感而非急促背书平调",
                "speakText": "That's quite a tough question, though off the top of my head, I'd say refurbishment often pays off. It costs a fortune upfront, or rather, to put it more precisely, requires heavy initial public investment.",
                "shortSentences": [
                    {
                        "en": "That's quite a tough question, though off the top of my head, I'd say refurbishment often pays off.",
                        "zh": "这问题挺有难度的，不过凭第一直觉想，我认为翻新改造往往是划算的。",
                    },
                    {
                        "en": "It costs a fortune upfront, or rather, to put it more precisely, requires heavy initial public investment.",
                        "zh": "它前期要花一大笔钱——或者更确切地说，需要可观的初期公共投资。",
                    },
                ],
            },
        },
        {
            "drillId": "is09_s3_d7",
            "tierLabel": "transform",
            "branchTag": "full_exam_pacing_flywheel",
            "errorTags": ["ielts:speaking_intonation"],
            "drill": {
                "kind": "mcq_single",
                "title": "全真模考飞轮：Part 1→2→3 跨部分话题联动预判",
                "audioScript": [
                    {
                        "speaker": "A",
                        "text": "Thank you. Now, moving on from that building you visited, let's consider historic preservation more broadly in modern cities.",
                        "accent": "en-GB",
                        "gender": "female",
                    }
                ],
                "questions": [
                    make_mcq_question(
                        "is09_mcq_3",
                        "当你在 Part 2 抽到并讲完了 'Describe an old building you enjoyed visiting'，紧接着进入 Part 3 前的 3 秒转场间隙，最聪明的大脑预热动作是？",
                        "立刻把视角从“我参观过的那栋楼”切换到城市遗产保护成本、新旧建筑利弊权衡与未来街区改造趋势的群体抽象维度",
                        [
                            (
                                "继续沉浸在刚才那栋楼的窗户颜色细节里，准备在 Part 3 每一题都把刚才讲过的爷爷奶奶旅游故事再重复背三遍",
                                "Part 3 严禁停留在 Part 2 的个人具体故事里打转，考官必然会把同一母题拉升到公共政策与社会价值层面。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "纠结自己刚才在 Part 2 第一分钟有没有漏掉某个形容词，越想越懊悔以至于完全没听清考官问出的第一道 Part 3 问题",
                                "复盘已翻页的微瑕只会干扰当下注意力；口语评分看整场 14 分钟综合表现而非死抠单次口误。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "向考官打听自己刚才 Part 2 大概能拿几分，如果考官不透露分数就拒绝开始第三部分的抽象讨论",
                                "考官严禁在考场当场透露或评价分数，中途索要分数只会打乱考试流程与自身状态。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Part 3 话题永远与 Part 2 母题同源但维度跃升：借转场 3 秒激活 IS07 人群切分与 IS08 利弊/今昔/预测工具箱，全真飞轮无缝闭环！",
                    )
                ],
            },
        },
    ]),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "is09_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "clarify_and_self_repair",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "micro_sentence_compose",
                    "zhPrompt": "这题挺有难度的——不过凭我第一直觉想，绿色屋顶从长远来看能帮拥挤的城市降温。（请用 That's quite a tough question 与 off the top of my head 缓冲切入，并以 in the long run 收尾）",
                    "scene": "Part 3 陌生城市生态难题救场",
                    "keySkeleton": "That's quite a tough question — though off the top of my head, green roofs can help cool crowded cities in the long run.",
                    "hintKeywords": ["tough question", "off the top of my head", "green roofs", "in the long run"],
                    "requiredPatterns": ["off the top of my head", "in the long run"],
                    "acceptableAnswers": [
                        "That's quite a tough question — though off the top of my head, green roofs can help cool crowded cities in the long run.",
                        "That's quite a tough question, though off the top of my head, I'd say green roofs help cool crowded cities in the long run.",
                    ],
                    "naturalRef": "That's quite a tough question — though off the top of my head, green roofs can help cool crowded cities in the long run.",
                    "formalRef": "Although urban rooftop greening is complex, initial reflection suggests it mitigates metropolitan heat islands over the long term.",
                    "pitfallTip": "切勿复读考官问句或写 Umm please wait；用 That's quite a tough question — though off the top of my head... 自然衔接第一直觉观点。",
                    "errorTag": "ielts:speaking_intonation",
                    "speakText": "That's quite a tough question, though off the top of my head, green roofs can help cool crowded cities in the long run.",
                },
            },
            {
                "drillId": "is09_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "buying_time_buffer",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_short_shadow",
                    "zhIdea": "跟读考场“礼貌确认词义 + 顺势自纠升级”全真救场双句，注意升调礼貌确认与破折号自纠节奏（静音环境可跳过）",
                    "speakText": "Sorry, by urban heritage, do you mean historic public buildings as well as old neighbourhoods? Off the top of my head, preserving them costs plenty upfront, or rather, to put it more precisely, demands steady municipal funding.",
                    "shortSentences": [
                        {
                            "en": "Sorry, by urban heritage, do you mean historic public buildings as well as old neighbourhoods?",
                            "zh": "抱歉，您说的城市遗产，是指历史公共建筑以及老街区吗？",
                        },
                        {
                            "en": "Off the top of my head, preserving them costs plenty upfront, or rather, to put it more precisely, demands steady municipal funding.",
                            "zh": "凭第一直觉想，保护它们前期花销不小——或者更确切地说，需要稳定的市政资金投入。",
                        },
                    ],
                },
            },
            {
                "drillId": "is09_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "full_exam_pacing_flywheel",
                "errorTags": ["ielts:speaking_intonation"],
                "drill": {
                    "kind": "speaking_cue_response",
                    "title": "Part 3 冷门终极压测：3秒缓冲救场 + 群体分层 + 句中自纠闭环",
                    "partLabel": "Part 3",
                    "promptEn": "Should governments spend public taxes funding space exploration when there are still urgent problems on Earth?",
                    "promptZh": "在地球上仍有诸多紧迫问题亟待解决的当下，政府是否应当动用公共税收资助太空探索？",
                    "cueKeywords": [
                        "That's quite a tough question — ... off the top of my head",
                        "At first glance...; that said...",
                        "or rather, to put it more precisely...",
                        "in the long run (satellite weather / disaster warning)",
                    ],
                    "targetSeconds": 35,
                    "minVoicedRatio": 0.35,
                    "modelResponseEn": "That's quite a tough question — I haven't really thought about budget priorities from that angle before, though off the top of my head, it shouldn't be an either-or choice. At first glance, space programmes look wildly expensive — or rather, to put it more precisely, absorb billions in upfront public research grants. That said, new weather satellites help us track typhoons and monitor crops far better here at home, so steady, modest funding clearly pays off in the long run.",
                    "modelResponseZh": "这确实是个挺棘手的问题——我以前还真没从预算优先级的角度细想过，不过凭第一直觉想，这不该是非此即彼的选择。乍看之下，航天项目极其烧钱——或者更确切地说，前期会吸纳数十亿公共科研拨款；话虽如此，卫星技术突破能直接改善地球上的台风预警与农情监测，因此保持适度稳定的投入从长远来看显然是值得的。",
                    "upgradedChunks": [
                        {"phrase": "off the top of my head", "zh": "凭我第一直觉想"},
                        {"phrase": "an either-or choice", "zh": "非此即彼的二选一"},
                        {"phrase": "or rather, to put it more precisely", "zh": "或者更确切地说"},
                        {"phrase": "pays off in the long run", "zh": "从长远来看是有回报的"},
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:is09_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 冷门题 3 秒自然缓冲与礼貌词义澄清法则",
                "coreFormula": "冷门缓冲：That's quite a tough question — I haven't really thought about it from that angle before, though off the top of my head... | 词义确认：Sorry, by [X] do you mean...?",
                "pitfallSummaryZh": "严禁瞪眼死寂超过 3 秒、严禁把考官原问句机械复读一遍拖时间、严禁在 Part 1 简单日常题滥用“从未思考过的难题”套话！",
                "remediationRoute": {
                    "unitId": "IS09",
                    "atomId": "atom:ielts:speaking_is09",
                    "stageIndex": 2,
                    "sliceId": "is09_sl1_buying_time",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS09&stage=2",
                    "labelZh": "回看 IS09 考场自然缓冲与澄清解剖卡",
                },
                "variants": [
                    make_variant(
                        "is09_v_1",
                        "考官在 Part 3 追问 'Do you think artificial lighting at night harms urban wildlife?'，如果你一时没思路，哪句缓冲接话最自然得体？",
                        "That's an interesting angle — I haven't thought much about light pollution before, though off the top of my head, bright lamps disrupt birds.",
                        [
                            (
                                "Do I think artificial lighting at night harms urban wildlife? Artificial lighting at night... urban wildlife... umm... err... wait please...",
                                "逐字复读考官原句后陷入碎片词重复与无意义嗯啊卡顿，直接暴露语言组织停摆。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Sorry examiner, I only prepared speaking topics about school education and sports, so I refuse to answer any question about urban birds.",
                                "公开承认只背了特定话题并拒绝作答，会导致该部分无法采集样本并严重拉低全卷评级。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "My next-door neighbour keeps a fat yellow cat in her flat, and her cat sleeps happily under a warm desk lamp every winter afternoon.",
                                "完全无视城市夜间光污染对野生动物的影响，跑题讲起邻居家猫在台灯下睡午觉的私人琐事。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "贴合题干点出 light pollution 这一新颖切角，赢得 3 秒思考时间后用 off the top of my head 顺畅切入夜行鸟类受扰。",
                        speak_text="That's an interesting angle. I haven't really thought much about light pollution before, though off the top of my head, bright streetlamps probably disrupt nocturnal birds.",
                    ),
                    make_variant(
                        "is09_v_2",
                        "为什么绝对不能在 Part 1 考官问 'Do you prefer tea or coffee?' 时背诵 'That's quite a tough question I have never thought about before'？",
                        "日常喝茶还是喝咖啡属于零思考门槛的个人常识，硬套深奥难题缓冲句会显得极其虚假滑稽，当场暴露死背模板",
                        [
                            (
                                "因为雅思第一部分明文禁止使用任何形容词 tough，只要在第一部分说出这个单词就会违反英国考场礼仪扣分",
                                "tough 本身是普通高频好词，违和的根源是缓冲话术与简单日常提问的交际语境严重错配。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为第一部分考官耳机里开了自动字数拦截器，任何超过八个单词的开场白都会被机器消音屏蔽",
                                "面对面或视频口语均由真人考官实时互动评分，不存在所谓八词机器消音机制。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "因为谈论茶和咖啡必须先用过去完成进行时回顾十七世纪茶叶贸易史，不能直接表达个人喜好",
                                "Part 1 恰恰要求轻松直接谈个人日常习惯（2~3 句即可），强扯十七世纪贸易史反而文体错位。",
                                "core:tense_boundary",
                            ),
                        ],
                        "话语标记词（discourse markers）在 Band 7+ 的核心要求是语境恰当（appropriacy）：日常题用 Well / Honestly，深水难题才用 tough angle 缓冲。",
                        speak_text="Honestly, I'm much more of a coffee person in the morning, mainly because espresso wakes me up fast.",
                    ),
                    make_variant(
                        "is09_v_3",
                        "在 Part 3 听到考官问了一个包含陌生词块 'planned obsolescence' 的问题时，最明智的一句话自救动作是？",
                        "微笑礼貌请考官用浅白英语简要解释一下该陌生词块的具体含义，听明核心概念边界后再切入作答",
                        [
                            (
                                "假装完全听懂了并大谈特谈中学生应该每天制定详细的时间计划表按时完成家庭作业",
                                "望文生义抓着 planned 瞎猜成“制定学习计划”，与“工业产品计划性报废”南辕北辙，全段白答。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "把 planned obsolescence 照着发音反复念五遍，然后叹一口气陷入长达十秒的彻底沉默",
                                "空念生词加十秒死寂既无法获知词义，又会直接触发长停顿流利度降档。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "要求考官立即暂停桌上的计时器，允许自己掏出手机打开电子词典查完中文释义后再继续考试",
                                "口语考场严禁携带或查看手机词典，任何违规翻看设备行为都会直接取消成绩。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "Part 3 考官完全有权用浅白英语解释术语（如 companies designing gadgets to wear out quickly），听明后再答精准稳妥！",
                        speak_text="Sorry, could you briefly explain what you mean by planned obsolescence?",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:is09_2",
                "cardType": "rule",
                "ruleTitleZh": "句中地道自我纠错（Self-Repair）与 14 分钟三段配速飞轮",
                "coreFormula": "句中升级自纠：... — or rather, to put it more precisely, [精准改写] | 配速：P1 (2~3句) → P2 (记动词满2分钟，被停不慌) → P3 (4~5句分层，被接话不慌)",
                "pitfallSummaryZh": "说错半个词或觉得表达单薄时，严禁喊 Sorry let me start again 推倒重背；Part 2 准备纸严禁写完整长句低头照读！",
                "remediationRoute": {
                    "unitId": "IS09",
                    "atomId": "atom:ielts:speaking_is09",
                    "stageIndex": 2,
                    "sliceId": "is09_sl2_clarify_self_repair",
                    "targetHash": "#/benchmark/ielts/speaking?unit=IS09&stage=2",
                    "labelZh": "回看 IS09 地道自纠与 14 分钟模考飞轮解剖卡",
                },
                "variants": [
                    make_variant(
                        "is09_v_4",
                        "当你在口语中脱口说出 'Tourism makes small towns too crowded and noisy'，想当场顺势把词汇升级得更精准地道，哪句续接最像母语高分考生？",
                        "— or rather, to put it more precisely, puts heavy strain on local transport and waste services during peak months.",
                        [
                            (
                                "— oh sorry dear examiner, crowded and noisy are five-band words, please let me recite my whole sentence once again.",
                                "在考场直接自曝“我刚用了五分低级词请让我重背”严重破坏真实对话感与流利连贯度。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "— furthermore in conclusion to summarise the aforementioned arguments, scenic towns attract holidaymakers.",
                                "不仅没有修正升级前句表意，反而突兀塞进书面总结套词与空泛套话，破坏口语话轮自然度。",
                                "ielts:speaking_register",
                            ),
                            (
                                "— or rather, I personally visited a crowded seaside town last summer and waited an hour for lunch.",
                                "用句中更正标记词 or rather 却突然拐进自己去年夏天海边排队吃饭的个人流水账，偏离了抽象影响概括。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "or rather, to put it more precisely 把笼统的 crowded and noisy 即时精炼为 puts heavy strain on local transport and waste services，惊艳自然！",
                        speak_text="Tourism makes small towns crowded, or rather, to put it more precisely, puts heavy strain on local transport during peak months.",
                    ),
                    make_variant(
                        "is09_v_5",
                        "在 Part 2 拿到题卡后的 1 分钟准备时间里，写在草稿纸上的笔记最理想长什么样？",
                        "只速记六到八个带有过去进行或过去完成时态标记的核心动词词块与感官场景提示词，全程抬头自然交流",
                        [
                            (
                                "一字不漏写出头三句完整英文长句，把介词冠词全部对齐，争取前二十秒能低头照着草稿纸流利朗读",
                                "一分钟顶多写出四十词，低头照读不仅丢失眼神交流与自然语调，二十秒念完后更会瞬间断崖卡壳。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "用大段中文密密麻麻写满整张纸的故事梗概，上场后一边低头看中文长句一边现场逐字口译成英文",
                                "边看大段中文边实时直译极易诱发中式语序病句与过去时漏变，导致流利度与语法双双失控。",
                                "core:tense_boundary",
                            ),
                            (
                                "什么都不写直接把笔放下发呆一分钟，完全依赖临场随机想到哪句说哪句，不规划任何冲突转折节点",
                                "零结构锚点极易导致前四十秒就把结局一句话剧透讲完，剩下八十秒只能尴尬重复原地凑时长。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "英文动词时态词块（was -ing / had V-pp / tough call）是最高效的防漏变提词器，让你全程抬头自信输出满 2 分钟！",
                        speak_text="Jotting down tense-marked verbs keeps your eyes up and protects your past tenses under exam pressure.",
                    ),
                    make_variant(
                        "is09_v_6",
                        "整套 IELTS Speaking 课程（IS01～IS09）串成 14 分钟全真模考飞轮时，哪组三段黄金执行标准完全正确？",
                        "第一部分意群清晰两三句直答锁时态；第二部分母题调焦叠三层时态；第三部分去私人化分层思辨配自然自纠",
                        [
                            (
                                "Part 1 背大作文公文大词；Part 2 全程一般现在时背通用模板；Part 3 题题拿我表弟和我室友举例凑字数",
                                "精准踩中口语三大致命雷区：Part 1 书面背诵腔、Part 2 过去时缺失、Part 3 私人化降维。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "Part 1 每题讲满两分钟逼考官打断；Part 2 讲三十秒主动收尾；Part 3 遇难题一律原句复读加沉默八秒",
                                "三部分配速完全颠倒，且主动放弃 Part 2 展开与 Part 3 自然缓冲救场策略。",
                                "ielts:speaking_intonation",
                            ),
                            (
                                "全场十四分钟不换气极速平调背诵，一旦说错半个介词就立即喊暂停向考官道歉并从第一句重头再背",
                                "机器人平调毁掉 Pronunciation 25%，惊慌重背毁掉 Fluency & Coherence 25%。",
                                "ielts:speaking_intonation",
                            ),
                        ],
                        "从意群重音与时态反射（IS01~02）、四大母题迁移与三叠浪（IS03~06）到去私人化思辨与救场自纠（IS07~09），四维评分全面闭环！",
                        speak_text="Keep Part One crisp and natural, layer tenses smoothly in Part Two, and segment societal trends thoughtfully in Part Three.",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(_DEEP_PRACTICE_BRIDGE),
    },
    "source": default_v10_source("English Pilot V10 IELTS Speaking Mastery (IS09)"),
}


UNITS: List[Dict[str, Any]] = [IS06, IS07, IS08, IS09]

__all__ = [
    "SHARD_ID",
    "TARGET_PACK_KEY",
    "IS06",
    "IS07",
    "IS08",
    "IS09",
    "UNITS",
]
