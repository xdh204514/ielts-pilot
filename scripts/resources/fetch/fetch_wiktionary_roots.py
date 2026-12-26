#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fetch & cache English Wiktionary (CC BY-SA 4.0) etymology evidence for V8.0's
45 transparent high-frequency Latin/Greek root families (ADR-06).

Compliance:
- Upstream source: English Wiktionary (`https://en.wiktionary.org/w/api.php`), CC BY-SA 4.0.
- STRICTLY NO Etymonline.
- Deterministic 0-Token verification: every candidate member word MUST match the
  root family's verified Latin/Greek etymon stem inside Wiktionary's real
  `===Etymology===` section AND pass `affix_whitelist.json`.
- Cached locally at `scripts/resources/fetch/cache/wiktionary_etymologies_v8.json`
  so all downstream builds, objective gates, and linters run 100% offline.
"""

from __future__ import annotations

import json
import re
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Tuple

ROOT = Path(__file__).resolve().parents[3]
CACHE_DIR = ROOT / "scripts" / "resources" / "fetch" / "cache"
CACHE_OUT = CACHE_DIR / "wiktionary_etymologies_v8.json"
LOOKUP_DICT_PATH = ROOT / "web" / "public" / "packs" / "lookup_dict.json"
READING_VOCAB_PATH = ROOT / "web" / "public" / "packs" / "reading_vocab_core.json"
WHITELIST_PATH = ROOT / "scripts" / "resources" / "quality" / "affix_whitelist.json"

USER_AGENT = "IELTSPilotV8Bot/8.0 (https://ielts.204514.xyz; educational CC-BY-SA-4.0 etymology builder)"

# 45 curated transparent high-frequency Latin/Greek root families (all in affix_whitelist.json)
# Each member tuple: (word, formula)
ROOT_FAMILIES_SPEC: List[Dict[str, Any]] = [
    {
        "rootId": "spect",
        "root": "spect",
        "originLang": "Latin",
        "etymonLabel": "Latin specere / spectāre (to look, watch)",
        "etymonPatterns": [r"speci[oō]", r"specere", r"spect[aā]", r"spicere", r"\bspec", r"retrospect", r"perspect", r"respect", r"inspect", r"suspect", r"expect", r"prospect"],
        "coreMeaningZh": "看、观察",
        "overviewZh": "来自拉丁语 specere（看）。配合不同方向前缀，可透明推导出 inspect（向里看=检查）、retrospect（向后看=回顾）、perspective（穿透看=视角）等高频学术词。",
        "candidates": [
            ("inspect", "in- + spect"),
            ("inspection", "in- + spect + -ion"),
            ("respect", "re- + spect"),
            ("respective", "re- + spect + -ive"),
            ("perspective", "per- + spect + -ive"),
            ("prospect", "pro- + spect"),
            ("prospective", "pro- + spect + -ive"),
            ("aspect", "a- + spect"),
            ("suspect", "sub- + spect"),
            ("expect", "ex- + spect"),
            ("spectacle", "spect + -al"),
            ("spectator", "spect + -or"),
            ("retrospect", "retro- + spect"),
            ("retrospective", "retro- + spect + -ive"),
            ("introspect", "intro- + spect"),
        ],
    },
    {
        "rootId": "duct",
        "root": "duct/duc",
        "originLang": "Latin",
        "etymonLabel": "Latin dūcere / ductus (to lead, draw)",
        "etymonPatterns": [r"d[uū]c", r"duct", r"conduct", r"produc", r"reduc", r"introduc", r"educat", r"deduc", r"induc"],
        "coreMeaningZh": "引导、带领",
        "overviewZh": "来自拉丁语 dūcere（引导）。常见于 conduct（共同引导=执行/指挥）、produce（向前引出=生产）、reduce（往回引=减少）、deduct（往下引=扣除）等雅思核心动词。",
        "candidates": [
            ("conduct", "con- + duct"),
            ("conductor", "con- + duct + -or"),
            ("produce", "pro- + duc"),
            ("product", "pro- + duct"),
            ("production", "pro- + duct + -ion"),
            ("productive", "pro- + duct + -ive"),
            ("reduce", "re- + duc"),
            ("reduction", "re- + duct + -ion"),
            ("introduce", "intro- + duc"),
            ("introduction", "intro- + duct + -ion"),
            ("deduct", "de- + duct"),
            ("deduction", "de- + duct + -ion"),
            ("induce", "in- + duc"),
            ("educate", "e- + duc + -ate"),
            ("education", "e- + duc + -ation"),
        ],
    },
    {
        "rootId": "port",
        "root": "port",
        "originLang": "Latin",
        "etymonLabel": "Latin portāre (to carry)",
        "etymonPatterns": [r"port[aā]r", r"port[aā]t", r"port[oō]", r"transport", r"import", r"export", r"support", r"report", r"deport", r"portabl"],
        "coreMeaningZh": "搬运、携带",
        "overviewZh": "来自拉丁语 portāre（携带/搬运）。搭配 trans-（跨越）、im-（向内）、ex-（向外）、sub-（在下方托举），轻松串起 transport、import、export、support、portable 等核心词。",
        "candidates": [
            ("transport", "trans- + port"),
            ("transportation", "trans- + port + -ation"),
            ("import", "im- + port"),
            ("export", "ex- + port"),
            ("portable", "port + -able"),
            ("support", "sub- + port"),
            ("supportive", "sub- + port + -ive"),
            ("report", "re- + port"),
            ("reporter", "re- + port + -er"),
            ("deport", "de- + port"),
            ("portfolio", "port + folio"),
        ],
    },
    {
        "rootId": "struct",
        "root": "struct",
        "originLang": "Latin",
        "etymonLabel": "Latin struere / structus (to build, arrange)",
        "etymonPatterns": [r"stru", r"struct", r"construct", r"destruct", r"instruct", r"obstruct"],
        "coreMeaningZh": "建造、搭建",
        "overviewZh": "来自拉丁语 struere（建造/堆叠）。理解 struct 的“搭建”意象，就能直接拆出 construct（共建）、infrastructure（底层设施）、obstruct（迎面堵住=阻碍）、destruct（拆毁）。",
        "candidates": [
            ("structure", "struct + -ure"),
            ("structural", "struct + -al"),
            ("construct", "con- + struct"),
            ("construction", "con- + struct + -ion"),
            ("constructive", "con- + struct + -ive"),
            ("reconstruct", "re- + con- + struct"),
            ("destruct", "de- + struct"),
            ("destruction", "de- + struct + -ion"),
            ("destructive", "de- + struct + -ive"),
            ("instruct", "in- + struct"),
            ("instruction", "in- + struct + -ion"),
            ("instructor", "in- + struct + -or"),
            ("infrastructure", "infra- + struct + -ure"),
            ("obstruct", "ob- + struct"),
            ("obstruction", "ob- + struct + -ion"),
        ],
    },
    {
        "rootId": "tract",
        "root": "tract",
        "originLang": "Latin",
        "etymonLabel": "Latin trahere / tractus (to pull, draw)",
        "etymonPatterns": [r"trah", r"tract", r"attract", r"contract", r"extract", r"distract", r"abstract", r"subtract", r"retract"],
        "coreMeaningZh": "拉、拖、吸引",
        "overviewZh": "来自拉丁语 trahere（拉/拽）。往前拉过来是 attract（吸引），往外拔出来是 extract（提取），往别处拉走注意力是 distract（分心），拉到一起签字是 contract（合同/收缩）。",
        "candidates": [
            ("attract", "ad- + tract"),
            ("attraction", "ad- + tract + -ion"),
            ("attractive", "ad- + tract + -ive"),
            ("contract", "con- + tract"),
            ("contraction", "con- + tract + -ion"),
            ("extract", "ex- + tract"),
            ("extraction", "ex- + tract + -ion"),
            ("distract", "dis- + tract"),
            ("distraction", "dis- + tract + -ion"),
            ("abstract", "ab- + tract"),
            ("subtract", "sub- + tract"),
            ("retract", "re- + tract"),
            ("tractor", "tract + -or"),
            ("traction", "tract + -ion"),
        ],
    },
    {
        "rootId": "rupt",
        "root": "rupt",
        "originLang": "Latin",
        "etymonLabel": "Latin rumpere / ruptus (to break, burst)",
        "etymonPatterns": [r"rump", r"rupt", r"interrupt", r"disrupt", r"corrupt", r"erupt", r"abrupt", r"bankrupt"],
        "coreMeaningZh": "打破、破裂",
        "overviewZh": "来自拉丁语 rumpere（冲破/打断）。中间打断是 interrupt，四分五裂地扰乱是 disrupt，向外喷发是 erupt，突然断裂是 abrupt，彻底败坏是 corrupt。",
        "candidates": [
            ("interrupt", "inter- + rupt"),
            ("interruption", "inter- + rupt + -ion"),
            ("disrupt", "dis- + rupt"),
            ("disruption", "dis- + rupt + -ion"),
            ("disruptive", "dis- + rupt + -ive"),
            ("corrupt", "cor- + rupt"),
            ("corruption", "cor- + rupt + -ion"),
            ("erupt", "e- + rupt"),
            ("eruption", "e- + rupt + -ion"),
            ("abrupt", "ab- + rupt"),
            ("bankrupt", "bank + rupt"),
            ("rupture", "rupt + -ure"),
        ],
    },
    {
        "rootId": "ject",
        "root": "ject",
        "originLang": "Latin",
        "etymonLabel": "Latin iacere / iactus (to throw, cast)",
        "etymonPatterns": [r"iac", r"jac", r"ject", r"iect", r"ici[oō]", r"reject", r"project", r"inject", r"object", r"subject", r"eject", r"traject"],
        "coreMeaningZh": "投掷、抛出",
        "overviewZh": "来自拉丁语 iacere（投掷）。扔回去是 reject（拒绝），向前投射是 project（投射/项目），往里打入是 inject（注射/注入），扔在下面受控的是 subject（主题/受制于）。",
        "candidates": [
            ("reject", "re- + ject"),
            ("rejection", "re- + ject + -ion"),
            ("project", "pro- + ject"),
            ("projection", "pro- + ject + -ion"),
            ("inject", "in- + ject"),
            ("injection", "in- + ject + -ion"),
            ("object", "ob- + ject"),
            ("objection", "ob- + ject + -ion"),
            ("objective", "ob- + ject + -ive"),
            ("subject", "sub- + ject"),
            ("subjective", "sub- + ject + -ive"),
            ("eject", "e- + ject"),
            ("trajectory", "trans- + ject + -ory"),
        ],
    },
    {
        "rootId": "vers",
        "root": "vers/vert",
        "originLang": "Latin",
        "etymonLabel": "Latin vertere / versus (to turn)",
        "etymonPatterns": [r"vert", r"vers", r"convert", r"revers", r"divers", r"divert", r"invert", r"controvers"],
        "coreMeaningZh": "转向、改变",
        "overviewZh": "来自拉丁语 vertere（旋转/转向）。转向另一种形态是 convert（转换），倒转回去是 reverse（逆转），朝不同方向转开是 diverse（多样的），针锋相对转向是 controversy（争议）。",
        "candidates": [
            ("convert", "con- + vert"),
            ("conversion", "con- + vers + -ion"),
            ("reverse", "re- + vers"),
            ("diverse", "di- + vers"),
            ("diversity", "di- + vers + -ity"),
            ("divert", "di- + vert"),
            ("invert", "in- + vert"),
            ("version", "vers + -ion"),
            ("vertical", "vert + -ical"),
            ("versatile", "vers + -ile"),
            ("controversy", "contra- + vers + -y"),
            ("controversial", "contra- + vers + -ial"),
            ("adverse", "ad- + vers"),
            ("universal", "uni- + vers + -al"),
        ],
    },
    {
        "rootId": "scrib",
        "root": "scrib/script",
        "originLang": "Latin",
        "etymonLabel": "Latin scrībere / scrīptus (to write)",
        "etymonPatterns": [r"scr[iī]b", r"scr[iī]pt", r"describ", r"prescrib", r"subscrib", r"transcrib", r"manuscript"],
        "coreMeaningZh": "书写、记录",
        "overviewZh": "来自拉丁语 scrībere（写）。动词常作 scrib，名词/形容词常作 script：describe（描绘）、prescribe（提前开处方/规定）、subscribe（在下方签名=订阅）、manuscript（手稿）。",
        "candidates": [
            ("describe", "de- + scrib"),
            ("description", "de- + script + -ion"),
            ("descriptive", "de- + script + -ive"),
            ("prescribe", "pre- + scrib"),
            ("prescription", "pre- + script + -ion"),
            ("subscribe", "sub- + scrib"),
            ("subscription", "sub- + script + -ion"),
            ("transcribe", "trans- + scrib"),
            ("transcript", "trans- + script"),
            ("manuscript", "man + script"),
            ("script", "script + -s"),
            ("inscribe", "in- + scrib"),
            ("inscription", "in- + script + -ion"),
        ],
    },
    {
        "rootId": "vis",
        "root": "vis/vid",
        "originLang": "Latin",
        "etymonLabel": "Latin vidēre / vīsus (to see)",
        "etymonPatterns": [r"vid[eē]", r"v[iī]s", r"visib", r"vision", r"revis", r"supervis", r"eviden", r"provid"],
        "coreMeaningZh": "看见、视觉",
        "overviewZh": "来自拉丁语 vidēre（看见）。vis 和 vid 是同源变体：visible（看得见的）、revise（再看一遍=修订）、supervise（从上方俯视=监督）、provide（提前看到需求=提供）、evident（明显可见的）。",
        "candidates": [
            ("visible", "vis + -ible"),
            ("invisible", "in- + vis + -ible"),
            ("vision", "vis + -ion"),
            ("visual", "vis + -ual"),
            ("revise", "re- + vis"),
            ("revision", "re- + vis + -ion"),
            ("supervise", "super- + vis"),
            ("supervisor", "super- + vis + -or"),
            ("evident", "e- + vid + -ent"),
            ("evidence", "e- + vid + -ence"),
            ("provide", "pro- + vid"),
            ("provision", "pro- + vis + -ion"),
            ("television", "tele- + vis + -ion"),
            ("visit", "vis + -ite"),
        ],
    },
    {
        "rootId": "fer",
        "root": "fer",
        "originLang": "Latin",
        "etymonLabel": "Latin ferre (to bear, carry, bring)",
        "etymonPatterns": [r"ferre", r"fer[oō]", r"transfer", r"refer", r"prefer", r"differ", r"infer", r"confer", r"suffer", r"offer", r"fertil"],
        "coreMeaningZh": "带来、携带、承载",
        "overviewZh": "来自拉丁语 ferre（携带/带来）。跨过去带是 transfer（转移），带回查证是 refer（参考），优先挑出来是 prefer（偏爱），往里推导出结论是 infer（推断），带来共同讨论是 confer（商议/授予）。",
        "candidates": [
            ("transfer", "trans- + fer"),
            ("refer", "re- + fer"),
            ("reference", "re- + fer + -ence"),
            ("prefer", "pre- + fer"),
            ("preference", "pre- + fer + -ence"),
            ("differ", "dis- + fer"),
            ("different", "dis- + fer + -ent"),
            ("difference", "dis- + fer + -ence"),
            ("infer", "in- + fer"),
            ("inference", "in- + fer + -ence"),
            ("confer", "con- + fer"),
            ("conference", "con- + fer + -ence"),
            ("suffer", "sub- + fer"),
            ("offer", "ob- + fer"),
            ("fertile", "fer + -ile"),
        ],
    },
    {
        "rootId": "mit",
        "root": "mit/miss",
        "originLang": "Latin",
        "etymonLabel": "Latin mittere / missus (to send, let go)",
        "etymonPatterns": [r"mitt", r"miss", r"submit", r"transmit", r"permit", r"admit", r"emit", r"omit", r"commit", r"dismiss"],
        "coreMeaningZh": "送出、派遣、放行",
        "overviewZh": "来自拉丁语 mittere（送/发）。动词多为 mit，名词多为 miss：transmit（跨距传送=传输）、emit（向外放出=排放，雅思环保超高频）、submit（往下递交=提交）、permit（全程放行=允许）。",
        "candidates": [
            ("submit", "sub- + mit"),
            ("submission", "sub- + miss + -ion"),
            ("transmit", "trans- + mit"),
            ("transmission", "trans- + miss + -ion"),
            ("permit", "per- + mit"),
            ("permission", "per- + miss + -ion"),
            ("admit", "ad- + mit"),
            ("admission", "ad- + miss + -ion"),
            ("emit", "e- + mit"),
            ("emission", "e- + miss + -ion"),
            ("omit", "ob- + mit"),
            ("commit", "com- + mit"),
            ("commitment", "com- + mit + -ment"),
            ("dismiss", "dis- + miss"),
            ("mission", "miss + -ion"),
            ("commission", "com- + miss + -ion"),
        ],
    },
    {
        "rootId": "ven",
        "root": "ven/vent",
        "originLang": "Latin",
        "etymonLabel": "Latin venīre / ventus (to come)",
        "etymonPatterns": [r"ven[iī]r", r"vent", r"prevent", r"invent", r"event", r"convene", r"conven", r"interven", r"revenu", r"avenu"],
        "coreMeaningZh": "来到、到来",
        "overviewZh": "来自拉丁语 venīre（来）。抢先来到面前挡住是 prevent（预防/阻止），走到里面发现新物是 invent（发明），走到中间介入是 intervene（干预），走在一起开会是 convention（大会/惯例）。",
        "candidates": [
            ("prevent", "pre- + vent"),
            ("prevention", "pre- + vent + -ion"),
            ("invent", "in- + vent"),
            ("invention", "in- + vent + -ion"),
            ("event", "e- + vent"),
            ("eventually", "e- + vent + -ual + -ly"),
            ("intervene", "inter- + ven"),
            ("intervention", "inter- + vent + -ion"),
            ("convene", "con- + ven"),
            ("convention", "con- + vent + -ion"),
            ("conventional", "con- + vent + -ion + -al"),
            ("convenient", "con- + ven + -ent"),
            ("revenue", "re- + ven + -ure"),
            ("avenue", "ad- + ven"),
            ("adventure", "ad- + vent + -ure"),
        ],
    },
    {
        "rootId": "press",
        "root": "press",
        "originLang": "Latin",
        "etymonLabel": "Latin premere / pressus (to press)",
        "etymonPatterns": [r"prem", r"press", r"express", r"impress", r"depress", r"compress", r"suppress", r"oppress"],
        "coreMeaningZh": "压、按、挤",
        "overviewZh": "来自拉丁语 premere（压）。把内心想法挤出来是 express（表达），印压在脑海里是 impress（留下印象），情绪往下压是 depress（使沮丧/萧条），一起压紧是 compress（压缩），往下强压是 suppress（压制）。",
        "candidates": [
            ("pressure", "press + -ure"),
            ("express", "ex- + press"),
            ("expression", "ex- + press + -ion"),
            ("impress", "im- + press"),
            ("impression", "im- + press + -ion"),
            ("impressive", "im- + press + -ive"),
            ("depress", "de- + press"),
            ("depression", "de- + press + -ion"),
            ("compress", "com- + press"),
            ("suppress", "sub- + press"),
            ("oppress", "ob- + press"),
        ],
    },
    {
        "rootId": "form",
        "root": "form",
        "originLang": "Latin",
        "etymonLabel": "Latin fōrma / fōrmāre (shape, form)",
        "etymonPatterns": [r"f[oō]rm", r"transform", r"inform", r"reform", r"uniform", r"conform", r"perform", r"formul"],
        "coreMeaningZh": "形状、构成",
        "overviewZh": "来自拉丁语 fōrma（形状）。跨形态改变是 transform（彻底转变），重新塑形是 reform（改革），把形状传进大脑是 inform（通知/告知），单一统一形态是 uniform（制服/一致的）。",
        "candidates": [
            ("transform", "trans- + form"),
            ("transformation", "trans- + form + -ation"),
            ("inform", "in- + form"),
            ("information", "in- + form + -ation"),
            ("reform", "re- + form"),
            ("uniform", "uni- + form"),
            ("conform", "con- + form"),
            ("perform", "per- + form"),
            ("performance", "per- + form + -ance"),
            ("formal", "form + -al"),
            ("informal", "in- + form + -al"),
            ("format", "form + -ate"),
            ("formula", "form + -al"),
            ("formation", "form + -ation"),
        ],
    },
    {
        "rootId": "dict",
        "root": "dict",
        "originLang": "Latin",
        "etymonLabel": "Latin dīcere / dictus (to say, speak)",
        "etymonPatterns": [r"d[iī]c", r"dict", r"predict", r"contradict", r"verdict", r"diction", r"addict", r"indicat", r"dedicat"],
        "coreMeaningZh": "说、宣称、指明",
        "overviewZh": "来自拉丁语 dīcere（说）。提前说出来是 predict（预测），反着说是 contradict（反驳/矛盾），说出真相是 verdict（裁决），向内指明是 indicate（表明）。",
        "candidates": [
            ("predict", "pre- + dict"),
            ("prediction", "pre- + dict + -ion"),
            ("predictable", "pre- + dict + -able"),
            ("contradict", "contra- + dict"),
            ("contradiction", "contra- + dict + -ion"),
            ("dictate", "dict + -ate"),
            ("dictator", "dict + -or"),
            ("dictionary", "dict + -ary"),
            ("verdict", "ver + dict"),
            ("addict", "ad- + dict"),
            ("addiction", "ad- + dict + -ion"),
            ("indicate", "in- + dict + -ate"),
            ("indication", "in- + dict + -ation"),
            ("dedicate", "de- + dict + -ate"),
        ],
    },
    {
        "rootId": "aud",
        "root": "aud",
        "originLang": "Latin",
        "etymonLabel": "Latin audīre (to hear)",
        "etymonPatterns": [r"aud[iī]", r"audio", r"audien", r"audib", r"audit"],
        "coreMeaningZh": "听、声音",
        "overviewZh": "来自拉丁语 audīre（听）。串起 audio（音频）、audience（听众/观众）、audible（听得见的）、inaudible（听不见的）、audit（最初指口头听账→审计）、auditorium（礼堂）。",
        "candidates": [
            ("audio", "aud + -io"),
            ("audience", "aud + -ence"),
            ("audible", "aud + -ible"),
            ("inaudible", "in- + aud + -ible"),
            ("audit", "aud + -ite"),
            ("auditor", "aud + -or"),
            ("audition", "aud + -ition"),
            ("auditorium", "aud + -ory"),
        ],
    },
    {
        "rootId": "bio",
        "root": "bio",
        "originLang": "Greek",
        "etymonLabel": "Greek bíos (life)",
        "etymonPatterns": [r"b[ií]o", r"βίος", r"bio-", r"biolog", r"biograph", r"antibiot"],
        "coreMeaningZh": "生命、生物",
        "overviewZh": "来自希腊语 bíos（生命）。雅思阅读环保与医学类高频词根：biology（生物学）、biodiversity（生物多样性）、biodegradable（可生物降解的）、antibiotic（抗生素）、biography（传记）。",
        "candidates": [
            ("biology", "bio- + -logy"),
            ("biological", "bio- + -logy + -ical"),
            ("biologist", "bio- + -logy + -ist"),
            ("biography", "bio- + -graphy"),
            ("autobiography", "auto- + bio- + -graphy"),
            ("antibiotic", "anti- + bio + -ic"),
            ("biodiversity", "bio- + di- + vers + -ity"),
            ("biodegradable", "bio- + de- + grad + -able"),
            ("biosphere", "bio- + sphere"),
            ("biochemistry", "bio- + chemistry"),
        ],
    },
    {
        "rootId": "geo",
        "root": "geo",
        "originLang": "Greek",
        "etymonLabel": "Greek gê / gaîa (earth, land)",
        "etymonPatterns": [r"γῆ", r"γεω", r"geo-", r"geograph", r"geolog", r"geometr"],
        "coreMeaningZh": "地球、土地",
        "overviewZh": "来自希腊语 gê（大地/地球）。与 -graphy（画/写）、-logy（学科）、-metry（测量）、therm（热）组合，直接透明构成 geography、geology、geometry、geothermal。",
        "candidates": [
            ("geography", "geo- + -graphy"),
            ("geographic", "geo- + -graph + -ic"),
            ("geographical", "geo- + -graph + -ical"),
            ("geology", "geo- + -logy"),
            ("geological", "geo- + -logy + -ical"),
            ("geologist", "geo- + -logy + -ist"),
            ("geometry", "geo- + -metry"),
            ("geothermal", "geo- + therm + -al"),
            ("geopolitical", "geo- + polit + -ical"),
        ],
    },
    {
        "rootId": "chron",
        "root": "chron",
        "originLang": "Greek",
        "etymonLabel": "Greek khrónos (time)",
        "etymonPatterns": [r"χρόνος", r"chron", r"synchr"],
        "coreMeaningZh": "时间、长期",
        "overviewZh": "来自希腊语 khrónos（时间）。医学与历史阅读高频词根：chronic（长期慢性的）、chronological（按时间顺序的）、synchronize（同步）、chronicle（编年史）。",
        "candidates": [
            ("chronic", "chron + -ic"),
            ("chronicle", "chron + -al"),
            ("chronology", "chron + -logy"),
            ("chronological", "chron + -logy + -ical"),
            ("synchronize", "syn- + chron + -ize"),
            ("synchronise", "syn- + chron + -ise"),
            ("synchronous", "syn- + chron + -ous"),
            ("anachronism", "an- + chron + -ism"),
        ],
    },
    {
        "rootId": "log",
        "root": "log",
        "originLang": "Greek",
        "etymonLabel": "Greek lógos (word, reason, study)",
        "etymonPatterns": [r"λόγος", r"log", r"-logy", r"dialog", r"catalog", r"apolog", r"analog", r"ecolog", r"psycholog", r"technolog"],
        "coreMeaningZh": "言辞、逻辑、学科",
        "overviewZh": "来自希腊语 lógos（言语/理性/学说）。作词根构成 logic（逻辑）、dialogue（对话）、analogy（类比）；作后缀 -logy 则构成 ecology、psychology、technology 等整套学科词。",
        "candidates": [
            ("logic", "log + -ic"),
            ("logical", "log + -ical"),
            ("dialogue", "dia- + log"),
            ("monologue", "mono- + log"),
            ("catalogue", "cata + log"),
            ("apology", "apo + log + -y"),
            ("analogy", "ana + log + -y"),
            ("ecology", "eco- + log + -y"),
            ("ecological", "eco- + log + -ical"),
            ("psychology", "psych + log + -y"),
            ("sociology", "soci + log + -y"),
            ("technology", "techn + log + -y"),
            ("methodology", "method + log + -y"),
        ],
    },
    {
        "rootId": "graph",
        "root": "graph/gram",
        "originLang": "Greek",
        "etymonLabel": "Greek gráphein / grámma (to write, draw)",
        "etymonPatterns": [r"γράφ", r"γράμμα", r"graph", r"gram", r"paragraph", r"photograph", r"diagram", r"program"],
        "coreMeaningZh": "写、画、图表",
        "overviewZh": "来自希腊语 gráphein（写/画）。photo（光）+ graph = photograph（照片），para（旁）+ graph = paragraph（段落），dia（穿透）+ gram = diagram（图解），demo（人口）+ graph = demographic（人口统计的）。",
        "candidates": [
            ("graphic", "graph + -ic"),
            ("paragraph", "para- + graph"),
            ("photograph", "photo + graph"),
            ("photography", "photo + -graphy"),
            ("diagram", "dia- + gram"),
            ("programme", "pro- + gram"),
            ("program", "pro- + gram"),
            ("grammar", "gram + -ar"),
            ("demographic", "dem + graph + -ic"),
            ("telegraph", "tele- + graph"),
            ("monograph", "mono- + graph"),
        ],
    },
    {
        "rootId": "gen",
        "root": "gen",
        "originLang": "Latin",
        "etymonLabel": "Latin genus / generāre & Greek génos (birth, kind, produce)",
        "etymonPatterns": [r"genus", r"gener", r"γένος", r"gen", r"indigen", r"oxygen", r"hydrogen"],
        "coreMeaningZh": "产生、出生、族类",
        "overviewZh": "来自拉丁语 genus 与希腊语 génos（出生/产生/类别）。generate（产生/发电）、generation（一代人）、genetic（基因的）、indigenous（本土生出的=原住民的）、regenerate（再生）。",
        "candidates": [
            ("generate", "gen + -ate"),
            ("generation", "gen + -ation"),
            ("generator", "gen + -or"),
            ("regenerate", "re- + gen + -ate"),
            ("gene", "gen + -e"),
            ("genetic", "gen + -ic"),
            ("general", "gen + -al"),
            ("generous", "gen + -ous"),
            ("genuine", "gen + -ine"),
            ("gender", "gen + -er"),
            ("indigenous", "in- + gen + -ous"),
            ("oxygen", "oxy + gen"),
            ("hydrogen", "hydro- + gen"),
        ],
    },
    {
        "rootId": "grad",
        "root": "grad/gress",
        "originLang": "Latin",
        "etymonLabel": "Latin gradī / gressus / gradus (to step, walk, degree)",
        "etymonPatterns": [r"grad", r"gred", r"gress", r"progress", r"aggress", r"congress", r"regress", r"degrad", r"upgrad"],
        "coreMeaningZh": "迈步、走向、等级",
        "overviewZh": "来自拉丁语 gradus（台阶/步）。向前迈步是 progress（进步），降级退化是 degrade（退化/降解），升级是 upgrade，一步步来是 gradual（逐渐的），走完学业台阶是 graduate（毕业）。",
        "candidates": [
            ("grade", "grad + -e"),
            ("gradual", "grad + -ual"),
            ("graduate", "grad + -ate"),
            ("degrade", "de- + grad"),
            ("degradation", "de- + grad + -ation"),
            ("upgrade", "up + grad"),
            ("progress", "pro- + gress"),
            ("progressive", "pro- + gress + -ive"),
            ("aggressive", "ad- + gress + -ive"),
            ("aggression", "ad- + gress + -ion"),
            ("congress", "con- + gress"),
            ("regress", "re- + gress"),
            ("digress", "di- + gress"),
            ("ingredient", "in- + grad + -ent"),
        ],
    },
    {
        "rootId": "cred",
        "root": "cred",
        "originLang": "Latin",
        "etymonLabel": "Latin crēdere (to believe, trust)",
        "etymonPatterns": [r"cr[eē]d", r"credit", r"credib", r"creden", r"creed"],
        "coreMeaningZh": "相信、信任、信用",
        "overviewZh": "来自拉丁语 crēdere（相信）。credible（可信的）、incredible（难以置信的）、credit（信用/学分）、discredit（使丧失信誉）、credentials（资历凭证）。",
        "candidates": [
            ("credit", "cred + -ite"),
            ("credible", "cred + -ible"),
            ("credibility", "cred + -ity"),
            ("incredible", "in- + cred + -ible"),
            ("discredit", "dis- + cred + -ite"),
            ("credential", "cred + -ent + -ial"),
            ("accredit", "ad- + cred + -ite"),
            ("creed", "cred + -ed"),
        ],
    },
    {
        "rootId": "flu",
        "root": "flu",
        "originLang": "Latin",
        "etymonLabel": "Latin fluere (to flow)",
        "etymonPatterns": [r"flu", r"fluctu", r"influen", r"affluen"],
        "coreMeaningZh": "流动、流向",
        "overviewZh": "来自拉丁语 fluere（流动）。像水流一样顺畅是 fluent（流利的），流入产生作用是 influence（影响），水波上下起伏是 fluctuate（波动，雅思小作文折线图必考词），财富源源不断流来是 affluent（富裕的）。",
        "candidates": [
            ("fluent", "flu + -ent"),
            ("fluency", "flu + -ency"),
            ("fluid", "flu + -id"),
            ("influence", "in- + flu + -ence"),
            ("influential", "in- + flu + -ial"),
            ("fluctuate", "flu + -ate"),
            ("fluctuation", "flu + -ation"),
            ("affluent", "ad- + flu + -ent"),
            ("influx", "in- + flu"),
        ],
    },
    {
        "rootId": "plic",
        "root": "plic/plex",
        "originLang": "Latin",
        "etymonLabel": "Latin plicāre / plexus (to fold, weave)",
        "etymonPatterns": [r"plic", r"plex", r"complic", r"duplic", r"explic", r"implic", r"replic", r"complex", r"simpl", r"multipl"],
        "coreMeaningZh": "折叠、交织、倍增",
        "overviewZh": "来自拉丁语 plicāre（折叠）。叠在一起纠缠是 complicate / complex（复杂），完全展开不藏褶子是 explicit（明确的），折在里面没明说是 implicit（含蓄的），折成两份是 duplicate（复制）。",
        "candidates": [
            ("complicate", "com- + plic + -ate"),
            ("complicated", "com- + plic + -ed"),
            ("complex", "com- + plex"),
            ("complexity", "com- + plex + -ity"),
            ("duplicate", "du + plic + -ate"),
            ("explicit", "ex- + plic + -ite"),
            ("implicit", "im- + plic + -ite"),
            ("implication", "im- + plic + -ation"),
            ("replicate", "re- + plic + -ate"),
            ("application", "ad- + plic + -ation"),
            ("multiply", "multi- + plic"),
            ("simplicity", "simil + plic + -ity"),
        ],
    },
    {
        "rootId": "pend",
        "root": "pend/pens",
        "originLang": "Latin",
        "etymonLabel": "Latin pendere / pēnsāre (to hang, weigh, pay)",
        "etymonPatterns": [r"pend", r"p[eē]ns", r"depend", r"suspend", r"expens", r"compens", r"dispens", r"pension", r"spend"],
        "coreMeaningZh": "悬挂、称重、支付",
        "overviewZh": "来自拉丁语 pendere（悬挂/称重→古代称金银支付）。挂在某物上依靠是 depend（依赖），高高挂起暂停是 suspend（暂停/悬浮），称出钱付出去是 expense（开支）与 compensate（补偿）。",
        "candidates": [
            ("depend", "de- + pend"),
            ("dependent", "de- + pend + -ent"),
            ("independent", "in- + de- + pend + -ent"),
            ("independence", "in- + de- + pend + -ence"),
            ("suspend", "sub- + pend"),
            ("suspension", "sub- + pens + -ion"),
            ("pending", "pend + -ing"),
            ("expense", "ex- + pens"),
            ("expensive", "ex- + pens + -ive"),
            ("compensate", "com- + pens + -ate"),
            ("compensation", "com- + pens + -ation"),
            ("pension", "pens + -ion"),
            ("appendix", "ad- + pend + -ix"),
            ("dispense", "dis- + pens"),
        ],
    },
    {
        "rootId": "tend",
        "root": "tend/tens",
        "originLang": "Latin",
        "etymonLabel": "Latin tendere / tēnsus (to stretch, aim)",
        "etymonPatterns": [r"tend", r"t[eē]ns", r"extend", r"intend", r"attend", r"pretend", r"contend", r"intens"],
        "coreMeaningZh": "伸展、拉紧、趋向",
        "overviewZh": "来自拉丁语 tendere（拉长/伸向）。向外拉长是 extend（延伸/扩大），把心思伸向某事是 intend（打算）与 attend（出席/关注），拉得极紧是 tension（紧张）与 intense（强烈的）。",
        "candidates": [
            ("extend", "ex- + tend"),
            ("extension", "ex- + tens + -ion"),
            ("extensive", "ex- + tens + -ive"),
            ("intend", "in- + tend"),
            ("intention", "in- + tens + -ion"),
            ("attend", "ad- + tend"),
            ("attention", "ad- + tens + -ion"),
            ("pretend", "pre- + tend"),
            ("contend", "con- + tend"),
            ("tension", "tens + -ion"),
            ("intense", "in- + tens"),
            ("intensive", "in- + tens + -ive"),
            ("intensity", "in- + tens + -ity"),
            ("tendency", "tend + -ency"),
        ],
    },
    {
        "rootId": "voc",
        "root": "voc/vok",
        "originLang": "Latin",
        "etymonLabel": "Latin vocāre / vōx (voice, to call)",
        "etymonPatterns": [r"voc", r"v[oō]x", r"vok", r"advocat", r"provok", r"evok", r"invok", r"revok"],
        "coreMeaningZh": "声音、呼唤",
        "overviewZh": "来自拉丁语 vocāre（呼唤/发声）。大声向某方呼吁支持是 advocate（倡导/拥护），往前激起回应是 provoke（激起/挑衅），唤出记忆情感是 evoke（唤起），喊回来撤回是 revoke（吊销）。",
        "candidates": [
            ("vocal", "voc + -al"),
            ("vocabulary", "voc + -ary"),
            ("advocate", "ad- + voc + -ate"),
            ("provoke", "pro- + vok"),
            ("provocative", "pro- + voc + -ative"),
            ("evoke", "e- + vok"),
            ("invoke", "in- + vok"),
            ("revoke", "re- + vok"),
            ("vocation", "voc + -ation"),
            ("vocational", "voc + -ation + -al"),
        ],
    },
    {
        "rootId": "solv",
        "root": "solv/sol",
        "originLang": "Latin",
        "etymonLabel": "Latin solvere / solūtus (to loosen, untie)",
        "etymonPatterns": [r"solv", r"sol[uū]t", r"dissolv", r"resolv", r"absolv", r"absolut"],
        "coreMeaningZh": "解开、溶解、松开",
        "overviewZh": "来自拉丁语 solvere（松开/解开）。把难题绳结解开是 solve（解决）与 resolve（解决/下定决心），散开融化在液体里是 dissolve（溶解），完全不受束缚是 absolute（绝对的）。",
        "candidates": [
            ("solve", "solv + -e"),
            ("solution", "sol + -tion"),
            ("resolve", "re- + solv"),
            ("resolution", "re- + sol + -tion"),
            ("dissolve", "dis- + solv"),
            ("solvent", "solv + -ent"),
            ("absolute", "ab- + sol + -ute"),
            ("absolve", "ab- + solv"),
            ("insoluble", "in- + sol + -able"),
        ],
    },
    {
        "rootId": "cap",
        "root": "cap/cept",
        "originLang": "Latin",
        "etymonLabel": "Latin capere / captus (to take, seize, hold)",
        "etymonPatterns": [r"cap[ei]", r"cap[aā]b", r"capt", r"cept", r"cip", r"accept", r"concept", r"except", r"perceiv", r"receiv", r"anticipat"],
        "coreMeaningZh": "抓取、容纳、接受",
        "overviewZh": "来自拉丁语 capere（拿/抓住）。在前缀后常音变为 cept：accept（朝向拿进=接受）、concept（共同抓住的要点=概念）、except（拿出去=除…之外）、capacity（能容纳的量=容量）。",
        "candidates": [
            ("capture", "cap + -ure"),
            ("capable", "cap + -able"),
            ("capability", "cap + -ity"),
            ("capacity", "cap + -ity"),
            ("accept", "ad- + cept"),
            ("acceptable", "ad- + cept + -able"),
            ("concept", "con- + cept"),
            ("conception", "con- + cept + -ion"),
            ("except", "ex- + cept"),
            ("exception", "ex- + cept + -ion"),
            ("intercept", "inter- + cept"),
            ("reception", "re- + cept + -ion"),
            ("perception", "per- + cept + -ion"),
            ("deception", "de- + cept + -ion"),
            ("anticipate", "ante- + cap + -ate"),
        ],
    },
    {
        "rootId": "ced",
        "root": "ced/cess",
        "originLang": "Latin",
        "etymonLabel": "Latin cēdere / cessus (to go, yield)",
        "etymonPatterns": [r"c[eē]d", r"cess", r"proceed", r"preced", r"exceed", r"succeed", r"reced", r"conced", r"access", r"process"],
        "coreMeaningZh": "行走、推进、让步",
        "overviewZh": "来自拉丁语 cēdere（走/让步）。往前走是 proceed（继续推进），走在前面是 precede（先于），走过界是 exceed（超过），走近入口是 access（进入/获取），往回退是 recession（经济衰退）。",
        "candidates": [
            ("proceed", "pro- + ceed"),
            ("procedure", "pro- + ced + -ure"),
            ("precede", "pre- + ced"),
            ("exceed", "ex- + ceed"),
            ("excess", "ex- + cess"),
            ("excessive", "ex- + cess + -ive"),
            ("succeed", "sub- + ceed"),
            ("success", "sub- + cess"),
            ("successful", "sub- + cess + -ful"),
            ("recede", "re- + ced"),
            ("recession", "re- + cess + -ion"),
            ("concede", "con- + ced"),
            ("access", "ad- + cess"),
            ("accessible", "ad- + cess + -ible"),
            ("process", "pro- + cess"),
        ],
    },
    {
        "rootId": "clud",
        "root": "clud/clus",
        "originLang": "Latin",
        "etymonLabel": "Latin claudere / clausus (to shut, close)",
        "etymonPatterns": [r"claud", r"claus", r"cl[uū]d", r"cl[uū]s", r"includ", r"exclud", r"conclud", r"preclud"],
        "coreMeaningZh": "关闭、圈入、排除",
        "overviewZh": "来自拉丁语 claudere（关上）。关在里面算一份是 include（包含），关在门外不让进是 exclude（排除），彻底收口定案是 conclude（得出结论），提前关死可能性是 preclude（阻止/排除）。",
        "candidates": [
            ("include", "in- + clud"),
            ("inclusion", "in- + clus + -ion"),
            ("inclusive", "in- + clus + -ive"),
            ("exclude", "ex- + clud"),
            ("exclusion", "ex- + clus + -ion"),
            ("exclusive", "ex- + clus + -ive"),
            ("conclude", "con- + clud"),
            ("conclusion", "con- + clus + -ion"),
            ("conclusive", "con- + clus + -ive"),
            ("preclude", "pre- + clud"),
            ("seclude", "se- + clud"),
        ],
    },
    {
        "rootId": "cur",
        "root": "cur/curr",
        "originLang": "Latin",
        "etymonLabel": "Latin currere / cursus (to run, flow)",
        "etymonPatterns": [r"curr", r"curs", r"occur", r"recur", r"concur", r"incur", r"curricul", r"excurs"],
        "coreMeaningZh": "奔跑、流通、发生",
        "overviewZh": "来自拉丁语 currere（奔跑/流动）。正在流动的是 current（当前的/水流）与 currency（流通货币），跑出来撞见的是 occur（发生），反复跑回来的是 recur（再发生），跑完一圈学程的是 curriculum（课程）。",
        "candidates": [
            ("current", "curr + -ent"),
            ("currency", "curr + -ency"),
            ("occur", "ob- + cur"),
            ("occurrence", "ob- + curr + -ence"),
            ("recur", "re- + cur"),
            ("recurrent", "re- + curr + -ent"),
            ("concur", "con- + cur"),
            ("incur", "in- + cur"),
            ("curriculum", "curr + -al"),
            ("excursion", "ex- + cur + -sion"),
        ],
    },
    {
        "rootId": "fac",
        "root": "fac/fact",
        "originLang": "Latin",
        "etymonLabel": "Latin facere / factus (to make, do)",
        "etymonPatterns": [r"fac[ei]", r"fact", r"fect", r"fic", r"manufactur", r"facilit", r"effect", r"affect", r"defect", r"perfect", r"efficien", r"sufficien"],
        "coreMeaningZh": "制作、做、促成",
        "overviewZh": "来自拉丁语 facere（做/造）。手（man）+ 做 = manufacture（制造），容易做起来 = facilitate（促进/提供便利），做出来的要素 = factor（因素），做出来的结果 = effect（效果）。",
        "candidates": [
            ("factory", "fact + -ory"),
            ("factor", "fact + -or"),
            ("manufacture", "man + fact + -ure"),
            ("artifact", "art + fact"),
            ("facility", "fac + -ity"),
            ("facilitate", "fac + -ate"),
            ("benefactor", "bene + fact + -or"),
            ("effect", "ex- + fact"),
            ("effective", "ex- + fact + -ive"),
            ("affect", "ad- + fact"),
            ("defect", "de- + fact"),
            ("perfect", "per- + fact"),
            ("efficient", "ex- + fac + -ent"),
            ("sufficient", "sub- + fac + -ent"),
        ],
    },
    {
        "rootId": "fin",
        "root": "fin",
        "originLang": "Latin",
        "etymonLabel": "Latin fīnis (end, boundary, limit)",
        "etymonPatterns": [r"f[iī]n", r"defin", r"refin", r"confin", r"financ", r"infinit"],
        "coreMeaningZh": "边界、终点、限定",
        "overviewZh": "来自拉丁语 fīnis（边界/终点）。划定边界下定义是 define（定义），没有边界是 infinite（无限的），圈在边界内是 confine（限制），精修到极致是 refine（提炼/改进）。",
        "candidates": [
            ("final", "fin + -al"),
            ("finish", "fin + -ish"),
            ("finite", "fin + -ite"),
            ("infinite", "in- + fin + -ite"),
            ("define", "de- + fin"),
            ("definition", "de- + fin + -ition"),
            ("definite", "de- + fin + -ite"),
            ("refine", "re- + fin"),
            ("confine", "con- + fin"),
            ("finance", "fin + -ance"),
            ("financial", "fin + -ial"),
        ],
    },
    {
        "rootId": "flect",
        "root": "flect/flex",
        "originLang": "Latin",
        "etymonLabel": "Latin flectere / flexus (to bend)",
        "etymonPatterns": [r"flect", r"flex", r"reflect", r"deflect", r"inflect"],
        "coreMeaningZh": "弯曲、折返",
        "overviewZh": "来自拉丁语 flectere（弯曲）。光线/思绪折返回来是 reflect（反射/反思），偏折开是 deflect（使偏转），能够弯曲适应是 flexible（灵活的），身体自动弹回反应是 reflex（本能反射）。",
        "candidates": [
            ("reflect", "re- + flect"),
            ("reflection", "re- + flect + -ion"),
            ("reflective", "re- + flect + -ive"),
            ("deflect", "de- + flect"),
            ("flexible", "flex + -ible"),
            ("flexibility", "flex + -ity"),
            ("inflexible", "in- + flex + -ible"),
            ("reflex", "re- + flex"),
            ("inflection", "in- + flect + -ion"),
        ],
    },
    {
        "rootId": "man",
        "root": "man",
        "originLang": "Latin",
        "etymonLabel": "Latin manus (hand)",
        "etymonPatterns": [r"manus", r"mancip", r"manual", r"manufactur", r"manuscript", r"manipul", r"manag", r"mandat", r"manifest"],
        "coreMeaningZh": "手、手工、操控",
        "overviewZh": "来自拉丁语 manus（手）。手工操作或手边指南是 manual，手写书稿是 manuscript，用手暗中摆布是 manipulate（操纵），交到手里授权是 mandate（授权/指令），拿在手里清晰可见是 manifest（显现）。",
        "candidates": [
            ("manual", "man + -ual"),
            ("manipulate", "man + -ate"),
            ("manipulation", "man + -ation"),
            ("manage", "man + -age"),
            ("management", "man + -ment"),
            ("manager", "man + -er"),
            ("mandate", "man + -ate"),
            ("mandatory", "man + -ory"),
            ("manifest", "man + fest"),
            ("emancipate", "e- + man + cap + -ate"),
        ],
    },
    {
        "rootId": "mot",
        "root": "mob/mot/mov",
        "originLang": "Latin",
        "etymonLabel": "Latin movēre / mōtus (to move)",
        "etymonPatterns": [r"mov", r"m[oō]t", r"m[oō]b", r"promot", r"remot", r"emot", r"motiv", r"automobil"],
        "coreMeaningZh": "移动、推动、触动",
        "overviewZh": "来自拉丁语 movēre（移动）。向前推动是 promote（促进/晋升），移得远远的是 remote（遥远的/远程的），内心被触动是 emotion（情绪），推动行动的原因是 motive / motivate（动机/激励）。",
        "candidates": [
            ("mobile", "mob + -ile"),
            ("mobility", "mob + -ity"),
            ("automobile", "auto- + mob + -ile"),
            ("motion", "mot + -ion"),
            ("motor", "mot + -or"),
            ("motive", "mot + -ive"),
            ("motivate", "mot + -ate"),
            ("motivation", "mot + -ation"),
            ("promote", "pro- + mot"),
            ("promotion", "pro- + mot + -ion"),
            ("remote", "re- + mot"),
            ("emotion", "e- + mot + -ion"),
            ("emotional", "e- + mot + -ion + -al"),
            ("remove", "re- + mov"),
            ("movement", "mov + -ment"),
        ],
    },
    {
        "rootId": "pel",
        "root": "pel/puls",
        "originLang": "Latin",
        "etymonLabel": "Latin pellere / pulsus (to drive, push)",
        "etymonPatterns": [r"pell", r"puls", r"compel", r"expel", r"impel", r"propel", r"repel", r"dispel", r"compuls", r"impuls"],
        "coreMeaningZh": "推动、驱赶",
        "overviewZh": "来自拉丁语 pellere（推/赶）。强力推着去做是 compel（迫使）与 compulsory（强制的/必修的，雅思教育高频词），推出去是 expel（开除/排出），向前推进是 propel，往回推开是 repel（击退/排斥）。",
        "candidates": [
            ("compel", "com- + pel"),
            ("compulsory", "com- + puls + -ory"),
            ("expel", "ex- + pel"),
            ("expulsion", "ex- + puls + -ion"),
            ("propel", "pro- + pel"),
            ("propulsion", "pro- + puls + -ion"),
            ("repel", "re- + pel"),
            ("dispel", "dis- + pel"),
            ("impel", "im- + pel"),
            ("impulse", "im- + puls"),
            ("pulse", "puls + -e"),
        ],
    },
    {
        "rootId": "pos",
        "root": "pon/pos",
        "originLang": "Latin",
        "etymonLabel": "Latin pōnere / positus (to put, place)",
        "etymonPatterns": [r"p[oō]n", r"posit", r"pos", r"compos", r"propos", r"oppos", r"expos", r"impos", r"deposit", r"dispos", r"postpon", r"compon", r"oppon"],
        "coreMeaningZh": "放置、摆放",
        "overviewZh": "来自拉丁语 pōnere（放）。放到后面是 postpone（推迟），放在一起组成是 compose / component（组成/部件），放在对面反对是 oppose / opponent，暴露在外是 expose，往下存放是 deposit（押金/沉积物）。",
        "candidates": [
            ("postpone", "post- + pon"),
            ("component", "com- + pon + -ent"),
            ("opponent", "ob- + pon + -ent"),
            ("compose", "com- + pos"),
            ("composition", "com- + pos + -ition"),
            ("propose", "pro- + pos"),
            ("proposal", "pro- + pos + -al"),
            ("oppose", "ob- + pos"),
            ("opposite", "ob- + pos + -ite"),
            ("expose", "ex- + pos"),
            ("exposure", "ex- + pos + -ure"),
            ("impose", "im- + pos"),
            ("deposit", "de- + pos + -ite"),
            ("dispose", "dis- + pos"),
            ("position", "pos + -ition"),
            ("positive", "pos + -itive"),
        ],
    },
    {
        "rootId": "sect",
        "root": "sect",
        "originLang": "Latin",
        "etymonLabel": "Latin secāre / sectus (to cut)",
        "etymonPatterns": [r"sec[aā]", r"sect", r"dissect", r"intersect", r"bisect", r"insect"],
        "coreMeaningZh": "切割、划分",
        "overviewZh": "来自拉丁语 secāre（切/割）。切分出来的部分是 section（章节/部分）与 sector（行业部门），相互切穿交汇是 intersect / intersection（十字路口/交叉点），切开细看是 dissect（解剖），身体分节的是 insect（昆虫）。",
        "candidates": [
            ("section", "sect + -ion"),
            ("sector", "sect + -or"),
            ("intersect", "inter- + sect"),
            ("intersection", "inter- + sect + -ion"),
            ("dissect", "dis- + sect"),
            ("bisect", "bi- + sect"),
            ("insect", "in- + sect"),
            ("cross-section", "cross + sect + -ion"),
        ],
    },
    {
        "rootId": "sens",
        "root": "sens/sent",
        "originLang": "Latin",
        "etymonLabel": "Latin sentīre / sēnsus (to feel, perceive)",
        "etymonPatterns": [r"sent", r"s[eē]ns", r"consen", r"dissen", r"resen", r"sensit", r"sensor"],
        "coreMeaningZh": "感觉、感知、意见",
        "overviewZh": "来自拉丁语 sentīre（感觉/看法）。大家感觉一致就是 consensus（共识）与 consent（同意），有不同看法是 dissent（异议），感知外界信号的是 sensor（传感器）与 sensitive（敏感的），合情理的是 sensible（明智的）。",
        "candidates": [
            ("sense", "sens + -e"),
            ("sensitive", "sens + -itive"),
            ("sensitivity", "sens + -ity"),
            ("sensor", "sens + -or"),
            ("sensory", "sens + -ory"),
            ("sensible", "sens + -ible"),
            ("nonsense", "non- + sens"),
            ("sensation", "sens + -ation"),
            ("consensus", "con- + sens"),
            ("consent", "con- + sent"),
            ("dissent", "dis- + sent"),
            ("resent", "re- + sent"),
            ("sentiment", "sent + -ment"),
        ],
    },
    {
        "rootId": "stat",
        "root": "stat/sist",
        "originLang": "Latin",
        "etymonLabel": "Latin stāre / status / sistere (to stand, set firm)",
        "etymonPatterns": [r"st[aā]r", r"stat", r"sist", r"stab", r"assist", r"consist", r"insist", r"persist", r"resist", r"exist", r"substanc", r"constan", r"obstacl"],
        "coreMeaningZh": "站立、稳固、坚持",
        "overviewZh": "来自拉丁语 stāre（站立）与 sistere（站稳）。站在旁边帮忙是 assist（协助），一直站着不退是 persist（坚持），顶住对抗是 resist（抵制），站稳不动是 static（静止的）与 stable（稳定的）。",
        "candidates": [
            ("state", "stat + -e"),
            ("status", "stat + -us"),
            ("static", "stat + -ic"),
            ("station", "stat + -ion"),
            ("statue", "stat + -ue"),
            ("statistic", "stat + -ic"),
            ("assist", "ad- + sist"),
            ("assistance", "ad- + sist + -ance"),
            ("consist", "con- + sist"),
            ("consistent", "con- + sist + -ent"),
            ("insist", "in- + sist"),
            ("persist", "per- + sist"),
            ("persistent", "per- + sist + -ent"),
            ("resist", "re- + sist"),
            ("resistance", "re- + sist + -ance"),
            ("exist", "ex- + sist"),
            ("existence", "ex- + sist + -ence"),
        ],
    },
]


def extract_english_etymology(wikitext: str) -> str:
    """Extract the English section's Etymology block(s) from Wiktionary wikitext."""
    m_en = re.search(r"(?:^|\n)==\s*English\s*==\s*\n", wikitext)
    if not m_en:
        return ""
    rest = wikitext[m_en.end() :]
    m_next_lang = re.search(r"\n==[^=].*?==\s*\n", rest)
    en_sec = rest[: m_next_lang.start()] if m_next_lang else rest

    etyms: List[str] = []
    for m in re.finditer(r"===\s*Etymology(?:\s+\d+)?\s*===\s*\n(.*?)(?=\n===|\Z)", en_sec, re.S):
        block = m.group(1).strip()
        if block:
            etyms.append(block[:900])
    return "\n---\n".join(etyms)


