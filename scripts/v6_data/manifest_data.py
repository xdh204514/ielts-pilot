# -*- coding: utf-8 -*-
"""
IELTS Pilot V6 — 6-Stage Metadata, Honest 180-Hour Study Ledger, Stage 0 Guide & 40-Question CAT Bank.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v6_data.placement_and_guide import (
    CAT_PLACEMENT_BANK_V7 as CAT_PLACEMENT_BANK_V6,
    STAGE_ZERO_GUIDE_V7 as _V7_GUIDE,
)

STAGE_META_V6 = [
    {
        "stageId": "stage_1",
        "order": 1,
        "icon": "🌱",
        "badge": "第一阶 · 语音音节与简单句破冰",
        "title": "打通辨音底盘、切碎长词、一眼看穿简单句主谓宾",
        "subtitle": "融合语音连读失爆与尾音辨析、元音切音节与核心词根、五大基本句型、介词括号法及数字日期生存听力",
        "recommendedPeriod": "共 8 课 · 正课 ~4h + 三星实操 ~18h",
        "lessonCount": 8,
        "coreHours": 4,
        "practiceHours": 18,
    },
    {
        "stageId": "stage_2",
        "order": 2,
        "icon": "🦴",
        "badge": "第二阶 · 百句长难句与五大生存听力",
        "title": "剥开 20~30 词学术复合句 + 拿稳五大生活对话精听",
        "subtitle": "吃透定从、名从、让步条件状从与非谓语分词综合嵌套，同步完成租房/校园/旅游/医疗/金融逐句精听与转折排雷",
        "recommendedPeriod": "共 12 课 · 正课 ~6h + 三星实操 ~28h",
        "lessonCount": 12,
        "coreHours": 6,
        "practiceHours": 28,
    },
    {
        "stageId": "stage_3",
        "order": 3,
        "icon": "🔍",
        "badge": "第三阶 · 阅读全 8 题型与同义替换快反",
        "title": "全题型零盲区定位 + 英英同义改写反射 + 平行阅读法",
        "subtitle": "完整覆盖 Summary填空、T/F/NG、Heading主旨、段落细节乱序配对、人名观点、单多选及多段混合平行阅读实战",
        "recommendedPeriod": "共 12 课 · 正课 ~6h + 三星实操 ~28h",
        "lessonCount": 12,
        "coreHours": 6,
        "practiceHours": 28,
    },
    {
        "stageId": "stage_4",
        "order": 4,
        "icon": "🎧",
        "badge": "第四阶 · 听力进阶题型与题干-原音转换",
        "title": "攻克地图/单多选/配对难题 + 学术连读逐句精听",
        "subtitle": "突破 Part 2/3 长选项单多选、流程配对、双人讨论态度倾向与 Part 4 学术路标词，建立题干-音频同义反射",
        "recommendedPeriod": "共 8 课 · 正课 ~4h + 三星实操 ~20h",
        "lessonCount": 8,
        "coreHours": 4,
        "practiceHours": 20,
    },
    {
        "stageId": "stage_5",
        "order": 5,
        "icon": "✍️",
        "badge": "第五阶 · 写作全图型/全问法与双模造句",
        "title": "小作文 4 大图型 + 大作文 4 大题型汉译英整句组装",
        "subtitle": "覆盖动态图/静态表/地图变迁/工序流程图，以及同意与否/双边讨论/利弊权重/报告类四步因果链与十大母题造句",
        "recommendedPeriod": "共 12 课 · 正课 ~6.5h + 三星实操 ~28h",
        "lessonCount": 12,
        "coreHours": 7,
        "practiceHours": 28,
    },
    {
        "stageId": "stage_6",
        "order": 6,
        "icon": "🎙️",
        "badge": "第六阶 · 口语三段全覆盖与真题模考飞轮",
        "title": "Part 1/2/3 自然表达串题 + 四科全真限时冲刺闭环",
        "subtitle": "打通 Part 1 日常快答、Part 2 四类母题串讲、Part 3 社会视角升维，以及全真三科限时模考错题回流",
        "recommendedPeriod": "共 8 课 · 正课 ~4h + 模考与复习 ~28h",
        "lessonCount": 8,
        "coreHours": 4,
        "practiceHours": 28,
    },
]

STUDY_HOURS_LEDGER_V6 = {
    "totalTargetHours": 180,
    "coreLessonsHours": 31,
    "deliberatePracticeHours": 100,
    "fsrsAndMockHours": 49,
    "cefrNote": "B1 ≈ 4.0~5.0，B2 ≈ 5.5~6.5（通行参考口径，仅供参考，实际因单项差异有所不同）",
}

STAGE_ZERO_GUIDE_V6 = {
    **_V7_GUIDE,
    "studyHoursLedger": STUDY_HOURS_LEDGER_V6,
}

# V9 PR-1.3: Narrowed CAT auto-exemption boundary — root families (45) and output redlines (5)
# must NEVER receive direct CAT auto-exemption without dedicated practice/mastery.
CAT_NON_EXEMPT_ATOM_GROUPS = ("root_family", "output_redline")
CAT_LISTENING_SPRITE_STAGE_ID = "v8"
CAT_LISTENING_SPRITE_LESSON_ID = "cat_listening"
