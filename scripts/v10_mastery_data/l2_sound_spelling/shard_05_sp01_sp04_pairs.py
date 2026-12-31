# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II L2 Generative Spelling & 3-Tier Minimal Pairs Shard (`shard_05_sp01_sp04_pairs.py`)
=================================================================================================================

Covers L2 Generative Orthography units `SP01` through `SP04` and all `14` three-tier
(`word -> phrase -> sentence`) minimal-pair groups for `l2_sound_spelling_course`:
  - SP01: 开闭音节 CVC 双写与词尾静音 -e 派生去留铁律
  - SP02: 拉丁前缀辅音同化与双辅音边界（ad-/in-/com-/sub-）
  - SP03: 历史静音字母拆源与学术易混后缀（-ance/-ence, -able/-ible）
  - SP04: 辅音/元音 + y 派生、ie/ei 规则与学术特殊单复数
  - MINIMAL_PAIR_GROUPS: 13 legacy groups upgraded to 8 items (`4 word + 2 phrase + 2 sentence`)
    + 14th group `mp_15` (`/ʌ/ vs /ɑː/`) with 8 items (`4 word + 2 phrase + 2 sentence`).
"""

from __future__ import annotations

import copy
import sys
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

V10_DATA_DIR = Path(__file__).resolve().parent.parent
if str(V10_DATA_DIR) not in sys.path:
    sys.path.insert(0, str(V10_DATA_DIR))

from _shard_helpers import (  # noqa: E402
    default_v10_source,
    interleave_stage3_drills,
    load_legacy_minimal_pair_groups_excluding_teen_ty,
    make_quick_check,
    make_variant,
)

SHARD_ID: str = "shard_05_sp01_sp04_pairs"
TARGET_PACK_KEY: str = "l2_sound_spelling_course"

_SPELLING_SOURCE: Dict[str, str] = default_v10_source(
    "English Pilot V10 L2 Generative Spelling Curriculum (SP01-SP04)"
)
_PAIR_MP15_SOURCE: Dict[str, str] = default_v10_source(
    "English Pilot V10 Minimal Pairs (/ʌ/ vs /ɑː/)"
)


# =============================================================================
# Self-Verifying Orthography & Minimal-Pair Builders
# =============================================================================


def _pair(
    wrong_sentence: str,
    wrong_note_zh: str,
    right_sentence: str,
    right_note_zh: str,
    highlights: Sequence[Tuple[str, str, str]],
) -> Dict[str, Any]:
    hl_list: List[Dict[str, str]] = []
    for span, role, label in highlights:
        if span not in right_sentence:
            raise ValueError(
                f"Highlight span {span!r} not found in right_sentence {right_sentence!r}"
            )
        hl_list.append({"text": span, "role": role, "label": label})
    return {
        "wrongSentence": wrong_sentence,
        "wrongNoteZh": wrong_note_zh,
        "rightSentence": right_sentence,
        "rightNoteZh": right_note_zh,
        "highlights": hl_list,
        "speakRightText": right_sentence,
    }


def _gap_derivation(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    template: str,
    answer: str,
    explanation: str,
) -> Dict[str, Any]:
    if "____" not in template:
        raise ValueError(f"{drill_id}: template missing '____': {template!r}")
    ans_clean = answer.strip()
    if not ans_clean:
        raise ValueError(f"{drill_id}: answer must be non-empty")
    if ans_clean.lower() in template.lower():
        raise ValueError(f"{drill_id}: template leaks target word {ans_clean!r}")
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "gap_completion",
            "title": title,
            "variant": "sentence",
            "source": "reading",
            "wordLimit": "ONE WORD ONLY",
            "template": template,
            "answers": [[ans_clean]],
            "explanation": explanation,
        },
    }


def _cloze(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    grammar_tip: str,
    context_before: str,
    primary_answer: str,
    context_after: str,
) -> Dict[str, Any]:
    ans_clean = primary_answer.strip()
    if ans_clean.lower() in grammar_tip.lower():
        raise ValueError(f"{drill_id}: grammar_tip leaks answer {ans_clean!r}")
    speak_text = f"{context_before}{ans_clean}{context_after}"
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "guided_listening_cloze",
            "grammarTip": grammar_tip,
            "contextBefore": context_before,
            "contextAfter": context_after,
            "answers": [ans_clean],
            "speakText": speak_text,
        },
    }


def _dictation(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    phonetic_tip: str,
    speak_text: str,
    template: str,
    expected_words: Sequence[str],
) -> Dict[str, Any]:
    reconstructed = template
    for word in expected_words:
        if "____" not in reconstructed:
            raise ValueError(f"{drill_id}: template has fewer blanks than expected_words")
        if word.strip().lower() in phonetic_tip.lower():
            raise ValueError(f"{drill_id}: phonetic_tip leaks expected word {word!r}")
        reconstructed = reconstructed.replace("____", word, 1)
    if "____" in reconstructed or reconstructed != speak_text:
        raise ValueError(
            f"{drill_id}: reconstructed template {reconstructed!r} != speak_text {speak_text!r}"
        )
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "sentence_dictation",
            "phoneticTip": phonetic_tip,
            "speakText": speak_text,
            "template": template,
            "expectedWords": list(expected_words),
        },
    }


def _mp_context_item(
    tier: str,
    word_a: str,
    ipa_a: str,
    zh_a: str,
    word_b: str,
    ipa_b: str,
    zh_b: str,
    target_side: int,
    context_template: str,
) -> Dict[str, Any]:
    if tier not in {"phrase", "sentence"}:
        raise ValueError(f"_mp_context_item: invalid tier={tier!r}")
    if target_side not in {0, 1}:
        raise ValueError(f"_mp_context_item: invalid target_side={target_side!r}")
    if context_template.count("____") != 1:
        raise ValueError(
            f"_mp_context_item: context_template must contain exactly one '____': {context_template!r}"
        )
    target_expr = word_a if target_side == 0 else word_b
    speak_sentence = context_template.replace("____", target_expr, 1)
    return {
        "tier": tier,
        "wordA": word_a,
        "ipaA": ipa_a,
        "zhA": zh_a,
        "wordB": word_b,
        "ipaB": ipa_b,
        "zhB": zh_b,
        "targetSide": target_side,
        "contextTemplate": context_template,
        "speakSentence": speak_sentence,
    }


# =============================================================================
# SP01: 开闭音节 CVC 双写与词尾静音 -e 派生去留铁律
# =============================================================================

UNIT_SP01: Dict[str, Any] = {
    "unitId": "SP01",
    "atomId": "atom:clinic:spelling_sp01",
    "domain": "clinic",
    "courseGroup": "l2_spelling_course",
    "trackScope": "l2_shared",
    "order": 7,
    "code": "SP01",
    "titleZh": "开闭音节 CVC 双写与词尾静音 -e 派生去留铁律",
    "subtitleZh": "告别死记硬背孤立错词表：用两条发音与正字法生成规则推导数百个高频派生词",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L1.2", "atom:clinic:spell_double_consonant"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 stop -> stopped 与 occur -> occurred 必须双写，而 develop -> developed 绝不双写？",
        "scenarioContextZh": "双写尾辅音不是随机例外，而是为了在接元音后缀（-ed/-ing/-er）时封住闭音节，防止前面的短元音被误读成长音或双元音。",
        "contrastivePair": _pair(
            "*occured / *developping / *writting / *managable",
            "忽视主重音位置或漏掉保护软音的静音 -e，是听力填空与学术写作最常见的扣分重灾区。",
            "A major breakthrough occurred while the team was developing manageable workflows.",
            "末音节重读 CVC 必双写（occurred）；非末音节重读绝不双写（developing）；-ge 接 -able 必须留 e 护住软音 /dʒ/。",
            [
                ("occurred", "verb", "末音节重读双写 rr"),
                ("developing", "verb", "中音节重读单写 p"),
                ("manageable", "object", "-ge 接 -able 留 e 保软音"),
            ],
        ),
        "cognitiveInsightZh": "派生拼写先验两道锁：① 末尾音节是否同时满足“重读 + 辅元辅（CVC）”且后接元音后缀？② 词尾静音 -e 前面是否带有需护航的软音 c/g？",
        "entryQuickCheck": make_quick_check(
            "sp_qc_01",
            "根据重读末音节 CVC 双写规则，下列哪一组动词在添加 -ed 或 -ing 时两个词都必须双写末尾辅音？",
            "occur 与 begin",
            [
                (
                    "develop 与 benefit",
                    "develop 重音在第二音节、benefit 重音在首音节，末音节均非重读，加后缀绝不双写。",
                    "double_consonant",
                ),
                (
                    "offer 与 listen",
                    "offer 与 listen 的主重音都落在第一音节，末尾弱读音节加元音后缀严禁双写。",
                    "double_consonant",
                ),
                (
                    "happen 与 visit",
                    "happen 与 visit 均为首音节重读的双音节动词，不满足末音节重读这一核心前提。",
                    "double_consonant",
                ),
            ],
            "occur /əˈkɜː/ 与 begin /bɪˈɡɪn/ 主重音都落在末尾闭音节，接元音后缀必须双写为 occurred 与 beginning。",
            speak_text="A sudden shift occurred right at the beginning of the experiment.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "sp01_sl1_cvc",
                "branchTag": "cvc_stressed",
                "badge": "正字规律 1",
                "headlineZh": "末音节重读 CVC + 元音后缀 = 双写尾辅音（三要素缺一不可）",
                "explanationZh": "同时满足：① 词尾是单辅+单短元+单辅（或 r 音节）；② 主重音落在末尾音节（stop, occur, refer, begin）；③ 后缀以元音开头（-ed/-ing/-ence），才双写尾辅音。非末音节重读（develop, benefit, offer）一律单写。",
                "formulaText": "stop -> stopped | re'fer -> referred | be'gin -> beginning  VS  de'velop -> developed | 'benefit -> benefited | 'offer -> offered",
                "contrastivePair": _pair(
                    "*refered / *begining / *offerred / *benefitted(过度双写陷阱)",
                    "末音节重读词漏双写，或把首音节/中音节重读词盲目双写，会导致听力填空直接零分。",
                    "The clinic offered free screening and referred patients from the beginning.",
                    "offer 首拍重读单写 r；refer 与 begin 末拍重读，分别双写 rr 与 nn。",
                    [
                        ("offered", "verb", "首音节重读单 r"),
                        ("referred", "verb", "末音节重读双 rr"),
                        ("beginning", "object", "末音节重读双 nn"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_02",
                    "对比动词 refer /rɪˈfɜː/ 与 offer /ˈɒfə/ 添加过去式后缀 -ed 时的词尾处理机制，下列说法正确的是？",
                    "refer 因重音落在末音节必须双写 r，offer 因重音落在首音节保持单 r",
                    [
                        (
                            "两个词都以 -fer 结尾，因此在任何元音后缀前都必须统一双写末尾字母 r",
                            "拼写是否双写取决于重音位置而非表面字母串，offer 首音节重读绝不双写 r。",
                            "double_consonant",
                        ),
                        (
                            "refer 属于双音节长元音词保持单 r，offer 因首音节为短元音必须双写 r",
                            "把重音位置与首末音节彻底搞反：双写只看末尾音节是否承接主重音。",
                            "double_consonant",
                        ),
                        (
                            "凡是以字母 r 结尾的动词都不适用闭音节规则，两个词添加 -ed 时均保持单 r",
                            "英式与美式标准拼写中，末音节重读的 -fer/-cur 接元音后缀必须双写 r。",
                            "double_consonant",
                        ),
                    ],
                    "同为 -fer 结尾，refer 重音在末拍必双写（referred），offer 重音在首拍不双写（offered）。",
                    speak_text="She was referred to the scholarship offered by the faculty.",
                ),
            },
            {
                "sliceId": "sp01_sl2_silent_e",
                "branchTag": "silent_e_drop",
                "badge": "正字规律 2",
                "headlineZh": "词尾静音 -e：遇元音后缀去 e（单辅音不双写），必记 argument / truly 去 e 特例",
                "explanationZh": "开音节词 write 去 e 加 -ing 得 writing（切忌误双写 t！）；接辅音开头后缀（-ment/-ful/-ly）常规保留 e（achievement），但元音后静音 e 的 argue -> argument 与 true -> truly 必须去 e。",
                "formulaText": "write + -ing -> writing（单 t！） | achieve + -ment -> achievement  VS  必背去 e 特例：argue -> argument, true -> truly",
                "contrastivePair": _pair(
                    "*writting / *arguement / *truely / *achievment",
                    "write 本是开音节长音，去 e 后双写 t 会把读音毁成短音；argument 与 truly 多写 e 则是全球高频失误。",
                    "while writing her paper, she built a truly compelling argument.",
                    "Wait -> Capitalized clean sentence!",
                    [],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_03",
                    "下列四组带词尾静音 -e 的构词组合中，哪一组在派生后的最终单词里两个词都必须删去词尾字母 -e？",
                    "write 加 -ing 与 argue 加 -ment",
                    [
                        (
                            "achieve 加 -ment 与 care 加 -ful",
                            "-ment 与 -ful 均以辅音字母开头，achieve 与 care 派生时都必须完整保留静音 -e。",
                            "silent_letter",
                        ),
                        (
                            "engage 加 -ment 与 hope 加 -less",
                            "engagement 与 hopeless 后接的都是辅音开头后缀，均遵循常规留 -e 规则。",
                            "silent_letter",
                        ),
                        (
                            "manage 加 -able 与 state 加 -ment",
                            "manageable 需留 -e 保护软音 /dʒ/，statement 接辅音后缀也必须保留词尾 -e。",
                            "silent_letter",
                        ),
                    ],
                    "write 接元音后缀 -ing 常规去 e（writing）；argue 接 -ment 属于最高频必考去 e 特例（argument）。",
                    speak_text="While writing her paper, she built a truly compelling argument.",
                ),
            },
            {
                "sliceId": "sp01_sl3_soft_ce_ge",
                "branchTag": "soft_ce_ge",
                "badge": "正字规律 3",
                "headlineZh": "软音护航铁律：-ce / -ge 接后元音后缀 -able / -ous 必须破例保留 -e",
                "explanationZh": "字母 c 和 g 只有紧挨 e/i/y 时才发软音 /s/ 和 /dʒ/，一旦直接撞上后元音 a/o/u 就会退回硬音 /k/ 和 /ɡ/。因此 notice / manage / courage 接 -able 或 -ous 时必须保留 -e！",
                "formulaText": "manage + -able -> manageable | notice + -able -> noticeable | courage + -ous -> courageous",
                "contrastivePair": _pair(
                    "*managable / *noticable / *couragous",
                    "一旦删掉护航字母 e，c 与 g 直接贴上 a/o，按拼读规则就会变成硬音 /k/ 与 /ɡ/。",
                    "Courageous nurses kept the emergency ward manageable and achieved noticeable progress.",
                    "courageous（留 e 接 -ous）、manageable（留 e 接 -able）、noticeable（留 e 接 -able）三位一体护住软音。",
                    [
                        ("Courageous", "subject", "-ge + -ous 留 e 保 /dʒ/"),
                        ("manageable", "object", "-ge + -able 留 e 保 /dʒ/"),
                        ("noticeable", "object", "-ce + -able 留 e 保 /s/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_04",
                    "为什么 notice 与 manage 添加元音开头后缀 -able 时必须保留词尾 -e，而 use 与 move 添加 -able 时却常规去掉 -e？",
                    "c 和 g 在后元音 a 前必须靠保留 e 才能维持软音 /s/ 与 /dʒ/",
                    [
                        (
                            "双音节动词添加 -able 一律保留词尾 e，单音节动词添加 -able 一律删去词尾 e",
                            "change 是单音节词照样必须留 e 拼成 changeable，音节数并非决定因素。",
                            "silent_letter",
                        ),
                        (
                            "-able 在拉丁构词法中视作半辅音后缀，只有末尾含鼻音或擦音的动词才允许去 e",
                            "-able 是标准的元音字母 a 开头后缀，普通静音 -e 动词默认去 e，仅软音 c/g 例外。",
                            "silent_letter",
                        ),
                        (
                            "保留 e 是为了改变单词主重音位置，让形容词的重音统一后移到倒数第二个音节",
                            "-able 属于中性不吸重音后缀，noticeable 与 manageable 的主重音完全不发生移动。",
                            "core:spelling_sp01",
                        ),
                    ],
                    "c/g 遇 a 默认发硬音 /k/、/ɡ/，必须留 e 隔开才能保住软音；s/v 无此软硬音分化故常规去 e。",
                    speak_text="Courageous nurses kept the ward manageable and made noticeable improvements.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _gap_derivation(
                "sp01_s3_d1",
                "locate",
                "cvc_stressed",
                ["double_consonant", "core:spelling_sp01"],
                "单音节重读 CVC 双写推导（stop + -ed）",
                "The tram ____ smoothly outside the museum entrance. (derive past tense from: stop)",
                "stopped",
                "stop 为单音节重读 CVC 闭音节动词，接元音后缀 -ed 必须双写尾辅音 p -> stopped。",
            ),
            _gap_derivation(
                "sp01_s3_d2",
                "discriminate",
                "cvc_stressed",
                ["double_consonant", "core:spelling_sp01"],
                "非末音节重读防过度双写（develop + -ed）",
                "Researchers ____ a drought-resistant grain variety for dry regions. (derive past tense from: develop)",
                "developed",
                "develop /dɪˈveləp/ 重音在第二音节而非末尾音节，加 -ed 绝不双写 p -> developed。",
            ),
            _cloze(
                "sp01_s3_d3",
                "transform",
                "cvc_stressed",
                ["double_consonant", "core:spelling_sp01"],
                "末音节重读双音节动词加 -ing：按闭音节双写铁律拼出整词。",
                "Heavy snow fell at the ",
                "beginning",
                " of the winter semester.",
            ),
            _gap_derivation(
                "sp01_s3_d4",
                "locate",
                "silent_e_drop",
                ["silent_letter", "core:spelling_sp01"],
                "静音 -e 高频去 e 特例（argue + -ment）",
                "The historian supported her ____ with archival letters. (derive -ment noun from: argue)",
                "argument",
                "argue 加辅音后缀 -ment 属于最高频去 e 特例 -> argument（切勿保留 e）。",
            ),
            _gap_derivation(
                "sp01_s3_d5",
                "discriminate",
                "silent_e_drop",
                ["silent_letter", "core:spelling_sp01"],
                "元音后静音 -e 去 e 特例（true + -ly）",
                "Clean drinking water made a ____ lasting difference to village health. (derive -ly adverb from: true)",
                "truly",
                "true 词尾带 -ue，加副词后缀 -ly 必须去掉静音 e -> truly。",
            ),
            _gap_derivation(
                "sp01_s3_d6",
                "locate",
                "soft_ce_ge",
                ["silent_letter", "core:spelling_sp01"],
                "软音 -ce 护航留 -e 推导（notice + -able）",
                "Insulation upgrades brought a ____ drop in heating bills. (derive -able adjective from: notice)",
                "noticeable",
                "notice 以软音 -ce /s/ 结尾，接后元音后缀 -able 必须保留 e -> noticeable。",
            ),
            _gap_derivation(
                "sp01_s3_d7",
                "transform",
                "soft_ce_ge",
                ["silent_letter", "core:spelling_sp01"],
                "软音 -ge 接 -ous 留 -e 推导（courage + -ous）",
                "Volunteers made a ____ effort to rescue stranded wildlife. (derive -ous adjective from: courage)",
                "courageous",
                "courage 以软音 -ge /dʒ/ 结尾，接后元音后缀 -ous 必须保留 e -> courageous。",
            ),
            _cloze(
                "sp01_s3_d8",
                "transform",
                "soft_ce_ge",
                ["silent_letter", "core:spelling_sp01"],
                "词尾软音 -ge 接后元音后缀 -able：务必保留护航静音字母。",
                "Weekly milestones kept the engineering project ",
                "manageable",
                " for small teams.",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _cloze(
                "sp01_s4_d1",
                "transfer",
                "cvc_stressed",
                ["double_consonant", "core:spelling_sp01"],
                "听清末音节重读动词过去式，按闭音节双写规则准确盲敲。",
                "The family doctor ",
                "referred",
                " the patient to an eye clinic.",
            ),
            _cloze(
                "sp01_s4_d2",
                "transfer",
                "silent_e_drop",
                ["silent_letter", "core:spelling_sp01"],
                "开音节静音 -e 动词加 -ing：去掉词尾 e，严禁误双写中间单辅音。",
                "Finalists spent three evenings ",
                "writing",
                " their executive summaries.",
            ),
            _dictation(
                "sp01_s4_d3",
                "transfer",
                "soft_ce_ge",
                ["double_consonant", "silent_letter", "core:spelling_sp01"],
                "综合盲敲：检验首音节重读不双写与末音节重读双写的同句对比。",
                "Rural clinics benefited after a sudden shift occurred in funding.",
                "Rural clinics ____ after a sudden shift ____ in funding.",
                ["benefited", "occurred"],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:sp01_1",
                "cardType": "rule",
                "ruleTitleZh": "重读末音节 CVC 双写与非末重读单写分流铁律",
                "coreFormula": "末音节重读 CVC + 元音后缀 -> 双写 (stopped/occurred/referred/beginning) | 非末重读 -> 单写 (developed/benefited/offered)",
                "pitfallSummaryZh": "occurred / referred / beginning 必双写；developed / benefited / offered 绝不双写。",
                "remediationRoute": {
                    "unitId": "SP01",
                    "atomId": "atom:clinic:spelling_sp01",
                    "stageIndex": 2,
                    "sliceId": "sp01_sl1_cvc",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP01&stage=2",
                    "labelZh": "回看 SP01 重读 CVC 双写推导切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_01",
                        "为动词 occur 添加名词后缀 -ence 或过去式后缀 -ed 时，正确的词尾处理机制是？",
                        "因主重音落在末音节且接元音后缀，必须双写尾辅音 r",
                        [
                            (
                                "因词根包含两个音节且首字母为元音，保持单写尾辅音 r",
                                "音节总数与首字母是否元音无关紧要，末音节重读接元音后缀就必须双写 r。",
                                "double_consonant",
                            ),
                            (
                                "因字母 r 属于半元音流音字母，在任何后缀前都禁止双写",
                                "末音节重读的 -cur/-fer（如 occur/refer）接元音后缀时必须双写 rr。",
                                "double_consonant",
                            ),
                            (
                                "只有添加 -ing 时才双写 r，添加 -ed 或 -ence 时一律保持单 r",
                                "-ed、-ing、-ence 均以元音字母开头，触发完全相同的末音节重读双写规则。",
                                "double_consonant",
                            ),
                        ],
                        "occur /əˈkɜː/ 末音节重读，接元音开头后缀统一双写 rr，生成 occurred 与 occurrence。",
                        example_sentence="A brief delay occurred before the morning train departed.",
                        example_zh="早班火车发车前出现了短暂延误。",
                        speak_text="A brief delay occurred before the morning train departed.",
                    ),
                    make_variant(
                        "sp_var_02",
                        "下列四组动词中，添加过去式后缀 -ed 时两个词都保持单辅音（绝不双写词尾辅音）的是？",
                        "develop 与 benefit",
                        [
                            (
                                "stop 与 permit",
                                "stop 为单音节闭音节词、permit 为末音节重读词，加 -ed 都必须双写尾辅音。",
                                "double_consonant",
                            ),
                            (
                                "refer 与 prefer",
                                "refer 与 prefer 的主重音均落在末尾 /-ˈfɜː/，接 -ed 必须双写为 referred 与 preferred。",
                                "double_consonant",
                            ),
                            (
                                "regret 与 transfer",
                                "regret 与动词 transfer 末音节重读时接 -ed 均需分别双写尾辅音 t 与 r。",
                                "double_consonant",
                            ),
                        ],
                        "develop /dɪˈveləp/ 与 benefit /ˈbenɪfɪt/ 重音均不在末尾音节，加 -ed 严格单写为 developed 与 benefited。",
                        example_sentence="Commuters benefited from the newly developed metro line.",
                        example_zh="通勤者受益于新开发的地铁线路。",
                        speak_text="Commuters benefited from the newly developed metro line.",
                    ),
                    make_variant(
                        "sp_var_03",
                        "为什么单音节开音节动词 write 添加 -ing 时拼作单 t 的 writing，而 begin 添加 -ing 却拼作双 n 的 beginning？",
                        "write 带静音 e 去 e 不双写，begin 末拍闭音节重读必双写",
                        [
                            (
                                "英语正字法规定清塞音字母 t 永远不双写，而鼻音字母 n 遇到 -ing 永远双写",
                                "单音节闭音节词 sit -> sitting 必双写 t，open -> opening 绝不双写 n，字母种类不是原因。",
                                "double_consonant",
                            ),
                            (
                                "write 属于不规则强变化动词禁止双写，begin 属于规则弱变化动词必须双写",
                                "begin 同样是不规则强变化动词（began/begun），现在分词是否双写只看开闭音节与重音。",
                                "core:spelling_sp01",
                            ),
                            (
                                "单音节词加 -ing 一律保持单辅音，双音节词加 -ing 一律双写末尾辅音字母",
                                "单音节闭音节 stop -> stopping 必双写，双音节首重音 offer -> offering 不双写。",
                                "double_consonant",
                            ),
                        ],
                        "write 原为 VCe 开音节（/aɪ/），去 e 后若双写 tt 会误标为短音 /ɪ/；begin 末拍闭音节短音 /ɪ/ 必双写 nn。",
                        example_sentence="Students began writing field notes at the beginning of the tour.",
                        example_zh="学生们在考察伊始就开始撰写田野笔记。",
                        speak_text="Students began writing field notes at the beginning of the tour.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:sp01_2",
                "cardType": "rule",
                "ruleTitleZh": "词尾静音 -e 去留与软音 -ce/-ge 护航矩阵",
                "coreFormula": "-e + 元音后缀 -> 去 e (writing) | -ce/-ge + -able/-ous -> 留 e 保软音 (manageable/noticeable/courageous) | argument/truly 特例去 e",
                "pitfallSummaryZh": "argument 与 truly 必去 e；manageable、noticeable、courageous 必留 e 护软音。",
                "remediationRoute": {
                    "unitId": "SP01",
                    "atomId": "atom:clinic:spelling_sp01",
                    "stageIndex": 2,
                    "sliceId": "sp01_sl3_soft_ce_ge",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP01&stage=2",
                    "labelZh": "回看 SP01 静音 -e 与软音护航切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_04",
                        "下列哪一组词根在添加 -able 或 -ous 后缀时，三个词都必须破例保留词尾静音字母 -e？",
                        "manage / notice / courage",
                        [
                            (
                                "use / move / believe",
                                "use、move、believe 词尾辅音不涉及软硬音切换，加 -able 时全部按常规去掉 -e。",
                                "silent_letter",
                            ),
                            (
                                "value / desire / continue",
                                "valuable、desirable、continuous 的词尾无需靠 e 维持软音，派生时一律去掉 -e。",
                                "silent_letter",
                            ),
                            (
                                "fame / nerve / continue",
                                "famous、nervous、continuous 接 -ous 时全部遵循元音后缀常规去 -e 法则。",
                                "silent_letter",
                            ),
                        ],
                        "manage、notice、courage 以软音 -ge/-ce 结尾，接后元音 -able/-ous 必须留 e 拼为 manageable、noticeable、courageous。",
                        example_sentence="Noticeable teamwork kept every stage of the rescue manageable.",
                        example_zh="显著的团队协作让救援的每个阶段都保持在可控范围内。",
                        speak_text="Noticeable teamwork kept every stage of the rescue manageable.",
                    ),
                    make_variant(
                        "sp_var_05",
                        "当词根 argue 添加 -ment、形容词 true 添加 -ly 时，词尾静音字母 -e 遵循哪条正字规范？",
                        "因静音 e 紧跟在其他元音字母后，两个词接辅音后缀时都必须破例删去 e",
                        [
                            (
                                "因 -ment 与 -ly 均以辅音字母开头，两个词都必须完整保留原有的词尾字母 e",
                                "忽略了 -ue 词尾的高频去 e 特例，保留 e 会造出学术写作最常见的拼写错词。",
                                "silent_letter",
                            ),
                            (
                                "删去词尾字母 e 后，还必须将前面的辅音字母 g 与 r 双写以补偿音节长度",
                                "argue 与 true 去 e 后直接接后缀得 argument 与 truly，严禁无故双写前导辅音。",
                                "double_consonant",
                            ),
                            (
                                "只有副词后缀 -ly 要求删去 e，名词后缀 -ment 前必须保留全部词根元音字母",
                                "argue + -ment -> argument 恰恰是辅音后缀 -ment 中最核心的必考去 e 特例。",
                                "silent_letter",
                            ),
                        ],
                        "元音字母 u 后紧跟静音 e 时（-ue），加 -ment / -ly 形成必背去 e 特例：argument 与 truly。",
                        example_sentence="Her keynote speech offered a truly persuasive argument.",
                        example_zh="她的主旨演讲提出了极具说服力的论点。",
                        speak_text="Her keynote speech offered a truly persuasive argument.",
                    ),
                    make_variant(
                        "sp_var_06",
                        "对比 judge -> judgment/judgement 与 courage -> courageous，为什么后者在任何标准英语拼写中都绝不允许删去 e？",
                        "后缀 -ous 以 o 开头，删去 e 会迫使 g 退化为硬音 /ɡ/",
                        [
                            (
                                "因为形容词后缀的拼写规则永远严于名词后缀，所有形容词派生都禁止删减字母",
                                "fame -> famous、nerve -> nervous 都是形容词派生，却全部常规删去了词尾静音 e。",
                                "silent_letter",
                            ),
                            (
                                "因为 courage 源自希腊语词根，希腊语借词在英语中添加后缀时禁止改动词尾",
                                "courage 源自古法语与拉丁语 cor（心），保留 e 纯粹是英语软音 /dʒ/ 的正字法需要。",
                                "core:spelling_sp01",
                            ),
                            (
                                "因为保留 e 才能让后缀 -ous 吸引主重音，使单词读作三音节尾重音结构",
                                "courageous 的主重音原本就在第二音节 /-ˈreɪ-/，留 e 的唯一作用是维持 g 发 /dʒ/。",
                                "core:spelling_sp01",
                            ),
                        ],
                        "g 在后元音 o 前默认读硬音 /ɡ/（如 go），所以 courageous 绝对不能丢掉护航软音 /dʒ/ 的字母 e。",
                        example_sentence="The crew made a courageous attempt to repair the damaged sail.",
                        example_zh="船员们勇敢地尝试修复受损的船帆。",
                        speak_text="The crew made a courageous attempt to repair the damaged sail.",
                    ),
                ],
            },
        ],
    },
}
# Fix Stage 2 Slice 2 rightSentence & highlights cleanly before export verification
UNIT_SP01["stage2Mechanism"]["slices"][1]["contrastivePair"] = _pair(
    "*writting / *arguement / *truely / *achievment",
    "write 本是开音节长音，去 e 后双写 t 会把读音毁成短音；argument 与 truly 多写 e 则是全球高频失误。",
    "While writing her report, she built a truly compelling argument about safety achievements.",
    "writing（去 e 单 t）、truly 与 argument（必背去 e 特例）、achievements（辅音后缀 -ment 留 e）。",
    [
        ("writing", "verb", "去 e 单写 t"),
        ("truly", "object", "-ue + -ly 去 e 特例"),
        ("argument", "object", "argue + -ment 去 e 特例"),
        ("achievements", "object", "辅音后缀 -ment 留 e"),
    ],
)


# =============================================================================
# SP02: 拉丁前缀辅音同化与双辅音边界（ad-/in-/com-/sub-）
# =============================================================================

UNIT_SP02: Dict[str, Any] = {
    "unitId": "SP02",
    "atomId": "atom:clinic:spelling_sp02",
    "domain": "clinic",
    "courseGroup": "l2_spelling_course",
    "trackScope": "l2_shared",
    "order": 8,
    "code": "SP02",
    "titleZh": "拉丁前缀辅音同化与双辅音边界（ad-/in-/com-/sub-）",
    "subtitleZh": "看透前缀与词根撞车时的“变色龙同化”机制，一次根治双写漏字母与过度双写顽疾",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 accommodate 有两个 c 和两个 m，而 recommend 却只有一个 c 和两个 m？",
        "scenarioContextZh": "英语长词里的双辅音绝大多数不是无序堆砌，而是“闭音节前缀尾辅音被词根首辅音同化”留下的精准接缝（1 + 1 = 2）！",
        "contrastivePair": _pair(
            "*accomodate / *reccommend / *dissappear / *irrelavant",
            "看不见前缀与词根的分界线，就会在双层同化词里漏写字母，又在单前缀词里胡乱多写字母。",
            "We recommend booking early so the venue can accommodate every colleague.",
            "recommend = re-（开元音前缀不双写）+ com- + mend（单 c 双 m）；accommodate = ad-(->ac-) + com- + mod（双 c 双 m）！",
            [
                ("recommend", "verb", "re- + com + mend 单 c 双 m"),
                ("accommodate", "verb", "ac- + com + mod 双 c 双 m"),
                ("colleague", "object", "col-(com-) + league 双 l"),
            ],
        ),
        "cognitiveInsightZh": "先切前缀再数辅音：拉丁闭音节前缀（ad-/in-/com-/sub-）撞上词根首辅音会同化成双辅音；开元音前缀（re-/de-/pro-）后面绝不无故双写词根首字母！",
        "entryQuickCheck": make_quick_check(
            "sp_qc_05",
            "从构词接缝拆解，为什么 accommodate 含有双 c 与双 m，而 recommend 却是单 c 与双 m？",
            "前者由闭音节前缀 ad- 同化接 com-，后者由开元音前缀 re- 直连 com-",
            [
                (
                    "前者首音节承受主重音故首尾辅音均需双写，后者首音节弱读故只需双写中间鼻音",
                    "两个词的首音节均为弱读音节（/əˈkɒm-/ 与 /ˌrekəˈmend/），双辅音源于前缀接缝而非重音双写。",
                    "double_consonant",
                ),
                (
                    "英语规定凡是四音节动词都必须包含两组双辅音，三音节动词最多只能保留一组双辅音",
                    "音节数量与双辅音组数毫无绑定关系，如四音节词 accelerate 仅有一组由 ad- 同化来的双 c。",
                    "core:prefix_assimilation",
                ),
                (
                    "accommodate 源自希腊语复合词保留双 c，recommend 经过法语借入时删去了第二个 c",
                    "两词均源自拉丁语前缀构词：ad- + commodare 与 re- + commendare，接缝辅音数100%忠于前缀结构。",
                    "core:prefix_assimilation",
                ),
            ],
            "拆开前缀立见分晓：ac- + com- + mod-ate（两道辅音接缝 -> cc + mm）；re- + com- + mend（仅一道接缝 -> 单 c + mm）。",
            speak_text="We recommend hostels that can accommodate large student groups.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "sp02_sl1_ad_assim",
                "branchTag": "ad_assimilation",
                "badge": "前缀同化 1",
                "headlineZh": "趋向前缀 ad- 的变色龙同化：遇 c/p/r/s/t 变为 ac-/ap-/ar-/as-/at-",
                "explanationZh": "拉丁前缀 ad-（表“朝向、加强”）遇到清辅音或响音开头的词根时，尾字母 d 逆向同化为词根首字母，拼出整齐的双辅音：accommodate, accelerate, approach, appreciate, arrest, assign。",
                "formulaText": "ad + celer -> accelerate | ad + proach -> approach | ad + preci -> appreciate | ad + rest -> arrest | ad + sign -> assign",
                "contrastivePair": _pair(
                    "*acelerate / *aproach / *apreciate / *asign",
                    "把 ad- 弱读首音节 /ə/ 听成单个字母 a-，就会漏掉被同化出来的第一个辅音字母。",
                    "Commuters appreciate policies that accelerate rail upgrades as winter approaches.",
                    "appreciate（ad+preci -> pp）、accelerate（ad+celer -> cc）、approaches（ad+proach -> pp）全是 ad- 同化产物。",
                    [
                        ("appreciate", "verb", "ad- + preci -> 双 p"),
                        ("accelerate", "verb", "ad- + celer -> 双 c"),
                        ("approaches", "verb", "ad- + proach -> 双 p"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_06",
                    "下列哪一组学术高频动词的词首双辅音，全部源自拉丁趋向前缀 ad- 与词根首字母的逆向同化？",
                    "accelerate / appreciate / assign",
                    [
                        (
                            "recommend / reflect / recover",
                            "这一组全部以开元音前缀 re-（再、回）开头，词根首辅音均为单写，不存在 ad- 同化。",
                            "core:prefix_assimilation",
                        ),
                        (
                            "collaborate / correspond / collect",
                            "这一组词首的 col-/cor- 源自前缀 com-（共同）与 l/r 的同化，而非趋向前缀 ad-。",
                            "core:prefix_assimilation",
                        ),
                        (
                            "immigrate / illustrate / irrigate",
                            "这一组词首的 im-/il-/ir- 源自空间前缀 in-（向内）的唇音与流音同化。",
                            "core:prefix_assimilation",
                        ),
                    ],
                    "ad- 遇 c/p/s 分别同化为 ac-（accelerate）、ap-（appreciate）、as-（assign），首音节读 /ə/ 却必写双辅音。",
                    speak_text="Tutors assign group tasks and appreciate steady weekly progress.",
                ),
            },
            {
                "sliceId": "sp02_sl2_in_com_sub",
                "branchTag": "in_com_sub_assimilation",
                "badge": "前缀同化 2",
                "headlineZh": "三大闭音节前缀矩阵：in- -> im-/il-/ir-，com- -> col-/cor-，sub- -> sup-/suc-",
                "explanationZh": "① in-（否定或向内）遇 m/p 变 im-（immigrate），遇 l 变 il-（illegal），遇 r 变 ir-（irregular, irrelevant）；② com-（共同）遇 l/r/m 得 collaborate, colleague, correspond, committee（双 m + 双 t + 双 e）；③ sub-（在下/次级）遇 p/c 得 suppress, succeed。",
                "formulaText": "in+relevant -> irrelevant | com+labor -> collaborate | com+mit+ee -> committee | sub+ceed -> succeed | sub+press -> suppress",
                "contrastivePair": _pair(
                    "*irelevant / *colaborate / *comitee / *suceed",
                    "漏算前缀本身的尾辅音（ir+r=rr, col+l=ll, suc+c=cc），会把双辅音接缝砍成残缺单辅音。",
                    "The committee helped colleagues collaborate closely and succeed in suppressing irrelevant noise.",
                    "committee（mm+tt+ee）、colleagues & collaborate（col+l=ll）、succeed（suc+c=cc）、suppressing（sup+p=pp）、irrelevant（ir+r=rr）。",
                    [
                        ("committee", "subject", "com+mit+ee 双m双t双e"),
                        ("collaborate", "verb", "com- -> col- + labor 双l"),
                        ("succeed", "verb", "sub- -> suc- + ceed 双c"),
                        ("irrelevant", "object", "in- -> ir- + relevant 双r"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_07",
                    "当否定或空间前缀 in- 分别嫁接到以 m、l、r 开头的词根（如 migrate、legal、relevant）时，正字法遵循什么规律？",
                    "前缀尾字母 n 完全同化为词根首辅音，拼出双 m、双 l 与双 r 的接缝",
                    [
                        (
                            "前缀 in- 始终保持拼写不变，直接拼在 m、l、r 词根前构成单辅音接缝",
                            "在拉丁借词正字法中，in- 遇唇音 m/b/p 及流音 l/r 必须发生辅音同化，不能保留 n。",
                            "core:prefix_assimilation",
                        ),
                        (
                            "前缀尾字母 n 直接脱落消失，同时只保留词根原有的单个首辅音字母",
                            "同化是“变身”而非“消失”：ir- + relevant 必须保留两个 r（irrelevant），漏写一个即判错。",
                            "double_consonant",
                        ),
                        (
                            "只有表示“向内”空间义时才发生同化，表示“否定”义时一律保留原始前缀 un-",
                            "illegal、irregular、irrelevant 均表否定含义，照样严格执行 in- -> il-/ir- 双辅音同化。",
                            "core:prefix_assimilation",
                        ),
                    ],
                    "in- 的尾鼻音 n 遇 m/l/r 发生完全同化（1 + 1 = 2）：immigrate（mm）、illegal（ll）、irregular/irrelevant（rr）。",
                    speak_text="The committee excluded irrelevant figures after consulting a legal colleague.",
                ),
            },
            {
                "sliceId": "sp02_sl3_single_prefix",
                "branchTag": "non_assimilated_boundary",
                "badge": "防过度双写 3",
                "headlineZh": "非同化边界防伪：开元音前缀（re-/pro-/de-）与完整前缀 dis- 绝不乱双写！",
                "explanationZh": "看准哪些前缀没有尾辅音可供同化：① re- + commend -> recommend（单 c 双 m）；② pro- + fess + -or -> professor（单 f 双 s，fess 自身带双 s）；③ dis- + ap- + pear -> disappear（dis- 接元音 a 仅单 s，内层 ad->ap + pear 才是双 p！）。",
                "formulaText": "re + com + mend -> recommend（单 c 双 m） | pro + fess + or -> professor（单 f 双 s） | dis + ap + pear -> disappear（单 s 双 p）",
                "contrastivePair": _pair(
                    "*reccommend / *proffessor / *dissappear / *dissappoint",
                    "受双辅音词视觉干扰，把本无尾辅音的 re-/pro- 或后接元音的 dis- 误写成双辅音，属于典型反向踩坑。",
                    "Our professor could not recommend a pesticide that makes wild bees disappear.",
                    "professor（pro- 单 f + fess 双 s）、recommend（re- 单 c + com-mend 双 m）、disappear（dis- 单 s + ap-pear 双 p）。",
                    [
                        ("professor", "subject", "pro- + fess 单 f 双 s"),
                        ("recommend", "verb", "re- + com + mend 单 c 双 m"),
                        ("disappear", "verb", "dis- + ap + pear 单 s 双 p"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_08",
                    "按双层前缀接缝逐层拆解动词 disappear（dis- + ad- + pear），其内部辅音单双写的正确结构是？",
                    "外层前缀 dis- 后接元音保留单 s，内层 ad- 同化为 ap- 与词根构成双 p",
                    [
                        (
                            "外层前缀 dis- 尾辅音双写为双 s，内层前缀与词根接缝处简化为单 p",
                            "appear 首字母是元音 a，dis- 接元音绝不双写 s；而 appear 本身含 ad->ap 同化来的双 p。",
                            "double_consonant",
                        ),
                        (
                            "外层 dis- 与内层 ap- 两道接缝同时触发辅音同化，因此必须写成双 s 与双 p",
                            "只有 dis- 后接 s 开头词根（如 dissatisfied）才会形成双 s，接 appear 只能是单 s。",
                            "double_consonant",
                        ),
                        (
                            "否定前缀添加后会抵消原词内部的同化规则，因此整词只保留单 s 与单 p",
                            "外层前缀绝不改变内层基词 appear 固有的双 p 正字结构。",
                            "core:prefix_assimilation",
                        ),
                    ],
                    "先掌握 appear（ap- + pear 双 p），再在最外层直接拼上完整前缀 dis- -> disappear（单 s 双 p）。",
                    speak_text="Morning mist began to disappear before the professor arrived.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _gap_derivation(
                "sp02_s3_d1",
                "locate",
                "ad_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "双层拉丁前缀同化推导（ad- + com- + mod + -ate）",
                "The renovated conference hall can ____ five hundred delegates. (build verb from: ad- + com- + mod + -ate)",
                "accommodate",
                "ad- 同化为 ac- 接 com- 再接 mod -> accommodate（牢记双 c + 双 m）。",
            ),
            _gap_derivation(
                "sp02_s3_d2",
                "transform",
                "ad_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "ad- 遇 p 同化整词推导（ad- + preci + -ate）",
                "Cyclists ____ wider bike lanes along busy river bridges. (build verb from: ad- + preci + -ate)",
                "appreciate",
                "趋向前缀 ad- 遇词根首字母 p 同化为 ap- -> appreciate（双 p）。",
            ),
            _cloze(
                "sp02_s3_d3",
                "transform",
                "ad_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "趋向前缀 ad- 遇清擦音 c 发生逆向同化：注意首音节弱读但必写双辅音。",
                "Higher temperatures can ",
                "accelerate",
                " soil moisture loss across dry plains.",
            ),
            _gap_derivation(
                "sp02_s3_d4",
                "locate",
                "in_com_sub_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "否定前缀 in- 遇流音 r 同化（in- + relevant）",
                "Editors removed three ____ anecdotes from the final chapter. (build negative adjective from: in- + relevant)",
                "irrelevant",
                "否定前缀 in- 在 r 开头词根前完全同化为 ir- -> irrelevant（双 r，后半段全为 e-e-a）。",
            ),
            _gap_derivation(
                "sp02_s3_d5",
                "transform",
                "in_com_sub_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "前缀 com- 遇流音 l 同化（com- + labor + -ate）",
                "Three universities ____ on deep-sea coral restoration every summer. (build verb from: com- + labor + -ate)",
                "collaborate",
                "共同前缀 com- 在 l 开头词根前同化为 col- -> collaborate（双 l）。",
            ),
            _cloze(
                "sp02_s3_d6",
                "transform",
                "in_com_sub_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "高频学术机构名词：注意 com- + mit + -ee 形成的三组双字母结构。",
                "The ethics ",
                "committee",
                " reviewed every hospital survey protocol.",
            ),
            _gap_derivation(
                "sp02_s3_d7",
                "discriminate",
                "non_assimilated_boundary",
                ["double_consonant", "core:prefix_assimilation"],
                "开元音前缀 re- 防过度双写（re- + com- + mend）",
                "Paediatricians ____ outdoor play for healthy eyesight development. (build verb from: re- + com- + mend)",
                "recommend",
                "开元音前缀 re- 无尾辅音可同化，故单 c；内层 com- + mend 形成双 m -> recommend。",
            ),
            _gap_derivation(
                "sp02_s3_d8",
                "discriminate",
                "non_assimilated_boundary",
                ["double_consonant", "core:prefix_assimilation"],
                "双层前缀边界辨析（dis- + ap- + pear）",
                "Coastal marshes may ____ if sea walls block natural sediment. (build verb from: dis- + ap- + pear)",
                "disappear",
                "外层 dis- 接元音 a 保留单 s；内层 ad->ap + pear 保留双 p -> disappear。",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _cloze(
                "sp02_s4_d1",
                "transfer",
                "in_com_sub_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "前缀 com- 遇 r 开头词根同化为 cor-：盲敲完整的学术动词原形。",
                "Tree-ring records closely ",
                "correspond",
                " with historical rainfall logs.",
            ),
            _cloze(
                "sp02_s4_d2",
                "transfer",
                "in_com_sub_assimilation",
                ["double_consonant", "core:prefix_assimilation"],
                "前缀 sub- 遇 c 开头词根同化为 suc-：注意双 c 与双 e 组合。",
                "Clear safety rules helped the harbour project ",
                "succeed",
                " ahead of schedule.",
            ),
            _dictation(
                "sp02_s4_d3",
                "transfer",
                "non_assimilated_boundary",
                ["double_consonant", "core:prefix_assimilation"],
                "同句终极对决：准确区分开元音前缀单 c 双 m 与双层同化双 c 双 m。",
                "We recommend hostels that can accommodate forty visiting scholars.",
                "We ____ hostels that can ____ forty visiting scholars.",
                ["recommend", "accommodate"],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:sp02_1",
                "cardType": "rule",
                "ruleTitleZh": "拉丁闭音节前缀（ad-/in-/com-/sub-）逆向辅音同化矩阵",
                "coreFormula": "ad->ac/ap/ar/as/at (accommodate/appreciate/assign) | in->im/il/ir (immigrate/illegal/irrelevant) | com->col/cor (collaborate/correspond) | sub->sup/suc (suppress/succeed)",
                "pitfallSummaryZh": "弱读首音节 /ə/ 或 /ɪ/ 后面的双辅音是“同化前缀尾字母 + 词根首字母”（1+1=2），绝不可漏写。",
                "remediationRoute": {
                    "unitId": "SP02",
                    "atomId": "atom:clinic:spelling_sp02",
                    "stageIndex": 2,
                    "sliceId": "sp02_sl1_ad_assim",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP02&stage=2",
                    "labelZh": "回看 SP02 拉丁前缀辅音同化切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_07",
                        "下列哪一组高频词中的双辅音，分别对应 sub- 同化、com- 同化与 in- 同化三种机制？",
                        "suppress / colleague / irregular",
                        [
                            (
                                "support / recommend / articulate",
                                "recommend 首前缀为开元音 re-（单 c），articulate 不含 in- 否定或空间前缀同化。",
                                "core:prefix_assimilation",
                            ),
                            (
                                "submit / ordinary / relevant",
                                "submit 未发生 b->m 同化，ordinary 与 relevant 均不含前缀同化双辅音接缝。",
                                "core:prefix_assimilation",
                            ),
                            (
                                "suspect / professor / logical",
                                "suspect 与 logical 不含双辅音接缝，professor 的双 s 来自词根 fess 而非前缀同化。",
                                "core:prefix_assimilation",
                            ),
                        ],
                        "sub+press -> suppress（pp），com+league -> colleague（ll），in+regular -> irregular（rr）。",
                        example_sentence="My colleague spotted an irregular pattern in the sensor data.",
                        example_zh="我的同事在传感器数据中发现了一个不规则模式。",
                        speak_text="My colleague spotted an irregular pattern in the sensor data.",
                    ),
                    make_variant(
                        "sp_var_08",
                        "为什么动词 arrest、assign 与 approach 的首音节都只发一个弱读央元音 /ə/，拼写上却必须双写 r、s、p？",
                        "词首字母 a 实为拉丁前缀 ad-，其尾字母 d 被词根首辅音 r/s/p 逆向同化",
                        [
                            (
                                "因为三个词的主重音落在第二音节，英语规定重音音节前的单辅音一律必须双写",
                                "around、aside、apart 主重音同样在第二音节，但前缀是古英语 a-（on），故全部单写辅音。",
                                "double_consonant",
                            ),
                            (
                                "为了在视觉上与单音节名词 rest、sign 及动词 poach 区分词性而人为加长拼写",
                                "双辅音完全源于历史构词法 ad- + rest / sign / proach，而非人为造出的词性区分符号。",
                                "core:prefix_assimilation",
                            ),
                            (
                                "因为首字母 a 属于短闭音节元音，后面不双写辅音就会在口语中被强行读作双元音 /eɪ/",
                                "非重读首音节本就弱化为 /ə/（如 ago、away、aware 全是单辅音），与闭音节护短音无关。",
                                "double_consonant",
                            ),
                        ],
                        "区别古英语 a-（around/aware 单辅音）与拉丁前缀 ad-（arrest/assign/approach 双辅音）是拼写高阶分水岭。",
                        example_sentence="Wardens assign patrol teams as the storm approaches the coast.",
                        example_zh="随着风暴逼近海岸，管理员指派了巡逻小组。",
                        speak_text="Wardens assign patrol teams as the storm approaches the coast.",
                    ),
                    make_variant(
                        "sp_var_09",
                        "对比动词 immigrate（移入）与 emigrate（移出），为什么前者是双 m 而后者却是单 m？",
                        "前者前缀 in- 同化为 im- 得双 m，后者开元音前缀 e- 得单 m",
                        [
                            (
                                "前者首音节为重读闭音节必须双写 m，后者首音节为弱读开音节故只能单写 m",
                                "immigrate 与 emigrate 的主重音都在第一音节（/ˈɪmɪɡreɪt/ 与 /ˈemɪɡreɪt/），差异纯在前缀尾辅音。",
                                "double_consonant",
                            ),
                            (
                                "前者源自现代日耳曼语复合词，后者源自古典希腊语单根词，两套语系正字规则不同",
                                "两词共享同一个拉丁词根 migrare（迁移），仅前缀方向一内（in-）一外（e-/ex-）不同。",
                                "core:prefix_assimilation",
                            ),
                            (
                                "英语拼写规范禁止字母 e 后面连续出现两个相同鼻音字母，因此强制删去了一个 m",
                                "dilemma、emmet 等词在字母 e 后照常出现双 m，emigrate 单 m 纯因前缀是开元音 e-。",
                                "double_consonant",
                            ),
                        ],
                        "in- + migrate -> immigrate（im + m = 双 m）；e-（出自 ex-）+ migrate -> emigrate（e + m = 单 m）。",
                        example_sentence="Skilled engineers often immigrate to cities with strong research hubs.",
                        example_zh="技术娴熟的工程师常移居到科研中心实力雄厚的城市。",
                        speak_text="Skilled engineers often immigrate to cities with strong research hubs.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:sp02_2",
                "cardType": "rule",
                "ruleTitleZh": "非同化单辅音边界与多层复合词逐层拆解铁律",
                "coreFormula": "re- + com + mend -> recommend (单c双m) | pro- + fess + or -> professor (单f双s) | dis- + ap + pear -> disappear (单s双p) | com + mit + ee -> committee (双m双t双e)",
                "pitfallSummaryZh": "开元音前缀（re-/pro-/de-）后绝不双写词根首辅音；dis- 只有撞上 s 开头词根（dissatisfied）才出现双 s。",
                "remediationRoute": {
                    "unitId": "SP02",
                    "atomId": "atom:clinic:spelling_sp02",
                    "stageIndex": 2,
                    "sliceId": "sp02_sl3_single_prefix",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP02&stage=2",
                    "labelZh": "回看 SP02 非同化单辅音边界切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_10",
                        "对比高频学术词 professor 与 committee 的内部双辅音分布，下列构词拆解完全准确的一项是？",
                        "professor 前缀 pro- 接 fess 为单 f 双 s，committee 含双 m 双 t",
                        [
                            (
                                "professor 因重音在第二音节需双写 f 单写 s，committee 仅双写 m 而保持单 t",
                                "pro- 无尾辅音绝不双写 f，fess 自身双 s；committee 词根 mit 加 -ee 必须双写 tt。",
                                "double_consonant",
                            ),
                            (
                                "两个词的首前缀 pro- 与 com- 都在接缝处触发同化，因此首辅音均须写成双 f 与双 m",
                                "pro- 以元音字母 o 结尾，根本没有尾辅音可以同化，写成双 f 属于典型过度双写。",
                                "double_consonant",
                            ),
                            (
                                "professor 保留双 f 与双 s 两处双辅音，committee 保留双 m 与单 t 单 e 结尾",
                                "既把 professor 误加了冗余 f，又把 committee 漏掉了重读闭音节双 t 和受动后缀 -ee。",
                                "double_consonant",
                            ),
                        ],
                        "pro- + fess + -or -> professor（单 f 双 s）；com- + mit（重读 CVC 双写 t）+ -ee -> committee（mm + tt + ee）。",
                        example_sentence="The professor chaired a special committee on renewable energy.",
                        example_zh="这位教授主持了一个可再生能源特别委员会。",
                        speak_text="The professor chaired a special committee on renewable energy.",
                    ),
                    make_variant(
                        "sp_var_11",
                        "为什么 dissatisfied（不满意的）里面必须写双 s，而 disappear（消失）与 disappoint（使失望）里却只能写单 s？",
                        "前缀同为单 s 的 dis-，仅当词根本身以 s 开头（satisfied）时才拼合出双 s",
                        [
                            (
                                "dissatisfied 使用的是加强型双写前缀 diss-，而后两个动词使用的是弱化单前缀 dis-",
                                "英语构词中并不存在独立的 *diss- 否定前缀，双 s 纯粹是 dis- + satisfied 首尾相接。",
                                "double_consonant",
                            ),
                            (
                                "形容词添加否定前缀时一律双写接缝辅音，动词添加否定前缀时一律简化为单辅音",
                                "动词 dissolve（dis+solve）照样是双 s，形容词 dishonest（dis+honest）照样是单 s，与词性无关。",
                                "core:prefix_assimilation",
                            ),
                            (
                                "因为 appear 与 appoint 内部已经有一组双 p，英语单词禁止同时出现两组双辅音",
                                "accommodate（cc+mm）、committee（mm+tt）都有多组双辅音，英语绝无“限用一组双辅音”的禁令。",
                                "double_consonant",
                            ),
                        ],
                        "死锁前缀本体 `dis-`：dis + satisfied -> 双 s；dis + appear -> 单 s 双 p；dis + appoint -> 单 s 双 p。",
                        example_sentence="Guests felt dissatisfied when the shuttle bus seemed to disappear.",
                        example_zh="当接驳巴士似乎不见踪影时，客人们感到不满。",
                        speak_text="Guests felt dissatisfied when the shuttle bus seemed to disappear.",
                    ),
                    make_variant(
                        "sp_var_12",
                        "在拼写高频词 necessary（必要的）与 occasion（场合）时，如何用构词结构锁死 c 与 s 的单双写顺序？",
                        "necessary 是前单 c 后双 s，occasion 是前双 c 后单 s",
                        [
                            (
                                "两个词都源自拉丁前缀同化，因此前半段一律写双 c，后半段一律写双 s",
                                "necessary 首音节 ne- 是否定词素而非 ob-/ad- 同化前缀，写成双 c 直接判拼写错。",
                                "double_consonant",
                            ),
                            (
                                "necessary 是前双 c 后单 s，而 occasion 是前单 c 后双 s",
                                "把两个词的单双写位置完全记反：cess（行走/退让，同 access）必双 s，oc-（ob-同化）+ cas 必双 c。",
                                "double_consonant",
                            ),
                            (
                                "凡是处于重读音节前的字母 c 与 s 一律单写，处于重读音节后的字母一律双写",
                                "occasion 重音在第二音节 /əˈkeɪʒn/，恰恰在重音前由 ob- + cas 同化出双 c，重音后却是单 s。",
                                "double_consonant",
                            ),
                        ],
                        "词根锚定法：access / process / necessary 同享词根 `cess`（单 c 双 s）；ob->oc + cas -> occasion（双 c 单 s）。",
                        example_sentence="Formal attire is only necessary on a ceremonial occasion.",
                        example_zh="只有在礼仪场合才需要穿正式服装。",
                        speak_text="Formal attire is only necessary on a ceremonial occasion.",
                    ),
                ],
            },
        ],
    },
}


# =============================================================================
# SP03: 历史静音字母拆源与学术易混后缀（-ance/-ence, -able/-ible）
# =============================================================================

UNIT_SP03: Dict[str, Any] = {
    "unitId": "SP03",
    "atomId": "atom:clinic:spelling_sp03",
    "domain": "clinic",
    "courseGroup": "l2_spelling_course",
    "trackScope": "l2_shared",
    "order": 9,
    "code": "SP03",
    "titleZh": "历史静音字母拆源与学术易混后缀（-ance/-ence, -able/-ible）",
    "subtitleZh": "用同源显音词揪出隐身静音字母，用词根能产性彻底分流 -ance/-ence 与 -able/-ible",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": ["atom:clinic:spell_silent_suffix"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么听力里明明听不到 government 和 environment 里的 n，也听不出 independent 和 accessible 的后缀元音？",
        "scenarioContextZh": "英语保留了词源拼写，而口语快读把辅音丛省音、把非重读后缀全部压成同一个央元音 /ə/——靠耳朵硬猜必败，靠“拆回母词”百发百中！",
        "contrastivePair": _pair(
            "*goverment / *enviroment / *independant / *accessable",
            "按弱读听感硬拼，必然漏掉 -nm- 里的 n，并把 /əns/、/əbl/ 统统瞎蒙成 a。",
            "An independent audit urged the government to make green transport accessible and protect the environment.",
            "govern+ment 与 environ+ment 必带 n；independent 全程无 a；access（拉丁束缚系列 -cess）配 -ible！",
            [
                ("independent", "subject", "全 e 零 a（-ent/-ence）"),
                ("government", "object", "govern + -ment 必带 n"),
                ("accessible", "object", "-cess 词根配 -ible"),
                ("environment", "object", "environ + -ment 必带 n"),
            ],
        ),
        "cognitiveInsightZh": "静音字母看“母词/同源显音词”（govern->government, debit->debt, reception->receipt）；弱读后缀看“词根出身”（完整英语动词多配 -able，拉丁束缚词根多配 -ible）。",
        "entryQuickCheck": make_quick_check(
            "sp_qc_09",
            "为什么名词 government 与 environment 在后缀 -ment 前面都必须写出一个口语常弱化失音的字母 n？",
            "两词分别由基词 govern 与 environ 直接加后缀 -ment 构成",
            [
                (
                    "英语正字法规定凡是添加后缀 -ment 的多音节名词都必须在接缝处插入过渡鼻音 n",
                    "achieve -> achievement、develop -> development 接 -ment 时绝不插入 n，n 本就属于词根。",
                    "silent_letter",
                ),
                (
                    "为了标记前面的元音字母 e 与 o 发短音，必须补写鼻音字母 n 构成双鼻音闭音节",
                    "govern /ˈɡʌvn/ 与 environ /ɪnˈvaɪrən/ 原词词尾自带字母 n，并非派生时额外补写的符号。",
                    "silent_letter",
                ),
                (
                    "只有英式拼写保留这个历史字母 n，北美学术出版物早已将其简化为单鼻音 m",
                    "无论英式还是美式标准英语，漏写 government 或 environment 中的 n 均属严重拼写错误。",
                    "silent_letter",
                ),
            ],
            "拆回基词一秒锁定：govern（治理）+ -ment -> government；environ（环绕，对比 environs 郊区）+ -ment -> environment。",
            speak_text="The government launched new grants to protect the coastal environment.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "sp03_sl1_silent_origins",
                "branchTag": "etymological_silent",
                "badge": "词源显影 1",
                "headlineZh": "历史静音字母：召回“同源显音词”，隐身字母当场现形",
                "explanationZh": "别孤立死记静音字母，用同源词把隐身字母“照”出来：① debt <- debit（借记，b 发音！）；② subtle <- sub-（在下，b 留存）；③ receipt <- reception（接待/接收，p 发音！）；④ knowledge <- know + -ledge；⑤ colleague <- col- + league（尾 -ue 不发音）；⑥ Wednesday（Woden's day，先 d 后 n：Wed-nes-day）与 February（Febru-ary，首 r 绝不可漏！）。",
                "formulaText": "debit -> debt (静音 b) | sub -> subtle (静音 b) | reception -> receipt (静音 p) | Wed-nes-day | Feb-ru-ary",
                "contrastivePair": _pair(
                    "*det / *suttle / *receit / *Wensday / *Febuary",
                    "完全跟着口语省音拼写，会在雅思听力日期填空和账单场景里瞬间丢分。",
                    "On Wednesday in February, our colleague filed every receipt to clear the project debt.",
                    "Wednesday（d-n-e-s）、February（双 r）、colleague（尾 -ue）、receipt（静音 p）、debt（静音 b）。",
                    [
                        ("Wednesday", "object", "Wed-nes-day 含静音 d"),
                        ("February", "object", "Feb-ru-ary 含首 r"),
                        ("colleague", "subject", "col-league 尾 -ue"),
                        ("receipt", "object", "同源 reception 含静音 p"),
                        ("debt", "object", "同源 debit 含静音 b"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_10",
                    "借助拉丁同源词 debit（借记）与 reception（接收），可以精准锁定哪两个高频词里的历史静音字母？",
                    "锁定 debt 中的静音字母 b 与 receipt 中的静音字母 p",
                    [
                        (
                            "锁定 doubt 中的静音字母 t 与 concept 中的静音字母 c",
                            "doubt 与 concept 词尾的 t 以及其中的 c 在标准英语中均正常发音，并非静音字母。",
                            "silent_letter",
                        ),
                        (
                            "锁定 subtle 中的静音字母 l 与 colleague 中的静音字母 g",
                            "subtle 静音的是 b 而非 l（/ˈsʌtl/），colleague 中 g 发硬音 /ɡ/，静音的是末尾 -ue。",
                            "silent_letter",
                        ),
                        (
                            "锁定 knowledge 中的静音字母 d 与 February 中的第二个 r",
                            "knowledge 中 d 与 g 共同构成塞擦音 /dʒ/（静音的是首字母 k 與 w），February 易漏的是第一个 r。",
                            "silent_letter",
                        ),
                    ],
                    "debit 的 b 在 debt /det/ 中隐身；reception 的 p 在 receipt /rɪˈsiːt/ 中隐身——同源词联想永不漏写。",
                    speak_text="Keep every printed receipt until the subtle accounting debt is settled.",
                ),
            },
            {
                "sliceId": "sp03_sl2_ance_ence",
                "branchTag": "ance_vs_ence",
                "badge": "后缀分流 2",
                "headlineZh": "-ance vs -ence：-ate 家族与硬 c/g 走 -ance；-fer/-cur/-sist/-pend 与软 c/g 走 -ence",
                "explanationZh": "口语同读 /əns/，拼写看词根家族：① 走 `-ance`：动词可接 -ation 或完整本土感动词（appearance, performance, maintenance——注意 maintain 变 maintenance 时中间 ai 缩为单 e！）；② 走 `-ence`：拉丁词根 -cur/-fer/-sist/-pend（occurrence, reference, existence, independence——全程只有 e 没有 a！）。",
                "formulaText": "-ance: maintenance (maintain->mainten+ance), appearance, performance  |  -ence: occurrence (双r), existence, independence, reference (单r!)",
                "contrastivePair": _pair(
                    "*maintainance / *appearence / *independance / *occurence",
                    "把 maintain 原封不动塞进 *maintainance，或把 independence 末尾写成 a，是学术写作最高频失误。还要注意 refer -> reference 重音前移故单 r！",
                    "Regular maintenance improved turbine performance and reduced the occurrence of power cuts.",
                    "maintenance（mainten+ance）、performance（-ance）、occurrence（末重读词根双 r + -ence）。",
                    [
                        ("maintenance", "subject", "mainten + -ance"),
                        ("performance", "object", "perform + -ance"),
                        ("occurrence", "object", "occur 双 r + -ence"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_11",
                    "下列四组高频学术抽象名词中，哪一组三个词全部使用后缀 -ence（绝不使用 -ance）？",
                    "occurrence / existence / independence",
                    [
                        (
                            "maintenance / appearance / performance",
                            "这三个核心高频名词全部属于 -ance 阵营（特别注意 maintenance 词干元音缩减为 e 但后缀是 -ance）。",
                            "core:suffix_confusion",
                        ),
                        (
                            "attendance / relevance / significance",
                            "attend、relevant、significant（-ate 同源）对应的名词全部使用 a 开头的 -ance。",
                            "core:suffix_confusion",
                        ),
                        (
                            "assistance / guidance / tolerance",
                            "assist（虽含 -sist 但源自拉丁第一变位法 -are）、guide、tolerate 的名词全部使用 -ance。",
                            "core:suffix_confusion",
                        ),
                    ],
                    "-cur（occurrence）、exist（existence）、-pend（independence）以及 -fer（reference）铁定归属 -ence 家族。",
                    speak_text="Energy independence requires reliable grid maintenance and clear reference data.",
                ),
            },
            {
                "sliceId": "sp03_sl3_able_ible",
                "branchTag": "able_vs_ible",
                "badge": "后缀分流 3",
                "headlineZh": "-able vs -ible：完整独立动词 / -ation 家族配 -able；拉丁束缚词根与 -cess/-vis 配 -ible",
                "explanationZh": "口语同读 /əbl/，两步秒判：① 砍掉后缀若剩下完整独立英语动词（sustain -> sustainable, predict -> predictable）或辅音+y 变 i（rely -> reliable），或同族有 -ation（predict -> prediction/predictable, adapt -> adaptation -> adaptable），优先用能产后缀 `-able`；② 砍掉后缀剩下非独立拉丁束缚词根（vis- -> visible, elig- -> eligible, feas- -> feasible）或拉丁分词干 -cess/-ns（access -> accessible, responsible），用封闭后缀 `-ible`。",
                "formulaText": "-able（完整词干/能产）: sustainable, predictable, reliable  |  -ible（拉丁束缚根）: accessible, visible, eligible, feasible",
                "contrastivePair": _pair(
                    "*accessable / *visable / *eligable / *sustainible",
                    "混淆能产后缀 -able 与拉丁封闭后缀 -ible，会让议论文核心评价形容词集体破相。",
                    "Affordable rail passes made remote parks accessible and kept tourism sustainable.",
                    "accessible（拉丁 -cess 配 -ible）与 sustainable（完整动词 sustain 配 -able）同句精准分流。",
                    [
                        ("Affordable", "subject", "完整动词 afford + -able"),
                        ("accessible", "object", "-cess 词干 + -ible"),
                        ("sustainable", "object", "完整动词 sustain + -able"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_12",
                    "下列四组高频评价形容词中，哪一组三个词全部使用拉丁封闭后缀 -ible（绝不使用 -able）？",
                    "visible / eligible / feasible",
                    [
                        (
                            "sustainable / predictable / reliable",
                            "sustain 与 predict 为完整独立动词，rely 为 y->i 规则派生，三个词全部使用 -able。",
                            "core:suffix_confusion",
                        ),
                        (
                            "adaptable / remarkable / affordable",
                            "adapt、remark、afford 均为完整独立英语动词，一律使用现代能产后缀 -able。",
                            "core:suffix_confusion",
                        ),
                        (
                            "valuable / reasonable / renewable",
                            "value（去 e）、reason、renew 均为完整独立词干，全部归属 -able 阵营。",
                            "core:suffix_confusion",
                        ),
                    ],
                    "砍掉后缀只剩束缚拉丁根 vis-（看）、elig-（选）、feas-（做），三个词全部使用 -ible（连同 accessible）。",
                    speak_text="Only eligible applicants with a feasible research plan received funding.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _gap_derivation(
                "sp03_s3_d1",
                "locate",
                "etymological_silent",
                ["silent_letter", "core:spelling_sp03"],
                "基词留 n 派生推导（environ + -ment）",
                "Clean rivers are vital for a healthy urban ____. (derive -ment noun from: environ)",
                "environment",
                "基词 environ 自带尾字母 n，直接加 -ment -> environment（切忌漏掉 n）。",
            ),
            _gap_derivation(
                "sp03_s3_d2",
                "discriminate",
                "etymological_silent",
                ["silent_letter", "core:spelling_sp03"],
                "同源词显音锁静音字母（reception -> 账单收据名词）",
                "Passengers must keep their ____ to claim a ticket refund. (derive noun meaning proof of payment, cognate with: reception)",
                "receipt",
                "与 reception 同源（拉丁语 recipere），保留历史静音字母 p，且 c 后用 ei -> receipt。",
            ),
            _cloze(
                "sp03_s3_d3",
                "transform",
                "etymological_silent",
                ["silent_letter", "core:spelling_sp03"],
                "星期专有名词盲敲：首字母大写，牢记词源 Wed-nes-day 中的静音字母 d。",
                "The laboratory safety briefing takes place every ",
                "Wednesday",
                " morning.",
            ),
            _gap_derivation(
                "sp03_s3_d4",
                "locate",
                "ance_vs_ence",
                ["core:suffix_confusion", "core:spelling_sp03"],
                "词干元音缩减与 -ance 派生（maintain -> 抽象名词）",
                "Careful bridge ____ extends the lifespan of steel cables. (derive abstract noun from: maintain)",
                "maintenance",
                "maintain 派生名词时第二音节 ai 弱化缩减为单 e，后缀用 -ance -> maintenance。",
            ),
            _gap_derivation(
                "sp03_s3_d5",
                "discriminate",
                "ance_vs_ence",
                ["core:suffix_confusion", "core:spelling_sp03"],
                "全 e 零 a 学术名词推导（independent -> 抽象名词）",
                "Editorial ____ ensures that scientific journals remain objective. (derive abstract noun from: independent)",
                "independence",
                "independent 变名词把末尾 t 换为 ce -> independence（全词四个 e、零个 a）。",
            ),
            _cloze(
                "sp03_s3_d6",
                "transform",
                "ance_vs_ence",
                ["double_consonant", "core:suffix_confusion"],
                "重读末音节词根接 -ence：同时检验双写 r 与 -ence 后缀。",
                "Drought has become a regular ",
                "occurrence",
                " across several inland provinces.",
            ),
            _gap_derivation(
                "sp03_s3_d7",
                "locate",
                "able_vs_ible",
                ["core:suffix_confusion", "core:spelling_sp03"],
                "拉丁 -cess 词干配 -ible 推导（access -> 形容词）",
                "Audio guides made the exhibition ____ to visually impaired visitors. (derive adjective from: access)",
                "accessible",
                "拉丁分词干 access（双 c 双 s）属于 -ible 封闭家族 -> accessible。",
            ),
            _gap_derivation(
                "sp03_s3_d8",
                "transform",
                "able_vs_ible",
                ["core:suffix_confusion", "core:spelling_sp03"],
                "完整独立动词配 -able 推导（sustain -> 形容词）",
                "Timber harvested from replanted forests provides a ____ building material. (derive adjective from: sustain)",
                "sustainable",
                "sustain 为完整独立英语动词，直接加能产后缀 -able -> sustainable。",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _cloze(
                "sp03_s4_d1",
                "transfer",
                "etymological_silent",
                ["silent_letter", "core:spelling_sp03"],
                "月份专有名词盲敲：首字母大写，切勿漏掉 Feb-ru-ary 中的第一个 r。",
                "Scholarship interviews are held in ",
                "February",
                " at the main campus.",
            ),
            _cloze(
                "sp03_s4_d2",
                "transfer",
                "able_vs_ible",
                ["core:suffix_confusion", "core:spelling_sp03"],
                "拉丁束缚词根 feas-（可实行的）：选用正确的封闭形容词后缀盲敲整词。",
                "Independent engineers confirmed that solar heating was ",
                "feasible",
                " for northern schools.",
            ),
            _dictation(
                "sp03_s4_d3",
                "transfer",
                "etymological_silent",
                ["silent_letter", "core:spelling_sp03"],
                "综合盲敲：检验基词尾鼻音 n 保留规则与 know + -ledge 复合静音拼写。",
                "The government funded open courses to spread practical knowledge.",
                "The ____ funded open courses to spread practical ____.",
                ["government", "knowledge"],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:sp03_1",
                "cardType": "rule",
                "ruleTitleZh": "历史静音字母“拆回母词 / 同源显音词”锚定法",
                "coreFormula": "govern+ment | environ+ment | debit->debt(b) | sub->subtle(b) | reception->receipt(p) | know+ledge | col+league(-ue) | Wed-nes-day | Feb-ru-ary",
                "pitfallSummaryZh": "口语辅音丛省音绝不等于字母消失：government/environment 必带 n，Wednesday 必带 d，February 必带双 r。",
                "remediationRoute": {
                    "unitId": "SP03",
                    "atomId": "atom:clinic:spelling_sp03",
                    "stageIndex": 2,
                    "sliceId": "sp03_sl1_silent_origins",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP03&stage=2",
                    "labelZh": "回看 SP03 历史静音字母词源切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_13",
                        "下列四个高频词中，哪一组全部包含在标准口语中完全不发音、但书面拼写绝对不能漏掉的塞音字母（b、p 或 d）？",
                        "debt / subtle / receipt / Wednesday",
                        [
                            (
                                "habit / public / accept / Monday",
                                "habit、public、accept、Monday 中的塞音字母 b、p、d 在口语中全部清晰发音，无静音塞音。",
                                "silent_letter",
                            ),
                            (
                                "obtain / subject / rapid / Thursday",
                                "obtain 与 subject 中的 b、rapid 与 Thursday 中的 d 全部正常发音，不含隐身塞音。",
                                "silent_letter",
                            ),
                            (
                                "orbit / publish / topic / Sunday",
                                "这一组所有辅音字母（除英音词中 r 化外）均完整发声，不存在历史静音塞音。",
                                "silent_letter",
                            ),
                        ],
                        "debt 与 subtle 含静音 b，receipt 含静音 p，Wednesday 含静音 d——听力填空须靠词源补全。",
                        example_sentence="We noted a subtle detail on the receipt issued last Wednesday.",
                        example_zh="我们注意到上周三开具的收据上有一个微妙细节。",
                        speak_text="We noted a subtle detail on the receipt issued last Wednesday.",
                    ),
                    make_variant(
                        "sp_var_14",
                        "拼写月份名词 February 与常见学术身份词 colleague 时，最容易因口语弱化而漏写的字母部位分别是？",
                        "February 词中第一个字母 r，以及 colleague 词尾不发音的 -ue",
                        [
                            (
                                "February 词首需要双写的字母 f，以及 colleague 词中单独书写的单个字母 l",
                                "February 仅单 f，且 colleague 由 col- + league 构成必须写双 l，该选项两处判断均错。",
                                "silent_letter",
                            ),
                            (
                                "February 词尾静音字母 e，以及 colleague 词根中间不发音的塞音字母 d",
                                "February 词尾是 -ary 无静音 e，colleague 中间不含字母 d（含 d 的是 knowledge）。",
                                "silent_letter",
                            ),
                            (
                                "February 中间的静音字母 b，以及 colleague 词首不发音的喉音字母 h",
                                "February 中的 b 清晰发 /b/ 音，colleague 词首为 col- 不含任何字母 h。",
                                "silent_letter",
                            ),
                        ],
                        "按音节切记 Feb-ru-ary（双 r 缺一不可），按前缀 + 词根切记 col- + league（同盟）-> colleague。",
                        example_sentence="My colleague presented her polar ice findings in February.",
                        example_zh="我的同事在二月份展示了她的极地冰层研究成果。",
                        speak_text="My colleague presented her polar ice findings in February.",
                    ),
                    make_variant(
                        "sp_var_15",
                        "为什么动词 refer 加 -ed 必须双写 r（referred），而加名词后缀 -ence 却必须保持单 r（reference）？",
                        "加 -ence 后主重音前移到首音节，末音节失重不再满足双写条件",
                        [
                            (
                                "英语正字法规定名词后缀 -ence 前面永远禁止出现任何双写辅音字母",
                                "occur 加 -ence 重音仍在第二音节 /əˈkɜːrəns/，就必须双写 r 拼为 occurrence！",
                                "double_consonant",
                            ),
                            (
                                "reference 并非由动词 refer 派生，而是源自完全不同的单音节古英语名词词根",
                                "reference 100% 由拉丁源动词 refer + -ence 派生，单双写差异完全由重音移位决定。",
                                "core:spelling_sp03",
                            ),
                            (
                                "因为后缀 -ence 在构词法上算作辅音开头后缀，所以不会触发闭音节双写规则",
                                "-ence 以元音字母 e 开头，之所以不双写纯粹因为重音移到了首拍（prefer -> preference 同理）。",
                                "double_consonant",
                            ),
                        ],
                        "黄金对比：occur -> occurrence（重音留在 -cur，双 r）VS refer/prefer -> reference/preference（重音前移至首拍，单 r）！",
                        example_sentence="Check the reference list whenever a rare clinical occurrence is cited.",
                        example_zh="每当引用罕见临床病例时，请核对参考文献列表。",
                        speak_text="Check the reference list whenever a rare clinical occurrence is cited.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:sp03_2",
                "cardType": "rule",
                "ruleTitleZh": "弱读同音后缀 -ance/-ence 与 -able/-ible 词根分流铁律",
                "coreFormula": "maintain->maintenance(-ance) | appearance/performance(-ance) VS occurrence/existence/independence/reference(-ence) || sustain/predict/rely->-able VS access/vis/elig/feas->-ible",
                "pitfallSummaryZh": "maintenance 词干缩为 ten 加 -ance；independence 全词无 a；accessible/visible/eligible/feasible 全用 -ible。",
                "remediationRoute": {
                    "unitId": "SP03",
                    "atomId": "atom:clinic:spelling_sp03",
                    "stageIndex": 2,
                    "sliceId": "sp03_sl3_able_ible",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP03&stage=2",
                    "labelZh": "回看 SP03 易混后缀分流切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_16",
                        "由动词 maintain 派生抽象名词“维护、保养”时，词干与后缀发生哪两处联动变化？",
                        "词干第二音节由双元音字母 ai 弱化缩减为单 e，并连接后缀 -ance",
                        [
                            (
                                "词干完整保留原有的 maintain 八个字母不变，直接在末尾连接后缀 -ance",
                                "保留 ai 会造出高频错词，口语重音前移至首拍 /ˈmeɪntənəns/ 早已将第二音节缩为 ten。",
                                "core:suffix_confusion",
                            ),
                            (
                                "词干保留原有的 maintain 不变，但为了匹配鼻音词尾必须改接后缀 -ence",
                                "既漏了词干 ai -> e 的元音缩减，又选错了后缀（该词同英法词源走 -ance）。",
                                "core:suffix_confusion",
                            ),
                            (
                                "词干第二音节缩减为单 e 的同时双写尾字母 n，再连接后缀 -ence",
                                "第二音节弱读绝不双写 n，且后缀必须是 a 开头的 -ance（maintenance）。",
                                "double_consonant",
                            ),
                        ],
                        "对比记忆（同源于拉丁 tenere 握持）：sustain -> sustenance，maintain -> maintenance（均缩为 ten！）。",
                        example_sentence="Routine maintenance kept the offshore wind turbines running smoothly.",
                        example_zh="日常维护使海上风力涡轮机保持平稳运行。",
                        speak_text="Routine maintenance kept the offshore wind turbines running smoothly.",
                    ),
                    make_variant(
                        "sp_var_17",
                        "在区分同音后缀 -able 与 -ible 时，“砍掉后缀看剩余词干是否为完整独立英语动词”可准确推导出哪组拼写？",
                        "sustain 与 predict 为独立动词配 -able，vis- 与 feas- 为束缚根配 -ible",
                        [
                            (
                                "access 与 exist 为完整动词故一律配 -able，sustain 与 rely 为束缚根故配 -ible",
                                "恰好颠倒：access 属拉丁 -cess 分词系列配 accessible（exist 仅名词 existence），sustain/rely 全配 -able！",
                                "core:suffix_confusion",
                            ),
                            (
                                "凡是以清辅音结尾的词干一律配 -ible，凡是以浊辅音或鼻音结尾的词干一律配 -able",
                                "predict 以清辅音 /t/ 结尾照样配 predictable，visible 以浊音 /z/ 结尾照样配 -ible。",
                                "core:suffix_confusion",
                            ),
                            (
                                "双音节形容词统一使用 -ible，三音节及以上的多音节形容词统一使用 -able",
                                "eligible、accessible、compatible 全是四音节形容词却都用 -ible，音节数不能区分后缀。",
                                "core:suffix_confusion",
                            ),
                        ],
                        "现代能产词干（sustainable / predictable / reliable）走 -able；拉丁束缚根与 -cess（visible / feasible / eligible / accessible）走 -ible。",
                        example_sentence="Reliable public buses offer a predictable and sustainable commute.",
                        example_zh="可靠的公共交通提供了可预期且可持续的通勤方式。",
                        speak_text="Reliable public buses offer a predictable and sustainable commute.",
                    ),
                    make_variant(
                        "sp_var_18",
                        "下列哪一组形容词与名词配对，在 -ant/-ance 与 -ent/-ence 的元音选择上 100% 统一走字母 e？",
                        "independent -> independence 与 existent -> existence",
                        [
                            (
                                "relevant -> relevance 与 significant -> significance",
                                "relevant 与 significant 家族全部统一使用字母 a（-ant / -ance），而非字母 e。",
                                "core:suffix_confusion",
                            ),
                            (
                                "apparent -> appearance 与 performant -> performance",
                                "appearance 与 performance 都是典型的 -ance 名词（注意 apparent 虽作 -ent，但 appearance 必用 -ance！）。",
                                "core:suffix_confusion",
                            ),
                            (
                                "tolerant -> tolerance 与 distant -> distance",
                                "tolerance 与 distance 家族全部属于 a 阵营（-ant / -ance）。",
                                "core:suffix_confusion",
                            ),
                        ],
                        "死锁全 e 家族：independent / independence、existent / existence、different / difference 全程零 a。",
                        example_sentence=" Fossils confirmed the existence of freshwater lakes in the basin.".strip(),
                        example_zh="化石证实了该盆地曾存在淡水湖泊。",
                        speak_text="Fossils confirmed the existence of freshwater lakes in the basin.",
                    ),
                ],
            },
        ],
    },
}


# =============================================================================
# SP04: 辅音/元音 + y 派生、ie/ei 规则与学术特殊单复数
# =============================================================================

UNIT_SP04: Dict[str, Any] = {
    "unitId": "SP04",
    "atomId": "atom:clinic:spelling_sp04",
    "domain": "clinic",
    "courseGroup": "l2_spelling_course",
    "trackScope": "l2_shared",
    "order": 10,
    "code": "SP04",
    "titleZh": "辅音/元音 + y 派生、ie/ei 规则与学术特殊单复数",
    "subtitleZh": "一次打通 -y 词尾变形、c 后 ei 正字铁律，以及希腊拉丁学术名词单复数变格与主谓一致",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 3,
    "legacyAliases": ["atom:clinic:spell_plural_s"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 study 变复数是 studies，而 survey 变复数却是 surveys？为什么 criteria 后面绝不能接单数动词 is？",
        "scenarioContextZh": "词尾 -y 变不变只看它前面站的是辅音还是元音；而学术阅读与写作里的 -is/-on 经典借词自带复数变格，误加 -s 或配错单复数动词会直接暴露语法硬伤。",
        "contrastivePair": _pair(
            "*surveies / *studing / *recieve / *a strict criteria",
            "机械套用“y 变 ies”、在 -ing 前错把 y 变成 i、搞反 c 后 ei 顺序，以及把复数 criteria 当单数用，是四大高频雷区。",
            "Recent surveys and field studies apply strict criteria when teams receive water samples.",
            "survey（元音+y 不变 -> surveys）对比 study（辅音+y 变 ies -> studies）；criteria 本身就是复数；c 后用 ei（receive）！",
            [
                ("surveys", "subject", "元音 ey + s 留 y"),
                ("studies", "subject", "辅音 dy -> ies"),
                ("criteria", "object", "criterion 的复数形式"),
                ("receive", "verb", "/iː/ 在 c 后拼 ei"),
            ],
        ),
        "cognitiveInsightZh": "三条黄金坐标：① 辅音+y 变 i（唯独接 -ing 留 y 防 *ii），元音+y 纹丝不动；② 发 /iː/ 默认 ie，遇到字母 c 翻转为 ei；③ -is 变 -es、-on 变 -a 即为复数！",
        "entryQuickCheck": make_quick_check(
            "sp_qc_13",
            "对比 study -> studied / studying 与 survey -> surveys，决定词尾字母 -y 变 i 还是保留 y 的核心规则是什么？",
            "辅音加 y 接非 -ing 时变 i，接 -ing 或前邻元音时保留 y",
            [
                (
                    "凡是动词词尾的 y 添加任何后缀都必须变为 i，凡是名词词尾的 y 一律保持不变",
                    "名词 study 变复数 studies 照样变 i，动词 play 加过去式 played 照样保留 y，词性不是判据。",
                    "core:y_derivation",
                ),
                (
                    "单音节词尾的 y 一律变为 i，双音节及以上多音节词尾的 y 一律保留原字母不变",
                    "双音节词 study -> studied、happy -> happiness 全部变 i，单音节词 play -> played 反而留 y。",
                    "core:y_derivation",
                ),
                (
                    "只有添加复数后缀 -s 时才把 y 变为 ie，添加形容词或名词后缀时必须保留 y",
                    "rely -> reliable、happy -> happiness 添加形容词与名词后缀时同样严格把辅音后的 y 变为 i。",
                    "core:y_derivation",
                ),
            ],
            "辅音+y 变 i（studies/studied/reliable/happiness），唯独接 -ing 留 y 避免双 i（studying）；元音+y 不变（surveys/played/employment）。",
            speak_text="Two national surveys tracked students studying engineering abroad.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "sp04_sl1_y_derivation",
                "branchTag": "y_derivation",
                "badge": "正字规律 1",
                "headlineZh": "词尾 -y 三向分流：辅音+y 变 i（接 -ing 留 y） vs 元音+y（ay/ey/oy/uy）保留 y",
                "explanationZh": "① 辅音 + y：加 -es/-ed/-able/-ness/-ful 时一律变 y 为 i（study -> studies/studied, rely -> reliable, happy -> happiness）；② 辅音 + y + -ing：必须保留 y，防止出现英语禁用的 *ii（studying, carrying）；③ 元音 + y：如果直接把 y 变成 i 会撞出三元音连写，因此保留 y（play -> played, survey -> surveys, employ -> employment；仅 pay/lay/say 过去式特例作 paid/laid/said）。",
                "formulaText": "辅+y: study->studies/studied, rely->reliable, happy->happiness | +ing 留 y: studying | 元+y 留 y: played, surveys, employment",
                "contrastivePair": _pair(
                    "*happyness / *relyable / *studing / *emploiment",
                    "辅音+y 派生形容词/名词时忘了变 i，或给元音+y 和 -ing 乱改 i，都会立刻破坏词根辨识度。",
                    "Stable employment and reliable public transport contributed to community happiness while graduates kept studying.",
                    "employment（oy+ment 留 y）、reliable（ly->li+able）、happiness（py->pi+ness）、studying（接 -ing 留 y）。",
                    [
                        ("employment", "subject", "元音 oy + ment 留 y"),
                        ("reliable", "subject", "辅音 ly -> li + able"),
                        ("happiness", "object", "辅音 py -> pi + ness"),
                        ("studying", "verb", "接 -ing 必留 y"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_14",
                    "下列哪一组以 -y 结尾的词，在分别添加 -ed、-s 或 -ment 时全部保留字母 y 不变？",
                    "play / survey / employ",
                    [
                        (
                            "study / rely / apply",
                            "这三个词均为“辅音字母 + y”结尾，接 -ed/-s/-ance 时全部必须将 y 变为 i。",
                            "core:y_derivation",
                        ),
                        (
                            "carry / supply / deny",
                            "carry、supply、deny 词尾 y 前均为辅音字母（r/l/n），接非 -ing 后缀一律变 i。",
                            "core:y_derivation",
                        ),
                        (
                            "happy / busy / lonely",
                            "这三个双音节形容词均为辅音 + y 结尾，添加 -ness 或 -er/-est 时必须将 y 变为 i。",
                            "core:y_derivation",
                        ),
                    ],
                    "play（ay）、survey（ey）、employ（oy）均为“元音字母 + y”，派生 played、surveys、employment 全部保留 y。",
                    speak_text="Recent surveys show higher youth employment across coastal towns.",
                ),
            },
            {
                "sliceId": "sp04_sl2_ie_ei",
                "branchTag": "ie_vs_ei",
                "badge": "正字规律 2",
                "headlineZh": "长元音 /iː/ 的 ie / ei 铁律、四大无 c 特例（seize/weird/protein/caffeine）与 cie 反例",
                "explanationZh": "“i before e, except after c”有一个严格语音前提——**仅当元音二合字母拼读长音 /iː/ 时才生效**！① 发 /iː/ 且非单 c 后写 `ie`：achieve, believe, field, piece, brief, relief；② 发 /iː/ 且紧跟单字母 c 后翻转为 `ei`：receive, perceive, ceiling, deceive；③ **四大雅思高频 /iː/ 特例（无前导 c 却写 `ei`）**：`seize`（夺取/抓住）、`weird`（古怪的）、`protein`（蛋白质）、`caffeine`（咖啡因）；④ **“cie 但不发 /iː/”反例**：`science`（/ˈsaɪəns/ 双元音分音节）与 `ancient` / `efficient` / `glacier`（c+i 颚化发 /ʃ/ 而非 /iː/），因不拼读长音 /iː/ 故不翻转，照写 `cie`！（读 /eɪ/ 的 weight / neighbour 同理不适用该口诀。）",
                "formulaText": "/iː/ 非 c 后 -> ie (achieve/believe/field) | c 后 /iː/ -> cei (receive/ceiling/deceive) | 无 c 写 ei 特例: seize, weird, protein, caffeine | cie 不发 /iː/ 反例: science (/aɪə/), ancient/efficient (/ʃ/)",
                "contrastivePair": _pair(
                    "*acheive / *beleive / *recieve / *percieve / *cieling",
                    "视觉上 ie 与 ei 极易滑眼，一旦不看前导辅音是不是 c，就会把 achieve 和 receive 同时拼反。",
                    "Researchers believe every field station will receive sensors mounted near the ceiling to achieve sharper data.",
                    "believe / field / achieve（非 c 后一律 ie）对比 receive / ceiling（c 后一律翻转成 ei）！",
                    [
                        ("believe", "verb", "l 后发 /iː/ 用 ie"),
                        ("field", "object", "f 后发 /iː/ 用 ie"),
                        ("receive", "verb", "c 后发 /iː/ 翻转 ei"),
                        ("ceiling", "object", "c 后发 /iː/ 翻转 ei"),
                        ("achieve", "verb", "ch 后发 /iː/ 用 ie"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_15",
                    "当元音字母组合发长音 /iː/ 时，为什么 achieve、believe、piece 拼作 ie，而 receive、perceive、ceiling 却拼作 ei？",
                    "发长音 /iː/ 时默认采用 ie 语序，但紧接在单个字母 c 之后必须翻转为 ei",
                    [
                        (
                            "本土日耳曼词源一律拼作 ei，而法语和拉丁语借入的学术词一律拼作 ie",
                            "achieve、piece 与 receive、perceive 全部借自古法语，语源并不能将两组词区分开。",
                            "vowel_order",
                        ),
                        (
                            "单音节词与首音节重读词统一拼作 ie，末音节重读的动词统一拼作 ei",
                            "achieve 与 believe 都是末音节重读动词却拼作 ie，ceiling 是首音节重读名词却拼作 ei！",
                            "vowel_order",
                        ),
                        (
                            "凡是紧跟在擦音或塞擦音（ch/s/f/c）后面统一拼作 ei，紧跟在响音后面拼作 ie",
                            "achieve（ch 后）、field（f 后）、piece（p 后）全拼作 ie，只有单个字母 c 后才翻转成 ei。",
                            "vowel_order",
                        ),
                    ],
                    "先验 /iː/ 读音再看单 `c`（ch 不算单 c 故 achieve 用 ie；science/ancient 不发 /iː/ 故写 cie；另记无 c 特例 seize/weird/protein/caffeine）。",
                    speak_text="Visitors perceive the high glass ceiling as a bright piece of art.",
                ),
            },
            {
                "sliceId": "sp04_sl3_classical_plurals",
                "branchTag": "classical_plurals",
                "badge": "学术变格 3",
                "headlineZh": "希腊/拉丁学术名词特殊单复数：-is -> -es（/iːz/），-on -> -a（严禁加 -s 或配单数谓语！）",
                "explanationZh": "学术英语高频古典借词保留原语复数屈折：① `-is -> -es`（读音由 /ɪs/ 变 /iːz/）：crisis -> crises, analysis -> analyses, hypothesis -> hypotheses；② `-on -> -a`：criterion -> criteria（标准），phenomenon -> phenomena（现象）。铁律：criteria 与 phenomena 本身已是复数，绝不能写 *criterias，更不能写 *a criteria 或配单数动词 is/was！",
                "formulaText": "单数 -> 复数：crisis -> crises | analysis -> analyses | phenomenon -> phenomena | criterion -> criteria",
                "contrastivePair": _pair(
                    "*two financial crisises / *a key criteria is / *natural phenomenons",
                    "给古典复数硬套 -s，或把 criteria / phenomena 当作单数主语配 is，是学术写作语法评分（GRA）的高危扣分点。",
                    "Rigorous analyses of past financial crises show that two strict criteria govern these natural phenomena.",
                    "analyses（analysis 复数）、crises（crisis 复数）、two strict criteria（复数）、these natural phenomena（复数）。",
                    [
                        ("analyses", "subject", "analysis 的复数 -es"),
                        ("crises", "object", "crisis 的复数 -es"),
                        ("criteria", "subject", "criterion 的复数 -a"),
                        ("phenomena", "object", "phenomenon 的复数 -a"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "sp_qc_16",
                    "下列四组学术高频名词中，哪一组三个词全部属于“复数形式”（在句中作主语时必须搭配复数谓语 are / were）？",
                    "criteria / phenomena / analyses",
                    [
                        (
                            "criterion / phenomenon / analysis",
                            "这三个词全部是标准单数形式（词尾 -on 与 -is），作主语时只能搭配单数谓语 is / was。",
                            "core:classical_plural",
                        ),
                        (
                            "crisis / thesis / hypothesis",
                            "词尾 -is 是希腊源名词的单数标志，对应的复数必须将 -is 改写为 -es（crises/theses/hypotheses）。",
                            "core:classical_plural",
                        ),
                        (
                            "curriculum / bacterium / medium",
                            "词尾 -um 是拉丁源中性名词的单数标志（复数变为 curricula / bacteria / media）。",
                            "core:classical_plural",
                        ),
                    ],
                    "criterion -> criteria、phenomenon -> phenomena（-on 变 -a）；analysis -> analyses（-is 变 -es），三者全为复数。",
                    speak_text="Three clear criteria guided our analyses of rare weather phenomena.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _gap_derivation(
                "sp04_s3_d1",
                "locate",
                "y_derivation",
                ["core:y_derivation", "core:spelling_sp04"],
                "辅音 + y 变 i 形容词派生（rely + -able）",
                "Weather satellites provide ____ forecasts for shipping lanes. (derive -able adjective from: rely)",
                "reliable",
                "rely 为辅音 l + y 结尾，接形容词后缀 -able 必须将 y 变为 i -> reliable。",
            ),
            _gap_derivation(
                "sp04_s3_d2",
                "discriminate",
                "y_derivation",
                ["core:y_derivation", "core:spelling_sp04"],
                "元音 + y 复数不变规则（survey + -s）",
                "Annual household ____ track shifts in commuting habits. (derive plural noun from: survey)",
                "surveys",
                "survey 以元音字母组合 ey 结尾，变复数直接加 -s 保留 y -> surveys。",
            ),
            _cloze(
                "sp04_s3_d3",
                "transform",
                "y_derivation",
                ["core:y_derivation", "core:spelling_sp04"],
                "辅音 + y 动词添加现在分词 -ing：为避免双 i 连写，务必保留原字母 y。",
                "Marine ecologists spent six months ",
                "studying",
                " kelp forests off the Scottish coast.",
            ),
            _gap_derivation(
                "sp04_s3_d4",
                "locate",
                "ie_vs_ei",
                ["vowel_order", "core:spelling_sp04"],
                "字母 c 后 /iː/ 翻转 ei 推导（per-c-[ie/ei]-ve）",
                "Listeners often ____ subtle pitch changes before noticing loudness. (spell the /iː/ verb meaning notice: per-c-[ie/ei]-ve)",
                "perceive",
                "长音 /iː/ 紧跟在单个字母 c 之后必须翻转为 ei -> perceive。",
            ),
            _gap_derivation(
                "sp04_s3_d5",
                "discriminate",
                "ie_vs_ei",
                ["vowel_order", "core:spelling_sp04"],
                "非单 c 后（ch 后）/iː/ 默认 ie 推导（a-ch-[ie/ei]-ve）",
                "Smaller class sizes helped primary pupils ____ stronger reading fluency. (spell the /iː/ verb meaning accomplish: a-ch-[ie/ei]-ve)",
                "achieve",
                "ch 并非单个软音字母 c，长音 /iː/ 遵循默认 i 在前规则 -> achieve。",
            ),
            _gap_derivation(
                "sp04_s3_d6",
                "locate",
                "classical_plurals",
                ["plural_omission", "core:classical_plural"],
                "希腊源学术名词复数变格（criterion -> plural）",
                "Judges applied four objective ____ when scoring the architecture designs. (derive plural of: criterion)",
                "criteria",
                "希腊源名词 criterion（单数“标准”）变复数将词尾 -on 改为 -a -> criteria。",
            ),
            _gap_derivation(
                "sp04_s3_d7",
                "transform",
                "classical_plurals",
                ["plural_omission", "core:classical_plural"],
                "希腊源自然现象名词复数变格（phenomenon -> plural）",
                "Tidal bores and mirages are fascinating optical and physical ____. (derive plural of: phenomenon)",
                "phenomena",
                "phenomenon（单数“现象”）变复数将词尾 -on 改为 -a -> phenomena（严禁加 -s）。",
            ),
            _cloze(
                "sp04_s3_d8",
                "transform",
                "classical_plurals",
                ["plural_omission", "core:classical_plural"],
                "听辨尾音 /iːz/：将 -is 结尾单数名词准确变格为复数形式。",
                "Emergency reserves helped small towns weather sudden energy ",
                "crises",
                " during harsh winters.",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _cloze(
                "sp04_s4_d1",
                "transfer",
                "ie_vs_ei",
                ["vowel_order", "core:spelling_sp04"],
                "字母 c 后的长元音 /iː/ 名词盲敲：牢记 c-e-i 语序。",
                "Tall windows cast warm daylight across the library ",
                "ceiling",
                " all afternoon.",
            ),
            _cloze(
                "sp04_s4_d2",
                "transfer",
                "classical_plurals",
                ["plural_omission", "core:classical_plural"],
                "听清复数谓语 confirmed 与尾音 /iːz/，盲敲“分析”的复数形式。",
                "Chemical ",
                "analyses",
                " confirmed that the glacier ice contained volcanic ash.",
            ),
            _dictation(
                "sp04_s4_d3",
                "transfer",
                "y_derivation",
                ["core:y_derivation", "core:spelling_sp04"],
                "同句检验：元音 + y 接 -ment 留 y，对比辅音 + y 接 -ness 变 i。",
                "Steady employment contributes greatly to family happiness.",
                "Steady ____ contributes greatly to family ____.",
                ["employment", "happiness"],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:sp04_1",
                "cardType": "rule",
                "ruleTitleZh": "词尾 -y 三向派生分流与长音 /iː/ 的 ie/cei 正字铁律（含特例与 cie 反例）",
                "coreFormula": "辅+y->i (studies/reliable/happiness) | +ing 留 y (studying) | 元+y 留 y (surveys/employment) || /iː/ 默认 ie, 单 c 后 cei (receive/ceiling); 无 c 写 ei 特例: seize/weird/protein/caffeine; cie 非 /iː/ 反例: science/ancient",
                "pitfallSummaryZh": "“c 后变 ei”仅限拼读 /iː/ 音（receive/perceive/ceiling/deceive）；science（/aɪə/）与 ancient/efficient（/ʃ/）不发 /iː/ 故写 cie；必记四大无 c 写 ei 特例：seize、weird、protein、caffeine。",
                "remediationRoute": {
                    "unitId": "SP04",
                    "atomId": "atom:clinic:spelling_sp04",
                    "stageIndex": 2,
                    "sliceId": "sp04_sl1_y_derivation",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP04&stage=2",
                    "labelZh": "回看 SP04 -y 派生与 ie/ei 切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_19",
                        "对比 employ + -ment、happy + -ness 与 study + -ing，三个派生词中原词尾字母 y 的最终状态依次是？",
                        "employ 保留 y，happy 将 y 变为 i，study 接 -ing 保留 y",
                        [
                            (
                                "三个词在添加后缀时全部统一将词尾字母 y 改写为元音字母 i",
                                "employ 为元音 oy 结尾不变 i，study 接 -ing 若变 i 会造出英语禁用的双 i 连写。",
                                "core:y_derivation",
                            ),
                            (
                                "employ 与 happy 均将词尾 y 变为 i，只有 study 接 -ing 时保留 y",
                                "employ 词尾 y 前是元音字母 o，加 -ment 必须保留 y 拼成 employment。",
                                "core:y_derivation",
                            ),
                            (
                                "添加辅音后缀 -ment 与 -ness 时一律保留 y，添加元音后缀 -ing 时将 y 变为 i",
                                "恰好相反：辅音+y 接辅音后缀 -ness 必变 i（happiness），接 -ing 反而必须保留 y（studying）。",
                                "core:y_derivation",
                            ),
                        ],
                        "元音+y 留 y（employment）；辅音+y 变 i（happiness）；任何 -y 词接 -ing 一律留 y（studying）。",
                        example_sentence="Graduates studying healthcare found steady employment swiftly.",
                        example_zh="攻读医疗保健专业的研究生很快找到了稳定的工作。",
                        speak_text="Graduates studying healthcare found steady employment swiftly.",
                    ),
                    make_variant(
                        "sp_var_20",
                        "为什么 receive 与 ceiling 拼作 cei，而同样含 c 的 science 与 ancient 拼作 cie，且无 c 的 seize、weird、protein、caffeine 反而写 ei？",
                        "该规则仅限发 /iː/ 音：前两词不发 /iː/ 故留 cie，后四词属无 c 写 ei 特例",
                        [
                            (
                                "凡是动词在字母 c 后一律拼作 cei，凡是名词和形容词在字母 c 后一律恢复拼作 cie",
                                "ceiling 与 receipt 都是名词却拼作 cei，规则生效与否取决于二合字母是否发长音 /iː/ 而非词性。",
                                "vowel_order",
                            ),
                            (
                                "单音节与双音节词统一采用 ei 字母顺序，三音节及以上多音节词统一采用 ie 字母顺序",
                                "achieve、believe、field、piece 全是单/双音节词却严格拼作 ie，音节数并不能决定 ie 与 ei 顺序。",
                                "vowel_order",
                            ),
                            (
                                "字母 c 位于词首时后面必须写 cie，字母 c 位于词中非重读音节时后面才翻转为 cei",
                                "ancient 与 efficient 的字母 c 同样位于词中却拼作 cie，因为 ci 在此颚化发 /ʃ/ 而非拼读长音 /iː/。",
                                "vowel_order",
                            ),
                        ],
                        "先验读音再看 c：发 /iː/ 才触发 c 后 cei（receive/ceiling）；science（/aɪə/）与 ancient（/ʃ/）不发 /iː/ 写 cie；锁死四大无 c 写 ei 特例 seize / weird / protein / caffeine。",
                        example_sentence="Ancient dietary science could not explain how caffeine and protein affect sleep.",
                        example_zh="古代饮食科学无法解释咖啡因和蛋白质如何影响睡眠。",
                        speak_text="Ancient dietary science could not explain how caffeine and protein affect sleep.",
                    ),
                    make_variant(
                        "sp_var_21",
                        "为什么动词 pay 与 lay 的过去式拼作 paid 与 laid，而同为“元音 + y”的 play 与 survey 加后缀却拼作 played 与 surveys？",
                        "paid、laid 与 said 是仅有的三个 -ay 过去式特例，其余元音加 y 均留 y",
                        [
                            (
                                "凡是单音节 -ay 动词加过去式都必须变 y 为 i，只有双音节词才允许保留 y 加 -ed",
                                "play、stay、delay、spray 全是 -ay 动词（含单音节 play/stay），过去式全部保留 y 作 played/stayed！",
                                "core:y_derivation",
                            ),
                            (
                                "因为 pay 与 lay 属于及物动词必须变 y 为 i，play 属于不及物动词故必须保留 y",
                                "play the piano、delay the flight、display the chart 全是及物用法，照样保留 y 加 -ed。",
                                "core:y_derivation",
                            ),
                            (
                                "因为 pay 与 lay 词尾的 ay 发短元音故变 y 为 i，而 play 与 survey 发双元音故保留 y",
                                "pay、lay、play、survey 词尾的 ay/ey 均发双元音 /eɪ/（仅 said 弱化为 /e/），paid/laid/said 纯属仅有的三个历史正字特例。",
                                "core:y_derivation",
                            ),
                        ],
                        "锁死仅有的三兄弟特例 `paid / laid / said`，其余一切 ay/ey/oy 词（played/stayed/delayed/surveys/employed）稳留 y。",
                        example_sentence="The institute paid field assistants who completed fifty coastal surveys.",
                        example_zh="研究所向完成五十项海岸调查的田野助理支付了报酬。",
                        speak_text="The institute paid field assistants who completed fifty coastal surveys.",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:sp04_2",
                "cardType": "rule",
                "ruleTitleZh": "希腊与拉丁学术借词单复数变格及主谓一致铁律",
                "coreFormula": "-is (单 /ɪs/) -> -es (复 /iːz/): crisis->crises, analysis->analyses | -on (单) -> -a (复): criterion->criteria, phenomenon->phenomena",
                "pitfallSummaryZh": "严禁生造 *criterias / *phenomenons；严禁写 *a criteria / *this phenomena；criteria 与 analyses 作主语必配复数动词。",
                "remediationRoute": {
                    "unitId": "SP04",
                    "atomId": "atom:clinic:spelling_sp04",
                    "stageIndex": 2,
                    "sliceId": "sp04_sl3_classical_plurals",
                    "targetHash": "#/foundation/sound_spelling?sub=spelling&unit=SP04&stage=2",
                    "labelZh": "回看 SP04 学术特殊单复数切片",
                },
                "variants": [
                    make_variant(
                        "sp_var_22",
                        "在学术写作中需要表达“一项关键评判标准”与“三项严格评判标准”时，正确的单复数名词选词组合是？",
                        "单数用 one key criterion，复数用 three strict criteria",
                        [
                            (
                                "单数用 one key criteria，复数在末尾加 s 写作 three strict criterias",
                                "把复数形式 criteria 误当单数，又叠床架屋加上英语 -s，是考场考官最敏感的语法扣分项。",
                                "core:classical_plural",
                            ),
                            (
                                "单数与复数同形，两处都统一写作 criterion 而无需改变词尾元音",
                                "criterion 并非单复数同形词（不同于 species/series），复数必须变格为 criteria。",
                                "plural_omission",
                            ),
                            (
                                "单数用 one key criterion，复数直接在词尾加 s 写作 three strict criterions",
                                "正式学术英语与雅思读写评分标准中，criterion 的规范复数形式固定为希腊变格 criteria。",
                                "core:classical_plural",
                            ),
                        ],
                        "单数 `a / one / main criterion`（配 is）；复数 `these / strict / multiple criteria`（配 are）。",
                        example_sentence="Safety remains the primary criterion for approving new medical devices.",
                        example_zh="安全性仍然是批准新医疗器械的首要标准。",
                        speak_text="Safety remains the primary criterion for approving new medical devices.",
                    ),
                    make_variant(
                        "sp_var_23",
                        "当听力录音中读出 /əˈnæləsiːz/（尾音为长音 /iːz/ 而非短音 /ɪs/）并搭配复数动词 show 时，空格应填入哪个词？",
                        "analyses",
                        [
                            (
                                "analysis",
                                "analysis 词尾读清短音 /ɪs/，是单数名词，不能直接作无冠词主语搭配复数动词 show。",
                                "plural_omission",
                            ),
                            (
                                "analyse",
                                "analyse 是英式动词原形“分析”，句中需要的是作主语的复数可数名词而非动词。",
                                "core:spelling_sp04",
                            ),
                            (
                                "analyst",
                                "analyst 是指人的单数名词“分析师”（复数为 analysts /ˈænəlɪsts/），与录音尾音 /iːz/ 不符。",
                                "core:spelling_sp04",
                            ),
                        ],
                        "-is 单数读 /ɪs/（analysis / crisis），-es 复数读 /iːz/（analyses / crises）——尾音长短直接锁定单复数拼写！",
                        example_sentence="Recent soil analyses show higher mineral levels near volcanic slopes.",
                        example_zh="近期土壤分析显示火山斜坡附近的矿物质含量更高。",
                        speak_text="Recent soil analyses show higher mineral levels near volcanic slopes.",
                    ),
                    make_variant(
                        "sp_var_24",
                        "下列哪一个英文学术句子的古典借词单复数形式与限定词、谓语动词实现了 100% 严谨匹配？",
                        "This rare phenomenon occurs offshore, whereas similar phenomena appear near lakes.",
                        [
                            (
                                "These rare phenomenon occur offshore, whereas a similar phenomena appears near lakes.",
                                "前分句复数限定词 These 误配单数 phenomenon，后分句不定冠词 a 误配复数 phenomena，两处全反。",
                                "core:classical_plural",
                            ),
                            (
                                "This rare phenomena occurs offshore, whereas similar phenomenon appear near lakes.",
                                "把复数 phenomena 误接在单数 This 后配 occurs，又把单数 phenomenon 配了复数动词 appear。",
                                "core:classical_plural",
                            ),
                            (
                                "This rare phenomenon occur offshore, whereas every phenomena appears near lakes.",
                                "单数主语 phenomenon 漏了第三人称单数 -s，且单数限定词 every 后严禁接复数 phenomena。",
                                "core:classical_plural",
                            ),
                        ],
                        "单数 `This phenomenon occurs`（-on 配单数）；复数 `similar phenomena appear`（-a 配复数）。",
                        example_sentence="This rare phenomenon occurs offshore during late autumn storms.",
                        example_zh="这种罕见现象在深秋风暴期间发生于近海。",
                        speak_text="This rare phenomenon occurs offshore during late autumn storms.",
                    ),
                ],
            },
        ],
    },
}


UNITS: List[Dict[str, Any]] = [
    {**UNIT_SP01, "source": dict(_SPELLING_SOURCE)},
    {**UNIT_SP02, "source": dict(_SPELLING_SOURCE)},
    {**UNIT_SP03, "source": dict(_SPELLING_SOURCE)},
    {**UNIT_SP04, "source": dict(_SPELLING_SOURCE)},
]


# =============================================================================
# Part B: 14 Three-Tier Minimal Pair Groups (`word -> phrase -> sentence`)
# =============================================================================

_TIER_EXTENSIONS_BY_GROUP_ID: Dict[str, List[Dict[str, Any]]] = {
    # 1. mp_01: /iː/ vs /ɪ/
    "mp_01": [
        _mp_context_item(
            "phrase",
            "cheap bins",
            "/tʃiːp bɪnz/",
            "廉价收纳箱",
            "chip bins",
            "/tʃɪp bɪnz/",
            "木屑回收箱",
            0,
            "The hardware store sells ____ for household plastic recycling.",
        ),
        _mp_context_item(
            "phrase",
            "clean sheep",
            "/kliːn ʃiːp/",
            "干净的绵羊",
            "clean ship",
            "/kliːn ʃɪp/",
            "整洁的轮船",
            1,
            "Port inspectors boarded a ____ at dawn.",
        ),
        _mp_context_item(
            "sentence",
            "heat the pan",
            "/hiːt ðə pæn/",
            "加热平底锅",
            "hit the pan",
            "/hɪt ðə pæn/",
            "敲击平底锅",
            0,
            "Chefs always ____ gently before adding olive oil.",
        ),
        _mp_context_item(
            "sentence",
            "paint the heel",
            "/peɪnt ðə hiːl/",
            "给鞋跟上色",
            "paint the hill",
            "/peɪnt ðə hɪl/",
            "描绘那座山丘",
            1,
            "Landscape artists gathered to ____ at sunrise.",
        ),
    ],
    # 2. mp_02: /æ/ vs /e/
    "mp_02": [
        _mp_context_item(
            "phrase",
            "black pan",
            "/blæk pæn/",
            "黑色平底锅",
            "black pen",
            "/blæk pen/",
            "黑色钢笔",
            0,
            "Please rinse the ____ after frying the mushrooms.",
        ),
        _mp_context_item(
            "phrase",
            "sharp band",
            "/ʃɑːp bænd/",
            "醒目条带",
            "sharp bend",
            "/ʃɑːp bend/",
            "急转弯道",
            1,
            "Cyclists slowed down before a ____ near the stone bridge.",
        ),
        _mp_context_item(
            "sentence",
            "pack the trunk",
            "/pæk ðə trʌŋk/",
            "打包行李箱",
            "peck the trunk",
            "/pek ðə trʌŋk/",
            "啄击树干",
            0,
            "Guests usually ____ the evening before an early train.",
        ),
        _mp_context_item(
            "sentence",
            "land the plane",
            "/lænd ðə pleɪn/",
            "降落这架飞机",
            "lend the plane",
            "/lend ðə pleɪn/",
            "出借这架飞机",
            1,
            "Aviation clubs rarely ____ to visiting beginners.",
        ),
    ],
    # 3. mp_03: /θ/ vs /s/
    "mp_03": [
        _mp_context_item(
            "phrase",
            "narrow path",
            "/ˈnærəʊ pɑːθ/",
            "狭窄小径",
            "narrow pass",
            "/ˈnærəʊ pɑːs/",
            "狭窄山口",
            0,
            "Hikers followed a ____ through the quiet birch woods.",
        ),
        _mp_context_item(
            "phrase",
            "fourth myth",
            "/fɔːθ mɪθ/",
            "第四个传说",
            "fourth miss",
            "/fɔːθ mɪs/",
            "第四次射偏",
            1,
            "That wide shot marked his ____ of the tournament.",
        ),
        _mp_context_item(
            "sentence",
            "thaw the meat",
            "/θɔː ðə miːt/",
            "解冻肉块",
            "saw the meat",
            "/sɔː ðə miːt/",
            "看见肉块",
            0,
            "Kitchen staff must ____ completely before roasting it.",
        ),
        _mp_context_item(
            "sentence",
            "check the mouth",
            "/tʃek ðə maʊθ/",
            "检查口腔",
            "check the mouse",
            "/tʃek ðə maʊs/",
            "检查电脑鼠标",
            1,
            "Technicians asked her to ____ when the screen cursor froze.",
        ),
    ],
    # 4. mp_04: /v/ vs /w/
    "mp_04": [
        _mp_context_item(
            "phrase",
            "fine vine",
            "/faɪn vaɪn/",
            "优质葡萄藤",
            "fine wine",
            "/faɪn waɪn/",
            "醇美葡萄酒",
            0,
            "Gardeners trained a ____ along the sunny brick wall.",
        ),
        _mp_context_item(
            "phrase",
            "warm vest",
            "/wɔːm vest/",
            "保暖背心",
            "warm west",
            "/wɔːm west/",
            "温暖的西部地区",
            1,
            "Migrating geese flew to the ____ before November frosts.",
        ),
        _mp_context_item(
            "sentence",
            "vet the applicants",
            "/vet ði ˈæplɪkənts/",
            "审查申请人背景",
            "wet the applicants",
            "/wet ði ˈæplɪkənts/",
            "淋湿申请人",
            0,
            "Administrators carefully ____ before issuing laboratory badges.",
        ),
        _mp_context_item(
            "sentence",
            "taste the vine",
            "/teɪst ðə vaɪn/",
            "尝那株藤叶",
            "taste the wine",
            "/teɪst ðə waɪn/",
            "品尝那款葡萄酒",
            1,
            "Cellar guests were invited to ____ aged in oak barrels.",
        ),
    ],
    # 5. mp_05: /l/ vs /r/
    "mp_05": [
        _mp_context_item(
            "phrase",
            "heavy load",
            "/ˈhevi ləʊd/",
            "沉重货物负荷",
            "heavy road",
            "/ˈhevi rəʊd/",
            "泥泞难行的道路",
            0,
            "The freight train pulled a ____ of quarry stone.",
        ),
        _mp_context_item(
            "phrase",
            "long lane",
            "/lɒŋ leɪn/",
            "幽长乡间小巷",
            "long rain",
            "/lɒŋ reɪn/",
            "连绵春雨",
            1,
            "Orchard growers welcomed the ____ after weeks of dry wind.",
        ),
        _mp_context_item(
            "sentence",
            "lock the gate",
            "/lɒk ðə ɡeɪt/",
            "锁上大门",
            "rock the gate",
            "/rɒk ðə ɡeɪt/",
            "摇晃大门",
            0,
            "Caretakers always ____ after the evening concert ends.",
        ),
        _mp_context_item(
            "sentence",
            "collect the glass",
            "/kəˈlekt ðə ɡlɑːs/",
            "收集废旧玻璃",
            "collect the grass",
            "/kəˈlekt ðə ɡrɑːs/",
            "收集割下的牧草",
            1,
            "Groundskeepers helped ____ after mowing the college lawn.",
        ),
    ],
    # 6. mp_06: /n/ vs /ŋ/
    "mp_06": [
        _mp_context_item(
            "phrase",
            "sudden ban",
            "/ˈsʌdn bæn/",
            "突然颁布的禁令",
            "sudden bang",
            "/ˈsʌdn bæŋ/",
            "突然的一声巨响",
            0,
            "Fishermen debated a ____ on winter trawling.",
        ),
        _mp_context_item(
            "phrase",
            "left win",
            "/left wɪn/",
            "左路胜局",
            "left wing",
            "/left wɪŋ/",
            "左侧机翼；建筑西翼",
            1,
            "Mechanics inspected the ____ of the aircraft before departure.",
        ),
        _mp_context_item(
            "sentence",
            "ran at dawn",
            "/ræn æt dɔːn/",
            "在黎明时奔跑",
            "rang at dawn",
            "/ræŋ æt dɔːn/",
            "在黎明时鸣响",
            0,
            "Club runners ____ along the quiet harbour promenade.",
        ),
        _mp_context_item(
            "sentence",
            "check the ton",
            "/tʃek ðə tʌn/",
            "核对那一吨货重",
            "check the tongue",
            "/tʃek ðə tʌŋ/",
            "检查舌面症状",
            1,
            "The clinic nurse asked him to ____ for signs of dehydration.",
        ),
    ],
    # 7. mp_08: /uː/ vs /ʊ/
    "mp_08": [
        _mp_context_item(
            "phrase",
            "deep pool",
            "/diːp puːl/",
            "深水池塘",
            "deep pull",
            "/diːp pʊl/",
            "深层牵引力",
            0,
            "Trout sheltered in a ____ beneath the waterfall.",
        ),
        _mp_context_item(
            "phrase",
            "dark suit",
            "/dɑːk suːt/",
            "深色西装套装",
            "dark soot",
            "/dɑːk sʊt/",
            "乌黑煤烟灰",
            1,
            "Restorers brushed ____ off the antique stone fireplace.",
        ),
        _mp_context_item(
            "sentence",
            "pool the data",
            "/puːl ðə ˈdeɪtə/",
            "汇总共享研究数据",
            "pull the data",
            "/pʊl ðə ˈdeɪtə/",
            "调取撤回该批数据",
            0,
            "Four teaching hospitals agreed to ____ for a joint study.",
        ),
        _mp_context_item(
            "sentence",
            "clean the suit",
            "/kliːn ðə suːt/",
            "干洗那套西装",
            "clean the soot",
            "/kliːn ðə sʊt/",
            "清除那些烟灰",
            1,
            "Technicians shut down the furnace to ____ from the flue.",
        ),
    ],
    # 8. mp_09: /eɪ/ vs /e/
    "mp_09": [
        _mp_context_item(
            "phrase",
            "sharp pain",
            "/ʃɑːp peɪn/",
            "剧烈刺痛",
            "sharp pen",
            "/ʃɑːp pen/",
            "尖细钢笔",
            0,
            "The rower reported a ____ in his right shoulder.",
        ),
        _mp_context_item(
            "phrase",
            "paper taste",
            "/ˈpeɪpə teɪst/",
            "纸浆气味",
            "paper test",
            "/ˈpeɪpə test/",
            "纸笔测验",
            1,
            "Applicants completed a short ____ before the practical session.",
        ),
        _mp_context_item(
            "sentence",
            "taste the broth",
            "/teɪst ðə brɒθ/",
            "品尝汤底咸淡",
            "test the broth",
            "/test ðə brɒθ/",
            "化验肉汤样本",
            0,
            "Apprentice cooks learn to ____ before adding extra herbs.",
        ),
        _mp_context_item(
            "sentence",
            "sail the boat",
            "/seɪl ðə bəʊt/",
            "驾驶帆船出海",
            "sell the boat",
            "/sel ðə bəʊt/",
            "出售那艘小船",
            1,
            "Before moving inland, the retired skipper decided to ____ to a neighbour.",
        ),
    ],
    # 9. mp_10: /ɔː/ vs /əʊ/
    "mp_10": [
        _mp_context_item(
            "phrase",
            "strict law",
            "/strɪkt lɔː/",
            "严格法规",
            "strict low",
            "/strɪkt ləʊ/",
            "严格低值下限",
            0,
            "Parliament enacted a ____ to protect nesting seabirds.",
        ),
        _mp_context_item(
            "phrase",
            "wet court",
            "/wet kɔːt/",
            "雨水淋湿的球场",
            "wet coat",
            "/wet kəʊt/",
            "雨水淋湿的外套",
            1,
            "She hung her ____ on a wooden hook near the doorway.",
        ),
        _mp_context_item(
            "sentence",
            "pause for a moment",
            "/pɔːz fər ə ˈməʊmənt/",
            "停顿片刻",
            "pose for a moment",
            "/pəʊz fər ə ˈməʊmənt/",
            "摆拍片刻",
            0,
            "Lecturers often ____ after asking a challenging question.",
        ),
        _mp_context_item(
            "sentence",
            "wash the ball",
            "/wɒʃ ðə bɔːl/",
            "清洗皮球",
            "wash the bowl",
            "/wɒʃ ðə bəʊl/",
            "清洗搅拌碗",
            1,
            "Bakers always ____ thoroughly after kneading sticky dough.",
        ),
    ],
    # 10. mp_11: /ʃ/ vs /s/
    "mp_11": [
        _mp_context_item(
            "phrase",
            "fine mesh",
            "/faɪn meʃ/",
            "细密网眼筛网",
            "fine mess",
            "/faɪn mes/",
            "一团乱麻",
            0,
            "A ____ screen keeps leaves out of the rainwater pipe.",
        ),
        _mp_context_item(
            "phrase",
            "clean sheet",
            "/kliːn ʃiːt/",
            "洁净床单；空白记录表",
            "clean seat",
            "/kliːn siːt/",
            "干净座位",
            1,
            "Every commuter found a ____ in the quiet coach.",
        ),
        _mp_context_item(
            "sentence",
            "shave the wood",
            "/ʃeɪv ðə wʊd/",
            "刨平木料边缘",
            "save the wood",
            "/seɪv ðə wʊd/",
            "留存剩余木料",
            0,
            "Cabinetmakers ____ thinly until the drawer slides smoothly.",
        ),
        _mp_context_item(
            "sentence",
            "show the badge",
            "/ʃəʊ ðə bædʒ/",
            "出示证件徽章",
            "sew the badge",
            "/səʊ ðə bædʒ/",
            "缝上布质徽章",
            1,
            "Volunteers used strong thread to ____ onto each uniform sleeve.",
        ),
    ],
    # 11. mp_12: /ð/ vs /d/
    "mp_12": [
        _mp_context_item(
            "phrase",
            "worthy essay",
            "/ˈwɜːði ˈeseɪ/",
            "颇有价值的论文",
            "wordy essay",
            "/ˈwɜːdi ˈeseɪ/",
            "冗长啰嗦的论文",
            0,
            "The prize panel commended her ____ on wetland restoration.",
        ),
        _mp_context_item(
            "phrase",
            "warm then",
            "/wɔːm ðen/",
            "那时气候温暖",
            "warm den",
            "/wɔːm den/",
            "温暖的兽穴",
            1,
            "Badgers sheltered inside a ____ beneath the hillside roots.",
        ),
        _mp_context_item(
            "sentence",
            "breathe in water",
            "/briːð ɪn ˈwɔːtə/",
            "在水中呼吸",
            "breed in water",
            "/briːd ɪn ˈwɔːtə/",
            "在水中繁殖产卵",
            1,
            "Frogs and dragonflies return every spring to ____ near the reeds.",
        ),
        _mp_context_item(
            "sentence",
            "submit a worthy report",
            "/səbˈmɪt ə ˈwɜːði rɪˈpɔːt/",
            "提交一份有分量的报告",
            "trim a wordy report",
            "/trɪm ə ˈwɜːdi rɪˈpɔːt/",
            "删减一份冗长的报告",
            0,
            "Field teams worked hard to ____ before the annual review.",
        ),
    ],
    # 12. mp_13: /p/ vs /b/
    "mp_13": [
        _mp_context_item(
            "phrase",
            "final lap",
            "/ˈfaɪnl læp/",
            "赛道最后一圈",
            "final lab",
            "/ˈfaɪnl læb/",
            "本学期最后一次实验课",
            0,
            "Spectators cheered loudly during the ____ of the relay race.",
        ),
        _mp_context_item(
            "phrase",
            "yellow cap",
            "/ˈjeləʊ kæp/",
            "黄色运动帽",
            "yellow cab",
            "/ˈjeləʊ kæb/",
            "黄色出租车",
            1,
            "Conference visitors hailed a ____ outside the railway terminal.",
        ),
        _mp_context_item(
            "sentence",
            "tie the rope",
            "/taɪ ðə rəʊp/",
            "系紧缆绳",
            "tie the robe",
            "/taɪ ðə rəʊb/",
            "系好长袍腰带",
            0,
            "Sailors hurried to ____ securely around the harbour post.",
        ),
        _mp_context_item(
            "sentence",
            "pack the van",
            "/pæk ðə væn/",
            "把设备装进货车",
            "back the van",
            "/bæk ðə væn/",
            "把货车倒车入位",
            1,
            "The driver checked both mirrors to ____ into the loading bay.",
        ),
    ],
    # 13. mp_14: /t/ vs /d/
    "mp_14": [
        _mp_context_item(
            "phrase",
            "white hall",
            "/waɪt hɔːl/",
            "粉刷洁白的大厅",
            "wide hall",
            "/waɪd hɔːl/",
            "宽敞开阔的大厅",
            0,
            "Morning sunlight brightened the ____ with limestone pillars.",
        ),
        _mp_context_item(
            "phrase",
            "spare seat",
            "/speə siːt/",
            "空余座位",
            "spare seed",
            "/speə siːd/",
            "备用良种",
            1,
            "Agronomists sealed ____ inside dry aluminium tins.",
        ),
        _mp_context_item(
            "sentence",
            "write the route",
            "/raɪt ðə ruːt/",
            "写下路线说明",
            "ride the route",
            "/raɪd ðə ruːt/",
            "骑行勘察这条路线",
            0,
            "Expedition leaders asked everyone to ____ on a waterproof card.",
        ),
        _mp_context_item(
            "sentence",
            "send a cart",
            "/send ə kɑːt/",
            "派出一辆手推车",
            "send a card",
            "/send ə kɑːd/",
            "寄出一张致谢贺卡",
            1,
            "Former students still ____ to their chemistry teacher every December.",
        ),
    ],
}

_GROUP_MP_15_UH_VS_AH: Dict[str, Any] = {
    "groupId": "mp_15",
    "atomId": "atom:clinic:phonetics_minimal_pairs",
    "title": "短央低元音与英音长后开元音辨音",
    "contrastLabel": "/ʌ/ vs /ɑː/",
    "tip": "短元音 /ʌ/ 舌位居中偏低、开口适中且收音短促干脆；英音长元音 /ɑː/ 舌根明显后缩下沉、口腔纵深打开且时长饱满（切忌把 cup /kʌp/ 与 carp /kɑːp/ 混成同一个“啊”）。",
    "spriteStageId": "v8",
    "spriteLessonId": "clinic_minimal_pairs",
    "audioType": "synthetic",
    "items": [
        {
            "tier": "word",
            "wordA": "cup",
            "ipaA": "/kʌp/",
            "zhA": "茶杯；奖杯",
            "wordB": "carp",
            "ipaB": "/kɑːp/",
            "zhB": "鲤鱼",
            "targetSide": 0,
        },
        {
            "tier": "word",
            "wordA": "luck",
            "ipaA": "/lʌk/",
            "zhA": "运气",
            "wordB": "lark",
            "ipaB": "/lɑːk/",
            "zhB": "云雀",
            "targetSide": 1,
        },
        {
            "tier": "word",
            "wordA": "cut",
            "ipaA": "/kʌt/",
            "zhA": "切割；削减",
            "wordB": "cart",
            "ipaB": "/kɑːt/",
            "zhB": "手推车",
            "targetSide": 0,
        },
        {
            "tier": "word",
            "wordA": "hut",
            "ipaA": "/hʌt/",
            "zhA": "小木屋；棚屋",
            "wordB": "heart",
            "ipaB": "/hɑːt/",
            "zhB": "心脏；核心",
            "targetSide": 1,
        },
        _mp_context_item(
            "phrase",
            "dark hut",
            "/dɑːk hʌt/",
            "昏暗的小木屋",
            "duck heart",
            "/dʌk hɑːt/",
            "鸭心",
            0,
            "Climbers sheltered inside a ____ until the hailstorm passed.",
        ),
        _mp_context_item(
            "phrase",
            "one cup",
            "/wʌn kʌp/",
            "一只瓷杯",
            "one carp",
            "/wʌn kɑːp/",
            "一条鲤鱼",
            1,
            "The garden pond held only ____ beneath the waterlilies.",
        ),
        _mp_context_item(
            "sentence",
            "cut the rope",
            "/kʌt ðə rəʊp/",
            "割断缆绳",
            "cart the rope",
            "/kɑːt ðə rəʊp/",
            "用手推车运走缆绳",
            0,
            "Crew members had to ____ swiftly when the winch jammed.",
        ),
        _mp_context_item(
            "sentence",
            "mend the hut",
            "/mend ðə hʌt/",
            "修补林间木屋",
            "mend the heart",
            "/mend ðə hɑːt/",
            "抚慰受创心灵",
            1,
            "Kindness and music can ____ after a difficult winter.",
        ),
    ],
    "source": dict(_PAIR_MP15_SOURCE),
}


def _build_minimal_pair_groups() -> List[Dict[str, Any]]:
    base_groups = load_legacy_minimal_pair_groups_excluding_teen_ty()
    if len(base_groups) != 13:
        raise RuntimeError(
            f"Expected 13 legacy minimal-pair groups excluding -teen/-ty, got {len(base_groups)}"
        )

    enriched: List[Dict[str, Any]] = []
    for grp in base_groups:
        gid = str(grp["groupId"])
        if gid not in _TIER_EXTENSIONS_BY_GROUP_ID:
            raise KeyError(f"Missing phrase/sentence tier extensions for legacy groupId={gid!r}")
        g_copy = copy.deepcopy(grp)
        if len(g_copy["items"]) != 4:
            raise RuntimeError(f"Expected 4 legacy word items in {gid}, got {len(g_copy['items'])}")
        g_copy["items"].extend(copy.deepcopy(_TIER_EXTENSIONS_BY_GROUP_ID[gid]))
        if len(g_copy["items"]) != 8:
            raise RuntimeError(f"Expected 8 total 3-tier items in {gid}, got {len(g_copy['items'])}")
        enriched.append(g_copy)

    enriched.append(copy.deepcopy(_GROUP_MP_15_UH_VS_AH))
    if len(enriched) != 14:
        raise RuntimeError(f"Expected 14 minimal-pair groups total, got {len(enriched)}")
    return enriched


MINIMAL_PAIR_GROUPS: List[Dict[str, Any]] = _build_minimal_pair_groups()