def http_get_json(url: str, timeout: int = 20) -> Any:
    """Fetch JSON using macOS curl (IPv4 + system TLS/proxy) with urllib fallback."""
    try:
        proc = subprocess.run(
            ["curl", "-4", "-sS", "-L", "--max-time", str(timeout), "-A", USER_AGENT, url],
            capture_output=True,
            text=True,
            check=True,
        )
        return json.loads(proc.stdout)
    except Exception:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))


def fetch_wiktionary_batch(words: List[str]) -> Dict[str, Dict[str, Any]]:
    """Fetch up to 50 Wiktionary pages per MediaWiki API call (CC BY-SA 4.0)."""
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "titles": "|".join(words),
            "prop": "revisions",
            "rvprop": "ids|content",
            "rvslots": "main",
            "format": "json",
            "formatversion": "2",
            "redirects": "1",
        }
    )
    url = f"https://en.wiktionary.org/w/api.php?{params}"
    data = http_get_json(url, timeout=20)

    out: Dict[str, Dict[str, Any]] = {}
    for page in data.get("query", {}).get("pages", []):
        title = page.get("title", "")
        if page.get("missing") or not page.get("revisions"):
            continue
        rev = page["revisions"][0]
        revid = rev.get("revid")
        content = rev.get("slots", {}).get("main", {}).get("content", "")
        etym = extract_english_etymology(content)
        out[title.lower()] = {
            "title": title,
            "revid": revid,
            "url": f"https://en.wiktionary.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
            "etymology": etym,
        }
    return out


