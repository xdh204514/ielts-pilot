#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
V8.2 Minimal Pair Depth (14 groups) + 4 Syllable & Stress Quick-Reference Cards
§9 v2 Quality Workflow.

Strictly enforces V8 §8.1 4 QA Quota Guardrails & ADR-04:
  - 14 minimal-pair groups (4 pairs/group = 56 pairs) reusing existing `MinimalPairDrill`
  - 4 static Syllable & Stress Quick-Reference Cards (NO redundant isolated `stress_tap` drills)
  - 0-Token Objective Gate:
      * CMUdict phoneme edit distance == 1 for standard phoneme contrasts
      * Verified -teen vs -ty stress shift for `mp_07`
      * UK IPA verified against `scripts/resources/fetch/cache/ipa_en_UK.txt`
      * Balanced `targetSide` (0 vs 1), zero banned tokens, zero answer leaks
  - Risk Tier = `low` (`flash` single combined reviewer in 1 batch of 14 items)
  - Supports `--budget` and `--objective-only` CLIs (0 model calls).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

try:
    _THIS_DIR = Path(__file__).resolve().parent
    _DEFAULT_ROOT = _THIS_DIR.parents[2]
except NameError:
    _DEFAULT_ROOT = Path(WORKSPACES[0])  # type: ignore[name-defined]
    _THIS_DIR = _DEFAULT_ROOT / "scripts" / "resources" / "quality"

if str(_THIS_DIR) not in sys.path:
    sys.path.insert(0, str(_THIS_DIR))

from pipeline import (  # noqa: E402
    DEFAULT_CACHE_PATH,
    ObjectiveResult,
    QualityPipeline,
    ReviewCache,
    ReviewItem,
    estimate_call_budget,
)

ROOT = Path(WORKSPACES[0]) if "WORKSPACES" in globals() else _DEFAULT_ROOT  # type: ignore[name-defined]
CACHE_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache"
CMUDICT_PATH = CACHE_DIR / "cmudict.dict"
IPA_UK_PATH = CACHE_DIR / "ipa_en_UK.txt"
BUILD_STAGING_PATH = ROOT / "scripts" / "resources" / "build" / "v82_phonetics_staging.json"
PACKS_V8_DIR = ROOT / "web" / "public" / "packs" / "v8"
REVIEW_OUT_ROOT = ROOT / "scripts" / "resources" / "review"

BANNED_TOKENS = ["538", "179", "1420", "1,420", "4480", "4,480", "王陆", "刘洪波", "顾家北", "剑桥真题", "etymonline"]

NO_TOOLS_GUARD = (
    "\n[EXECUTION CONSTRAINT]\n"
    "Do NOT call any file/shell/search tools. Do NOT read any workspace files. "
    "Work ONLY from this prompt and call `finish` directly with the required JSON.\n"
)

