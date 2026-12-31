# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Listening Mastery Shard (`shard_10_il13_il17.py`)
====================================================================================

Covers IELTS Listening Part 3 academic discussions, Part 4 academic monologues, and
full-test pacing/recovery/transfer checking (`IL13`–`IL17`):
  - IL13 (`L4.5`): Multi-select (`mcq_multi`) tense/polarity elimination, option-box
    paraphrase `matching`, and speaker-assignment shorthand.
  - IL14 (`L4.6`): Part 3 two/three-speaker academic discussions — agreement polarity,
    polite reservation (`I see your point, yet...`), and supervisor compromise tracking.
  - IL15 (`L4.7`): Part 4 academic monologue signposting markers, bold sub-heading jumps,
    pre-answer alert cues, and POS/singular-plural-uncountable blank prediction.
  - IL16 (`L4.8`): Part 4 deep structural paraphrase, connected-speech decoding, and
    abstract academic noun/verb note completion.
  - IL17 (`L6.5`): Full-test listening pacing, cross-section 30-second preview rhythm,
    lost-place anchor recovery, and final 120-second spelling/transfer audit.
"""

from __future__ import annotations

from typing import Any, Dict, List

from v10_mastery_data._shard_helpers import (
    default_v10_source,
    inspect_audio_sprite_cues,
    interleave_stage3_drills,
    load_legacy_ielts_drills_for_lesson,
    make_mcq_question,
    make_quick_check,
    make_variant,
)

SHARD_ID = "shard_10_il13_il17"
TARGET_PACK_KEY = "ielts_listening_course"

# Deterministically bind and verify all legacy physical audio-sprite drills (P0-07)
_LEGACY_L4_5 = load_legacy_ielts_drills_for_lesson("L4.5", skill="listening")
_LEGACY_L4_6 = load_legacy_ielts_drills_for_lesson("L4.6", skill="listening")
_LEGACY_L4_7 = load_legacy_ielts_drills_for_lesson("L4.7", skill="listening")
_LEGACY_L4_8 = load_legacy_ielts_drills_for_lesson("L4.8", skill="listening")
_LEGACY_L6_5 = [
    d
    for d in load_legacy_ielts_drills_for_lesson("L6.5", skill="listening")
    if d.get("hasValidAudioSprite")
]


def _verified_sprite_ref(
    legacy_drills: List[Dict[str, Any]],
    stage_id: str,
    lesson_id: str,
    source_drill_index: int,
) -> Dict[str, Any]:
    """
    Verifies both `load_legacy_ielts_drills_for_lesson` and `inspect_audio_sprite_cues`
    confirm the physical MP3 sprite cue on disk before returning `validAudioSpriteRef`.
    """
    cues = inspect_audio_sprite_cues(stage_id, lesson_id)
    cue_indices = {int(c["drillIndex"]) for c in cues if isinstance(c.get("drillIndex"), int)}
    if source_drill_index not in cue_indices:
        raise RuntimeError(
            f"Missing physical audio sprite cue for {stage_id}/{lesson_id}#{source_drill_index}"
        )
    for item in legacy_drills:
        raw_idx = item.get("sourceDrillIndex")
        if (
            isinstance(raw_idx, int)
            and raw_idx == source_drill_index
            and item.get("hasValidAudioSprite")
            and isinstance(item.get("validAudioSpriteRef"), dict)
        ):
            return dict(item["validAudioSpriteRef"])
    raise RuntimeError(
        f"Legacy listening drill {stage_id}/{lesson_id}#{source_drill_index} lacks validAudioSpriteRef"
    )


SRC: Dict[str, str] = default_v10_source(
    "English Pilot V10 IELTS Listening Part 3 & Part 4 Curriculum (IL13-IL17)"
)

DEEP_PRACTICE_PART34_BRIDGE: Dict[str, Any] = {
    "labelZh": "进入雅思听力 Part 3/4 学术研讨与讲座专项靶场",
    "descriptionZh": "在多角色学术对话与无停顿讲座语流中强化排除剪刀、路标空降与同义改写落笔。",
    "targetHash": "#/benchmark/ielts/listening?sub=part34",
    "estimatedMinutes": 20,
}

DEEP_PRACTICE_FULL_BRIDGE: Dict[str, Any] = {
    "labelZh": "进入雅思听力全题型实战题库演练跨区抢读节奏",
    "descriptionZh": "在连续题组压力下检验黄金 30 秒抢读、跟丢止损空降与终场 120 秒拼写排查。",
    "targetHash": "#/benchmark/ielts/listening",
    "estimatedMinutes": 25,
}


# =============================================================================
# IL13 — Part 2/3 多选与配对破局：时态极性排除剪刀与选项同义速记法 (L4.5)
# =============================================================================
UNIT_IL13: Dict[str, Any] = {
    "unitId": "IL13",
    "atomId": "atom:ielts:listening_il13",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 13,
    "code": "IL13",
    "titleZh": "Part 2/3 多选与配对破局：时态极性排除剪刀与选项同义速记法",
    "subtitleZh": "吃透五选二全提及陷阱（used to be / postponed / dropped 剪刀）、配对题『题干原词报幕+选项换血』与角色分工速记",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么多选题五个选项在耳机里全都听见了原词，勾选时却总把淘汰项当成正确答案？",
        "scenarioContextZh": "Part 2/3 五选二或七选三从来不是考『有没有提到』，而是 100% 提到全部选项，再用过去时（used to be）、推迟将来（postponed until next term）与否决动词（omit / drop）剪掉三个假选项！",
        "contrastivePair": {
            "wrongSentence": "Heard 'compulsory workbook' and 'ten-day camping' -> ticked both immediately.",
            "wrongNoteZh": "掉入『原词抓耳陷阱』，忽略了前缀 used to be compulsory（过去曾强制）和 postponed until next summer（推迟未落地）。",
            "rightSentence": "The online kit portal went live on Monday, whereas the workbook used to be compulsory.",
            "rightNoteZh": "紧盯题干时间状语 ALREADY in place：went live on Monday 命中现行改革，used to be 直接划叉淘汰。",
            "speakRightText": "The online kit portal went live on Monday, whereas the workbook used to be compulsory.",
        },
        "cognitiveInsightZh": "多选与配对共享一套两步硬纪律：① 播音前圈死题干『时态/极性卡尺』（already / next year / exclude）并给长选项标 3 字极简标签；② 播音时题号专名听原词报幕，选项判断只信时态落地与同义改写，绝不看原词乱勾。",
        "entryQuickCheck": make_quick_check(
            "il13_s1_qc",
            "多选题问 'Which change to the seminar programme is ALREADY operating this term?'，听到 'Recording evening debates was postponed until autumn, whereas the peer-marking rubric went live last week.' 应选？",
            "正式启用本学期的同伴互评评分量表制度",
            [
                ("为所有晚间辩论课配备全程录像并上传至系内网存档", "晚间辩论录像被明确说明 postponed until autumn（推迟至秋季），本学期尚未实施。", "ielts:tense_polarity"),
                ("把晚间辩论录像与同伴互评量表两项新规同时在本周落地", "混淆了 whereas 前后的时间分流，把推迟项与已上线项捆绑误选。", "listening_distractor"),
                ("取消本学期原有的同伴互评环节并恢复导师独立批改制度", "与 went live last week（上周已正式上线运行）的肯定极性完全相反。", "ielts:attitude_reversal"),
            ],
            "题干锁死 ALREADY operating this term，went live last week 标志同伴互评量表已正式运行，而晚间录像被推迟故出局。",
            speak_text="Recording evening debates was postponed until autumn, whereas the peer-marking rubric went live last week.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il13_sl1_tense_polarity",
                "branchTag": "tense_polarity_filter",
                "badge": "多选机制 1",
                "headlineZh": "五选二/七选三双剪刀：时态错位剪刀 vs 态度否决剪刀",
                "explanationZh": "做 Choose TWO/THREE 题时，A–E 五件事录音必然逐一点名。开播前先圈题干卡尺（如 ALREADY implemented / planned for NEXT year / decided to OMIT）：凡遇 used to be / previously（过去历史）、postponed / under review for next term（将来待定）、dropped / scrapped / advised to omit（主动放弃），听到原词立刻在选项旁打叉。",
                "formulaText": "题干问现在已落地 -> 划掉 used to be (过去) + postponed/might (将来) + dropped/omit (否决)",
                "contrastivePair": {
                    "wrongSentence": "Prompt: ALREADY running -> picked 'charging a deposit for waterproof jackets'.",
                    "wrongNoteZh": "只抓到 waterproof jackets 原词，漏听了前面致命的否决动词短语 dropped the proposal to charge。",
                    "rightSentence": "We dropped the jacket deposit proposal, though online equipment reservation went live on Monday.",
                    "rightNoteZh": "dropped the proposal 一剑封喉淘汰押金项；went live on Monday 锁定在线预约真答案。",
                    "speakRightText": "We dropped the jacket deposit proposal, though online equipment reservation went live on Monday.",
                },
                "microCheck": make_quick_check(
                    "il13_s2_qc1",
                    "题干问 'Which feature will remain COMPULSORY for first-year students?'，录音说 'The lab workbook used to be compulsory, yet students can omit it now; only the safety briefing stays mandatory.' 答案是？",
                    "参加实验室课前安全准入简报会",
                    [
                        ("按周完成并提交土壤化学实验练习册", "练习册是 used to be compulsory 且现在 can omit it now（现已免除），属于过去时陷阱。", "ielts:tense_polarity"),
                        ("自愿报名参加期末高阶数据分析夜间工作坊", "录音全程未将数据分析工作坊列为大一必修项，属于无中生有干扰。", "listening_distractor"),
                        ("免修安全简报会但必须保留实验练习册纸质打卡", "将免修项（workbook）与必修项（safety briefing）的极性彻底颠倒。", "ielts:attitude_reversal"),
                    ],
                    "used to be + omit it now 淘汰练习册；stays mandatory 同义替换 remain COMPULSORY，锁定 safety briefing。",
                    speak_text="The lab workbook used to be compulsory, yet students can omit it now; only the safety briefing stays mandatory.",
                ),
            },
            {
                "sliceId": "il13_sl2_matching_paraphrase",
                "branchTag": "matching_box_paraphrase",
                "badge": "配对机制 2",
                "headlineZh": "配对题黄金分工律：题干专名 100% 原词报幕，选项箱 A–G 剧烈同义换血",
                "explanationZh": "听力配对题中，下方题号 Q21–Q25 的书名、项目名或设施名是『顺序铁锚』，录音会一字不差按序报幕防止你跟丢；而上方选项箱 A–G 绝不念原词，全部靠具体解释换血（如 twenty years out of date ⇄ statistics need updating；avoids heavy jargon for beginners ⇄ written in accessible language）。",
                "formulaText": "题干 Q21..Q25 = 原词顺序路标（防跟丢） | 选项箱 A..G = 具象解释变抽象概括（听意不听词）",
                "contrastivePair": {
                    "wrongSentence": "Waited to hear 'accessible language' verbatim -> missed 'avoids heavy jargon for beginners'.",
                    "wrongNoteZh": "死守选项箱里的抽象形容词 accessible 原词，结果具象同义解释滑过去却浑然不觉。",
                    "rightSentence": "The Estuary Sampling Manual avoids heavy jargon, so beginners follow every step effortlessly.",
                    "rightNoteZh": "题干书名原词报幕定锚，后半句具象描述『无晦涩行话、新手轻松跟做』精准映射 beginner-friendly language。",
                    "speakRightText": "The Estuary Sampling Manual avoids heavy jargon, so beginners follow every step effortlessly.",
                },
                "microCheck": make_quick_check(
                    "il13_s2_qc2",
                    "配对题题干为 'Harbour Tide Catalogue'，听到 'The cliff sketches look neat, though almost all its tide figures are twenty years out of date.' 应配对选项箱哪一项？",
                    "relies on statistical records that require updating",
                    [
                        ("features newly commissioned aerial photographs of coastal cliffs", "录音仅让步提及 cliff sketches look neat（悬崖手绘图整洁），并非新拍航拍照片，且转折重心在 though 之后。", "synonym_paraphrase"),
                        ("has been permanently withdrawn from the undergraduate reserve list", "数据陈旧过时并不等于已从本科保留书架永久下架，属于过度脑补。", "tfng_overinference"),
                        ("explains advanced tidal equations for postgraduate mathematicians", "原文根本未涉及研究生高等潮汐方程，属于典型无依据拼凑项。", "listening_distractor"),
                    ],
                    "though 之后给出真实评价重心：tide figures are twenty years out of date（潮汐数据过时二十年）= statistical records require updating。",
                    speak_text="The cliff sketches look neat, though almost all its tide figures are twenty years out of date.",
                ),
            },
            {
                "sliceId": "il13_sl3_speaker_shorthand",
                "branchTag": "speaker_shorthand_note",
                "badge": "提速机制 3",
                "headlineZh": "3 字中文标签分离法与角色分工归属锁死（Who does What）",
                "explanationZh": "配对题边听边读 7 行英文必看花眼！播音前 25 秒把选项箱浓缩成 3 字标签（如『数据旧 / 新手懂 / 删重复』），播音时只在题号旁速记核心词或说话人首字母（L / M / Both），同时警惕分工临时换手（I was going to..., but could you take that over? -> Deal!）。",
                "formulaText": "播音前：A–G 压成 3 字中文标签 | 播音中：题旁速记关键词/最终接手人，停顿期再填字母",
                "contrastivePair": {
                    "wrongSentence": "Heard Clara mention 'slide layout' first -> assigned Slide Layout to Clara.",
                    "wrongNoteZh": "只听到谁先提起该任务就抢填，漏听了后一句 Clara 把排版转交给 Dan 并获对方答应的交接动作。",
                    "rightSentence": "Clara drafted the bibliography, while Dan agreed to take over formatting the slide deck.",
                    "rightNoteZh": "紧盯任务最终拍板归属（agreed to take over），不被最初谁抛出话题误导。",
                    "speakRightText": "Clara drafted the bibliography, while Dan agreed to take over formatting the slide deck.",
                },
                "microCheck": make_quick_check(
                    "il13_s2_qc3",
                    "分工配对题问 'Who will verify the archive transcripts?'（A. Noah / B. Freya / C. Both），听到 Freya 说 'I started checking the transcripts, though my lab shift clashes—Noah, could you take those over?' Noah 答 'Sure, leave them with me.' 应选？",
                    "Noah alone after taking over the task",
                    [
                        ("Freya alone as she started checking first", "Freya 虽然起初开了头（started checking），但因实验排班冲突已交出任务，不能选最初提及者。", "ielts:speaker_confusion"),
                        ("Both Noah and Freya working together", "Freya 说排班冲突请 Noah 接手，Noah 答 leave them with me（全权交给我），并非两人共同核对。", "listening_distractor"),
                        ("Their seminar supervisor Dr. Hughes alone", "对话仅在两名学生间完成任务转交，导师并未接手核对工作。", "ielts:speaker_confusion"),
                    ],
                    "聚焦最终责任归属：could you take those over + Sure, leave them with me 明确将核对工作完全移交给 Noah。",
                    speak_text="I started checking the transcripts, though my lab shift clashes. Noah, could you take those over? Sure, leave them with me.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il13_we_archive_selection",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 3 经济史档案课多选与书目配对慢镜头拆解",
            "questionTypeLabel": "Multiple Selection & Matching (Part 3 Seminar)",
            "contextPassageOrTranscript": "Dr. Patel: Colin and Zara, before Friday's economic history workshop, let's confirm which tasks are already approved and how you rated the three archive sources.\nColin: Well, we'd wondered about visiting the textile mill museum this week, Dr. Patel, though the curator postponed student visits until November.\nDr. Patel: Right, Colin. And we've dropped the group poster requirement this year—instead, booking your microfilm reader slot and uploading a one-page source outline are both active for week one.\nZara: We've already booked our reader! Looking at the sources, the Harbour Census Ledger has clear handwriting, yet pages ten to thirty repeat identical shipping totals that we can safely skip.\nColin: Meanwhile, the Parish Weather Diary uses archaic farming terms that confused me without a glossary, whereas the Mill Wage Register lays out weekly pay columns so plainly that any first-year novice can analyse them straight away.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Colin and Zara, before Friday's economic history workshop, let's confirm which tasks are already approved and how you rated the three archive sources.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Well, we'd wondered about visiting the textile mill museum this week, Dr. Patel, though the curator postponed student visits until November.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Right, Colin. And we've dropped the group poster requirement this year—instead, booking your microfilm reader slot and uploading a one-page source outline are both active for week one.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "C",
                    "text": "We've already booked our reader! Looking at the sources, the Harbour Census Ledger has clear handwriting, yet pages ten to thirty repeat identical shipping totals that we can safely skip.",
                    "accent": "en-AU",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Meanwhile, the Parish Weather Diary uses archaic farming terms that confused me without a glossary, whereas the Mill Wage Register lays out weekly pay columns so plainly that any first-year novice can analyse them straight away.",
                    "accent": "en-GB",
                    "gender": "male",
                },
            ],
            "questionStem": "Q1 (Choose TWO): Which TWO tasks are ALREADY active for week one? | Q2 (Matching): Harbour Census Ledger / Parish Weather Diary / Mill Wage Register",
            "answerSummaryZh": "Q1 已生效任务：预约缩微胶片阅读器 + 上传一页史料提纲（淘汰推迟到 11 月的博物馆参访与已取消的小组海报）；Q2 配对：Harbour Census Ledger -> 含可跳过重复页；Parish Weather Diary -> 含生僻古农学术语需词表；Mill Wage Register -> 新手可直接上手分析。",
            "steps": [
                {
                    "stepId": "il13_we_st1",
                    "stepBadge": "第 1 步 · 锁时态铁锚并盲听初判",
                    "instructionZh": "先圈出 Q1 时态卡尺（第一周已生效）与 Q2 三个大写史料报幕专名，点击播放键无台词盲听全段研讨，完成下方盲听初判后再进入下一步。",
                    "focusHighlights": [
                        {"text": "ALREADY active for week one", "role": "signal", "label": "现行生效时态卡尺"},
                        {"text": "Harbour Census Ledger", "role": "subject", "label": "配对铁锚 1"},
                        {"text": "Parish Weather Diary", "role": "subject", "label": "配对铁锚 2"},
                        {"text": "Mill Wage Register", "role": "subject", "label": "配对铁锚 3"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il13_we_st1_qc",
                        "盲听整段经济史研讨录音后，哪两项任务是因“推迟或今年废除”而不在第一周执行名单内的？",
                        "本周参访纺织厂博物馆与制作小组展示海报",
                        [
                            ("预约缩微胶片阅读机时段与上传一页史料提纲", "这两项恰恰是导师明确宣布第一周已正式生效的现行任务。", "listening_distractor"),
                            ("参访纺织厂博物馆与预约缩微胶片阅读机时段", "缩微胶片阅读机预约已在第一周启用，且女生已确认完成预约。", "ielts:tense_polarity"),
                            ("上传一页史料提纲与跳过航运账册中的重复页", "上传一页提纲属第一周有效任务，跳过重复页是后半段史料阅读建议。", "listening_distractor"),
                        ],
                        "抓住馆长将学生参访推迟至十一月、导师宣布今年取消小组海报要求两把剪刀，先剪除两项非现行干扰。",
                    ),
                },
                {
                    "stepId": "il13_we_st2",
                    "stepBadge": "第 2 步 · 盲听前半段剪除多选干扰项",
                    "instructionZh": "重听前半段多选时态信号：区分“馆长推迟至十一月”、“今年已正式取消”与导师用转折副词引出的第一周两项现行任务。",
                    "eliminatedDistractors": [
                        {"label": "参观纺织厂博物馆", "trapTypeZh": "将来推迟陷阱", "reasonZh": "馆长已将学生参访推迟到十一月，第一周尚未开放。"},
                        {"label": "制作小组展示海报", "trapTypeZh": "主动废除陷阱", "reasonZh": "导师明确宣布今年已取消小组展示海报这一考核要求。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il13_we_st2_qc",
                        "根据盲听到的前半段对话，哪两项是第一周已经正式启用（active for week one）的任务？",
                        "预约缩微胶片阅读机时段 + 上传一页史料提纲",
                        [
                            ("参观纺织厂历史博物馆 + 上传一页史料提纲", "纺织厂博物馆参访已被馆长推迟至十一月，非第一周现行任务。", "ielts:tense_polarity"),
                            ("制作小组学术展示海报 + 预约缩微胶片阅读机时段", "小组海报要求今年已被正式取消，不再要求提交。", "ielts:attitude_reversal"),
                            ("参观纺织厂历史博物馆 + 制作小组学术展示海报", "把被推迟项与被取消项两个典型干扰源全部误选。", "listening_distractor"),
                        ],
                        "导师在排除海报要求后，明确点出预约缩微胶片阅读机时段与上传一页史料提纲两项在本周正式生效。",
                    ),
                },
                {
                    "stepId": "il13_we_st3",
                    "stepBadge": "第 3 步 · 盲听后半段捕捉三份档案同义换血",
                    "instructionZh": "继续保持无台词盲听状态，按三个史料专名报幕顺序，捕捉转折连词之后的真实评价重心。",
                    "focusHighlights": [
                        {"text": "Q2 (Matching)", "role": "object", "label": "按报幕顺序速记特征"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il13_we_st3_qc",
                        "录音中 Colin 对最后一份档案《Mill Wage Register》的核心评价对应下列哪项同义概括？",
                        "结构清晰直观，大一新手也能直接上手分析",
                        [
                            ("充斥晦涩古旧农学术语，必须借助专业词汇表才能读懂", "张冠李戴：需要词汇表辅助古旧农学术语的是前一份《Parish Weather Diary》。", "ielts:speaker_confusion"),
                            ("中间二十页重复罗列相同航运总计数据，阅读时可直接跳过", "张冠李戴：包含重复航运数据可跳过的是第一份《Harbour Census Ledger》。", "listening_distractor"),
                            ("字迹严重褪色模糊，必须向档案馆申请高倍紫外灯辅助辨认", "录音对三份史料均未提及紫外灯辨认褪色字迹，属于无中生有。", "tfng_overinference"),
                        ],
                        "男生在对比转折后称赞工资登记册将每周薪资栏排布得极为清晰直白，大一新手也能立即上手分析。",
                    ),
                },
                {
                    "stepId": "il13_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘时态刀锋与换血链",
                    "instructionZh": "对照完整台词核查：postponed / dropped 如何精准剪掉假选项，以及三处档案评价如何从具象描述换血为抽象选项。",
                    "focusHighlights": [
                        {"text": "postponed student visits until November", "role": "modifier", "label": "将来未生效淘汰项"},
                        {"text": "dropped the group poster requirement", "role": "verb", "label": "主动废除淘汰项"},
                        {"text": "repeat identical shipping totals that we can safely skip", "role": "verb", "label": "账册同义换血核心"},
                        {"text": "any first-year novice can analyse them straight away", "role": "object", "label": "工资册新手友好换血"},
                    ],
                    "takeawayRuleZh": "多选题听见原词先别勾，等时态助动词落地再判生死；配对题死盯专名报幕后的转折半句抓具象解释。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il13_s3_d1",
                "tierLabel": "locate",
                "branchTag": "tense_polarity_filter",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_5, "stage_4", "L4.5", 2),
                "errorTags": ["ielts:tense_polarity", "listening_distractor"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.5 cue #2：注意『used to be』同化读作 /ˈjuːstə bi/，转折词『whereas』后的『now』重读凸显今昔极性反转！",
                    "speakText": "The evening workshop used to be compulsory, whereas now tutors advise us to omit repetitive surveys.",
                    "template": "The evening workshop used to be [0], whereas now tutors advise us to [1] repetitive surveys.",
                    "expectedWords": ["compulsory", "omit"],
                },
            },
            {
                "drillId": "il13_s3_d2",
                "tierLabel": "locate",
                "branchTag": "matching_box_paraphrase",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_5, "stage_4", "L4.5", 3),
                "errorTags": ["synonym_paraphrase", "listening_distractor"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.5 cue #3：程度副词 genuinely 与名词 language 之间锁死形容词槽位，捕捉表示对新手平易好懂的高频学术词。",
                    "contextBefore": "Unlike dense academic journals, this manual explains statistical models in genuinely ",
                    "contextAfter": " language for novices.",
                    "answers": ["accessible"],
                    "speakText": "Unlike dense academic journals, this manual explains statistical models in genuinely accessible language for novices.",
                },
            },
            {
                "drillId": "il13_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "speaker_shorthand_note",
                "errorTags": ["ielts:speaker_confusion", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人调研分工临时换手追踪（博物馆观众动线课题）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Right. Ethan and Paula, before Tuesday's gallery observation, let's pin down who's handling the visitor heat map software.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Well, I originally volunteered to calibrate the heat map tablets, Dr. Shaw, though my architecture critique runs all Tuesday morning.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "No problem, Ethan—swap with me! I'll calibrate and run the heat map tablets on Tuesday if you proofread our ethics consent sheet tonight.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Deal! I'll finish the consent sheet before nine.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il13_s3_d3_q1",
                            "Who will ultimately be responsible for calibrating the visitor heat map tablets on Tuesday?",
                            "Paula alone after swapping tasks with Ethan",
                            [
                                ("Ethan alone as he originally volunteered last week", "被 originally volunteered 误导，忽略了 Ethan 周二上午课程冲突并与 Paula 完成换手。", "ielts:speaker_confusion"),
                                ("Dr. Shaw together with two museum gallery technicians", "导师 Dr. Shaw 只是主持确认分工，全程未接手平板校准工作。", "listening_distractor"),
                                ("Both Ethan and Paula working side by side on Tuesday", "Ethan 周二上午有建筑评图课不在现场，两人是互换任务而非同场协作。", "ielts:speaker_confusion"),
                            ],
                            "紧盯任务交接闭环：Ethan 因周二评图冲突无法到场，Paula 主动提出 swap with me 接手平板校准，Ethan 说 Deal 拍板定案。",
                        )
                    ],
                },
            },
            {
                "drillId": "il13_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "tense_polarity_filter",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_5, "stage_4", "L4.5", 4),
                "errorTags": ["ielts:tense_polarity", "ielts:attitude_reversal"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Part 2/3 五选二时态卡尺多选（环境系本学期已落地实习改革 · L4.5 cue #4）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Dr. Bell, before we register for fieldwork groups, could you clarify which changes to the module are already in place this semester?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Certainly, Sam. You might have heard rumours about extending our coastal camping trip from seven days to ten, though the dean postponed that idea until next summer's budget review.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Right, so still one week this year. What about the Soil Chemistry workbook and the rain-jacket deposit?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "The Soil Chemistry workbook used to be compulsory, yet first-years can omit it now, and we dropped the proposal to charge a deposit for waterproof jackets.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Great! So the two reforms actually running right now are the new online booking portal for water-testing kits and switching to your concise river checklist guide?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Spot on—both of those went live on Monday morning.",
                            "accent": "en-GB",
                            "gender": "male",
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
                    "explanation": "五个选项全被点名，靠时态与极性卡尺筛真金：露营延长至十天被推迟到明年夏天（淘汰 0）；土壤化学练习册 used to be compulsory 现可免做（淘汰 2）；雨衣押金提议已被放弃 dropped（淘汰 4）；唯有『水质检测设备在线预约（1）』与『改用简明河流核查指南（3）』已于周一正式上线！",
                },
            },
            {
                "drillId": "il13_s3_d5",
                "tierLabel": "transform",
                "branchTag": "matching_box_paraphrase",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_5, "stage_4", "L4.5", 5),
                "errorTags": ["synonym_paraphrase", "listening_distractor"],
                "drill": {
                    "kind": "matching",
                    "title": "Part 3 阅读书单评价同义换血配对（河口生态调研参考书目 · L4.5 cue #5）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Owen, have you looked through the three background books on our estuary project reading list yet?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Yes, I started with the Coastal Geology Atlas. The cliff diagrams look neat, though almost all its tide tables and erosion figures are twenty years out-of-date.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Good to know. I read the Estuary Sampling Manual last night and loved how it avoids heavy jargon—even total beginners can follow the mud-core steps effortlessly.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Agreed! What did you make of the Wetland Policy Reader?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "The opening legal summary is useful, yet chapters four through seven just repeat the same drainage case studies over and over, so our tutor said we can safely leave those middle sections out.",
                            "accent": "en-GB",
                            "gender": "female",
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
                    "explanation": "题干三本书名 100% 按序原词报幕：Coastal Geology Atlas -> figures are twenty years out of date（统计图表需更新 -> 3）；Estuary Sampling Manual -> avoids heavy jargon... beginners can follow effortlessly（对新手语言友好 -> 0）；Wetland Policy Reader -> repeat the same... safely leave those middle sections out（含可跳过的重复章节 -> 4）。",
                },
            },
            {
                "drillId": "il13_s3_d6",
                "tierLabel": "transform",
                "branchTag": "speaker_shorthand_note",
                "errorTags": ["ielts:tense_polarity", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Part 3 三人研讨五选二（心理学认知实验室秋季迎新调整）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Before our autumn psychology cohort arrives, Megan and Lachlan, let's verify which two induction updates are confirmed for October.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Last year's students had to sit a two-hour written statistics exam in week one, Dr. Norris, though the board scrapped that test in July.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "C",
                            "text": "Thank goodness! What about purchasing the new eye-tracking headsets? Didn't finance defer that order until next spring's grant cycle?",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Correct, Lachlan—no new headsets until April. For this October, we've introduced fifteen-minute mentor drop-in clinics and switched ethics registration to a single digital consent portal.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "And weekend swipe-card access for first-years was rejected by campus security, right?",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Yes, security turned that down flat.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "prompt": "Which TWO updates to the psychology laboratory induction are confirmed for THIS October's cohort?",
                    "options": [
                        "Sitting a mandatory two-hour written statistics test in week one",
                        "Offering fifteen-minute drop-in advice clinics with senior mentors",
                        "Training novices on newly purchased eye-tracking headset rigs",
                        "Moving student ethics registration onto a single digital portal",
                        "Granting first-year undergraduates weekend swipe-card lab entry",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": "锁定时间锚点 THIS October：两小时笔试已在七月被废除 scrapped（淘汰 0）；眼动仪采购被财务推迟到明年四月 defer until next spring（淘汰 2）；周末门禁权限被安保处否决 turned down flat（淘汰 4）；唯有『15 分钟学长答疑门诊（1）』与『伦理登记迁入统一数字门户（3）』本月正式落地。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il13_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "tense_polarity_filter",
                "errorTags": ["ielts:attitude_reversal", "ielts:tense_polarity"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "Part 3 反向极性五选二实战（建筑系毕业展最终决定剔除的两项内容）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Our architecture degree show opens on Friday, Sophie and Liam. Since hall space is tight, let's confirm which two display elements we've decided to leave out.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "We definitely need to keep the timber bridge scale models—visitors always crowd around those—and the touch-screen walkthroughs are already wired up.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Agreed. Originally we planned to print A1 biographical banners for every student, yet printing costs doubled so we cut those banners yesterday.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Sensible move, Sophie. Are we still keeping the acoustic pod corner and the printed visitor feedback cards?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "The acoustic pod stays right by the entrance, whereas we've dropped the printed feedback cards in favour of a QR code on the exit wall.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "prompt": "Which TWO display elements has the team decided to EXCLUDE from Friday's architecture exhibition?",
                    "options": [
                        "Timber bridge scale models positioned in the central aisle",
                        "Large printed biographical banners for individual exhibitors",
                        "Interactive touch-screen walkthroughs of urban housing sites",
                        "Paper visitor feedback cards stacked near the gallery exit",
                        "The enclosed acoustic pod corner beside the main entrance",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": "注意题干反向极性词 EXCLUDE（决定剔除不展出的两项）！木桥比例模型、触屏漫游与入口隔音舱均确认保留（keep / wired up / stays），而个人大幅生平展板（cut those banners yesterday -> 1）与纸质观众反馈卡（dropped the printed feedback cards -> 3）被明确砍掉，精准命中 [1, 3]！",
                },
            },
            {
                "drillId": "il13_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "matching_box_paraphrase",
                "errorTags": ["synonym_paraphrase", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "matching",
                    "title": "Part 3 城市园艺调研案例配对实战（两处社区农场实地评估）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Maya and Daniel, let's compare the two urban farming sites from yesterday's field visit before we draft our case-study matrix.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "At Docklands Rooftop Plot, their rainwater tanks worked smoothly, though they couldn't expand winter leafy greens because evening gusts off the Thames tore through their plastic tunnels.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "C",
                            "text": "True. By contrast, Railway Arch Gardens sits sheltered under brick viaducts, yet half their volunteers quit within two months because weekday watering shifts clashed with office hours.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "items": [
                        "Docklands Rooftop Plot",
                        "Railway Arch Gardens",
                    ],
                    "options": [
                        "suffered high volunteer turnover due to awkward shift timings",
                        "closed temporarily after municipal water supply pipes froze",
                        "faced crop damage caused by severe riverside wind exposure",
                        "lacked sufficient storage space for organic compost bins",
                    ],
                    "answer": [2, 0],
                    "explanation": "Docklands Rooftop Plot 在 though 后点出核心瓶颈：evening gusts off the Thames tore through their plastic tunnels（河畔强风损毁塑料棚限制越冬作物 -> 2）；Railway Arch Gardens 在 yet 后点出核心瓶颈：half their volunteers quit... weekday watering shifts clashed with office hours（排班与上班时间冲突致志愿者高流失 -> 0）。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il13_1",
                "cardType": "rule",
                "ruleTitleZh": "听力多选题双剪刀铁律：五项全提及，专靠时态与极性筛真金",
                "coreFormula": "圈死题干 ALREADY / NEXT YEAR / EXCLUDE -> 听见 used to be / postponed / dropped 立即划叉淘汰",
                "pitfallSummaryZh": "切忌听见某个长选项里的名词原词就打勾；凡带 used to be（过去曾是）、postponed/deferred（推迟未生效）或 scrapped/omitted（废除）的全是考官布下的原词诱饵。",
                "remediationRoute": {
                    "unitId": "IL13",
                    "atomId": "atom:ielts:listening_il13",
                    "stageIndex": 2,
                    "sliceId": "il13_sl1_tense_polarity",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL13&stage=2",
                    "labelZh": "回看 IL13 多选题时态与极性双剪刀机制",
                },
                "variants": [
                    make_variant(
                        "il13_dep1_v1",
                        "多选题问 'Which module requirement is ALREADY active this autumn?'，听到 'Weekly lab diaries used to be compulsory, whereas the digital safety quiz went live on Monday.' 应选？",
                        "完成线上实验室安全准入测验",
                        [
                            ("每周按时提交纸质实验观察周记", "实验周记带有 used to be compulsory 过去时标记，说明现已不再强制执行。", "ielts:tense_polarity"),
                            ("把每周实验周记与线上安全测验两项同时列为本季必修", "未看清 whereas 前后的今昔极性反转，将已废止旧规与新规混为一谈。", "listening_distractor"),
                            ("推迟线上安全测验至明年春季并恢复纸质周记抽查", "与 went live on Monday（本周一已正式上线生效）的时间事实彻底相反。", "ielts:attitude_reversal"),
                        ],
                        "used to be 直接剪掉旧制度 lab diaries；went live on Monday 命中题干 ALREADY active 现行卡尺。",
                        speak_text="Weekly lab diaries used to be compulsory, whereas the digital safety quiz went live on Monday.",
                        example_sentence="The digital safety quiz went live on Monday for all new undergraduates.",
                        example_zh="线上安全测验已于本周一面向全体本科新生正式上线。",
                    ),
                    make_variant(
                        "il13_dep1_v2",
                        "反向多选题问 'Which element did the committee decide to OMIT?'，听到 'We kept the keynote panel, though we dropped the printed programme booklet to cut paper waste.' 应选？",
                        "印制并发放纸质会议议程手册",
                        [
                            ("保留开幕式主旨圆桌论坛环节", "题干问的是 decide to OMIT（决定删减项），而圆桌论坛是明确保留项（kept）。", "ielts:attitude_reversal"),
                            ("取消回收展厅内的纸张分类环保垃圾箱设施", "cut paper waste 是停印纸质手册的环保原因，并非取消分类垃圾箱。", "listening_distractor"),
                            ("把开幕主旨圆桌论坛与纸质议程手册一并砍掉", "忽略了前半句 We kept the keynote panel 的保留动作，导致扩大误选。", "listening_distractor"),
                        ],
                        "反向题干紧盯 OMIT / EXCLUDE：dropped the printed programme booklet 与 decide to OMIT 严格同义对应。",
                        speak_text="We kept the keynote panel, though we dropped the printed programme booklet to cut paper waste.",
                        example_sentence="Organisers dropped the printed programme booklet to minimise paper waste.",
                        example_zh="主办方取消了纸质议程手册，以尽量减少纸张浪费。",
                    ),
                    make_variant(
                        "il13_dep1_v3",
                        "多选题问 'Which upgrade will take effect THIS semester?'，听到 'Extending library hours was postponed until next summer, so only self-service laptop lockers launched today.' 应选？",
                        "在馆内启用自助式笔记本电脑借用储物柜",
                        [
                            ("将主图书馆夜间闭馆时间延长至午夜十二点整", "延长开馆时间被明确 postponed until next summer（推迟至明年夏天），本学期未生效。", "ielts:tense_polarity"),
                            ("在明年夏季预算获批后再采购自助笔记本电脑柜", "颠倒了两件事的时间线：今天已正式启用（launched today）的正是自助电脑柜。", "ielts:tense_polarity"),
                            ("暂停现有自助储物柜服务以配合暑期馆舍电路改造", "与 launched today（今日正式上线启用）的肯定动作完全相悖。", "ielts:attitude_reversal"),
                        ],
                        "postponed until next summer 剪除延长开馆干扰；launched today 锁定本学期已生效的自助电脑柜。",
                        speak_text="Extending library hours was postponed until next summer, so only self-service laptop lockers launched today.",
                        example_sentence="Self-service laptop lockers launched today on the ground floor of the library.",
                        example_zh="自助笔记本电脑借用柜今日在图书馆一层正式启用。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il13_2",
                "cardType": "rule",
                "ruleTitleZh": "听力配对与分工铁律：题干专名原词定锚，选项箱标 3 字抓换血与最终接手人",
                "coreFormula": "题号专名 = 100% 原词顺序报幕 | 选项箱 = 播音前标 3 字标签 + 听转折后具象解释 / 最终 take over 拍板人",
                "pitfallSummaryZh": "配对题边听边通读 7 个英文长选项必跟丢下一题；多人分工题切勿选最先提起任务的人，必须锁定 agreed to take over / deal 后的最终责任人。",
                "remediationRoute": {
                    "unitId": "IL13",
                    "atomId": "atom:ielts:listening_il13",
                    "stageIndex": 2,
                    "sliceId": "il13_sl2_matching_paraphrase",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL13&stage=2",
                    "labelZh": "回看 IL13 配对题同义换血与 3 字标签法",
                },
                "variants": [
                    make_variant(
                        "il13_dep2_v1",
                        "书单配对题干为 'Marine Surveying Guide'，听到 'It avoids dense technical jargon, so complete novices can follow the calibration steps with ease.' 对应选项箱哪项？",
                        "is written in clear, accessible language for beginners",
                        [
                            ("demands prior mastery of marine engineering terminology", "与 avoids dense technical jargon... complete novices can follow 的新手友好原意完全相反。", "synonym_paraphrase"),
                            ("omits essential calibration steps required for sea trials", "录音明确说 novices can follow the calibration steps，并非遗漏了校准步骤。", "listening_distractor"),
                            ("contains outdated coastal charts from the previous century", "录音全程聚焦行文通俗易懂，并未批评其海图数据陈旧过时。", "tfng_overinference"),
                        ],
                        "avoids dense technical jargon + complete novices can follow with ease 是 accessible language for beginners 的教科书级具象换血。",
                        speak_text="It avoids dense technical jargon, so complete novices can follow the calibration steps with ease.",
                        example_sentence="The handbook avoids technical jargon so novices can follow every step.",
                        example_zh="这本手册避免了专业行话，使初学者能轻松跟做每一步。",
                    ),
                    make_variant(
                        "il13_dep2_v2",
                        "分工配对问 'Who will edit the video clips?'，听到 Ben 说 'I meant to edit the clips tonight, yet my laptop crashed—Chloe, could you take that over?' Chloe 答 'Happy to!' 应选？",
                        "Chloe alone",
                        [
                            ("Ben alone", "Ben 虽原本打算今晚剪辑（meant to），但因电脑死机已请求转交，属于初始意图陷阱。", "ielts:speaker_confusion"),
                            ("Both Ben and Chloe together", "Ben 电脑死机无法剪辑，Chloe 以 Happy to 全权接手（take that over），并非两人合剪。", "listening_distractor"),
                            ("Neither student until next week", "Chloe 当场爽快答应接手剪辑，并未将剪辑工作搁置到下周。", "ielts:tense_polarity"),
                        ],
                        "分工题只认最终责任落点：could you take that over + Happy to 锁死最终执行人为 Chloe。",
                        speak_text="I meant to edit the clips tonight, yet my laptop crashed. Chloe, could you take that over? Happy to!",
                        example_sentence="Chloe agreed to take over editing the interview clips before Friday.",
                        example_zh="克洛伊同意在周五前接手剪辑访谈视频片段。",
                    ),
                    make_variant(
                        "il13_dep2_v3",
                        "配对题干为 'Alpine Flora Reader'，听到 'The opening glossary is handy, yet chapters three to six repeat the same meadow data, so our tutor said to skip them.' 应选？",
                        "includes repetitive sections that students may safely omit",
                        [
                            ("lacks a helpful glossary of botanical terms at the front", "前半句明确表扬 The opening glossary is handy（开篇词汇表很实用），并非缺失词表。", "listening_distractor"),
                            ("is compulsory reading from cover to cover before seminars", "导师明确建议 skip chapters three to six（跳过三至六章），绝非全书必读。", "ielts:attitude_reversal"),
                            ("focuses exclusively on tropical rainforest canopy species", "书名为高山植物读本且提及 meadow data，与热带雨林树冠层毫不相干。", "tfng_overinference"),
                        ],
                        "repeat the same meadow data + tutor said to skip them 同义换血为 repetitive sections that students may safely omit。",
                        speak_text="The opening glossary is handy, yet chapters three to six repeat the same meadow data, so our tutor said to skip them.",
                        example_sentence="Tutors advised us to omit three repetitive chapters from the reader.",
                        example_zh="导师建议我们略过读本中三个内容重复的章节。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_PART34_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL14 — Part 3 学术三人研讨：赞同极性、英式委婉质疑与导师反馈追踪 (L4.6)
# =============================================================================
UNIT_IL14: Dict[str, Any] = {
    "unitId": "IL14",
    "atomId": "atom:ielts:listening_il14",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 14,
    "code": "IL14",
    "titleZh": "Part 3 学术三人研讨：赞同极性、英式委婉质疑与导师反馈追踪",
    "subtitleZh": "精准拆解三人声线绑定、礼貌缓冲否定（I see your point, yet... / overly ambitious）与导师反问折中拍板（Wouldn't it be wiser to...）",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.6"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么导师明明夸了学生『I admire your thoroughness』，答案却判定导师彻底否决了他的方案？",
        "scenarioContextZh": "英式学术研讨极少直接说 You are wrong！导师和同伴几乎总是先铺半句礼貌肯定当缓冲垫（I see your point / Well, in theory...），紧接着用 yet / but + overly ambitious / dubious 亮出真正的反对刀锋！",
        "contrastivePair": {
            "wrongSentence": "Heard 'I admire your thoroughness, Leo' -> chose 'She praises the sample as ideal'.",
            "wrongNoteZh": "前半句礼貌寒暄刚入耳就急着选表扬项，漏听了 yet 之后 sounds rather ambitious（规模大得不切实际）的真实裁决。",
            "rightSentence": "I admire your thoroughness, Leo, yet surveying twelve hospitals in six weeks sounds overly ambitious.",
            "rightNoteZh": "英式研讨中『礼貌夸奖 + yet/but + overly ambitious』100% 等于委婉否决该方案规模过大、周期内不可行。",
            "speakRightText": "I admire your thoroughness, Leo, yet surveying twelve hospitals in six weeks sounds overly ambitious.",
        },
        "cognitiveInsightZh": "攻克 Part 3 三人研讨只需三把钥匙：① 开场 10 秒按称呼与声线绑定『导师 + 男生 + 女生』三方角色；② 凡遇礼貌缓冲垫（Well / I see your point / That's one option）一律等转折后定极性；③ 警惕否定比较级 I couldn't agree more（100% 极度赞同）与反问提议 Wouldn't it be wiser to...（委婉劝改新方案）。",
        "entryQuickCheck": make_quick_check(
            "il14_s1_qc",
            "论文指导会上导师说：'Well, filming thirty commuter stations sounds thorough in theory, Oliver, but coding that footage alone would swallow your entire semester.' 导师的真实态度是？",
            "认为三十个车站的拍摄规模耗时过大，单学期内根本不切实际",
            [
                ("高度赞赏三十个车站的详尽采样方案并批准按原计划立即开拍", "把前半句 in theory 的礼貌缓冲垫当成了真批准，忽视了 but 后吞噬整学期时间的否决结论。", "ielts:attitude_reversal"),
                ("担心铁路运营部门拒绝签发高峰期三十个通勤车站的拍摄许可", "导师指出核心瓶颈是 coding that footage would swallow your entire semester（编码耗时过长），而非拍摄许可受阻。", "listening_distractor"),
                ("建议学生额外招募两名研究生助教来协助完成三十个车站录像", "录音全程未提及招募助教扩编团队，属于脱离原文的过度推断。", "tfng_overinference"),
            ],
            "Well... in theory, but... 是标准英式委婉否定框架，swallow your entire semester 明确指出工作量过大不可行。",
            speak_text="Well, filming thirty commuter stations sounds thorough in theory, Oliver, but coding that footage alone would swallow your entire semester.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il14_sl1_polite_reservation",
                "branchTag": "polite_reservation",
                "badge": "研讨机制 1",
                "headlineZh": "英式『先扬后抑』委婉质疑黑榜：礼貌缓冲垫 + 转折真刀锋",
                "explanationZh": "在 Part 3 中听到这些组合必须立刻判为反对或质疑（Disagree / Doubt）：① `I see your point / I admire your ambition, yet / but...`；② 评价词 `overly ambitious`（摊子铺太大做不完）、`questionable / dubious`（存疑不可靠）、`easier said than done`（说起来容易做起来难）；③ `I'm not entirely convinced that...`（我并不信服）。",
                "formulaText": "[I see your point / Well, in theory] (虚晃一枪) + [yet / but] + [overly ambitious / dubious] = 否决！",
                "contrastivePair": {
                    "wrongSentence": "'I'm dubious about waking retired nurses by phone' -> thought Maya liked phone interviews.",
                    "wrongNoteZh": "不熟悉形容词 dubious（怀疑的、不看好的），误以为 Maya 赞成电话访谈退休护士。",
                    "rightSentence": "I'm not entirely convinced by postal booklets, and I remain dubious about late phone calls.",
                    "rightNoteZh": "not entirely convinced 与 dubious 双重锁定反对极性，瞬间把邮寄问卷与电话访谈双双排除。",
                    "speakRightText": "I'm not entirely convinced by postal booklets, and I remain dubious about late phone calls.",
                },
                "microCheck": make_quick_check(
                    "il14_s2_qc1",
                    "研讨中女生对男生的抽样方案回应：'That's a neat hypothesis, Ryan, though I remain dubious whether weekend tourists reflect weekday commuters.' 女生的意思是？",
                    "质疑周末游客样本缺乏代表性，无法真实反映工作日通勤人群特征",
                    [
                        ("完全认同该假设精妙严谨，赞成直接采用周末游客数据替代通勤者", "把前半句礼貌客套 That's a neat hypothesis 当真，漏听了 though I remain dubious 的核心质疑。", "ielts:attitude_reversal"),
                        ("认为工作日通勤者人数过少，建议只保留周末景区游客的问卷样本", "与女生怀疑周末游客不能代表工作日通勤者的逻辑方向完全相反。", "listening_distractor"),
                        ("批评男生抄袭了往届交通规划论文的研究假设，要求彻底更换课题", "neat hypothesis 是客气肯定假设切入点不错，绝非指控学术抄袭。", "tfng_overinference"),
                    ],
                    "though I remain dubious whether... 是高频学术委婉质疑信号，直指周末游客样本无法推及工作日通勤者。",
                    speak_text="That's a neat hypothesis, Ryan, though I remain dubious whether weekend tourists reflect weekday commuters.",
                ),
            },
            {
                "sliceId": "il14_sl2_agreement_polarity",
                "branchTag": "agreement_polarity",
                "badge": "研讨机制 2",
                "headlineZh": "双人共识红榜与假否定陷阱：I couldn't agree more = 100% 极度赞同！",
                "explanationZh": "题干问 `On which point do BOTH students agree right away?` 时，专抓零保留拍板词：`I couldn't agree with you more!`（否定比较级表最高级 = 我再同意不过了！千万别听见 couldn't 当成反对！）、`Spot on!`（一针见血太对了）、`You make a valid argument`（论据极有说服力）、`We're completely on the same page`（看法完全一致）。",
                "formulaText": "I couldn't agree more / Spot on / valid argument = 100% 双人达成共识 (Strongly Agree)",
                "contrastivePair": {
                    "wrongSentence": "Heard 'I couldn't agree with you more, Chloe!' -> marked 'Liam disagrees with Chloe'.",
                    "wrongNoteZh": "一听见助动词 couldn't 就条件反射判为否定，把英语里最高级别的赞同句式完全判反！",
                    "rightSentence": "I couldn't agree with you more, Chloe! Cutting that chapter leaves room for our core data.",
                    "rightNoteZh": "couldn't agree more + 正向补充理由 leaves room for our core data，铁证锁定两人立刻达成强烈共识。",
                    "speakRightText": "I couldn't agree with you more, Chloe! Cutting that chapter leaves room for our core data.",
                },
                "microCheck": make_quick_check(
                    "il14_s2_qc2",
                    "Alice 提议删掉引言里的旧关税史，Tom 立刻接话：'I couldn't agree more—it was dragging the whole chapter down!' 两人对旧关税史的态度是？",
                    "双方当场达成高度一致，决定果断删去拖沓的旧关税史段落",
                    [
                        ("Tom 强烈反对 Alice 的删减提议，坚持保留旧关税史充实文献篇幅", "误把否定比较级习语 I couldn't agree more（再同意不过）听成了反对否定。", "ielts:attitude_reversal"),
                        ("Alice 主张删除旧关税史，但 Tom 犹豫不决希望先请示导师再定夺", "Tom 用 dragging the whole chapter down 主动附议痛批该段拖后腿，毫无犹豫保留。", "listening_distractor"),
                        ("两人一致认为旧关税史是全文最精彩的核心亮点，决定扩写成独立章节", "dragging the whole chapter down 意为拖累整章节奏，与核心亮点完全相反。", "synonym_paraphrase"),
                    ],
                    "I couldn't agree more 是零保留最高级赞同信号，配合 dragging the whole chapter down 印证两人一致同意删除。",
                    speak_text="I couldn't agree more—it was dragging the whole chapter down!",
                ),
            },
            {
                "sliceId": "il14_sl3_tutor_compromise",
                "branchTag": "tutor_compromise",
                "badge": "研讨机制 3",
                "headlineZh": "三人角色声线锚定与导师反问折中拍板：Wouldn't it be wiser to... -> Compromise",
                "explanationZh": "三人对话（Tutor + 男生 + 女生）最怕张冠李戴和半途抢答！导师极少用祈使句命令学生，最爱用反问句 `Wouldn't it be wiser to pilot... first?` 或 `Why don't you meet halfway and narrow it to...?` 提出折中方案；必须耐心听到两名学生回应 `That's a fair call / Let's reach a compromise / Deal!` 才是最终定案。",
                "formulaText": "导师反问 Wouldn't it be wiser to [折中方案 X]? + 学生回应 Fair call / Deal = 最终定案 X",
                "contrastivePair": {
                    "wrongSentence": "Ticked Leo's opening proposal (12 hospitals) before hearing Maya & Dr. Green's pushback.",
                    "wrongNoteZh": "开场第一个人刚抛出宏大初步设想就落笔抢选，没听到后面两轮反驳与缩减到三家诊所的折中定案。",
                    "rightSentence": "Wouldn't it be wiser to pilot a short digital form across three nearby clinics first? Deal!",
                    "rightNoteZh": "耐心听完『宏大初稿 -> 导师/同伴质疑 -> 反问提议小规模试测 -> Deal 拍板』完整四拍闭环。",
                    "speakRightText": "Wouldn't it be wiser to pilot a short digital form across three nearby clinics first? Deal!",
                },
                "microCheck": make_quick_check(
                    "il14_s2_qc3",
                    "三人研讨结尾导师反问：'Instead of trekking across four outer islands in winter gales, wouldn't it be wiser to test your hand-corer on ten estuary plots nearby first?' 学生齐答 'Fair call, Professor!' 最终定下的行动是？",
                    "先在附近十处河口样地小规模试测手动采样器方法",
                    [
                        ("顶着冬季大风按原计划徒步登遍四座外海岛屿采集深层岩芯", "Instead of 明确否决了冬季登四座外岛的高风险原计划。", "ielts:attitude_reversal"),
                        ("向土木工程系借用重型钻探机并雇佣商业无人机航拍潮间带", "录音本句聚焦在附近十处河口样地试测手动取样器，未采纳重型钻机与无人机。", "listening_distractor"),
                        ("取消本周全部户外泥沙采样工作，改为在实验室整理历史文献", "导师建议的是缩减并就近先行试测（test... on ten estuary plots nearby first），而非取消户外采样。", "tfng_overinference"),
                    ],
                    "Wouldn't it be wiser to... 引出导师的务实折中方案，学生以 Fair call 拍板确认先测附近十处河口样地。",
                    speak_text="Instead of trekking across four outer islands in winter gales, wouldn't it be wiser to test your hand-corer on ten estuary plots nearby first? Fair call, Professor!",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il14_we_seminar_attitude",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 3 三人微塑料采样论文指导会：声线绑定与态度反转慢镜头",
            "questionTypeLabel": "3-Speaker Academic Discussion MCQ (Part 3)",
            "contextPassageOrTranscript": "Dr. Evans: Hannah and Marcus, please come in. I've looked over your dissertation plan on urban river microplastics. Marcus, walk me through this fifty-bridge water sampling schedule.\nMarcus: Well, I figured collecting weekly bottles beneath fifty bridges across Greater Manchester would guarantee publishable statistical power, Dr. Evans.\nDr. Evans: I appreciate your rigour, Marcus, yet filtering fifty glass jars every week in one undergraduate lab sounds overly ambitious—lab access is already approved, so equipment isn't the bottleneck, processing hours are.\nHannah: I couldn't agree more with Dr. Evans on the lab workload, Marcus, and I'm dubious about volunteer anglers labelling samples accurately. Wouldn't it be wiser to focus on eight storm-drain outlets after heavy rainfall?\nMarcus: You make a valid argument, Hannah. Let's reach a compromise and monitor eight storm-drain outlets using our own sterile filters.\nDr. Evans: That's far more manageable. Email me that eight-site map and you can start on Monday.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Hannah and Marcus, please come in. I've looked over your dissertation plan on urban river microplastics. Marcus, walk me through this fifty-bridge water sampling schedule.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "B",
                    "text": "Well, I figured collecting weekly bottles beneath fifty bridges across Greater Manchester would guarantee publishable statistical power, Dr. Evans.",
                    "accent": "en-US",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "I appreciate your rigour, Marcus, yet filtering fifty glass jars every week in one undergraduate lab sounds overly ambitious—lab access is already approved, so equipment isn't the bottleneck, processing hours are.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "C",
                    "text": "I couldn't agree more with Dr. Evans on the lab workload, Marcus, and I'm dubious about volunteer anglers labelling samples accurately. Wouldn't it be wiser to focus on eight storm-drain outlets after heavy rainfall?",
                    "accent": "en-AU",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "You make a valid argument, Hannah. Let's reach a compromise and monitor eight storm-drain outlets using our own sterile filters.",
                    "accent": "en-US",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "That's far more manageable. Email me that eight-site map and you can start on Monday.",
                    "accent": "en-GB",
                    "gender": "male",
                },
            ],
            "questionStem": "Q1: Why does Dr. Evans object to Marcus's fifty-bridge plan? | Q2: What sampling method do Hannah and Marcus finally agree to adopt?",
            "answerSummaryZh": "Q1 导师反对原因：并非实验室准入受阻，而是每周过滤 50 瓶水样的处理工时超出了本科周期承受力；Q2 最终折中定案：淘汰志愿者垂钓者采水，一致拍板暴雨后用无菌滤膜监测 8 处雨水排口。",
            "steps": [
                {
                    "stepId": "il14_we_st1",
                    "stepBadge": "第 1 步 · 绑定三人声线并盲听初判",
                    "instructionZh": "先扫读题干锁死三方角色（导师否决瓶颈 vs 两名学生最终折中方案），点击播放键无台词盲听全段指导会，完成下方盲听初判后推进。",
                    "focusHighlights": [
                        {"text": "Dr. Evans object to Marcus's fifty-bridge plan", "role": "subject", "label": "Q1 锁导师真实否决原因"},
                        {"text": "Hannah and Marcus finally agree to adopt", "role": "signal", "label": "Q2 等收尾拍板折中项"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il14_we_st1_qc",
                        "盲听三人论文指导会后，微塑料河水采样方案经历了怎样的决策演变？",
                        "初拟五十座桥被嫌过滤工时太重，最终拍板暴雨后测八处排口",
                        [
                            ("因实验室未获准入否决原方案，改请垂钓志愿者代采贴标水样", "实验室准入早已获批并非瓶颈，且女生明确质疑志愿者贴标准确性。", "ielts:attitude_reversal"),
                            ("导师认可五十座桥样本量，女生主动承担每周过滤五十只瓶子", "导师夸严谨只是礼貌缓冲，转折后即指工时过重，女生也附议减负。", "ielts:attitude_reversal"),
                            ("双方争执不下，导师命令暂停野外采样并改用环境署历史数据", "男生当场认可女生提议并拍板八处雨水排口折中方案，周一实地启动。", "listening_distractor"),
                        ],
                        "追踪宏大初稿、先扬后抑指明工时瓶颈、反问提议八处排口与拍板闭环。",
                    ),
                },
                {
                    "stepId": "il14_we_st2",
                    "stepBadge": "第 2 步 · 盲听穿透导师『先扬后抑』缓冲垫",
                    "instructionZh": "重听前三轮：跳过导师开场的礼貌赞赏缓冲垫，抓住转折连词后的真实阻力，分清“已获批放行项”与真正的耗时瓶颈。",
                    "eliminatedDistractors": [
                        {"label": "实验室准入尚未获批", "trapTypeZh": "反向否定干扰", "reasonZh": "导师明确澄清实验室使用权限早已批出，硬件器材并非制约瓶颈。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il14_we_st2_qc",
                        "根据盲听内容，Dr. Evans 认为 Marcus 五十座桥采样计划不可行的核心瓶颈是什么？",
                        "每周在本科实验室过滤五十瓶水样所需的处理工时过于庞大",
                        [
                            ("学院尚未批准本科生进入微塑料过滤实验室使用无菌设备", "导师明确排除了场地与硬件障碍，指出实验室准入已获批准，问题不在设备。", "listening_distractor"),
                            ("五十座桥梁的样本量在统计学上仍嫌不足，难以达到发表标准", "发表级统计效力是男生的初衷，导师恰恰认为每周五十处摊子铺得太大。", "ielts:attitude_reversal"),
                            ("曼彻斯特市政厅禁止学生在冬季靠近桥梁下方河岸采集水样", "录音全程未提及市政厅河岸禁令，属于典型无中生有干扰。", "tfng_overinference"),
                        ],
                        "导师先扬后抑，指出设备与准入均无障碍，真正卡脖子的是每周在本科实验室过滤五十瓶水样的处理工时。",
                    ),
                },
                {
                    "stepId": "il14_we_st3",
                    "stepBadge": "第 3 步 · 盲听捕捉女生反问提议与双人拍板终局",
                    "instructionZh": "重听后三轮：辨析女生对志愿者垂钓者采样的怀疑态度词，以及她用委婉反问句抛出新方案后男生的认可拍板信号。",
                    "focusHighlights": [
                        {"text": "sampling method", "role": "object", "label": "锁定最终采样方案"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il14_we_st3_qc",
                        "Hannah 与 Marcus 最终达成折中敲定的采样方案是？",
                        "在暴雨过后使用无菌滤膜重点监测八处城市雨水排放口",
                        [
                            ("招募当地志愿者垂钓者协助在五十座桥下同步贴标采集水样", "女生明确表达了对志愿者垂钓者能否准确粘贴样品标签的怀疑态度，当场排除了该做法。", "ielts:attitude_reversal"),
                            ("维持每周五十座桥梁的原计划但将玻璃采样瓶减半送检", "男生已肯定女生的论据站得住脚并放弃五十座桥原计划，改缩为八处排口。", "listening_distractor"),
                            ("暂停全部野外河水采样，改用环境署往年公开水质数据库建模", "两人敲定周一即按八处雨水排口地图实地开测，并非改做纯数据库建模。", "tfng_overinference"),
                        ],
                        "女生用反问句建议暴雨后聚焦八处雨水排口，男生当场表示赞同并拍板用自备无菌滤膜执行该折中方案。",
                    ),
                },
                {
                    "stepId": "il14_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘三人极性信号链",
                    "instructionZh": "对照完整台词，把『先扬后抑否定』『最高级附议』『怀疑排除』『反问折中拍板』四组 Part 3 黄金句式一次刻进耳朵。",
                    "focusHighlights": [
                        {"text": "I appreciate your rigour, Marcus, yet", "role": "signal", "label": "先扬后抑转折刀锋"},
                        {"text": "I couldn't agree more with Dr. Evans", "role": "signal", "label": "最高级 100% 赞同"},
                        {"text": "dubious about volunteer anglers", "role": "verb", "label": "委婉质疑淘汰项"},
                        {"text": "Wouldn't it be wiser to focus on eight storm-drain outlets", "role": "object", "label": "反问引出折中真答案"},
                    ],
                    "takeawayRuleZh": "Part 3 永远别选第一个人抛出的宏大初稿；盯紧 yet 后的瓶颈、dubious 后的弃项，以及 Wouldn't it be wiser to 后的拍板终局。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il14_s3_d1",
                "tierLabel": "locate",
                "branchTag": "polite_reservation",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_6, "stage_4", "L4.6", 1),
                "errorTags": ["ielts:attitude_reversal", "listening_distractor"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.6 cue #1：注意『sounds overly』词尾 /z/ 与 /əʊ/ 辅元连读，『yet』转折后评价词重读亮出委婉否定态度！",
                    "speakText": "I see your point, Leo, yet interviewing twelve hospitals sounds overly ambitious unless we narrow our focus.",
                    "template": "I see your point, Leo, yet interviewing twelve hospitals sounds overly [0] unless we [1] our focus.",
                    "expectedWords": ["ambitious", "narrow"],
                },
            },
            {
                "drillId": "il14_s3_d2",
                "tierLabel": "locate",
                "branchTag": "agreement_polarity",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_6, "stage_4", "L4.6", 2),
                "errorTags": ["synonym_paraphrase", "double_consonant"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.6 cue #2：『make a』连读为 /meɪkə/，听准第一空词尾浊塞音 /d/ 与 argument 的连音分界及第二空双写 pp 拍板动词！",
                    "speakText": "You make a valid argument, Maya, so I happily approve your revised questionnaire.",
                    "template": "You make a [0] argument, Maya, so I happily [1] your revised questionnaire.",
                    "expectedWords": ["valid", "approve"],
                },
            },
            {
                "drillId": "il14_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "tutor_compromise",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_6, "stage_4", "L4.6", 3),
                "errorTags": ["double_consonant", "listening_wordlimit"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.6 cue #3：空前有修饰语 their revised、空后接介词 on，锁定单数可数调研工具高频词（注意中间双写 nn）！",
                    "contextBefore": "Both students agreed to pilot their revised ",
                    "contextAfter": " on twenty clinic patients first.",
                    "answers": ["questionnaire"],
                    "speakText": "Both students agreed to pilot their revised questionnaire on twenty clinic patients first.",
                },
            },
            {
                "drillId": "il14_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "polite_reservation",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_6, "stage_4", "L4.6", 4),
                "errorTags": ["ielts:attitude_reversal", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人开题指导研讨单选（医院轮班疲劳问卷调研 · L4.6 cue #4）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Come in, Leo and Maya. I've read your draft proposal on hospital shift fatigue. Leo, tell me about this twelve-hospital postal survey.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "I thought mailing fifty-item paper booklets to twelve regional teaching wards would give us an impressive dataset for publication, Dr. Green.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "I admire your thoroughness, Leo, yet coding hundreds of paper booklets in a six-week term sounds rather ambitious—ethics clearance alone went fine last month, so paperwork isn't the hurdle, time is.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "C",
                            "text": "I'm not entirely convinced by postal booklets either, Leo, and I'm dubious about telephone calls waking retired nurses. Wouldn't it be wiser to run a short digital form at three neighbourhood clinics?",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "You make a valid point, Maya—let's reach a compromise and narrow our survey to three nearby clinics using tablets.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Much more realistic. Send me that revised clinic sheet and I'll sign off right away.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il14_s3_d4_q1",
                            "What is Dr. Green's attitude toward Leo's plan to survey twelve hospitals?",
                            "She considers the proposed scale unrealistic within a six-week term.",
                            [
                                ("She praises the broad twelve-hospital sample as ideal for publication.", "误把前半句礼貌缓冲 I admire your thoroughness 当成赞同，且 ideal for publication 是 Leo 自己的设想。", "ielts:attitude_reversal"),
                                ("She worries regional hospital managers will refuse ethics clearance.", "导师明确排除伦理审批障碍：ethics clearance alone went fine last month, so paperwork isn't the hurdle。", "listening_distractor"),
                            ],
                            "识别英式先扬后抑『I admire your thoroughness, Leo, yet... in a six-week term sounds rather ambitious』（时间不够、规模过大不切实际）。",
                            slot_index=2,
                        ),
                        make_mcq_question(
                            "il14_s3_d4_q2",
                            "What compromise do Leo and Maya finally agree on for data collection?",
                            "Distributing a short digital form across three neighbourhood clinics.",
                            [
                                ("Conducting thirty-minute telephone interviews with retired ward nurses.", "Maya 用 I'm dubious about telephone calls waking retired nurses 明确否决了电话访谈退休护士。", "ielts:attitude_reversal"),
                                ("Mailing printed fifty-item booklets to twelve regional teaching wards.", "邮寄五十题纸质手册是开场被导师与 Maya 双双否决的原始初稿方案。", "listening_distractor"),
                            ],
                            "Maya 反问提议 run a short digital form at three neighbourhood clinics，Leo 以 valid point + reach a compromise 拍板定案。",
                            slot_index=0,
                        ),
                    ],
                },
            },
            {
                "drillId": "il14_s3_d5",
                "tierLabel": "transform",
                "branchTag": "agreement_polarity",
                "errorTags": ["ielts:attitude_reversal", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人语音学课题研讨（方言录音样本筛选共识与保留意见）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Sienna and Caleb, let's check your dialect recording corpus. Have you decided whether to include scripted radio newsreaders?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Honestly, Dr. Walsh, newsreaders rehearse standard pronunciation so heavily that they mask natural vowel shifts—we ought to drop scripted broadcasts completely.",
                            "accent": "en-AU",
                            "gender": "female",
                        },
                        {
                            "speaker": "C",
                            "text": "I couldn't agree with you more, Sienna! Spontaneous café conversations are far richer, though I'm not entirely convinced noisy espresso machines won't ruin our acoustic sound charts.",
                            "accent": "en-US",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Caleb raises a fair technical concern about background clatter. Why don't you record spontaneous pairs inside quiet community library rooms instead?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il14_s3_d5_q1",
                            "On which point do Sienna and Caleb express immediate, unreserved agreement?",
                            "Excluding scripted radio newsreaders from their dialect corpus",
                            [
                                ("Recording spontaneous interviews inside busy high-street cafés", "Caleb 虽认可自然对话丰富，但紧接着用 I'm not entirely convinced 质疑咖啡机噪音会毁掉声谱图。", "ielts:attitude_reversal"),
                                ("Training newsreaders to imitate regional vowel shifts in studios", "两人一致决定彻底剔除播音员语料（drop scripted broadcasts completely），而非训练播音员模仿方言。", "listening_distractor"),
                                ("Using acoustic software to strip espresso noise from café tapes", "Caleb 担心咖啡机噪音破坏声谱图，随后导师建议改去安静社区图书馆录制，并未决定用软件降噪。", "tfng_overinference"),
                            ],
                            "Sienna 提议 drop scripted broadcasts completely，Caleb 立刻回应最高级赞同 I couldn't agree with you more, Sienna!，锁定剔除播音员语料。",
                        )
                    ],
                },
            },
            {
                "drillId": "il14_s3_d6",
                "tierLabel": "transform",
                "branchTag": "tutor_compromise",
                "errorTags": ["ielts:speaker_confusion", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人考古陶器报告复盘（导师反馈与折中验证方案）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Toby, Freya, I've reviewed your bronze-age pottery chapter. Your kiln temperature charts are crystal clear, though attributing every glazed shard to overseas trade feels a bit of a stretch.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Well, should we send fifty shards for chemical isotope testing in Zurich then, Professor Hart?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Zurich lab fees would wipe out our departmental grant in an afternoon, Toby!",
                            "accent": "en-AU",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Right, Freya's spot on about the budget. Wouldn't it be wiser to compare thin-section clay slides of six representative shards under our own geology microscope first?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "That's a sensible compromise—six thin-section slides in geology tomorrow!",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il14_s3_d6_q1",
                            "What next step does Professor Hart persuade the students to take?",
                            "Inspecting six clay thin-sections under the geology microscope",
                            [
                                ("Shipping fifty glazed pottery shards to Zurich for isotope analysis", "苏黎世送检是 Toby 的冲动提议，当场被 Freya 和导师因经费耗尽（wipe out our grant）联手否决。", "listening_distractor"),
                                ("Redrawing their kiln temperature charts to make the trends clearer", "导师开场明确表扬 Your kiln temperature charts are crystal clear，无需重绘窑温图表。", "ielts:attitude_reversal"),
                                ("Removing all discussion of overseas trade routes from the chapter", "导师仅委婉指出把『每一片』陶片都归因海外贸易略显牵强（a bit of a stretch），建议显微镜抽检而非全删。", "tfng_overinference"),
                            ],
                            "导师附议经费限制后用反问句 Wouldn't it be wiser to compare thin-section clay slides of six representative shards... 提议，Toby 以 sensible compromise 拍板。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il14_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "tutor_compromise",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_6, "stage_4", "L4.6", 5),
                "errorTags": ["ielts:attitude_reversal", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人文献与采样研讨实战（沿海盐沼碳汇调研 · L4.6 cue #5）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Liam, Chloe, let's review your coastal salt-marsh carbon report before Saturday's tide window. How is the literature chapter shaping up?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Honestly, Professor Clark, our draft feels dragged down by four pages on nineteenth-century shipping tariffs—I think we should cut that historical section altogether.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "I couldn't agree with you more, Chloe! Removing it leaves room for our core carbon data. Should we hire a commercial drone crew or trek across all four outer harbour islands this weekend?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Hold on—hiring commercial drones will blow your travel allowance, and four outer islands in winter gales is asking for trouble. Wouldn't it be wiser to pilot your hand-corer method on ten accessible estuary plots nearby first?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "That's a fair call, Professor. If the ten estuary cores calibrate cleanly on Friday, we won't need engineering's heavy rig either.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Deal—ten local estuary plots first thing tomorrow morning!",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il14_s4_d1_q1",
                            "On which point do Liam and Chloe strongly agree right away?",
                            "Cutting the nineteenth-century shipping section from their draft.",
                            [
                                ("Hiring a commercial drone firm to photograph high-tide mudflats.", "雇商业无人机只是 Liam 单方面抛出的询问，紧接着被导师以超支（blow your travel allowance）否决。", "listening_distractor"),
                                ("Borrowing deep sediment corers from the civil engineering faculty.", "Chloe 在结尾明确说若十处河口样芯校准顺利就不需要借工程系重型钻机（won't need engineering's heavy rig）。", "ielts:attitude_reversal"),
                            ],
                            "Chloe 提议删掉十九世纪航运关税章节，Liam 立刻回应最高级赞同 I couldn't agree with you more, Chloe!，精准命中第 3 项。",
                            slot_index=2,
                        ),
                        make_mcq_question(
                            "il14_s4_d1_q2",
                            "What action does Professor Clark persuade the students to take before Saturday?",
                            "Testing their soil corer method on ten nearby estuary plots first.",
                            [
                                ("Submitting their unedited raw spreadsheet to the national archive.", "对话全程围绕文献删减与周五河口采样预试验展开，从未提及提交未编辑表格至国家档案馆。", "tfng_overinference"),
                                ("Expanding their winter fieldwork across four outer harbour islands.", "冬季登四座外岛被导师斥为 asking for trouble（自找麻烦），属于被当场否决的冒险提议。", "ielts:attitude_reversal"),
                            ],
                            "导师否决无人机与外岛方案后反问 Wouldn't it be wiser to pilot your hand-corer method on ten accessible estuary plots nearby first?，两人以 fair call / Deal 拍板。",
                            slot_index=0,
                        ),
                    ],
                },
            },
            {
                "drillId": "il14_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "polite_reservation",
                "errorTags": ["ielts:attitude_reversal", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 三人教育心理学研讨迁移验（课堂双语绘本干预实验评估）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Harper and David, before you print the parent letters, tell me how you're measuring vocabulary retention in your bilingual storybook study.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "I wanted teachers to grade each five-year-old on a forty-word written spelling sheet every Friday afternoon, Dr. Patel.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Well, weekly scores look tidy on a spreadsheet, David, but asking five-year-olds to sit forty-word spelling tests on Friday afternoons is bound to measure exhaustion rather than comprehension!",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Harper's hit the nail on the head, David. Picture-pointing games take five minutes per child and avoid literacy fatigue altogether.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il14_s4_d2_q1",
                            "What reservation does Harper express about David's proposed Friday assessment?",
                            "Friday tests on young children measure tiredness rather than word recall",
                            [
                                ("Weekly spreadsheet scores would be too messy for statistical comparison", "Harper 先让步承认 weekly scores look tidy on a spreadsheet（表格看起来很整洁），并非嫌数据杂乱。", "ielts:attitude_reversal"),
                                ("Primary teachers might refuse to distribute parent consent letters on time", "家长知情信只是导师开场的时间背景词，Harper 并未质疑教师拒发家长信。", "listening_distractor"),
                                ("Five-minute picture-pointing games fail to capture long-term word retention", "五分钟指图游戏是导师随后肯定推荐的零疲劳替代方案，而非 Harper 批评的对象。", "ielts:speaker_confusion"),
                            ],
                            "Harper 用 Well... look tidy..., but... 先扬后抑，指出让五岁幼儿周五下午考四十词听写测出的是疲惫（exhaustion）而非理解力，导师以 hit the nail on the head 高度赞同。",
                        )
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il14_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 英式委婉否定识别律：礼貌夸奖是垫子，yet/but 后才是真态度",
                "coreFormula": "I admire/see your point + yet/but + overly ambitious / dubious / a bit of a stretch = 明确否决",
                "pitfallSummaryZh": "切勿听见前半句 thorough / neat idea / in theory 就抢选赞同项；英式学术研讨凡带先扬后抑框架，100% 以转折词后的瓶颈裁决为准。",
                "remediationRoute": {
                    "unitId": "IL14",
                    "atomId": "atom:ielts:listening_il14",
                    "stageIndex": 2,
                    "sliceId": "il14_sl1_polite_reservation",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL14&stage=2",
                    "labelZh": "回看 IL14 英式先扬后抑委婉质疑机制",
                },
                "variants": [
                    make_variant(
                        "il14_dep1_v1",
                        "导师评价学生方案：'I admire your ambition, Sam, yet interviewing forty surgeons during winter flu season sounds rather unrealistic.' 导师的态度是？",
                        "认为冬季流感高峰期访谈四十名外科医生的规模不切实际，必须缩减",
                        [
                            ("赞赏学生选题立意高远，鼓励按四十名外科医生的原定名单立即预约", "错把前半句礼貌缓冲 I admire your ambition 当作批准，忽略了 yet... sounds rather unrealistic。", "ielts:attitude_reversal"),
                            ("建议将访谈对象全部更换为急诊室夜班实习护士以凑足四十人样本", "录音根本未提及改访急诊夜班护士，属于无根据脑补干扰。", "tfng_overinference"),
                            ("认为四十名医生的样本量过小，要求扩充至全市所有综合教学医院", "导师嫌冬季访谈四十人都已 unrealistic（难以实现），绝非嫌样本过小要求扩充。", "ielts:attitude_reversal"),
                        ],
                        "I admire..., yet... sounds rather unrealistic 是典型英式委婉否决，直指流感季访谈四十名外科医生不可行。",
                        speak_text="I admire your ambition, Sam, yet interviewing forty surgeons during winter flu season sounds rather unrealistic.",
                        example_sentence="Surveying twelve hospitals in one month sounds overly ambitious.",
                        example_zh="在一个月内调研十二家医院听起来过于激进、不切实际。",
                    ),
                    make_variant(
                        "il14_dep1_v2",
                        "同伴回应：'Well, postal surveys save travel money, Nina, though I remain dubious whether busy commuters will mail paper forms back.' 同伴的核心顾虑是？",
                        "怀疑忙碌的通勤族回寄纸质问卷的回收率过低",
                        [
                            ("认为邮寄纸质问卷的邮资成本比实地出差调研还要高昂得多", "同伴前半句已认可 postal surveys save travel money（能省差旅费），并非嫌邮资贵。", "ielts:attitude_reversal"),
                            ("完全赞成采用邮寄纸质问卷以节省课题组捉襟见肘的差旅预算", "忽略了 though I remain dubious whether... 转折后的核心怀疑态度。", "ielts:attitude_reversal"),
                            ("担心打印店无法在本周五之前印完五百份通勤调查纸质表格", "原文未涉及打印店交货工期，核心质疑点在于通勤者是否愿意寄回。", "listening_distractor"),
                        ],
                        "Well... save travel money 是让步铺垫，though I remain dubious whether... 亮出对纸质问卷回寄率的真实怀疑。",
                        speak_text="Well, postal surveys save travel money, Nina, though I remain dubious whether busy commuters will mail paper forms back.",
                        example_sentence="Maya remained dubious about conducting late-evening telephone interviews.",
                        example_zh="玛雅对开展晚间电话访谈仍持怀疑态度。",
                    ),
                    make_variant(
                        "il14_dep1_v3",
                        "导师说：'Linking all coastal erosion to tourist footpaths feels a bit of a stretch without wave-gauge records.' 导师认为该结论？",
                        "缺乏波浪监测数据支撑，把侵蚀全归咎于游客步道显得牵强武断",
                        [
                            ("证据链完整扎实，已经可以作为毕业论文的核心论点直接提交", "a bit of a stretch 意为『牵强、夸大推论』，绝非称赞证据链扎实。", "synonym_paraphrase"),
                            ("应当立即封闭所有海滨游客步道以阻止海岸线在冬季继续坍塌", "导师是在点评学生论文归因逻辑牵强，并未下达封闭步道的行政建议。", "tfng_overinference"),
                            ("完全无需补充波浪监测仪历史记录，仅靠步道照片即可定论", "与 without wave-gauge records（缺乏波浪仪记录支撑）的批评前提彻底相反。", "listening_distractor"),
                        ],
                        "feels a bit of a stretch 是高频英式学术保留短语，意为『推论过度牵强、证据不足』。",
                        speak_text="Linking all coastal erosion to tourist footpaths feels a bit of a stretch without wave-gauge records.",
                        example_sentence="Attributing every glazed shard to foreign trade feels a bit of a stretch.",
                        example_zh="把每一片釉陶残片都归因于海外贸易显得有些牵强。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il14_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 极性拍板铁律：否定比较级表最高赞同，反问句引出最终折中定案",
                "coreFormula": "I couldn't agree more / hit the nail on the head = 100% 赞同 | Wouldn't it be wiser to X? + Deal/Fair call = 定案 X",
                "pitfallSummaryZh": "千万别把 I couldn't agree more 里的 couldn't 当成否定；三人对话必须耐心听到最后一句 Fair call / Deal / reach a compromise 再选终局行动。",
                "remediationRoute": {
                    "unitId": "IL14",
                    "atomId": "atom:ielts:listening_il14",
                    "stageIndex": 2,
                    "sliceId": "il14_sl2_agreement_polarity",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL14&stage=2",
                    "labelZh": "回看 IL14 最高级赞同与导师反问折中机制",
                },
                "variants": [
                    make_variant(
                        "il14_dep2_v1",
                        "讨论文献综述时女生建议删去附录里的旧税表，男生答：'I couldn't agree with you more—it only distracts from our main thesis!' 男生的态度是？",
                        "百分之百赞同女生提议，认为旧税表确实分散了核心论点注意力",
                        [
                            ("坚决反对删去旧税表，认为没有旧税表就无法支撑全文核心论点", "掉入假否定陷阱：I couldn't agree more 是最高级肯定（再同意不过了），绝非反对。", "ielts:attitude_reversal"),
                            ("态度模棱两可，建议把旧税表暂时保留到导师审阅初稿后再决定", "男生不仅说 couldn't agree more，还补刀 it only distracts，态度斩钉截铁毫无保留。", "listening_distractor"),
                            ("同意保留旧税表但建议将其从附录移至第一章正文开篇重点分析", "两人达成一致的是删去分散注意力的旧税表，而非前移至正文第一章。", "listening_distractor"),
                        ],
                        "否定比较级 I couldn't agree with you more 等于 100% 强烈赞同，后半句 distracts from our main thesis 进一步佐证。",
                        speak_text="I couldn't agree with you more—it only distracts from our main thesis!",
                        example_sentence="I couldn't agree with you more about narrowing our focus to three clinics.",
                        example_zh="我完全赞同我们应该把研究重点缩小到三家诊所。",
                    ),
                    make_variant(
                        "il14_dep2_v2",
                        "导师听完争执后说：'Wouldn't it be wiser to pilot your questionnaire on fifteen hostel guests before printing five hundred copies?' 两名学生答 'Fair call!' 最终决定是？",
                        "暂缓大批量印刷，先找十五名青旅住客小规模试测问卷",
                        [
                            ("立即联系印刷厂加急印制五百份纸质问卷发往全市青年旅舍", "before printing five hundred copies 明确暂缓了五百份大批量盲目印刷。", "ielts:tense_polarity"),
                            ("彻底放弃问卷调查法，改对十五名青旅店长开展深度半结构访谈", "导师建议的是 pilot your questionnaire（小范围试测问卷），并未放弃问卷改做店长访谈。", "listening_distractor"),
                            ("因两人对印刷数量争执不下，决定将开题报告延期到下学期重审", "学生已齐声回应 Fair call 采纳导师折中建议，并未延期开题。", "tfng_overinference"),
                        ],
                        "Wouldn't it be wiser to pilot... first? 是导师经典折中引导反问，Fair call 确认采纳十五人预测试。",
                        speak_text="Wouldn't it be wiser to pilot your questionnaire on fifteen hostel guests before printing five hundred copies? Fair call!",
                        example_sentence="Both students agreed to pilot their revised questionnaire on twenty patients first.",
                        example_zh="两名学生一致同意先在二十名患者身上试测修改后的问卷。",
                    ),
                    make_variant(
                        "il14_dep2_v3",
                        "女生指出样本偏差后，导师说：'Grace has hit the nail on the head, Owen—self-selected online polls skew heavily toward dissatisfied users.' 导师的意思是？",
                        "完全赞同 Grace 的精准批评，确认自愿网调会严重偏向不满用户",
                        [
                            ("批评 Grace 的观点过于偏激，认为线上自愿投票最能代表沉默大多数", "hit the nail on the head 意为『一针见血、说得太准了』，是极高赞同而非批评偏激。", "synonym_paraphrase"),
                            ("要求 Owen 继续扩大线上自愿投票规模以抵消不满用户的负面偏差", "导师指出自选网调存在结构性偏差（skew heavily），意在否定该方法而非扩大规模。", "ielts:attitude_reversal"),
                            ("认为只有对服务非常满意的忠实用户才会花时间填写线上自愿问卷", "与 skew heavily toward dissatisfied users（严重偏向不满用户）的极性完全相反。", "listening_distractor"),
                        ],
                        "习语 hit the nail on the head 表示『一语中的、完全正确』，导师全力支持 Grace 对网调偏差的判断。",
                        speak_text="Grace has hit the nail on the head, Owen—self-selected online polls skew heavily toward dissatisfied users.",
                        example_sentence="Harper hit the nail on the head regarding Friday afternoon testing fatigue.",
                        example_zh="哈珀一针见血地点出了周五下午测试引发的疲劳偏差问题。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_PART34_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL15 — Part 4 学术独白（一）：小标题路标词空降、转折预警与词性单复数预判 (L4.7)
# =============================================================================
UNIT_IL15: Dict[str, Any] = {
    "unitId": "IL15",
    "atomId": "atom:ielts:listening_il15",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 15,
    "code": "IL15",
    "titleZh": "Part 4 学术独白（一）：小标题路标词空降、转折预警与词性单复数预判",
    "subtitleZh": "掌握四分钟无停顿讲座加粗小标题空降（Turning now to...）、答案前 3 秒红灯预警词及无冠词复数/不可数自然名词双保险",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.7"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Part 4 中间只要有一道空没听清走神两秒，后面七八道题就像雪崩一样全跟丢？",
        "scenarioContextZh": "Part 4 是长达四五分钟一播到底、中途零暂停的大学学术讲座！如果你死盯已经滑过去的 Q32 回忆生词，就会漏听教授慢速报出的小标题换行口令 Turning now to...，导致整页笔记彻底失位。",
        "contrastivePair": {
            "wrongSentence": "Stuck guessing Q32 -> missed 'Turning now to coastal threats' -> lost Q33 to Q38.",
            "wrongNoteZh": "为 1 道已过期的空格恋战走神，错过加粗小标题换行路标，造成多米诺骨牌式连续漏题。",
            "rightSentence": "Turning now to coastal threats, removing mangroves accelerates shoreline erosion.",
            "rightNoteZh": "视线永远挂着下一个加粗小标题（Coastal threats），听到 Turning now to 笔尖立刻空降就位，且锁死不可数名词 erosion 零复数。",
            "speakRightText": "Turning now to coastal threats, removing mangroves accelerates shoreline erosion.",
        },
        "cognitiveInsightZh": "满分拿下 Part 4 笔记填空靠三重防线：① 播音前用空前冠词/修饰语标好每空『词性+单复数槽位』（a/an 锁单数，无冠词可数泛指预判 -s）；② 视线挂住加粗小标题，靠 Turning now to / Moving on to 强制换行校准；③ 听见 However, a major drawback / By contrast 屏息抓后 3 秒核心实词。",
        "entryQuickCheck": make_quick_check(
            "il15_s1_qc",
            "做 Part 4 笔记时你在第 33 空没听清，突然听到教授放慢语速说：'Moving on to how desert beetles harvest fog...'，此刻唯一正确的考场动作是？",
            "立即放弃旧空纠结，笔尖直接空降到新小标题下方待命",
            [
                ("趁教授刚切换话题语速较慢，赶紧低头花十秒钟把第 33 空的拼写憋出来", "低头回忆旧题十秒必然漏掉新小标题下的首道送分空，导致连续错位崩盘。", "ielts:signpost_miss"),
                ("把刚刚听到的 beetles 直接填进第 33 空，因为第 33 空肯定还没播完", "Moving on to 是明确的段落切换路标，证明上一板块（含第 33 空）已彻底翻篇。", "ielts:signpost_miss"),
                ("暂停做笔记，先把整页试卷剩余六个空的中文意思从头到尾默译一遍", "播音途中通读翻译剩余题干会完全切断听觉追踪，读题预判只能在播音前完成。", "slow_reflex"),
            ],
            "Moving on to... 是教授切入下一加粗小标题的法定路标口令，必须立刻弃旧保新空降到新标题首空。",
            speak_text="Moving on to how desert beetles harvest fog, let us examine the microscopic ridges on their shells.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il15_sl1_subheading_signpost",
                "branchTag": "subheading_signposts",
                "badge": "独白机制 1",
                "headlineZh": "无停顿防跟丢护身符：加粗层级小标题 + 换行路标口令",
                "explanationZh": "Part 4 卷面一定印有 3~4 个加粗层级小标题（如 **Historical Background** / **Coastal Threats** / **Future Applications**）。教授每次跨入新板块都会降低语速并拉长停顿念出宏观路标：`Turning now to...`、`Moving on to our second category...`、`Having examined X, let's look at Y`。把它当成你的 GPS 强制复位桩！",
                "formulaText": "视线双挂 [当前空 + 下一加粗小标题] -> 听到 Turning now to / Moving on to 笔尖瞬移换行",
                "contrastivePair": {
                    "wrongSentence": "Read only Q31 in preview -> had no idea when the speaker shifted to 'Mesh Durability'.",
                    "wrongNoteZh": "读题期只看前两空不扫加粗小标题，导致教授报出章节切换路标时无法在卷面定位。",
                    "rightSentence": "Having reviewed water yield, let us move on to mesh durability in coastal gales.",
                    "rightNoteZh": "Having reviewed X（宣告旧节结束）+ move on to mesh durability（精准对齐卷面加粗小标题）。",
                    "speakRightText": "Having reviewed water yield, let us move on to mesh durability in coastal gales.",
                },
                "microCheck": make_quick_check(
                    "il15_s2_qc1",
                    "讲座录音说：'So much for nineteenth-century mining tools. Turning finally to ecological recovery, native mosses recolonised the quarry floor.' 这句话标志着？",
                    "教授已收束采矿工具板块，正式切入生态恢复终章小标题",
                    [
                        ("教授准备回头补充十九世纪采矿工具中遗漏的最后一道细节填空", "So much for... 意为『关于……就讲到这里』，明确宣告采矿工具章节已经彻底结束。", "ielts:signpost_miss"),
                        ("教授认为生态恢复话题无关紧要，决定略过该标题直接结束整场讲座", "Turning finally to 引出的是讲座最后一个重点章节及其首条答案信息（native mosses），绝非略过不讲。", "listening_distractor"),
                        ("卷面采矿工具标题下的空格应该填入苔藓（mosses）这一植物名词", "mosses 出现在 Turning finally to 新章节路标之后，归属生态恢复板块而非上一板块。", "ielts:signpost_miss"),
                    ],
                    "So much for X（收束上一节）+ Turning finally to Y（开启最后一节小标题）是最清晰的跨段空降组合信号。",
                    speak_text="So much for nineteenth-century mining tools. Turning finally to ecological recovery, native mosses recolonised the quarry floor.",
                ),
            },
            {
                "sliceId": "il15_sl2_alert_markers",
                "branchTag": "transition_alerts",
                "badge": "独白机制 2",
                "headlineZh": "答案出膛前 3 秒红灯预警：Drawback / By contrast / Consequently",
                "explanationZh": "教授中间铺垫的学术背景例句无需逐词听懂，但遇到三类逻辑路标必须立刻竖起耳朵抓后 3 秒核心实词：① 卷面印 `Problem / Limitation:` ⇄ 录音念 `However, a major drawback / fatal flaw is...`；② 卷面上下对比两类对象 ⇄ 录音念 `By contrast / Whereas...`；③ 卷面印 `Impact / Outcome:` ⇄ 录音念 `Consequently / leading to...`。",
                "formulaText": "卷面 Problem ⇄ However, a major drawback | 卷面对比行 ⇄ By contrast | 卷面 Result ⇄ Consequently",
                "contrastivePair": {
                    "wrongSentence": "Note: 'Seawall limitation: fails to keep soil ____' -> zoned out during 'By contrast...'",
                    "wrongNoteZh": "没把卷面的对比行结构与耳机里的 By contrast 预警词挂钩，等反应过来答案词 moisture 已滑过。",
                    "rightSentence": "By contrast, concrete seawalls reflect wave energy and fail to retain soil moisture.",
                    "rightNoteZh": "一听见 By contrast 立即锁定对比行，fail to retain 同义对齐 fails to keep，稳稳擒住 moisture。",
                    "speakRightText": "By contrast, concrete seawalls reflect wave energy and fail to retain soil moisture.",
                },
                "microCheck": make_quick_check(
                    "il15_s2_qc2",
                    "卷面笔记印着 ' Artificial reefs — Main disadvantage: storms scatter light ____ over young coral.'，听到哪句录音预警时说明答案即将在 2 秒内蹦出？",
                    "However, a major drawback is that storms scatter light sediment over the reef.",
                    [
                        ("To begin with, steel reef frames attract juvenile snapper within a fortnight.", "To begin with 讲的是人工鱼礁初期吸引鱼群的优势（advantage），尚未进入 disadvantage 槽位。", "ielts:signpost_miss"),
                        ("Historically, coastal fishermen built bamboo shelters along shallow tropical bays.", "Historically 属于开篇历史渊源背景铺垫，与风暴覆盖珊瑚的核心弊端无关。", "listening_distractor"),
                        ("Furthermore, local diving clubs helped fund three concrete reef domes last May.", "Furthermore 递进补充的是潜水俱乐部的资金支持，并非 Main disadvantage 对应的转折预警。", "ielts:signpost_miss"),
                    ],
                    "However, a major drawback is... 精准同义唤醒卷面的 Main disadvantage:，紧随其后的 sediment 即为填空靶心。",
                    speak_text="However, a major drawback is that storms scatter light sediment over the reef.",
                ),
            },
            {
                "sliceId": "il15_sl3_pos_number_guard",
                "branchTag": "pos_plural_guard",
                "badge": "独白机制 3",
                "headlineZh": "词性搭配槽位预判与『无冠词复数 vs 四大不可数自然词』双保险",
                "explanationZh": "Part 4 八成空格填名词，连读中词尾 -s 极易被后词吞没：① 空前有 a / an / each 锁单数；无冠词修饰且填可数名词泛指（如 predator / trench），必须补齐 -s；② 地质生态四大高频不可数词 erosion、sediment、moisture、wildlife 永远零复数！",
                "formulaText": "无 a/an + 可数名词泛指 -> 必补复数 -s (predators) | erosion / sediment / moisture / wildlife -> 严禁加 -s",
                "contrastivePair": {
                    "wrongSentence": "...the arrival of introduced predator such as rats / accelerates shoreline erosions",
                    "wrongNoteZh": "可数名词 predator 空前无冠词却漏掉复数 -s（且后文 such as rats and cats 明示复数！）；不可数词 erosion 却画蛇添足加了 s。",
                    "rightSentence": "Introduced predators threatened island birds, while tree loss worsened soil erosion.",
                    "rightNoteZh": "无冠词可数泛指填 predators；不可数自然过程填 erosion，语法与听音双重严丝合缝。",
                    "speakRightText": "Introduced predators threatened island birds, while tree loss worsened soil erosion.",
                },
                "microCheck": make_quick_check(
                    "il15_s2_qc3",
                    "检查 Part 4 笔记两处空格：'(1) Peat bogs store vast amounts of winter ____.' 与 '(2) Farmers dug narrow drainage ____ across the moor.'（ONE WORD ONLY），语法与拼写完全正确的是？",
                    "(1) moisture / (2) trenches",
                    [
                        ("(1) moistures / (2) trench", "两处全反：moisture 为不可数名词严禁加 -s；可数名词 trench 空前无冠词泛指多条排水沟，单数裸奔语法错误。", "plural_omission"),
                        ("(1) moisture / (2) trench", "第 (2) 空 drainage ____ 前无不定冠词 a，单数可数名词 trench 不能裸奔，漏听了复数音节 -es。", "plural_omission"),
                        ("(1) moistures / (2) trenches", "第 (1) 空 moisture（水分/湿气）是经典不可数自然名词，绝对不能加复数词尾 -s。", "listening_wordlimit"),
                    ],
                    "moisture 不可数保持原形；无冠词修饰的可数名词沟渠泛指必须用复数形式 trenches。",
                    speak_text="Peat bogs store vast amounts of winter moisture, whereas nineteenth-century farmers dug narrow drainage trenches across the moor.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il15_we_kelp_lecture",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 4 塔斯马尼亚海藻林生态修复讲座：路标空降与单复数双保险慢镜头",
            "questionTypeLabel": "Academic Lecture Note Completion (ONE WORD ONLY)",
            "contextPassageOrTranscript": "Lecturer: Good morning. Today we examine giant kelp forest restoration along Tasmania's east coast. Having outlined historical kelp decline, let's turn first to coastal protection. Dense underwater kelp fronds act as flexible barriers that slow incoming swells and reduce cliff erosion during winter gales. However, a major drawback for newly planted kelp beds is overgrazing by spiny sea urchins—once warm currents arrive, migrating predators such as rock lobsters disappear, allowing urchins to strip young kelp bare. Moving finally to substrate engineering, marine biologists now anchor biodegradable jute ropes onto shifting seabed sediment so kelp spores can grip firmly before autumn storms hit.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Good morning. Today we examine giant kelp forest restoration along Tasmania's east coast. Having outlined historical kelp decline, let's turn first to coastal protection.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "A",
                    "text": "Dense underwater kelp fronds act as flexible barriers that slow incoming swells and reduce cliff erosion during winter gales.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "A",
                    "text": "However, a major drawback for newly planted kelp beds is overgrazing by spiny sea urchins—once warm currents arrive, migrating predators such as rock lobsters disappear, allowing urchins to strip young kelp bare.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "A",
                    "text": "Moving finally to substrate engineering, marine biologists now anchor biodegradable jute ropes onto shifting seabed sediment so kelp spores can grip firmly before autumn storms hit.",
                    "accent": "en-GB",
                    "gender": "female",
                },
            ],
            "questionStem": "Tasmanian Kelp Restoration — Coastal Protection: slows swells & cuts cliff (1) ____ | Main Problem: warm currents drive away natural (2) ____ (e.g. rock lobsters) | Substrate Engineering: jute ropes anchored onto loose seabed (3) ____",
            "answerSummaryZh": "(1) erosion（turn first to coastal protection 路标定位，不可数自然名词绝不加 s）；(2) predators（However, a major drawback 红灯定位，空前无 a/an 且后接复数谓语 disappear 与 rock lobsters，必填复数 -s）；(3) sediment（Moving finally to substrate engineering 换行空降，不可数海底沉积物零复数）。",
            "steps": [
                {
                    "stepId": "il15_we_st1",
                    "stepBadge": "第 1 步 · 标小标题槽位并盲听初判",
                    "instructionZh": "先圈出三个加粗章节锚点及第 (2) 空后复数举例提示，点击播放键无台词盲听整段讲座，完成下方盲听初判后继续。",
                    "focusHighlights": [
                        {"text": "Coastal Protection", "role": "signal", "label": "小标题锚点 1"},
                        {"text": "Main Problem", "role": "signal", "label": "转折红灯预警槽"},
                        {"text": "(e.g. rock lobsters)", "role": "modifier", "label": "复数举例锁定第(2)空复数"},
                        {"text": "Substrate Engineering", "role": "signal", "label": "终章小标题空降桩"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il15_we_st1_qc",
                        "盲听海藻林讲座后，主讲人围绕护岸、威胁与基底工程依次讲了什么？",
                        "减缓海浪削减悬崖侵蚀；暖流驱走天敌致海胆泛滥；麻绳锚泥沙",
                        [
                            ("海藻加快悬崖风化；冷水带来岩龙虾啃幼藻；钢索钉入花岗岩", "悬崖侵蚀是被减缓，啃海藻的是海胆而非其天敌岩龙虾，且用黄麻绳。", "listening_distractor"),
                            ("海藻仅作商业制胶；风暴拔起成片海胆；孢子悬浮海面浮标生长", "首节讲减浪护岸而非制胶，威胁源于海胆啃食，且绳索锚定在海床。", "ielts:signpost_miss"),
                            ("混凝土堤取代海藻；投放海胆清除泥沙；秋风暴后再播海藻孢子", "未用混凝土取代海藻，海胆是破坏者，且须在秋风暴前让孢子抓牢。", "listening_distractor"),
                        ],
                        "顺三段路标串联减缓悬崖侵蚀、天敌消失海胆啃藻与黄麻绳锚海床泥沙。",
                    ),
                },
                {
                    "stepId": "il15_we_st2",
                    "stepBadge": "第 2 步 · 盲听前两节抓转折预警与复数尾音",
                    "instructionZh": "重听前半段：紧跟首节切入路标与中段“主要弊端”转折红灯，核验第 (1) 空不可数自然词与第 (2) 空泛指可数复数尾音。",
                    "eliminatedDistractors": [
                        {"label": "predator (漏写 -s)", "trapTypeZh": "无冠词可数名词单数裸奔", "reasonZh": "空前无不定冠词，且后接“例如岩龙虾”复数举例与复数原形谓语，主谓与举例双重锁死复数 predators。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il15_we_st2_qc",
                        "根据刚刚盲听到的前两节讲座，第 (1) 空与第 (2) 空严格符合语法与原音的填法是？",
                        "(1) erosion / (2) predators",
                        [
                            ("(1) erosions / (2) predator", "第 (1) 空不可数名词 erosion 误加了 s，第 (2) 空可数泛指名词反而漏了复数 s。", "plural_omission"),
                            ("(1) erosion / (2) urchins", "张冠李戴：海胆是啃食海藻的破坏者，而暖流驱走的天敌（如岩龙虾）是 predators。", "listening_distractor"),
                            ("(1) swells / (2) predators", "海浪涌流对应题干前半句已印出的减缓涌流，后半句削减悬崖损害对应不可数名词 erosion。", "listening_distractor"),
                        ],
                        "首节护岸作用锁定不可数名词 erosion；弊端转折后暖流令海胆天敌消失，结合复数举例锁定 predators。",
                    ),
                },
                {
                    "stepId": "il15_we_st3",
                    "stepBadge": "第 3 步 · 盲听终章路标空降核验不可数词",
                    "instructionZh": "重听末句终章换行路标：捕捉可降解黄麻绳在海床上锚定的基底物质名词，核验该地质集合名词是否可加复数词尾。",
                    "focusHighlights": [
                        {"text": "loose seabed (3) ____", "role": "object", "label": "海底地质不可数名词槽"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il15_we_st3_qc",
                        "在终章 Substrate Engineering 小标题下，第 (3) 空应填入的标准一词答案是？",
                        "sediment",
                        [
                            ("sediments", "录音中海床沉积物作不可数集合名词使用，词尾无复数摩擦音，误加 -s 判错。", "plural_omission"),
                            ("spores", "海藻孢子是后半句附着在麻绳上的生长主体，而非麻绳锚定的海底基质。", "listening_distractor"),
                            ("boulders", "录音明确说明麻绳锚定在流动的海床泥沙上，并未提及锚定在巨石上。", "listening_distractor"),
                        ],
                        "录音中的“流动海床沉积物”同义对齐卷面 loose seabed ____，精准填入不可数名词 sediment。",
                    ),
                },
                {
                    "stepId": "il15_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘三大路标与语法双保险",
                    "instructionZh": "对照完整讲座台词，复盘三处章节/逻辑路标如何像聚光灯一样提前照亮每一个答案词。",
                    "focusHighlights": [
                        {"text": "let's turn first to coastal protection", "role": "signal", "label": "首节小标题路标"},
                        {"text": "However, a major drawback", "role": "signal", "label": "弊端答案前3秒红灯"},
                        {"text": "migrating predators such as rock lobsters disappear", "role": "subject", "label": "主谓一致印证复数 -s"},
                        {"text": "Moving finally to substrate engineering", "role": "signal", "label": "终章强制换行路标"},
                    ],
                    "takeawayRuleZh": "Part 4 先靠路标词（turn to / drawback / moving finally to）卡准出词秒数，落笔瞬间再用『无冠词可数补 s、四大自然不可数零 s』做语法终审。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il15_s3_d1",
                "tierLabel": "locate",
                "branchTag": "subheading_signposts",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_7, "stage_4", "L4.7", 1),
                "errorTags": ["ielts:signpost_miss", "plural_omission"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.7 cue #1：开篇路标『Turning now to...』后有明显停顿，两空均为地质生态不可数名词，词尾严禁误加复数 -s！",
                    "speakText": "Turning now to coastal threats, removing mangroves accelerates shoreline erosion and scatters river sediment.",
                    "template": "Turning now to coastal threats, removing mangroves accelerates shoreline [0] and scatters river [1].",
                    "expectedWords": ["erosion", "sediment"],
                },
            },
            {
                "drillId": "il15_s3_d2",
                "tierLabel": "locate",
                "branchTag": "pos_plural_guard",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_7, "stage_4", "L4.7", 2),
                "errorTags": ["plural_omission", "ielts:signpost_miss"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.7 cue #2：听『However, a major drawback...』红灯预警！空前无冠词 a/an 且后接复数例子 rats and feral cats，可数名词泛指必填复数 -s！",
                    "contextBefore": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced ",
                    "contextAfter": " such as rats and feral cats.",
                    "answers": ["predators"],
                    "speakText": "However, a major drawback for ground-nesting birds on the island was the arrival of introduced predators such as rats and feral cats.",
                },
            },
            {
                "drillId": "il15_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "transition_alerts",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_7, "stage_4", "L4.7", 3),
                "errorTags": ["ielts:signpost_miss", "listening_distractor"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.7 cue #3：捕捉句首对比路标『By contrast...』！空前有名词修饰语 soil 且无不定冠词，锁定不可数自然名词。",
                    "contextBefore": "By contrast, concrete seawalls reflect wave energy and fail to retain soil ",
                    "contextAfter": " during dry summer months.",
                    "answers": ["moisture"],
                    "speakText": "By contrast, concrete seawalls reflect wave energy and fail to retain soil moisture during dry summer months.",
                },
            },
            {
                "drillId": "il15_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "subheading_signposts",
                "errorTags": ["ielts:signpost_miss", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 沙漠捕雾网工程讲座：跨小标题路标追踪听写",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Let's begin with collection efficiency on coastal desert ridges in Chile, where polypropylene nets condense morning fog into clean drinking water for hilltop villages.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Moving on now to mesh durability, early single-layer nets tore apart whenever sudden desert gusts exceeded sixty kilometres per hour.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Consequently, engineers introduced flexible diamond-weave cables that flex with wind pressure and direct droplets into covered storage cisterns.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Atacama Fog-Harvesting Nets\nCollection Efficiency\n• Condenses coastal fog to supply drinking water for remote ____\nMesh Durability\n• Flexible diamond-weave cables channel water into covered ____",
                    "answers": [["villages"], ["cisterns"]],
                    "explanation": "第 1 空在首节标题下抓 hilltop villages -> 填复数 villages（空前无冠词 a，可数泛指必带 -s）；随后听到 Moving on now to mesh durability 换行空降第二小标题，在因果路标 Consequently 后锁定 covered storage cisterns -> 填复数 cisterns。",
                },
            },
            {
                "drillId": "il15_s3_d5",
                "tierLabel": "transform",
                "branchTag": "transition_alerts",
                "errorTags": ["ielts:signpost_miss", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 4 古罗马海港火山灰混凝土独白（By contrast 对比路标锁靶）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Modern Portland cement breakwaters typically corrode within fifty years as saltwater penetrates steel reinforcement bars.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "By contrast, Roman marine piers mixed volcanic ash with quicklime; when seawater seeped into micro-cracks, it triggered new mineral crystals that sealed fractures stronger than before.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il15_s3_d5_q1",
                            "According to the lecturer, how did seawater intrusion affect ancient Roman volcanic-ash piers?",
                            "It stimulated mineral crystal growth that reinforced tiny cracks",
                            [
                                ("It corroded internal metal reinforcement bars within fifty years", "张冠李戴：五十年内因海水腐蚀内部钢筋的是 By contrast 之前的现代波特兰水泥防波堤。", "ielts:signpost_miss"),
                                ("It washed away the quicklime binder unless coated with pine tar", "录音明确指出海水渗入微裂隙反而促成新矿物结晶封堵裂缝，从未提及冲走生石灰或涂松焦油。", "listening_distractor"),
                                ("It prevented any micro-cracks from ever forming on pier surfaces", "原文说 when seawater seeped into micro-cracks... sealed fractures，微裂隙依然会产生但会被结晶自愈封住。", "absolute_modifier"),
                            ],
                            "By contrast 划开现代水泥与古罗马海堤分界：海水渗入古罗马火山灰海堤微裂隙时会触发新矿物结晶愈合加固（triggered new mineral crystals that sealed fractures）。",
                        )
                    ],
                },
            },
            {
                "drillId": "il15_s3_d6",
                "tierLabel": "transform",
                "branchTag": "pos_plural_guard",
                "errorTags": ["plural_omission", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 高山泥炭地生态修复讲座：无冠词复数与不可数集合词双验",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Turning to upland peat bog restoration in Scotland, nineteenth-century landowners cut deep drainage trenches that dried out bog moss and released stored carbon.",
                            "accent": "en-AU",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Today, conservation teams block those channels with timber dams, restoring year-round bog moisture and creating vital breeding pools for native wildlife.",
                            "accent": "en-AU",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Scottish Peat Bog Restoration\n• Past damage: landowners dug deep drainage ____ across upland bogs\n• Recovery benefit: timber dams restore bog moisture and shelter native ____",
                    "answers": [["trenches"], ["wildlife"]],
                    "explanation": "第 1 空空前 deep drainage 无不定冠词 a，可数名词沟渠泛指必填复数 trenches；第 2 空 native ____ 对应不可数集合名词 wildlife（野生生物永远零复数，严禁误写 wildlifes）！",
                },
            },
            {
                "drillId": "il15_s3_d7",
                "tierLabel": "transform",
                "branchTag": "subheading_signposts",
                "errorTags": ["ielts:signpost_miss", "synonym_paraphrase"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "紧抓终章路标『Turning finally to acoustic comfort...』以及定冠词 + 形容词『the unwanted ____ of footsteps』锁定的不可数/单数抽象声学名词槽位。",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Having compared fire-resistance ratings in laminated spruce beams, let's turn finally to acoustic comfort in multi-storey timber apartments, where gravel floor layers absorb the unwanted vibration of footsteps.",
                            "accent": "en-GB",
                            "gender": "male",
                        }
                    ],
                    "speakText": "Turning finally to acoustic comfort, gravel floor layers absorb the unwanted vibration of footsteps.",
                    "contextBefore": "Turning finally to acoustic comfort, gravel floor layers absorb the unwanted ",
                    "contextAfter": " of footsteps.",
                    "answers": ["vibration"],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il15_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "subheading_signposts",
                "errorTags": ["ielts:signpost_miss", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 古印度阶梯井水利建筑讲座：三标题连续路标实战",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Today's architecture lecture explores subterranean step wells built across arid western India. Starting with seasonal water storage, funnel-shaped stone steps captured brief monsoon downpours and shielded groundwater from summer evaporation.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Turning next to social functions, shaded lower galleries stayed five degrees cooler than street level, serving as cool resting venues for passing trade caravans.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "However, a major drawback during twentieth-century neglect was that river silt and household rubbish choked the bottom chambers, blocking natural aquifer recharge.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Subterranean Step Wells of Western India\nSeasonal Water Storage\n• Stone tiers trapped monsoon rain and reduced summer ____\nSocial Functions\n• Shaded galleries offered cool rest stops for passing ____\nModern Conservation Challenge\n• Neglected lower chambers became clogged with silt and ____",
                    "answers": [["evaporation"], ["caravans"], ["rubbish"]],
                    "explanation": "三段路标清晰导航：Starting with seasonal water storage -> 不可数抽象名词 evaporation（蒸发）；Turning next to social functions -> 无冠词可数复数 caravans（商队，必带 -s）；However, a major drawback -> 英式不可数名词 rubbish（垃圾，零复数）。",
                },
            },
            {
                "drillId": "il15_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "pos_plural_guard",
                "errorTags": ["plural_omission", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 城市传粉昆虫生态廊道讲座：单复数与不可数终审",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Moving on to roadside wildflower verges, councils stopped mowing grass every fortnight; consequently, native clover retained morning moisture far longer during July heatwaves.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "By contrast, isolated concrete roundabouts lacked shelter from traffic wind and failed to attract solitary pollinators.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Urban Pollinator Corridors\n• Unmown roadside clover helped retain morning ____ in July\n• Concrete roundabouts failed to attract solitary ____",
                    "answers": [["moisture"], ["pollinators"]],
                    "explanation": "第 1 空 consequently 因果路标后抓不可数自然名词 moisture（严禁加 -s）；第 2 空 By contrast 对比路标后空前 solitary 无冠词 a，可数名词泛指必填复数 pollinators！",
                },
            },
            {
                "drillId": "il15_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "transition_alerts",
                "errorTags": ["ielts:signpost_miss", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 4 深海热液喷口微生物讲座（转折弊端预警秒锁）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Deep-sea hydrothermal bacteria thrive in total darkness by converting toxic hydrogen sulphide into metabolic energy. This chemical process fascinated microbiologists studying icy moons. However, a fatal limitation for laboratory cultivation is that once brought to surface atmospheric pressure, their cell membranes rupture within minutes.",
                            "accent": "en-GB",
                            "gender": "male",
                        }
                    ],
                    "questions": [
                        make_mcq_question(
                            "il15_s4_d3_q1",
                            "What does the lecturer identify as the critical obstacle to culturing hydrothermal bacteria in surface laboratories?",
                            "Their cell membranes burst rapidly under normal surface air pressure",
                            [
                                ("They require continuous sunlight to convert hydrogen sulphide into energy", "原文开篇明确说它们在漆黑深海（total darkness）中靠化能合成存活，根本不需要阳光。", "listening_distractor"),
                                ("Surface laboratories cannot synthesise sufficient toxic hydrogen sulphide", "However, a fatal limitation 后明确指出死穴是常压下细胞膜破裂，而非实验室缺硫化氢。", "ielts:signpost_miss"),
                                ("Microbiologists diverted all cultivation funding toward icy moon probes", "微生物学家研究冰卫星只是背景关联句，从未提及抽走培养经费。", "tfng_overinference"),
                            ],
                            "紧盯卷面 obstacle 对应的原音预警词 However, a fatal limitation for laboratory cultivation is...：回到地表常压下细胞膜数分钟内破裂（rupture = burst）。",
                        )
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il15_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 4 无停顿防跟丢铁律：眼挂加粗小标题，听换行路标强制空降",
                "coreFormula": "Turning now to / Moving on to / Having looked at X -> 立即放弃过期空格，笔尖瞬移下一加粗小标题",
                "pitfallSummaryZh": "Part 4 中途零暂停，绝不允许为一道没听清的旧空停留回忆超过 2 秒；视线永远同时挂住当前空与下一个加粗小标题。",
                "remediationRoute": {
                    "unitId": "IL15",
                    "atomId": "atom:ielts:listening_il15",
                    "stageIndex": 2,
                    "sliceId": "il15_sl1_subheading_signpost",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL15&stage=2",
                    "labelZh": "回看 IL15 小标题路标空降与 3 秒预警词机制",
                },
                "variants": [
                    make_variant(
                        "il15_dep1_v1",
                        "你在 Q34 犹豫拼写时听到教授说：'Having examined bronze smelting, let us turn now to tin trade routes.' 最优处理动作是？",
                        "果断搁置旧题，笔尖立刻跳到锡矿贸易新小标题下抓下一空",
                        [
                            ("趁教授念过渡句时赶紧把 Q34 的三种可能拼法全写在横线旁边比对", "过渡句后 2 秒内就会报出 Q35 答案，低头写三种拼法必导致 Q35 连带漏听。", "ielts:signpost_miss"),
                            ("认为教授还在总结青铜冶炼章节，继续等待 Q34 答案词第二次重复出现", "Having examined X 宣告青铜冶炼已讲完，教授绝不会倒回去重念 Q34。", "ielts:signpost_miss"),
                            ("把刚刚听清楚的 trade routes 填进 Q34 空格以保证卷面不留空白", "trade routes 是下一板块的新标题词，错填进上一板块空格属于跨段串行。", "listening_distractor"),
                        ],
                        "Having examined X + turn now to Y 是最标准的跨段分水岭，弃卒保车跳至新标题才能守住后续全部分数。",
                        speak_text="Having examined bronze smelting, let us turn now to tin trade routes.",
                        example_sentence="Turning now to coastal threats, removing mangroves accelerates shoreline erosion.",
                        example_zh="现在转向海岸威胁方面，砍伐红树林会加速海岸线侵蚀。",
                    ),
                    make_variant(
                        "il15_dep1_v2",
                        "卷面印着 ' Timber bridges — Key limitation: vulnerable to fungal ____ in humid valleys.'，听到哪类路标词预示答案即将出膛？",
                        "However, a major drawback in damp valleys is rapid fungal decay.",
                        [
                            ("First of all, laminated pine arches weigh half as much as steel girders.", "First of all 介绍的是木拱桥自重轻的结构优点，并非 Key limitation 槽位。", "ielts:signpost_miss"),
                            ("In addition, local sawmills prefabricate bridge decks within three weeks.", "In addition 递进说明施工周期短的优势，同样未进入缺点转折区。", "ielts:signpost_miss"),
                            ("Historically, alpine villagers roofed wooden bridges with cedar shingles.", "Historically 讲述历史防雨构造背景，未触发 limitation 红灯预警。", "listening_distractor"),
                        ],
                        "However, a major drawback... 是卷面 Key limitation / Disadvantage 的黄金前奏红灯，答案词 decay 紧随其后。",
                        speak_text="However, a major drawback in damp valleys is rapid fungal decay.",
                        example_sentence="However, a major drawback on the island was the arrival of introduced predators.",
                        example_zh="然而，岛上一个主要弊端是外来捕食者的涌入。",
                    ),
                    make_variant(
                        "il15_dep1_v3",
                        "卷面上下两行对比土堤与混凝土海堤，当录音念出 'By contrast, vertical concrete walls...' 时，这提示你？",
                        "视线必须立刻从上一行土堤切换到下一行混凝土海堤的空格处捕词",
                        [
                            ("教授正在举例证明混凝土海堤与上一行土堤具有完全一致的保水性能", "By contrast 专门标志正反特性对立切换，绝非证明两者性能相同。", "synonym_paraphrase"),
                            ("混凝土海堤属于补充闲聊背景，卷面不会在此句设置任何计分考点", "Part 4 对比路标 By contrast / Whereas 后紧跟的差异属性恰恰是最高频出题点。", "ielts:signpost_miss"),
                            ("教授即将复述上一行土堤的填空答案，可以借机核对上一空拼写", "By contrast 已切入第二个对比对象，绝不会重念前一个对象的答案。", "ielts:signpost_miss"),
                        ],
                        "By contrast 是上下对比笔记行的精准切换开关，听到即换行锁定对比项核心差异词。",
                        speak_text="By contrast, vertical concrete walls reflect wave energy and fail to retain soil moisture.",
                        example_sentence="By contrast, concrete seawalls fail to retain soil moisture during summer.",
                        example_zh="相比之下，混凝土海堤在夏季无法锁住土壤水分。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il15_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 4 名词单复数生死验算：无冠词可数必补 -s，四大生态不可数严禁加 -s",
                "coreFormula": "无 a/an/one + 可数泛指 -> 补 -s (predators/trenches) | erosion / sediment / moisture / wildlife -> 零复数",
                "pitfallSummaryZh": "语流连读会吞掉轻辅音 -s，绝不能只凭耳朵『好像没听见 s』就交单数裸奔可数词；反之对 erosion / sediment / moisture / wildlife 乱加 s 同样直接零分。",
                "remediationRoute": {
                    "unitId": "IL15",
                    "atomId": "atom:ielts:listening_il15",
                    "stageIndex": 2,
                    "sliceId": "il15_sl3_pos_number_guard",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL15&stage=2",
                    "labelZh": "回看 IL15 词性槽位与单复数语法双保险",
                },
                "variants": [
                    make_variant(
                        "il15_dep2_v1",
                        "Part 4 填空：'Ground-nesting seabirds had no defence against introduced ____.'（ONE WORD ONLY，录音读 predator 复数但尾音与后词连读），应填？",
                        "predators",
                        [
                            ("predator", "空前 introduced 前无不定冠词 a/an，单数可数名词 predator 裸奔违反英语语法，必判零分。", "plural_omission"),
                            ("predatores", "复数词尾拼写错误：predator 直接加 -s 即可，无需加 -es。", "vowel_order"),
                            ("wildlife", "外来入侵天敌（如鼠猫）在原文对应 predators，填 wildlife 既偏离原音又语义矛盾。", "listening_distractor"),
                        ],
                        "无冠词修饰可数名词表类别泛指，语法铁律强制要求复数形式 predators。",
                        speak_text="Ground-nesting seabirds had no defence against introduced predators such as rats.",
                        example_sentence="Island birds had no defence against introduced predators such as feral cats.",
                        example_zh="岛屿鸟类极易受到野猫等外来捕食者的攻击。",
                    ),
                    make_variant(
                        "il15_dep2_v2",
                        "Part 4 填空：'Dense mangrove roots trap river ____ before it smothers coral reefs.'（ONE WORD ONLY），正确的不可数名词写法是？",
                        "sediment",
                        [
                            ("sediments", "在海岸泥沙沉积语境下 river sediment 作不可数物质名词使用，原音无 -s，切忌画蛇添足。", "plural_omission"),
                            ("erosions", "erosion 既不契合『被红树林根系拦截的泥沙物质』语义，且不可数词加 -s 语法亦错。", "plural_omission"),
                            ("river sediment", "题干横线前已印出 river，且字数上限为 ONE WORD ONLY，重抄 river 超字数判错。", "listening_wordlimit"),
                        ],
                        "river 已印在空前，地质生态高频不可数名词 sediment（沉积泥沙）保持单数原形满分。",
                        speak_text="Dense mangrove roots trap river sediment before it smothers coral reefs.",
                        example_sentence="Removing coastal mangroves scatters river sediment across sea grass beds.",
                        example_zh="清除沿海红树林会使河流泥沙消散覆盖到海草床上。",
                    ),
                    make_variant(
                        "il15_dep2_v3",
                        "检查交卷前笔记：'Mulch layers conserve soil (1) ____ and shelter beneficial garden (2) ____.'，下列哪组全对？",
                        "(1) moisture / (2) wildlife",
                        [
                            ("(1) moistures / (2) wildlifes", "把雅思听力最高频的两个不可数自然名词 moisture 和 wildlife 全部错加了复数 -s。", "plural_omission"),
                            ("(1) moisture / (2) wildlifes", "wildlife 是集合不可数名词（总称野生生物），英语中绝不存在 wildlifes 这一词形。", "plural_omission"),
                            ("(1) moistures / (2) wildlife", "moisture（水分/潮气）不可数，加 -s 直接失去该空分数。", "plural_omission"),
                        ],
                        "moisture（水分）与 wildlife（野生动物）同属 Part 4 必背零复数不可数核心词。",
                        speak_text="Mulch layers conserve soil moisture and shelter beneficial garden wildlife.",
                        example_sentence="Restored wetlands retain summer moisture and attract native wildlife.",
                        example_zh="修复后的湿地能锁住夏季水分并吸引本土野生动物。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_PART34_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL16 — Part 4 学术独白（二）：深度结构改写拆解、连读弱读穿透与抽象学术词填空 (L4.8)
# =============================================================================
UNIT_IL16: Dict[str, Any] = {
    "unitId": "IL16",
    "atomId": "atom:ielts:listening_il16",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 16,
    "code": "IL16",
    "titleZh": "Part 4 学术独白（二）：深度结构改写拆解、连读弱读穿透与抽象学术词填空",
    "subtitleZh": "攻克从句压缩名词化/主被动翻转改写、辅元连读吞音（municipal_initiative）及 phenomenon / maintenance 等高频学术核心词",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.8"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Part 4 后五题明明每个单词拆开都背过，放进原速讲座改写句里却既反应不出定位、拼写还总差一个字母？",
        "scenarioContextZh": "冲刺 7.5+ 的分水岭在于双重解码：卷面把教授的定语从句压缩成了紧凑介词短语（who accommodated native bees -> for creating bee habitats），而原音又把冠词形容词与抽象名词辅元连读成一团（a municipal_initiative / an_intriguing phenomenon）！",
        "contrastivePair": {
            "wrongSentence": "Waited for 'yearly' -> missed 'annual roof maintenance' (wrote 'maintainance' / 'phenomena').",
            "wrongNoteZh": "死等卷面词 yearly 而漏过原音 annual，且把 maintenance 中间音节错拼成 tain，在冠词 a 后误写复数 phenomena。",
            "rightSentence": "A clear cooling phenomenon halved annual roof maintenance costs under this municipal initiative.",
            "rightNoteZh": "秒辨 annual ⇄ yearly 同义换血，穿透 municipal_initiative 连读边界，锁死单数 phenomenon 与 main-te-nance 零失误拼写。",
            "speakRightText": "A clear cooling phenomenon halved annual roof maintenance costs under this municipal initiative.",
        },
        "cognitiveInsightZh": "高阶学术独白三步破壁：① 审题时预演『定语从句 ⇄ 名词短语、主动 ⇄ 被动、同义时间/程度副词（yearly ⇄ annual）』结构换血；② 听音时从辅元连读（/l_ɪ/、/n_ɪ/）和极弱读功能词（to /tə/、of /əv/）中剥离实词词首；③ 严守不规则单复数（a phenomenon vs phenomena、statistics 表数据带 -s）与高频词中音节拼写。",
        "entryQuickCheck": make_quick_check(
            "il16_s1_qc",
            "卷面笔记印着 '• Financial benefit: cut yearly ____ expenses by 50%'（ONE WORD ONLY），耳机里教授念 'Protective soil layers halved annual roof maintenance costs.' 应填？",
            "maintenance",
            [
                ("maintainance", "受动词原形 maintain 视觉干扰错拼中间音节：名词形式中间弱读音节必须拼作 -te-（maintenance）。", "vowel_order"),
                ("roof maintenance", "违反 ONE WORD ONLY 一词红线！核心抽象名词是 maintenance，带修饰词 roof 直接超字数零分。", "listening_wordlimit"),
                ("annual", "annual 已经被卷面已印好的同义词 yearly 完整替换消费掉了，重填同义形容词语法与语义双错。", "synonym_paraphrase"),
            ],
            "halved 同义替换 cut... by 50%，annual 同义替换 yearly，costs 替换 expenses，精准剥离核心拼写易错词 maintenance。",
            speak_text="Protective soil layers halved annual roof maintenance costs.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il16_sl1_structural_paraphrase",
                "branchTag": "deep_paraphrase",
                "badge": "深层改写 1",
                "headlineZh": "Part 4 三大深层结构换血：从句压缩、主被动翻转与量词等价替换",
                "explanationZh": "Part 4 常用三种语法变形隐藏定位点：① 从句压成介词短语（builders who accommodated native bees ⇄ for creating rooftop bee habitats）；② 主被动翻转；③ 量词/周期换血（halved ⇄ reduced by 50%，annual ⇄ yearly，fortnight ⇄ two weeks）。",
                "formulaText": "不死等卷面原词！盯住 [语义骨架等价块]：annual⇄yearly | halved⇄50% | who V-ed O ⇄ for V-ing O",
                "contrastivePair": {
                    "wrongSentence": "Note: 'cut top-floor noise by 50%' -> ignored 'cut indoor aircraft noise... by half'.",
                    "wrongNoteZh": "只盯着阿拉伯数字 50% 等 fifty percent，没反应出句末短语 by half 就是 50% 的同义改写。",
                    "rightSentence": "Damp volcanic substrate cut indoor aircraft noise on the top office floor by half.",
                    "rightNoteZh": "cut... by half 瞬间对齐 reduced by 50%，同时抓准双方共同惊讶限定词 caught us both off guard。",
                    "speakRightText": "Damp volcanic substrate cut indoor aircraft noise on the top office floor by half.",
                },
                "microCheck": make_quick_check(
                    "il16_s2_qc1",
                    "卷面笔记印着 '• Policy incentive: a local ____ rewarded warehouse owners for hosting native bees'（ONE WORD ONLY），听到 'It began under a municipal initiative that rewarded builders who accommodated native bees.' 应填？",
                    "initiative",
                    [
                        ("municipal", "municipal 已被卷面形容词 local 同义替换掉了，空后紧跟谓语动词 rewarded，语法槽位必填单数名词。", "synonym_paraphrase"),
                        ("initiatives", "空前明确印有单数不定冠词 a local ____，误填复数 initiatives 造成冠词与名词数冲突。", "plural_omission"),
                        ("builders", "builders 对应卷面后半句已印出的 warehouse owners，填进主语槽会导致『建筑商奖励仓库业主』主宾错乱。", "subject_reversal"),
                    ],
                    "municipal 同义对齐 local，who accommodated native bees 压缩对齐 for hosting native bees，主语核心抽象名词为 initiative。",
                    speak_text="It began under a municipal initiative that rewarded builders who accommodated native bees.",
                ),
            },
            {
                "sliceId": "il16_sl2_connected_speech",
                "branchTag": "connected_speech_decode",
                "badge": "语流穿透 2",
                "headlineZh": "穿透学术快语流三大吞音杀手：辅元连读、失爆隐身与弱读央元音",
                "explanationZh": "原速讲座听成糊音的根源在于三处语音粘连：① **辅元连读**：前词尾辅音直接嫁接到后词首元音，如 `municipal_initiative` 听似 `/mjuːˌnɪsɪpəˈlɪnɪʃətɪv/`，`an_intriguing` 听似 `/əˈnɪntriːɡɪŋ/`；② **爆破音失爆**：`confirm_that_routine` 中 `t` 只做口型不爆破；③ **功能词弱读**：`aims to /tə/ accommodate`、`maintenance of /əv/ roofs`，必须靠语法预期还原被连读包裹的元音词首！",
                "formulaText": "听到 /l_ɪ/ /n_ɪ/ /tə_ə/ 粘连音团 -> 先剥离前词尾辅音/弱读 to，还原元音开头学术实词 (initiative / accommodate)",
                "contrastivePair": {
                    "wrongSentence": "Heard /mjuːˌnɪsɪpəˈlɪnɪʃətɪv/ -> wrote 'linishiative' (trapped by /l/ liaison).",
                    "wrongNoteZh": "把前词 municipal 词尾的边音 /l/ 误当成了下一词的词首辅音，拼出不存在的伪词。",
                    "rightSentence": "This municipal initiative aims to accommodate wildlife while lowering roof temperatures.",
                    "rightNoteZh": "先切出形容词 municipal 的词尾 /l/，干净剥离 i-ni-tia-tive；从弱读 /tə/ 后还原双 c 双 m 动词 accommodate。",
                    "speakRightText": "This municipal initiative aims to accommodate wildlife while lowering roof temperatures.",
                },
                "microCheck": make_quick_check(
                    "il16_s2_qc2",
                    "在快语速学术句 'The council's new urban_initiative aims_to_accommodate cycling commuters.' 中，被辅元连读与弱读 /tə/ 包裹的两个核心词正确拼写是？",
                    "initiative / accommodate",
                    [
                        ("nitiative / acommodate", "前半词首元音 i 被前词尾鼻音 /n/ 连读吞没漏写；后半词漏写了第一组双写字母 cc。", "double_consonant"),
                        ("initiative / accomodate", "accommodate 是雅思头号双写易错词，必须同时具备双 c 与双 m（ac-com-mo-date），少一个 m 即零分。", "double_consonant"),
                        ("innitiative / accommodate", "initiative 词首 in- 后仅单写一个 n，无端双写 nn 属于过度矫枉过正拼写错误。", "double_consonant"),
                    ],
                    "从 urban_initiative 剥离鼻音 /n/ 还原 initiative（单 n）；从 /tə/ 后写出双 c 双 m 的 accommodate。",
                    speak_text="The council's new urban initiative aims to accommodate cycling commuters.",
                ),
            },
            {
                "sliceId": "il16_sl3_abstract_nouns",
                "branchTag": "abstract_academic_lexis",
                "badge": "学术词核 3",
                "headlineZh": "高频抽象学术词单复数与中音节陷阱：phenomenon / statistics / maintenance",
                "explanationZh": "Part 4 三类高危学术词：① 希腊源不规则单复数：a/an/this 后填单数 phenomenon，无冠词复数填 phenomena（同理 criterion/criteria）；② 表统计数据恒带 -s 的 statistics（接复数谓语）；③ 中音节缩减词：maintain -> maintenance（-te-），pronounce -> pronunciation（-nun-）。",
                "formulaText": "a/an + phenomenon (单数!) vs phenomena (复数) | statistics + 复数谓语 (表统计数据必带 -s) | main-TE-nance",
                "contrastivePair": {
                    "wrongSentence": "an intriguing cooling phenomena | Recent statistic confirm that routine maintainance...",
                    "wrongNoteZh": "三个经典致命伤连犯：冠词 an 后错填复数 phenomena；复数动词 confirm 前漏掉 statistics 的 -s；maintenance 错拼成 maintainance。",
                    "rightSentence": "Recent statistics confirm an intriguing cooling phenomenon alongside lower maintenance.",
                    "rightNoteZh": "复数谓语 confirm 锁定 statistics；不定冠词 an 锁死单数 phenomenon；中音节弱读锁定 maintenance。",
                    "speakRightText": "Recent statistics confirm an intriguing cooling phenomenon alongside lower maintenance.",
                },
                "microCheck": make_quick_check(
                    "il16_s2_qc3",
                    "核验 Part 4 两处学术填空：'(1) Sensors recorded a striking thermal ____ in July.' 与 '(2) Official ____ show a steep drop in roof leaks.'（ONE WORD ONLY），全对的是？",
                    "(1) phenomenon / (2) statistics",
                    [
                        ("(1) phenomena / (2) statistic", "两处全错：第 (1) 空有不定冠词 a 严禁填复数 phenomena；第 (2) 空谓语动词 show 为原形复数，主语必填复数数据词 statistics。", "plural_omission"),
                        ("(1) phenomenon / (2) statistic", "第 (2) 空后接复数动词 show，且表示『官方统计数据』时必须带复数词尾 -s（statistics）。", "plural_omission"),
                        ("(1) phenomena / (2) statistics", "第 (1) 空受空前不定冠词 a striking thermal 严格限定，必须填希腊源单数原形 phenomenon。", "plural_omission"),
                    ],
                    "空前冠词 a 锁死单数 phenomenon；空后复数谓语 show 锁死表统计数据的复数形式 statistics。",
                    speak_text="Sensors recorded a striking thermal phenomenon in July, and official statistics show a steep drop in roof leaks.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il16_we_biophilic_wards",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 4 医院亲自然采光病房建筑讲座：深层改写与连读抽象词慢镜头",
            "questionTypeLabel": "Part 4 Academic Note Completion (ONE WORD ONLY)",
            "contextPassageOrTranscript": "Lecturer: Turning to healthcare architecture, let's examine how Scandinavian hospitals redesigned post-surgical recovery wards. The redesign began as a regional initiative that funded architects who accommodated indoor birch courtyards beside patient beds. Moving on to clinical outcomes, hospital statistics revealed an unexpected healing phenomenon: patients facing courtyard trees requested thirty percent less pain medication and left hospital two days earlier. Finally, in terms of operating budgets, natural daylight halved annual electrical maintenance expenses across the east wing.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Turning to healthcare architecture, let's examine how Scandinavian hospitals redesigned post-surgical recovery wards.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "The redesign began as a regional initiative that funded architects who accommodated indoor birch courtyards beside patient beds.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Moving on to clinical outcomes, hospital statistics revealed an unexpected healing phenomenon: patients facing courtyard trees requested thirty percent less pain medication and left hospital two days earlier.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Finally, in terms of operating budgets, natural daylight halved annual electrical maintenance expenses across the east wing.",
                    "accent": "en-GB",
                    "gender": "male",
                },
            ],
            "questionStem": "Biophilic Hospital Wards — Origin: a regional (1) ____ funded courtyard layouts | Clinical Data: hospital (2) ____ documented a notable healing (3) ____ | Running Costs: cut yearly electrical (4) ____ fees by 50%",
            "answerSummaryZh": "(1) initiative（穿透 regional_initiative 连读，冠词 a 锁单数）；(2) statistics（表统计数据恒带 -s）；(3) phenomenon（a notable healing 对应原音 an unexpected healing，冠词锁单数原形）；(4) maintenance（yearly 替换 annual，cut... by 50% 替换 halved，中音节拼 -te-）。",
            "steps": [
                {
                    "stepId": "il16_we_st1",
                    "stepBadge": "第 1 步 · 预判语法槽并盲听初判",
                    "instructionZh": "先圈出两处单数不定冠词槽及末行“每年削减五成”改写锚点，点击播放键无台词盲听整段讲座，完成下方盲听初判后推进。",
                    "focusHighlights": [
                        {"text": "a regional (1) ____", "role": "subject", "label": "冠词a锁单数抽象名词"},
                        {"text": "a notable healing (3) ____", "role": "object", "label": "冠词a严禁填复数"},
                        {"text": "cut yearly electrical (4) ____ fees by 50%", "role": "modifier", "label": "预演年度与减半换血"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il16_we_st1_qc",
                        "盲听北欧采光病房讲座后，关于改造缘起、疗效与运维开支的结论是？",
                        "地区倡议资助桦树内庭；朝树病患少用止痛药早出院；年维护费减半",
                        [
                            ("医院强令削减设计费；病患住院延长两天；东翼年度电力维护费翻倍", "地区倡议是资助设桦树内庭的建筑师，病患早两天出院且年维护费减半。", "synonym_paraphrase"),
                            ("药企赞助止痛药试验；病房统计疗效无变化；自然采光免除全部电费", "统计揭示止痛药需求降三成，且自然采光是令年电气维护费减半而非免电费。", "listening_distractor"),
                            ("源于屋顶养蜂补贴计划；仅医护压力降三成；病房每两周需停电检修", "养蜂属其他案例，降三成的是朝树病患止痛药需求，也无停电检修。", "listening_distractor"),
                        ],
                        "抓住地区倡议设桦树庭院、统计揭示康复现象及年电气维护费砍半三主干。",
                    ),
                },
                {
                    "stepId": "il16_we_st2",
                    "stepBadge": "第 2 步 · 盲听前两句剥离辅元连读与不规则单复数",
                    "instructionZh": "重听前两段连读与词形：从形容词尾辅音与元音词首的辅元连读中剥离第 (1) 空，并用主谓与冠词约束核验第 (2)、(3) 空单复数。",
                    "eliminatedDistractors": [
                        {"label": "phenomena", "trapTypeZh": "希腊源单复数混用", "reasonZh": "录音与卷面第 (3) 空前均带有单数不定冠词，严格限定只能填希腊源单数原形 phenomenon。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il16_we_st2_qc",
                        "根据盲听到的 Clinical Data 段落，第 (2) 空与第 (3) 空唯一正确的词形组合是？",
                        "(2) statistics / (3) phenomenon",
                        [
                            ("(2) statistic / (3) phenomena", "两空单复数全反：表医院统计数据必须用复数 statistics；冠词 a 后必须用单数 phenomenon。", "plural_omission"),
                            ("(2) statistics / (3) phenomena", "忽视了卷面第 (3) 空前的单数冠词 a notable healing ____，误填了复数词形 phenomena。", "plural_omission"),
                            ("(2) architects / (3) medication", "张冠李戴抓了前一句和冒号后细节词，偏离了 documented a notable healing ____ 的主干。", "listening_distractor"),
                        ],
                        "中段“医院统计数据揭示出意想不到的康复现象”精准对应第 (2) 空复数 statistics 与第 (3) 空单数 phenomenon。",
                    ),
                },
                {
                    "stepId": "il16_we_st3",
                    "stepBadge": "第 3 步 · 盲听末句拆解减半换血与中音节拼写",
                    "instructionZh": "重听末句：捕捉“每年削减五成费用”的原音同义结构，核验高频抽象名词第 (4) 空的弱读中音节拼写。",
                    "focusHighlights": [
                        {"text": "Running Costs", "role": "signal", "label": "对齐运维预算板块"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il16_we_st3_qc",
                        "在 Running Costs 条目下，第 (4) 空应填入的标准拼写是？",
                        "maintenance",
                        [
                            ("maintainance", "误把动词 maintain 的双元音 ai 原样照搬进名词中音节，标准名词中音节为 -te-。", "vowel_order"),
                            ("electrical maintenance", "题干横线前已印出 electrical，且字数限制为 ONE WORD ONLY，重复抄写超限判错。", "listening_wordlimit"),
                            ("annual", "“年度的”对应卷面已印好的 yearly，不能把已被替换的周期形容词填进名词核心槽。", "synonym_paraphrase"),
                        ],
                        "录音用“砍半”替换 cut... by 50%、“年度”替换 yearly、“开支”替换 fees，锁定唯一核心名词 maintenance。",
                    ),
                },
                {
                    "stepId": "il16_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘连读切分与四组换血对",
                    "instructionZh": "对照解锁后的完整台词，复盘 regional_initiative 连读切分点，以及 notable⇄unexpected、yearly⇄annual、cut by 50%⇄halved 的成套换血。",
                    "focusHighlights": [
                        {"text": "regional initiative", "role": "subject", "label": "/l_ɪ/ 辅元连读切分"},
                        {"text": "hospital statistics", "role": "subject", "label": "表数据恒带 -s"},
                        {"text": "an unexpected healing phenomenon", "role": "object", "label": "单数冠词锁 phenomenon"},
                        {"text": "halved annual electrical maintenance expenses", "role": "verb", "label": "halved/annual 双重换血"},
                    ],
                    "takeawayRuleZh": "听到 halved 反应 50%，听到 annual 找卷面 yearly，写 phenomenon 先看前面有没有 a/an，写 maintenance 默念 main-TE-nance。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il16_s3_d1",
                "tierLabel": "locate",
                "branchTag": "connected_speech_decode",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 1),
                "errorTags": ["ielts:connected_speech", "double_consonant"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.8 cue #1：注意第一空前形容词尾音 /l/ 与元音词首发生辅元连读，以及弱读 /tə/ 后双写 cc+mm 的高频学术动词！",
                    "speakText": "This municipal initiative aims to accommodate wildlife while lowering roof temperatures.",
                    "template": "This municipal [0] aims to [1] wildlife while lowering roof temperatures.",
                    "expectedWords": ["initiative", "accommodate"],
                },
            },
            {
                "drillId": "il16_s3_d2",
                "tierLabel": "locate",
                "branchTag": "abstract_academic_lexis",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 2),
                "errorTags": ["plural_omission", "vowel_order"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.8 cue #2：复数谓语 confirm 印证第一空词尾必带 /-ks/ 复数音簇，第二空注意中间弱读音节拼作 -te- 而非 -tain-！",
                    "speakText": "Recent statistics confirm that routine maintenance prevents structural leaks during storms.",
                    "template": "Recent [0] confirm that routine [1] prevents structural leaks during storms.",
                    "expectedWords": ["statistics", "maintenance"],
                },
            },
            {
                "drillId": "il16_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "abstract_academic_lexis",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 3),
                "errorTags": ["plural_omission", "listening_wordlimit"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.8 cue #3：空前有不定冠词加修饰语『an intriguing cooling』，严格锁死希腊源单数抽象名词原形（切勿误写复数词尾 -a）！",
                    "contextBefore": "Five-year temperature logs revealed an intriguing cooling ",
                    "contextAfter": " above planted city roofs.",
                    "answers": ["phenomenon"],
                    "speakText": "Five-year temperature logs revealed an intriguing cooling phenomenon above planted city roofs.",
                },
            },
            {
                "drillId": "il16_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "deep_paraphrase",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 6),
                "errorTags": ["ielts:speaker_confusion", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 绿植屋顶建筑师复盘单选（共同惊讶范围限定与降噪改写 · L4.8 cue #6）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Looking back at the airport cargo terminal green roof, Elena, and Toby, which result surprised both of you most?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Well, I already knew crane installation fees would match tar roofs, and seeing wild bees arrive in the first week wasn't a shock to me.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Bees surprised me a bit, Elena, though I expected low crane costs too. What genuinely caught us both off guard was the acoustic data!",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Spot on, Toby—neither of us predicted the damp volcanic substrate would cut indoor aircraft noise on the top office floor by half!",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il16_s3_d4_q1",
                            "Which finding about planted green roofs surprised both architects most?",
                            "Acoustic insulation cut top-floor aircraft noise by half indoors.",
                            [
                                ("Installation cranes cost far less than conventional tar equipment.", "两人都明确表示吊装成本与传统沥青持平完全在预料之中（already knew / expected low crane costs）。", "listening_distractor"),
                                ("Wild pollinators colonised twenty-storey rooftops within one week.", "单方惊讶陷阱：野生蜜蜂首周到访仅让 Toby 略感意外，另一位建筑师明确说 wasn't a shock to me，不满足题干 both。", "ielts:speaker_confusion"),
                            ],
                            "锁定题干范围词 both！caught us both off guard + neither of us predicted... cut indoor aircraft noise on the top office floor by half 双重锁死隔音降噪减半。",
                            slot_index=1,
                        )
                    ],
                },
            },
            {
                "drillId": "il16_s3_d5",
                "tierLabel": "transform",
                "branchTag": "deep_paraphrase",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 7),
                "errorTags": ["synonym_paraphrase", "listening_distractor"],
                "drill": {
                    "kind": "matching",
                    "title": "Part 3 屋顶耐旱植被材料实测配对（具象实验结果转抽象评价 · L4.8 cue #7）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Let's compare the three candidate plant species for the harbour library roof before we order trays.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "`Sedum Succulents` came top in our summer trial—their fleshy leaves store rainwater so they stay lush through six-week droughts with zero irrigation pipes.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Impressive. What happened to the Wild Thyme Mats we planted on the seaward terrace?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "They smelled lovely in May, yet salty sea spray scorched their leaves brown within a fortnight. And `Tall Fescue Grass` needs thirty centimetres of wet soil, which is far too heavy for the library's nineteenth-century timber beams.",
                            "accent": "en-GB",
                            "gender": "male",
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
                    "explanation": "Sedum Succulents -> stay lush through six-week droughts with zero irrigation pipes（夏旱无需人工浇水 -> 0）；Wild Thyme Mats -> salty sea spray scorched their leaves brown within a fortnight（遇含盐海风两周迅速变褐 -> 4）；Tall Fescue Grass -> thirty centimetres of wet soil... far too heavy for nineteenth-century timber beams（需厚土层对老木梁过重 -> 2）。",
                },
            },
            {
                "drillId": "il16_s3_d6",
                "tierLabel": "transform",
                "branchTag": "connected_speech_decode",
                "errorTags": ["ielts:connected_speech", "double_consonant"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 循环纺织纤维回收讲座：连读剥离与从句压缩笔记填空",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Turning to circular fashion engineering, blended cotton-polyester shirts used to resist mechanical shredding because synthetic threads melted onto steel blades.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Last year, a Scandinavian consortium launched an enzymatic initiative that dissolves cotton cellulose cleanly while leaving intact polyester filaments ready for spinning.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Factory trials show the closed-loop bath can accommodate dyed garments without toxic chlorine bleaching.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Circular Textile Fibre Recovery\n• Breakthrough: an enzymatic ____ separates cotton from intact polyester threads\n• Advantage: closed-loop baths can ____ coloured clothing without chlorine bleach",
                    "answers": [["initiative"], ["accommodate"]],
                    "explanation": "第 1 空从辅元连读 enzymatic_initiative 中剥离单数抽象名词 initiative；第 2 空情态动词 can 后锁动词原形，coloured clothing 同义对应 dyed garments，精准拼出双 c 双 m 的 accommodate。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il16_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "deep_paraphrase",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L4_8, "stage_4", "L4.8", 5),
                "errorTags": ["ielts:connected_speech", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 生态绿植屋顶五年审计讲座全真通关（L4.8 cue #5）",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Turning finally to our concluding lecture section on urban green roofs, let's review the five-year Berlin audit.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Could you remind us how local authorities persuaded commercial warehouse owners to plant rooftops in the first place?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "It began under a municipal initiative that rewarded builders who accommodated native bees on flat commercial roofs.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Moving on to thermal performance, sensors documented a striking cooling phenomenon during July heatwaves as rooftop plants released stored moisture.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "By contrast with bare tar roofs, protective soil layers halved annual roof maintenance costs and came with a twenty-year leak warranty.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Urban Green Roofs — Five-Year Berlin Audit\n• Policy driver: a municipal [0] rewarded builders for creating rooftop bee habitats\n• Thermal finding: plant moisture release produced a clear cooling [1] in July\n• Financial gain: halved yearly [2] costs alongside a 20-year leak warranty",
                    "answers": [["initiative"], ["phenomenon"], ["maintenance"]],
                    "explanation": "第 1 空穿透辅元连读 a municipal_initiative 抓单数 initiative；第 2 空凭冠词 a clear cooling 锁死单数原形 phenomenon；第 3 空 yearly 替换 annual，零失误拼出 main-te-nance！",
                },
            },
            {
                "drillId": "il16_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "abstract_academic_lexis",
                "errorTags": ["plural_omission", "vowel_order"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 菌丝体声学建材讲座：深层主被动改写与高危学术词实战",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Moving on to bio-based interior materials, agricultural hemp husks bound with fungal mycelium form lightweight acoustic tiles for concert auditoria.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Acoustic laboratory statistics demonstrate that porous mycelium tiles absorb mid-frequency speech echo more effectively than petrochemical foam.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Once kilned at ninety degrees, the panels become inert and require zero chemical maintenance over a thirty-year lifespan.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Fungal Mycelium Acoustic Panels\n• Evidence: laboratory ____ confirm superior mid-frequency echo absorption\n• Durability: kilned panels need no chemical ____ across three decades",
                    "answers": [["statistics"], ["maintenance"]],
                    "explanation": "第 1 空复数谓语 confirm（对应原音 demonstrate）锁死表实验统计数据的复数词 statistics；第 2 空 need no 替换 require zero，across three decades 替换 over a thirty-year lifespan，锁定 maintenance。",
                },
            },
            {
                "drillId": "il16_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "connected_speech_decode",
                "errorTags": ["ielts:connected_speech", "plural_omission"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "穿透连读『an_unusual germination ____』：空前不定冠词 an 与形容词严格锁死希腊源单数抽象名词原形！",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Inside permafrost seed vaults on Svalbard, botanists observed an unusual germination phenomenon among century-old barley grains after brief cold-plasma exposure.",
                            "accent": "en-GB",
                            "gender": "female",
                        }
                    ],
                    "speakText": "Botanists observed an unusual germination phenomenon among century-old barley grains.",
                    "contextBefore": "Botanists observed an unusual germination ",
                    "contextAfter": " among century-old barley grains.",
                    "answers": ["phenomenon"],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il16_1",
                "cardType": "rule",
                "ruleTitleZh": "Part 4 深层改写与连读破壁律：认准等价结构块，剥离前词尾辅音还原元音实词",
                "coreFormula": "yearly⇄annual | cut by 50%⇄halved | for V-ing⇄who V-ed | /l_ɪ/ /n_ɪ/ 连读先切掉前词尾音再写词首 i-/a-",
                "pitfallSummaryZh": "高分段绝不能傻等卷面形容词原词出现；听 municipal_initiative 或 aims_to_accommodate 时，切忌把连读过来的 /l/ /n/ 当词首或漏写双 c 双 m。",
                "remediationRoute": {
                    "unitId": "IL16",
                    "atomId": "atom:ielts:listening_il16",
                    "stageIndex": 2,
                    "sliceId": "il16_sl1_structural_paraphrase",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL16&stage=2",
                    "labelZh": "回看 IL16 深层结构改写与连读剥离机制",
                },
                "variants": [
                    make_variant(
                        "il16_dep1_v1",
                        "卷面印着 '• Outcome: reduced yearly heating bills by 50%'，录音哪句话是该笔记最典型的 Part 4 深层同义改写？",
                        "Triple-glazed skylights halved annual winter heating expenditure.",
                        [
                            ("Triple-glazed skylights doubled annual winter heating expenditure.", "doubled（翻倍增加）与 reduced... by 50%（削减一半）的增减方向彻底相反。", "synonym_paraphrase"),
                            ("Residents paid fifty pounds extra per month for skylight repairs.", "每月多付五十英镑维修费与全年取暖账单减半毫无等价同义关系。", "listening_distractor"),
                            ("Annual heating tariffs will be reviewed after a fifty-year lease.", "把百分比 50% 偷换成了五十年租约（fifty-year lease），属于数字单位错位陷阱。", "listening_distractor"),
                        ],
                        "halved = reduced by 50%，annual = yearly，expenditure = bills，三组学术同义换血严丝合缝。",
                        speak_text="Triple-glazed skylights halved annual winter heating expenditure.",
                        example_sentence="Protective soil layers halved annual roof maintenance costs.",
                        example_zh="保护性土层将每年的屋顶维护成本降低了一半。",
                    ),
                    make_variant(
                        "il16_dep1_v2",
                        "听到快语速句 'A regional_initiative funded hostels that_accommodated visiting researchers.'，两处划线连读区的核心词标准拼写是？",
                        "initiative / accommodated",
                        [
                            ("linitiative / acommodated", "把 regional 词尾连读过来的 /l/ 误并入下一词词首，且 accommodated 漏写了一个 c。", "ielts:connected_speech"),
                            ("initiative / accomodated", "accommodated 漏掉了第二组双写字母中的 m（应为双 c 双 m：ac-com-mo-dated）。", "double_consonant"),
                            ("initiativ / accommodated", "漏掉了名词后缀 -ive 末尾不发音的字母 e，导致拼写残缺。", "silent_letter"),
                        ],
                        "切开 /l_ɪ/ 连读边界得 initiative；守住双 c 双 m 铁律得 accommodated。",
                        speak_text="A regional initiative funded hostels that accommodated visiting researchers.",
                        example_sentence="This municipal initiative aims to accommodate urban wildlife.",
                        example_zh="这项市政新倡议旨在为城市野生动物提供栖居空间。",
                    ),
                    make_variant(
                        "il16_dep1_v3",
                        "Part 3/4 题干问 'Which result surprised BOTH engineers?'，录音中女方说 'Low crane costs weren't a shock to me, though bees surprised Toby; what caught us both off guard was noise reduction.' 应选？",
                        "Indoor noise reduction",
                        [
                            ("Wild bees arriving early", "蜜蜂早到只让 Toby 单方略感惊讶，女方并未对此感到震惊，不满足题干范围限定词 BOTH。", "ielts:speaker_confusion"),
                            ("Low crane installation costs", "女方明确表示吊装成本低完全不意外（weren't a shock to me），属于已排除背景。", "listening_distractor"),
                            ("High waterproof membrane fees", "录音全程未提及防水膜费用高昂，属于无中生有干扰项。", "tfng_overinference"),
                        ],
                        "题干带 BOTH 时必须淘汰单方观点，caught us both off guard = surprised both engineers -> Indoor noise reduction。",
                        speak_text="What genuinely caught us both off guard was the indoor noise reduction.",
                        example_sentence="What caught both architects off guard was the fifty percent noise reduction.",
                        example_zh="让两位建筑师都大感意外的是室内噪音降低了一半。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il16_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 4 高危抽象学术词铁律：a phenomenon 单数锁死，statistics 带 s，maintenance 中间拼 te",
                "coreFormula": "a/an + phenomenon (单) vs phenomena (复) | statistics + 复数动词 | main-TE-nance (绝非 maintainance!)",
                "pitfallSummaryZh": "希腊源名词 phenomenon 的词尾 -on 是单数、-a 才是复数（与普通英文词直觉相反）；动词 maintain 变名词时中间双元音 ai 必须缩减为单字母 e（maintenance）。",
                "remediationRoute": {
                    "unitId": "IL16",
                    "atomId": "atom:ielts:listening_il16",
                    "stageIndex": 2,
                    "sliceId": "il16_sl3_abstract_nouns",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL16&stage=2",
                    "labelZh": "回看 IL16 抽象学术名词单复数与中音节拼写机制",
                },
                "variants": [
                    make_variant(
                        "il16_dep2_v1",
                        "Part 4 填空：'Satellite radar detected an unusual atmospheric ____ above the glacier.'（ONE WORD ONLY），应填？",
                        "phenomenon",
                        [
                            ("phenomena", "空前有单数不定冠词 an unusual atmospheric ____，填复数形式 phenomena 直接触发语法判错。", "plural_omission"),
                            ("phenomenons", "phenomenon 源于希腊语，单数即 phenomenon，复数为 phenomena，标准学术英语无 phenomenons 复数题解。", "plural_omission"),
                            ("phenominon", "第三音节弱读央元音受听觉误导把字母 e 错拼成了 i（正确应为 phe-no-me-non）。", "vowel_order"),
                        ],
                        "不定冠词 an 严格锁定单数可数原形 phenomenon，牢记 phe-no-me-non 元音序列。",
                        speak_text="Satellite radar detected an unusual atmospheric phenomenon above the glacier.",
                        example_sentence="Temperature logs revealed an intriguing cooling phenomenon in July.",
                        example_zh="温度记录揭示了七月份一种有趣的降温现象。",
                    ),
                    make_variant(
                        "il16_dep2_v2",
                        "Part 4 填空：'Protective gravel layers halved annual roof ____ costs.'（ONE WORD ONLY），拼写完全正确的是？",
                        "maintenance",
                        [
                            ("maintainance", "掉入头号派生拼写陷阱：动词 maintain 变名词后中间音节弱化变形为 -te-，绝不能保留 -tain-。", "vowel_order"),
                            ("maintenence", "后缀元音混淆：-ance 名词尾错写成了 -ence（正确应为 main-te-nance）。", "vowel_order"),
                            ("maintanance", "第二音节与后缀元音连环拼错，未能掌握 main-te-nance 三段记忆切片。", "vowel_order"),
                        ],
                        "把该词按三拍切分背死：main + te + nance -> maintenance，彻底杜绝 maintainance 手滑。",
                        speak_text="Protective gravel layers halved annual roof maintenance costs.",
                        example_sentence="Routine maintenance prevents structural roof leaks during winter storms.",
                        example_zh="日常维护保养能防止冬季暴风雨期间出现屋顶结构渗漏。",
                    ),
                    make_variant(
                        "il16_dep2_v3",
                        "Part 4 填空：'Updated freight ____ confirm that rail cargo emits far less carbon than road haulage.'（ONE WORD ONLY），应填？",
                        "statistics",
                        [
                            ("statistic", "空后谓语动词 confirm 为复数原形（未加 -s），且此处意为『最新货运统计数据』，漏写词尾 -s 必错。", "plural_omission"),
                            ("statisticks", "词尾清辅音簇拼写错误，现代英语『统计数据』结尾仅拼作 -ics 而无字母 k。", "vowel_order"),
                            ("stastics", "快语速下吞掉了中间轻读音节 -tis-，导致少写两个字母（应为 sta-tis-tics）。", "ielts:connected_speech"),
                        ],
                        "空后复数动词 confirm 与『统计数据』语义双重锁死末尾必带 -s 的 statistics。",
                        speak_text="Updated freight statistics confirm that rail cargo emits far less carbon than road haulage.",
                        example_sentence="Recent statistics confirm a sharp decline in coastal warehouse leaks.",
                        example_zh="最新统计数据证实沿海仓库渗漏事故大幅下降。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_PART34_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL17 — 全卷统筹冲刺：跨区黄金 30 秒抢读、跟丢瞬时止损与终场 120 秒拼写核验 (L6.5)
# =============================================================================
UNIT_IL17: Dict[str, Any] = {
    "unitId": "IL17",
    "atomId": "atom:ielts:listening_il17",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 17,
    "code": "IL17",
    "titleZh": "全卷统筹冲刺：跨区黄金 30 秒抢读、跟丢瞬时止损与终场 120 秒拼写核验",
    "subtitleZh": "贯通 Part 1–4 偷时间跨区抢读轴、双锚点防跟丢复位、高频长难词零延迟盲打与机考终场 120 秒三项生死排查",
    "estimatedMinutes": 22,
    "passThresholdPct": 80,
    "legacyAliases": ["L6.5"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么平时单练一篇总能对八九个，一上全卷 30 分钟连播却在 Part 3/4 读不完题、拼写还连环手滑？",
        "scenarioContextZh": "真实考场紧张感会吞掉近三成工作记忆：如果你把 Part 1 结束后的 30 秒真拿去检查电话号码，到了 Part 3 面对三十行长选项根本来不及读完；而听到 accommodation 停顿想 3 秒几个 c 几个 m，后两题早已滑过！",
        "contrastivePair": {
            "wrongSentence": "Spent Part 1's 30s re-checking 'Sunday' -> entered Part 3 blind & misspelled 'accomodation'.",
            "wrongNoteZh": "浪费前半场宝贵的跨区抢读窗口，且长难词拼写占用过多工作记忆，引发后半场读题与听音双崩盘。",
            "rightSentence": "All exchange students must confirm their campus accommodation before downloading the itinerary.",
            "rightNoteZh": "Part 1/2 结尾 30 秒全额前移抢读后区长题；听音时凭肌肉本能零延迟敲出双 c 双 m 的 accommodation 与 itinerary。",
            "speakRightText": "All exchange students must confirm their campus accommodation before downloading the itinerary.",
        },
        "cognitiveInsightZh": "全卷稳拿高分靠三套考场战术纪律：① 跨区偷时间轴——前两节结尾的检查窗口一律向后预支给 Part 3 长单选与 Part 4 十空语法槽预判；② 双锚点止损律——视线永远同挂『当前题 + 下一题硬锚点』，卡壳超 2 秒立刻断舍离；③ 机考终场 120 秒只查『字数红线去重、冠词单复数匹配、双写与弱读中音节拼写』。",
        "entryQuickCheck": make_quick_check(
            "il17_s1_qc",
            "全卷模考中 Part 1 最后一题刚播完，耳机响起 'You now have half a minute to check your answers to Part 1.'，此时最科学的动作是？",
            "立即翻到后区提前划出第三部分长选项的核心差异谓语与极性词",
            [
                ("逐字反复检查 Part 1 刚刚填完的十个简单星期、月份与电话数字确保万无一失", "把黄金 30 秒耗在低难度已填项上，会导致进入 Part 3 时毫无读题余量而被长选项淹没。", "slow_reflex"),
                ("闭目养神放松三十秒恢复精力，等播音员正式念出 Part 2 标题后再开始看题", "听力高分铁律是永远比音频快半拍，放弃 30 秒预读窗口等于主动交出审题主动权。", "slow_reflex"),
                ("趁这三十秒把 Part 1 答案先在草稿纸上工整抄写三遍练习英文书法", "机考直接在答题框输入且终场仅有两分钟，重复抄写草稿纯属浪费宝贵的抢读预算。", "slow_reflex"),
            ],
            "Part 1/2 结尾的 30 秒是全卷最珍贵的跨区抢读储备金，必须全部前移投入阅读负载最重的 Part 3 与 Part 4。",
            speak_text="You now have half a minute to check your answers.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il17_sl1_preview_pacing",
                "branchTag": "cross_section_preview",
                "badge": "全卷统筹 1",
                "headlineZh": "黄金 30 秒三步抢读法：字数红线 -> 冠词语法槽 -> 锚点发音默念",
                "explanationZh": "抢读新题组 30 秒三步硬动作：① 圈字数红线（ONE WORD ONLY vs AND/OR A NUMBER）；② 看空前限定词锁词形（a mandatory ____ 锁单数，无冠词可数泛指预标 -s）；③ 脑海默念空前锚点英文读音激活听觉表征。",
                "formulaText": "30秒抢读 = ① 圈字数红线 -> ② 标冠词/单复数槽 (a/an=单数) -> ③ 默念锚点英文读音激活听觉",
                "contrastivePair": {
                    "wrongSentence": "Note: 'a mandatory ____' -> wrote 'prerequisites' without checking the article 'a'.",
                    "wrongNoteZh": "播音前未圈出空前不定冠词 a，交卷前也未做冠词一致性校验，白白因多写复数 -s 丢分。",
                    "rightSentence": "Passing the laboratory safety quiz is a mandatory prerequisite for chemistry students.",
                    "rightNoteZh": "抢读期即由 a mandatory 锁死单数可数名词槽，听到 pre-req-ui-site 稳准落笔零复数。",
                    "speakRightText": "Passing the laboratory safety quiz is a mandatory prerequisite for chemistry students.",
                },
                "microCheck": make_quick_check(
                    "il17_s2_qc1",
                    "抢读填空题干 'Delegates must retain an original ____ for travel reimbursement.'（ONE WORD ONLY），未播音前即可 100% 锁定的语法约束是？",
                    "受空前冠词与形容词限定，该空必填单数可数名词且严禁误加复数词尾",
                    [
                        ("因为空前印有元音冠词 an，填入空格的那个核心名词自身必须以元音字母开头", "冠词 an 紧邻的是以元音开头的已印形容词 original，其后的核心名词完全可以辅音开头（如 receipt）。", "listening_wordlimit"),
                        ("为了确保报销凭证语义完整，空格处应当一并填入 original receipt 两个单词", "既违反 ONE WORD ONLY 一词上限，又重复抄写了横线前已印好的形容词 original。", "listening_wordlimit"),
                        ("空格后紧跟介词 for，因此横线上只能填入动名词或副词来修饰报销动作", "an original ____ for... 是标准名词短语结构，中心槽位必为单数可数名词而非副词。", "listening_distractor"),
                    ],
                    "an 的元音连读由紧邻的 original 满足，而整个冠词短语 an original ____ 铁定要求填入单数可数名词。",
                    speak_text="Delegates must retain an original receipt for travel reimbursement.",
                ),
            },
            {
                "sliceId": "il17_sl2_lost_place_recovery",
                "branchTag": "lost_place_recovery",
                "badge": "全卷统筹 2",
                "headlineZh": "双锚点并行视线与跟丢 2 秒止损律：听到下题锚点立即弃卒保车",
                "explanationZh": "跟丢源于单点死盯当前题。必须采用双锚点并行视线：主视线盯 Q24，余光挂住 Q25 的专名/时间桩；一旦听到 Q25 标志词，说明 Q24 已滑过，2 秒内立刻跳到 Q25 止损保全局！",
                "formulaText": "视线同挂 [Qn 当前槽 + Qn+1 硬锚点] -> 听到 Qn+1 路标或纠结 >2 秒 -> 立即跳过 Qn 锁死 Qn+1",
                "contrastivePair": {
                    "wrongSentence": "Missed Q24 -> kept staring at Q24 while 'Friday's keynote lecture relocated...' played.",
                    "wrongNoteZh": "单点死守已滑过的 Q24，导致本来极易抓到的 Q25（Friday's keynote -> central auditorium）连环陪葬。",
                    "rightSentence": "Due to air-conditioning maintenance, Friday's keynote lecture relocated to the central auditorium.",
                    "rightNoteZh": "余光一扫到下一题硬锚点 Friday's keynote lecture 在耳机响起，立即空降落笔 central auditorium。",
                    "speakRightText": "Due to air-conditioning maintenance, Friday's keynote lecture relocated to the central auditorium.",
                },
                "microCheck": make_quick_check(
                    "il17_s2_qc2",
                    "你在听 Q16 时没反应出同义替换，突然耳机里清晰念出 Q17 题干里印着的专名 'Turning to Friday's keynote lecture, the venue shifted to the central auditorium.' 此时你应该？",
                    "果断放空已滑过的旧题，立刻填好第 17 空并把余光挂向下一题硬锚点",
                    [
                        ("趁现在还记得 Q16 刚才那半句模糊发音，先花八秒把 Q16 猜出来再回头想 Q17", "花八秒猜旧题不仅大概率猜错，还会把刚听清的 Q17 遗忘并继续漏掉 Q18。", "slow_reflex"),
                        ("把刚刚听到的 auditorium 强行填进 Q16，寄希望于录音打乱了题目先后顺序", "雅思听力填空与单选严格遵循顺序原则，Friday's keynote 已确凿标志进入 Q17。", "ielts:signpost_miss"),
                        ("举手示意监考员耳机刚才出现了两秒杂音，请求将音频倒回 Q16 重新播放", "全考场统一播音绝无中途倒回重播可能，中断听音只会损失更多后续题目。", "slow_reflex"),
                    ],
                    "顺序出题铁律下，听到 Q17 硬锚点即证明 Q16 已翻篇；秒抓 Q17 并挂住 Q18 才能把损失锁死在 1 题以内。",
                    speak_text="Turning to Friday's keynote lecture, the venue shifted to the central auditorium.",
                ),
            },
            {
                "sliceId": "il17_sl3_transfer_spell_audit",
                "branchTag": "transfer_spell_audit",
                "badge": "全卷统筹 3",
                "headlineZh": "1.2x 指尖零延迟本能与机考终场 120 秒三项生死排查清单",
                "explanationZh": "机考播音结束后仅 120 秒检查时间，须边听边敲（可用 ALL CAPS 免大小写顾虑）。最后 120 秒只查三项：① 删横线前后已印重复词/符号（£、campus、central）；② 核冠词与单复数；③ 查 accommodation（双c双m）、maintenance（-te-）、itinerary（-ne-ra-）、prerequisite 拼写。",
                "formulaText": "终场 120s 三查：① 删已印重复词防超限 | ② 核冠词与单复数一致 | ③ 查双写 (accommodation) 与中音节 (itinerary)",
                "contrastivePair": {
                    "wrongSentence": "Typed 'campus accomodation' (2 words + missing m) and 'itenary' in final check.",
                    "wrongNoteZh": "既重复敲了空前已印词 campus 导致超字数，又把 accommodation 少写一个 m、itinerary 吞掉中音节 -er-。",
                    "rightSentence": "Confirm campus accommodation first, then download your orientation itinerary.",
                    "rightNoteZh": "剔除已印词仅留一词核心，ac-com-mo-da-tion 双 c 双 m 与 i-ti-ne-ra-ry 五音节拼写分毫不差。",
                    "speakRightText": "Confirm campus accommodation first, then download your orientation itinerary.",
                },
                "microCheck": make_quick_check(
                    "il17_s2_qc3",
                    "机考最后 90 秒核查四道『ONE WORD ONLY』已填答案，下列哪一组拼写全部零失误、可直接交卷拿满分？",
                    "accommodation / maintenance / itinerary / prerequisite",
                    [
                        ("accomodation / maintenance / itinerary / prerequisite", "第一词 accomodation 漏写了第二组双写辅音 m（标准拼法必为双 c 双 m：accommodation）。", "double_consonant"),
                        ("accommodation / maintainance / itinerary / prerequisite", "第二词 maintainance 错误保留了动词词干 -tain-（标准名词中音节必为 -te-：maintenance）。", "vowel_order"),
                        ("accommodation / maintenance / itinery / prerequsite", "后两词双双吞音漏字母：itinerary 漏了 -ar- 音节，prerequisite 漏了第二个 i。", "vowel_order"),
                    ],
                    "四大考场最高频长难词：ac-com-mo-da-tion、main-te-nance、i-ti-ne-ra-ry、pre-req-ui-site 拼写全部准确无误。",
                    speak_text="Please check accommodation, maintenance, itinerary, and prerequisite before submitting.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il17_we_fulltest_pacing",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "全真跨题型连播压测慢镜头：30 秒槽位预判、改口捕捉与终场 120 秒排查",
            "questionTypeLabel": "Full-Test Pacing & Note Audit (ONE WORD ONLY)",
            "contextPassageOrTranscript": "Director: Welcome to the autumn exchange briefing. First, regarding housing: all visiting students must confirm their campus accommodation online by Wednesday before downloading the welcome itinerary.\nOfficer: Sorry to jump in with a quick venue update, Dr. Cole—the handbook lists Friday's keynote in the Main Library, though due to routine air-conditioning maintenance we've relocated that lecture to the central auditorium.\nDirector: Right, thank you, Liam. Finally, if you're taking laboratory modules, passing the online safety quiz is a mandatory prerequisite before your student card unlocks any chemistry rooms.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Welcome to the autumn exchange briefing. First, regarding housing: all visiting students must confirm their campus accommodation online by Wednesday before downloading the welcome itinerary.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Sorry to jump in with a quick venue update, Dr. Cole—the handbook lists Friday's keynote in the Main Library, though due to routine air-conditioning maintenance we've relocated that lecture to the central auditorium.",
                    "accent": "en-AU",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Right, thank you, Liam. Finally, if you're taking laboratory modules, passing the online safety quiz is a mandatory prerequisite before your student card unlocks any chemistry rooms.",
                    "accent": "en-GB",
                    "gender": "female",
                },
            ],
            "questionStem": "Exchange Briefing (ONE WORD ONLY) — Housing: confirm campus (1) ____ before getting the welcome (2) ____ | Friday Keynote: moved to the central (3) ____ | Lab Entry: safety quiz is a mandatory (4) ____",
            "answerSummaryZh": "(1) accommodation（空前已有 campus 勿重抄，双 c 双 m 不可数）；(2) itinerary（五音节拼齐）；(3) auditorium（跳过手册旧址，抓搬迁后新场馆）；(4) prerequisite（a mandatory 锁单数原形）。",
            "steps": [
                {
                    "stepId": "il17_we_st1",
                    "stepBadge": "第 1 步 · 圈红线前缀并盲听初判",
                    "instructionZh": "先锁死一词上限红线、空前已印词（campus / central）与单数冠词槽，点击播放键盲听全段迎新说明，完成下方盲听初判后继续。",
                    "focusHighlights": [
                        {"text": "ONE WORD ONLY", "role": "signal", "label": "一词红线严禁带修饰词"},
                        {"text": "campus (1) ____", "role": "object", "label": "已印campus勿重抄"},
                        {"text": "Friday Keynote", "role": "signal", "label": "双锚点跨句定位桩"},
                        {"text": "a mandatory (4) ____", "role": "subject", "label": "冠词a锁死单数名词"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il17_we_st1_qc",
                        "盲听交换生迎新简报后，干事与主任分别传达了哪两项变动或前提？",
                        "周五讲座因空调维护由图书馆迁中央礼堂；过安全测验才解锁化学室",
                        [
                            ("周五讲座照常在手册印的主图书馆办；进实验室后再现场领纸质安全卷", "主图书馆因空调维护已迁中央礼堂，且安全测验须在线上提前通过。", "ielts:self_correction"),
                            ("须先下载日程表才能确认校内住宿；人文社科学生也必考化学安全测验", "须周三前先确认住宿再下日程表，且测验仅针对选修实验模块的同学。", "listening_distractor"),
                            ("因中央礼堂空调故障改去化学楼办讲座；学生卡权限已对全员自动激活", "空调维护停用的是主图书馆，且未通过线上测验前学生卡无法开化学室。", "ielts:self_correction"),
                        ],
                        "锁定先确认住宿再下日程、因空调维护迁往中央礼堂及安全测验先决条件。",
                    ),
                },
                {
                    "stepId": "il17_we_st2",
                    "stepBadge": "第 2 步 · 盲听首轮零延迟盲打长难双词",
                    "instructionZh": "重听第一轮发言：在不占后续听音工作记忆的前提下，剔除已印词 campus，核验第 (1)、(2) 空高频长难词的双写与弱读中音节。",
                    "eliminatedDistractors": [
                        {"label": "campus accommodation", "trapTypeZh": "重抄已印前缀超字数", "reasonZh": "横线前已印出 campus，且字数上限为 ONE WORD ONLY，多写必判零分。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il17_we_st2_qc",
                        "根据盲听到的首轮发言，第 (1) 空与第 (2) 空零拼写失误的一词答案组合是？",
                        "(1) accommodation / (2) itinerary",
                        [
                            ("(1) accomodation / (2) itinerary", "第 (1) 空掉入双写陷阱：少写了一个字母 m（正确须为双 c 双 m：accommodation）。", "double_consonant"),
                            ("(1) accommodation / (2) itinery", "第 (2) 空快语速下漏掉了弱读中音节 -ar-（正确五音节为 itinerary）。", "vowel_order"),
                            ("(1) accommodations / (2) itinerary", "英式学术英语中校园住宿为不可数名词，原音无 -s，误加复数判错。", "plural_omission"),
                        ],
                        "首轮发言要求先在线确认校园住宿再下载迎新日程表，剔除已印词后锁定 accommodation 与 itinerary。",
                    ),
                },
                {
                    "stepId": "il17_we_st3",
                    "stepBadge": "第 3 步 · 盲听场地变更排雷与冠词单数终审",
                    "instructionZh": "重听后两轮：淘汰学生手册上的旧场地干扰，并用空前不定冠词 a mandatory 校验第 (4) 空单复数。",
                    "focusHighlights": [
                        {"text": "central (3) ____", "role": "object", "label": "跳过旧场地抓搬迁终值"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il17_we_st3_qc",
                        "盲听后两轮发言，第 (3) 空新场地与第 (4) 空实验室准入条件应分别填入？",
                        "(3) auditorium / (4) prerequisite",
                        [
                            ("(3) library / (4) prerequisite", "误抓了学生手册上印制的旧场地主图书馆，漏听了转折后因空调维护而搬迁的更新通知。", "ielts:self_correction"),
                            ("(3) auditorium / (4) prerequisites", "无视题干空前的不定冠词 a mandatory ____，画蛇添足多加了复数词尾 -s。", "plural_omission"),
                            ("(3) maintenance / (4) prerequisite", "“维护”只是空调检修这一换场原因，而非迁往中央场馆的目标建筑名词。", "listening_distractor"),
                        ],
                        "干事在转折后说明讲座已迁入中央礼堂（填 auditorium）；末句不定冠词 a mandatory 锁死单数名词 prerequisite。",
                    ),
                },
                {
                    "stepId": "il17_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词执行终场 120 秒三项核查",
                    "instructionZh": "对照完整台词模拟终场 120 秒扫视：① 四空均为 1 词无重抄；② prerequisite 匹配冠词 a；③ 四大长难词双写与中音节全部过关。",
                    "focusHighlights": [
                        {"text": "campus accommodation", "role": "object", "label": "双c双m头号必拼词"},
                        {"text": "welcome itinerary", "role": "object", "label": "i-ti-ne-ra-ry五音节"},
                        {"text": "relocated that lecture to the central auditorium", "role": "verb", "label": "场地变更终值定位"},
                        {"text": "a mandatory prerequisite", "role": "subject", "label": "冠词a锁单数准入词"},
                    ],
                    "takeawayRuleZh": "播音前圈冠词与已印词省去一半失误，播音中双锚点紧咬转折改口，终场 120 秒专杀双写、中音节吞音与单复数尾巴。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il17_s3_d1",
                "tierLabel": "locate",
                "branchTag": "transfer_spell_audit",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L6_5, "stage_6", "L6.5", 0),
                "errorTags": ["double_consonant", "vowel_order"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L6.5 cue #0：their 弱读为 /ðə/，the 在元音前读 /ðiː/；第一空牢记双 c 双 m，第二空紧抓五音节弱读中音节 -ne-ra-！",
                    "speakText": "Actually, all exchange students must confirm their campus accommodation before downloading the orientation itinerary.",
                    "template": "Actually, all exchange students must confirm their campus [0] before downloading the orientation [1].",
                    "expectedWords": ["accommodation", "itinerary"],
                },
            },
            {
                "drillId": "il17_s3_d2",
                "tierLabel": "locate",
                "branchTag": "lost_place_recovery",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L6_5, "stage_6", "L6.5", 1),
                "errorTags": ["vowel_order", "ielts:self_correction"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L6.5 cue #1：relocated to 中 to 弱读为 /tə/；第一空注意中音节 -te-，第二空抓准场地变更后的四音节礼堂名词！",
                    "speakText": "Due to routine air-conditioning maintenance, Friday's keynote lecture has relocated to the central auditorium.",
                    "template": "Due to routine air-conditioning [0], Friday's keynote lecture has relocated to the central [1].",
                    "expectedWords": ["maintenance", "auditorium"],
                },
            },
            {
                "drillId": "il17_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "cross_section_preview",
                "audioSpriteRef": _verified_sprite_ref(_LEGACY_L6_5, "stage_6", "L6.5", 3),
                "errorTags": ["plural_omission", "vowel_order"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L6.5 cue #3：黄金 30 秒冠词槽位锁定——空前出现 a mandatory，空格必填单数可数抽象名词（切勿漏写第二个字母 i）！",
                    "contextBefore": "Passing the laboratory safety quiz is a mandatory ",
                    "contextAfter": " for all first-year chemistry undergraduates.",
                    "answers": ["prerequisite"],
                    "speakText": "Before you touch any equipment, please remember that passing the laboratory safety quiz is a mandatory prerequisite for all first-year chemistry undergraduates.",
                },
            },
            {
                "drillId": "il17_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "cross_section_preview",
                "errorTags": ["listening_wordlimit", "ielts:self_correction"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "黄金 30 秒预判压测：已印前缀去重与临时场地改口双防线",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Good afternoon. Before delegates collect their badges for the marine symposium, let me run through two urgent updates.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Is poster registration still in the Harbour Wing, and do presenters still pay a twenty-five-pound printing fee?",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Actually, pipe repairs closed the Harbour Wing this morning—or rather, they've shut the whole east corridor—so poster registration has moved to the central pavilion. And we've waived the twenty-five-pound fee; delegates only leave a refundable locker deposit of fifteen pounds.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Marine Symposium Urgent Updates\n• Relocated poster desk: inside the central ____\n• Refundable locker deposit: £ ____",
                    "answers": [["pavilion"], ["15", "fifteen"]],
                    "explanation": "抢读期即圈出已印前缀 central 与货币符号 £：第 1 空跳过封闭的 Harbour Wing，在 moved to the central 后仅填 pavilion（注意单 l！）；第 2 空跳过已免除的 25 镑打印费，抓尾音节重读 fifteen -> 填 15。",
                },
            },
            {
                "drillId": "il17_s3_d5",
                "tierLabel": "transform",
                "branchTag": "lost_place_recovery",
                "errorTags": ["ielts:signpost_miss", "ielts:speaker_confusion"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 双锚点极速复位训练（连续两题快节奏切换防连环崩盘）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Clara and Jude, we only have three minutes before your tutorial ends, so let's quickly lock in your ethics form and your pilot archive audit.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "I assumed we needed signatures from every school headteacher before submitting the ethics form, Dr. Ross.",
                            "accent": "en-AU",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Only once your main trial starts next term—for this month's draft submission, my supervisor signature alone covers you. Moving straight on to the pilot archive audit: Jude, how did Monday's catalogue check go?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Half the nineteenth-century parish ledgers were out for rebinding, so Clara and I switched our pilot audit to digital shipping manifests instead.",
                            "accent": "en-US",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il17_s3_d5_q1",
                            "What is required for this month's draft ethics submission?",
                            "Only the tutorial supervisor's signature on the form",
                            [
                                ("Written signatures collected from every local school headteacher", "校长签名被导师限定为 next term 正式实验阶段才需要，本月初稿阶段属于将来时干扰项。", "ielts:tense_polarity"),
                                ("Joint approval from the external parish archive binding team", "古籍重新装订团队出现在下一题档案核查板块，与本月伦理表初稿审批无关。", "ielts:signpost_miss"),
                                ("A full transcript of Jude's Monday shipping manifest check", "航运舱单核查是 Moving straight on 之后的第二题内容，跨题串行误选。", "ielts:signpost_miss"),
                            ],
                            "紧盯本月限定词 this month's draft submission：my supervisor signature alone covers you 直接锁定仅需导师签字。",
                        ),
                        make_mcq_question(
                            "il17_s3_d5_q2",
                            "Why did the students switch their pilot archive audit to digital shipping manifests?",
                            "Half of the original parish ledgers had been sent away for rebinding",
                            [
                                ("Dr. Ross forbade undergraduates from handling nineteenth-century paper", "录音从未提及导师禁止本科生接触十九世纪纸本，真实原因是账册送去重新装订不在架。", "tfng_overinference"),
                                ("The online library catalogue crashed throughout Monday afternoon", "Jude 说顺利完成了 Monday's catalogue check，发现账册外出装订，并非目录系统崩溃。", "listening_distractor"),
                                ("Shipping manifests contained clearer handwriting than school records", "校方记录对应上一题伦理签字话题，Jude 改用数字化航运舱单纯粹因为教区账册送修不在馆。", "listening_distractor"),
                            ],
                            "一听到双锚点路标 Moving straight on to the pilot archive audit 立即切入第 2 题：out for rebinding = temporarily unavailable due to rebinding。",
                        ),
                    ],
                },
            },
            {
                "drillId": "il17_s3_d6",
                "tierLabel": "transform",
                "branchTag": "transfer_spell_audit",
                "errorTags": ["plural_omission", "silent_letter"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 终场 120 秒拼写生死验：英式拼写、不发音词尾与无冠词复数",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Turning to the National Library's digitisation programme, fragile handwritten index cards were merged into a searchable online catalogue accessible from any public library desk.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "To accelerate optical proofreading, archivists collaborated with overseas colleagues who verified regional place names across medieval maps.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Public launch workshops will take place next month inside the newly refurbished museum auditorium.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "National Library Digitisation Programme\n• Index cards merged into a searchable online ____\n• Proofreading assisted by overseas ____ checking medieval place names\n• Public launch workshops hosted in the museum ____",
                    "answers": [["catalogue"], ["colleagues"], ["auditorium"]],
                    "explanation": "终场三项核心拼写排查：① 英式标准拼写 catalogue（末尾带不发音 -ue）；② 空前 overseas 无冠词 a，『海外同僚』为可数泛指必填复数 colleagues（注意双 l + 中间 ea + 结尾 -gues！）；③ 四音节场馆词 auditorium。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il17_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "cross_section_preview",
                "errorTags": ["plural_omission", "double_consonant"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "全卷冲刺 Part 4 压轴盲打：小标题空降 + 冠词/不可数/双写三合一终审",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "In our final section on Antarctic ice-core drilling, let's start with team preparation. Completing cold-chamber survival training is a strict prerequisite for every visiting polar researcher.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Moving on to sub-glacial sampling, hot-water drills melt clean access shafts to recover ancient lake sediment without introducing surface microbes.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Finally, regarding base logistics, insulated modular pods provide windproof accommodation during four-month polar summer campaigns.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Antarctic Ice-Core Drilling Operations\nTeam Preparation\n• Cold-chamber survival training is a strict ____ for polar researchers\nSub-Glacial Sampling\n• Hot-water drills extract ancient lake ____ free of surface microbes\nBase Logistics\n• Modular pods supply windproof ____ throughout polar summers",
                    "answers": [["prerequisite"], ["sediment"], ["accommodation"]],
                    "explanation": "全卷三合一验收：① a strict ____ 冠词锁单数 prerequisite；② Moving on to sub-glacial sampling 换行空降，ancient lake ____ 填不可数地质词 sediment（零复数）；③ Finally, regarding base logistics 终章空降，零延迟敲出双 c 双 m 不可数词 accommodation。",
                },
            },
            {
                "drillId": "il17_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "lost_place_recovery",
                "errorTags": ["ielts:tense_polarity", "ielts:self_correction"],
                "drill": {
                    "kind": "mcq_multi",
                    "title": "全卷冲刺 Part 3 跨区抢读五选二（学术年会筹备组已敲定的两项日程变更）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Nadia and Colin, before we email the final conference itinerary tonight, let's verify which two schedule changes are officially confirmed.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "We talked about cancelling Thursday's poster networking hour, though fifteen external sponsors objected so Thursday's poster hour stays unchanged.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                        {
                            "speaker": "C",
                            "text": "Right. On the other hand, we've relocated Friday's opening keynote into the central auditorium due to extra registrations, and we've made the online lab safety briefing compulsory for all workshop visitors.",
                            "accent": "en-US",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "What about live-streaming the alumni dinner and extending Sunday's coach tour?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "We dropped the dinner live-stream over privacy rules, and extending Sunday's coach tour was deferred until next year's conference.",
                            "accent": "en-AU",
                            "gender": "male",
                        },
                    ],
                    "prompt": "Which TWO revisions to the annual research conference schedule have ALREADY been confirmed?",
                    "options": [
                        "Cancelling Thursday afternoon's sponsor poster networking hour",
                        "Moving Friday's opening keynote lecture to the central auditorium",
                        "Live-streaming the Saturday evening alumni awards dinner online",
                        "Requiring workshop visitors to complete an online safety briefing",
                        "Extending Sunday's coastal geology coach excursion by three hours",
                    ],
                    "correctIndices": [1, 3],
                    "choose": 2,
                    "explanation": "运用黄金 30 秒提前划出的五项差异动词逐一剪除：取消周四海报展因赞助商反对而维持原状 stays unchanged（淘汰 0）；晚宴直播因隐私规定被放弃 dropped（淘汰 2）；周日大巴延长被推迟到明年 deferred until next year（淘汰 4）；唯有『周五主旨演讲迁至中央礼堂（1）』与『访客必修线上安全简报（3）』已正式确认生效。",
                },
            },
            {
                "drillId": "il17_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "transfer_spell_audit",
                "errorTags": ["listening_wordlimit", "plural_omission"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "机考终场 120 秒答题框终审决策（字数去重 + 单复数 + 拼写联合排雷）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Attention all field-course applicants: before boarding Monday's coach outside the central auditorium, ensure you have uploaded an emergency contact form and packed waterproof boots for salt-marsh trenches.",
                            "accent": "en-GB",
                            "gender": "female",
                        }
                    ],
                    "questions": [
                        make_mcq_question(
                            "il17_s4_d3_q1",
                            "机考最后 60 秒检查题干 'Coach departure point: outside the central ____'（ONE WORD ONLY），看到输入框里草草敲着 'central auditerium'，最准确的修正操作是？",
                            "删去重复的已印词 central 并把核心词修正为 auditorium",
                            [
                                ("保留 central 不动，仅把后一个单词拼写修正为 central auditorium", "横线前已印有 the central，保留 central 不仅语义叠床架屋，更直接违反 ONE WORD ONLY 判零分。", "listening_wordlimit"),
                                ("删去已印词 central，并在词尾补上复数变为 auditoriums", "集合上车点特指校内那座中央大礼堂（the central auditorium），原音与语境均为单数。", "plural_omission"),
                                ("将整个框改填为 Monday coach 以匹配句子开头的出发时间信息", "题干问的是 departure point（出发地点）而非出发星期，偷换槽位语义彻底答非所问。", "listening_distractor"),
                            ],
                            "终场 120 秒头号救命动作：先删与空前 the central 重复的前缀词防超字数，再修正弱读元音 e->o 得满分一词 auditorium。",
                        )
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il17_1",
                "cardType": "rule",
                "ruleTitleZh": "全卷时间轴与防跟丢铁律：前区 30 秒向后抢读，双锚点挂下一题 2 秒止损",
                "coreFormula": "Part 1/2 结尾 30s -> 全额抢读 Part 3/4 | 视线同挂 [Qn + Qn+1 硬锚点] -> 听到 Qn+1 立即弃旧空降",
                "pitfallSummaryZh": "考场大忌是在简单题检查期发呆或在某道漏听题上停留回忆超过 2 秒；一旦错过下一题硬专名报幕，1 分小亏就会变成整节雪崩。",
                "remediationRoute": {
                    "unitId": "IL17",
                    "atomId": "atom:ielts:listening_il17",
                    "stageIndex": 2,
                    "sliceId": "il17_sl1_preview_pacing",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL17&stage=2",
                    "labelZh": "回看 IL17 跨区抢读时间轴与双锚点止损机制",
                },
                "variants": [
                    make_variant(
                        "il17_dep1_v1",
                        "Part 2 地图题刚播完，耳机提示有 30 秒检查时间，而你对刚才地图最后一道题仍有七成把握，此时最优策略是？",
                        "保留已有答案不纠结，立刻翻页用满三十秒划出后区长选项差异谓语",
                        [
                            ("把那 30 秒全部用来在脑海里重放刚才导游说的最后三句方位词反复确认", "没有重听机会时凭模糊记忆改答案极易把对改错，且直接导致 Part 3 零预读裸考。", "slow_reflex"),
                            ("先去精细检查 Part 1 的邮编大小写与日期拼写，剩余两秒再看 Part 3", "大小写与拼写应留到全卷结束后的 120 秒统一扫视，播音间隙每一秒都必须服务于后区预读。", "slow_reflex"),
                            ("趁间隙把 Part 3 所有长选项逐词翻译成工整的中文句子写在试卷空白处", "30 秒根本不可能逐词笔译长选项，只需圈题干限定词与选项间差异动词/极性词即可。", "slow_reflex"),
                        ],
                        "Part 3 阅读密度冠绝全卷，必须把 Part 1/2 攒下的两个 30 秒窗口全部投入划出 Part 3 差异谓语。",
                        speak_text="You now have half a minute to check your answers to Part 2.",
                        example_sentence="Use every thirty-second pause to preview upcoming Part 3 options.",
                        example_zh="利用每一个三十秒停顿提前抢读即将到来的第三部分长选项。",
                    ),
                    make_variant(
                        "il17_dep1_v2",
                        "做连续填空时 Q27 迟迟没等到预期原词，突然耳机念出 Q28 题干上的大写专名 'As for the Central Auditorium...'，你必须？",
                        "判定 Q27 已被同义改写滑过，瞬间放弃 Q27 并全力抓取 Q28 的核心答案词",
                        [
                            ("继续死等 Q27 的原词出现，认为播音员只是先顺带提了一嘴中央礼堂", "听力题目严格按原文出水顺序排列，Q28 硬专名报幕即宣告 Q27 所在语段已彻底结束。", "ielts:signpost_miss"),
                            ("把接下来在 Central Auditorium 句中听到的第一个名词填回 Q27 空格里", "把属于 Q28 语段的实词错位塞进 Q27，会导致 Q27 和 Q28 两道题双双答错。", "ielts:signpost_miss"),
                            ("停笔十秒钟努力回想刚才三十秒内的整段音频，试图复原 Q27 的同义词", "停笔回想十秒会让正在播放的 Q28 和紧随其后的 Q29 一并滑过，造成连环崩盘。", "slow_reflex"),
                        ],
                        "双锚点铁律：下一题硬专名就是上一题的终结哨音，2 秒内弃卒保车才能锁死止损边界。",
                        speak_text="As for the Central Auditorium, Friday's keynote has been moved to two o'clock.",
                        example_sentence="Friday's keynote lecture has relocated to the central auditorium.",
                        example_zh="周五的主旨演讲已迁至中央大礼堂举行。",
                    ),
                    make_variant(
                        "il17_dep1_v3",
                        "黄金 30 秒预读填空题 ' Completing the ethics module is a mandatory ____ for fieldwork.'（ONE WORD ONLY），播音前你能确定的槽位信息是？",
                        "空前不定冠词 a 与形容词 mandatory 严格锁死该空必填单数可数名词",
                        [
                            ("空后紧跟介词 for，因此该空必须填入过去分词或副词构成固定搭配", "a mandatory ____ 是典型『冠词 + 形容词 + 单数可数名词』结构，绝非副词或分词槽。", "listening_distractor"),
                            ("为防漏掉关键修饰，听音时应把 mandatory 与后面的名词连起来填两个词", "既违背 ONE WORD ONLY 一词上限，又与空前已印出的 mandatory 严重重复。", "listening_wordlimit"),
                            ("既然主语是动名词短语 Completing...，横线上必须填入复数名词保持平衡", "表语名词的单复数完全由其自身的冠词 a mandatory 决定，必填单数（如 prerequisite）。", "plural_omission"),
                        ],
                        "a mandatory ____ 铁定要求单数可数名词，播音前标出『单数 n.』即可在终场杜绝误加 -s。",
                        speak_text="Completing the ethics module is a mandatory prerequisite for fieldwork.",
                        example_sentence="Passing the safety quiz is a mandatory prerequisite for laboratory access.",
                        example_zh="通过安全测验是进入实验室的强制性先决条件。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il17_2",
                "cardType": "rule",
                "ruleTitleZh": "机考终场 120 秒三项生死核验律：删已印重复词、验冠词单复数、杀双写与中音节魔鬼词",
                "coreFormula": "终场 120s = ① 删空前空后已印词/符号 | ② a/an 核单数 & 无冠词可数核 -s | ③ 死磕 accommodation / itinerary / colleagues",
                "pitfallSummaryZh": "机考没有 10 分钟誊写期，只给 2 分钟终审！拿不准专名大小写可统一用标准首字母大写或全大写（ALL CAPS），绝不能漏查双 c 双 m 与重复前缀。",
                "remediationRoute": {
                    "unitId": "IL17",
                    "atomId": "atom:ielts:listening_il17",
                    "stageIndex": 2,
                    "sliceId": "il17_sl3_transfer_spell_audit",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL17&stage=2",
                    "labelZh": "回看 IL17 终场 120 秒拼写与字数生死排查清单",
                },
                "variants": [
                    make_variant(
                        "il17_dep2_v1",
                        "终场核查两道填空：'confirm campus (1) ____' 与 'download the orientation (2) ____'（ONE WORD ONLY），哪组能拿满分？",
                        "(1) accommodation / (2) itinerary",
                        [
                            ("(1) campus accommodation / (2) itinerary", "第 (1) 空重复输入了横线前已印好的 campus，触犯 ONE WORD ONLY 红线直接判零分。", "listening_wordlimit"),
                            ("(1) accomodation / (2) itinerary", "第 (1) 空漏写了一个字母 m，违背 ac-com-mo-da-tion 双 c 双 m 拼写铁律。", "double_consonant"),
                            ("(1) accommodation / (2) itinarary", "第 (2) 空把中间音节 -ner- 的元音 e 误拼成了 a（正确应为 i-ti-ne-ra-ry）。", "vowel_order"),
                        ],
                        "剔除已印前缀 campus，守住双 c 双 m 的 accommodation 与五音节 itinerary。",
                        speak_text="Students must confirm their campus accommodation before downloading the orientation itinerary.",
                        example_sentence="Please confirm your campus accommodation before downloading the itinerary.",
                        example_zh="请在下载日程路线表之前先确认您的校内住宿。",
                    ),
                    make_variant(
                        "il17_dep2_v2",
                        "终场检查 Part 4 笔记：'Archivists worked alongside overseas (1) ____ to build an online (2) ____.'（ONE WORD ONLY），英式满分写法是？",
                        "(1) colleagues / (2) catalogue",
                        [
                            ("(1) colleague / (2) catalogue", "第 (1) 空 overseas 前无不定冠词 a/an，可数人物名词泛指单数裸奔必错，必须补复数 -s。", "plural_omission"),
                            ("(1) coleagues / (2) cataloge", "两词全拼错：colleagues 漏了双写 ll，catalogue 漏了词尾不发音组合中的字母 u。", "double_consonant"),
                            ("(1) colleagues / (2) catalogues", "第 (2) 空前明确印有单数不定冠词 an online ____，误加复数 -s 造成冠词数冲突。", "plural_omission"),
                        ],
                        "无冠词人物泛指填复数 colleagues（双 l + -gues）；不定冠词 an 后填英式单数 catalogue（-gue）。",
                        speak_text="Archivists worked alongside overseas colleagues to build an online catalogue.",
                        example_sentence="Overseas colleagues helped proofread the searchable online catalogue.",
                        example_zh="海外同僚协助校对了可检索的线上目录。",
                    ),
                    make_variant(
                        "il17_dep2_v3",
                        "机考听力最后 40 秒，当你不确定某处星期、月份或礼堂馆名是否属于必须首字母大写的专有名词时，官方完全认可的稳妥做法是？",
                        "将填空答案统一规范输入为全大写字母（如 AUDITORIUM）或标准首字母大写",
                        [
                            ("无论星期、月份还是城市街道专名，一律保持全小写输入，因为听力不查大小写", "星期、月份与地理专名全小写存在扣分风险，而全大写（ALL CAPS）是官方明确认可的安全格式。", "listening_wordlimit"),
                            ("在同一个答题框里把首字母大写与全小写用斜杠并列写两遍让系统二选一", "用斜杠并列输入两个词会直接超出 ONE WORD ONLY 字数限制或破坏精确匹配判零分。", "listening_wordlimit"),
                            ("在单词后面加上括号备注 proper noun 以向机考阅卷程序说明这是专有名词", "答题框内任何多余括号备注都会导致机考字符串失配并超出字数上限。", "listening_wordlimit"),
                        ],
                        "雅思官方机考与纸笔判分均 100% 接受全大写（ALL CAPS）填空答案，可彻底规避专名漏大写失误。",
                        speak_text="You may enter your listening gap-fill answers in all capital letters.",
                        example_sentence="Friday's keynote lecture was moved to the Central Auditorium.",
                        example_zh="周五的主旨演讲被移至中央大礼堂举行。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_FULL_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    UNIT_IL13,
    UNIT_IL14,
    UNIT_IL15,
    UNIT_IL16,
    UNIT_IL17,
]