def fetch_kaikki_word(word: str) -> Dict[str, Any] | None:
    """Fallback: fetch single-word Wiktionary-derived JSON from Kaikki.org (CC BY-SA 4.0)."""
    w = word.lower()
    if len(w) < 2:
        return None
    p1 = urllib.parse.quote(w[0])
    p2 = urllib.parse.quote(w[:2])
    pw = urllib.parse.quote(w)
    url = f"https://kaikki.org/dictionary/English/meaning/{p1}/{p2}/{pw}.jsonl"
    try:
        proc = subprocess.run(
            ["curl", "-4", "-sS", "-L", "--max-time", "15", "-A", USER_AGENT, url],
            capture_output=True,
            text=True,
            check=True,
        )
        etyms: List[str] = []
        for line in proc.stdout.splitlines():
            line = line.strip()
            if not line.startswith("{"):
                continue
            obj = json.loads(line)
            et = obj.get("etymology_text")
            if et and et not in etyms:
                etyms.append(str(et))
            for tmpl in obj.get("etymology_templates", []):
                args = tmpl.get("args", {})
                if args:
                    etyms.append(" ".join(str(v) for v in args.values()))
        if not etyms:
            return None
        return {
            "title": word,
            "revid": None,
            "url": f"https://en.wiktionary.org/wiki/{urllib.parse.quote(word)}",
            "kaikkiUrl": url,
            "etymology": "\n".join(etyms)[:1200],
        }
    except Exception:
        return None


