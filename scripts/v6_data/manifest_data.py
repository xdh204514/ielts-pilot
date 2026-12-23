# -*- coding: utf-8 -*-
"""
IELTS Pilot V6 — 6-Stage Metadata, Honest 180-Hour Study Ledger, Stage 0 Guide & 40-Question CAT Bank.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v5_data.stage0_and_cat import CAT_PLACEMENT_BANK as _V5_CAT, STAGE_ZERO_GUIDE as _V5_GUIDE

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
        "title": "剥开 40 词剑桥复合长句 + 拿稳五大生活对话精听",
        "subtitle": "吃透定从、名从、让步状从、非谓语分词与倒装嵌套，同步完成租房/校园/旅游/医疗/金融逐句精听与转折排雷",
        "recommendedPeriod": "共 12 课 · 正课 ~6h + 三星实操 ~28h",
        "lessonCount": 12,
        "coreHours": 6,
        "practiceHours": 28,
    },
    {
        "stageId": "stage_3",
        "order": 3,
        "icon": "🔍",
        "badge": "第三阶 · 阅读全 8 题型与 538 同义快反",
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
        "badge": "第四阶 · 听力进阶题型与 179 考点转换",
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
        "subtitle": "打通 Part 1 日常快答、Part 2 四类母题串讲、Part 3 社会视角升维，以及剑桥真题 15–19 限时模考错题回流",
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
    "cefrNote": "依据剑桥官方 CEFR 学时指南，从 B1 (4.5分) 扎实跃升至 B2 (6.5分) 约需 180~200 小时有效投入：其中 31 小时完成 60 节方法与句型互动课，100 小时完成三星词库/同义快反/百句拆解/四科刻意练习，49 小时用于遗忘曲线滚动复习与真题模考复盘。",
}

# Remap V5 diagnostic tags onto the expanded 60-lesson V6 syllabus IDs
_TAG_REMAP_V6 = {
    "L1.1": "L1.4",
    "L1.2": "L1.2",
    "L1.3": "L1.5",
    "L1.4": "L1.6",
    "L1.5": "L1.7",
    "L1.6": "L1.8",
    "L2.1": "L2.1",
    "L2.2": "L2.3",
    "L2.3": "L2.4",
    "L2.4": "L2.5",
    "L2.5": "L2.7",
    "L2.6": "L2.12",
    "L2.7": "L1.8",
    "L2.8": "L2.6",
    "L3.1": "L3.1",
    "L3.2": "L3.2",
    "L3.3": "L3.4",
    "L3.4": "L3.5",
    "L3.6": "L4.1",
    "L3.7": "L4.7",
    "L4.1": "L5.1",
    "L4.2": "L5.2",
    "L4.4": "L5.6",
    "L4.5": "L5.7",
    "L4.6": "L5.8",
    "L4.8": "L6.4",
}

CAT_PLACEMENT_BANK_V6 = [
    {
        **q,
        "diagnosticTag": _TAG_REMAP_V6.get(q["diagnosticTag"], q["diagnosticTag"]),
    }
    for q in _V5_CAT
]

STAGE_ZERO_GUIDE_V6 = {
    **_V5_GUIDE,
    "studyHoursLedger": STUDY_HOURS_LEDGER_V6,
}
