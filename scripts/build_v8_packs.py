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
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from v6_data.manifest_data import CAT_PLACEMENT_BANK_V6, STAGE_ZERO_GUIDE_V6  # noqa: E402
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
        "title": "数字、金额与时间格式红线",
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
        "title": "日期序数与星期月份红线",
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
                "headline": "英式邮编与 double 拼读排雷",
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
    versions: Dict[str, str] = {
        "starter_public": starter["version"],
        "reading_vocab_core": rvocab["version"],
    }

    # 1. cat_placement.json (48 4D CAT questions, lossless)
    cat_items = [ensure_source(dict(q)) for q in CAT_PLACEMENT_BANK_V6]
    assert len(cat_items) == 48, f"Expected 48 CAT questions, got {len(cat_items)}"
    versions["cat_placement"] = write_pack(
        V8_DIR / "cat_placement.json",
        {
            "packId": "v8_cat_placement",
            "totalQuestions": len(cat_items),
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
        for s_idx, sl in enumerate(les.get("slides", []), start=1):
            key = f"{lid}::{sl['slideId']}"
            tg = tutor_map.get(key)
            assert tg is not None, f"Missing tutorGuide for {key}"
            attached_tutors += 1
            card = {
                "guideId": f"guide:{lid}:{sl['slideId']}",
                "sourceLessonId": lid,
                "sourceLessonTitle": les["title"],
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
                foundation_slides.append(card)
            else:
                skill_guides[bucket].append(card)

    assert attached_tutors == 180, f"Expected 180 attached tutorGuides, got {attached_tutors}"
    versions["ielts_guides"] = write_pack(
        V8_DIR / "ielts_guides.json",
        {
            "packId": "v8_ielts_guides",
            "stageZeroGuide": STAGE_ZERO_GUIDE_V6,
            "skillGuides": skill_guides,
            "foundationGrammarGuides": foundation_slides,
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

    # 6. clinic_spelling_units.json (6 spelling redline units activating 672 words' 11 mechanical tags)
    listening_items = starter.get("listening", [])
    spelling_units = []
    for bp in SPELLING_CLINIC_BLUEPRINTS:
        rule_set = set(bp["rules"])
        matched_ids = [
            it["itemId"]
            for it in listening_items
            if rule_set.intersection(set(it.get("rules", [])))
        ]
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
                "title": ph_stage.get("title", "最小对立音辨音与重音速查诊所"),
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

    for opt_key, opt_file in (
        ("root_lookup_index", "root_lookup_index.json"),
        ("roots_drills", "roots_drills.json"),
        ("clinic_output_cards", "clinic_output_cards.json"),
        ("clinic_phonetics", "clinic_phonetics.json"),
        ("graded_reading", "graded_reading.json"),
        ("academic_listening", "academic_listening.json"),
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
                            "catExemptDim": card.get("catExemptDim", "grammar"),
                            "catExemptMinCefr": card.get("catExemptMinCefr", 4),
                        }
                    )
            elif opt_key == "clinic_phonetics":
                clinic_atoms.append(
                    {
                        "atomId": opt_data.get("atomId", "atom:clinic:phonetics_minimal_pairs"),
                        "domain": "clinic",
                        "group": "phonetics_clinic",
                        "title": opt_data.get("title", "最小对立音辨音与重音速查诊所"),
                        "catExemptDim": "listening",
                        "catExemptMinCefr": 3,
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
                            "catExemptDim": "vocab",
                            "catExemptMinCefr": 4,
                        }
                    )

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
    print(f"  • v8/ielts_guides.json          : {os.path.getsize(V8_DIR / 'ielts_guides.json')/1024:6.1f} KB (180 slides + 180 tutorGuides)")
    print(f"  • v8/ielts_drills.json          : {os.path.getsize(V8_DIR / 'ielts_drills.json')/1024:6.1f} KB (L:{len(drills_by_skill['listening'])} R:{len(drills_by_skill['reading'])} W:{len(drills_by_skill['writing'])} S:{len(drills_by_skill['speaking'])}, sprite cues={verified_sprite_cues})")
    print(f"  • v8/paraphrase_bank.json       : {os.path.getsize(V8_DIR / 'paraphrase_bank.json')/1024:6.1f} KB ({total_pairs} pairs)")
    print(f"  • v8/sentences_100.json         : {os.path.getsize(V8_DIR / 'sentences_100.json')/1024:6.1f} KB ({len(sentences_enriched)} sentences)")
    print(f"  • v8/clinic_spelling_units.json : {os.path.getsize(V8_DIR / 'clinic_spelling_units.json')/1024:6.1f} KB ({len(spelling_units)} units)")
    print("==================================================================")


if __name__ == "__main__":
    build_all_v8()