SUPPLEMENTAL_GLOSSES: Dict[str, Tuple[str, str]] = {
    "inaudible": ("adj.", "听不见的"),
    "auditor": ("n.", "审计员；旁听者"),
    "audition": ("n./v.", "试音；试镜"),
    "chronicle": ("n./v.", "编年史；记录"),
    "synchronous": ("adj.", "同步的"),
    "anachronism": ("n.", "时代错置"),
    "credible": ("adj.", "可信的，可靠的"),
    "discredit": ("v./n.", "使丧失信誉"),
    "credential": ("n.", "资历，凭证"),
    "creed": ("n.", "信条，纲领"),
    "provoke": ("v.", "激起；挑衅"),
    "provocative": ("adj.", "挑衅的；发人深省的"),
    "evoke": ("v.", "唤起，引起"),
    "invoke": ("v.", "援引；祈求"),
    "revoke": ("v.", "撤销，吊销"),
    "vocation": ("n.", "职业，天职"),
    "intersect": ("v.", "相交，交叉"),
    "dissect": ("v.", "解剖；细致剖析"),
    "bisect": ("v.", "平分，二等分"),
    "geography": ("n.", "地理学"),
    "geographic": ("adj.", "地理的"),
    "retrospect": ("n.", "回顾，追忆"),
    "deduct": ("v.", "扣除；演绎"),
    "deduction": ("n.", "扣除；推理"),
    "preclude": ("v.", "排除，阻止"),
    "recur": ("v.", "再次发生，重现"),
    "propel": ("v.", "推动，驱使"),
    "manifest": ("v./adj.", "显现；明显的"),
    "prescribe": ("v.", "开处方；规定"),
    "subscribe": ("v.", "订阅；赞同"),
    "disruption": ("n.", "中断，扰乱"),
    "corrupt": ("adj./v.", "腐败的；破坏"),
    "bankrupt": ("adj./v.", "破产的"),
    "infer": ("v.", "推断，推论"),
}