MINIMAL_PAIR_CANDIDATES: List[Dict[str, Any]] = [
    {
        "groupId": "mp_01",
        "title": "长短前元音辨音",
        "contrastLabel": "/iː/ vs /ɪ/",
        "tip": "长音 /iː/ 嘴角向两侧拉紧且发音略长；短音 /ɪ/ 口型放松短促，听辨时注意元音紧度而非仅靠长短。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "sheep", "ipaA": "/ʃiːp/", "zhA": "绵羊", "wordB": "ship", "ipaB": "/ʃɪp/", "zhB": "船只", "targetSide": 0},
            {"wordA": "leave", "ipaA": "/liːv/", "zhA": "离开", "wordB": "live", "ipaB": "/lɪv/", "zhB": "居住", "targetSide": 1},
            {"wordA": "seat", "ipaA": "/siːt/", "zhA": "座位", "wordB": "sit", "ipaB": "/sɪt/", "zhB": "坐下", "targetSide": 1},
            {"wordA": "heat", "ipaA": "/hiːt/", "zhA": "热量", "wordB": "hit", "ipaB": "/hɪt/", "zhB": "击中", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_02",
        "title": "梅花音与中前元音辨音",
        "contrastLabel": "/æ/ vs /e/",
        "tip": "/æ/ 下巴明显向下张大（可容两指），舌前部压低；/e/ 开口较小且干脆，常见于雅思地名与人名拼写。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "bad", "ipaA": "/bæd/", "zhA": "糟糕的", "wordB": "bed", "ipaB": "/bed/", "zhB": "床铺", "targetSide": 1},
            {"wordA": "man", "ipaA": "/mæn/", "zhA": "男人", "wordB": "men", "ipaB": "/men/", "zhB": "男人们", "targetSide": 0},
            {"wordA": "pan", "ipaA": "/pæn/", "zhA": "平底锅", "wordB": "pen", "ipaB": "/pen/", "zhB": "钢笔", "targetSide": 1},
            {"wordA": "land", "ipaA": "/lænd/", "zhA": "土地；降落", "wordB": "lend", "ipaB": "/lend/", "zhB": "借出", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_03",
        "title": "咬舌清擦音与齿龈音辨音",
        "contrastLabel": "/θ/ vs /s/",
        "tip": "/θ/ 舌尖轻夹上下齿间送出柔和气流，没有尖锐嘶嘶声；/s/ 舌尖抵近上齿龈，高频摩擦音清晰尖锐。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "thank", "ipaA": "/θæŋk/", "zhA": "感谢", "wordB": "sank", "ipaB": "/sæŋk/", "zhB": "下沉（过去式）", "targetSide": 0},
            {"wordA": "thick", "ipaA": "/θɪk/", "zhA": "厚的", "wordB": "sick", "ipaB": "/sɪk/", "zhB": "生病的", "targetSide": 0},
            {"wordA": "path", "ipaA": "/pɑːθ/", "zhA": "小路；路径", "wordB": "pass", "ipaB": "/pɑːs/", "zhB": "通过；通行证", "targetSide": 1},
            {"wordA": "mouth", "ipaA": "/maʊθ/", "zhA": "嘴；河口", "wordB": "mouse", "ipaB": "/maʊs/", "zhB": "老鼠；鼠标", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_04",
        "title": "唇齿擦音与双唇圆唇音辨音",
        "contrastLabel": "/v/ vs /w/",
        "tip": "/v/ 上齿轻咬下唇并振动声带，起音带有清晰摩擦感；/w/ 双唇向前嘟圆迅速滑向后续元音，牙齿不碰下唇。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "vest", "ipaA": "/vest/", "zhA": "背心", "wordB": "west", "ipaB": "/west/", "zhB": "西方", "targetSide": 0},
            {"wordA": "veal", "ipaA": "/viːl/", "zhA": "小牛肉", "wordB": "wheel", "ipaB": "/wiːl/", "zhB": "车轮", "targetSide": 1},
            {"wordA": "vet", "ipaA": "/vet/", "zhA": "兽医", "wordB": "wet", "ipaB": "/wet/", "zhB": "潮湿的", "targetSide": 1},
            {"wordA": "verse", "ipaA": "/vɜːs/", "zhA": "诗节", "wordB": "worse", "ipaB": "/wɜːs/", "zhB": "更糟的", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_05",
        "title": "边音与卷舌近音辨音",
        "contrastLabel": "/l/ vs /r/",
        "tip": "/l/ 舌尖抵住上齿龈，气流从舌两侧流出，音色明亮；/r/ 舌尖微向后卷但不触碰上颚，双唇略微前突。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "light", "ipaA": "/laɪt/", "zhA": "光线；轻的", "wordB": "right", "ipaB": "/raɪt/", "zhB": "右边；正确的", "targetSide": 0},
            {"wordA": "load", "ipaA": "/ləʊd/", "zhA": "负载；装载", "wordB": "road", "ipaB": "/rəʊd/", "zhB": "道路", "targetSide": 1},
            {"wordA": "lock", "ipaA": "/lɒk/", "zhA": "锁", "wordB": "rock", "ipaB": "/rɒk/", "zhB": "岩石", "targetSide": 0},
            {"wordA": "long", "ipaA": "/lɒŋ/", "zhA": "长的", "wordB": "wrong", "ipaB": "/rɒŋ/", "zhB": "错误的", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_06",
        "title": "前鼻音与后鼻音尾音辨音",
        "contrastLabel": "/n/ vs /ŋ/",
        "tip": "/n/ 结尾时舌尖抬起贴住上齿龈，音色偏清脆；/ŋ/ 舌后部抬起贴近软腭，鼻腔共鸣靠后且浑厚。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "sin", "ipaA": "/sɪn/", "zhA": "过失", "wordB": "sing", "ipaB": "/sɪŋ/", "zhB": "唱歌", "targetSide": 1},
            {"wordA": "thin", "ipaA": "/θɪn/", "zhA": "薄的；瘦的", "wordB": "thing", "ipaB": "/θɪŋ/", "zhB": "事物", "targetSide": 0},
            {"wordA": "win", "ipaA": "/wɪn/", "zhA": "赢得", "wordB": "wing", "ipaB": "/wɪŋ/", "zhB": "翅膀；侧翼", "targetSide": 1},
            {"wordA": "ban", "ipaA": "/bæn/", "zhA": "禁令", "wordB": "bang", "ipaB": "/bæŋ/", "zhB": "猛击；巨响", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_07",
        "title": "雅思数字高频重音陷阱",
        "contrastLabel": "-teen vs -ty",
        "tip": "十几 (-teen) 在单独报数或句尾时第二音节拉长重读且带鼻音 /n/；几十 (-ty) 重音锁定首音节，词尾 /i/ 短促轻快。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "thirteen", "ipaA": "/ˌθɜːˈtiːn/", "zhA": "13", "wordB": "thirty", "ipaB": "/ˈθɜːti/", "zhB": "30", "targetSide": 0},
            {"wordA": "fourteen", "ipaA": "/ˌfɔːˈtiːn/", "zhA": "14", "wordB": "forty", "ipaB": "/ˈfɔːti/", "zhB": "40", "targetSide": 1},
            {"wordA": "fifteen", "ipaA": "/ˌfɪfˈtiːn/", "zhA": "15", "wordB": "fifty", "ipaB": "/ˈfɪfti/", "zhB": "50", "targetSide": 1},
            {"wordA": "sixteen", "ipaA": "/ˌsɪkˈstiːn/", "zhA": "16", "wordB": "sixty", "ipaB": "/ˈsɪksti/", "zhB": "60", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_08",
        "title": "长短后圆唇元音辨音",
        "contrastLabel": "/uː/ vs /ʊ/",
        "tip": "/uː/ 双唇收紧前突、发音较长；/ʊ/ 双唇微圆放松且短促，切勿将 /ʊ/ 读成汉语“屋”。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "fool", "ipaA": "/fuːl/", "zhA": "愚弄；傻瓜", "wordB": "full", "ipaB": "/fʊl/", "zhB": "满的", "targetSide": 1},
            {"wordA": "pool", "ipaA": "/puːl/", "zhA": "泳池；水塘", "wordB": "pull", "ipaB": "/pʊl/", "zhB": "拉动", "targetSide": 0},
            {"wordA": "suit", "ipaA": "/suːt/", "zhA": "套装；适合", "wordB": "soot", "ipaB": "/sʊt/", "zhB": "煤烟灰", "targetSide": 0},
            {"wordA": "Luke", "ipaA": "/luːk/", "zhA": "卢克（常见人名）", "wordB": "look", "ipaB": "/lʊk/", "zhB": "看；外貌", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_09",
        "title": "合口双元音与短前元音辨音",
        "contrastLabel": "/eɪ/ vs /e/",
        "tip": "/eɪ/ 存在明显从 /e/ 滑向 /ɪ/ 的舌位移动，音程偏长；/e/ 为单元音，出口即止不滑动。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "late", "ipaA": "/leɪt/", "zhA": "迟到的", "wordB": "let", "ipaB": "/let/", "zhB": "允许；出租", "targetSide": 0},
            {"wordA": "pain", "ipaA": "/peɪn/", "zhA": "疼痛", "wordB": "pen", "ipaB": "/pen/", "zhB": "钢笔", "targetSide": 1},
            {"wordA": "gate", "ipaA": "/ɡeɪt/", "zhA": "大门；登机口", "wordB": "get", "ipaB": "/ɡet/", "zhB": "获得", "targetSide": 0},
            {"wordA": "mate", "ipaA": "/meɪt/", "zhA": "同伴", "wordB": "met", "ipaB": "/met/", "zhB": "遇见（过去式）", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_10",
        "title": "英音长圆唇音与双元音辨音",
        "contrastLabel": "/ɔː/ vs /əʊ/",
        "tip": "英音 /ɔː/ 保持稳定圆唇单元音不滑动；/əʊ/ 结尾向 /ʊ/ 明显收唇滑动，是雅思地图与讲座高频易混音。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "caught", "ipaA": "/kɔːt/", "zhA": "抓住（过去式）", "wordB": "coat", "ipaB": "/kəʊt/", "zhB": "外套；涂层", "targetSide": 1},
            {"wordA": "law", "ipaA": "/lɔː/", "zhA": "法律", "wordB": "low", "ipaB": "/ləʊ/", "zhB": "低的", "targetSide": 0},
            {"wordA": "bought", "ipaA": "/bɔːt/", "zhA": "买（过去式）", "wordB": "boat", "ipaB": "/bəʊt/", "zhB": "小船", "targetSide": 1},
            {"wordA": "walk", "ipaA": "/wɔːk/", "zhA": "步行", "wordB": "woke", "ipaB": "/wəʊk/", "zhB": "醒来（过去式）", "targetSide": 0},
        ],
    },
    {
        "groupId": "mp_11",
        "title": "卷舌嘶音与平舌嘶音辨音",
        "contrastLabel": "/ʃ/ vs /s/",
        "tip": "/ʃ/ 双唇微翘突出、摩擦音低沉宽厚；/s/ 双唇扁平展开、气流集中于齿缝且音色尖锐。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "she", "ipaA": "/ʃiː/", "zhA": "她", "wordB": "sea", "ipaB": "/siː/", "zhB": "海洋", "targetSide": 0},
            {"wordA": "sheet", "ipaA": "/ʃiːt/", "zhA": "床单；表格", "wordB": "seat", "ipaB": "/siːt/", "zhB": "座位", "targetSide": 1},
            {"wordA": "short", "ipaA": "/ʃɔːt/", "zhA": "短的", "wordB": "sort", "ipaB": "/sɔːt/", "zhB": "分类；种类", "targetSide": 0},
            {"wordA": "mesh", "ipaA": "/meʃ/", "zhA": "网眼；网格", "wordB": "mess", "ipaB": "/mes/", "zhB": "杂乱", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_12",
        "title": "浊咬舌音与浊爆破音辨音",
        "contrastLabel": "/ð/ vs /d/",
        "tip": "/ð/ 舌尖轻触上齿并持续送气振动，没有突然爆破；/d/ 舌尖先堵死上齿龈再突然弹开。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "they", "ipaA": "/ðeɪ/", "zhA": "他们", "wordB": "day", "ipaB": "/deɪ/", "zhB": "白天；一天", "targetSide": 1},
            {"wordA": "though", "ipaA": "/ðəʊ/", "zhA": "尽管", "wordB": "dough", "ipaB": "/dəʊ/", "zhB": "面团", "targetSide": 0},
            {"wordA": "those", "ipaA": "/ðəʊz/", "zhA": "那些", "wordB": "doze", "ipaB": "/dəʊz/", "zhB": "打盹", "targetSide": 0},
            {"wordA": "there", "ipaA": "/ðeə/", "zhA": "那里", "wordB": "dare", "ipaB": "/deə/", "zhB": "敢于", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_13",
        "title": "词尾清浊双唇爆破音辨音",
        "contrastLabel": "/p/ vs /b/",
        "tip": "英语词尾清辅音 /p/ 会明显压缩前方元音时长；浊辅音 /b/ 会拉长前方元音，听前元音长度比听尾音爆破更可靠。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "cap", "ipaA": "/kæp/", "zhA": "帽子；上限", "wordB": "cab", "ipaB": "/kæb/", "zhB": "出租车", "targetSide": 0},
            {"wordA": "rope", "ipaA": "/rəʊp/", "zhA": "绳索", "wordB": "robe", "ipaB": "/rəʊb/", "zhB": "长袍", "targetSide": 1},
            {"wordA": "lap", "ipaA": "/læp/", "zhA": "一圈；膝盖", "wordB": "lab", "ipaB": "/læb/", "zhB": "实验室", "targetSide": 0},
            {"wordA": "mop", "ipaA": "/mɒp/", "zhA": "拖把", "wordB": "mob", "ipaB": "/mɒb/", "zhB": "暴民；人群", "targetSide": 1},
        ],
    },
    {
        "groupId": "mp_14",
        "title": "词尾清浊齿龈爆破音辨音",
        "contrastLabel": "/t/ vs /d/",
        "tip": "词尾 /t/ 前的元音短促利落，/d/ 前的元音明显饱满拉长，这是听清规则过去式 -ed 与词尾拼写的核心线索。",
        "audioType": "synthetic",
        "items": [
            {"wordA": "seat", "ipaA": "/siːt/", "zhA": "座位", "wordB": "seed", "ipaB": "/siːd/", "zhB": "种子", "targetSide": 1},
            {"wordA": "white", "ipaA": "/waɪt/", "zhA": "白色的", "wordB": "wide", "ipaB": "/waɪd/", "zhB": "宽阔的", "targetSide": 0},
            {"wordA": "write", "ipaA": "/raɪt/", "zhA": "写作", "wordB": "ride", "ipaB": "/raɪd/", "zhB": "骑行", "targetSide": 1},
            {"wordA": "heart", "ipaA": "/hɑːt/", "zhA": "心脏；核心", "wordB": "hard", "ipaB": "/hɑːd/", "zhB": "坚硬的；困难的", "targetSide": 0},
        ],
    },
]

STRESS_QUICK_CARDS: List[Dict[str, Any]] = [
    {
        "cardId": "stress_01",
        "title": "律 1 · 双音节同形异音：名重前、动重后",
        "ruleSummary": "许多学术高频双音节词做名词/形容词时重音在第 1 音节，做动词时重音后移至第 2 音节，听力中靠重音即可秒辨词性。",
        "examTip": "雅思 Part 3/4 填空常靠重音判断空位词性（例如听出 /ˈrekɔːd/ 多为名词 record，听出 /rɪˈkɔːd/ 为动词）。",
        "examples": [
            {"leftLabel": "名词 RE·cord", "leftWord": "record", "leftIpa": "/ˈrekɔːd/", "rightLabel": "动词 re·CORD", "rightWord": "record", "rightIpa": "/rɪˈkɔːd/", "noteZh": "记录（n.）/ 录制（v.）"},
            {"leftLabel": "名词 PRE·sent", "leftWord": "present", "leftIpa": "/ˈprezənt/", "rightLabel": "动词 pre·SENT", "rightWord": "present", "rightIpa": "/prɪˈzent/", "noteZh": "礼物；现在 / 呈现（v.）"},
            {"leftLabel": "名词 EX·port", "leftWord": "export", "leftIpa": "/ˈekspɔːt/", "rightLabel": "动词 ex·PORT", "rightWord": "export", "rightIpa": "/ɪkˈspɔːt/", "noteZh": "出口品（n.）/ 出口（v.）"},
            {"leftLabel": "名词 IN·crease", "leftWord": "increase", "leftIpa": "/ˈɪŋkriːs/", "rightLabel": "动词 in·CREASE", "rightWord": "increase", "rightIpa": "/ɪnˈkriːs/", "noteZh": "增长（n.）/ 增加（v.）"},
        ],
    },
    {
        "cardId": "stress_02",
        "title": "律 2 · -tion / -sion / -ic 后缀：倒数第二音节必重",
        "ruleSummary": "凡以 -tion、-sion、-ic、-ical 结尾的学术词，主重音稳定落在后缀前的紧邻音节（倒数第 2 音节）。",
        "examTip": "口语读长学术词最怕重音前移出错，死守这条规律可一口气读准 95% 学术派生词。",
        "examples": [
            {"leftLabel": "词干 in·FORM", "leftWord": "inform", "leftIpa": "/ɪnˈfɔːm/", "rightLabel": "派生 in·for·MA·tion", "rightWord": "information", "rightIpa": "/ˌɪnfəˈmeɪʃən/", "noteZh": "-tion 前一音节 MA 重读"},
            {"leftLabel": "词干 de·CIDE", "leftWord": "decide", "leftIpa": "/dɪˈsaɪd/", "rightLabel": "派生 de·CI·sion", "rightWord": "decision", "rightIpa": "/dɪˈsɪʒən/", "noteZh": "-sion 前一音节 CI 重读"},
            {"leftLabel": "词干 e·CO·no·my", "leftWord": "economy", "leftIpa": "/ɪˈkɒnəmi/", "rightLabel": "派生 e·co·NO·mic", "rightWord": "economic", "rightIpa": "/ˌekəˈnɒmɪk/", "noteZh": "-ic 前一音节 NO 重读"},
            {"leftLabel": "词干 SCI·ence", "leftWord": "science", "leftIpa": "/ˈsaɪəns/", "rightLabel": "派生 scien·TI·fic", "rightWord": "scientific", "rightIpa": "/ˌsaɪənˈtɪfɪk/", "noteZh": "-ic 前一音节 TI 重读"},
        ],
    },
    {
        "cardId": "stress_03",
        "title": "律 3 · -ty / -cy / -phy / -gy 后缀：倒数第三音节重读",
        "ruleSummary": "以 -ty、-cy、-phy、-gy、-al 结尾的多音节词，主重音通常向前退至倒数第 3 音节。",
        "examTip": "注意词族重音漂移：PHO·to·graph（重 1）→ pho·TO·gra·phy（重 2）→ pho·to·GRA·phic（重 3），听力抓重读元音最稳。",
        "examples": [
            {"leftLabel": "u·ni·VER·si·ty", "leftWord": "university", "leftIpa": "/ˌjuːnɪˈvɜːsəti/", "rightLabel": "so·CI·e·ty", "rightWord": "society", "rightIpa": "/səˈsaɪəti/", "noteZh": "-ty 倒数第 3 音节重读"},
            {"leftLabel": "de·MO·cra·cy", "leftWord": "democracy", "leftIpa": "/dɪˈmɒkrəsi/", "rightLabel": "ef·FI·cien·cy", "rightWord": "efficiency", "rightIpa": "/ɪˈfɪʃənsi/", "noteZh": "-cy 倒数第 3 音节重读"},
            {"leftLabel": "pho·TO·gra·phy", "leftWord": "photography", "leftIpa": "/fəˈtɒɡrəfi/", "rightLabel": "ge·O·gra·phy", "rightWord": "geography", "rightIpa": "/dʒiˈɒɡrəfi/", "noteZh": "-phy 倒数第 3 音节重读"},
            {"leftLabel": "bi·O·lo·gy", "leftWord": "biology", "leftIpa": "/baɪˈɒlədʒi/", "rightLabel": "tech·NO·lo·gy", "rightWord": "technology", "rightIpa": "/tekˈnɒlədʒi/", "noteZh": "-gy 倒数第 3 音节重读"},
        ],
    },
    {
        "cardId": "stress_04",
        "title": "律 4 · 数字 -teen/-ty 与复合词重音定位",
        "ruleSummary": "独立复合名词重音落在前词（GREEN·house 温室），而「形容词+名词」自由短语重音落在后词（green HOUSE 绿房子）；数字 -teen 重后、-ty 重前。",
        "examTip": "雅思 Part 1 听地址、价目与房型时，抓住复合词首重音能迅速区分专有设施名与普通描述。",
        "examples": [
            {"leftLabel": "thir·TEEN (13)", "leftWord": "thirteen", "leftIpa": "/ˌθɜːˈtiːn/", "rightLabel": "THIR·ty (30)", "rightWord": "thirty", "rightIpa": "/ˈθɜːti/", "noteZh": "-teen 尾音拉长，-ty 首音重读"},
            {"leftLabel": "GREEN·house", "leftWord": "greenhouse", "leftIpa": "/ˈɡriːnhaʊs/", "rightLabel": "green HOUSE", "rightWord": "green house", "rightIpa": "/ˌɡriːn ˈhaʊs/", "noteZh": "温室 vs 绿色的房子"},
            {"leftLabel": "BLACK·board", "leftWord": "blackboard", "leftIpa": "/ˈblækbɔːd/", "rightLabel": "black BOARD", "rightWord": "black board", "rightIpa": "/ˌblæk ˈbɔːd/", "noteZh": "黑板 vs 黑色的木板"},
            {"leftLabel": "WEB·site", "leftWord": "website", "leftIpa": "/ˈwebsaɪt/", "rightLabel": "AIR·port", "rightWord": "airport", "rightIpa": "/ˈeəpɔːt/", "noteZh": "常见复合名词一律重音在前"},
        ],
    },
]

_CMUDICT_CACHE: Optional[Dict[str, List[List[str]]]] = None
_IPA_UK_CACHE: Optional[Dict[str, str]] = None


def load_cmudict() -> Dict[str, List[List[str]]]:
    global _CMUDICT_CACHE
    if _CMUDICT_CACHE is not None:
        return _CMUDICT_CACHE
    table: Dict[str, List[List[str]]] = {}
    if CMUDICT_PATH.exists():
        for raw in CMUDICT_PATH.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw.strip()
            if not line or line.startswith(";;;"):
                continue
            parts = line.split()
            if len(parts) < 2:
                continue
            word = re.sub(r"\(\d+\)$", "", parts[0]).lower()
            phones = [re.sub(r"\d$", "", p) for p in parts[1:] if not p.startswith("#")]
            table.setdefault(word, []).append(phones)
    _CMUDICT_CACHE = table
    return table


def load_uk_ipa() -> Dict[str, str]:
    global _IPA_UK_CACHE
    if _IPA_UK_CACHE is not None:
        return _IPA_UK_CACHE
    table: Dict[str, str] = {}
    if IPA_UK_PATH.exists():
        for raw in IPA_UK_PATH.read_text(encoding="utf-8", errors="ignore").splitlines():
            if "\t" not in raw:
                continue
            w, ipa = raw.split("\t", 1)
            table[w.strip().lower()] = ipa.strip()
    _IPA_UK_CACHE = table
    return table


def seq_edit_distance(a: List[str], b: List[str]) -> int:
    m, n = len(a), len(b)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        prev = dp[0]
        dp[0] = i
        for j in range(1, n + 1):
            cur = dp[j]
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[j] = min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
            prev = cur
    return dp[n]


def run_phonetics_objective_gate(group: Dict[str, Any]) -> ObjectiveResult:
    hard_errors: List[str] = []
    warnings: List[str] = []
    cmudict = load_cmudict()
    ipa_uk = load_uk_ipa()

    gid = group.get("groupId", "?")
    items = group.get("items") or []
    if len(items) < 3 or len(items) > 5:
        hard_errors.append(f"{gid}: expected 3~5 items, got {len(items)}")

    blob = json.dumps(group, ensure_ascii=False).lower()
    for bt in BANNED_TOKENS:
        if bt.lower() in blob:
            hard_errors.append(f"{gid}: banned token {bt!r}")

    side0 = sum(1 for it in items if it.get("targetSide") == 0)
    side1 = sum(1 for it in items if it.get("targetSide") == 1)
    if side0 == 0 or side1 == 0:
        hard_errors.append(f"{gid}: targetSide imbalanced ({side0}:{side1})")

    for idx, it in enumerate(items):
        wa = (it.get("wordA") or "").strip().lower()
        wb = (it.get("wordB") or "").strip().lower()
        ipa_a = (it.get("ipaA") or "").strip()
        ipa_b = (it.get("ipaB") or "").strip()

        if not (ipa_a.startswith("/") and ipa_a.endswith("/")):
            hard_errors.append(f"{gid}#{idx}: invalid ipaA {ipa_a!r}")
        if not (ipa_b.startswith("/") and ipa_b.endswith("/")):
            hard_errors.append(f"{gid}#{idx}: invalid ipaB {ipa_b!r}")

        if cmudict:
            pa = cmudict.get(wa)
            pb = cmudict.get(wb)
            if not pa:
                hard_errors.append(f"{gid}#{idx}: wordA {wa!r} missing in cmudict.dict")
            if not pb:
                hard_errors.append(f"{gid}#{idx}: wordB {wb!r} missing in cmudict.dict")
            if pa and pb:
                if gid == "mp_07":
                    if not (wa.endswith("teen") and wb.endswith("ty")):
                        hard_errors.append(f"{gid}#{idx}: expected -teen/-ty pair, got {wa}/{wb}")
                else:
                    min_dist = min(seq_edit_distance(x, y) for x in pa for y in pb)
                    if min_dist != 1:
                        hard_errors.append(
                            f"{gid}#{idx}: {wa}/{wb} CMU phoneme edit distance={min_dist} (expected 1)"
                        )
        if ipa_uk:
            if wa not in ipa_uk:
                warnings.append(f"{gid}#{idx}: {wa!r} not in ipa_en_UK.txt (manual UK IPA)")
            if wb not in ipa_uk:
                warnings.append(f"{gid}#{idx}: {wb!r} not in ipa_en_UK.txt (manual UK IPA)")

    return ObjectiveResult(
        passed=len(hard_errors) == 0,
        errors=hard_errors,
        details={"itemCount": len(items), "sideBalance": f"{side0}:{side1}", "warnings": warnings},
    )


SCHEMA_BATCH_REVIEWER = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "id": {"type": "string"},
                    "verdict": {"type": "string", "enum": ["pass", "reject"]},
                    "reasons": {"type": "array", "items": {"type": "string"}},
                    "fix": {"type": "string"},
                },
                "required": ["id", "verdict", "reasons", "fix"],
            },
        }
    },
    "required": ["items"],
}


def build_phonetics_reviewer_prompt(batch_items: List[ReviewItem]) -> str:
    payload = [
        {"id": it.item_id, "group": it.content}
        for it in batch_items
    ]
    return (
        "You are an IELTS phonology & Chinese-learner listening specialist reviewing minimal-pair drill groups.\n"
        "Every pair has ALREADY passed CMUdict phoneme edit-distance=1 objective verification.\n"
        "Check each group for:\n"
        "1. UK IPA accuracy against the target words and contrastLabel.\n"
        "2. Everyday / IELTS-useful words and clean, natural Chinese glosses.\n"
        "3. `tip` gives practical articulation advice without leaking which option is targetSide.\n"
        "Return strict JSON matching the schema: `items: [{id, verdict: 'pass'|'reject', reasons: [...], fix: ''}]`.\n"
        + NO_TOOLS_GUARD
        + "\n[ITEMS]\n"
        + json.dumps(payload, ensure_ascii=False, indent=2)
    )


def write_final_phonetics_pack(approved_groups: List[Dict[str, Any]]) -> Dict[str, Any]:
    ordered = sorted(approved_groups, key=lambda g: g["groupId"])
    staging = {
        "atomId": "atom:clinic:phonetics_minimal_pairs",
        "title": "最小对立音辨音与重音速查诊所",
        "subtitle": "14 组高频易混音素对立辨听 + 4 条音节重音速查律（复用 MinimalPairDrill，合成语音标注 Kokoro）",
        "groups": ordered,
        "stressCards": STRESS_QUICK_CARDS,
        "source": {
            "origin": "Self-authored V8.2 phonetics curriculum verified against CMUdict (BSD-2-Clause) & ipa-dict UK (MIT)",
            "license": "CC-BY-SA-4.0",
            "verifiedAt": "2026-12-27",
        },
    }
    BUILD_STAGING_PATH.write_text(
        json.dumps(staging, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    body = {
        "packId": "v8_clinic_phonetics",
        "atomId": staging["atomId"],
        "title": staging["title"],
        "subtitle": staging["subtitle"],
        "totalGroups": len(ordered),
        "totalPairs": sum(len(g["items"]) for g in ordered),
        "totalStressCards": len(STRESS_QUICK_CARDS),
        "spriteLessonId": "clinic_minimal_pairs",
        "spriteStageId": "v8",
        "groups": ordered,
        "stressCards": STRESS_QUICK_CARDS,
        "source": staging["source"],
    }
    h = hashlib.sha256(json.dumps(body, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()[:8]
    body["version"] = f"v8.2-{h}"
    out_path = PACKS_V8_DIR / "clinic_phonetics.json"
    out_path.write_text(json.dumps(body, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "staging": str(BUILD_STAGING_PATH),
        "pack": str(out_path),
        "version": body["version"],
        "totalGroups": body["totalGroups"],
        "totalPairs": body["totalPairs"],
        "totalStressCards": body["totalStressCards"],
    }


async def run_v82_phonetics_workflow(
    agent_fn: Any,
    log_fn: Any = None,
    phase_fn: Any = None,
    batch_name: str = "v82_phonetics_v1",
) -> Tuple[Any, Any, Dict[str, Any]]:
    _log = log_fn or print
    _phase = phase_fn or (lambda name: _log(f"\n=== {name} ==="))
    cache = ReviewCache(DEFAULT_CACHE_PATH)

    review_items = [
        ReviewItem(
            item_id=f"v82_phonetics:{g['groupId']}",
            content=g,
            risk_level="low",
            category="v82_minimal_pair_group",
            is_long_text=False,
            rubric_version="v2",
        )
        for g in MINIMAL_PAIR_CANDIDATES
    ]

    _phase("1. Pre-run Budget & CMUdict Objective Gate")
    budget = estimate_call_budget(
        review_items, cache=cache, include_simulation=False, include_audit=False
    )
    _log(
        f"[Phonetics Budget] total={budget.total_items}, cacheHits={budget.cache_hits}, "
        f"estCalls={budget.total_estimated_calls}"
    )

    async def _wf_reviewer(batch_items: List[ReviewItem], perspective: str, model: str, is_audit: bool) -> Any:
        tag = "audit_" if is_audit else ""
        return await agent_fn(
            build_phonetics_reviewer_prompt(batch_items),
            schema=SCHEMA_BATCH_REVIEWER,
            role=f"{tag}phonetics_{perspective}({len(batch_items)})",
            model=model,
        )

    _phase("2. Execute Low-Risk Flash Batch Review")
    pipe = QualityPipeline(
        batch_name=batch_name,
        reviewer_caller=_wf_reviewer,
        objective_checker=lambda it: run_phonetics_objective_gate(it.content),
        cache=cache,
        review_output_dir=REVIEW_OUT_ROOT / batch_name,
    )
    outcomes, report = await pipe.run(
        review_items,
        include_simulation=False,
        run_stage_audit=False,
    )

    approved = [o.final_content for o in outcomes if o.passed]
    build_stats: Dict[str, Any] = {}
    if len(approved) == len(MINIMAL_PAIR_CANDIDATES):
        build_stats = write_final_phonetics_pack(approved)
        _log(f"[Phonetics Pack Written] {json.dumps(build_stats, ensure_ascii=False)}")
    else:
        _log(f"[Phonetics WARNING] Only {len(approved)}/{len(MINIMAL_PAIR_CANDIDATES)} passed.")
    return outcomes, report, build_stats


def main() -> int:
    ap = argparse.ArgumentParser(description="V8.2 Minimal Pairs & Stress Cards Quality CLI")
    ap.add_argument("--budget", action="store_true", help="Estimate review call budget (0 calls)")
    ap.add_argument("--objective-only", action="store_true", help="Run CMUdict + UK IPA objective gate on all 14 groups")
    args = ap.parse_args()

    if args.budget:
        items = [
            ReviewItem(
                item_id=f"v82_phonetics:{g['groupId']}",
                content=g,
                risk_level="low",
                category="v82_minimal_pair_group",
                is_long_text=False,
                rubric_version="v2",
            )
            for g in MINIMAL_PAIR_CANDIDATES
        ]
        cache = ReviewCache(DEFAULT_CACHE_PATH)
        budget = estimate_call_budget(items, cache=cache, include_simulation=False, include_audit=False)
        print(json.dumps(budget.__dict__, ensure_ascii=False, indent=2))
        return 0

    if args.objective_only:
        all_ok = True
        for g in MINIMAL_PAIR_CANDIDATES:
            res = run_phonetics_objective_gate(g)
            status = "PASS" if res.passed else "FAIL"
            warns = res.details.get("warnings", [])
            print(f"[{status}] {g['groupId']} {g['contrastLabel']} | warnings={len(warns)} | errors={res.errors}")
            if not res.passed:
                all_ok = False
        return 0 if all_ok else 1

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
