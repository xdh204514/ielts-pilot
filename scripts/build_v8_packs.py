#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
IELTS Pilot V8.0 — Zero-Token Lossless Repackager & V8 Static Pack Builder.

Deterministically builds `web/public/packs/v8/` directly from git-tracked approved sources
(ZERO LLM calls, ZERO re-auditing of V7-approved content):
  1. cat_placement.json       — 48 4D CEFR CAT placement items (lossless from placement_and_guide)
  2. ielts_guides.json        — stageZeroGuide + 4-skill distilled exam guides + Stage 1~2 grammar guides
                                (all 180 bespoke `tutorGuide` objects attached intact from lookup_staging)
  3. ielts_drills.json        — Stage 3~6 real IELTS drills + 12 writing dictogloss drills
                                (strips filler sentence_builder/svo_spotter/paraphrase_reflex;
                                 preserves `sourceLessonId` + `sourceDrillIndex` so all 10 pre-generated
                                 Kokoro-82M Whisper-QC MP3 sprites in audio/stage_4|6 work 100% losslessly)
  4. paraphrase_bank.json     — 336 Reading/Listening English-to-English synonym pairs (12 units)
  5. sentences_100.json       — 100 long sentences across 6 syntax levels + Stage 1~2 syntax diagrams
  6. clinic_spelling_units.json — 6 high-leverage spelling/symbol redline micro-units activating all
                                  672 listening words' 11 existing mechanical rule tags (0 new words)
  7. manifest.json            — fast-boot V8 manifest (~12 KB) with contentVersions, topicTags,
                                and clinicAtomRegistry (master atomId whitelist for L-ATOM-REF & CAT)
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v6_data.manifest_data import (  # noqa: E402
    CAT_LISTENING_SPRITE_LESSON_ID,
    CAT_LISTENING_SPRITE_STAGE_ID,
    CAT_NON_EXEMPT_ATOM_GROUPS,
    CAT_PLACEMENT_BANK_V6,
    STAGE_ZERO_GUIDE_V6,
)
from v6_data.special_banks import HUNDRED_SENTENCES_V6, PARAPHRASE_BANK_V6  # noqa: E402
from v6_data.stage1_2 import LESSONS_STAGE_1_2_V6  # noqa: E402
from v6_data.stage3_4 import LESSONS_STAGE_3_4_V6  # noqa: E402
from v6_data.stage5_6 import LESSONS_STAGE_5_6_V6  # noqa: E402

PACKS_DIR = ROOT / "web" / "public" / "packs"
V8_DIR = PACKS_DIR / "v8"
STAGING_DIR = ROOT / "scripts" / "resources" / "build" / "lookup_staging"
TUTOR_GUIDES_BUNDLE_PATH = ROOT / "scripts" / "resources" / "build" / "v8_tutor_guides_180.json"
WRITING_MODELS_PATH = ROOT / "scripts" / "resources" / "build" / "writing_model_paragraphs.json"
AUDIO_DIR = ROOT / "web" / "public" / "audio"

SELF_GEN_SOURCE = {
    "origin": "self_generated",
    "license": "CC-BY-SA-4.0",
    "attribution": "IELTS Pilot Project (self_generated)",
}

# Unified V8 TopicTag registry (shared across listening, collocations, writing, speaking)
V8_TOPIC_TAG_REGISTRY = [
    {"id": "environment", "label": "环境与气候", "en": "Environment & Climate"},
    {"id": "education", "label": "教育与校园", "en": "Education & Campus"},
    {"id": "technology", "label": "科技与媒体", "en": "Technology & Media"},
    {"id": "health", "label": "健康与生活", "en": "Health & Lifestyle"},
    {"id": "work_economy", "label": "工作与经济", "en": "Work & Economy"},
    {"id": "city_housing", "label": "城市与住房", "en": "City & Housing"},
    {"id": "transport_travel", "label": "交通与旅行", "en": "Transport & Travel"},
    {"id": "society_culture", "label": "社会与文化", "en": "Society & Culture"},
    {"id": "data_process", "label": "图表与流程", "en": "Data & Processes"},
]

# 6-level syntax tree order for sentences_100.json (aligned with §4.2 #2)
SYNTAX_LEVEL_MAP: Dict[str, Tuple[int, str, str]] = {
    "简单句与介词修饰": (1, "atom:syntax:s100_l1", "第 1 级 · 简单句主干与介词括号剥离"),
    "定语从句与同位语": (2, "atom:syntax:s100_l2", "第 2 级 · 定语从句与同位语"),
    "让步转折与条件对比": (3, "atom:syntax:s100_l3", "第 3 级 · 让步转折与条件对比"),
    "非谓语分词浓缩结构": (4, "atom:syntax:s100_l4", "第 4 级 · 非谓语分词浓缩结构"),
    "被动语态与学术论证": (5, "atom:syntax:s100_l5", "第 5 级 · 被动语态与学术论证"),
    "倒装强调与多重嵌套": (6, "atom:syntax:s100_l6", "第 6 级 · 倒装强调与多重嵌套"),
}

# Writing dictogloss target mapping (lossless migration from apply_v77_writing_dictogloss.py)
LESSON_TO_DICTOGLOSS: Dict[str, Tuple[str, str, str]] = {
    "L5.1": ("starter:write:0002", "body1", "Task 1 分组柱状图核心对比段复原"),
    "L5.2": ("starter:write:0001", "body1", "Task 1 动态双线交叉反超段复原"),
    "L5.3": ("starter:write:0003", "body1", "Task 1 静态表格高占比组聚类段复原"),
    "L5.4": ("starter:write:0007", "body1", "Task 1 港口地图方位与改造被动段复原"),
    "L5.5": ("starter:write:0006", "body1", "Task 1 市政雨水收集工序流程段复原"),
    "L5.6": ("starter:write:0008", "body2", "Task 2 回应 rather than 预算取舍段复原"),
    "L5.7": ("starter:write:0011", "body1", "Task 2 燃油税价格弹性因果推导段复原"),
    "L5.8": ("starter:write:0012", "body1", "Task 2 历史建筑不可再生价值论证段复原"),
    "L5.9": ("starter:write:0010", "body2", "Task 2 双边讨论基础学科长远价值段复原"),
    "L5.10": ("starter:write:0009", "body2", "Task 2 远程办公核心优势压过弊端段复原"),
    "L5.11": ("starter:write:0013", "body2", "Task 2 降低再犯率靶向矫正措施段复原"),
    "L5.12": ("starter:write:0014", "body2", "Task 2 算法回音室与标题党消极后果段复原"),
}