def main() -> int:
    import sys
    offline_only = "--offline" in sys.argv
    assert len(ROOT_FAMILIES_SPEC) == 45, f"Expected 45 root families, got {len(ROOT_FAMILIES_SPEC)}"

    # Load whitelist & local lookup dict for metadata enrichment
    wl = json.loads(WHITELIST_PATH.read_text(encoding="utf-8"))
    wl_roots = {r.lower() for r in wl["roots"]}
    lookup_dict = json.loads(LOOKUP_DICT_PATH.read_text(encoding="utf-8"))["entries"]
    rv_items = json.loads(READING_VOCAB_PATH.read_text(encoding="utf-8"))["items"]
    rv_by_word = {it["word"].lower(): it for it in rv_items}

    # Verify all 45 roots are in affix_whitelist.json
    for fam in ROOT_FAMILIES_SPEC:
        variants = [v.strip().lower() for v in fam["root"].split("/") if v.strip()]
        assert any(v in wl_roots for v in variants), f"Root {fam['root']} missing from affix_whitelist.json"

    # Gather unique words to query from Wiktionary
    all_words = sorted({w.lower() for fam in ROOT_FAMILIES_SPEC for w, _ in fam["candidates"]})
    print(f"Total unique candidate words across 45 root families: {len(all_words)}")

    existing_cache: Dict[str, Any] = {}
    if CACHE_OUT.exists():
        existing_cache = json.loads(CACHE_OUT.read_text(encoding="utf-8")).get("pages", {})

    missing_words = [] if offline_only else [w for w in all_words if w not in existing_cache]
    print(f"Already cached: {len(existing_cache)} | Need Wiktionary fetch: {len(missing_words)}")

    pages = dict(existing_cache)
    batch_size = 45
    use_kaikki_fallback = False
    for i in range(0, len(missing_words), batch_size):
        chunk = missing_words[i : i + batch_size]
        if not use_kaikki_fallback:
            print(f"  Fetching Wiktionary batch {i // batch_size + 1}/{(len(missing_words) + batch_size - 1) // batch_size} ({len(chunk)} words)...", flush=True)
            try:
                fetched = fetch_wiktionary_batch(chunk)
                pages.update(fetched)
                if i + batch_size < len(missing_words):
                    time.sleep(0.25)
                continue
            except Exception as exc:
                print(f"  Wiktionary API unreachable ({exc}); switching to Kaikki.org CC BY-SA 4.0 Wiktionary mirror...", flush=True)
                use_kaikki_fallback = True
        if use_kaikki_fallback:
            from concurrent.futures import ThreadPoolExecutor
            print(f"  Fetching Kaikki batch {i // batch_size + 1}/{(len(missing_words) + batch_size - 1) // batch_size} ({len(chunk)} words)...", flush=True)
            with ThreadPoolExecutor(max_workers=10) as ex:
                for w, rec in zip(chunk, ex.map(fetch_kaikki_word, chunk)):
                    if rec:
                        pages[w] = rec
            # Save incremental checkpoint
            CACHE_DIR.mkdir(parents=True, exist_ok=True)
            CACHE_OUT.write_text(json.dumps({"pages": pages}, ensure_ascii=False), encoding="utf-8")

    # Run deterministic Wiktionary etymon + corpus gate
    verified_families: List[Dict[str, Any]] = []
    rejected_words: List[Tuple[str, str, str]] = []
    total_verified_members = 0

    for fam in ROOT_FAMILIES_SPEC:
        pats = [re.compile(p, re.IGNORECASE) for p in fam["etymonPatterns"]]
        verified_members = []
        for word, formula in fam["candidates"]:
            wl_key = word.lower()
            page = pages.get(wl_key)
            if not page or not page.get("etymology"):
                rejected_words.append((fam["rootId"], word, "missing_wiktionary_etymology"))
                continue
            etym_txt = page["etymology"]
            if not any(p.search(etym_txt) for p in pats):
                rejected_words.append((fam["rootId"], word, "etymon_pattern_mismatch"))
                continue

            # Enrich zh/pos/exampleEn from local reading_vocab_core, lookup_dict, or verified supplemental gloss
            rv = rv_by_word.get(wl_key)
            ld = lookup_dict.get(wl_key)
            sup = SUPPLEMENTAL_GLOSSES.get(wl_key)
            if not rv and not ld and not sup:
                rejected_words.append((fam["rootId"], word, "not_in_local_lexicon"))
                continue
            pos = (rv.get("pos") if rv else None) or (ld.get("pos") if ld else None) or (sup[0] if sup else "n.")
            zh = (rv.get("zh") if rv else None) or (ld.get("zh") if ld else None) or (sup[1] if sup else "")
            zh_short = re.split(r"[；;]", zh)[0].strip()[:24]
            if not zh_short:
                rejected_words.append((fam["rootId"], word, "empty_zh"))
                continue

            verified_members.append(
                {
                    "word": word,
                    "formula": formula,
                    "pos": pos,
                    "zh": zh_short,
                    "exampleEn": (rv.get("exampleEn") if rv else "") or "",
                    "inCoreVocab": bool(rv),
                    "wiktionaryUrl": page["url"],
                    "wiktionaryRevid": page["revid"],
                }
            )

        assert len(verified_members) >= 6, f"Root {fam['rootId']} only verified {len(verified_members)} members!"
        total_verified_members += len(verified_members)
        verified_families.append(
            {
                "atomId": f"atom:root:{fam['rootId']}",
                "rootId": fam["rootId"],
                "root": fam["root"],
                "originLang": fam["originLang"],
                "etymonLabel": fam["etymonLabel"],
                "coreMeaningZh": fam["coreMeaningZh"],
                "title": f"{fam['root']}（{fam['coreMeaningZh']}）",
                "overviewZh": fam["overviewZh"],
                "members": verified_members,
            }
        )

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    payload = {
        "schemaVersion": 1,
        "upstream": {
            "origin": "wiktionary",
            "license": "CC BY-SA 4.0",
            "url": "https://en.wiktionary.org/",
            "fetchedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        },
        "totalFamilies": len(verified_families),
        "totalVerifiedMembers": total_verified_members,
        "rejectedCount": len(rejected_words),
        "rejected": [{"rootId": r, "word": w, "reason": rs} for r, w, rs in rejected_words],
        "families": verified_families,
        "pages": pages,
    }
    CACHE_OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("==================================================================")
    print(f"✅ Cached Wiktionary CC BY-SA 4.0 Etymologies -> {CACHE_OUT}")
    print(f"   Families: {len(verified_families)} | Verified members: {total_verified_members} | Rejected: {len(rejected_words)}")
    if rejected_words:
        print("   Sample rejected:", rejected_words[:10])
    print("==================================================================")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