# 6 high-leverage spelling/symbol redline micro-units (§4.2 #1) activating 672 listening words' 11 tags
SPELLING_CLINIC_BLUEPRINTS: List[Dict[str, Any]] = [
    {
        "atomId": "atom:clinic:spell_numbers_currency",
        "title": "数字、金额与时间格式易错点",
        "subtitle": "专杀 13 vs 30 尾音、小数点、货币符号与 12/24 小时制听写失分",
        "rules": ["numbers", "currency_time"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "数字听写三秒自检：重音辨 -teen/-ty，单位货币绝不漏写",
            "wrongExample": "£13.50 听成 £30.50；写 15 dollar 漏复数/符号；2:45 听成 two forty",
            "rightExample": "thirTEEN（尾重读+长 /iː/）vs THIRty（首重读+短 /i/）；统一记 £13.50 / $45 / 9.30 a.m.",
            "explanation": "雅思听力 Part 1/2 中数字、价格与时间常在 1 秒内连读带过。听音时先锁重音位置（-teen 重在尾，-ty 重在头），记数直接写阿拉伯数字加符号（£ / $ / %），再核对题目已给出的单位避免重复。",
            "staticGuide": {
                "plainAnalogy": "把 -teen 和 -ty 想成跷跷板：-teen 尾巴沉（thir-TEEN），-ty 脑袋沉（THIR-ty）；记价格像超市小票，直接写数字+符号最快最稳。",
                "stepByStep": [
                    "先看空格前后有没有已印好的 £ / $ / km / %，避免重复写单位",
                    "听到数字先抢写阿拉伯数字，不要拼英文单词",
                    "留意说话人自我修正（sorry, I meant / actually it's...），划掉前值留后值"
                ],
                "commonQuestions": [
                    {"q": "听力填数字可以写阿拉伯数字吗？", "a": "可以且强烈推荐！阿拉伯数字只占 1 个数字位且零拼写风险（如写 19 远比 nineteen 稳）。"},
                    {"q": "价格和小数点怎么读？", "a": "£4.50 常读作 four pounds fifty 或 four fifty，记录时写成 £4.50 或 4.50（看题干是否已给 £）。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "辨别 13 (-teen) 与 30 (-ty) 的第一听觉锚点",
                "question": "在雅思听力快语速对话中，区分 fifteen (15) 与 fifty (50) 最可靠的线索是？",
                "options": [
                    "重音位置与元音长短：-teen 尾音节重读且拖长，-ty 首音节重读且收尾短促",
                    "只靠听末尾有没有鼻音 /n/",
                    "15 一定比 50 读得更慢",
                    "英式发音里两者完全一样只能猜"
                ],
                "correctIndex": 0,
                "why": "快语速下尾音 /n/ 容易弱化，但重音位置（fif-TEEN vs FIF-ty）与长短元音对比始终清晰稳定。"
            }
        ]
    },
    {
        "atomId": "atom:clinic:spell_dates_days",
        "title": "日期序数与星期月份易错点",
        "subtitle": "根治 Wednesday / February / Thursday 拼错及日期格式扣分",
        "rules": ["dates", "days_months"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "星期月份必须全拼无错，日期直接用「数字 + 月份全称」最安全",
            "wrongExample": "Wensday / Febuary / Tusday / 14th Aug（缩写风险）",
            "rightExample": "Wednesday（Wed-nes-day）/ February（Feb-ru-ary）/ 14 August 或 August 14",
            "explanation": "星期与月份属于零容错高频必拼词，任何少字母或错序（如 Febuary、Wendsday）直接判错。日期推荐统一写「14 August」或「August 14」（无需强加 st/nd/rd/th，避免写错序数后缀）。",
            "staticGuide": {
                "plainAnalogy": "把难拼月份按“拼写口诀”拆成积木：Wed-nes-day（周三有 nes）、Feb-ru-ary（二月藏着 ru），用脑海拼读代替嘴上略读。",
                "stepByStep": [
                    "听音时先写速记（如 Wed / Feb），誊写/提交前再补全完整拼写",
                    "检查 Wednesday、Tuesday、Thursday、February、August、September 易漏字母",
                    "日期采用 14 August 格式，既省字数又免去序数词拼错风险"
                ],
                "commonQuestions": [
                    {"q": "写 14th August 和 14 August 都算对吗？", "a": "都算对，且都只计为“1 个数字 + 1 个词”。不加 th 更简洁且避免 22th 这类低级笔误。"},
                    {"q": "月份可以写缩写如 Jan / Sept 吗？", "a": "官方虽常兼容标准缩写，但养成全拼习惯（January / September）最稳妥，且不受大小写或加点格式困扰。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "零失误日期与月份拼写规范",
                "question": "听力要求 ONE WORD AND/OR A NUMBER，录音说 'the twenty-third of February'，以下最稳妥的作答是？",
                "options": [
                    "23 February",
                    "23th Febuary",
                    "twenty-third Feb",
                    "Febuary 23"
                ],
                "correctIndex": 0,
                "why": "23 February 严格符合字数限制、避免序数后缀笔误，且 February 中的 r 不漏写。"
            }
        ]
    },
    {
        "atomId": "atom:clinic:spell_letters_postcodes",
        "title": "姓名、街道与英式邮编字母拼读",
        "subtitle": "攻克 double / triple 报字母、A/E/I/G/J/H 混淆与两段式邮编",
        "rules": ["letter_spelling"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "遇人名/街名/会员号立刻切换「字母捕获模式」，听清 double 与两段邮编",
            "wrongExample": "把 double L 听成 W；A/H/8 或 G/J 听混；漏掉邮编中间数字",
            "rightExample": "S-U-T-T-O-N（double T）；英式邮编结构如 BH4 7TQ / SW12 8PL（全大写连写或空格）",
            "explanation": "当录音出现 'Let me spell that for you' 或报会员号、姓氏、邮编时，务必逐字符抢记。重点区分易混字母组：A(/eɪ/)-H(/eɪtʃ/)-8、E(/iː/)-I(/aɪ/)、G(/dʒiː/)-J(/dʒeɪ/)、M-N、B-P-V。",
            "staticGuide": {
                "plainAnalogy": "英式邮编就像“区号 + 门牌码”两节车厢（如 NW3 5RT），前半节通常是 1~2 个字母+数字，后半节固定是「1 个数字 + 2 个字母」。",
                "stepByStep": [
                    "听到人名/街名先不慌，90% 生僻姓氏随后都会逐字母拼读",
                    "听到 double X 立刻连写两个相同字母（绝不写成 W）",
                    "邮编与编号检查结构是否完整，字母全部大写最清晰"
                ],
                "commonQuestions": [
                    {"q": "英式邮编中间少打一个空格会扣分吗？", "a": "通常 SW12 8PL 与 SW128PL 均被接受，但按两段留一空格更方便自己核对是否漏字符。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "英式邮编与 double 拼读要点",
                "question": "录音拼读邮编 'B-R-four, double-seven-K'（或常见两段邮编），正确的速记策略是？",
                "options": [
                    "按原序逐字符记为 BR4 77K，double 代表紧随字符重复两次",
                    "把 double 记成字母 W",
                    "只记字母，数字可以省略",
                    "把字母全部拼写成英文单词"
                ],
                "correctIndex": 0,
                "why": "英式拼读中 double X 表示两个连续的 X（如 double seven = 77），切忌与字母 W 混淆。"
            }
        ]
    },
    {
        "atomId": "atom:clinic:spell_plurals",
        "title": "名词复数尾音与单复数陷阱",
        "subtitle": "听力弱读 /s/ /z/ 漏听自救：用语法线索 + 语义常识双保险锁单复数",
        "rules": ["plural"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "听不清尾音 -s 时，靠「冠词 / 动词 / 数量词」三把语法尺子反推单复数",
            "wrongExample": "空前有 several / many / two 却写单数；空前无冠词且为可数名词却裸奔单数",
            "rightExample": "a / an / one / each + 单数；many / various / some + 复数；动词 are / were 对应复数主语",
            "explanation": "英语连读时词尾 -s/-es 极易被后词吞音。雅思听力单复数判分极严，因此绝不能只靠耳朵赌，提交前必须扫一眼空格前后的冠词（a/an）、量词（several/many/various）与谓语单复数，并留意 -y 变 -ies（facilities）、-f 变 -ves（shelves）。",
            "staticGuide": {
                "plainAnalogy": "听 -s 尾音就像在嘈杂地铁听轻声细语，光靠耳朵容易漏；空格前后的 a / many / are 就是免费的“字幕提示”，一眼就能锁死单复数。",
                "stepByStep": [
                    "先看空格前有没有 a / an / this / every（有则必单数）",
                    "再看有没有 many / several / various / 数字≥2 或裸可数名词泛指（有则必复数）",
                    "拼复数时检查不规则变形：-y -> -ies（libraries）、-ch/-sh/-x/-s -> -es（branches）"
                ],
                "commonQuestions": [
                    {"q": "不可数名词（如 equipment / furniture / information）能加 s 吗？", "a": "绝对不能！equipment、information、furniture、accommodation、research 均为不可数名词，加 s 直接判错。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "听力吞音时的单复数语法双保险",
                "question": "题干为 'The centre provides modern ______ for visiting students.'（空前无 a/an，且已知答案是可数名词 facility），即使尾音弱读也应填？",
                "options": [
                    "facilities（可数名词裸奔泛指须用复数，y 变 ies）",
                    "facility（听不清 s 就写单数）",
                    "facilitys（直接加 s）",
                    "a facility（自行补冠词）"
                ],
                "correctIndex": 0,
                "why": "可数名词前无限定词作泛指宾语时必须用复数形式，且辅音字母+y 结尾变复数须改 y 为 ies。"
            }
        ]
    },
    {
        "atomId": "atom:clinic:spell_double_consonant",
        "title": "高频双写辅音：拉丁前缀同化 vs CVC 词尾双写",
        "subtitle": "彻底分清 accommodation / recommend 的双写逻辑与 stopped / referred 的 1-1-1 规则",
        "rules": ["double_consonant"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "双写不是死记硬背！明确区分两套完全不同的双写机制",
            "wrongExample": "acommodation（少 c/m）、reccommend（多 c）、occured（漏 r）、refered（漏 r）",
            "rightExample": "① 拉丁前缀同化：ac-com-modation (ad+com+mod)、re-com-mend (re+com+mend)；② CVC 词尾重读闭音节双写：stop→stopped、oc·CUR→occurred、re·FER→referred（vs OF·fer→offered 不双写）",
            "explanation": "英语高频双写分两大源头：① **拉丁前缀同化双写**：前缀 ad-/com-/sub-/in- 遇后接词根首辅音发生同化叠写（如 ad+com+modation → accommodation 两 c 两 m；re+com+mend → recommend 一 c 两 m；com+mit+tee → committee 两 m 两 t 两 e）；② **CVC 1-1-1 词尾双写**：词尾为「重读单闭音节（辅+单元音+单辅）」加元音后缀 -ed/-ing/-er 时双写尾辅音（stop→stopped、refer→referred），若重音不在尾音节则不双写（offer→offered、benefit→benefited）。",
            "staticGuide": {
                "plainAnalogy": "前缀同化像“变色龙贴贴”（ad 遇到 c 变成 ac，凑出 cc）；词尾双写像“给重读短元音加护栏”（stop 变 stopped，不双写就读成长音 stoped 了）。",
                "stepByStep": [
                    "先看双写位置：在词头附近多半是拉丁前缀同化（accommodation / necessary / recommend / committee）",
                    "在词尾加 -ed/-ing 时套 CVC 检验：重音在末音节且是单短元音+单辅音才双写（occurred / preferred）",
                    "重音在前音节（offered / visited / benefited）坚决不双写"
                ],
                "commonQuestions": [
                    {"q": "为什么 recommend 只有一个 c 但有两个 m？", "a": "因为结构是 re- + com- + mend，com- 遇 m 叠成 mm，而前缀是 re- 不是 ad-，所以只有一个 c。"},
                    {"q": "为什么 referred 双写 r，但 offered 不双写 r？", "a": "因为 re-FER 重音在末音节符合重读闭音节双写，而 OF-fer 重音在第一音节，所以只写 offered。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "拉丁前缀同化双写 vs CVC 词尾双写辨析",
                "question": "以下哪一组双写拼写全部正确，且分别体现了拉丁前缀同化与 CVC 词尾重读双写？",
                "options": [
                    "accommodation, recommend, occurred, offered",
                    "acommodation, reccommend, occured, offerred",
                    "accommodation, reccommend, occurred, offerred",
                    "accomodation, recommend, occured, offered"
                ],
                "correctIndex": 0,
                "why": "accommodation (两c两m) 与 recommend (re+com+mend 一c两m) 属前缀同化；oc-CUR 重音在尾双写为 occurred，OF-fer 重音在前故为 offered。"
            }
        ]
    },
    {
        "atomId": "atom:clinic:spell_silent_suffixes",
        "title": "哑音字母与高频易错后缀（ei/ie · ance/ence · able/ible）",
        "subtitle": "扫清 receipt / column / environment 哑音雷与四大高频拼写后缀陷阱",
        "rules": ["silent_letter", "ei_ie", "ance_ence", "able_ible"],
        "catExemptDim": "listening",
        "catExemptMinCefr": 3,
        "diagram": {
            "headline": "听不到的字母最致命：锁死哑音词 + 词族规律秒判后缀",
            "wrongExample": "enviroment（漏 n）、goverment（漏 n）、reciept（ei/ie 反）、independant（a/e 错）",
            "rightExample": "en·vi·ron·ment / gov·ern·ment / re·ceipt（c 后用 ei）/ in·de·pen·dent → in·de·pen·dence",
            "explanation": "四大高失分拼写区：① **哑音字母**：receipt(p)、column(n)、island(s)、debt(b)、environment(n)、government(n)、psychology(p)；② **ie vs ei**：常规 i 在 e 前（achieve / believe），c 之后 e 在 i 前（receive / receipt / ceiling）；③ **-ance/-ence**：看同根形容词 -ant→-ance（important→importance）、-ent→-ence（independent→independence）；④ **-able/-ible**：独立完整词干多接 -able（comfortable / available），拉丁词根多接 -ible（accessible / responsible / visible）。",
            "staticGuide": {
                "plainAnalogy": "背哑音词像记“悄悄话字母”：写 government 时心里默念 govern + ment，写 environment 时默念 environ + ment，永远不会丢 n。",
                "stepByStep": [
                    "遇到 -ment 词先还原动词词根（govern + ment / environ + ment）保住中间辅音",
                    "写 ie / ei 时默念：字母 c 后面写 ei（receive / receipt），其余大多写 ie（believe / field）",
                    "写 -ance / -ence 时联想到 -ant / -ent 同家族形容词，元音保持一致"
                ],
                "commonQuestions": [
                    {"q": "i before e except after c 有常见例外吗？", "a": "有少量高频例外需单记：their, foreign, height, leisure, protein, ancient, science。"}
                ]
            }
        },
        "consolidationRules": [
            {
                "ruleIdx": 1,
                "headline": "哑音字母与 c 后 ei / 同根后缀规律",
                "question": "以下哪一组雅思高频听力拼写完全正确？",
                "options": [
                    "environment, receipt, independence, accessible",
                    "enviroment, reciept, independant, accessable",
                    "environment, reciept, independence, accessable",
                    "goverment, receipt, independance, accessible"
                ],
                "correctIndex": 0,
                "why": "environ+ment 保留 n；c 后接 ei 且含哑音 p 拼为 receipt；independent 对应 independence；拉丁词根 access 接 -ible。"
            }
        ]
    },
]


def sha256_short(payload: object) -> str:
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


SPELLING_DAY_MONTH_RE = re.compile(
    r"\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|"
    r"january|february|march|april|may|june|july|august|september|october|november|december)\b",
    re.IGNORECASE,
)
SPELLING_POSTCODE_OR_CODE_RE = re.compile(
    r"^(?:[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}|[A-Z]{1,4}-?\d{2,4})$",
    re.IGNORECASE,
)
SPELLING_CONSONANT_IES_RE = re.compile(r"[bcdfghjklmnpqrstvwxz]ies$", re.IGNORECASE)


def partition_clean_spelling_units(listening_items: List[Dict[str, Any]]) -> Dict[str, List[str]]:
    """
    Strictly partition listening spelling items across the 6 clinic units with ZERO cross-contamination:
      1. spell_dates_days        : strictly dates, days of week, and months
      2. spell_letters_postcodes : postcodes, alphanumeric codes, and spelled names/streets (zero days/months)
      3. spell_numbers_currency  : pure numbers, currency amounts, and clock times (zero dates/days/months/postcodes)
      4. spell_plurals           : plural nouns including ordinary consonant+ies$ plurals (zero proper names/digits)
      5. spell_double_consonant  : general double-consonant words (zero proper names/digits)
      6. spell_silent_suffixes   : silent-letter & ei/ie/ance/ence/able/ible words (zero digits & zero consonant+ies$)
    """
    buckets: Dict[str, List[str]] = {bp["atomId"]: [] for bp in SPELLING_CLINIC_BLUEPRINTS}
    for it in listening_items:
        iid = it["itemId"]
        word = str(it.get("word") or "").strip()
        rs: Set[str] = set(it.get("rules") or [])
        has_digit = any(ch.isdigit() for ch in word)
        has_day_month = bool(SPELLING_DAY_MONTH_RE.search(word)) or bool(rs & {"dates", "days_months"})
        is_code_or_letter = ("letter_spelling" in rs and not has_day_month) or bool(
            SPELLING_POSTCODE_OR_CODE_RE.match(word)
        )

        if has_day_month:
            buckets["atom:clinic:spell_dates_days"].append(iid)
        elif is_code_or_letter:
            buckets["atom:clinic:spell_letters_postcodes"].append(iid)
        elif (rs & {"numbers", "currency_time"}) or has_digit:
            buckets["atom:clinic:spell_numbers_currency"].append(iid)
        elif "plural" in rs or bool(SPELLING_CONSONANT_IES_RE.search(word)):
            buckets["atom:clinic:spell_plurals"].append(iid)
        elif "double_consonant" in rs:
            buckets["atom:clinic:spell_double_consonant"].append(iid)
        elif rs & {"silent_letter", "ei_ie", "ance_ence", "able_ible"}:
            buckets["atom:clinic:spell_silent_suffixes"].append(iid)

    return buckets


ROOT_INDEX_DROP_FALSE_AFFIX_WORDS: Set[str] = {
    "audio",
    "audit",
    "auditorium",
    "chronicle",
    "credit",
    "creed",
    "curriculum",
    "format",
    "formula",
    "gender",
    "gene",
    "grade",
    "manipulate",
    "manipulation",
    "pulse",
    "script",
    "sense",
    "solve",
    "spectacle",
    "state",
    "status",
    "visit",
}

ROOT_INDEX_FORMULA_FIXES: Dict[str, str] = {
    "absolute": "ab- + solv",
    "accredit": "ad- + cred",
    "appendix": "ad- + pend",
    "aspect": "ad- + spect",
    "capability": "cap + -able + -ity",
    "credibility": "cred + -ible + -ity",
    "deposit": "de- + pos",
    "discredit": "dis- + cred",
    "explicit": "ex- + plic",
    "facilitate": "fac + -ile + -ate",
    "financial": "fin + -ance + -ial",
    "flexibility": "flex + -ible + -ity",
    "implicit": "im- + plic",
    "influential": "in- + flu + -ent + -ial",
    "management": "man + -age + -ment",
    "manager": "man + -age + -er",
    "motivate": "mot + -ive + -ate",
    "motivation": "mot + -ive + -ation",
    "revenue": "re- + ven",
    "sensitivity": "sens + -itive + -ity",
    "statistic": "stat + -ist + -ic",
}


def sanitize_root_lookup_index(ri_path: Path) -> str:
    """Deterministically strip false affixes from v8/root_lookup_index.json and refresh siblings & version."""
    ri_data = json.loads(ri_path.read_text(encoding="utf-8"))
    raw_entries: Dict[str, List[str]] = ri_data.get("entries", {})
    cleaned_entries: Dict[str, List[str]] = {}
    words_by_root: Dict[str, List[str]] = {}

    for word, pair in sorted(raw_entries.items()):
        w_low = word.strip().lower()
        if w_low in ROOT_INDEX_DROP_FALSE_AFFIX_WORDS or not isinstance(pair, list) or len(pair) != 2:
            continue
        rid = str(pair[0]).strip()
        formula = ROOT_INDEX_FORMULA_FIXES.get(w_low, str(pair[1]).strip())
        cleaned_entries[w_low] = [rid, formula]
        words_by_root.setdefault(rid, []).append(w_low)

    cleaned_families: Dict[str, Dict[str, Any]] = {}
    for rid, fmeta in ri_data.get("families", {}).items():
        valid_words = words_by_root.get(rid, [])
        kept_siblings = [
            s for s in fmeta.get("siblings", []) if str(s).lower() in cleaned_entries
        ]
        for cand in sorted(valid_words, key=lambda x: (len(x), x)):
            if len(kept_siblings) >= 5:
                break
            if cand not in kept_siblings:
                kept_siblings.append(cand)
        cleaned_families[rid] = {
            "root": fmeta["root"],
            "meaningZh": fmeta["meaningZh"],
            "siblings": kept_siblings[:5],
        }

    base_payload = {
        "packId": ri_data.get("packId", "v8_root_lookup_index"),
        "families": cleaned_families,
        "entries": cleaned_entries,
        "source": ri_data["source"],
    }
    compact_hash = hashlib.sha256(
        json.dumps(base_payload, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode("utf-8")
    ).hexdigest()[:16]
    ver = f"8.0.0-{compact_hash}"
    full_pack = {**base_payload, "version": ver}
    raw_bytes = json.dumps(full_pack, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    assert len(raw_bytes) <= 30 * 1024, f"root_lookup_index.json exceeded 30 KB: {len(raw_bytes)} bytes"
    ri_path.write_bytes(raw_bytes)
    return ver


def ensure_source(obj: dict) -> dict:
    if isinstance(obj.get("source"), dict):
        return obj
    if isinstance(obj.get("source"), str):
        if not isinstance(obj.get("contentSource"), dict):
            return {**obj, "contentSource": dict(SELF_GEN_SOURCE)}
        return obj
    return {**obj, "source": dict(SELF_GEN_SOURCE)}


def load_tutor_guides() -> Dict[str, Dict[str, Any]]:
    if TUTOR_GUIDES_BUNDLE_PATH.exists():
        tutor_map = json.loads(TUTOR_GUIDES_BUNDLE_PATH.read_text(encoding="utf-8"))
        assert len(tutor_map) == 180, f"Expected 180 tutorGuides in bundle, got {len(tutor_map)}"
        return tutor_map
    tutor_map: Dict[str, Dict[str, Any]] = {}
    for pair in ("s1_2", "s3_4", "s5_6"):
        p = STAGING_DIR / f"done_slides_{pair}.json"
        if not p.exists():
            raise FileNotFoundError(f"Missing tutorGuide staging file: {p}")
        tutor_map.update(json.loads(p.read_text(encoding="utf-8")))
    assert len(tutor_map) == 180, f"Expected 180 tutorGuides, got {len(tutor_map)}"
    return tutor_map


EXCLUDED_FOUNDATION_LESSONS = {"L1.2", "L1.3"}

FOUNDATION_LESSON_TITLE_OVERRIDES: Dict[str, str] = {
    "L1.1": "真实语流底盘：连读失爆、重音移位与 -s / -ed 尾音辨析",
    "L1.4": "英文句子的脊椎骨：五大基本句型与一眼揪出 [主语 + 核心动词 + 宾语]",
    "L1.5": "句子的“括号挂件”：剥离时间/地点/方式介词短语，秒懂 20 词长句",
    "L1.6": "三大核心时态：一般现在、一般过去与现在完成",
    "L2.1": "名词后的“解释拖车”：which / that / who / where 定语从句拆解与组装",
    "L2.2": "把句子塞进主语和宾语槽：that / whether / what 名词性从句与同位语从句",
    "L2.3": "高频逻辑骨架：Although / While / Whereas 让步对比（逗号后主句永远是重心）",
    "L2.4": "无连词浓缩器：-ing 主动分词与 -ed 被动分词作后置定语及伴随状语",
    "L2.5": "客观书面表达：被动语态、It is argued that... 形式主语与 to do 目的状语",
    "L2.6": "多层复合句拆解综合课：定语从句 + 让步状从 + 分词伴随的 25 词长句嵌套",
}

FOUNDATION_DE_EXAMIFY_REPLACEMENTS: List[Tuple[str, str]] = [
    # Exact headline / badge / phrase replacements (ordered longest-first)
    ("考场必杀 3/3", "实用核心 3/3"),
    ("考场避坑 3/3", "避坑红线 3/3"),
    ("高分进阶 3/3", "进阶提升 3/3"),
    ("决定 0.5 分生死的尾巴：-s 与 -ed 的三种变音规律", "决定语义准确度的尾巴：-s 与 -ed 的三种变音规律"),
    ("一般过去时（did）：历史年份图表与口语 Part 2 讲往事的唯一主力！", "一般过去时（did）：叙述过去事件与历史数据的唯一主力！"),
    ("四大挂钩分工 & 写作黄金铁律：逗号后面严禁用 that！", "四大挂钩分工 & 书面表达铁律：逗号后面严禁用 that！"),
    ("剑桥阅读观点题密码：抽象名词 + that 同位语从句（中间直接画等号 =）！", "长难句高频密码：抽象名词 + that 同位语从句（中间直接画等号 =）！"),
    ("阅读主旨与态度题神器：看到 While / Although A, B ➔ 重心 100% 在【B】！", "抓取作者真实态度的神器：看到 While / Although A, B ➔ 重心 100% 在【B】！"),
    ("句尾 “, doing...” 结果伴随挂件：大作文和小作文丝滑衔接的秘密武器", "句尾 “, doing...” 结果伴随挂件：让书面表达丝滑衔接的秘密武器"),
    ("为什么剑桥文章极少写“我们做了实验”？被动语态 + to do 目的状语！", "为什么正式文章极少写“我们做了实验”？被动语态 + to do 目的状语！"),
    ("大作文万能客观开场白：It is + 被动过去分词 + that 从句（形式主语）！", "客观表达高频开场句：It is + 被动过去分词 + that 从句（形式主语）！"),
    ("逐词崩豆子读（考场听不到）", "逐词崩豆子读（真实语流听不到）"),
    ("裹上修饰词后的完整考场句", "裹上修饰词后的完整长句"),
    ("中间插进复数地铁站随从后的考场真句", "中间插进复数介词修饰后的真实长句"),
    ("主语后插进 who 拖车的考场真句", "主语后插进 who 拖车的真实长句"),
    ("用 Although 开场的高分主从句（逗号后绝无 but）", "用 Although 开场的地道主从句（逗号后绝无 but）"),
    ("考官青睐的替身占座学术开场白", "地道客观的替身占座书面开场句"),
    ("裹上 Although 外皮与 which 拖车的二十词考场真句", "裹上 Although 外皮与 which 拖车的二十词长句"),
    # Body text de-examification
    ("在雅思听力原速音频里", "在母语者原速音频里"),
    ("考场最核心的两条语流铁律", "真实英语中最核心的两条语流铁律"),
    ("听力审题时，看到题干或常识搭配里有", "听英语前，看到高频词组搭配里有"),
    ("考场上一下子就能认出原本背过的熟词", "听原速英语时一下子就能认出原本背过的熟词"),
    ("没听过重音移位考场根本认不出是熟词", "没听过重音移位，实际听音时根本认不出是熟词"),
    ("均判零分", "都属于典型拼写错误"),
    ("常考的其实就二三十组", "日常高频的其实就二三十组"),
    ("考场上反而觉得那个重音特别扎眼好认", "听原速音频时反而觉得那个重音特别清晰好认"),
    ("考场上一下没反应过来怎么救命", "听的时候一下没反应过来怎么办"),
    ("考场一听到中间砸重音的", "实际一听到中间砸重音的"),
    ("考场上我怎么判断它是不是过去的事", "听对话时我怎么判断它是不是过去的事"),
    ("考官从不考你它叫什么句型", "日常沟通和读写根本不考它叫什么术语"),
    ("写大小作文时用出来特别地道加分", "写邮件、报告或文章时用出来特别地道"),
    ("剑桥阅读和听力填空最阴险的招数", "英文长句和报道里最常见的阅读障碍"),
    ("大作文普遍社会规律、或小作文循环流程图", "普遍社会规律、或客观原理与流程说明"),
    ("讲客观规律、普遍现象与无年份流程图", "讲客观规律、普遍现象与常态工作流程"),
    ("在大作文里表达", "在书面英文里表达"),
    ("大作文讲社会普遍现象（比如科技改变生活、公交减少污染），或者小作文碰到没写年份的工序流程图", "平时写文章讲社会普遍现象（比如科技改变生活、公交减少污染），或介绍客观工序流程"),
    ("小作文折线图横轴是 1995 年到 2015 年", "描述 1995 年到 2015 年的历史数据变化时"),
    ("考场高频“不规则变身词”", "日常高频“不规则变身词”"),
    ("而且改口还能保分", "而且自然更正完全没问题"),
    ("考官反而知道你心里有清晰的时间意识", "听者反而能清楚接收你准确的时间意识"),
    ("穿错一件都会让考官浑身难受", "用错时态很容易让读者产生时间误解"),
    ("小作文审题第一眼先看横轴年份——只要全是已经过去的年份（如 2000 到 2015），或者口语第二部分让你讲“印象深刻的一次往事”", "描述过去年份的数据（如 2000 到 2015），或开口讲“印象深刻的一次往事”时"),
    ("绝对是大作文开篇王炸！几乎所有大作文话题都可以用", "非常实用的话题开篇句！几乎所有社会或职场话题都可以用"),
    ("第一句话就向考官秀出精准的高级时间跨度", "第一句话就能精准交代延续至今的背景"),
    ("大作文开头段写背景句，用这座“时间大桥”真的更容易拿高分吗？", "文章开头交代背景时，用这座“时间大桥”真的更地道吗？"),
    ("提分立竿见影！雅思考官给写作 6 分以上的硬指标就是“会熟练使用复合句”。", "表达升级立竿见影！成熟英文写作的重要标志就是能自然使用复合句。"),
    ("大作文里我把两句短话用 which 拼成一句拖车句，真能提语法分吗？", "写作时把两句短话用 which 拼成一句拖车句，真的更地道吗？"),
    ("大作文想写非限制性定语从句", "想用非限制性定语从句表达"),
    ("写大作文超好用", "书面表达超好用"),
    ("但剑桥阅读最爱把拖车直接插在", "但英文长文最常把拖车直接插在"),
    ("这是冲 6.5 分的标志句式", "这是告别碎短句的标志句式"),
    ("我自己写大作文也能用这种“主语中间插拖车”的句式吗？", "自己写英文时也能用这种“主语中间插拖车”的句式吗？"),
    ("考场上写哪个更稳？", "平时写哪个更稳？"),
    ("这就是雅思阅读最经典的同位语陷阱", "这就是长难句里最常见的同位语理解陷阱"),
    ("写大作文引出别人的错误观点准备反驳时", "写作时想先引出别人的观点再展开反驳"),
    ("考场实战其实更轻松", "实际阅读时其实更轻松"),
    ("无数考生顺手写出", "很多中国学习者顺手写出"),
    ("这在雅思考官眼里是直接把语法分压到 5.5 的硬伤", "这是母语者一眼就能看出的典型语法硬伤"),
    ("能直接写进大作文的 7 分让步句", "自然地道的英文让步句"),
    ("平时大作文第一段用 While 引出让步，第三段换成 Although 或语气更强的 Even though（哪怕/就算），考官一看就会夸你句式衔接词丰富多变", "平时写作可以交替使用 While、Although 或语气更强的 Even though（哪怕/就算），避免整篇反复只用同一个连词"),
    ("剑桥阅读考段落大意和作者态度时，最喜欢拿前半句 `While/Although A` 编造诱饵干扰项", "阅读长文和新闻评论时，如果只盯前半句 `While/Although A` 很容易误判作者立场"),
    ("这正是大作文拿 7 分的招牌辩证写法", "这正是成熟英文表达的招牌辩证写法"),
    ("大作文想写得客观不偏激", "写观点类文章想显得客观不偏激"),
    ("再把两个高频高分逻辑词收入囊中", "再把两个高频书面逻辑词收入囊中"),
    ("小作文静态对比神词", "数据对比常用词"),
    ("小作文对比两类能源数据时", "对比两类能源数据时"),
    ("极具剑桥学术感", "极具地道书面感"),
    ("都是满分对比词。建议小作文第一段用", "都是非常地道的对比词。建议前一段用"),
    ("小作文对比男女或者两个国家的数据时", "对比不同群体或两个国家的数据时"),
    ("写小作文图表题（饼图、柱状图、表格）对比A组最高、B组最低时，把用烂的 but 换成“, whereas”；写大作文段中强力转折另起一句时，把“However,”升级成“Nevertheless,”，考官眼前绝对一亮！", "描述数据对比两组差异时，可以把重复的 but 换成“, whereas”；段中需要强力转折另起一句时，把“However,”换成“Nevertheless,”，语气更沉稳正式！"),
    ("很多同学读剑桥阅读最崩溃的瞬间", "很多人读英文长文最容易卡壳的瞬间"),
    ("绝对的高分杀手锏", "非常实用的精炼写法"),
    ("把 which were 删掉直接写 -ed 挂件会更高分吗？", "把 which were 删掉直接写 -ed 挂件会更地道吗？"),
    ("小作文写图表数据时，能用这个 -ing 挂件吗？", "描述数据或工作汇报时，能用这个 -ing 挂件吗？"),
    ("或“小作文数据最终达到的数值”", "或“数据变化最终带来的结果”"),
    ("或小作文 `, overtaking coal in 2018.`", "或 `, overtaking coal in 2018.`"),
    ("句式档次立涨 0.5 分", "句子立刻显得紧凑地道"),
    ("用句尾分词升级大作文句子", "用句尾分词升级下面这句英文"),
    ("是大作文冲 7 分的加分组合拳", "是书面表达非常地道的组合拳"),
    ("零基础写大小作文必踩的“逗号粘连死穴”", "写英文时最容易踩的“逗号粘连坑”"),
    ("立刻变成满分句", "立刻变成地道正确句"),
    ("大作文写“某措施带来某好处”，或小作文写“某数据猛涨，最终反超了对手（, overtaking coal）”", "写“某措施带来某好处”或“某数据增长并反超对手（, overtaking coal）”时"),
    ("但学术论文与雅思大小作文更关注", "但正式报告、新闻和科普文章更关注"),
    ("口语大白话一秒变身地道剑桥科研腔", "口语大白话一秒变身地道客观书面腔"),
    ("小作文工业流程图写“废玻璃首先在工厂里被分类和清洗”", "说明工业流程“废玻璃首先在工厂里被分类和清洗”时"),
    ("学术阅读和雅思作文就是拍纪录片", "正式读写和科普报道就像拍纪录片"),
    ("写小作文工业生产流程图（如牛奶怎么被杀菌打包），或大作文不想满篇写口语化的 We should... 时", "介绍工艺流程（如牛奶怎么被杀菌打包），或写建议时不想满篇口语化的 We should..."),
    ("如果大作文第一句用了", "如果文章开头用了"),
    ("大作文开头段引出大众观点或研究结论时", "文章或报告开头引出大众观点或研究结论时"),
    ("符合剑桥学术规范的零语病句子", "符合正式英文规范的零语病句子"),
    ("考场上还有哪几个常考词绝对不能写", "平时还有哪几个高频词绝对不能写"),
    ("小作文写“某年发生了剧烈变化 / 某物种消失了”以及大作文列举“大量证据表明”时", "平时写“某年发生了剧烈变化 / 某物种消失了”或“大量证据表明”时"),
    ("而真实雅思阅读最爱把它们叠进同一句", "而真实英文长文经常把它们叠进同一句"),
    ("到了真考场上", "实际读英文文章时"),
    ("考场上的二十多词长难句", "真实英文里的二十多词长难句"),
    ("剑桥学术复合句还常在主句内部塞进无连词的", "英文复合句还常在主句内部塞进无连词的"),
    ("妥妥的 7 分+ 语法水准！一篇大作文里哪怕只精准写出两句这样的无连词浓缩句，考官立刻就能看出你彻底摆脱了中式碎短句，对高级非谓语结构驾轻就熟！", "已经是很成熟的英文书面水准了！文章或邮件里精准用上一两句这样的无连词浓缩句，就能彻底摆脱中式碎短句，显得非常地道老练！"),
    ("大作文要是能写出这种“中间带 -ed，句尾带 , -ing”的句子，大概是什么分数水平？", "写作时能用出这种“中间带 -ed，句尾带 , -ing”的句子，算什么水平？"),
    ("你就掌握了第二阶最高频的 25 词学术复合句全景模板", "你就掌握了英文中最核心的 25 词长难句全景模板"),
    ("全是大长句考官读着也会喘不过气。最地道的高分节奏是“长短交错”", "全是大长句读者也会喘不过气。最地道的英文节奏是“长短交错”"),
    ("写大作文的时候，整篇文章全写这种二十多词的三层大长句会不会越高分？", "写文章的时候，是不是整篇全写这种二十多词的长句就越好？"),
    ("雅思阅读里 90% 以上的长难句", "真实英文长文里 90% 以上的长难句"),
    ("你已经拿到了拆解一切考场长句的万能钥匙", "你已经拿到了拆解一切英文长难句的万能钥匙"),
    ("存进你的大作文段首/段尾王牌武器库，考场上写出这一句，整段逻辑与句式分直接封神！", "存进你的核心表达武器库，写观点总结时用出这一句，整段逻辑与节奏感瞬间拉满！"),
    ("怎么写才合法不扣分？", "怎么写才合乎语法？"),
    ("零基础写作文头号扣分大坑", "零基础写句子最常见的语法大坑"),
    ("中国考生口语和写作第一大扣分重灾区", "中文母语者口语和写作中最常见的时态误区"),
    ("中国学生写作文必踩的高频扣分大雷，就是打完逗号顺手写 that！死刑错例：..., that reduces traffic ❌；满分铁律：", "中文母语者写长句必踩的高频语法坑，就是打完逗号顺手写 that！错例：..., that reduces traffic ❌；正例铁律："),
    ("必扣分", "属于典型语法错误"),
    ("用客观学术腔时务必避开两个中国考生高频扣分雷区：", "用客观书面语时务必避开两个中文母语者高频语法雷区："),
]

SPINE_LECTURE_META: Dict[str, Dict[str, Any]] = {
    "L1.4": {"spineOrder": 1, "atomId": "atom:clinic:spine_l1_4", "title": "句子骨架第 1 讲 · 五大基本句型与主谓宾主干", "catExemptMinCefr": 3, "linkedCategory": "简单句与介词修饰", "linkedBuilderGroupId": "sb_core_verbs"},
    "L1.5": {"spineOrder": 2, "atomId": "atom:clinic:spine_l1_5", "title": "句子骨架第 2 讲 · 剥离介词短语“括号挂件”", "catExemptMinCefr": 3, "linkedCategory": "简单句与介词修饰", "linkedBuilderGroupId": "sb_core_verbs"},
    "L1.6": {"spineOrder": 3, "atomId": "atom:clinic:spine_l1_6", "title": "句子骨架第 3 讲 · 三大核心时态（现在/过去/现在完成）", "catExemptMinCefr": 3, "linkedCategory": "简单句与介词修饰", "linkedBuilderGroupId": "sb_tense_voice"},
    "L2.1": {"spineOrder": 4, "atomId": "atom:clinic:spine_l2_1", "title": "句子骨架第 4 讲 · which / that / who / where 定语从句", "catExemptMinCefr": 3, "linkedCategory": "定语从句与同位语", "linkedBuilderGroupId": "sb_clauses_mod"},
    "L2.2": {"spineOrder": 5, "atomId": "atom:clinic:spine_l2_2", "title": "句子骨架第 5 讲 · that / whether / what 名词性与同位语从句", "catExemptMinCefr": 3, "linkedCategory": "定语从句与同位语", "linkedBuilderGroupId": "sb_clauses_mod"},
    "L2.3": {"spineOrder": 6, "atomId": "atom:clinic:spine_l2_3", "title": "句子骨架第 6 讲 · Although / While / Whereas 让步对比", "catExemptMinCefr": 3, "linkedCategory": "让步转折与条件对比", "linkedBuilderGroupId": "sb_contrast_logic"},
    "L2.4": {"spineOrder": 7, "atomId": "atom:clinic:spine_l2_4", "title": "句子骨架第 7 讲 · -ing / -ed 分词后置定语与伴随状语", "catExemptMinCefr": 4, "linkedCategory": "非谓语分词浓缩结构", "linkedBuilderGroupId": "sb_clauses_mod"},
    "L2.5": {"spineOrder": 8, "atomId": "atom:clinic:spine_l2_5", "title": "句子骨架第 8 讲 · 被动语态、形式主语与 to do 目的状语", "catExemptMinCefr": 4, "linkedCategory": "被动语态与学术论证", "linkedBuilderGroupId": "sb_it_patterns"},
    "L2.6": {"spineOrder": 9, "atomId": "atom:clinic:spine_l2_6", "title": "句子骨架第 9 讲 · 多层复合句拆解综合课", "catExemptMinCefr": 4, "linkedCategory": "倒装强调与多重嵌套", "linkedBuilderGroupId": "sb_workplace_daily"},
}


def de_examify_text(text: str) -> str:
    out = text
    for old, new in FOUNDATION_DE_EXAMIFY_REPLACEMENTS:
        if old in out:
            out = out.replace(old, new)
    return out


def de_examify_obj(obj: Any) -> Any:
    if isinstance(obj, str):
        return de_examify_text(obj)
    if isinstance(obj, list):
        return [de_examify_obj(x) for x in obj]
    if isinstance(obj, dict):
        return {k: (v if k == "source" else de_examify_obj(v)) for k, v in obj.items()}
    return obj


def classify_lesson_guide_bucket(lesson_id: str) -> str:
    """Route all 60 lessons' slides losslessly into 4 IELTS skill guides or foundation grammar guides."""
    if lesson_id in {"L1.7", "L1.8", "L2.7", "L2.8", "L2.9", "L2.10", "L2.11", "L2.12", "L6.5"} or lesson_id.startswith("L4."):
        return "listening"
    if lesson_id.startswith("L3.") or lesson_id == "L6.6":
        return "reading"
    if lesson_id.startswith("L5.") or lesson_id == "L6.7":
        return "writing"
    if lesson_id in {"L6.1", "L6.2", "L6.3", "L6.4", "L6.8"}:
        return "speaking"
    # L1.1..L1.6, L2.1..L2.6 -> foundation phonology & syntax diagrams
    return "foundation"


def pick_writing_dictogloss_paragraph(
    writing_by_id: Dict[str, dict],
    preferred_id: str,
    preferred_role: str,
    task_type: str,
) -> Tuple[str, dict]:
    cand = writing_by_id.get(preferred_id)
    if cand and cand.get("modelParagraphs"):
        for p in cand["modelParagraphs"]:
            if p["role"] == preferred_role:
                return preferred_id, p
        return preferred_id, cand["modelParagraphs"][0]
    for iid, item in writing_by_id.items():
        if item["taskType"] == task_type and item.get("modelParagraphs"):
            return iid, item["modelParagraphs"][0]
    raise RuntimeError(f"Missing writing modelParagraphs for {preferred_id}")


def classify_drill_skill(lesson_id: str, drill: dict) -> str | None:
    """Return target IELTS skill for kept high-value drills, or None to strip filler drills."""
    kind = drill.get("kind")
    # Strip filler drills per V8 §5 & §7.1
    if kind in {"dual_mode_sentence_builder", "svo_spotter", "paraphrase_reflex"}:
        return None
    if kind in {"map_labelling", "mcq_single", "mcq_multi", "matching", "sentence_dictation", "guided_listening_cloze"}:
        return "listening"
    if kind == "gap_completion":
        return "listening" if drill.get("source") == "listening" else "reading"
    if kind in {"reading_endurance_sprint", "multi_question_passage", "matching_headings", "tfng_guided"}:
        return "reading"
    if kind in {"paragraph_writing", "dictogloss", "causal_chain_builder"}:
        return "writing"
    if kind == "speaking_short_shadow":
        return "speaking"
    return None


def verify_audio_sprite_alignment(drills_by_skill: Dict[str, List[dict]]) -> int:
    """Assert every pre-generated audio sprite (lessonId, drillIndex) exists in V8 packs."""
    kept_pairs: set[Tuple[str, int]] = set()
    for skill_list in drills_by_skill.values():
        for entry in skill_list:
            kept_pairs.add((entry["sourceLessonId"], int(entry["sourceDrillIndex"])))

    # Include V8.2 phonetics minimal-pair sprite cues (`clinic_phonetics.json`)
    ph_path = V8_DIR / "clinic_phonetics.json"
    if ph_path.exists():
        ph_data = json.loads(ph_path.read_text(encoding="utf-8"))
        ph_lid = ph_data.get("spriteLessonId", "clinic_minimal_pairs")
        for g_idx in range(len(ph_data.get("groups", []))):
            kept_pairs.add((ph_lid, g_idx))

    # Include V8.2 academic listening Part 3/4 sprite cues (`academic_listening.json`)
    al_path = V8_DIR / "academic_listening.json"
    if al_path.exists():
        al_data = json.loads(al_path.read_text(encoding="utf-8"))
        for passage in al_data.get("passages", []):
            kept_pairs.add((passage.get("spriteLessonId", passage["passageId"]), 0))

    # Include V9 PR-1.3 CAT v2 listening sprite cues (`cat_listening.json`, 12 listening questions)
    cat_lis_count = sum(1 for q in CAT_PLACEMENT_BANK_V6 if q.get("dimension") == "listening")
    for l_idx in range(cat_lis_count):
        kept_pairs.add((CAT_LISTENING_SPRITE_LESSON_ID, l_idx))

    # Include V9 PR-3.1 multi-track listening sprite cues (`cet_cet4_listening`, `cet_cet6_listening`, `cet_general_listening`)
    from v9_benchmark_data import CET4_TRACK_RAW, CET6_TRACK_RAW, GENERAL_TRACK_RAW

    for raw_tk in (CET4_TRACK_RAW, CET6_TRACK_RAW, GENERAL_TRACK_RAW):
        sp_lid = raw_tk["spriteLessonId"]
        for p_idx in range(len(raw_tk.get("listening", []))):
            kept_pairs.add((sp_lid, p_idx))

    sprite_files = sorted(AUDIO_DIR.rglob("*.json")) if AUDIO_DIR.exists() else []
    verified_cues = 0
    missing: List[Tuple[str, int, str]] = []
    for sp_path in sprite_files:
        meta = json.loads(sp_path.read_text(encoding="utf-8"))
        lid = meta["lessonId"]
        for cue in meta.get("cues", []):
            pair = (lid, int(cue["drillIndex"]))
            if pair not in kept_pairs:
                missing.append((lid, int(cue["drillIndex"]), cue.get("drillKind", "")))
            else:
                verified_cues += 1
    assert not missing, f"Audio sprite cues lost during V8 repackaging: {missing[:5]}"
    return verified_cues


def write_pack(path: Path, payload: dict, *, compact: bool = False) -> str:
    data = {k: v for k, v in payload.items() if k != "version"}
    ver = f"8.0.0-{sha256_short(data)}"
    out = {**data, "version": ver}
    if compact:
        text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
    else:
        text = json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    path.write_text(text, encoding="utf-8")
    return ver


def build_all_v8() -> None:
    starter_path = PACKS_DIR / "starter_public.json"
    rvocab_path = PACKS_DIR / "reading_vocab_core.json"
    assert starter_path.exists() and rvocab_path.exists(), (
        "Run scripts/build_starter_pack.py before scripts/build_v8_packs.py"
    )
    starter = json.loads(starter_path.read_text(encoding="utf-8"))
    rvocab = json.loads(rvocab_path.read_text(encoding="utf-8"))
    tutor_map = load_tutor_guides()
    writing_by_id = {w["itemId"]: w for w in starter.get("writing", [])}

    V8_DIR.mkdir(parents=True, exist_ok=True)
    lookup_dict_path = PACKS_DIR / "lookup_dict.json"
    assert lookup_dict_path.exists(), f"Missing committed lookup_dict.json at {lookup_dict_path}"
    lookup_dict_data = json.loads(lookup_dict_path.read_text(encoding="utf-8"))
    lookup_dict_core = {k: v for k, v in lookup_dict_data.items() if k != "version"}
    lookup_dict_ver = f"8.0.0-{sha256_short(lookup_dict_core)}"
    if lookup_dict_data.get("version") != lookup_dict_ver:
        # Keep lookup_dict.json embedded version synced with its deterministic content hash
        synced_lookup = {"version": lookup_dict_ver, **lookup_dict_core}
        lookup_dict_path.write_text(
            json.dumps(synced_lookup, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
        )

    versions: Dict[str, str] = {
        "starter_public": starter["version"],
        "reading_vocab_core": rvocab["version"],
        "lookup_dict": lookup_dict_ver,
    }

    # 1. cat_placement.json (48 4D CAT questions, with pre-generated multi-speaker listening sprite refs)
    cat_sprite_json_path = AUDIO_DIR / CAT_LISTENING_SPRITE_STAGE_ID / f"{CAT_LISTENING_SPRITE_LESSON_ID}.json"
    cat_sprite_mp3_path = AUDIO_DIR / CAT_LISTENING_SPRITE_STAGE_ID / f"{CAT_LISTENING_SPRITE_LESSON_ID}.mp3"
    assert cat_sprite_json_path.exists() and cat_sprite_mp3_path.exists(), (
        f"Missing CAT listening sprite: {cat_sprite_json_path} / {cat_sprite_mp3_path}"
    )
    cat_sprite_meta = json.loads(cat_sprite_json_path.read_text(encoding="utf-8"))
    cat_cues_by_drill: Dict[int, List[dict]] = {}
    for cue in cat_sprite_meta.get("cues", []):
        cat_cues_by_drill.setdefault(int(cue["drillIndex"]), []).append(cue)

    cat_items: List[dict] = []
    lis_idx = 0
    for q in CAT_PLACEMENT_BANK_V6:
        item = ensure_source(dict(q))
        if item.get("dimension") == "listening":
            matched_cues = cat_cues_by_drill.get(lis_idx, [])
            assert matched_cues, f"Missing sprite cues for CAT listening question {item['questionId']} (drillIndex={lis_idx})"
            item["audioSprite"] = {
                "stageId": CAT_LISTENING_SPRITE_STAGE_ID,
                "lessonId": CAT_LISTENING_SPRITE_LESSON_ID,
                "audioUrl": cat_sprite_meta["audioUrl"],
                "drillIndex": lis_idx,
                "cueIds": [c["cueId"] for c in matched_cues],
                "startSec": matched_cues[0]["startSec"],
                "endSec": matched_cues[-1]["endSec"],
            }
            lis_idx += 1
        cat_items.append(item)

    assert len(cat_items) == 48 and lis_idx == 12, f"Expected 48 CAT questions (12 listening), got {len(cat_items)} ({lis_idx} listening)"
    versions["cat_placement"] = write_pack(
        V8_DIR / "cat_placement.json",
        {
            "packId": "v8_cat_placement",
            "totalQuestions": len(cat_items),
            "spriteStageId": CAT_LISTENING_SPRITE_STAGE_ID,
            "spriteLessonId": CAT_LISTENING_SPRITE_LESSON_ID,
            "questions": cat_items,
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # 2. ielts_guides.json (stageZeroGuide + distilled 4-skill exam cards + Stage 1~2 grammar guides)
    raw_lessons = sorted(
        LESSONS_STAGE_1_2_V6 + LESSONS_STAGE_3_4_V6 + LESSONS_STAGE_5_6_V6,
        key=lambda x: x["order"],
    )
    assert len(raw_lessons) == 60

    skill_guides: Dict[str, List[dict]] = {
        "listening": [],
        "reading": [],
        "writing": [],
        "speaking": [],
    }
    foundation_slides: List[dict] = []
    attached_tutors = 0

    for les in raw_lessons:
        lid = les["lessonId"]
        bucket = classify_lesson_guide_bucket(lid)
        if bucket == "foundation" and lid in EXCLUDED_FOUNDATION_LESSONS:
            continue
        for s_idx, sl in enumerate(les.get("slides", []), start=1):
            key = f"{lid}::{sl['slideId']}"
            tg = tutor_map.get(key)
            assert tg is not None, f"Missing tutorGuide for {key}"
            attached_tutors += 1
            card = {
                "guideId": f"guide:{lid}:{sl['slideId']}",
                "sourceLessonId": lid,
                "sourceLessonTitle": FOUNDATION_LESSON_TITLE_OVERRIDES.get(lid, les["title"]) if bucket == "foundation" else les["title"],
                "order": les["order"] * 10 + s_idx,
                "badge": sl["badge"],
                "headline": sl["headline"],
                "explanation": sl["explanation"],
                "visualExample": sl.get("visualExample"),
                "quickCheck": sl.get("quickCheck"),
                "tutorGuide": tg,
                "source": dict(SELF_GEN_SOURCE),
            }
            if bucket == "foundation":
                cleaned_card = de_examify_obj(card)
                if lid == "L1.1":
                    cleaned_card["placement"] = "phonetics"
                    cleaned_card["spineAtomId"] = "atom:clinic:phonetics_l1_1"
                else:
                    meta = SPINE_LECTURE_META[lid]
                    cleaned_card["placement"] = "syntax_spine"
                    cleaned_card["spineOrder"] = meta["spineOrder"]
                    cleaned_card["spineAtomId"] = meta["atomId"]
                    cleaned_card["linkedCategory"] = meta["linkedCategory"]
                    cleaned_card["linkedBuilderGroupId"] = meta["linkedBuilderGroupId"]
                foundation_slides.append(cleaned_card)
            else:
                skill_guides[bucket].append(card)

    # V8.4c extra grammar spine lectures (G10-G12, 9 cards; strictly never L2.7-L2.9)
    extra_spine_meta: Dict[str, Dict[str, Any]] = {}
    extra_spine_path = ROOT / "scripts" / "resources" / "build" / "v84_extra_spine_source.json"
    if extra_spine_path.exists():
        extra_spine = json.loads(extra_spine_path.read_text(encoding="utf-8"))
        extra_spine_meta = extra_spine.get("lecturesMeta", {})
        for raw_card in extra_spine.get("cards", []):
            lid = raw_card.get("sourceLessonId", "")
            assert lid not in {"L2.7", "L2.8", "L2.9"}, f"Forbidden lessonId reuse: {lid}"
            cleaned_extra = de_examify_obj(dict(raw_card))
            foundation_slides.append(cleaned_extra)

    expected_spine_total = 30 + (9 if extra_spine_path.exists() else 0)
    assert len(foundation_slides) == expected_spine_total, (
        f"Expected {expected_spine_total} cleaned foundationGrammarGuides, got {len(foundation_slides)}"
    )
    assert attached_tutors == 174, f"Expected 174 attached tutorGuides (180 minus L1.2/L1.3), got {attached_tutors}"
    versions["foundation_spine"] = write_pack(
        V8_DIR / "foundation_spine.json",
        {
            "packId": "v8_foundation_spine",
            "totalCards": len(foundation_slides),
            "cards": foundation_slides,
            "source": dict(SELF_GEN_SOURCE),
        },
    )
    versions["ielts_guides"] = write_pack(
        V8_DIR / "ielts_guides.json",
        {
            "packId": "v8_ielts_guides",
            "stageZeroGuide": STAGE_ZERO_GUIDE_V6,
            "skillGuides": skill_guides,
            "foundationGrammarGuides": [],
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # 3. ielts_drills.json (Stage 3~6 real IELTS drills + 12 writing dictogloss, lossless audio refs)
    drills_by_skill: Dict[str, List[dict]] = {
        "listening": [],
        "reading": [],
        "writing": [],
        "speaking": [],
    }
    stage3_to_6 = [l for l in raw_lessons if l["stageId"] in {"stage_3", "stage_4", "stage_5", "stage_6"}]

    for les in stage3_to_6:
        lid = les["lessonId"]
        raw_drills = list(les.get("scaffoldedDrills", []))
        for d_idx, raw_drill in enumerate(raw_drills):
            skill = classify_drill_skill(lid, raw_drill)
            if not skill:
                continue
            drill_obj = ensure_source(dict(raw_drill))
            drills_by_skill[skill].append(
                {
                    "drillId": f"v8:drill:{lid}:{d_idx}",
                    "skill": skill,
                    "sourceLessonId": lid,
                    "sourceStageId": les["stageId"],
                    "sourceDrillIndex": d_idx,
                    "lessonTitle": les["title"],
                    "kind": drill_obj["kind"],
                    "drill": drill_obj,
                }
            )
        # Deterministically include Stage 5 writing dictogloss drills (same mapping as apply_v77)
        if lid in LESSON_TO_DICTOGLOSS and WRITING_MODELS_PATH.exists():
            pref_id, pref_role, dg_title = LESSON_TO_DICTOGLOSS[lid]
            expected_task = "task1" if les.get("arenaJumpModule") == "writing_task1" else "task2"
            chosen_id, chosen_para = pick_writing_dictogloss_paragraph(
                writing_by_id, pref_id, pref_role, expected_task
            )
            dg_drill = {
                "kind": "dictogloss",
                "title": dg_title,
                "promptId": chosen_id,
                "taskType": expected_task,
                "readSeconds": 75,
                "paragraph": chosen_para,
                "source": dict(SELF_GEN_SOURCE),
            }
            drills_by_skill["writing"].append(
                {
                    "drillId": f"v8:drill:{lid}:dictogloss",
                    "skill": "writing",
                    "sourceLessonId": lid,
                    "sourceStageId": les["stageId"],
                    "sourceDrillIndex": len(raw_drills),
                    "lessonTitle": les["title"],
                    "kind": "dictogloss",
                    "drill": dg_drill,
                }
            )

    verified_sprite_cues = verify_audio_sprite_alignment(drills_by_skill)
    versions["ielts_drills"] = write_pack(
        V8_DIR / "ielts_drills.json",
        {
            "packId": "v8_ielts_drills",
            "stats": {k: len(v) for k, v in drills_by_skill.items()},
            "drills": drills_by_skill,
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # 4. paraphrase_bank.json (336 pairs across 12 units with unified 9-value topicTag)
    para_unit_topic_map = {
        "para_r01": "data_process",
        "para_r02": "technology",
        "para_r03": "society_culture",
        "para_r04": "environment",
        "para_r05": "education",
        "para_r06": "society_culture",
        "para_r07": "data_process",
        "para_r08": "education",
        "para_l01": "work_economy",
        "para_l02": "transport_travel",
        "para_l03": "city_housing",
        "para_l04": "education",
    }
    para_units = []
    total_pairs = 0
    for u in PARAPHRASE_BANK_V6["units"]:
        pairs = [ensure_source(dict(p)) for p in u["pairs"]]
        total_pairs += len(pairs)
        para_units.append(
            {
                **u,
                "topicTag": u.get("topicTag") or para_unit_topic_map.get(u["unitId"], "society_culture"),
                "pairs": pairs,
            }
        )
    versions["paraphrase_bank"] = write_pack(
        V8_DIR / "paraphrase_bank.json",
        {
            "packId": "v8_paraphrase_bank",
            "totalPairs": total_pairs,
            "units": para_units,
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # 5. sentences_100.json (100 long sentences across 6 syntax levels)
    sentences_enriched = []
    level_counts: Dict[str, int] = {}
    for sent in HUNDRED_SENTENCES_V6:
        cat = sent["category"]
        lvl_num, atom_id, lvl_label = SYNTAX_LEVEL_MAP[cat]
        level_counts[atom_id] = level_counts.get(atom_id, 0) + 1
        sentences_enriched.append(
            ensure_source(
                {
                    **sent,
                    "syntaxLevel": lvl_num,
                    "atomId": atom_id,
                    "syntaxLevelLabel": lvl_label,
                }
            )
        )
    versions["sentences_100"] = write_pack(
        V8_DIR / "sentences_100.json",
        {
            "packId": "v8_sentences_100",
            "levels": [
                {
                    "level": lvl_num,
                    "atomId": atom_id,
                    "category": cat,
                    "title": lvl_label,
                    "sentenceCount": level_counts.get(atom_id, 0),
                }
                for cat, (lvl_num, atom_id, lvl_label) in sorted(
                    SYNTAX_LEVEL_MAP.items(), key=lambda kv: kv[1][0]
                )
            ],
            "sentences": sentences_enriched,
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # 6. clinic_spelling_units.json (6 strictly pure, mutually exclusive spelling units)
    listening_items = starter.get("listening", [])
    clean_unit_buckets = partition_clean_spelling_units(listening_items)
    spelling_units = []
    for bp in SPELLING_CLINIC_BLUEPRINTS:
        matched_ids = clean_unit_buckets[bp["atomId"]]
        assert len(matched_ids) >= 30, f"Spelling clinic unit {bp['atomId']} matched too few items: {len(matched_ids)}"
        spelling_units.append(
            {
                **bp,
                "domain": "clinic",
                "group": "spelling_redline",
                "itemIds": matched_ids,
                "itemCount": len(matched_ids),
                "source": dict(SELF_GEN_SOURCE),
            }
        )
    versions["clinic_spelling_units"] = write_pack(
        V8_DIR / "clinic_spelling_units.json",
        {
            "packId": "v8_clinic_spelling_units",
            "totalUnits": len(spelling_units),
            "units": spelling_units,
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    # Optional M3 packs (registered automatically once produced in M3)
    clinic_atoms: List[dict] = []
    for su in spelling_units:
        clinic_atoms.append(
            {
                "atomId": su["atomId"],
                "domain": "clinic",
                "group": "spelling_redline",
                "title": su["title"],
                "catExemptDim": su["catExemptDim"],
                "catExemptMinCefr": su["catExemptMinCefr"],
            }
        )
    for cat, (lvl_num, atom_id, lvl_label) in sorted(
        SYNTAX_LEVEL_MAP.items(), key=lambda kv: kv[1][0]
    ):
        clinic_atoms.append(
            {
                "atomId": atom_id,
                "domain": "clinic",
                "group": "syntax_tree",
                "title": lvl_label,
                "catExemptDim": "grammar",
                "catExemptMinCefr": 3 if lvl_num <= 3 else 4,
            }
        )

    # Dedicated ADR-07 non-root reflow target for `synonym_paraphrase`
    clinic_atoms.append(
        {
            "atomId": "atom:vocab:paraphrase_bank",
            "domain": "vocab",
            "group": "paraphrase_bank",
            "title": "336 组英英同义替换网（阅读/听力改写）",
        }
    )

    # Optional V8.2 phonetics staging rebuild (ensures clean CI checkout consistency)
    phonetics_staging_path = ROOT / "scripts" / "resources" / "build" / "v82_phonetics_staging.json"
    if phonetics_staging_path.exists():
        ph_stage = json.loads(phonetics_staging_path.read_text(encoding="utf-8"))
        ph_groups = ph_stage.get("groups", [])
        ph_stress = ph_stage.get("stressCards", [])
        write_pack(
            V8_DIR / "clinic_phonetics.json",
            {
                "packId": "v8_clinic_phonetics",
                "atomId": ph_stage.get("atomId", "atom:clinic:phonetics_minimal_pairs"),
                "title": ph_stage.get("title", "辨音与音节拼读规律"),
                "subtitle": ph_stage.get("subtitle", ""),
                "totalGroups": len(ph_groups),
                "totalPairs": sum(len(g.get("items", [])) for g in ph_groups),
                "totalStressCards": len(ph_stress),
                "spriteLessonId": "clinic_minimal_pairs",
                "spriteStageId": "v8",
                "groups": ph_groups,
                "stressCards": ph_stress,
                "source": ph_stage.get("source") or dict(SELF_GEN_SOURCE),
            },
        )

    # V8.4a deterministic clinic_output_cards rebuild from single-source staging
    co_staging_path = ROOT / "scripts" / "resources" / "build" / "v8_clinic_output_staging.json"
    if co_staging_path.exists():
        import sys as _sys
        _qdir = str(ROOT / "scripts" / "resources" / "quality")
        if _qdir not in _sys.path:
            _sys.path.insert(0, _qdir)
        from v8_clinic_cards_workflow import CLINIC_CARD_SPECS as _CO_SPECS, write_final_clinic_pack
        co_stage = json.loads(co_staging_path.read_text(encoding="utf-8"))
        if all(s["atomId"] in co_stage for s in _CO_SPECS):
            write_final_clinic_pack(co_stage)

    # Optional V8.2 academic listening staging rebuild (ensures clean CI checkout consistency)
    al_staging_path = ROOT / "scripts" / "resources" / "build" / "v82_academic_listening_staging.json"
    if al_staging_path.exists():
        import sys as _sys
        _qdir = str(ROOT / "scripts" / "resources" / "quality")
        if _qdir not in _sys.path:
            _sys.path.insert(0, _qdir)
        from v82_listening_workflow import PASSAGE_SPECS as _AL_SPECS, write_final_academic_listening_pack
        al_stage = json.loads(al_staging_path.read_text(encoding="utf-8"))
        if all(s["passageId"] in al_stage for s in _AL_SPECS):
            write_final_academic_listening_pack(al_stage)

    # V8.4b deterministic word_usage_index.json rebuild from git-tracked source
    wu_source_path = ROOT / "scripts" / "resources" / "build" / "v84_word_usage_source.json"
    if wu_source_path.exists():
        from build_v84_word_usage import build_word_usage_pack as _build_wu_pack

        _build_wu_pack()

    # V8.4c deterministic general_chunks.json rebuild from git-tracked source
    gc_source_path = ROOT / "scripts" / "resources" / "build" / "v84_general_chunks_source.json"
    general_chunks_count = 0
    if gc_source_path.exists():
        from build_v84_chunks import build_general_chunks_pack as _build_gc_pack

        gc_stats = _build_gc_pack()
        general_chunks_count = int(gc_stats.get("totalItems", 0))

    # V8.4c + V10 deterministic sentence_builder.json rebuild from git-tracked single source (8 groups x 10 = 80 items)
    sb_source_path = ROOT / "scripts" / "resources" / "build" / "v83_sentence_builder_source.json"
    sb_total_items = 0
    sb_total_groups = 0
    if sb_source_path.exists():
        sb_anchors: Dict[str, str] = {}
        try:
            from v10_mastery_data.l2_grammar.shard_03_g11_g14 import (
                SENTENCE_BUILDER_GRAMMAR_ANCHORS,
            )

            sb_anchors = dict(SENTENCE_BUILDER_GRAMMAR_ANCHORS)
        except Exception:
            sb_anchors = {}

        sb_src = json.loads(sb_source_path.read_text(encoding="utf-8"))
        raw_sb_groups = sb_src.get("groups", [])
        raw_sb_items = sb_src.get("items", [])
        sb_items: List[Dict[str, Any]] = []
        units_by_group: Dict[str, set[str]] = {}
        for raw_it in raw_sb_items:
            it_copy = dict(raw_it)
            g_uid = sb_anchors.get(str(it_copy.get("itemId", "")))
            if g_uid:
                it_copy["grammarUnitId"] = g_uid
                units_by_group.setdefault(str(it_copy.get("groupId", "")), set()).add(g_uid)
            sb_items.append(it_copy)

        sb_groups: List[Dict[str, Any]] = []
        for raw_grp in raw_sb_groups:
            grp_copy = dict(raw_grp)
            gid = str(grp_copy.get("groupId", ""))
            if units_by_group.get(gid):
                grp_copy["grammarUnitIds"] = sorted(units_by_group[gid])
            sb_groups.append(grp_copy)

        sb_total_groups = len(sb_groups)
        sb_total_items = len(sb_items)
        write_pack(
            V8_DIR / "sentence_builder.json",
            {
                "packId": sb_src.get("packId", "v8_sentence_builder"),
                "totalGroups": sb_total_groups,
                "totalItems": sb_total_items,
                "groups": sb_groups,
                "items": sb_items,
                "source": sb_src.get("source") or dict(SELF_GEN_SOURCE),
            },
        )

    # V9 PR-1.5a deterministic root_lookup_index.json false-affix cleanup
    root_idx_path = V8_DIR / "root_lookup_index.json"
    if root_idx_path.exists():
        sanitize_root_lookup_index(root_idx_path)

    v10_course_groups = {
        "l2_grammar_course",
        "l2_phonetics_course",
        "l2_spelling_course",
        "l2_morphology_course",
        "l2_paraphrase_course",
        "ielts_strategy_course",
    }
    prev_v10_atoms = []
    existing_manifest_path = V8_DIR / "manifest.json"
    if existing_manifest_path.exists():
        try:
            prev_manifest = json.loads(existing_manifest_path.read_text(encoding="utf-8"))
            for entry in prev_manifest.get("clinicAtomRegistry", []):
                if (
                    isinstance(entry, dict)
                    and (
                        entry.get("group") in v10_course_groups
                        or str(entry.get("atomId", "")).startswith("atom:ielts:")
                    )
                ):
                    prev_v10_atoms.append(entry)
        except Exception:
            prev_v10_atoms = []

    for opt_key, opt_file in (
        ("root_lookup_index", "root_lookup_index.json"),
        ("word_usage_index", "word_usage_index.json"),
        ("general_chunks", "general_chunks.json"),
        ("roots_drills", "roots_drills.json"),
        ("clinic_output_cards", "clinic_output_cards.json"),
        ("clinic_phonetics", "clinic_phonetics.json"),
        ("graded_reading", "graded_reading.json"),
        ("academic_listening", "academic_listening.json"),
        ("sentence_builder", "sentence_builder.json"),
        ("immersion_library", "immersion_library.json"),
        ("track_cet4", "track_cet4.json"),
        ("track_cet6", "track_cet6.json"),
        ("track_general", "track_general.json"),
        ("course_catalog_index", "course_catalog_index.json"),
        ("l2_grammar_course", "l2_grammar_course.json"),
        ("l2_sound_spelling_course", "l2_sound_spelling_course.json"),
        ("l2_morphology_paraphrase_course", "l2_morphology_paraphrase_course.json"),
        ("ielts_listening_course", "ielts_listening_course.json"),
        ("ielts_reading_course", "ielts_reading_course.json"),
        ("ielts_writing_course", "ielts_writing_course.json"),
        ("ielts_speaking_course", "ielts_speaking_course.json"),
    ):
        opt_path = V8_DIR / opt_file
        if opt_path.exists():
            opt_data = json.loads(opt_path.read_text(encoding="utf-8"))
            if opt_data.get("version"):
                versions[opt_key] = opt_data["version"]
            if opt_key == "clinic_output_cards":
                for card in opt_data.get("cards", []):
                    clinic_atoms.append(
                        {
                            "atomId": card["atomId"],
                            "domain": "clinic",
                            "group": "output_redline",
                            "title": card["title"],
                        }
                    )
            elif opt_key == "clinic_phonetics":
                clinic_atoms.append(
                    {
                        "atomId": opt_data.get("atomId", "atom:clinic:phonetics_minimal_pairs"),
                        "domain": "clinic",
                        "group": "phonetics_clinic",
                        "title": opt_data.get("title", "辨音与音节拼读规律"),
                        "catExemptDim": "listening",
                        "catExemptMinCefr": 4,
                    }
                )
            elif opt_key == "roots_drills":
                for fam in opt_data.get("families", []):
                    clinic_atoms.append(
                        {
                            "atomId": fam["atomId"],
                            "domain": "vocab",
                            "group": "root_family",
                            "title": fam["title"],
                        }
                    )

    # Register V8.3a + V8.4c foundation micro-course atoms (L1.1 phonetics + 12 syntax spine lectures)
    clinic_atoms.append(
        {
            "atomId": "atom:clinic:phonetics_l1_1",
            "domain": "clinic",
            "group": "phonetics_clinic",
            "title": "真实语流底盘：连读失爆、重音移位与 -s / -ed 尾音辨析",
            "catExemptDim": "listening",
            "catExemptMinCefr": 4,
        }
    )
    all_spine_meta = list(SPINE_LECTURE_META.values()) + list(extra_spine_meta.values())
    for meta in sorted(all_spine_meta, key=lambda m: m["spineOrder"]):
        clinic_atoms.append(
            {
                "atomId": meta["atomId"],
                "domain": "clinic",
                "group": "syntax_tree",
                "title": meta["title"],
                "catExemptDim": meta.get("catExemptDim", "grammar"),
                "catExemptMinCefr": meta["catExemptMinCefr"],
            }
        )

    seen_atom_ids = {ca["atomId"] for ca in clinic_atoms}
    for v10_atom in prev_v10_atoms:
        aid = v10_atom.get("atomId")
        if aid and aid not in seen_atom_ids:
            clinic_atoms.append(dict(v10_atom))
            seen_atom_ids.add(aid)

    for ca in clinic_atoms:
        if ca.get("group") in (set(CAT_NON_EXEMPT_ATOM_GROUPS) | {"ielts_strategy_course"}):
            ca.pop("catExemptDim", None)
            ca.pop("catExemptMinCefr", None)

    # 7. manifest.json (fast-boot V8 directory)
    manifest_ver = write_pack(
        V8_DIR / "manifest.json",
        {
            "packId": "english_os_v8_manifest",
            "schemaVersion": 8,
            "contentVersions": versions,
            "topicTags": V8_TOPIC_TAG_REGISTRY,
            "clinicAtomRegistry": clinic_atoms,
            "stats": {
                "catQuestions": len(cat_items),
                "ieltsGuides": {k: len(v) for k, v in skill_guides.items()},
                "foundationGrammarGuides": len(foundation_slides),
                "ieltsDrills": {k: len(v) for k, v in drills_by_skill.items()},
                "paraphrasePairs": total_pairs,
                "sentences100": len(sentences_enriched),
                "sentenceBuilderItems": sb_total_items,
                "sentenceBuilderGroups": sb_total_groups,
                "generalChunksItems": general_chunks_count,
                "spellingClinicUnits": len(spelling_units),
                "verifiedAudioSpriteCues": verified_sprite_cues,
            },
            "source": dict(SELF_GEN_SOURCE),
        },
    )

    print("==================================================================")
    print("✅ IELTS Pilot V8.0 Lossless Pack Build PASSED! (0 LLM tokens)")
    print("------------------------------------------------------------------")
    print(f"  • v8/manifest.json              : {os.path.getsize(V8_DIR / 'manifest.json')/1024:6.1f} KB ({manifest_ver})")
    print(f"  • v8/cat_placement.json         : {os.path.getsize(V8_DIR / 'cat_placement.json')/1024:6.1f} KB (48 CAT questions)")
    print(f"  • v8/foundation_spine.json      : {os.path.getsize(V8_DIR / 'foundation_spine.json')/1024:6.1f} KB ({len(foundation_slides)} cleaned foundation slides)")
    print(f"  • v8/ielts_guides.json          : {os.path.getsize(V8_DIR / 'ielts_guides.json')/1024:6.1f} KB (144 exam slides)")
    print(f"  • v8/ielts_drills.json          : {os.path.getsize(V8_DIR / 'ielts_drills.json')/1024:6.1f} KB (L:{len(drills_by_skill['listening'])} R:{len(drills_by_skill['reading'])} W:{len(drills_by_skill['writing'])} S:{len(drills_by_skill['speaking'])}, sprite cues={verified_sprite_cues})")
    print(f"  • v8/paraphrase_bank.json       : {os.path.getsize(V8_DIR / 'paraphrase_bank.json')/1024:6.1f} KB ({total_pairs} pairs)")
    print(f"  • v8/sentences_100.json         : {os.path.getsize(V8_DIR / 'sentences_100.json')/1024:6.1f} KB ({len(sentences_enriched)} sentences)")
    print(f"  • v8/clinic_spelling_units.json : {os.path.getsize(V8_DIR / 'clinic_spelling_units.json')/1024:6.1f} KB ({len(spelling_units)} units)")
    print("==================================================================")


if __name__ == "__main__":
    build_all_v8()
