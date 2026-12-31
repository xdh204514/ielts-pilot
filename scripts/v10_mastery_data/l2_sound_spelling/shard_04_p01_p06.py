# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II L2 Connected Speech & Prosody Shard (`shard_04_p01_p06.py`)
========================================================================================

Covers L2 Connected Speech & Prosody units `P01` through `P06` for `l2_sound_spelling_course`:
  - P01: 音节切分、词重音规律与后缀吸重音铁律
  - P02: 实词重读与虚词弱读缩约（Schwa /ə/ 听感破冰）
  - P03: 辅元连读、元元滑音与英音连接 /r/
  - P04: 爆破音失爆、辅音同化与复合省音
  - P05: 意群切分（Thought Groups）与英语等时重音节拍
  - P06: 句子焦点重音核（Nucleus）与升降语调表意
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

V10_DATA_DIR = Path(__file__).resolve().parent.parent
if str(V10_DATA_DIR) not in sys.path:
    sys.path.insert(0, str(V10_DATA_DIR))

from _shard_helpers import (  # noqa: E402
    DistractorInput,
    default_v10_source,
    interleave_stage3_drills,
    make_mcq_question,
    make_quick_check,
    make_variant,
)

SHARD_ID: str = "shard_04_p01_p06"
TARGET_PACK_KEY: str = "l2_sound_spelling_course"

_SOURCE: Dict[str, str] = default_v10_source(
    "English Pilot V10 L2 Connected Speech & Prosody Curriculum (P01-P06)"
)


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
            raise ValueError(f"Highlight span {span!r} not found in right_sentence {right_sentence!r}")
        hl_list.append({"text": span, "role": role, "label": label})
    return {
        "wrongSentence": wrong_sentence,
        "wrongNoteZh": wrong_note_zh,
        "rightSentence": right_sentence,
        "rightNoteZh": right_note_zh,
        "highlights": hl_list,
        "speakRightText": right_sentence,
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


def _cloze(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    grammar_tip: str,
    context_before: str,
    primary_answer: str,
    context_after: str,
    extra_answers: Sequence[str] = (),
) -> Dict[str, Any]:
    speak_text = f"{context_before}{primary_answer}{context_after}"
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
            "answers": [primary_answer, *extra_answers],
            "speakText": speak_text,
        },
    }


def _mcq_drill(
    drill_id: str,
    tier_label: str,
    branch_tag: str,
    error_tags: Sequence[str],
    title: str,
    script_text: str,
    speaker: str,
    gender: str,
    question_id: str,
    prompt_zh: str,
    correct_option: str,
    distractors: Sequence[DistractorInput],
    explanation_zh: str,
) -> Dict[str, Any]:
    return {
        "drillId": drill_id,
        "tierLabel": tier_label,
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "mcq_single",
            "title": title,
            "speakText": script_text,
            "audioScript": [
                {
                    "speaker": speaker,
                    "text": script_text,
                    "accent": "en-GB",
                    "gender": gender,
                }
            ],
            "questions": [
                make_mcq_question(
                    question_id,
                    prompt_zh,
                    correct_option,
                    distractors,
                    explanation_zh,
                )
            ],
        },
    }


def _shadow_drill(
    drill_id: str,
    branch_tag: str,
    error_tags: Sequence[str],
    zh_idea: str,
    sentences: Sequence[Tuple[str, str]],
) -> Dict[str, Any]:
    joined_speak = " ".join(en for en, _ in sentences)
    return {
        "drillId": drill_id,
        "tierLabel": "transfer",
        "branchTag": branch_tag,
        "errorTags": list(error_tags),
        "drill": {
            "kind": "speaking_short_shadow",
            "zhIdea": zh_idea,
            "speakText": joined_speak,
            "shortSentences": [{"en": en, "zh": zh} for en, zh in sentences],
        },
    }


# =============================================================================
# P01: 音节切分、词重音规律与后缀吸重音铁律
# =============================================================================
UNIT_P01: Dict[str, Any] = {
    "unitId": "P01",
    "atomId": "atom:clinic:phonetics_p01",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 1,
    "code": "P01",
    "titleZh": "音节切分、词重音规律与后缀吸重音铁律",
    "subtitleZh": "戒除词尾辅音拖音恶习，掌握双音节名动重音移位与学术后缀吸重音弱化规律",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么认识 photograph 却听不出 photography，还总把 worked 读成两拍 *work-uh？",
        "scenarioContextZh": "母语耳朵识别英文多音节词时，先抓“主重音落在第几拍”和“几个元音峰”，而不是逐个拼字母。",
        "contrastivePair": _pair(
            "*work-uh late / PHO-to-gra-phy / re-CORD书面的档案",
            "给词尾辅音乱塞央元音拖尾、派生后死守原词重音，会让熟词在真题语流里瞬间变成陌生词。",
            "Modern photography captures subtle details in every historical record.",
            "photography 重音被 -graphy 吸到第二音节 /fəˈtɒɡrəfi/，首音节满元音退化为 /ə/；名词 record 重音在首拍。",
            [
                ("photography", "subject", "后缀吸重音 /fəˈtɒɡrəfi/"),
                ("captures", "verb", "双音节重音在首拍"),
                ("record", "object", "名词前重 /ˈrekɔːd/"),
            ],
        ),
        "cognitiveInsightZh": "记单词不是只记拼写：数准“发声元音峰”定音节数，锁死“词性与后缀决定的重音核”，其余失重音节勇敢压扁成 /ə/。",
        "entryQuickCheck": make_quick_check(
            "p01_qc_01",
            "当名词 photograph 派生为 photography 再变为形容词 photographic 时，主重音与元音发生什么变化？",
            "主重音随后缀依次后移至倒数第三和倒数第二音节，失重音节退化为央元音",
            [
                (
                    "三个同源派生词始终把主重音死锁在首音节，所有元音均保持饱满双元音",
                    "忽略了 -graphy 与 -ic 的强吸重音效应，photography 首音节早已弱化为 /fə/ 而非 /ˈfəʊ/。",
                    "core:suffix_stress",
                ),
                (
                    "只有形容词把主重音移到词尾最后一个音节，其余两个名词均平摊音节重音",
                    "-ic 吸重音落在后缀前一音节 /ˈɡræf/ 而非 -ic 本身，且英语多音节词绝不平摊重音。",
                    "core:word_stress",
                ),
                (
                    "派生后缀每增加一个字母就必须给词尾辅音额外补读一个过渡央元音音节",
                    "音节数量仅取决于发声元音核数量，绝不能在词尾清辅音后硬塞中式拖音。",
                    "core:syllable_epenthesis",
                ),
            ],
            "photograph /ˈfəʊtəɡrɑːf/ -> photography /fəˈtɒɡrəfi/ -> photographic /ˌfəʊtəˈɡræfɪk/，重音移动直接改写元音音质。",
            speak_text="Modern photography relies on sharp photographic lenses.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p01_sl1_syllable",
                "branchTag": "syllable_peak",
                "badge": "语流切片 1",
                "headlineZh": "音节峰值计数铁律：一个发声元音核才算一拍，严禁辅音尾加 /ə/",
                "explanationZh": "汉语字字带元音，容易把英文词尾辅音群 worked /wɜːkt/、desk /desk/ 误读成 *work-uh、*desk-uh；其实不管前后簇拥几个辅音，只要只有一个发声元音峰就只有一拍。",
                "formulaText": "发声元音核数量 = 音节数 | worked /wɜːkt/ = 1 拍（严禁 *work-uh），comfortable /ˈkʌmftəbl/ = 3 拍",
                "contrastivePair": _pair(
                    "*work-uh-duh at the *desk-uh / com-for-ta-ble 四拍重读",
                    "给词尾辅音群硬添元音拍或把静默脱落的弱元音逐字念满，会彻底打乱听力音节对齐。",
                    "Several clerks worked late at the reception desk in comfortable chairs.",
                    "worked /wɜːkt/ 与 desk /desk/ 均为干脆单音节；comfortable 常速压缩为三音节 /ˈkʌmftəbl/。",
                    [
                        ("worked", "verb", "单音节 /wɜːkt/ 无拖音"),
                        ("desk", "object", "单音节辅音簇收尾"),
                        ("comfortable", "modifier", "常速三拍 /ˈkʌmftəbl/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p01_qc_02",
                    "在标准英式常速发音中，单词 strengths /streŋθs/ 与 worked /wɜːkt/ 分别包含几个音节？",
                    "两者都只有唯一一个发声元音核，因此均属于严格的单音节词",
                    [
                        (
                            "前者包含三个独立音节而后者包含两个音节，因为词尾辅音簇必须逐个配元音",
                            "把辅音字母数量误当成音节数，辅音簇 /ŋθs/ 和 /kt/ 不含元音核，绝不独立成拍。",
                            "core:syllable_epenthesis",
                        ),
                        (
                            "前者属于双音节词而后者属于三音节词，过去式后缀在任何动词后都单独成拍",
                            "-ed 仅在 /t, d/ 结尾（如 wanted）后读 /ɪd/ 增一拍，在清辅音 /k/ 后只发清音 /t/。",
                            "core:phonetics_p01",
                        ),
                        (
                            "两者在慢速朗读时各有四个音节，进入常速语流后才临时缩减成两个音节",
                            "即使在字典慢速示范音中，strengths 与 worked 也始终是纯粹的单音节词。",
                            "core:syllable_epenthesis",
                        ),
                    ],
                    "判断音节只数发声元音核：/e/ 与 /ɜː/ 各自撑起唯一音节峰，前后辅音簇连贯滑过不加 /ə/。",
                    speak_text="Several clerks worked late to review the strengths of the proposal.",
                ),
            },
            {
                "sliceId": "p01_sl2_pos_shift",
                "branchTag": "pos_stress_shift",
                "badge": "语流切片 2",
                "headlineZh": "双音节词性重音移位：名词/形容词重音在前，动词重音移后",
                "explanationZh": "大批同形双音节学术词靠重音区分词性：作名词或形容词时重读首音节（REcord, EXport, PREsent），作动词时重音后移且首音节弱化（reCORD, exPORT, preSENT）。",
                "formulaText": "名词/形容词 1st 音节重读 (/ˈrekɔːd/, /ˈekspɔːt/, /ˈpreznt/) vs 动词 2nd 音节重读 (/rɪˈkɔːd/, /ɪkˈspɔːt/, /prɪˈzent/)",
                "contrastivePair": _pair(
                    "sensors REcord the data / farms exPORT and sell proDUCE",
                    "名动重音颠倒会让听者把谓语动词误判为名词定语，打断实时句法解析。",
                    "Local farms export organic produce while sensors record the temperature.",
                    "动词 export /ɪkˈspɔːt/、record /rɪˈkɔːd/ 后重读；名词 produce /ˈprɒdjuːs/ 前重读指农产品。",
                    [
                        ("export", "verb", "动词后重 /ɪkˈspɔːt/"),
                        ("produce", "object", "名词前重 /ˈprɒdjuːs/"),
                        ("record", "verb", "动词后重 /rɪˈkɔːd/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p01_qc_03",
                    "听到句子 'Dr Clarke will present a brief present to our guest.' 时，两个 present 的发音差异是？",
                    "第一个作谓语动词重音在第二拍且首元音弱化，第二个作名词重音在第一拍",
                    [
                        (
                            "第一个作谓语动词重音在第一拍发饱满梅花音，第二个作宾语名词重音移至词尾",
                            "完全颠倒了双音节“名前动后”铁律：动词应读 /prɪˈzent/，名词礼物才读 /ˈpreznt/。",
                            "core:word_stress",
                        ),
                        (
                            "两个词拼写完全一致因此在英式标准语流中重音位置与元音音质毫无区别",
                            "present 是典型异音同形词，词性切换会同步触发重音位移与首元音 /e/ -> /ɪ/ 弱化。",
                            "core:phonetics_p01",
                        ),
                        (
                            "助动词 will 会强制把后方实义动词的重音吸回首音节以对齐句首专有名词",
                            "情态助动词本身弱读，绝不会篡改后方实义双音节动词固有的词重音位置。",
                            "core:word_stress",
                        ),
                    ],
                    "will 后接动词原形 /prɪˈzent/（后重）；冠词 a brief 后接单数可数名词 /ˈpreznt/（前重）。",
                    speak_text="Dr Clarke will present a brief present to our guest.",
                ),
            },
            {
                "sliceId": "p01_sl3_suffix",
                "branchTag": "suffix_stress_magnet",
                "badge": "语流切片 3",
                "headlineZh": "学术后缀吸重音铁律：-tion/-sion, -ic, -ity/-ety, -graphy 锁死前一拍",
                "explanationZh": "凡带 -tion/-sion、-ic、-ity/-ety、-graphy 的派生词，主重音一律被吸到该后缀紧邻的前一个音节上，原先重读的满元音随之坍缩为轻短的 /ə/ 或 /ɪ/。",
                "formulaText": "主重音 = 后缀 (-tion/-sion, -ic, -ity/-ety, -graphy) 前一音节 | eCOnomy /ɪˈkɒnəmi/ -> ecoNOmic /ˌiːkəˈnɒmɪk/",
                "contrastivePair": _pair(
                    "PHOtographic archives / eCOnomic transformation / CUriosity",
                    "套用词根原重音去听学术讲座，会在听到 /ˌiːkəˈnɒmɪk/ 和 /ˌkjʊəriˈɒsəti/ 时卡壳。",
                    "Photographic archives document the rapid economic transformation of coastal cities.",
                    "photographic 重读 /ˈɡræf/、economic 重读 /ˈnɒm/、transformation 重读 /ˈmeɪ/，全部精准落在后缀前一拍。",
                    [
                        ("Photographic", "modifier", "-ic 前重 /ˌfəʊtəˈɡræfɪk/"),
                        ("economic", "modifier", "-ic 前重 /ˌiːkəˈnɒmɪk/"),
                        ("transformation", "object", "-tion 前重 /ˌtrænsfəˈmeɪʃn/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p01_qc_04",
                    "名词 curiosity（由 curious + -ity 派生）与 invitation（由 invite + -ation 派生）的主重音分别落在哪一拍？",
                    "分别落在后缀前的 -os- 与 -ta- 音节上，严格服从吸重音后缀前移一位规律",
                    [
                        (
                            "始终停留在词根首音节 cu- 与次音节 -vi- 上，派生后缀绝不改变原词重音框架",
                            "混淆了中性后缀（如 -ness/-ly）与强吸重音后缀：-ity 和 -tion 必定把主重音拉向自身前一拍。",
                            "core:suffix_stress",
                        ),
                        (
                            "直接落在词尾后缀 -ty 与 -tion 本身上，并且把词尾音节拉长两倍以示词性转换",
                            "-ity 与 -tion 本身永远是非重读弱音节（/əti/、/ʃn/），被吸重读的是紧挨它们前面的那一拍。",
                            "core:suffix_stress",
                        ),
                        (
                            "在英式学术口语中首尾两个音节必须等量双主重读，中间所有过渡元音彻底静音脱落",
                            "英文单词至多一个主重音核加可选次重音，curiosity /ˌkjʊəriˈɒsəti/ 中间元音清晰保留并未脱落。",
                            "core:phonetics_p01",
                        ),
                    ],
                    "-ity 与 -tion 同属强吸重音后缀，主重音精准钉在它们前一拍：/ˌkjʊəriˈɒsəti/ 与 /ˌɪnvɪˈteɪʃn/。",
                    speak_text="Public curiosity grew after the museum sent out the official invitation.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _dictation(
                "p01_s3_d1",
                "locate",
                "syllable_peak",
                ["core:syllable_epenthesis", "core:phonetics_p01"],
                "听清词尾清辅音簇收尾的单音节动词与名词，切勿被脑补拖音干扰拼写。",
                "The research team worked through six strict safety checks.",
                "The research team ____ through six ____ safety ____.",
                ["worked", "strict", "checks"],
            ),
            _mcq_drill(
                "p01_s3_d2",
                "locate",
                "pos_stress_shift",
                ["core:word_stress", "core:phonetics_p01"],
                "双音节名动重音定位",
                "Well, our team will export fresh produce to northern markets next month.",
                "A",
                "female",
                "p01_mcq_01",
                "结合音频句法位置，句中 export 与 produce 的重音模式分别是？",
                "前者作谓语动词重音在第二音节，后者作宾语名词重音在第一音节",
                [
                    (
                        "两个双音节词均作名词成分使用，因此主重音全部固定在各自第一音节",
                        "will 后紧接的 export 是全句谓语动词原形，必须后重读为 /ɪkˈspɔːt/ 而非名词读法。",
                        "core:word_stress",
                    ),
                    (
                        "前者重音落在首音节而后者重音落在第二音节，与常规名动规律恰好相反",
                        "颠倒了句法角色：fresh 修饰的名词农产品 produce 必须前重读 /ˈprɒdjuːs/。",
                        "core:word_stress",
                    ),
                    (
                        "两个词为了配合将来时间状语都必须把主重音移到词尾并额外延长尾辅音",
                        "双音节名词 produce 的主重音不受句子时态影响，固定落在首音节。",
                        "core:phonetics_p01",
                    ),
                ],
                "will export 为谓语动词（后重 /ɪkˈspɔːt/），fresh produce 为形容词+不可数名词“农产品”（前重 /ˈprɒdjuːs/）。",
            ),
            _cloze(
                "p01_s3_d3",
                "locate",
                "suffix_stress_magnet",
                ["core:suffix_stress", "core:phonetics_p01"],
                "注意听辨 -graphy 吸重音导致首音节弱化为 /fə/ 的四音节学术名词。",
                "The gallery hosted a retrospective exhibition on aerial ",
                "photography",
                " last autumn.",
            ),
            _mcq_drill(
                "p01_s3_d4",
                "discriminate",
                "syllable_peak",
                ["core:syllable_epenthesis", "core:phonetics_p01"],
                "常速弱元音省拍与单音节听辨",
                "Honestly, the wooden benches in the courtyard felt surprisingly comfortable after the walk.",
                "B",
                "male",
                "p01_mcq_02",
                "音频中 walked 的同源名词 walk 与形容词 comfortable 在自然英音里分别有几拍？",
                "前者为无拖音的一拍单音节，后者因弱元音压缩常读作紧凑的三拍",
                [
                    (
                        "前者因词尾爆破辅音多出一拍读成两拍，后者按拼写元音严格读满五拍",
                        "walk /wɔːk/ 绝不在 /k/ 后加 /ə/ 拖音，comfortable 也从不存在五个音节。",
                        "core:syllable_epenthesis",
                    ),
                    (
                        "两者在正式英式发音中都必须读成等长的两拍双音节以维持句末节奏对称",
                        "walk 只有一个长元音核 /ɔː/，而 comfortable /ˈkʌmftəbl/ 至少保留三个元音/成音节核。",
                        "core:phonetics_p01",
                    ),
                    (
                        "前者读作单音节但后者把重音移到词尾后缀 -ble 上并拉长成四个重读音节",
                        "comfortable 的主重音始终在首音节 /ˈkʌmf/，词尾 -ble 是极轻的成音节辅音。",
                        "core:word_stress",
                    ),
                ],
                "walk /wɔːk/ 仅 1 拍；comfortable 在常速英音中省去中间弱元音，压缩为 3 拍 /ˈkʌmftəbl/。",
            ),
            _cloze(
                "p01_s3_d5",
                "discriminate",
                "pos_stress_shift",
                ["core:word_stress", "core:phonetics_p01"],
                "听辨不定式符号后重音在第二拍（首音节弱读为 /rɪ/）的双音节实义动词原形。",
                "Field biologists use waterproof tablets to ",
                "record",
                " bird calls at dawn.",
            ),
            _mcq_drill(
                "p01_s3_d6",
                "discriminate",
                "suffix_stress_magnet",
                ["core:suffix_stress", "core:phonetics_p01"],
                "后缀吸重音与元音央化辨析",
                "Lately, rapid economic shifts have sparked intense curiosity among urban planners.",
                "A",
                "female",
                "p01_mcq_03",
                "对比词根 economy 与句中 economic，主重音移动造成了哪一处关键听感变化？",
                "主重音被后缀拉向第三拍，原第二拍满元音随之退化为轻短央元音 /ə/",
                [
                    (
                        "主重音从第二拍退回首音节，同时把后缀 -ic 读成带双元音的重读开音节",
                        "-ic 吸重音落在自身前一拍 -nom- 上，首拍仅带次重音，且 -ic 读短音 /ɪk/。",
                        "core:suffix_stress",
                    ),
                    (
                        "两个词的主重音位置分毫不差，只是形容词在词尾额外增加了一个静音音节",
                        "economy 重读第二拍 /ɪˈkɒnəmi/，而 economic 重读第三拍 /ˌiːkəˈnɒmɪk/，重音明显后移。",
                        "core:suffix_stress",
                    ),
                    (
                        "形容词内部所有元音一律弱化为央元音 /ə/，整词不再保留任何饱满重读元音",
                        "被 -ic 锁定的主重音节 -nom- 必须发饱满清晰的短元音 /ˈnɒm/，绝不可能全词弱化。",
                        "core:phonetics_p01",
                    ),
                ],
                "economy /ɪˈkɒnəmi/ 重音在第二拍；加 -ic 后重音后移到第三拍 /ˌiːkəˈnɒmɪk/，第二拍随之弱化为 /kə/。",
            ),
            _dictation(
                "p01_s3_d7",
                "transform",
                "pos_stress_shift",
                ["core:word_stress", "core:phonetics_p01"],
                "同一句内先后出现前重读名词与后重读动词，根据重音落点精准还原拼写。",
                "Please keep a written record before you present your findings.",
                "Please keep a ____ ____ before you ____ your findings.",
                ["written", "record", "present"],
            ),
            _dictation(
                "p01_s3_d8",
                "transform",
                "suffix_stress_magnet",
                ["core:suffix_stress", "core:phonetics_p01"],
                "连续两个带 -ic 吸重音后缀的学术形容词，抓准后缀前一拍重音还原全词。",
                "Rapid economic growth reshaped the photographic industry within a decade.",
                "Rapid ____ growth reshaped the ____ ____ within a decade.",
                ["economic", "photographic", "industry"],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p01_s4_d1",
                "transfer",
                "suffix_stress_magnet",
                ["core:suffix_stress", "core:phonetics_p01"],
                "综合解码过去式无拖音词尾与 -ic 学术后缀吸重音形容词。",
                "Our faculty invited two specialists in geographic data analysis.",
                "Our faculty ____ two ____ in ____ data analysis.",
                ["invited", "specialists", "geographic"],
            ),
            _cloze(
                "p01_s4_d2",
                "transfer",
                "pos_stress_shift",
                ["core:word_stress", "core:suffix_stress"],
                "先听后重读双音节谓语动词，再抓取 -ic 前一拍重读的学术定语形容词。",
                "Weather buoys automatically ",
                "record atmospheric",
                " pressure every fifteen minutes.",
            ),
            _shadow_drill(
                "p01_s4_d3",
                "pos_stress_shift",
                ["core:word_stress", "core:syllable_epenthesis"],
                "跟读对比双音节名动重音移位，并保持 worked / desk 词尾干脆收音零拖音（无麦克风可豁免）",
                [
                    (
                        "Local workshops export handmade pottery while clerks keep a detailed record.",
                        "当地工坊出口手工陶器，同时文员保存详细记录。",
                    ),
                    (
                        "Researchers worked late at the central desk to present the survey results.",
                        "研究人员在中央办公桌前工作到很晚以展示调查结果。",
                    ),
                ],
            ),
            _shadow_drill(
                "p01_s4_d4",
                "suffix_stress_magnet",
                ["core:suffix_stress", "core:phonetics_p01"],
                "跟读练习 -graphy / -ic / -tion 吸重音节奏，主动把失重音节压轻为 /ə/（无麦克风可豁免）",
                [
                    (
                        "Modern photography and photographic archives reveal dramatic economic changes.",
                        "现代摄影术与摄影档案揭示了剧烈的经济变迁。",
                    ),
                    (
                        "Scientific curiosity drove the rapid transformation of renewable energy.",
                        "科学好奇心推动了可再生能源的快速转型。",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p01_1",
                "cardType": "rule",
                "ruleTitleZh": "音节元音核计数与双音节“名前动后”重音移位律",
                "coreFormula": "1 元音峰 = 1 音节（词尾辅音零 /ə/ 拖音）| 双音节同形词：名词/形容词重首拍，动词重次拍",
                "pitfallSummaryZh": "切勿把 worked 念成两拍 *work-uh；听到 /rɪˈkɔːd, prɪˈzent, ɪkˈspɔːt/ 必判为动词而非名词。",
                "remediationRoute": {
                    "unitId": "P01",
                    "atomId": "atom:clinic:phonetics_p01",
                    "stageIndex": 2,
                    "sliceId": "p01_sl2_pos_shift",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P01&stage=2",
                    "labelZh": "回看 P01 音节切分与名动重音移位切片",
                },
                "variants": [
                    make_variant(
                        "p01_v1",
                        "句中 'The studio will record a new record this winter.' 两个 record 的重音如何区分？",
                        "前者在助动词后重读第二拍作动词，后者在冠词后重读首拍作名词",
                        [
                            (
                                "第一个作谓语动词重读首音节，第二个作宾语名词重读第二音节并弱化首拍",
                                "把双音节名动重音完全搞反：动词录制必须重读第二拍，名词唱片才重读首拍。",
                                "core:word_stress",
                            ),
                            (
                                "两个词在同一句内必须统一读成前重音，以免相邻重音节发生节奏冲突",
                                "词性决定的词重音不会因同句复现而抹平，母语者正靠一后一前瞬间分辨动宾。",
                                "core:phonetics_p01",
                            ),
                            (
                                "两个词都必须在词尾爆破音 /d/ 后补读一个轻元音 /ə/ 才能凑足三个音节",
                                "record 无论作名词还是动词都只有两个元音核，词尾 /d/ 绝不可加拖音。",
                                "core:syllable_epenthesis",
                            ),
                        ],
                        "双音节名动异音铁律：will record 为动词 /rɪˈkɔːd/，a new record 为名词 /ˈrekɔːd/。",
                        speak_text="The studio will record a new record this winter.",
                        example_sentence="The studio will record a new record this winter.",
                        example_zh="这家录音棚今年冬天将录制一张新唱片。",
                    ),
                    make_variant(
                        "p01_v2",
                        "为什么中国学习者容易在听力中漏听 'They helped three tourists.' 里的过去式 helped？",
                        "误按中式拖音期待多出一拍，没料到清辅音后加词尾仍是干脆单音节",
                        [
                            (
                                "因为英式口语在数词 three 前从不发音任何规则动词的过去式后缀成分",
                                "helped 词尾 /pt/ 虽紧凑闭塞，但仍是规范过去式单音节结构而非语法省略。",
                                "core:tense_boundary",
                            ),
                            (
                                "因为动词 help 加 -ed 后主重音会转移到词尾后缀上并改变词根核心元音",
                                "helped 只有一个元音核 /e/，-ed 在清辅音 /p/ 后仅发清辅音 /t/，不构成新音节。",
                                "core:syllable_epenthesis",
                            ),
                            (
                                "因为代词 They 在常速语流里吸收了后方实义动词的元音核使其彻底失声",
                                "实义动词 helped 是句中核心重读信息词，元音 /e/ 清晰响亮绝不会失声。",
                                "listening_distractor",
                            ),
                        ],
                        "helped /helpt/ 仅含唯一元音核 /e/，只有 1 个音节；戒除 *help-uh 多拍预期才能听准单音节过去式。",
                        speak_text="They helped three tourists find the platform.",
                        example_sentence="They helped three tourists find the platform.",
                        example_zh="他们帮三位游客找到了站台。",
                    ),
                    make_variant(
                        "p01_v3",
                        "在音频 'Imports fell while companies tried to export green technology.' 中，Imports 与 export 重音分别在哪？",
                        "句首复数名词重音落在第一音节，不定式后的实义动词重音落在第二音节",
                        [
                            (
                                "句首复数名词因带词尾 -s 重音后移至次拍，不定式动词重音退回首音节",
                                "复数词尾 -s 从不改变词重音位置，Imports 作名词固定重读首拍，export 作动词重读次拍。",
                                "core:word_stress",
                            ),
                            (
                                "两个进出口相关术语不论充当主语还是谓语都必须重读前缀 im- 与 ex- 以示对比",
                                "只有对比强调两个前缀本身时才临时移重音；常规陈述句中动词 export 重音在第二拍 -port。",
                                "core:word_stress",
                            ),
                            (
                                "两个词在常速商业报道中均读作三音节词，必须在词尾 /t/ 后附带过渡央元音",
                                "import 与 export 均为标准双音节词，词尾塞音或擦音后严禁添加多余元音拍。",
                                "core:syllable_epenthesis",
                            ),
                        ],
                        "句首主语 Imports 为名词（前重 /ˈɪmpɔːts/），to export 为不定式动词（后重 /ɪkˈspɔːt/）。",
                        speak_text="Imports fell while companies tried to export green technology.",
                        example_sentence="Imports fell while companies tried to export green technology.",
                        example_zh="进口量下降，与此同时企业设法出口绿色技术。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p01_2",
                "cardType": "rule",
                "ruleTitleZh": "四大强吸重音学术后缀铁律（-tion/-sion, -ic, -ity/-ety, -graphy）",
                "coreFormula": "词干 + (-tion/-sion | -ic | -ity/-ety | -graphy) -> 主重音强制钉在后缀前一拍 + 原重元音弱化为 /ə/",
                "pitfallSummaryZh": "听力遇到派生学术词时，别按基础词根找原元音，抓“后缀前一拍高音峰 + 前方弱化 /ə/”秒认同族词。",
                "remediationRoute": {
                    "unitId": "P01",
                    "atomId": "atom:clinic:phonetics_p01",
                    "stageIndex": 2,
                    "sliceId": "p01_sl3_suffix",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P01&stage=2",
                    "labelZh": "回看 P01 学术后缀吸重音与元音弱化切片",
                },
                "variants": [
                    make_variant(
                        "p01_v4",
                        "由 geography 派生为形容词 geographic 时，主重音从哪一个音节移动到哪一个音节？",
                        "主重音从原本的第二音节向后移至倒数第二拍 -graph- 音节上",
                        [
                            (
                                "始终停留在首音节 ge- 上保持不变，两个派生后缀均属于不改重音的中性词尾",
                                "-graphy 与 -ic 都是强吸重音后缀，geography 重读 -og-，geographic 则进一步后移至 -graph-。",
                                "core:suffix_stress",
                            ),
                            (
                                "从词尾最后一个音节 -phy 倒退回首音节 ge-，并把中间辅音群彻底静音省去",
                                "-phy 本身从不承担主重音，geographic 的主重音后移到了倒数第二拍 -graph-。",
                                "core:suffix_stress",
                            ),
                            (
                                "直接跳到形容词尾 -ic 本身上重读为长元音，其余前面三个音节一律平读",
                                "后缀 -ic 本身永远轻读为短音 /ɪk/，它吸引主重音落在紧邻它前面的 -graph- 音节上。",
                                "core:phonetics_p01",
                            ),
                        ],
                        "geography /dʒiˈɒɡrəfi/（-graphy 前一拍重读）-> geographic /ˌdʒiːəˈɡræfɪk/（-ic 前一拍重读）。",
                        speak_text="Geographic barriers shaped the dialect of the mountain valley.",
                        example_sentence="Geographic barriers shaped the dialect of the mountain valley.",
                        example_zh="地理屏障塑造了这处山谷的方言。",
                    ),
                    make_variant(
                        "p01_v5",
                        "名词 variety（由 vary + -ety 派生）在英式学术听力中的标准主重音落在哪里？",
                        "受吸重音后缀支配落在第二音节上，原首音节同步弱化为轻短央元音",
                        [
                            (
                                "死守动词原形 vary 的首音节重音读作 /ˈveəriəti/，首拍保留饱满双元音",
                                "-ety 与 -ity 同属强吸重音后缀，会把主重音拉到第二拍 /ˈraɪ/，首拍随之退化为 /və/。",
                                "core:suffix_stress",
                            ),
                            (
                                "落在词尾最后一个音节 -ty 上并读成开音节重读双元音以突显抽象名词身份",
                                "词尾 -ety 永远读作非重读弱音 /əti/，主重音必须落在后缀紧邻的前一音节上。",
                                "core:suffix_stress",
                            ),
                            (
                                "压缩为无分化的单音节词，中间双元音与弱元音在常速讲座里全部脱落消失",
                                "variety /vəˈraɪəti/ 包含清晰的三元音/双元音核，即使常速也绝不会缩成单音节。",
                                "core:syllable_epenthesis",
                            ),
                        ],
                        "vary /ˈveəri/ 加上吸重音后缀 -ety 后，主重音移至后缀前一拍 /vəˈraɪəti/，首拍弱化为 /və/。",
                        speak_text="The botanical garden protects a wide variety of alpine plants.",
                        example_sentence="The botanical garden protects a wide variety of alpine plants.",
                        example_zh="植物园保护着种类繁多的高山植物。",
                    ),
                    make_variant(
                        "p01_v6",
                        "对比形容词 academic（对比名词 academy），哪一项准确描述了重音与首音节元音的联动变化？",
                        "名词重读第二拍且首拍弱读，变形容词后主重音后移至第三拍且首拍添次重音",
                        [
                            (
                                "两个词的主重音都固定在首音节 ac- 上，后面三个音节无论词性如何全部轻读为 /ə/",
                                "academy 主重音在第二拍 /əˈkædəmi/，academic 主重音在第三拍 /ˌækəˈdemɪk/，均不在首拍。",
                                "core:suffix_stress",
                            ),
                            (
                                "academy 主重音在词尾 -my 上，变成形容词 academic 后主重音才前移到第二拍 -ca-",
                                "完全记反方向：后缀 -ic 把主重音从第二拍 -ca- 向后拉到了第三拍 -dem- 上。",
                                "core:suffix_stress",
                            ),
                            (
                                "两个词唯一发音差异是在词尾多加一个辅音 /k/，所有音节的重音与元音零变化",
                                "忽略了 -ic 强吸重音引发的骨牌效应：academy 的 /ˈkæd/ 在 academic 中弱化成了 /kə/！",
                                "core:phonetics_p01",
                            ),
                        ],
                        "academy /əˈkædəmi/ -> academic /ˌækəˈdemɪk/：-ic 吸走主重音至 -dem-，原主重拍 -ca- 坍缩为 /kə/。",
                        speak_text="Academic journals require transparent research methods.",
                        example_sentence="Academic journals require transparent research methods.",
                        example_zh="学术期刊要求透明的研究方法。",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# P02: 实词重读与虚词弱读缩约（Schwa /ə/ 听感破冰）
# =============================================================================
UNIT_P02: Dict[str, Any] = {
    "unitId": "P02",
    "atomId": "atom:clinic:phonetics_p02",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 2,
    "code": "P02",
    "titleZh": "实词重读与虚词弱读缩约（Schwa /ə/ 听感破冰）",
    "subtitleZh": "识破介词、冠词与助动词的央元音 /ə/ 伪装，秒辨 can 与 can't 的肯定否定生死线",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么精听听写时大词全写对了，中间的 of / to / for / have been 却总是集体消失？",
        "scenarioContextZh": "英语靠“音量与时长反差”传递重点：承载核心意义的实词高亢饱满，纯粹粘合语法的虚词全部缩成一闪而过的 /ə/。",
        "contrastivePair": _pair(
            "A CUP OF COFFEE AND A SLICE OF TOAST WERE ON THE TABLE.",
            "期待录音把 of /ɒv/、and /ænd/、were /wɜː/ 按单词表强读音逐字念满，必然在真实常速语流里扑空。",
            "A cup of coffee and a slice of toast were waiting on the table.",
            "实词 cup, coffee, slice, toast, waiting, table 清晰重读；of /əv/, and /ən/, were /wə/ 压轻为背景拍。",
            [
                ("cup", "subject", "实词重读峰"),
                ("of", "signal", "虚词弱读 /əv/"),
                ("waiting", "verb", "实义动词重读"),
            ],
        ),
        "cognitiveInsightZh": "听写漏小词不是耳朵聋，而是大脑还在等“字典强读音”！建立“抓实词骨架 + 听 /ə/ 轻拍结合句法补虚词”才是母语解码逻辑。",
        "entryQuickCheck": make_quick_check(
            "p02_qc_01",
            "在常速句子 'Students have been waiting for an answer from the dean.' 中，哪些词会退化为含 /ə/ 或短 /ɪ/ 的弱读式？",
            "双助动词、两个介词与两个冠词全部退化为含央元音或短元音的轻短弱读式",
            [
                (
                    "名词 Students、answer、dean 与实义分词 waiting 全部退化为无重音央元音",
                    "搞反了实词与虚词层级：名词与核心实义动词承载句子关键信息，必须清晰重读。",
                    "core:weak_form_schwa",
                ),
                (
                    "整句话所有十一个单词在正式校园对话中都必须按词典孤立强读音等时长朗读",
                    "即便在严谨学术讲座中，非对比强调的介词、冠词和助动词也恒定采用弱读式。",
                    "core:phonetics_p02",
                ),
                (
                    "只有句首主语后的第一个助动词弱读，后面的介词 for 与 from 必须重读拉长",
                    "介词 for /fə/ 与 from /frəm/ 在名词宾语前同样是非重读虚词，不会无故拉长重读。",
                    "core:weak_form_schwa",
                ),
            ],
            "Students / waiting / answer / dean 为重读实词；have been /əv bɪn/、for /fə/、an /ən/、from /frəm/、the /ðə/ 均弱读。",
            speak_text="Students have been waiting for an answer from the dean.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p02_sl1_hierarchy",
                "branchTag": "content_vs_function",
                "badge": "语流切片 1",
                "headlineZh": "实词重读 vs 虚词退让：名词、实义动词、形容词与否定词撑起听感骨架",
                "explanationZh": "即使抽掉所有虚词，只留实词（commuters, travel, city centre, train, weekday）听者也能懂八成句意；因此英语把音高和时长全给实词，把冠词、介词、人称代词和肯定助动词压成轻拍。",
                "formulaText": "重读实词 (名词/实义动词/形容词/副词/否定词) vs 弱读虚词 (冠词/介词/代词/连词/肯定助动词 -> /ə/)",
                "contrastivePair": _pair(
                    "MOST commuters TO THE city BY train AT eight",
                    "错把介词 to / the / by / at 抬成重拍，既掩盖核心实词，又让口语听起来机械生硬。",
                    "Most commuters travel to the city centre by train every weekday.",
                    "重音精准落在 Most, commuters, travel, city centre, train, every weekday 上；to /tə/、the /ðə/ 轻滑而过。",
                    [
                        ("commuters", "subject", "重读实词主语"),
                        ("travel", "verb", "重读实义谓语"),
                        ("to the", "signal", "连续虚词弱读 /tə ðə/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p02_qc_02",
                    "在常规无特殊对比的陈述句 'She handed her notebook to a colleague.' 里，哪一组词承担自然重读？",
                    "实义谓语动词以及句中两个核心单数可数名词共同承担清晰重读音峰",
                    [
                        (
                            "人称代词 She、物主限定词 her、介词 to 与不定冠词 a 承担全句最高重音",
                            "代词、限定词、介词与冠词全属典型功能虚词，无对比意图时一律弱读退让。",
                            "core:weak_form_schwa",
                        ),
                        (
                            "只有句首代词 She 与介词 to 重读，后面的双音节名词全部降为轻声附庸",
                            "句首主格代词 She 与介词 to /tə/ 均非新信息核心，重音必落在实义动词与名词上。",
                            "core:phonetics_p02",
                        ),
                        (
                            "全句仅最后一个音节重读，前面所有动词与名词一律压扁成单调央元音 /ə/",
                            "句末名词虽是默认重音核，但前文实义动词 handed 与宾语 notebook 同样保有次级词重音。",
                            "core:weak_form_schwa",
                        ),
                    ],
                    "代词 She / her (/hə ~ ə/)、介词 to (/tə/)、冠词 a (/ə/) 全为弱读虚词；实词 handed、notebook、colleague 重读。",
                    speak_text="She handed her notebook to a colleague.",
                ),
            },
            {
                "sliceId": "p02_sl2_schwa_prep",
                "branchTag": "preposition_aux_schwa",
                "badge": "语流切片 2",
                "headlineZh": "高频虚词 Schwa /ə/ 变形谱：of /əv/, to /tə/, for /fə/, have been /əv bɪn/",
                "explanationZh": "听写头号丢分王正是这四组缩约：of 缩成 /əv/（常连读前词尾）、to 缩成 /tə/、for 在辅音前缩成 /fə/、现在完成进行时 have been 缩成极轻的 /əv bɪn/。",
                "formulaText": "of -> /əv/ | to + C -> /tə/ | for + C -> /fə/ | have been -> /əv bɪn/ (h 常见脱落)",
                "contrastivePair": _pair(
                    "collecting samples OF water FOR three months (*have-uh BEE-n)",
                    "等不到 /hæv biːn/ 和 /fɔː/，结果把 have been 漏写成空缺，把 for three 误听成 a three。",
                    "Researchers have been collecting samples of river water for three months.",
                    "have been 轻滑为 /əv bɪn/ 把重拍让给 collecting；of 读 /əv/，for 读 /fə/，靠完成进行时态语法即可锁死。",
                    [
                        ("have been", "signal", "助动词群弱读 /əv bɪn/"),
                        ("of", "signal", "介词弱读 /əv/"),
                        ("for", "signal", "介词弱读 /fə/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p02_qc_03",
                    "录音中听到 /ðeɪv bɪn ˈweɪtɪŋ fə ˈtuː ˈaʊəz/，符合规范书面语法的完整还原应当是？",
                    "They have been waiting for two hours.",
                    [
                        (
                            "They of bin waiting for a two hours.",
                            "掉进弱读同音陷阱：代词后 /v bɪn/ 必为助动词 have been，数词 two hours 前 /fə/ 必为介词 for。",
                            "core:weak_form_schwa",
                        ),
                        (
                            "They waiting there for two full hours.",
                            "漏掉 have been 会造成无助动词的残缺谓语 *They waiting，违背完整时态句法。",
                            "core:tense_boundary",
                        ),
                        (
                            "They had being waited from two hours.",
                            "/ðeɪv/ 是 they have 而非 they had，且后接主动现在分词 waiting，绝非被动语态。",
                            "core:tense_boundary",
                        ),
                    ],
                    "现在完成进行时 have been + doing 在语流中恒定弱读为 /(h)əv bɪn/，时间段前 /fə/ 还原为介词 for。",
                    speak_text="They have been waiting for two hours.",
                ),
            },
            {
                "sliceId": "p02_sl3_can_cant",
                "branchTag": "can_vs_cant_polarity",
                "badge": "语流切片 3",
                "headlineZh": "肯定弱读 vs 否定重读：秒辨 can /kən/ 与 can't /kɑːnt/ 的元音密码",
                "explanationZh": "千万别靠抓词尾 /t/ 来分辨 can 和 can't（/t/ 遇后方辅音极易失爆无声）！真正零失误的标尺是：肯定 can 弱读为极短 /kən/ 只重读后方动词；否定 can't 永远重读为饱满长元音 /kɑːnt/！",
                "formulaText": "肯定：弱读 /kən/ + 重读实义动词 (can ˈborrow) vs 否定：重读长音 /ˈkɑːnt/ + 重读动词 (ˈcan't ˈenter)",
                "contrastivePair": _pair(
                    "死盯词尾有没有爆破声 /t/ 来猜是能还是不能",
                    "一旦后接辅音（如 can't park /kɑːn(t) pɑːk/），词尾 /t/ 憋气不爆破，只听 /t/ 必猜反句意！",
                    "Visitors can borrow audio guides, whereas guests can't access the laboratory.",
                    "前半句 can 压扁为极轻的 /kən/ 紧贴 borrow；后半句否定词 can't 亮出响亮长后元音 /ˈkɑːnt/。",
                    [
                        ("can borrow", "verb", "肯定弱拍 /kən ˈbɒrəʊ/"),
                        ("can't access", "signal", "否定重拍长音 /ˈkɑːnt/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p02_qc_04",
                    "在英式听力对话 'You can't park near the fire exit.' 中，即使 park 前的 /t/ 失爆，靠什么一秒锁定是否定？",
                    "靠情态词自身扛起强重拍并发出饱满长后元音，绝非轻短弱读央元音",
                    [
                        (
                            "只能靠句末名词 exit 的声调突然升高八度来反推前文情态动词必然带否定后缀",
                            "普通禁止类陈述句句末采用降调收尾，判断肯定与否定的核心声学线索就在情态词元音与重音上。",
                            "core:phonetics_p02",
                        ),
                        (
                            "肯定与否定在英音中元音与重音完全相同，只能靠说话人停顿三秒钟来暗示否定",
                            "英音中肯定弱读 /kən/ 与否定重读 /kɑːnt/ 元音舌位、时长和重拍截然不同，无需任何停顿。",
                            "core:weak_form_schwa",
                        ),
                        (
                            "只要后接实义动词以爆破音 /p/ 开头，肯定情态动词也会自动拉长变音为 /kɑːn/",
                            "后接什么辅音都不会让非强调肯定式 can 变成 /kɑːn/；肯定常速始终保持轻短 /kən/。",
                            "listening_distractor",
                        ),
                    ],
                    "英音 can 常规肯定必弱读 /kən/，而否定 can't 必重读且元音变为开口后长音 /ɑː/，哪怕 /t/ 失爆也一耳朵可辨。",
                    speak_text="You can't park near the fire exit.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _dictation(
                "p02_s3_d1",
                "locate",
                "content_vs_function",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "抓准重读实词骨架的同时，把中间轻滑而过的介词与冠词完整补齐。",
                "A group of students walked to the library after lunch.",
                "____ group ____ students walked ____ ____ library after lunch.",
                ["A", "of", "to", "the"],
            ),
            _cloze(
                "p02_s3_d2",
                "locate",
                "preposition_aux_schwa",
                ["core:weak_form_schwa", "core:tense_boundary"],
                "句末有明确持续时间段，听辨主语后缩约为 /əv bɪn/ 的现在完成进行时双助动词。",
                "Marine biologists ",
                "have been",
                " tracking whale migrations for six years.",
            ),
            _mcq_drill(
                "p02_s3_d3",
                "locate",
                "can_vs_cant_polarity",
                ["core:weak_form_schwa", "listening_distractor"],
                "肯定弱读与否定重读极性听辨",
                "Just a reminder, students can reserve a study room online, but they can't bring hot food inside.",
                "A",
                "female",
                "p02_mcq_01",
                "根据音频中的情态词弱读 /kən/ 与重读 /kɑːnt/，图书馆自习室的真实规定是？",
                "允许学生在线预约自习室，但严禁把热食带进室内",
                [
                    (
                        "既不允许在线预约自习室，也严禁携带任何热食进入室内区域",
                        "前半句 reserve 前是极轻短的弱读 /kən/ 而非重读 /kɑːnt/，表示允许在线预约。",
                        "listening_distractor",
                    ),
                    (
                        "暂时无法在线预约自习室，但允许学生在室内自由享用热食",
                        "把前后两句的肯定弱读 /kən/ 与否定重读长音 /kɑːnt/ 完全听反了。",
                        "core:weak_form_schwa",
                    ),
                    (
                        "既支持在线预约自习室，也允许学生把热食带进自习室内食用",
                        "忽略了转折连词 but 后重读响亮的否定长元音 /kɑːnt/（即便词尾 /t/ 遇 /b/ 失爆）。",
                        "listening_distractor",
                    ),
                ],
                "前半句 can 弱读为 /kən rɪˈzɜːv/（肯定允许），but 后 can't 重读为 /ˈkɑːnt ˈbrɪŋ/（否定禁止）。",
            ),
            _dictation(
                "p02_s3_d4",
                "discriminate",
                "preposition_aux_schwa",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "连续出现介词弱读 /fə/ 与 /əv/，结合量词搭配还原真实小词。",
                "We paused for a couple of minutes outside the lecture hall.",
                "We paused ____ ____ couple ____ minutes outside the lecture hall.",
                ["for", "a", "of"],
            ),
            _mcq_drill(
                "p02_s3_d5",
                "discriminate",
                "content_vs_function",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "实词重拍与代词弱化听辨",
                "Luckily, the tutor gave them a clear checklist before the field trip.",
                "B",
                "male",
                "p02_mcq_02",
                "音频中宾格代词 them 在实义动词 gave 与冠词 a 之间发生了怎样的自然弱读？",
                "元音退化为轻短央元音 /ðəm/，紧贴前文重读实义动词轻快滑过",
                [
                    (
                        "重读为饱满长元音并拉长双唇鼻音，响度显著盖过后面的复合名词 checklist",
                        "宾格人称代词回指已知对象，属于非对比虚词，绝不会压过核心新信息名词 checklist。",
                        "core:weak_form_schwa",
                    ),
                    (
                        "与后面的不定冠词合并改读为指示代词 those，在语流中彻底改变单复数语法属性",
                        "语音弱化只把元音 /e/ 央化为 /ə/（/ðəm/），绝不会篡改词汇变成复数指示词 those。",
                        "core:phonetics_p02",
                    ),
                    (
                        "在常速英音中必须在代词前后各停顿半秒钟，以防听者把间接宾语与直接宾语混淆",
                        "双宾语 gave them a checklist 连成一个紧凑节奏群一气呵成，中间毫无停顿。",
                        "core:thought_group",
                    ),
                ],
                "双宾结构中实义动词 gave 与核心名词 checklist 重读，中间代词 them 与冠词 a 均压扁为 /ðəm ə/。",
            ),
            _cloze(
                "p02_s3_d6",
                "discriminate",
                "preposition_aux_schwa",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "情态动词后接弱读 /əv/ + 过去分词表示对过去的遗憾推测，切勿误拼成介词。",
                "The organisers should ",
                "have booked",
                " a larger auditorium for the keynote speech.",
            ),
            _mcq_drill(
                "p02_s3_d7",
                "transform",
                "can_vs_cant_polarity",
                ["core:weak_form_schwa", "listening_distractor"],
                "失爆环境下 can 与 can't 盲听判别",
                "On weekdays, commuters can catch the express ferry from Pier Four every half hour.",
                "B",
                "male",
                "p02_mcq_03",
                "音频中 catch 前的情态词没有听到词尾 /t/ 且元音极短促（/kən/），这句话表达的准确含义是？",
                "通勤者每半小时都可以从四号码头搭乘快线轮渡",
                [
                    (
                        "通勤者目前无法从四号码头搭乘快线轮渡，因为词尾否定音在辅音前发生了失爆",
                        "若是 can't catch，即使 /t/ 失爆，元音也必须是重读长音 /ˈkɑːn(t)/；此处轻短 /kən/ 铁定是肯定式 can！",
                        "core:weak_form_schwa",
                    ),
                    (
                        "通勤者过去曾经在四号码头搭乘轮渡，但现在该航线已经永久停航关闭",
                        "句中为一般现在时情态动词 can catch + every half hour，无任何过去停航语义。",
                        "core:tense_boundary",
                    ),
                    (
                        "只有四号码头的工作人员必须每半小时检查一次快线轮渡的检票记录",
                        "主语是 Commuters（通勤乘客）且谓语是 catch the express ferry（乘船），并非工作人员查票。",
                        "listening_distractor",
                    ),
                ],
                "极轻短的弱读央元音 /kən/ + 重读动词 ˈcatch 是肯定句铁证；否定式在英音中必发重读长音 /ˈkɑːnt/。",
            ),
            _dictation(
                "p02_s3_d8",
                "transform",
                "content_vs_function",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "综合听写：同时还原完成进行时弱读双助动词与后方弱读介词。",
                "Volunteers have been sorting crates of donated books since Tuesday.",
                "Volunteers ____ ____ sorting crates ____ donated books since Tuesday.",
                ["have", "been", "of"],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p02_s4_d1",
                "transfer",
                "preposition_aux_schwa",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "盲听还原连续弱读的完成时助动词、不定冠词与介词，锁死完整句法链条。",
                "Passengers might have missed a couple of announcements at the gate.",
                "Passengers might ____ missed ____ couple ____ announcements ____ the gate.",
                ["have", "a", "of", "at"],
            ),
            _cloze(
                "p02_s4_d2",
                "transfer",
                "can_vs_cant_polarity",
                ["core:weak_form_schwa", "core:tense_boundary"],
                "先听轻短弱读的肯定情态动词，再补全其后重读的实义动词原形与弱读介词。",
                "Registered readers ",
                "can apply for",
                " archive loans free of charge.",
            ),
            _shadow_drill(
                "p02_s4_d3",
                "preposition_aux_schwa",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "跟读压轻 of /əv/、for /fə/、to /tə/ 与 have been /əv bɪn/，突出实词重音落差（无麦克风可豁免）",
                [
                    (
                        "Researchers have been analysing samples of soil for a couple of weeks.",
                        "研究人员几周以来一直在分析土壤样本。",
                    ),
                    (
                        "Most visitors walk to the museum from the station in ten minutes.",
                        "大多数游客十分钟内就能从车站步行到博物馆。",
                    ),
                ],
            ),
            _shadow_drill(
                "p02_s4_d4",
                "can_vs_cant_polarity",
                ["core:weak_form_schwa", "core:phonetics_p02"],
                "跟读对比肯定弱读 can /kən/ 与否定强读长音 can't /ˈkɑːnt/ 的鲜明节拍差（无麦克风可豁免）",
                [
                    (
                        "Members can borrow six journals at a time, but they can't remove rare maps.",
                        "会员每次可借阅六本期刊，但不能带走珍稀地图。",
                    ),
                    (
                        "You should have sent a copy of the receipt to the finance office.",
                        "你本该把收据副本发给财务办公室的。",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p02_1",
                "cardType": "rule",
                "ruleTitleZh": "实词重读骨架与虚词 Schwa /ə/ 弱读语法还原律",
                "coreFormula": "实词重读定句意 | of->/əv/, to->/tə/, for->/fə/, have been->/əv bɪn/ 靠句法搭配强制补齐",
                "pitfallSummaryZh": "听写听到轻短 /ə/ 或 /əv/ 绝不能漏写虚词，情态动词后 /əv/ 永远写原形 have 而非介词 of。",
                "remediationRoute": {
                    "unitId": "P02",
                    "atomId": "atom:clinic:phonetics_p02",
                    "stageIndex": 2,
                    "sliceId": "p02_sl2_schwa_prep",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P02&stage=2",
                    "labelZh": "回看 P02 实词重读与虚词 /ə/ 弱读缩约切片",
                },
                "variants": [
                    make_variant(
                        "p02_v1",
                        "常速音频 'We must have taken the wrong exit.' 中 must 与 taken 之间的 /əv/ 应还原为什么词？",
                        "还原为助动词原形 have，与情态词及过去分词构成过去推测结构",
                        [
                            (
                                "介词 of，因为录音中听到的元音和唇齿浊擦音与孤立介词 of 完全重合",
                                "典型同音错拼：情态动词 must 后只能接动词原形 have，书面英语中绝不存在 *must of。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "不定冠词 a，用于修饰后面的过去分词并表示一次偶然发生的下高速动作",
                                "taken 是过去分词谓语核心而非单数名词，且 /əv/ 尾音带有清晰的唇齿音 /v/。",
                                "core:phonetics_p02",
                            ),
                            (
                                "过去式系动词 were，在常速语流中被情态动词同化压缩成了轻短的央元音",
                                "情态动词后严禁接过去式 were，且语态为主动 taken the wrong exit 而非被动。",
                                "core:tense_boundary",
                            ),
                        ],
                        "情态完成式 modal + have + done 中，助动词 have 在常速语流里恒定弱读为 /əv/。",
                        speak_text="We must have taken the wrong exit.",
                        example_sentence="We must have taken the wrong exit.",
                        example_zh="我们肯定走错了出口。",
                    ),
                    make_variant(
                        "p02_v2",
                        "为什么考生在听写 'Prices have been rising since April.' 时极易漏掉中间的 have been？",
                        "因为双助动词在重读主语与现在分词之间弱化成了极轻快的 /əv bɪn/ 过渡拍",
                        [
                            (
                                "因为英式新闻播音员在 since 时间状语前习惯从语法上直接删去全部助动词",
                                "正式英语绝不允许无助动词的 *Prices rising 独立成句，听不到强读只是因为弱读压缩。",
                                "core:tense_boundary",
                            ),
                            (
                                "因为现在分词 rising 的首辅音 /r/ 会逆向吞掉前面两个单词的所有元音与辅音",
                                "/r/ 不会逆向吞并前词，/əv bɪn/ 的元音与鼻音仍在语流中占据两个轻短弱拍。",
                                "core:phonetics_p02",
                            ),
                            (
                                "因为复数主语词尾的摩擦音 /ɪz/ 与完成时助动词在发音部位上完全重叠合一",
                                "/ɪz/ 为齿龈擦音，而 /əv bɪn/ 含唇齿音 /v/ 与双唇音 /b/，部位并不重叠，漏听源于期待强读 /hæv biːn/。",
                                "core:weak_form_schwa",
                            ),
                        ],
                        "消除对字典音 /hæv biːn/ 的执念：看到主语后直连 -ing + since 时间点，听见轻拍 /əv bɪn/ 立即补齐 have been。",
                        speak_text="Prices have been rising since April.",
                        example_sentence="Prices have been rising since April.",
                        example_zh="物价自四月份以来一直在上涨。",
                    ),
                    make_variant(
                        "p02_v3",
                        "短语 'a box of chalk for the teacher' 在自然常速朗读中，重音与弱读如何分布？",
                        "三个核心名词全部饱满重读，中间四个冠词与介词统统压轻为央元音弱拍",
                        [
                            (
                                "介词 of 与 for 必须重读拉长以标示所属关系与服务对象，两侧名词反而轻读",
                                "无特殊对比时介词永远给名词宾语让位，of /əv/ 与 for /fə/ 均退化为弱读黏合拍。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "只有句末最后一个词 teacher 带一个重音，前面的名词 box 与 chalk 一律弱化为 /ə/",
                                "实词名词 box 与 chalk 承载核心物象信息，各自保留饱满元音 /ɒ/ 与 /ɔː/，绝不退化为 /ə/。",
                                "core:phonetics_p02",
                            ),
                            (
                                "定冠词 the 在辅音开头的 teacher 前必须强读为长音 /ðiː/ 并做明显换气停顿",
                                "辅音前无强调的定冠词恒定弱读为 /ðə/，且冠词与所修饰名词严禁断开换气。",
                                "core:thought_group",
                            ),
                        ],
                        "名词 box / chalk / teacher 撑起三个重音节拍峰，a /ə/、of /əv/、for /fə/、the /ðə/ 轻快串联。",
                        speak_text="She fetched a box of chalk for the teacher.",
                        example_sentence="She fetched a box of chalk for the teacher.",
                        example_zh="她去给老师拿了一盒粉笔。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p02_2",
                "cardType": "rule",
                "ruleTitleZh": "肯定弱读 can /kən/ vs 否定重读 can't /kɑːnt/ 听辨铁律",
                "coreFormula": "肯定 = 极短弱拍 /kən/ + 重读动词 | 否定 = 强重拍长元音 /ˈkɑːnt/（不靠失爆尾音 /t/ 判断！）",
                "pitfallSummaryZh": "辅音前 can't 的 /t/ 常憋气失爆，死盯 /t/ 必掉坑；听情态词有没有重拍和开口长音 /ɑː/ 才百发百中。",
                "remediationRoute": {
                    "unitId": "P02",
                    "atomId": "atom:clinic:phonetics_p02",
                    "stageIndex": 2,
                    "sliceId": "p02_sl3_can_cant",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P02&stage=2",
                    "labelZh": "回看 P02 can 与 can't 重音元音对比切片",
                },
                "variants": [
                    make_variant(
                        "p02_v4",
                        "录音播出 /wɪ kən ˈstɑːt ðə ˈtraɪəl ˈnaʊ/，说话人表达的是“能开始”还是“不能开始”？",
                        "表示现在可以开始试验，因为情态词读作极轻短央元音弱拍而非重读长音",
                        [
                            (
                                "表示“现在不能开始试验”，只是否定尾音 /t/ 在后方擦音 /s/ 前发生了失爆脱落",
                                "若是否定 can't start，英音元音必为重读长后元音 /ˈkɑːn(t)/，绝不可能缩成轻短 /kən/。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "无法单凭这句语音判断肯定或否定，必须等待下文出现转折连词才能推知真意",
                                "/kən/ 与 /ˈkɑːnt/ 在英音中元音与重音完全对立，单凭本句声学特征即可百分百锁定肯定。",
                                "core:phonetics_p02",
                            ),
                            (
                                "表示对过去未开始试验的虚拟责备，因为弱读 /kən/ 是过去式 could 的口语省音",
                                "could 的弱读式保留圆唇后舌或清塞尾 /kəd/，此处 /kən/ + start 是标准一般现在时肯定式 can。",
                                "listening_distractor",
                            ),
                        ],
                        "弱读 /kən/ 无重拍直滑重读动词 ˈstart，是英音肯定句 We can start 的标志性节奏。",
                        speak_text="We can start the trial now.",
                        example_sentence="We can start the trial now.",
                        example_zh="我们现在可以开始试验了。",
                    ),
                    make_variant(
                        "p02_v5",
                        "录音播出 /ju ˈkɑːnt ˈtʃeɪndʒ ˈsiːts ˈɑːftə ˈteɪkɒf/（即使 /t/ 遇 /tʃ/ 憋气未单独爆破），真实句意是？",
                        "起飞后禁止调换座位，强重拍与饱满开口长后元音 /ɑː/ 明确锁死否定",
                        [
                            (
                                "起飞后可以自由调换座位，因为没有听到清晰独立的清爆破音 /t/ 送气声",
                                "犯了“只听词尾 /t/”的经典错误：/t/ 遇 /tʃ/ 同部位叠合憋气，但重读长音 /ɑː/ 早已锁定 can't！",
                                "core:unreleased_plosive",
                            ),
                            (
                                "只有在乘务员特别强调鼓励乘客换座时，肯定式 can 才会重读成 /ˈkɑːn/",
                                "即使在强烈对比肯定句（Yes, you CAN!）中，英音肯定强读也是梅花音 /kæn/ 而绝非后长音 /kɑːn/！",
                                "core:weak_form_schwa",
                            ),
                            (
                                "说话人正在用升调委婉询问乘客是否愿意在起飞后与其他旅客互换座位",
                                "主语在前 You can't change... 为明确陈述禁止句式，并非情态词前置的一般疑问句。",
                                "core:phonetics_p02",
                            ),
                        ],
                        "英音中即便肯定强读也是 /kæn/；凡听到长后元音 /ˈkɑːn(t)/，100% 锁定否定词 can't！",
                        speak_text="You can't change seats after take-off.",
                        example_sentence="You can't change seats after take-off.",
                        example_zh="起飞后不能调换座位。",
                    ),
                    make_variant(
                        "p02_v6",
                        "在对比强调句 'Yes, I CAN attend the Friday rehearsal.' 中，被特意重读的肯定式 can 在英音里读什么音？",
                        "恢复字典强读梅花音 /kæn/，与常规弱读央元音及否定后长音均截然不同",
                        [
                            (
                                "为了加大音量自动变成开口后长音 /kɑːn/，与否定词失去爆破后的读音彻底重合",
                                "英音（RP/标准南部英音）严格区分肯定强读 /kæn/ 与否定 /kɑːnt/，两者元音绝不重合。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "即便打上对比重音也必须维持央元音 /kən/，仅靠把元音 /ə/ 硬拉长三倍来表强调",
                                "央元音 /ə/ 专属于非重读音节，一旦虚词被赋予对比焦点核，立即恢复原有满元音 /kæn/。",
                                "core:nuclear_stress",
                            ),
                            (
                                "强读时必须在词尾额外加读一个双唇鼻音，变成双音节形式才能承受句子重音核",
                                "can 强读仅把弱元音 /ə/ 还原为满元音 /æ/（/kæn/），音节数与尾辅音 /n/ 均不改变。",
                                "core:syllable_epenthesis",
                            ),
                        ],
                        "掌握英音三态闭环：常规肯定弱读 /kən/、对比肯定强读 /kæn/、一切否定重读 /kɑːnt/，从此零误判！",
                        speak_text="Yes, I can attend the Friday rehearsal.",
                        example_sentence="Yes, I can attend the Friday rehearsal.",
                        example_zh="是的，我确实能参加周五的排练。",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# P03: 辅元连读、元元滑音与英音连接 /r/
# =============================================================================
UNIT_P03: Dict[str, Any] = {
    "unitId": "P03",
    "atomId": "atom:clinic:phonetics_p03",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 3,
    "code": "P03",
    "titleZh": "辅元连读、元元滑音与英音连接 /r/",
    "subtitleZh": "拆解跨词音节重组 pi-ki-tup、半元音 /j/ 与 /w/ 滑音过渡及英式词尾连接 /r/",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 'not at all' 在英剧和听力里听起来像一个陌生三音节词 'no-ta-tall'？",
        "scenarioContextZh": "书面空格只为阅读分词服务；母语者的口腔在同一意群内绝不按空格刹车，前词尾音会自动嫁接到后词首元音上。",
        "contrastivePair": _pair(
            "pick / it / up | not / at / all | go / out",
            "按单词空格逐字切开硬停顿，遇到 pi-ki-tup、no-ta-tall 和 go-wout 时大脑根本搜不到对应词条。",
            "Please pick it up right away if it is not at all heavy.",
            "pick it up 跨界重组成 /ˈpɪ.kɪ.tʌp/，not at all 重组成 /ˌnɒ.tə.ˈtɔːl/，音节边界全部向后挪移。",
            [
                ("pick it up", "verb", "辅元三连跳 pi-ki-tup"),
                ("right away", "modifier", "跨界连读 righ-taway"),
                ("not at all", "signal", "音节重组 no-ta-tall"),
            ],
        ),
        "cognitiveInsightZh": "破译连读的秘诀是“逆向拆桥”：听到陌生的辅元音节时，把它的声母剥下来还给前一个单词作词尾，原本的熟词立刻现形。",
        "entryQuickCheck": make_quick_check(
            "p03_qc_01",
            "当听力中连续出现 'an apple'、'see it' 与英音 'far away' 时，三处词界分别靠什么机制平滑过渡？",
            "依次通过词尾鼻音跨界辅元连读、扁唇后插入 /j/ 滑音、词尾静音 r 复活连接",
            [
                (
                    "三处词界都必须插入清晰的声门塞音硬停顿，以保证每个元音开头的单词边界分明",
                    "同一意群内部绝不用声门塞音逐词硬切，否则会变成机器人式的断续蹦字语流。",
                    "core:catenation_linking",
                ),
                (
                    "第一处删除冠词鼻音，第二处插入双唇音 /w/，第三处在英音中彻底丢弃一切连接辅音",
                    "an 在元音前保留 /n/ 连读；see /iː/ 为扁唇前元音只能滑出 /j/ 而非 /w/；英音 far away 必发连接 /r/。",
                    "core:vowel_glide",
                ),
                (
                    "三处均通过把后一个单词的首元音彻底吞掉、直接合并成单音节复合词来完成提速",
                    "连读与滑音只消除词界断层，后词首元音完整保留，音节总数并未被吞并减少。",
                    "core:phonetics_p03",
                ),
            ],
            "an_apple 为 C+V 跨界重组（a-napple），see_it 为扁唇 V+V 滑出 /j/（see-yit），far_away 为英音连接 /r/（fa-raway）。",
            speak_text="You can see it far away beside an apple orchard.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p03_sl1_catenation",
                "branchTag": "cv_resyllabification",
                "badge": "语流切片 1",
                "headlineZh": "辅元跨界重组（C+V Resyllabification）：前词尾辅音直接改当后词声母",
                "explanationZh": "只要前一词以发音辅音收尾（含静音 -e 结尾如 move on /muː.vɒn/），后一词以元音音素开头（含静音 h 如 an hour /ə.ˈnaʊə/），尾辅音直接跨过空格拼向后词元音。",
                "formulaText": "C# + #V -> 跨词音节重组 | pick it up -> pi-ki-tup | an apple -> a-napple | not at all -> no-ta-tall",
                "contrastivePair": _pair(
                    "an / apple / and / an / hour",
                    "误把空格和静音字母 h 当成发音障碍，听不出 a-napple 与 a-nour 的丝滑衔接。",
                    "Feel free to take an apple before we move on in an hour.",
                    "take_an_apple 连成 /ˈteɪ.kə.ˈnæ.pl/，move_on 连成 /ˈmuː.vɒn/，in_an_hour 连成 /ɪ.nə.ˈnaʊə/。",
                    [
                        ("take an apple", "object", "连续跨界 tei-ka-napple"),
                        ("move on", "verb", "静音 -e 后 /v/ 连读"),
                        ("in an hour", "modifier", "静音 h 直连 i-na-nour"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p03_qc_02",
                    "短语 'put it on at once' 在自然常速语流中会重组成怎样的听感音节串？",
                    "前词尾塞音与鼻音依次跨界充当后词声母，整组短语重组成连续流畅音串",
                    [
                        (
                            "四个爆破音与鼻音全部在词尾憋气彻底消失，只剩下五个孤立元音漂浮在语流里",
                            "爆破音只有在后接辅音时才失爆；此处后方全是元音开头，/t/ 和 /n/ 非但不消失反而格外清晰地跨界拼读！",
                            "core:unreleased_plosive",
                        ),
                        (
                            "只有首尾两个实词内部发生音变，中间三个功能小词必须各自独立断开重读",
                            "代词 it 与介词 on / at 正是最容易与前后词粘连成一体的小词，绝不会逐个断开重读。",
                            "core:catenation_linking",
                        ),
                        (
                            "在 once 词首字母 o 前发生纯辅音接纯元音连读，拼出无半元音的纯正单音节 /tɒns/",
                            "注意拼写陷阱：once 首音素实际是半元音辅音 /w/（/wʌns/），因此 at once 是 /t/+/w/ 连成 /əˈtwʌns/ 而非 /tɒns/。",
                            "core:phonetics_p03",
                        ),
                    ],
                    "put_it_on_at 形成三处标准 C+V 跨界重组（pu-ti-to-nat），紧接 /wʌns/ 合成流畅紧凑的整拍语流。",
                    speak_text="Please put it on at once before heading outside.",
                ),
            },
            {
                "sliceId": "p03_sl2_glide",
                "branchTag": "vv_glide_insertion",
                "badge": "语流切片 2",
                "headlineZh": "元元滑音过渡（V+V Glide）：扁唇尾自然滑出 /j/，圆唇尾自然滑出 /w/",
                "explanationZh": "当前一词以元音收尾、后一词又以元音开头时，口腔不换气，嘴角扁展的 /iː, ɪ, eɪ, aɪ, ɔɪ/ 会顺势带出轻微 /j/（see it -> see-yit）；双唇收圆的 /uː, əʊ, aʊ/ 会顺势带出轻微 /w/（go out -> go-wout）。",
                "formulaText": "扁唇 /iː,ɪ,eɪ,aɪ,ɔɪ/ + V -> 插入 /j/ (see_it, stay_up) | 圆唇 /uː,əʊ,aʊ/ + V -> 插入 /w/ (go_out, two_hours)",
                "contrastivePair": _pair(
                    "see / it | stay / up | go / out | two / eggs",
                    "把元音交界硬切断开或把过渡音 /j, w/ 误听成额外冒出来的实词代词 you / we。",
                    "Few residents go out late, though some stay up to see it live.",
                    "go_out 圆唇滑出 /w/ 读如 go-wout；stay_up 与 see_it 扁唇滑出 /j/ 读如 stay-yup、see-yit。",
                    [
                        ("go out", "verb", "圆唇滑音 /ɡəʊ waʊt/"),
                        ("stay up", "verb", "扁唇滑音 /steɪ jʌp/"),
                        ("see it", "object", "扁唇滑音 /siː jɪt/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p03_qc_03",
                    "在常速句子 'Try again before you throw away the draft.' 中，'Try again' 与 'throw away' 分别滑出什么过渡音？",
                    "前者双元音 /aɪ/ 扁唇收尾滑出 /j/，后者双元音 /əʊ/ 圆唇收尾滑出 /w/",
                    [
                        (
                            "前者圆唇收尾滑出双唇音 /w/，后者扁唇收尾滑出硬腭音 /j/，恰好形成镜像反转",
                            "记反了收尾唇形：try /traɪ/ 结尾向 /ɪ/ 扁唇抬舌只能滑出 /j/；throw /θrəʊ/ 结尾向 /ʊ/ 收圆只能滑出 /w/。",
                            "core:vowel_glide",
                        ),
                        (
                            "两处在标准英音中都必须插入卷舌连接音 /r/，读成 try-ragain 与 throw-raway",
                            "try 与 throw 词尾既无字母 r 也非央低元音 /ə, ɑː, ɔː/，严禁凭空插入侵入性 /r/。",
                            "core:linking_r",
                        ),
                        (
                            "两处相邻元音会直接互相抵消合并为一个折中单元音，总音节数直接立减两拍",
                            "元元连读通过极轻半元音滑行衔接，前后两个元音峰均清晰保留，绝不合并减拍。",
                            "core:phonetics_p03",
                        ),
                    ],
                    "判断滑音只看前词收尾嘴型：/aɪ/ 嘴角扁展自然带出 /j/（try-yagain），/əʊ/ 嘴唇收圆自然带出 /w/（throw-waway）。",
                    speak_text="Try again before you throw away the draft.",
                ),
            },
            {
                "sliceId": "p03_sl3_linking_r",
                "branchTag": "british_linking_r",
                "badge": "语流切片 3",
                "headlineZh": "英音连接 /r/（British Linking /r/）：平时隐身的词尾 -r 遇元音瞬间复活",
                "explanationZh": "在标准英式发音（en-GB）中，far /fɑː/、more /mɔː/、pair /peə/ 单念时词尾绝不儿化卷舌；但只要紧跟元音开头的词，词尾 -r/-re 立刻复活发 /r/ 充当桥梁（far away, more academic）。",
                "formulaText": "英音单念：far /fɑː/, more /mɔː/ (零卷舌) -> 后接元音：far_away /fɑːr əˈweɪ/, more_academic /mɔːr ˌækəˈdemɪk/",
                "contrastivePair": _pair(
                    "far / away (硬断) 或 farrr parked (辅音前乱卷舌)",
                    "不了解英音连接 /r/ 的学习者，在听力听到 /mɔː ˈræplz/ 或 /fɑː rəˈweɪ/ 时常把 /r/ 误拆给后词当首字母！",
                    "The new campus lies far away and fosters a more academic atmosphere.",
                    "far 遇 away 复活 /r/ 连读为 /fɑːr əˈweɪ/；more 遇 academic 连读为 /mɔːr ˌækəˈdemɪk/，流畅地道。",
                    [
                        ("far away", "modifier", "连接 /r/ 复活 /fɑːr əˈweɪ/"),
                        ("more academic", "modifier", "-re 遇元音连读 /mɔːr ˌæk/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p03_qc_04",
                    "在标准英式发音中，对比 'more books' 与 'more apples'，词尾字母 -re 的发音遵循什么规律？",
                    "在辅音开头的名词前完全静音不卷舌，在元音开头的名词前立即复活连接 /r/",
                    [
                        (
                            "无论后面接辅音还是元音，英式标准音都禁止发出任何 /r/ 音，必须一律硬切停顿",
                            "英音虽为非卷舌口音（non-rhotic），但在元音前触发 Linking /r/ 是最地道的核心语流特征。",
                            "core:linking_r",
                        ),
                        (
                            "在辅音 books 前必须重重卷舌发儿化音，反而在元音 apples 前为了防混彻底省略 /r/",
                            "完全说反：非卷舌英音恰恰是在辅音前与停顿前静音，唯独在后接元音时才复活连接 /r/。",
                            "core:linking_r",
                        ),
                        (
                            "后接 apples 时连接音会改变成鼻音 /n/，导致听感与不定冠词短语 an apple 完全同音",
                            "more 词尾是字母 -re 而非鼻音，复活的是近音 /r/（mo-rapples），与 /n/ 听感截然不同。",
                            "listening_distractor",
                        ),
                    ],
                    "记住英音 -r 的“遇辅隐身、遇元架桥”铁律：more books /mɔː bʊks/ vs more apples /mɔːr ˈæplz/。",
                    speak_text="We bought more books and more apples for the seminar.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _dictation(
                "p03_s3_d1",
                "locate",
                "cv_resyllabification",
                ["core:catenation_linking", "core:phonetics_p03"],
                "听辨三连跳辅元跨界音节重组，把滑向后词首的塞音剥离还原为独立短词。",
                "Could you pick it up before the post office closes?",
                "Could you ____ ____ ____ before the post office closes?",
                ["pick", "it", "up"],
            ),
            _mcq_drill(
                "p03_s3_d2",
                "locate",
                "vv_glide_insertion",
                ["core:vowel_glide", "core:phonetics_p03"],
                "圆唇与扁唇元元滑音定位",
                "Shall we go out for a walk after we see it through?",
                "A",
                "female",
                "p03_mcq_01",
                "音频中 'go out' 与 'see it' 两处元音交界分别自然生成了哪个半元音过渡桥？",
                "前者在圆唇 /əʊ/ 后滑出 /w/，后者在扁唇长音 /iː/ 后滑出 /j/",
                [
                    (
                        "两处均靠插入英音连接 /r/ 来隔开相邻元音，听感类似 go-rout 与 see-rit",
                        "go 与 see 既不以 -r 结尾，也不是低央元音收尾，绝不会插入连接音 /r/。",
                        "core:linking_r",
                    ),
                    (
                        "前者在扁唇元音后滑出硬腭音 /j/，后者在圆唇元音后滑出双唇音 /w/",
                        "把两个词尾唇形判反了：go /ɡəʊ/ 双唇收圆滑出 /w/，see /siː/ 双唇扁展滑出 /j/。",
                        "core:vowel_glide",
                    ),
                    (
                        "两处都把后方代词与副词的首元音吞没，直接缩合成单音节词 gout 与 sit",
                        "滑音衔接完整保留了双音节结构（go-wout、see-yit），绝不会坍缩成单音节。",
                        "core:phonetics_p03",
                    ),
                ],
                "圆唇 /əʊ/ -> /w/（go-wout），扁唇 /iː/ -> /j/（see-yit），顺应唇舌惯性毫不费力。",
            ),
            _cloze(
                "p03_s3_d3",
                "locate",
                "british_linking_r",
                ["core:linking_r", "core:phonetics_p03"],
                "注意前词尾复活的连接 /r/ 滑向后方元音首词，切勿把 /r/ 误当成后词首字母。",
                "The coastal observatory stands ",
                "far away",
                " from artificial street lighting.",
            ),
            _cloze(
                "p03_s3_d4",
                "discriminate",
                "cv_resyllabification",
                ["core:catenation_linking", "silent_letter"],
                "后词首字母静音不发声，前词尾鼻音直接跨界连读双元音，注意选择正确不定冠词。",
                "The express coach takes ",
                "an hour",
                " to reach the airport terminal.",
            ),
            _mcq_drill(
                "p03_s3_d5",
                "discriminate",
                "british_linking_r",
                ["core:linking_r", "listening_distractor"],
                "英音连接 /r/ 词界拆解还原",
                "Don't forget to bring a pair of indoor shoes to the sports hall.",
                "B",
                "male",
                "p03_mcq_02",
                "在英音语流 /ə ˈpeər əv ˈɪndɔː ˈʃuːz/ 中，为什么两个连接点只有一个发出了 /r/？",
                "前一词后接元音介词故复活连接 /r/，后一词后接辅音故词尾保持静音",
                [
                    (
                        "因为双音节形容词 indoor 的词尾字母 r 在任何语境下都彻底丧失了复活连读资格",
                        "若 indoor 后接元音（如 indoor arena /ˈɪndɔːr əˈriːnə/）照样复活 /r/；此处静音只因 shoes 以辅音 /ʃ/ 开头！",
                        "core:linking_r",
                    ),
                    (
                        "因为介词 of 在弱读为央元音时自带前置过渡音 /r/，无论前面接什么单词都会读作 /rəv/",
                        "of 弱读仅为 /əv/（如 cup of tea /kʌp əv/ 无 /r/），此处 /r/ 完全来自前词 pair 词尾字母 -r 复活。",
                        "listening_distractor",
                    ),
                    (
                        "因为说话人在 indoor 与 shoes 之间插入了长达一秒的意群换气停顿阻断了语流",
                        "定语形容词 indoor 与核心名词 shoes 紧密相连严禁停顿，不发 /r/ 纯粹因为后接辅音 /ʃ/。",
                        "core:thought_group",
                    ),
                ],
                "pair + of（元音起首）复活连接 /r/ 读 /ˈpeər əv/；indoor + shoes（辅音 /ʃ/ 起首）保持英音不卷舌 /ˈɪndɔː ʃuːz/。",
            ),
            _dictation(
                "p03_s3_d6",
                "discriminate",
                "vv_glide_insertion",
                ["core:vowel_glide", "core:phonetics_p03"],
                "前词以圆唇长元音收尾滑出轻微 /w/ 接后方双元音，结合静音首字母还原时间短语。",
                "The documentary lasted two hours and kept everyone absorbed.",
                "The documentary lasted ____ ____ and kept everyone absorbed.",
                ["two", "hours"],
            ),
            _dictation(
                "p03_s3_d7",
                "transform",
                "cv_resyllabification",
                ["core:catenation_linking", "core:phonetics_p03"],
                "经典三词辅元连跳重组成 /ˌnɒ.tə.ˈtɔːl/，把跨界塞音逐一归位还原。",
                "The hiking trail was not at all steep for beginners.",
                "The hiking trail was ____ ____ ____ steep for beginners.",
                ["not", "at", "all"],
            ),
            _mcq_drill(
                "p03_s3_d8",
                "transform",
                "british_linking_r",
                ["core:linking_r", "core:catenation_linking"],
                "复合语流连读链条综合拆解",
                "Her essay adopts a far more academic approach to urban history.",
                "A",
                "female",
                "p03_mcq_03",
                "在刚才这段关于城市历史学术方法的音频中，哪两处词界真正触发了英音连接音？",
                "Her 与 essay 之间以及 more 与 academic 之间，因为两处 -r 后均紧邻元音音素",
                [
                    (
                        "far 与 more 之间以及 academic 与 approach 之间，因为形容词修饰链必须逐词卷舌",
                        "far 后接辅音 /m/ 不发 /r/；academic 以清塞音 /k/ 结尾，与 approach 形成的是 C+V 连读 /k_ə/ 而非连接 /r/！",
                        "core:linking_r",
                    ),
                    (
                        "只有句首物主限定词 Her 与 essay 之间触发连接 /r/，而 more 与 academic 之间必须断开停顿",
                        "more 以 -re 结尾且紧接元音起首的 academic，在同一修饰意群内同样触发连接 /r/（/mɔːr ˌækəˈdemɪk/）。",
                        "core:catenation_linking",
                    ),
                    (
                        "整句总共四处词界全部发出强烈美式卷舌 /r/，包括句末名词 history 的最后一个音节",
                        "本句为标准 en-GB 英音：far more 中 far 遇 /m/ 绝不卷舌，history 以元音 /i/ 结尾更无 /r/ 音。",
                        "core:linking_r",
                    ),
                ],
                "精准定位：Her_essay (/hɜːr ˈeseɪ/) 与 more_academic (/mɔːr ˌækəˈdemɪk/) 触发连接 /r/；far + more 遇 /m/ 静音；academic_approach 为 /k/ 辅元连读。",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p03_s4_d1",
                "transfer",
                "british_linking_r",
                ["core:linking_r", "core:catenation_linking"],
                "盲听混合语流：同时拆解英音连接 /r/、弱读介词与跨词辅元连读。",
                "There are four apples in a bowl on the counter.",
                "There ____ ____ ____ in ____ bowl on the counter.",
                ["are", "four", "apples", "a"],
            ),
            _cloze(
                "p03_s4_d2",
                "transfer",
                "vv_glide_insertion",
                ["core:vowel_glide", "core:catenation_linking"],
                "听辨扁唇双元音滑出 /j/ 与紧随其后的辅元跨界连读短语。",
                "Most finalists ",
                "stay up all",
                " night polishing their presentation slides.",
            ),
            _shadow_drill(
                "p03_s4_d3",
                "cv_resyllabification",
                ["core:catenation_linking", "core:vowel_glide"],
                "跟读打通辅元跨界重组（pi-ki-tup / no-ta-tall）与元元滑音（go-wout / see-yit）（无麦克风可豁免）",
                [
                    (
                        "Please pick it up right away, as it's not at all heavy.",
                        "请马上把它捡起来，因为它一点儿也不重。",
                    ),
                    (
                        "Few commuters go out late, though some stay up to see it live.",
                        "很少有通勤者晚间外出，不过有些人会熬夜看直播。",
                    ),
                ],
            ),
            _shadow_drill(
                "p03_s4_d4",
                "british_linking_r",
                ["core:linking_r", "core:catenation_linking"],
                "跟读体会英音词尾 -r 遇辅隐身、遇元复活架桥（far away / more academic）（无麦克风可豁免）",
                [
                    (
                        "The archive lies far away and fosters a more academic atmosphere.",
                        "档案馆位于远郊，营造出更浓厚的学术氛围。",
                    ),
                    (
                        "Feel free to take an apple before we move on in an hour.",
                        "一小时后我们继续出发前，请随便拿个苹果吃。",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p03_1",
                "cardType": "rule",
                "ruleTitleZh": "辅元跨词音节重组（C+V）与元元唇形滑音（/j/ vs /w/）解码律",
                "coreFormula": "C#+#V -> 尾辅音改当后词声母 (pi-ki-tup) | 扁唇元音+V -> 滑出 /j/ (see-yit) | 圆唇元音+V -> 滑出 /w/ (go-wout)",
                "pitfallSummaryZh": "听到陌生音节先把声母剥还给前词尾；听到轻微 /j/ 或 /w/ 别误当成凭空多出的代词 you 或 we。",
                "remediationRoute": {
                    "unitId": "P03",
                    "atomId": "atom:clinic:phonetics_p03",
                    "stageIndex": 2,
                    "sliceId": "p03_sl2_glide",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P03&stage=2",
                    "labelZh": "回看 P03 辅元跨界重组与元元滑音切片",
                },
                "variants": [
                    make_variant(
                        "p03_v1",
                        "听力中听到连续音串 /ˈtɜː.nɪ.ˈtɒf/，按逆向剥离声母法应还原为哪三个单词？",
                        "turn it off，前词尾 /n/ 与 /t/ 依次跨界充当了后词首音节的声母",
                        [
                            (
                                "turn to off，中间听到的塞音来自不定式小品词在副词前的强读变形",
                                "不定式符号 to 后不能直接跟副词 off，/ɪ.tɒf/ 是代词宾语 it 词尾 /t/ 连读 off 的标准音串。",
                                "core:catenation_linking",
                            ),
                            (
                                "turned off，中间多出来的短元音 /ɪ/ 只是过去式词尾在清辅音后的自然拖音",
                                "turn 以浊鼻音 /n/ 结尾，过去式 turned /tɜːnd/ 绝不读 /ɪd/，此处清晰三拍必含宾格代词 it。",
                                "core:syllable_epenthesis",
                            ),
                            (
                                "turning tough，词尾鼻音后移把短语动词改造成了现在分词加形容词表语",
                                "最后音节尾音是清唇齿擦音 /f/ 配后短圆唇元音 /ɒ/（off），并非中元音 /ʌ/（tough /tʌf/）。",
                                "listening_distractor",
                            ),
                        ],
                        "把 /n/ 还给 turn，把 /t/ 还给 it，瞬间拆出高频动宾短语 turn it off。",
                        speak_text="Please turn it off when the kettle boils.",
                        example_sentence="Please turn it off when the kettle boils.",
                        example_zh="水壶烧开时请把它关掉。",
                    ),
                    make_variant(
                        "p03_v2",
                        "在自然语流 'Do it now before they go away.' 中，'Do it' 与 'go away' 中间靠什么滑音衔接？",
                        "两处前词分别以圆唇 /uː/ 和 /əʊ/ 收尾，均自然滑出轻微双唇半元音 /w/",
                        [
                            (
                                "前者滑出硬腭音 /j/ 读成 do-yit，后者滑出连接音 /r/ 读成 go-raway",
                                "do /duː/ 双唇收圆不可能滑出扁唇音 /j/，go /ɡəʊ/ 非央低元音收尾也绝不触发 /r/。",
                                "core:vowel_glide",
                            ),
                            (
                                "两处都必须用喉部声门塞音彻底切断气流，防止前后两个元音粘连失真",
                                "常速意群内部用圆唇惯性滑出 /w/（do-wit、go-waway）远比逐词急刹自然省力。",
                                "core:phonetics_p03",
                            ),
                            (
                                "两处均滑出齿龈鼻音 /n/，使听感变成类似不定冠词连读的 don-it 与 gon-away",
                                "元音交界处无任何鼻腔共鸣成阻，绝不会凭空产生齿龈鼻辅音 /n/。",
                                "listening_distractor",
                            ),
                        ],
                        "/uː/ 与 /əʊ/ 结尾嘴唇均呈圆形，向后方元音张口时自然擦出过渡音 /w/（do-wit、go-waway）。",
                        speak_text="Do it now before they go away.",
                        example_sentence="Do it now before they go away.",
                        example_zh="趁他们离开前现在就把它做完。",
                    ),
                    make_variant(
                        "p03_v3",
                        "短语 'lay out the maps' 在英音常速讲座里听起来像 'lay-yout'，这中间的 /j/ 是怎么来的？",
                        "前词结尾双元音呈扁唇高前舌位，向后方元音张口过渡时顺势带出半元音 /j/",
                        [
                            (
                                "说话人在动词与副词之间口误多塞了一个人称代词宾格 you 的弱读形式",
                                "lay you out 与 lay out the maps 句法语义完全不同，轻微 /j/ 纯属 /eɪ/ + /aʊ/ 的自然过渡滑音。",
                                "listening_distractor",
                            ),
                            (
                                "动词 lay 在元音副词前必须发生不规则屈折变化，在词尾强制添加辅音字母 y 的硬爆破音",
                                "字母 y 在 lay 中本就是双元音 /eɪ/ 的拼写组成部分，滑出的是柔和半元音 /j/ 而非任何爆破音。",
                                "core:vowel_glide",
                            ),
                            (
                                "副词 out 在正式学术英音中原本就带有一个隐藏的首辅音 /j/，只是词典音标省略未标",
                                "out 孤立发音纯粹以双元音 /aʊt/ 起首，若前接圆唇词（go out）过渡音立刻变成 /w/ 而非 /j/。",
                                "core:phonetics_p03",
                            ),
                        ],
                        "扁唇前高舌位收尾的 /eɪ, iː, aɪ, ɔɪ/ 后接元音时，舌面下落过程必然自然滑出过渡半元音 /j/。",
                        speak_text="Let's lay out the maps on the workbench.",
                        example_sentence="Let's lay out the maps on the workbench.",
                        example_zh="让我们把地图摊开在工作台上。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p03_2",
                "cardType": "rule",
                "ruleTitleZh": "英式非卷舌音连接 /r/（Linking /r/）触发与拆词铁律",
                "coreFormula": "英音词尾 -r/-re 遇停顿或辅音 -> 0 卷舌 (/fɑː/, /mɔː/) | 紧接元音首词 -> 复活连接 /r/ (/fɑːr əˈweɪ/)",
                "pitfallSummaryZh": "听到英音语流里的 /r/ 连读时，千万别把 /r/ 错划给后方元音词（如把 four apples 误听成 *four rapples）！",
                "remediationRoute": {
                    "unitId": "P03",
                    "atomId": "atom:clinic:phonetics_p03",
                    "stageIndex": 2,
                    "sliceId": "p03_sl3_linking_r",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P03&stage=2",
                    "labelZh": "回看 P03 英音连接 /r/ 复活机制切片",
                },
                "variants": [
                    make_variant(
                        "p03_v4",
                        "英式听力播放 'The lecture ended at four o'clock.'，其中 'four o'clock' 的连接方式是？",
                        "数词词尾平时静音的字母 r 在后方元音前复活架桥，连读成流畅紧凑音群",
                        [
                            (
                                "four 以圆唇长元音收尾，因此在英音中只能插入双唇滑音 /w/ 读成 /ˈfɔː wəˈklɒk/",
                                "four 词尾拼有历史字母 -r，英音遇后方元音优先复活连接音 /r/ 而非双唇滑音 /w/。",
                                "core:linking_r",
                            ),
                            (
                                "标准英音严禁出现任何 /r/ 音，必须在数词与整点表达之间做声门急刹停顿",
                                "four o'clock 是最经典的英音 Linking /r/ 固定时间短语，一气呵成绝不硬断。",
                                "core:linking_r",
                            ),
                            (
                                "o'clock 首元音在常速下彻底脱落，直接把辅音簇 /kl/ 贴到数词长元音后方",
                                "o'clock 首音节央元音 /ə/ 完整保留，正好承接前词尾复活的 /r/ 构成 /rə/ 过渡拍。",
                                "core:phonetics_p03",
                            ),
                        ],
                        "four 单念 /fɔː/，后接元音开头的 o'clock /əˈklɒk/ 时，词尾 -r 复活架桥读作 /ˈfɔːr əˈklɒk/。",
                        speak_text="The lecture ended at four o'clock.",
                        example_sentence="The lecture ended at four o'clock.",
                        example_zh="讲座在四点整结束。",
                    ),
                    make_variant(
                        "p03_v5",
                        "在句子 'Clear air matters more than cheap fuel.' 中，哪一处词界会触发英音连接 /r/？",
                        "发生在句首形容词与紧随其后的元音起首名词之间，触发标准连接 /r/",
                        [
                            (
                                "air 与 matters 之间以及 more 与 than 之间，因为这两个词后面紧跟实义成分",
                                "matters 以双唇音 /m/ 开头，than 以齿擦音 /ð/ 开头，后接辅音时英音词尾 -r/-re 保持静音。",
                                "core:linking_r",
                            ),
                            (
                                "Clear、air、matters、more 四个带 r 的词在英音中必须从头到尾全部重重卷舌",
                                "这是北美卷舌口音（rhotic）特征；在标准英音（en-GB）中，仅后接元音的 Clear_air 复活唯一一个 /r/！",
                                "core:linking_r",
                            ),
                            (
                                "cheap 与 fuel 之间，通过把词尾清爆破音 /p/ 软化改读成连接近音 /r/ 来提速",
                                "清双唇爆破音 /p/ 遇唇齿音 /f/ 只会发生轻微不完全爆破，绝不可能变成 /r/。",
                                "core:unreleased_plosive",
                            ),
                        ],
                        "逐个核查后词首音素：Clear + air（元音 /eə/）复活 /r/；air + matters（/m/）与 more + than（/ð/）均遇辅静音。",
                        speak_text="Clear air matters more than cheap fuel.",
                        example_sentence="Clear air matters more than cheap fuel.",
                        example_zh="洁净的空气比廉价燃料更重要。",
                    ),
                    make_variant(
                        "p03_v6",
                        "听到英音录音 /ðə ˈdɔːr ˈəʊpənd ˈsʌdənli/ 时，应当如何准确切分前三个词？",
                        "把中间的连接音 /r/ 归还给前词尾字母 -r，还原为 The door opened",
                        [
                            (
                                "把 /r/ 划归后方动词首字母，还原为 The daw ropened 或同音前缀动词",
                                "英语中不存在 *ropened，听到的 /r/ 声母正是前词 door 词尾字母 -r 遇元音 opened 复活的跨界音。",
                                "core:linking_r",
                            ),
                            (
                                "认为 /r/ 代表系动词 are 的缩写，把句子还原为被动结构 The door are opened",
                                "单数名词 door 语法上绝不可能配复数系动词 are，/ˈdɔːr ˈəʊpənd/ 纯属单数主语 + 过去式主动连读。",
                                "core:tense_boundary",
                            ),
                            (
                                "把连接音判读为物主代词 her 的弱读残余，还原为双主语结构 The door her opened",
                                "The door her opened 语无伦次，完全是因为不熟悉英音 door_opened 的连接 /r/ 而强行添词。",
                                "listening_distractor",
                            ),
                        ],
                        "door 单念 /dɔː/，遇到元音起首的过去式 opened /ˈəʊpənd/ 立刻复活词尾 /r/，听感合成 /ˈdɔː.rəʊ.pənd/。",
                        speak_text="The door opened suddenly during the storm.",
                        example_sentence="The door opened suddenly during the storm.",
                        example_zh="暴风雨期间门突然开了。",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# P04: 爆破音失爆、辅音同化与复合省音
# =============================================================================
UNIT_P04: Dict[str, Any] = {
    "unitId": "P04",
    "atomId": "atom:clinic:phonetics_p04",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 4,
    "code": "P04",
    "titleZh": "爆破音失爆、辅音同化与复合省音",
    "subtitleZh": "攻克六大塞音不完全爆破、/t, d, s/ + /j/ 颚化变音与三辅音丛省音三大盲区",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": ["L1.1", "atom:clinic:phonetics_l1_1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 'Would you meet me next day?' 在常速对话里听起来像 'Wou-ju mee-(t)me nex-day'？",
        "scenarioContextZh": "当多个辅音在词界迎头相撞时，口腔为了省力会自动触发三套减负动作：憋气不爆破、邻音合并颚化、夹心塞音省落。",
        "contrastivePair": _pair(
            "kept-uh quiet / would / you / next-uh day",
            "按孤立字母期待每个 /p, t, d/ 都炸出清晰送气声，到了真题听力里就会把过去式和复数漏得一干二净。",
            "Everyone kept quiet when the guest speaker stepped onto the stage.",
            "kept 尾音 /t/ 遇 quiet 首音 /k/ 憋气半拍失爆，guest 尾音 /t/ 夹在 /s/ 与 /s/ 之间自然省减。",
            [
                ("kept quiet", "verb", "塞音遇塞音憋气失爆"),
                ("guest speaker", "subject", "三辅音丛 /sts/ 减音"),
                ("stepped onto", "verb", "遇元音则正常连读不失爆"),
            ],
        ),
        "cognitiveInsightZh": "辅音减音只偷懒口腔动作，从不涂改语法规则！听见“半拍憋气微顿”或“颚化擦音”，立刻联动时间状语和句法把 -ed / you / next 补全。",
        "entryQuickCheck": make_quick_check(
            "p04_qc_01",
            "对比常速口语中的 'good boy'、'would you' 与 'next day'，三组词界分别发生了哪类典型语音演变？",
            "依次发生塞音遇辅音憋气失爆、齿龈音颚化同化以及三辅音丛夹心塞音省音",
            [
                (
                    "三组词界都属于前词尾辅音跨界滑向后词首元音的标准辅元连读现象",
                    "boy (/b/)、you (/j/)、day (/d/) 全以辅音音素开头，根本不具备辅元连读的元音条件。",
                    "core:catenation_linking",
                ),
                (
                    "三组词在正式英式英语中都必须在词尾塞音后补读一个央元音 /ə/ 才能保证吐字清晰",
                    "在塞音后硬塞 /ə/（*good-uh boy, *next-uh day）是典型母语负迁移拖音，母语者绝不这样发音。",
                    "core:syllable_epenthesis",
                ),
                (
                    "三组词界均通过英音连接 /r/ 进行桥接，并把所有词尾齿龈辅音统一改读成鼻音",
                    "三组短语均无词尾字母 -r，也绝不会把塞音 /d, t/ 变成鼻音。",
                    "core:linking_r",
                ),
            ],
            "good boy (/d/ 遇 /b/ 憋气失爆）、would you (/d/+/j/ -> /dʒ/ 同化）、next day (/kst+d/ 省去夹心 /t/ -> /neks deɪ/）。",
            speak_text="Would you ask the good boy to return the next day?",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p04_sl1_plosive",
                "branchTag": "unreleased_plosive",
                "badge": "语流切片 1",
                "headlineZh": "爆破音失爆与同位叠合：/p, b, t, d, k, g/ 遇辅音只成阻憋气半拍",
                "explanationZh": "六大爆破音遇到后方另一辅音时（good boy, kept quiet）只摆好唇舌闭塞半拍不吐气；若遇到同部位塞音（first time, booked two），两次闭塞直接合并成一次稍长的停顿后释放。",
                "formulaText": "/p,b,t,d,k,g/ + 异位辅音 -> 憋气不送气 (good_boy, kept_quiet) | 同位塞音相遇 -> 合并拉长半拍 (first_time)",
                "contrastivePair": _pair(
                    "good-uh boy / first-uh time / booked-uh two rooms",
                    "听不到独立炸裂的 /d/ 和 /t/ 就误写成原形 book，直接撞上过去时间状语红线。",
                    "For the first time, the good boy kept quiet throughout the concert.",
                    "first time 两个 /t/ 合一拉长闭塞；good boy 的 /d/ 与 kept quiet 的 /p, t/ 均只做口型憋气过渡。",
                    [
                        ("first time", "modifier", "同位 /t+t/ 叠合释放"),
                        ("good boy", "subject", "/d/ 遇 /b/ 憋气失爆"),
                        ("kept quiet", "verb", "塞音连遇塞音失爆"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p04_qc_02",
                    "听力录音说 'They booked two cabins last Friday.'，为什么 booked 词尾听不出单独的 /t/ 爆破声？",
                    "动词尾音与数词首音同部位叠合为一次闭塞释放，须靠过去时间状语还原过去式",
                    [
                        (
                            "因为复数宾语 two cabins 在口语语法中强制要求前面的及物动词退回一般现在时原形",
                            "宾语单复数绝不影响谓语时态，last Friday 铁定要求一般过去时 booked。",
                            "core:tense_boundary",
                        ),
                        (
                            "因为英式英语已经彻底废除了清辅音 /k/ 后规则动词的 -ed 过去式词尾发音",
                            "若后接元音（如 booked an early flight /bʊkt ən/），尾音 /t/ 立刻清晰连读现身，绝非废除发音！",
                            "core:unreleased_plosive",
                        ),
                        (
                            "因为数词 two 词首其实发双唇半元音 /w/，逆向把前面的清塞音同化成了静音字母",
                            "two 拼写虽含 w，但真实首音素是清齿龈塞音 /t/（/tuː/），与 booked 尾音 /t/ 正好同部位叠合。",
                            "silent_letter",
                        ),
                    ],
                    "清辅音 /k/ 后的 -ed 读作 /t/，与 two 首音 /t/ 相遇合并成一次闭塞释放（gemination），书面必写 booked。",
                    speak_text="They booked two cabins last Friday.",
                ),
            },
            {
                "sliceId": "p04_sl2_assimilation",
                "branchTag": "palatal_assimilation",
                "badge": "语流切片 2",
                "headlineZh": "辅音颚化同化（Palatal Assimilation）：/t, d, s/ 遇 /j/ 聚合成 /tʃ, dʒ, ʃ/",
                "explanationZh": "当齿龈音 /t, d, s, z/ 紧撞后词首硬腭半元音 /j/（you, your, year, yet）时，两个部位折中融合：meet you 读如 /ˈmiːtʃu/，would you / did you 读如 /ˈwʊdʒu, ˈdɪdʒu/，this year 读如 /ˈðɪʃɪə/。",
                "formulaText": "/t/ + /j/ -> /tʃ/ (meet_you) | /d/ + /j/ -> /dʒ/ (would_you, did_you) | /s/ + /j/ -> /ʃ/ (this_year)",
                "contrastivePair": _pair(
                    "meet / you | would / you | this / year (逐字生硬切分)",
                    "没听过颚化变音的耳朵，听到 /ˈwʊdʒu/ 和 /ˈðɪʃɪə/ 时会误以为出现了陌生生词。",
                    "Would you let me know where we can meet you this year?",
                    "Would you 融合为 /ˈwʊdʒu/，meet you 融合为 /ˈmiːtʃu/，this year 擦音颚化为 /ˈðɪʃɪə/。",
                    [
                        ("Would you", "signal", "/d+j/ 同化为 /ˈwʊdʒu/"),
                        ("meet you", "verb", "/t+j/ 同化为 /ˈmiːtʃu/"),
                        ("this year", "modifier", "/s+j/ 同化为 /ˈðɪʃɪə/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p04_qc_03",
                    "校园对话开头听到 /ˈdɪdʒu ˈhænd ˈɪn jə ˈdrɑːft/，句首 /ˈdɪdʒu/ 应当还原为哪两个标准单词？",
                    "还原为 Did you，过去时助动词尾音与代词首音颚化同化生成浊破擦音",
                    [
                        (
                            "Do you，一般现在时助动词在一切辅音开头的实义动词前都会随机变音为破擦音",
                            "Do you 弱读为 /də ju/ 或 /dʒu/ 时不含前高短元音 /ɪ/；清晰的 /ˈdɪdʒu/ 锁定一般过去时 Did you！",
                            "core:tense_boundary",
                        ),
                        (
                            "Did chew，说话人省略了第二人称主语并连用了两个实义动词构成祈使句",
                            "Did chew hand in 语法荒谬不通，是把 /d/+/j/ 同化出的 /dʒ/ 误听成了清破擦音动词 chew /tʃuː/。",
                            "core:palatal_assimilation",
                        ),
                        (
                            "Digital，句首其实是一个修饰论文草稿的形容词，后面省略了系动词与连接代词",
                            "Digital hand in your draft 无法构成疑问句，句首 /ˈdɪdʒu/ + 原形动词 hand in 是极高频过去时一般疑问句。",
                            "listening_distractor",
                        ),
                    ],
                    "/d/ + /j/ -> /dʒ/ 是英语日常对话十句九遇的同化规律：Did you -> /ˈdɪdʒu/，Could you -> /ˈkʊdʒu/，Would you -> /ˈwʊdʒu/。",
                    speak_text="Did you hand in your draft before five?",
                ),
            },
            {
                "sliceId": "p04_sl3_elision",
                "branchTag": "cluster_elision",
                "badge": "语流切片 3",
                "headlineZh": "三辅音丛复合省音（Cluster Elision）：next day, months, asked 的减负脱音",
                "explanationZh": "当三个或以上辅音挤作一团时，夹在中间的齿龈塞音 /t, d/ 或齿擦音常顺势省落：next day /kst+d/ 省为 /neks deɪ/，asked three /skt+θ/ 省去 /t/，months /mʌnθs/ 常简化为 /mʌns/。",
                "formulaText": "C1 + /t,d/ + C2 -> 夹心塞音省落 (next_day -> /neks deɪ/, asked_them -> /ɑːsk ðəm/, months -> /mʌnθs~mʌns/)",
                "contrastivePair": _pair(
                    "nex day (漏写 t) / six mons (漏写 th) / ask three guides yesterday (漏写 -ed)",
                    "耳朵听见省音就跟着在答题卡上少写字母，是听力填空拼写暴毙的重灾区。",
                    "We asked three local guides about the ferry timetable the next day.",
                    "asked three 省去夹心 /t/，next day 省读如 /neks deɪ/，但书面拼写丝毫不能少字母！",
                    [
                        ("asked three", "verb", "/skt+θ/ 省音仍写 -ed"),
                        ("next day", "modifier", "/kst+d/ 省读 /neks deɪ/"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p04_qc_04",
                    "录音里 'six months ago' 的复数名词听起来很像 /mʌns/，而 'next week' 听起来像 /neks wiːk/，填空时该如何拼写？",
                    "严格按完整正字法与句法数范畴拼全复数与定语，绝不随口头省音漏写辅音字母",
                    [
                        (
                            "忠实记录听到的精简音素写成 mons 与 nex week，因为现代英式拼写允许随语速删减辅音",
                            "语音省音（elision）仅发生在口头语流层面，标准英文书面拼写从不因连读省音而增删字母。",
                            "core:cluster_elision",
                        ),
                        (
                            "把前面数词改成单数 a month 以规避三辅音簇，因为母语者从不在数词后使用复数 months",
                            "six 后接可数名词必须用复数 months，/θ/ 在 /n/ 与 /s/ 之间弱化省音正是地道复数读法。",
                            "plural_omission",
                        ),
                        (
                            "在两个词尾分别加上连字符和省音撇号写成 mon's 与 nex' week 才能在学术考试中得分",
                            "标准英语书面语不存在 *mon's 或 *nex' 这类省音缩写，必须完整拼写 months 与 next。",
                            "core:phonetics_p04",
                        ),
                    ],
                    "耳朵认出三辅音丛省音（/mʌn(θ)s/、/neks(t) wiːk/），笔下死守完整词形与复数/时态语法！",
                    speak_text="The bridge reopened six months ago, and the museum reopens next week.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _dictation(
                "p04_s3_d1",
                "locate",
                "unreleased_plosive",
                ["core:unreleased_plosive", "core:phonetics_p04"],
                "两处词尾塞音遇到后方辅音均只憋气半拍不送气，结合句意补全完整单字。",
                "Every guest kept quiet during the violin solo.",
                "Every ____ ____ quiet during the violin solo.",
                ["guest", "kept"],
            ),
            _mcq_drill(
                "p04_s3_d2",
                "locate",
                "palatal_assimilation",
                ["core:palatal_assimilation", "core:phonetics_p04"],
                "颚化同化高频句首听辨",
                "Would you mind moving your suitcase away from the aisle?",
                "A",
                "female",
                "p04_mcq_01",
                "音频句首听到的柔和破擦音 /ˈwʊdʒu/ 是由哪两个相邻音素跨界同化而成的？",
                "情态词尾浊齿龈塞音 /d/ 与代词首音 /j/ 跨界颚化融合成破擦音 /dʒ/",
                [
                    (
                        "情态动词 Will 词尾边音 /l/ 与物主代词 your 词首擦音发生清化变成 /tʃ/",
                        "Will 含前高元音 /ɪ/ 且词尾为 /l/，不会同化出后圆唇元音加浊破擦音 /ˈwʊdʒu/。",
                        "core:palatal_assimilation",
                    ),
                    (
                        "疑问词 What 词尾清塞音 /t/ 与助动词 do 融合并强制浊化成了双唇塞音",
                        "What do you mind moving 句法不通，礼貌请求搭配 mind doing 的固定句首正是 Would you mind...。",
                        "listening_distractor",
                    ),
                    (
                        "说话人使用了非标准俚语单字 wood，后面直接省略了主语代词与助动词结构",
                        "航班与列车礼貌提醒属标准日常交际语体，/ˈwʊdʒu/ 是 Would you 百分百自然的常速同化音。",
                        "core:phonetics_p04",
                    ),
                ],
                "Would (/wʊd/) + you (/ju/) -> /d/+/j/ 融合为硬腭破擦音 /dʒ/，听感读作 /ˈwʊdʒu/。",
            ),
            _cloze(
                "p04_s3_d3",
                "locate",
                "cluster_elision",
                ["core:cluster_elision", "core:tense_boundary"],
                "句末有明确昨天时间状语，三辅音簇 /skt/ 在后方齿擦音前省去了 /t/，仍须拼全过去式。",
                "We ",
                "asked",
                " three residents about the new cycling lane yesterday.",
            ),
            _cloze(
                "p04_s3_d4",
                "discriminate",
                "unreleased_plosive",
                ["core:unreleased_plosive", "core:tense_boundary"],
                "动词过去式尾音 /d/ 与后方数词首音 /t/ 同部位闭塞合并，注意句末时间标志词。",
                "The regional train ",
                "stopped",
                " twice before reaching Edinburgh last night.",
            ),
            _dictation(
                "p04_s3_d5",
                "discriminate",
                "palatal_assimilation",
                ["core:palatal_assimilation", "core:phonetics_p04"],
                "句中先后出现 /t/+/j/ -> /tʃ/ 与 /s/+/j/ -> /ʃ/ 两处颚化变音，仔细拆解还原。",
                "We hope to meet you again at the conference this year.",
                "We hope to ____ ____ again at the conference ____ ____.",
                ["meet", "you", "this", "year"],
            ),
            _mcq_drill(
                "p04_s3_d6",
                "discriminate",
                "cluster_elision",
                ["core:cluster_elision", "plural_omission"],
                "三辅音丛省音与复数还原",
                "Thankfully, the restoration project lasted eight months and finished on schedule.",
                "B",
                "male",
                "p04_mcq_02",
                "音频中数词 eight 后的时间名词听感接近 /mʌns/，而 eight 尾音 /t/ 也极轻，正确还原是？",
                "数词尾塞音遇鼻音憋气失爆，后方复数名词虽省简了齿擦音仍必须完整拼写复数",
                [
                    (
                        "数词后应写单数形式 month，刚才听到的词尾擦音 /s/ 其实来自连词 and 的前置变音",
                        "连词 and /ənd/ 绝不含擦音 /s/，且数词 eight 后接可数名词必须加复数词尾 -s 写作 months。",
                        "plural_omission",
                    ),
                    (
                        "音频实际读的是同音复数名词 mines，表示矿井修复工程总共挖掘了八座矿坑",
                        "mines 含饱满双元音 /maɪnz/ 且词尾为浊擦音 /z/，与短中元音加清擦音 /mʌn(θ)s/ 截然不同。",
                        "listening_distractor",
                    ),
                    (
                        "应当按省音听感拼写为无 h 的新式简写复数 monts，否则与录音实际音素数量不符",
                        "英文不存在 *monts 拼法，/nθs/ 简化掉舌尖齿擦动作是标准语音省音，正字法永远写 months。",
                        "core:cluster_elision",
                    ),
                ],
                "eight months 同时包含两处减负：eight 尾音 /t/ 遇 /m/ 失爆，months 词尾 /nθs/ 省简，书面严守 eight months。",
            ),
            _dictation(
                "p04_s3_d7",
                "transform",
                "cluster_elision",
                ["core:cluster_elision", "core:unreleased_plosive"],
                "两个连续的 /kst/ 与 /st/ 辅音簇接后方辅音发生省音，切勿漏写词尾字母 t。",
                "Our last bus leaves early the next morning from Gate Two.",
                "Our ____ bus leaves early the ____ morning from Gate Two.",
                ["last", "next"],
            ),
            _mcq_drill(
                "p04_s3_d8",
                "transform",
                "unreleased_plosive",
                ["core:unreleased_plosive", "core:tense_boundary"],
                "同部位叠合塞音时态综合判别",
                "I'm afraid the ferry landed twenty minutes late because of thick coastal fog.",
                "A",
                "female",
                "p04_mcq_03",
                "音频中 landed 与 twenty 交界处只听到一次齿龈爆破释放，凭什么断定谓语是过去式 landed 而非一般现在时？",
                "若是一般现在时三单必发出清晰尾擦音 /z/，此处多出的弱元音拍加同位闭塞锁定过去式",
                [
                    (
                        "单数主语 the ferry 在一般现在时原本就使用不加 -s 的动词原形 land，只能靠猜上下文",
                        "单数可数名词 the ferry 若用一般现在时必须加 -s 读 /lændz/，绝不可能用原形 land。",
                        "core:tense_boundary",
                    ),
                    (
                        "因为介词短语 because of 在英语语法中只能搭配一般过去时，严禁用于现在或将来时态",
                        "because of 可自由搭配任何时态，真正锁死 landed 的是双音节 /ˈlændɪ(d)/ 的 /ɪ/ 元音拍及缺席的三单 /z/ 音！",
                        "core:phonetics_p04",
                    ),
                    (
                        "因为数词 twenty 的首辅音在英音中发摩擦音 /θ/，把前面动词的一般现在时词尾吸收了",
                        "twenty 首辅音是清齿龈塞音 /t/ 而非 /θ/，正是 landed 尾音 /d/ 与 /t/ 同部位合并才省去单独送气。",
                        "core:unreleased_plosive",
                    ),
                ],
                "极妙的双重验证：① 单数主语无三单 /z/ 擦音排除 lands；② /ˈlæn.dɪ(d) ˈtwenti/ 多出清晰的 /ɪ/ 第二音节核，100% 锁定过去式 landed！",
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p04_s4_d1",
                "transfer",
                "palatal_assimilation",
                ["core:palatal_assimilation", "core:cluster_elision"],
                "综合盲听：句首 /kʊdʒu/ 颚化同化 + 句末三辅音丛夹心 /t/ 省音还原。",
                "Could you send the revised schedule by next Tuesday?",
                "____ ____ send the revised schedule by ____ Tuesday?",
                ["Could", "you", "next"],
            ),
            _cloze(
                "p04_s4_d2",
                "transfer",
                "unreleased_plosive",
                ["core:unreleased_plosive", "core:tense_boundary"],
                "过去式尾音 /t/ 遇后方数词首音 /t/ 同位叠合失爆，结合过去时间补全动宾词组。",
                "The laboratory ",
                "kept two",
                " backup samples inside the freezer last month.",
            ),
            _shadow_drill(
                "p04_s4_d3",
                "unreleased_plosive",
                ["core:unreleased_plosive", "core:cluster_elision"],
                "跟读练习塞音憋气失爆（kept quiet / first time）与三辅音丛省音（next day / asked three）（无麦克风可豁免）",
                [
                    (
                        "For the first time, everyone kept quiet when the lights dimmed.",
                        "灯光暗下时，所有人破天荒第一次保持了安静。",
                    ),
                    (
                        "We asked three local guides about the timetable the next day.",
                        "第二天我们向三位当地向导询问了时刻表。",
                    ),
                ],
            ),
            _shadow_drill(
                "p04_s4_d4",
                "palatal_assimilation",
                ["core:palatal_assimilation", "core:phonetics_p04"],
                "跟读打磨自然颚化同化（Would you /ˈwʊdʒu/、meet you /ˈmiːtʃu/、this year /ˈðɪʃɪə/）（无麦克风可豁免）",
                [
                    (
                        "Would you let me know where we can meet you this year?",
                        "你能告诉我今年我们在哪里能和你碰面吗？",
                    ),
                    (
                        "Did you check whether the exhibition reopens next month?",
                        "你核实过展览是否下个月重新开放了吗？",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p04_1",
                "cardType": "rule",
                "ruleTitleZh": "六大爆破音憋气失爆与三辅音丛省音的“听憋气、补语法”铁律",
                "coreFormula": "/p,b,t,d,k,g/ + C -> 憋气半拍不爆破 (kept_quiet, booked_two) | C+/t,d/+C -> 省去夹心塞音 (next_day, asked_three)",
                "pitfallSummaryZh": "耳朵听到半拍闭塞停顿或省音 /neks deɪ/、/mʌns/ 时，笔下必须凭时态和数范畴补齐 -ed、-t 与 -ths！",
                "remediationRoute": {
                    "unitId": "P04",
                    "atomId": "atom:clinic:phonetics_p04",
                    "stageIndex": 2,
                    "sliceId": "p04_sl1_plosive",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P04&stage=2",
                    "labelZh": "回看 P04 爆破失爆与三辅音丛省音切片",
                },
                "variants": [
                    make_variant(
                        "p04_v1",
                        "常速录音 'She checked three references yesterday.' 中 checked 尾音 /t/ 几乎听不见，正确拼写与机理是？",
                        "词尾辅音簇遇后词齿擦音发生省音与失爆，受昨天过去时间约束必须写完整过去式",
                        [
                            (
                                "既然没有听到清晰的 /t/ 送气爆破声，答题卡上就应老实写成动词原形 check",
                                "把口头辅音减负误当成语法无时态：主语 She 若用现在时也得加 -s，配 yesterday 铁定是过去式 checked！",
                                "core:tense_boundary",
                            ),
                            (
                                "只有当说话人漏读昨天时间状语时才写过去式，一旦带了时间词动词后缀即可合法省略",
                                "英语语法恰好相反：越有明确过去时间状语 yesterday，谓语动词越必须严格呈现过去式形态 checked。",
                                "core:tense_boundary",
                            ),
                            (
                                "应该在动词词尾补一个连读元音写成 check-ed 双音节形式，以提示阅卷人此处存在隐藏音拍",
                                "check 以清塞音 /k/ 结尾，加 -ed 绝不构成额外音节也绝不加连字符，直接拼写 checked 即可。",
                                "core:syllable_epenthesis",
                            ),
                        ],
                        "/kt/ + /θ/ 连续辅音相撞省去了 /t/ 的独立送气，结合 yesterday 瞬间还原 checked。",
                        speak_text="She checked three references yesterday.",
                        example_sentence="She checked three references yesterday.",
                        example_zh="她昨天核对了三条参考文献。",
                    ),
                    make_variant(
                        "p04_v2",
                        "短语 'first time' 与 'good morning' 中的词尾塞音 /t/ 和 /d/ 为什么在地道口语中不能加 /ə/ 爆破出来？",
                        "前者与后词首 /t/ 同位合并为一次闭塞，后者在鼻音 /m/ 前憋气成阻直接转鼻腔释放",
                        [
                            (
                                "如果把词尾 /t/ 和 /d/ 读出声，两个短语在英式英语中就会改变词义变成贬义俚语",
                                "强行加 /ə/ 爆破（*first-uh time, *good-uh morning）不会变俚语，但会造成严重的中式多音节拖音节奏破坏。",
                                "core:syllable_epenthesis",
                            ),
                            (
                                "因为序数词 first 与形容词 good 在现代英音词典里已经正式删除了词尾辅音音标",
                                "一旦后接元音（如 first attempt /fɜːst əˈtempt/、good idea /ɡʊd aɪˈdɪə/），词尾 /t/ 和 /d/ 立刻清晰连读发音！",
                                "core:catenation_linking",
                            ),
                            (
                                "因为在任何双词名词短语中，修饰语的最后一个辅音字母都属于永远不发音的装饰符号",
                                "修饰语尾辅音绝非装饰符号，失爆仅仅发生在后接另一个辅音的语音环境之下。",
                                "silent_letter",
                            ),
                        ],
                        "塞音遇塞音/鼻音：同位合二为一（first_time），异位憋气半拍（good_morning），一旦遇元音则恢复连读。",
                        speak_text="Good morning, is this your first time visiting the museum?",
                        example_sentence="Good morning, is this your first time visiting the museum?",
                        example_zh="早上好，这是您第一次参观本博物馆吗？",
                    ),
                    make_variant(
                        "p04_v3",
                        "听到英音录音 /ðə ˈlɑːs ˈtreɪn/ 开往伦敦时，列车前的定语形容词应拼写为什么？",
                        "拼写为 last，三辅音丛在语流中省去了夹心塞音，书面须还原末班定语原形",
                        [
                            (
                                "lass，因为录音里在辅音 /s/ 后面紧接着就是后词首音，完全没有独立爆破缝隙",
                                "lass 指年轻姑娘，the lass train 语义荒唐；/st/ 后接 /tr/ 省去重复齿龈成阻正是 last train 的标准常速音。",
                                "core:cluster_elision",
                            ),
                            (
                                "lost，因为英音长后元音 /ɑː/ 在辅音簇省音后会自动圆唇化变成短元音 /ɒ/",
                                "英音 last 读长开口后元音 /lɑːst/，与短圆唇音 lost /lɒst/ 元音长度与音质完全不同。",
                                "listening_distractor",
                            ),
                            (
                                "late，说话人把开音节双元音滑化成了摩擦音以便与后面的列车名词快速衔接",
                                "late /leɪt/ 不含任何 /s/ 擦音；清晰的 /lɑːs(t) treɪn/ 指向末班列车 the last train。",
                                "listening_distractor",
                            ),
                        ],
                        "last train（/lɑːst treɪn/）中 /s-t-tr/ 三个舌尖齿龈部位连撞，中间 /t/ 顺势融合省简，书面必写 last。",
                        speak_text="The last train to London departs from Platform Six.",
                        example_sentence="The last train to London departs from Platform Six.",
                        example_zh="开往伦敦的末班火车从六号站台发车。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p04_2",
                "cardType": "rule",
                "ruleTitleZh": "跨词颚化同化三剑客：/t, d, s/ + /j/ -> /tʃ, dʒ, ʃ/",
                "coreFormula": "/t/+/j/ -> /tʃ/ (meet_you, last_year) | /d/+/j/ -> /dʒ/ (would_you, did_you) | /s/+/j/ -> /ʃ/ (this_year)",
                "pitfallSummaryZh": "听到 /ˈlɑːstʃɪə/、/ˈðɪʃɪə/、/ˈkʊdʒu/ 别慌张找生词，拆成“齿龈尾辅音 + you/your/year/yet”一秒破案！",
                "remediationRoute": {
                    "unitId": "P04",
                    "atomId": "atom:clinic:phonetics_p04",
                    "stageIndex": 2,
                    "sliceId": "p04_sl2_assimilation",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P04&stage=2",
                    "labelZh": "回看 P04 辅音颚化同化变音切片",
                },
                "variants": [
                    make_variant(
                        "p04_v4",
                        "学术访谈中听到时间状语 /ˈlɑːstʃɪə/ 与 /ˈðɪʃɪə/ 对举，它们对应的标准书面短语是？",
                        "对应去年与今年两组时间短语，词尾齿龈音遇后词首半元音分别颚化为 /tʃ/ 与 /ʃ/",
                        [
                            (
                                "last cheer 与 dish ear，说话人在用欢呼声与听觉器官打比方描述会场气氛",
                                "脱离语境硬套同音孤立词；学术报告对比两个年度数据时，/ˈlɑːstʃɪə/ 与 /ˈðɪʃɪə/ 必为 last year / this year。",
                                "core:palatal_assimilation",
                            ),
                            (
                                "last ear 与 this sheer，因为年份名词 year 在英音连读中会彻底丢失首音素",
                                "year 首音素 /j/ 并未丢失，正是它与前方 /t/、/s/ 发生部位融合才制造出 /tʃ/ 与 /ʃ/ 的颚化听感。",
                                "core:phonetics_p04",
                            ),
                            (
                                "next year 与 each year，常速口语把所有时间限定词统一弱化成了相同的擦音前缀",
                                "next year 含 /k/ 音读 /ˈnekstʃɪə/，each year 以长音 /iːtʃ/ 起首，与 /ˈlɑːstʃɪə/、/ˈðɪʃɪə/ 截然不同。",
                                "listening_distractor",
                            ),
                        ],
                        "last (/t/) + year (/j/) -> /ˈlɑːstʃɪə/；this (/s/) + year (/j/) -> /ˈðɪʃɪə/，成对掌握永不认错。",
                        speak_text="Enrolment rose last year and doubled again this year.",
                        example_sentence="Enrolment rose last year and doubled again this year.",
                        example_zh="注册人数去年有所上升，今年又翻了一番。",
                    ),
                    make_variant(
                        "p04_v5",
                        "对话中听到 /ˈwɒtʃu ˈniːd ˈɪz ə ˈkwʌɪət ˈdesk/，句首 /ˈwɒtʃu/ 对应的规范主语从句引导结构是？",
                        "还原为 What you，连接代词尾音与代词首音跨界颚化同化成了清破擦音",
                        [
                            (
                                "Watch you，句首是一个省略了主语的祈使动词短语用来提醒对方注意桌面安全",
                                "*Watch you need is... 无法充当系动词 is 的主语，唯有主语从句 What you need is a quiet desk 合乎语法！",
                                "core:palatal_assimilation",
                            ),
                            (
                                "Which you，非限制性定语从句关系代词在句首被重读改造成了圆唇后元音 /ɒ/",
                                "Which 元音为前高短音 /ɪ/（/wɪtʃ/），而英音 What 才发后短圆唇元音 /wɒt/，同化后为 /ˈwɒtʃu/。",
                                "listening_distractor",
                            ),
                            (
                                "What chew，说话人把及物动词咀嚼直接塞进疑问词后面充当复合名词主语",
                                "把 /t/+/j/ 的颚化音 /tʃu/ 误拆成实义动词 chew，违背基础句法结构。",
                                "core:phonetics_p04",
                            ),
                        ],
                        "What (/wɒt/) + you (/ju/) -> /ˈwɒtʃu/，结合后方系动词 is 立即锁定主语从句 What you need。",
                        speak_text="What you need is a quiet desk near the window.",
                        example_sentence="What you need is a quiet desk near the window.",
                        example_zh="你所需要的是一张靠窗的安静书桌。",
                    ),
                    make_variant(
                        "p04_v6",
                        "在提醒句 'In case you miss the ferry, call the harbour desk.' 中，'case you' 常发生什么自然音变？",
                        "case 词尾清齿龈擦音 /s/ 遇 you 词首 /j/ 发生颚化同化，读作柔和卷舌擦音 /ˈkeɪʃu/",
                        [
                            (
                                "case 词尾静音 -e 突然复活发长元音 /iː/，把两个词彻底隔开防止任何辅音接触",
                                "词尾静音字母 -e 从不复活发声，case 实际收尾音素就是清擦音 /s/，直接与 /j/ 相邻触发颚化。",
                                "silent_letter",
                            ),
                            (
                                "代词 you 的首音 /j/ 把前面的清擦音 /s/ 逆向改造成了双唇爆破音 /p/，读如 cape you",
                                "齿龈音与硬腭音同化只会生成龈腭擦音 /ʃ/（/ˈkeɪʃu/），绝不可能跨器官跳变成双唇塞音 /p/。",
                                "core:palatal_assimilation",
                            ),
                            (
                                "只有疑问句首的助动词才允许发生颚化同化，句中状语从句连词内部严禁出现任何音变",
                                "颚化同化受纯语音相邻条件（/t, d, s, z/ + /j/）驱动，在同一意群内的 in case you、miss you 中同样高频发生。",
                                "core:phonetics_p04",
                            ),
                        ],
                        "in case you (/ɪn ˈkeɪʃu/) 与 miss you (/ˈmɪʃu/) 均遵循 /s/ + /j/ -> /ʃ/ 的自然龈腭同化规律。",
                        speak_text="In case you miss the ferry, call the harbour desk.",
                        example_sentence="In case you miss the ferry, call the harbour desk.",
                        example_zh="万一你错过轮渡，请致电港口服务台。",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# P05: 意群切分（Thought Groups）与英语等时重音节拍
# =============================================================================
UNIT_P05: Dict[str, Any] = {
    "unitId": "P05",
    "atomId": "atom:clinic:phonetics_p05",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 5,
    "code": "P05",
    "titleZh": "意群切分（Thought Groups）与英语等时重音节拍",
    "subtitleZh": "告别等音节机关枪蹦词，用语法边界断句与重音等时节拍掌控长难句听说",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么单词数翻了一倍的句子，母语者朗读总耗时却几乎没怎么增加？",
        "scenarioContextZh": "汉语偏向“音节等时”（每个字占一拍），而英语是“重音等时”（两个重读实词之间间隔大致相等，中间塞进再多虚词也必须像弹簧一样压扁快滑）。",
        "contrastivePair": _pair(
            "After / reviewing / the / budget / the / committee / approved / the / project.",
            "把每个词切成均等时长并随处乱喘气，既拖垮口语流利度，又让听者抓不到主从句骨架。",
            "After reviewing the budget, the committee approved the solar project.",
            "全句按逗号切成两大意群，重音拍精准踩在 reviewing、budget | committee、approved、solar project 上。",
            [
                ("After reviewing the budget,", "modifier", "前置状语意群 1 /"),
                ("the committee", "subject", "主句主语拍"),
                ("approved the solar project.", "verb", "动宾一体不断开"),
            ],
        ),
        "cognitiveInsightZh": "长难句不是一口气硬憋到底，也不是两词一喘：按“意群边界 /”呼吸，按“实词重音点”打拍子，听与说立刻同频共振。",
        "entryQuickCheck": make_quick_check(
            "p05_qc_01",
            "对比三词短句 'Cats chase mice.' 与八词长句 'The cats have been chasing the mice.'，英语等时重音节拍的核心表现是？",
            "两句都只有三个核心实词重音拍，八词句会把中间五个功能虚词压缩进相近的节拍间隔里",
            [
                (
                    "八词句的朗读总时长必须严格等于三词句的三倍弱，保证每个单词分配完全相等的毫秒数",
                    "这是音节等时语言的逐字朗读错觉；英语重音等时机制会把 the / have been 极度压缩，总耗时绝不按词数成倍膨胀。",
                    "core:stress_timing",
                ),
                (
                    "为了给新增的五个虚词腾出时间，长句必须把三个实词名词与动词全部降级为无重音轻声",
                    "实词 cats、chasing、mice 始终是撑起节拍的三大重音桩，被压缩的永远是夹在它们之间的虚词。",
                    "core:weak_form_schwa",
                ),
                (
                    "说话人必须在每个冠词和助动词后面都做一次换气微停顿，把八词句切成八个独立小意群",
                    "整句只是单一紧凑主谓宾简单句，属于同一个完整意群，内部严禁把冠词、助动词与实词切碎。",
                    "core:thought_group",
                ),
            ],
            "重音节拍器只认实词重拍（CATS — CHASing — MICE），夹在重拍之间的虚词越多，每个虚词滑得越快！",
            speak_text="The cats have been chasing the mice across the barn.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p05_sl1_stresstimed",
                "branchTag": "stress_timed_rhythm",
                "badge": "语流切片 1",
                "headlineZh": "等时重音节拍（Stress-Timed Rhythm）：重拍如节拍器定桩，弱拍如手风琴折叠",
                "explanationZh": "当两个重读音节之间没有弱拍时（SEND BOOKS NOW），重音略微拉长；当中间插入三四个虚词音节时（Please SEND some of the BOOKS），虚词被压缩成极快连滑音串，保持主拍节奏稳健。",
                "formulaText": "重拍间距 ≈ 恒定 | 弱读音节越多 -> 单音节语速越快 (some of the -> /sʌməvðə/ 一拍滑过)",
                "contrastivePair": _pair(
                    "The / tou-rists / were / wai-ting / in / front / of / the / hall.",
                    "逐音节均速蹦读像机关枪扫射，重音峰被淹没在平铺直叙的字海里。",
                    "The tourists were waiting in front of the gallery for an hour.",
                    "四大重拍锚点 tourists — waiting — front/gallery — hour 等距推进，in front of the / fər ən 飞速折叠滑过。",
                    [
                        ("tourists", "subject", "第 1 重拍桩"),
                        ("waiting", "verb", "第 2 重拍桩"),
                        ("in front of the", "signal", "多虚词弹簧压缩滑过"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p05_qc_02",
                    "在听力长句 'A lot of the delegates have been staying at a nearby hotel.' 中，为什么学习者常觉得语速忽快忽慢？",
                    "夹在重读实词之间的多音节虚词串被重音等时机制像弹簧一样极速折叠滑过",
                    [
                        (
                            "母语者在句首习惯慢速逐词强读，越往句尾语速越呈线性加快直至收尾",
                            "语速变化并非句首慢句尾快，而是全句每个重读实词舒展清晰、夹在重拍间的虚词簇被同步折叠快滑。",
                            "core:stress_timing",
                        ),
                        (
                            "句尾双音节名词 hotel 吞掉了前半句所有实词的重音，迫使前十个词全部一口气轻读",
                            "delegates、staying、nearby 各自拥有清晰重音峰，绝不会全句只剩句尾一个重音。",
                            "core:phonetics_p05",
                        ),
                        (
                            "英语规定凡是超过十个单词的句子都必须删除一切介词和冠词的元音，只发纯辅音串",
                            "虚词元音并未全删，而是央化为极短促的 /ə/ 与 /ɪ/ 连读成紧凑弱拍群。",
                            "core:weak_form_schwa",
                        ),
                    ],
                    "理解“实词慢而重、虚词簇快而轻”的手风琴节拍，就再也不会被一串四五个小词的快滑吓乱阵脚。",
                    speak_text="A lot of the delegates have been staying at a nearby hotel.",
                ),
            },
            {
                "sliceId": "p05_sl2_chunking",
                "branchTag": "syntactic_chunking",
                "badge": "语流切片 2",
                "headlineZh": "意群切分铁律：在从句、长状语和长主语交界处换气，严禁劈开动宾与搭配",
                "explanationZh": "自然微停顿（/）只出现在完整语义块边界：前置状语从句后、长主语与谓语交界处、并列/转折连词前；绝对禁止在“冠词+名词”“介词+宾语”“及物动词+直接宾语”“助动词+实义动词”中间劈一刀！",
                "formulaText": "合法切分：[状语从句] / [长主语] / [谓语+宾语] / [后置介词短语] | 严禁：*approved / the plan, *in / the lab",
                "contrastivePair": _pair(
                    "When heavy / snow blocked the / mountain pass freight / trains carried / supplies.",
                    "把形容词与名词（heavy / snow）、及物动词与宾语（blocked the / pass）生生劈碎，听者彻底迷失句法关系。",
                    "When heavy snow blocked the mountain pass, freight trains carried essential supplies.",
                    "在从句逗号处做唯一主停顿 /，长主句也可在主语 freight trains 后微顿半拍，动宾与偏正短语严丝合缝。",
                    [
                        ("When heavy snow blocked the mountain pass,", "modifier", "时间从句意群 /"),
                        ("freight trains", "subject", "主句主语块"),
                        ("carried essential supplies.", "verb", "动宾紧连零劈裂"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p05_qc_03",
                    "下列对长句 'To reduce plastic waste, local supermarkets introduced reusable crates.' 的意群切分，哪一项最地道？",
                    "To reduce plastic waste, / local supermarkets / introduced reusable crates.",
                    [
                        (
                            "To reduce / plastic waste local / supermarkets introduced / reusable crates.",
                            "连续三刀全劈在动宾（reduce / waste, introduced / crates）与定名（local / supermarkets）内部，彻底破坏语法块。",
                            "core:thought_group",
                        ),
                        (
                            "To / reduce plastic / waste, local supermarkets introduced reusable / crates.",
                            "把不定式符号 To 与动词硬拆开，又把形容词 reusable 与核心名词 crates 生硬切断。",
                            "core:thought_group",
                        ),
                        (
                            "To reduce plastic waste, local / supermarkets introduced reusable / crates.",
                            "无视逗号处最关键的目的状语边界不作停顿，反而劈开了复合主语与句末定名搭配。",
                            "core:phonetics_p05",
                        ),
                    ],
                    "前置目的状语后必停顿（/），主语短语 local supermarkets 后可微顿，谓语动宾 introduced reusable crates 一气呵成。",
                    speak_text="To reduce plastic waste, local supermarkets introduced reusable crates.",
                ),
            },
            {
                "sliceId": "p05_sl3_prediction",
                "branchTag": "pause_prediction",
                "badge": "语流切片 3",
                "headlineZh": "跨意群停顿听力预判：抓前半拍逻辑路标 + 悬停微升调，提前锁定后半拍走向",
                "explanationZh": "母语者在未完结的前置意群末尾常带微升或平悬音调（提示“话还没说完”）：听到 Although... / 就预判后一意群必反转下真实结论；听到 In terms of funding, / 就预判下一拍切换至经费新维度。",
                "formulaText": "[Although + 让步意群 ↗] / -> 预判后拍转折主结论 | [In terms of X ↗] / -> 预判后拍聚焦 X 核心考点",
                "contrastivePair": _pair(
                    "听到逗号前 cost seemed high 就急着勾选“费用昂贵导致项目失败”",
                    "忽视句首让步连词与意群末未完结悬停调，被前半拍垫脚信息直接骗进干扰项。",
                    "Although the initial installation cost seemed high, annual energy bills fell sharply.",
                    "前半意群 Although... high 以未完悬停收束，真正答案核心落在停顿后的主句意群 bills fell sharply。",
                    [
                        ("Although", "signal", "让步反转路标"),
                        ("seemed high,", "modifier", "未完意群微悬停 /"),
                        ("annual energy bills fell sharply.", "verb", "停顿后核心主结论"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p05_qc_04",
                    "讲座录音播出前半意群 'While early prototypes struggled in freezing rain,' 并伴随未完结微升停顿，听者此刻应预判后一意群讲什么？",
                    "预判后半句主意群将转向改良机型在严寒环境下的突破或相反表现",
                    [
                        (
                            "断定整段话已经彻底讲完，立刻低头把“原型机无法抵御冻雨”当作最终结论写入答案",
                            "句首从属连词 While 加意群末未完悬停调明确宣告主句尚未出场，抢答前半拍必中让步陷阱！",
                            "listening_distractor",
                        ),
                        (
                            "预判后半句只是把前半句的 freezing rain 原封不动再重复朗读一遍以凑满时间",
                            "While 引导对比/让步从句时，前后两个意群语义必然构成对照或转折，绝非同义复读。",
                            "core:thought_group",
                        ),
                        (
                            "预判后半句只是顺着前半句补充冻雨成因的平行细节，而不会出现评价方向的转折",
                            "句首让步连词 While 搭配未完悬停调 ↗ 专门预告主从句之间的对比反差，而非顺向罗列同向细节。",
                            "core:phonetics_p05",
                        ),
                    ],
                    "养成“意群级听力预判”：前置 While / Although 意群停顿的那半秒，正是大脑瞄准后半拍主句答案的黄金窗口！",
                    speak_text="While early prototypes struggled in freezing rain, the revised sensor performed reliably.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _dictation(
                "p05_s3_d1",
                "locate",
                "stress_timed_rhythm",
                ["core:stress_timing", "core:weak_form_schwa"],
                "两个重读实词之间折叠了四个轻快虚词音节，按语法结构把弹簧压缩区完整展开。",
                "Some of the paintings were lent to a regional gallery.",
                "____ ____ ____ paintings ____ lent to a regional gallery.",
                ["Some", "of", "the", "were"],
            ),
            _mcq_drill(
                "p05_s3_d2",
                "locate",
                "syntactic_chunking",
                ["core:thought_group", "core:phonetics_p05"],
                "长句合法意群边界识别",
                "Before submitting your dissertation, please verify every statistical table.",
                "A",
                "female",
                "p05_mcq_01",
                "在自然流畅的学术提醒语流中，本句最核心、最合理的换气意群边界落在哪里？",
                "落在前置分词短语 dissertation 之后、祈使主句 please verify 之前",
                [
                    (
                        "落在介词 Before 与动名词 submitting 之间，以及及物动词 verify 与宾语之间",
                        "介词+动名词宾语、及物动词+直接宾语均属不可分割的紧密语法块，中间停顿会切碎句意。",
                        "core:thought_group",
                    ),
                    (
                        "落在物主限定词 your 与名词 dissertation 之间，以及形容词 statistical 与名词之间",
                        "限定词/形容词与它们直接修饰的核心名词严禁拆开换气。",
                        "core:thought_group",
                    ),
                    (
                        "前置分词短语与主句连读不停顿，专门留到限定词 every 与形容词 statistical 之间换气",
                        "忽略了逗号处最核心的状语从句边界，反而劈开了宾语名词短语 every statistical table 内部。",
                        "core:stress_timing",
                    ),
                ],
                "[Before submitting your dissertation,] / [please verify every statistical table.] 两大意群边界清晰自然。",
            ),
            _cloze(
                "p05_s3_d3",
                "locate",
                "pause_prediction",
                ["core:thought_group", "listening_distractor"],
                "利用前半意群末的对比路标停顿，抓取后半主句意群中真正落地的最终授课地点。",
                "Although the seminar was originally scheduled for Hall B, it moved to the ",
                "science theatre",
                " this morning.",
            ),
            _mcq_drill(
                "p05_s3_d4",
                "discriminate",
                "stress_timed_rhythm",
                ["core:stress_timing", "core:phonetics_p05"],
                "重音节拍桩点与弱拍压缩辨析",
                "A number of commuters have been cycling along the canal.",
                "B",
                "male",
                "p05_mcq_02",
                "按照英语等时重音节拍规律，这句话的四个主要重音节拍桩落在哪四个实词上？",
                "依次落在句中四个承载核心语义的名词与实义分词的重读音节之上",
                [
                    (
                        "依次落在冠词 A、介词 of、助动词 have been 与方位介词 along 上",
                        "冠词、介词与肯定助动词全是被折叠压缩在重拍缝隙里的弱读虚词，绝非节拍桩点。",
                        "core:weak_form_schwa",
                    ),
                    (
                        "十个单词每个词都必须敲击一次同等强度的重音拍，总共形成十个等距重拍",
                        "混淆了音节计数与重音节拍：十个单词只构成四个实词重音群，虚词依附实词快滑过拍。",
                        "core:stress_timing",
                    ),
                    (
                        "只有句首冠词 A 与句尾冠词 the 承担重拍，其余多音节词一律轻声略过",
                        "非强调冠词永远弱读为 /ə/ 和 /ðə/，绝不可能充当句子重音支柱。",
                        "core:phonetics_p05",
                    ),
                ],
                "四个重音核 NUMber — comMUters — CYcling — caNAL 等距打拍，中间 of / have been / along the 快速轻滑。",
            ),
            _dictation(
                "p05_s3_d5",
                "discriminate",
                "syntactic_chunking",
                ["core:thought_group", "core:phonetics_p05"],
                "前置条件状语意群微顿后紧接主句动宾意群，抓准跨意群交界处的连词与谓语。",
                "If weather conditions improve overnight, ferry services will resume at dawn.",
                "____ weather conditions improve overnight, ferry services ____ ____ at dawn.",
                ["If", "will", "resume"],
            ),
            _cloze(
                "p05_s3_d6",
                "discriminate",
                "pause_prediction",
                ["core:thought_group", "listening_distractor"],
                "听到话题转换标志短语与微停顿后，集中注意力抓取下一意群抛出的核心评估指标。",
                "In terms of long-term maintenance, the timber bridge proved ",
                "remarkably economical",
                " over twenty years.",
            ),
            _mcq_drill(
                "p05_s3_d7",
                "transform",
                "syntactic_chunking",
                ["core:thought_group", "listening_distractor"],
                "意群停顿改变修饰归属辨析",
                "The lecturer said the student had misread the graph.",
                "A",
                "female",
                "p05_mcq_03",
                "对比无逗号宾语从句 'The lecturer said the student had misread the graph.' 与双逗号插入语 'The lecturer, said the student, had misread the graph.'，意群停顿如何翻转句意？",
                "无停顿时看错图表的是学生；切出两侧插入语停顿后，看错图表的主语就变成了讲师",
                [
                    (
                        "无论在何处添加意群停顿与音高断层，英语句子的施事主语与动作归属都绝对不会发生任何变化",
                        "意群边界直接映射句法括号层级！两侧停顿会把 said the student 剥离为插入引述语，彻底反转谁是主语。",
                        "core:thought_group",
                    ),
                    (
                        "无停顿时表示讲师与学生两人共同画错了图表，加上两侧停顿后则表示图表本身没有任何错误",
                        "两句均明确有人 misread the graph（看错图表），停顿切换的是“谁说谁看错”的施事角色而非否定错误。",
                        "listening_distractor",
                    ),
                    (
                        "只要句中出现过去完成时助动词 had，无论怎么停顿都只能指代距离句尾最近的那个名词看错图表",
                        "插入语两侧停顿让主语 The lecturer 直接跨过引述语连接谓语 had misread，并非按就近原则指代。",
                        "core:phonetics_p05",
                    ),
                ],
                "意群停顿就是声音里的标点符号：无停顿 = [The lecturer said] [the student had misread...]；双停顿 = [The lecturer,] [said the student,] [had misread...]。",
            ),
            _dictation(
                "p05_s3_d8",
                "transform",
                "pause_prediction",
                ["core:thought_group", "core:stress_timing"],
                "听辨并列递进双意群结构：前半意群微顿蓄力，后半意群补全递进连词与核心名词。",
                "The new tram route serves not only daily commuters, but also weekend tourists.",
                "The new tram route serves ____ ____ daily commuters, ____ ____ weekend tourists.",
                ["not", "only", "but", "also"],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p05_s4_d1",
                "transfer",
                "stress_timed_rhythm",
                ["core:stress_timing", "core:weak_form_schwa"],
                "在长意群重音节拍中精准还原被极速折叠压缩的介词短语与完成时助动词。",
                "After months of negotiation, the council has approved a cycle path.",
                "After months ____ negotiation, the council ____ approved ____ cycle path.",
                ["of", "has", "a"],
            ),
            _cloze(
                "p05_s4_d2",
                "transfer",
                "pause_prediction",
                ["core:thought_group", "listening_distractor"],
                "利用让步意群停顿预判主句转折方向，抓取停顿后主句的真实关键结论。",
                "While online lectures offer flexible scheduling, laboratory workshops remain ",
                "essential for practical training",
                " in engineering.",
            ),
            _shadow_drill(
                "p05_s4_d3",
                "syntactic_chunking",
                ["core:thought_group", "core:stress_timing"],
                "按从句逗号边界自然换气，保持动宾短语与介宾短语内部紧凑不断裂（无麦克风可豁免）",
                [
                    (
                        "After reviewing the budget, the committee approved the solar project.",
                        "审阅预算之后，委员会批准了这项太阳能项目。",
                    ),
                    (
                        "When heavy snow blocked the mountain pass, freight trains carried essential supplies.",
                        "当大雪封住山口时，货运列车运送了紧缺物资。",
                    ),
                ],
            ),
            _shadow_drill(
                "p05_s4_d4",
                "pause_prediction",
                ["core:stress_timing", "core:thought_group"],
                "踩准实词等时重拍桩点，并在前置让步意群末尾留出未完微悬停再落主句（无麦克风可豁免）",
                [
                    (
                        "Although the initial installation cost seemed high, annual energy bills fell sharply.",
                        "尽管初期安装成本看似较高，年度能源账单却大幅下降。",
                    ),
                    (
                        "A lot of the delegates have been staying at a nearby hotel.",
                        "许多参会代表一直住在附近的一家酒店里。",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p05_1",
                "cardType": "rule",
                "ruleTitleZh": "英语重音等时节拍与意群语法边界切分铁律",
                "coreFormula": "重读实词定等距拍点（虚词簇折叠快滑）| 仅在从句/状语/长主语交界处停顿 /，严禁劈开动宾与偏正短语",
                "pitfallSummaryZh": "口语切忌两词一喘把动词和宾语劈开；听力遇到一串四五个虚词极速滑过时，靠重拍间隔加句法还原。",
                "remediationRoute": {
                    "unitId": "P05",
                    "atomId": "atom:clinic:phonetics_p05",
                    "stageIndex": 2,
                    "sliceId": "p05_sl2_chunking",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P05&stage=2",
                    "labelZh": "回看 P05 等时重音节拍与意群边界切分切片",
                },
                "variants": [
                    make_variant(
                        "p05_v1",
                        "朗读学术长句 'In the middle of the nineteenth century, railways transformed urban trade.' 时，最自然的意群切分是？",
                        "在前置时间介词长短语 century 后停顿一次，主句主谓宾紧凑顺滑推进",
                        [
                            (
                                "在 In the / middle of / the nineteenth / century 内部每两个词换一次气以求字字清晰",
                                "把复合介词短语 In the middle of the... 剁成四截会彻底粉碎意群完整性，听起来支离破碎。",
                                "core:thought_group",
                            ),
                            (
                                "前置状语与主语连读不停顿，专门留到及物动词 transformed 与宾语 urban trade 中间停顿两秒",
                                "错过了逗号处的黄金语法边界，反而生硬劈开了核心及物动词与其直接宾语。",
                                "core:thought_group",
                            ),
                            (
                                "把句首三个虚词 In the of 重读拉长，把后面的实词 railways 与 trade 压缩成轻声快滑音",
                                "完全颠倒了重音等时规律：In the... of the 恰恰是被压缩折叠的弱拍区，railways / transformed / trade 才是重拍桩。",
                                "core:stress_timing",
                            ),
                        ],
                        "[In the middle of the nineteenth century,] / [railways transformed urban trade.] 精准契合语法与呼吸节奏。",
                        speak_text="In the middle of the nineteenth century, railways transformed urban trade.",
                        example_sentence="In the middle of the nineteenth century, railways transformed urban trade.",
                        example_zh="十九世纪中叶，铁路改变了城市贸易。",
                    ),
                    make_variant(
                        "p05_v2",
                        "为什么 'One of the researchers has been working on a vaccine.' 听起来和六词短句耗时相差无几？",
                        "全句只有四个重读实词节拍桩，中间六个功能虚词全部被折叠压缩进了拍间缝隙",
                        [
                            (
                                "因为母语者在朗读长句时会自动删去 researchers 和 working 的词尾音节来强行省时",
                                "核心实词 researchers 与 working 承载全句关键语义，重读音节与词尾音节均清晰保留绝不乱删。",
                                "core:phonetics_p05",
                            ),
                            (
                                "因为英语口语在遇到十词以上长句时，会把每个实词与虚词的音节时长按相同比例整体减半",
                                "实词重音节（ONE / reSEARCHers / WORKing / vacCINE）依然保持清晰饱满时长，被大幅压缩的只是拍间虚词簇。",
                                "core:stress_timing",
                            ),
                            (
                                "因为句中六个功能虚词在声音上彻底归零静默，录音里其实只录下了四个孤立实词",
                                "虚词并未归零静默，而是弱化为 /əv ðə/、/əz bɪn/、/ɒn ə/ 极速连读过渡。",
                                "core:weak_form_schwa",
                            ),
                        ],
                        "ONE — reSEARCHers — WORKing — vacCINE 四大重拍定骨架，六个虚词折叠滑行不占独立慢拍。",
                        speak_text="One of the researchers has been working on a vaccine.",
                        example_sentence="One of the researchers has been working on a vaccine.",
                        example_zh="其中一位研究人员一直在研发疫苗。",
                    ),
                    make_variant(
                        "p05_v3",
                        "口语表达中，下列哪一处停顿属于严重破坏流利度评分的“非法破句停顿”？",
                        "在及物动词与直接宾语之间停顿喘气，例如切分成 'The council built / a public library.'",
                        [
                            (
                                "在让步状语从句与主句交界处微停顿，例如 'Although traffic was heavy, / we arrived on time.'",
                                "从句结束、主句开始前的逗号边界正是英语最标准、最帮助听者理解的合法意群停顿点。",
                                "core:thought_group",
                            ),
                            (
                                "在包含后置修饰语的超长主语之后微顿半拍，例如 'The archive on the third floor / opens at nine.'",
                                "当主语长达六七个词时，在完整主语名词短语与谓语动词交界处微顿完全符合自然意群韵律。",
                                "core:thought_group",
                            ),
                            (
                                "在并列分句的转折连词前换气停顿，例如 'Tickets sold out online, / but a few remained at the door.'",
                                "并列分句交界处（, but 前）是标准的一级意群切分边界，绝非破句停顿。",
                                "core:phonetics_p05",
                            ),
                        ],
                        "短小紧密的动宾结构 built a public library 属于单一核心动作意群，从中劈开是流利度大忌。",
                        speak_text="The council built a public library near the river.",
                        example_sentence="The council built a public library near the river.",
                        example_zh="市政会沿着河畔建造了一座公共图书馆。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p05_2",
                "cardType": "rule",
                "ruleTitleZh": "跨意群停顿的“路标 + 悬停调”听力预判铁律",
                "coreFormula": "句首逻辑词 (Although/While/Instead of/In terms of) + 意群末未完微悬停 ↗ / -> 锁定停顿后主句核心答案",
                "pitfallSummaryZh": "切忌听见前半意群的熟词就低头选答案；未完悬停调后面的第二个意群才是命题人真正设空的主战场！",
                "remediationRoute": {
                    "unitId": "P05",
                    "atomId": "atom:clinic:phonetics_p05",
                    "stageIndex": 2,
                    "sliceId": "p05_sl3_prediction",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P05&stage=2",
                    "labelZh": "回看 P05 跨意群停顿听力预判切片",
                },
                "variants": [
                    make_variant(
                        "p05_v4",
                        "听力录音播出 'Instead of demolishing the old warehouse, /' 并微悬停半拍，接下来主意群必然揭示什么？",
                        "揭示真正落地的仓库改造方案，前半拍拆除动作属于被否定的干扰项",
                        [
                            (
                                "详细描述推土机拆除旧仓库的具体施工日期，因为句首已经点明了拆除动作",
                                "Instead of（代替/而不是）明确否定了 demolishing，抢抓前半意群名词必掉进经典反向干扰陷阱！",
                                "listening_distractor",
                            ),
                            (
                                "直接结束本段发言不再补充任何主句，让听者自行猜测旧仓库的最终命运",
                                "介词短语 Instead of doing... 无法独立成句，意群末的微悬停音调正是主句即将登场的明确信号。",
                                "core:thought_group",
                            ),
                            (
                                "继续说明旧仓库因年久失修无法保留的原因，并重申最终仍决定将其按期拆除",
                                "Instead of 引导的前置介词意群已明确排除了拆除方案，停顿后的主句必定转向替代性的改造利用举措。",
                                "core:phonetics_p05",
                            ),
                        ],
                        "Instead of A, / B 是高频双意群考点：前半拍 A 必为被放弃项，停顿后的主句 B 才是正解！",
                        speak_text="Instead of demolishing the old warehouse, architects converted it into studios.",
                        example_sentence="Instead of demolishing the old warehouse, architects converted it into studios.",
                        example_zh="建筑师没有拆除旧仓库，而是将其改造成了工作室。",
                    ),
                    make_variant(
                        "p05_v5",
                        "为什么说话人在并列列举 'We tested copper, / aluminium, / and titanium.' 的前两个意群末尾不用降调？",
                        "前两项用微升悬停调提示列举未完，直到最后一项才用干脆降调收束",
                        [
                            (
                                "因为金属专业名词在英式英语词典里规定只能使用疑问句的高升调朗读",
                                "单词本身并无固定语调，若 titanium 放第一项同样用未完升调，铜铜放句末收尾同样改用完结降调！",
                                "core:intonation_contour",
                            ),
                            (
                                "因为说话人不确定前两种金属的拼写是否正确，试图请求台下听众帮忙纠正发音",
                                "列举意群的常规微升调（listing rise）是标准未完结话语标记，并非自我怀疑的提问。",
                                "core:thought_group",
                            ),
                            (
                                "前两项末尾其实必须使用彻底到底的句号强降调，否则听众无法区分三种不同材料",
                                "若在第一项 copper 后就打到底强降调，听者会误以为全句已结束，后面的列举就成了突兀断句。",
                                "core:intonation_contour",
                            ),
                        ],
                        "列举意群铁律：A ↗ / B ↗ / and C ↘ —— 只要没听到降调封口，手里的笔就不能停下！",
                        speak_text="We tested copper, aluminium, and titanium under high pressure.",
                        example_sentence="We tested copper, aluminium, and titanium under high pressure.",
                        example_zh="我们在高压环境下测试了铜、铝和钛。",
                    ),
                    make_variant(
                        "p05_v6",
                        "听到导师说 'As far as data reliability is concerned, /' 随后停顿半拍，这一意群在听力中的核心功能是？",
                        "充当话题框定路标，提前把听者注意力校准到即将评价的可靠性维度",
                        [
                            (
                                "给出了整场讨论的最终否定评价，说明实验数据已经彻底失去任何参考价值",
                                "As far as X is concerned 仅用于切入和框定评价维度 X，褒贬定论全在停顿后的主句意群里。",
                                "listening_distractor",
                            ),
                            (
                                "提示听者这一整句话都是无关寒暄废话，可以直接跳过直到下一段对话开始",
                                "恰恰相反！题干若问 data reliability，这个前置意群正是告诉你“答案就在半秒停顿之后”的黄金定位锚！",
                                "core:thought_group",
                            ),
                            (
                                "证明导师正在背诵固定书面法条，后面紧跟的单词绝不可能发生任何连读或弱读",
                                "As far as... 在学术研讨口语中极高频，其后主句照常遵循重音等时、连读与虚词弱读规律。",
                                "core:stress_timing",
                            ),
                        ],
                        "话题框定意群（As far as X is concerned, / Regarding X, /）是听力多选题与配对题的一级导航灯塔。",
                        speak_text="As far as data reliability is concerned, the second survey looks far stronger.",
                        example_sentence="As far as data reliability is concerned, the second survey looks far stronger.",
                        example_zh="就数据可靠性而言，第二次调查显得扎实得多。",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


# =============================================================================
# P06: 句子焦点重音核（Nucleus）与升降语调表意
# =============================================================================
UNIT_P06: Dict[str, Any] = {
    "unitId": "P06",
    "atomId": "atom:clinic:phonetics_p06",
    "domain": "clinic",
    "courseGroup": "l2_phonetics_course",
    "trackScope": "l2_shared",
    "order": 6,
    "code": "P06",
    "titleZh": "句子焦点重音核（Nucleus）与升降语调表意",
    "subtitleZh": "听懂对比焦点重音移位的言外之意，识破学术讨论中降升调“欲言又止”的保留态度",
    "estimatedMinutes": 18,
    "passThresholdPct": 80,
    "catExemptDim": "listening",
    "catExemptMinCefr": 4,
    "legacyAliases": [],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么字面全是夸奖的一句 'The layout looks neat...'，母语者一听就知道对方其实并不赞成？",
        "scenarioContextZh": "词汇只决定字面意思的一半；句子里“哪一个词扛起焦点重音核（Nucleus）”以及核上走的是“干脆降调 ↘”还是“降升调 ↘↗”，直接改写真实潜台词！",
        "contrastivePair": _pair(
            "只盯字面形容词 neat / interesting 就急着选“完全同意（fully agree）”",
            "在学术研讨（如听力第三部分双人讨论）中，忽略降升调 ↘↗ 传递的“话里有话（隐含 but...）”，十有八九掉进态度题头号陷阱。",
            "I never suggested that Nathan borrowed the laboratory key yesterday.",
            "重读 Nathan 暗示“是别人借的”；重读 borrowed 暗示“他可不是借，是顺走了”；重读 key 暗示“借的是别的东西”。",
            [
                ("Nathan", "subject", "若作重音核：否定施事人"),
                ("borrowed", "verb", "若作重音核：否定动作性质"),
                ("key", "object", "若作重音核：否定所借物品"),
            ],
        ),
        "cognitiveInsightZh": "听句子要抓唯一那颗音高突变最大的“焦点重音核（Nucleus）”：① 核移到谁身上，谁就是对比靶心；② 核走降调 ↘ 表敲定确信，走降升调 ↘↗ 表委婉保留（潜台词必有 but）！",
        "entryQuickCheck": make_quick_check(
            "p06_qc_01",
            "同一句话 'I didn't say he stole the report.'，分别把焦点重音核打在代词 HE 上与打在动词 STOLE 上，潜台词有何区别？",
            "重读代词暗示是别人偷了报告而非他，重读动词暗示他或许只是误拿而非偷窃",
            [
                (
                    "无论重音核落在哪个词上潜台词都完全相同，英语仅靠句尾标点符号来区分句子语义",
                    "英语口语正是通过移动焦点重音核（contrastive nuclear stress）在同一字面句式上投射截然不同的预设与反驳靶心。",
                    "core:nuclear_stress",
                ),
                (
                    "人称代词在英语任何语境下都绝对禁止承担句子重音核，重读 HE 属于严重的语法病句",
                    "常规无对比时代词弱读，但一旦进入对比纠偏语境（不是他而是别人），代词立刻接管全句最高焦点重音核！",
                    "core:nuclear_stress",
                ),
                (
                    "重读 HE 表示说话人完全忘记了报告的内容，重读 STOLE 则表示说话人已经找回了失窃报告",
                    "脱离对比焦点机制胡乱臆测剧情；对比重音严格针对被重读的那个句法槽位（施事者 vs 动作本身）构造排他对比。",
                    "ielts:listening_attitude",
                ),
            ],
            "焦点重音核指哪打哪：重读 HE = not him (someone else)；重读 STOLE = didn't steal it (maybe borrowed/lost it)。",
            speak_text="I didn't say he stole the report.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "p06_sl1_nucleus",
                "branchTag": "default_vs_contrastive_nucleus",
                "badge": "语流切片 1",
                "headlineZh": "默认句末重音核 vs 对比焦点前移：新信息扛核，旧信息主动退位轻读",
                "explanationZh": "没有特殊对比时，意群焦点重音核默认落在最后一个新信息实词上（booked a flight to EDinburgh）；一旦出现成对反差或纠偏（不是周五是周四），重音核立刻前移钉死对比项，已提过的旧实词全部降调轻读。",
                "formulaText": "默认宽焦点：最后一个新实词扛核 | 对比窄焦点：核移至对比词 (not FRIday, THURSday)，旧信息退重音",
                "contrastivePair": _pair(
                    "后半句机械重读已出现过的旧词 meal，淹没真正对比的新词 salmon",
                    "不区分新旧信息乱打句末重音，会让对比转折句丧失清晰的信息焦点。",
                    "Sarah ordered the vegetarian pasta, whereas Marcus chose the grilled salmon.",
                    "两组主语与菜品构成双组对比焦点：Sarah <-> Marcus，vegetarian pasta <-> grilled salmon 清晰对仗。",
                    [
                        ("Sarah", "subject", "对比主语焦点 A"),
                        ("Marcus", "subject", "对比主语焦点 B"),
                        ("grilled salmon", "object", "新信息句末主重音核"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p06_qc_02",
                    "对话中甲问 'Did you book two tickets for Saturday?'，乙纠正道 'Actually, I booked THREE tickets for Saturday.'，乙句的焦点重音核在哪？",
                    "焦点核前移并爆发在纠偏数词上，句尾已重复过的旧信息全部退重音低平收束",
                    [
                        (
                            "仍然死守默认句末位置落在专有名词 Saturday 上，前面的纠偏数词 three 一带而过",
                            "Saturday 与 tickets 属于甲刚提过的已知旧信息（given info），继续重读 Saturday 会让人误以为你在纠正日期！",
                            "core:nuclear_stress",
                        ),
                        (
                            "落在句首主语代词 I 上，用来暗示买周六门票的人其实是乙自己而不是别人",
                            "甲问 Did you book... 乙答 I booked... 施事人完全一致并无对比，真正的纠偏靶心是数量 two -> THREE。",
                            "core:nuclear_stress",
                        ),
                        (
                            "平均分配在每个音节上，整句话七个词全部以最高音量一字一顿喊出来",
                            "所有词都重读等于没有焦点；英语必须靠压低旧信息来衬托唯一对比核 THREE 的高音突显。",
                            "core:stress_timing",
                        ),
                    ],
                    "新旧信息铁律：纠偏句只把新替换的对比词（THREE）推上重音核巅峰，后方复现的旧词一律降高退位（de-accenting）。",
                    speak_text="Actually, I booked three tickets for Saturday.",
                ),
            },
            {
                "sliceId": "p06_sl2_falling",
                "branchTag": "falling_certainty",
                "badge": "语流切片 2",
                "headlineZh": "降调（Falling Tone ↘）：确信陈述、拍板定案与特殊疑问句的权威收束",
                "explanationZh": "当焦点重音核上的音高从高处干脆利落地滑到底部（↘），传达“信息已完结、态度确信无疑”；不仅陈述定论和祈使指令用降调，以 What/Where/Why/How 开头的特殊疑问句默认也用降调 ↘！",
                "formulaText": "完结陈述句 ↘ | 拍板同意 (Definitely. ↘) | Wh- 特殊疑问句 (Where is the lab? ↘) -> 干脆降调表确定",
                "contrastivePair": _pair(
                    "把每句特殊疑问句 Where should delegates register? 都硬翘成高升调 ↗",
                    "中文学习者常误以为“凡是问号必升调”，把常规 Wh- 提问全念成惊讶反问或没听清求重复。",
                    "Where should delegates submit their registration forms before the seminar?",
                    "标准 Wh- 询问信息句：句首疑问词高起，句末焦点核走干脆降调 ↘，得体沉稳毫不轻浮。",
                    [
                        ("Where", "signal", "Wh- 疑问词高起拍"),
                        ("registration forms", "object", "核心受事信息"),
                        ("seminar", "object", "句末核干脆走降调 ↘"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p06_qc_03",
                    "在课题组讨论中，同伴提议改用线上问卷后，女生回答 'That solves our budget problem.' 并配以干脆利落的句末降调 ↘，她的真实态度是？",
                    "明确认同并拍板赞成该提议，降调 ↘ 传递出毫不含糊的确信与定案感",
                    [
                        (
                            "表面顺从实则强烈反对，因为降调在英式学术讨论中专门用来表达冷漠与讽刺抵触",
                            "坦率热忱的肯定陈述配干脆降调 ↘ 是英语表达真诚赞同（clear agreement）的最标准方式。",
                            "ielts:listening_attitude",
                        ),
                        (
                            "对线上问卷能否省钱充满犹豫怀疑，暗示接下来马上要提出预算超支的反驳证据",
                            "表达犹豫保留使用的是尾音回勾的降升调 ↘↗（fall-rise），而非干脆到底的完结降调 ↘。",
                            "core:intonation_contour",
                        ),
                        (
                            "她其实没听清同伴刚才的提议，正在用疑问语气请求对方把预算数字再念一遍",
                            "请求重复确认必须使用高升调 ↗，降调陈述句绝无求重复的疑问功能。",
                            "core:intonation_contour",
                        ),
                    ],
                    "正向肯定措辞 + 干脆到底的降调 ↘ = 听力态度题里最铁板钉钉的“完全赞同（agree / approve）”。",
                    speak_text="That solves our budget problem.",
                ),
            },
            {
                "sliceId": "p06_sl3_fallrise",
                "branchTag": "fall_rise_reservation",
                "badge": "语流切片 3",
                "headlineZh": "升调 ↗ 与降升调 ↘↗：一般疑问核实 vs 听力态度题“欲言又止（隐含 but）”杀器",
                "explanationZh": "一般疑问句核实与未完列举用升调 ↗；而在学术讨论中，当一方先降后微升拉长（降升调 ↘↗，如 Well, the charts look colourful ↘↗...），99% 代表“礼貌铺垫 + 委婉保留质疑”，潜台词紧跟着一个没说出口的 but！",
                "formulaText": "Yes/No 确认 & 未完列举 -> 升调 ↗ | 部分承认但心存保留质疑 -> 降升调 ↘↗ (潜台词 = ...but I doubt it!)",
                "contrastivePair": _pair(
                    "听到对方说 'It is one possibility ↘↗...' 就勾选“双方一致决定采用该方案”",
                    "把礼貌缓冲的降升调 ↘↗ 误听成拍板定论，是听力研讨题态度判断失分的头号隐形杀手！",
                    "The questionnaire covers plenty of ground, though the sample size remains tiny.",
                    "前半句 covers plenty of ground 走典型降升调 ↘↗（先抑后扬留悬念），精准铺垫后半句 sample size remains tiny 的核心批评！",
                    [
                        ("covers plenty of ground,", "verb", "降升调 ↘↗ 委婉先让一步"),
                        ("though", "signal", "显化潜台词转折"),
                        ("remains tiny.", "modifier", "降调 ↘ 落锤真实顾虑"),
                    ],
                ),
                "microCheck": make_quick_check(
                    "p06_qc_04",
                    "研讨课上男生问是否选用某篇旧论文作核心文献，女生拉长音调以明显降升调回应：'Well, the historical data is detailed ↘↗...'（随即停顿），女生的真实态度是？",
                    "心存保留顾虑，虽礼貌肯定数据详实，但潜台词暗示该文另有缺陷不宜直接选用",
                    [
                        (
                            "毫无保留地热情赞同选用该论文，尾音上扬只是因为她看到详细数据后感到格外兴奋",
                            "句首缓冲词 Well + 降升调 ↘↗ + 停顿是英音最经典的“礼貌委婉否决/保留（polite reservation）”，绝非热情赞同！",
                            "ielts:listening_attitude",
                        ),
                        (
                            "认为只要历史数据足够详实即可弥补其他不足，同意直接将该论文列为核心参考",
                            "降升调 ↘↗ 悬停传递的正是“局部肯定但整体不予采纳”的委婉保留，而非以优点掩盖硬伤。",
                            "listening_distractor",
                        ),
                        (
                            "已经代表小组正式拍板结题，降升调在英式英语中专门用于宣布讨论彻底圆满结束",
                            "宣布定案结题必须用干脆降调 ↘；降升调 ↘↗ 悬在半空恰恰提示“话没说完，转折还在后头”。",
                            "core:intonation_contour",
                        ),
                    ],
                    "听力态度题黄金公式：Well / I suppose + 局部优点 + 降升调 ↘↗ = 委婉保留/不同意（hesitant / has reservations）！",
                    speak_text="Well, the historical data is detailed, though the conclusions feel outdated.",
                ),
            },
        ]
    },
    "stage3Drills": interleave_stage3_drills(
        [
            _mcq_drill(
                "p06_s3_d1",
                "locate",
                "default_vs_contrastive_nucleus",
                ["core:nuclear_stress", "listening_distractor"],
                "对比焦点重音核移位听辨",
                "Actually, we ordered fourteen laptops for the media room, not forty.",
                "A",
                "female",
                "p06_mcq_01",
                "音频为了纠正数量误会，把前半句与句末的对比焦点重音核钉在了哪一组词上？",
                "焦点核精准钉在前半句后重读的十四与句末前重读的纠偏数词四十上",
                [
                    (
                        "钉在复数主格代词 we 与介词 for 上，其余名词与数词一律轻声弱读",
                        "本句纠正的是采购台数而非采购人，代词 we 与介词 for 均为常规弱读背景词。",
                        "core:weak_form_schwa",
                    ),
                    (
                        "只重读复合名词短语 media room，前面的两个易混数词反而压扁成无重音央元音",
                        "数词 fourteen 与 forty 正是全句生死攸关的对比纠偏靶心，必须赋予最高音高突显。",
                        "core:nuclear_stress",
                    ),
                    (
                        "重音核落在过去式动词 ordered 的词尾后缀上，用来强调订单已经不可撤销",
                        "ordered 后紧跟明确的数量纠偏，焦点在 fourteen vs forty 而非过去动作本身。",
                        "core:phonetics_p06",
                    ),
                ],
                "对比纠偏结构 X, not Y 中，焦点重音核必然锁死在成对反差项 fourteen（/ˌfɔːˈtiːn/）与 forty（/ˈfɔːti/）上。",
            ),
            _dictation(
                "p06_s3_d2",
                "locate",
                "falling_certainty",
                ["core:intonation_contour", "core:phonetics_p06"],
                "干脆降调收尾的特殊疑问句，抓准句首疑问词、助动词与句末重音核实词。",
                "When does the shuttle bus leave for the main campus?",
                "____ ____ the shuttle bus ____ for the main ____?",
                ["When", "does", "leave", "campus"],
            ),
            _mcq_drill(
                "p06_s3_d3",
                "locate",
                "fall_rise_reservation",
                ["ielts:listening_attitude", "core:intonation_contour"],
                "降升调潜台词与研讨态度判别",
                "Well, interviewing commuters at the station sounds straightforward, but rush-hour crowds rarely stop to talk.",
                "B",
                "male",
                "p06_mcq_02",
                "音频中男生在前半句 'sounds straightforward' 上使用了先抑后扬的降升调 ↘↗，随后接 but 转折，他对“车站拦访方案”的态度是？",
                "认为该方案看似简单实则难以在高峰期奏效，持明确的保留与质疑态度",
                [
                    (
                        "认为车站拦访简便易行且省时高效，赞成按原计划在车站开展问卷抽样",
                        "被前半句字面词 straightforward 骗了！Well + 降升调 ↘↗ 早已预告不满，but 后明确指出高峰人群根本不会停下受访。",
                        "ielts:listening_attitude",
                    ),
                    (
                        "完全不关心问卷调查的地点选择，对同伴提出的任何采样建议都表示无所谓",
                        "男生具体分析了高峰客流极少停步的实际障碍，态度是理性怀疑而非漠不关心。",
                        "listening_distractor",
                    ),
                    (
                        "只担心车站管理处不允许学生进入站台，对乘客配合受访的意愿则充满信心",
                        "音频明确说 crowds rarely stop to talk（人群极少停下交谈），顾虑恰恰在于乘客配合度而非站方许可。",
                        "listening_distractor",
                    ),
                ],
                "前半拍 Well + sounds straightforward (↘↗) 做礼貌缓冲，后半拍降调指出真实痛点 rarely stop to talk —— 典型学术委婉否决。",
            ),
            _cloze(
                "p06_s3_d4",
                "discriminate",
                "default_vs_contrastive_nucleus",
                ["core:nuclear_stress", "listening_distractor"],
                "注意对比纠偏焦点重音核前移到的修订月份，排除前一句已被否定的旧月份干扰。",
                "The archive closes for renovation in November, not October, so please finish scanning by ",
                "late October",
                " at the latest.",
            ),
            _dictation(
                "p06_s3_d5",
                "discriminate",
                "falling_certainty",
                ["core:intonation_contour", "core:nuclear_stress"],
                "确信无疑的拍板陈述句采用干脆降调收尾，听清句首肯定副词与核心谓语宾语。",
                "Definitely, that dataset solves our sampling problem.",
                "____, that dataset ____ our ____ problem.",
                ["Definitely", "solves", "sampling"],
            ),
            _cloze(
                "p06_s3_d6",
                "discriminate",
                "fall_rise_reservation",
                ["ielts:listening_attitude", "core:intonation_contour"],
                "前半句降升调委婉承认视觉效果，紧抓后半句降调落锤指出的真正学术短板。",
                "The poster design looks eye-catching, yet it lacks ",
                "clear statistical evidence",
                " to support the claim.",
            ),
            _mcq_drill(
                "p06_s3_d7",
                "transform",
                "default_vs_contrastive_nucleus",
                ["core:nuclear_stress", "ielts:listening_attitude"],
                "旧信息退重音与隐含对比推理",
                "Interestingly, most coastal towns lost tourists in winter, yet Brighton attracted extra visitors.",
                "A",
                "female",
                "p06_mcq_03",
                "后半句中 visitors 与前半句 tourists 同指游客，因此母语者把后半句最强的对比重音核放在了哪一组词上？",
                "放在海滨城市名 Brighton 与反差动作修饰组合 attracted extra 之上",
                [
                    (
                        "只把重音核死锁在句尾最后一个单词 visitors 上，前面的城市名 Brighton 与动词全部弱读滑过",
                        "visitors 对应前文已激活的 tourists 概念，若压低 Brighton 与 attracted extra 只重读 visitors，全句对比张力将荡然无存。",
                        "core:nuclear_stress",
                    ),
                    (
                        "专门把转折连词 yet 与介词 in 拔高八度重读，其余所有名词与动词一律保持平调轻声",
                        "核心实义反差在于“别的镇流失 vs Brighton 逆势多吸引”，重音核必落在对比主体与反差谓语/定语上。",
                        "core:weak_form_schwa",
                    ),
                    (
                        "整句话采用一般疑问句的句末高升调朗读，暗示播音员本人并不相信该小镇的冬季旅游统计数据",
                        "客观对比事实陈述句句末采用确信降调 ↘，无任何怀疑提问色彩。",
                        "core:intonation_contour",
                    ),
                ],
                "旧概念退重音（visitors 轻收），新对比顶上核（BRIGHton atTRACted EXtra visitors），一耳朵听清逆势增长逻辑！",
            ),
            _dictation(
                "p06_s3_d8",
                "transform",
                "fall_rise_reservation",
                ["core:intonation_contour", "ielts:listening_attitude"],
                "一般疑问核实升调句：听清句首情态核实结构与句末微升核实的截止日期。",
                "Shall we double-check the bibliography before Friday noon?",
                "____ ____ double-check the ____ before Friday ____?",
                ["Shall", "we", "bibliography", "noon"],
            ),
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            _dictation(
                "p06_s4_d1",
                "transfer",
                "default_vs_contrastive_nucleus",
                ["core:nuclear_stress", "listening_distractor"],
                "综合盲听对比重音纠偏语流，精准抓取否定后被对比焦点重音突显的真实责任部门。",
                "The catering team booked the courtyard, not the main auditorium.",
                "The catering team ____ the ____, not the main ____.",
                ["booked", "courtyard", "auditorium"],
            ),
            _cloze(
                "p06_s4_d2",
                "transfer",
                "fall_rise_reservation",
                ["ielts:listening_attitude", "core:intonation_contour"],
                "听过前半拍降升调的礼貌肯定铺垫后，精准填出 but 转折后降调锁死的真正修改意见。",
                "Your literature review reads smoothly, but the methodology section needs ",
                "sharper justification",
                " before submission.",
            ),
            _shadow_drill(
                "p06_s4_d3",
                "default_vs_contrastive_nucleus",
                ["core:nuclear_stress", "ielts:speaking_intonation"],
                "跟读演练对比焦点重音核前移与旧信息退重音，让口语对比句层次鲜明（无麦克风可豁免）",
                [
                    (
                        "Sarah ordered the vegetarian pasta, whereas Marcus chose the grilled salmon.",
                        "莎拉点了素食意面，而马库斯选了烤三文鱼。",
                    ),
                    (
                        "We ordered fourteen laptops for the media room, not forty.",
                        "我们为媒体室订购了十四台笔记本电脑，而不是四十台。",
                    ),
                ],
            ),
            _shadow_drill(
                "p06_s4_d4",
                "fall_rise_reservation",
                ["core:intonation_contour", "ielts:listening_attitude"],
                "跟读对比 Wh- 特殊疑问句干脆降调 ↘ 与学术委婉保留句前半拍降升调 ↘↗（无麦克风可豁免）",
                [
                    (
                        "Where should delegates submit their registration forms before the seminar?",
                        "研讨会开始前，参会代表应在哪里提交注册表？",
                    ),
                    (
                        "The questionnaire covers plenty of ground, though the sample size remains tiny.",
                        "这份问卷涵盖面很广，不过样本量仍然太小。",
                    ),
                ],
            ),
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:p06_1",
                "cardType": "rule",
                "ruleTitleZh": "焦点重音核（Nucleus）默认句末律与对比前移退重音律",
                "coreFormula": "宽焦点 = 最后一个新信息实词扛核 | 窄对比焦点 = 重音核前移钉死对比项，已复现旧信息一律退重音（de-accenting）",
                "pitfallSummaryZh": "口语纠偏和对比时切勿继续傻傻重读句末已出现过的旧名词；听力里谁突然被拔高重读，谁就是真题改口纠偏的答案核心！",
                "remediationRoute": {
                    "unitId": "P06",
                    "atomId": "atom:clinic:phonetics_p06",
                    "stageIndex": 2,
                    "sliceId": "p06_sl1_nucleus",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P06&stage=2",
                    "labelZh": "回看 P06 默认重音核与对比焦点移位切片",
                },
                "variants": [
                    make_variant(
                        "p06_v1",
                        "顾客问 'Does the guided tour start at ten?'，前台答 'The AUDIO tour starts at ten; the GUIDED tour starts at eleven.'，两分句重音核如何配置？",
                        "前半句核前移至语音定语而旧时间退重音，后半句则突出人工定语与新时间十一点",
                        [
                            (
                                "前后两个分句都只重读重复名词 tour，而把区分种类的定语与时间数字全部弱读成央元音",
                                "tour 是问句刚提过的共同旧词，若只重读 tour 而压低 audio / guided / eleven，顾客根本听不清两类导览的区别！",
                                "core:nuclear_stress",
                            ),
                            (
                                "前半句必须重读系动词或实义动词 starts，以证明十点整确实有某种活动正在发生",
                                "顾客已经知道某项十点开始，分歧不在动作 starts，而在十点开始的是语音导览 AUDIO 而非人工导览 GUIDED。",
                                "core:nuclear_stress",
                            ),
                            (
                                "整段回答所有冠词 the 与介词 at 必须逐个强读拉长，否则在嘈杂大厅里无法传递准确时间",
                                "重读虚词 the / at 只会干扰实词对比轮廓，真正穿透嘈杂环境的是对比焦点核的高音高突显。",
                                "core:weak_form_schwa",
                            ),
                        ],
                        "对比焦点 + 旧信息退位：AUDIO 对比 GUIDED，ten（已知旧时间轻收）对比 eleven（新时间落核）！",
                        speak_text="The audio tour starts at ten, whereas the guided tour starts at eleven.",
                        example_sentence="The audio tour starts at ten, whereas the guided tour starts at eleven.",
                        example_zh="语音导览十点开始，而人工讲解导览十一点开始。",
                    ),
                    make_variant(
                        "p06_v2",
                        "如果说话人特意把虚词介词拔高为全句唯一焦点重音核：'Leave the parcel UNDER the bench, not ON it.'，这样发音是否地道？",
                        "完全地道，当对比靶心恰好落在空间方位关系上时，介词照样接管全句焦点重音核并恢复满元音",
                        [
                            (
                                "极不地道，英语语法铁律规定介词在任何语境下都必须永远弱读为央元音 /ə/ 绝不许重读",
                                "虚词弱读仅适用于“非对比常规语流”；一旦介词本身成为排他对比焦点（桌下而非桌上），必须强读扛核！",
                                "core:nuclear_stress",
                            ),
                            (
                                "只有把后面的代词 it 同步重读拉长三倍，前面的方位介词才被允许获得次级重音",
                                "句尾代词 it 指代前文已出现的 the bench，属于典型旧信息，必须极轻收尾以衬托对比核 ON。",
                                "core:nuclear_stress",
                            ),
                            (
                                "重读介词会把祈使句强制改造成一般疑问句，导致收件人误以为你在询问包裹的下落",
                                "句末 not ON it 走干脆对比降调 ↘，仍是明确无误的方位指令祈使句。",
                                "core:intonation_contour",
                            ),
                        ],
                        "焦点重音核凌驾于常规词类强弱之上：对比谁，谁（哪怕是介词、代词、助动词）就恢复满元音接管重音核！",
                        speak_text="Leave the parcel under the bench, not on it.",
                        example_sentence="Leave the parcel under the bench, not on it.",
                        example_zh="把包裹放在长椅下面，别放在长椅上面。",
                    ),
                    make_variant(
                        "p06_v3",
                        "在无任何上文铺垫的开场新闻句 'Researchers have discovered an underwater volcano.' 中，默认焦点重音核落在哪一个词上？",
                        "落在句末最后一个核心实词的重读音节上，构成标准的无对比宽焦点陈述",
                        [
                            (
                                "落在完成时助动词 have 上，用来向听众强调这项科学发现刚刚在近期完成",
                                "无反驳质疑语境时，肯定助动词 have 恒定弱读为 /əv/，绝不抢夺开场宽焦点句的重音核。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "落在不定冠词 an 上并读作饱满梅花音 /æn/，以突出海底火山只有唯一一座",
                                "若强调“唯一一座”会直接用数词 one；常规开场陈述中冠词 an 必弱读为 /ən/。",
                                "core:weak_form_schwa",
                            ),
                            (
                                "整句不设任何焦点重音核，从首词到尾词保持完全平坦的直线单一音高",
                                "自然英语每个独立语调群都必须包含唯一一个音高转折核心（nucleus），零音高起伏的平调听如合成机器音。",
                                "core:nuclear_stress",
                            ),
                        ],
                        "全句皆为新信息（broad focus）时，默认句末实词定律生效：焦点重音核稳稳落在最后一个实词 volCAno ↘ 上。",
                        speak_text="Researchers have discovered an underwater volcano.",
                        example_sentence="Researchers have discovered an underwater volcano.",
                        example_zh="研究人员发现了一座海底火山。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:p06_2",
                "cardType": "rule",
                "ruleTitleZh": "三大核心语调表意密码：降调 ↘ 确信完结 | 升调 ↗ 核实待续 | 降升调 ↘↗ 委婉保留（隐含 but）",
                "coreFormula": "陈述定论 & Wh- 提问 -> 降调 ↘ | Yes/No 核实 & 未完列举 -> 升调 ↗ | 局部肯定 + 降升调 ↘↗ -> 怀疑/保留（态度题选 hesitant/disagree）",
                "pitfallSummaryZh": "Wh- 特殊疑问句别乱用升调；听力研讨题听到 'Well, it looks neat ↘↗...' 千万别选双方达成一致，答案必在隐含的质疑里！",
                "remediationRoute": {
                    "unitId": "P06",
                    "atomId": "atom:clinic:phonetics_p06",
                    "stageIndex": 2,
                    "sliceId": "p06_sl3_fallrise",
                    "targetHash": "#/foundation/sound_spelling?sub=connected&unit=P06&stage=2",
                    "labelZh": "回看 P06 降调确信与降升调委婉保留切片",
                },
                "variants": [
                    make_variant(
                        "p06_v4",
                        "听力学术讨论题中，男生提议把样本扩大到五百人，女生回应 'I suppose we could try that ↘↗...'（尾音先降后微扬并拖长），女生最真实的立场是？",
                        "勉强应付但内心极度怀疑可行性，暗示五百人样本在时间或人力上恐怕难以落实",
                        [
                            (
                                "对扩大样本规模充满信心并立即拍板执行，因为 suppose 与 could 组合专门表达坚定承诺",
                                "I suppose 本就弱化承诺度，再叠加上扬回勾的降升调 ↘↗，在英音交际中几乎等同于委婉说“我可不觉得行得通”！",
                                "ielts:listening_attitude",
                            ),
                            (
                                "原则上赞同五百人的扩样目标，只是顺带提醒同伴尽早把最终问卷打印出来",
                                "I suppose we could... 搭配降升调 ↘↗ 表达的是对五百人规模本身难以落地的强烈怀疑，而非原则同意。",
                                "listening_distractor",
                            ),
                            (
                                "表示自己已经提前独自完成了五百份样本采集，无需男生再参与后续调研工作",
                                "情态虚拟/试探结构 could try 指向尚未实施的设想，绝非已经完成过去任务。",
                                "core:tense_boundary",
                            ),
                        ],
                        "I suppose we could... + 降升调 ↘↗ 是听力第三部分考官最爱考的“软钉子（reluctant / doubtful）”满分信号！",
                        speak_text="I suppose we could try that, though five hundred interviews might take months.",
                        example_sentence="I suppose we could try that, though five hundred interviews might take months.",
                        example_zh="我想我们倒是可以试试，不过五百次访谈可能得花好几个月。",
                    ),
                    make_variant(
                        "p06_v5",
                        "在礼貌询问陌生人方向或信息时，一般疑问句 'Is the botanic garden open on Mondays?' 与特殊疑问句 'What time does it close?' 的标准语调组合是？",
                        "前者是一般疑问核实句末常用升调 ↗，后者是 Wh- 特殊疑问求具体信息句末常用降调 ↘",
                        [
                            (
                                "两句既然都以问号结尾，在标准英式口语里句末就必须一律采用高高扬起的升调 ↗",
                                "打破“问号=升调”的母语迷思：英语只有 Yes/No 疑问句默认升调 ↗，常规 Wh- 提问默认走干脆降调 ↘！",
                                "core:intonation_contour",
                            ),
                            (
                                "前者必须采用威严到底的强降调 ↘，后者必须采用先升后降再升的三折波浪调",
                                "一般疑问句若无故压成强降调会显得像审讯质问，而常规 Wh- 提问走简洁降调 ↘ 最自然得体。",
                                "core:intonation_contour",
                            ),
                            (
                                "两个疑问句都只能把全句重音核放在句首助动词 Is 与 does 上，句尾实词全部静音虚化",
                                "两句的信息焦点分别在句尾时间 Mondays 与动作 close 上，句首助动词并非对比重音核。",
                                "core:nuclear_stress",
                            ),
                        ],
                        "Yes/No 一般疑问句走升调 ↗（等待是或否），Wh- 特殊疑问句走降调 ↘（索取确定事实），地道又得体。",
                        speak_text="Is the botanic garden open on Mondays, and what time does it close?",
                        example_sentence="Is the botanic garden open on Mondays, and what time does it close?",
                        example_zh="植物园周一开放吗？几点闭园？",
                    ),
                    make_variant(
                        "p06_v6",
                        "当原本用降调的 Wh- 疑问句 'How much did the repair cost?' 突然把句末改成了高升调 ↗，说话人通常在传递什么交际意图？",
                        "表达没听清求对方重复确认，或对刚听到的天价维修费表示震惊反问",
                        [
                            (
                                "没有任何额外交际含义，英音播音员只是根据个人呼吸习惯随机混用升调与降调",
                                "语调转向在英语中承载明确语用功能：Wh- 句反常改走高升调（echo/pardon rise）专门标记求重复或震惊反问。",
                                "core:intonation_contour",
                            ),
                            (
                                "表示说话人自己就是修理工，正在用权威口吻宣布最终不可议价的维修账单金额",
                                "宣布不可议价的定论必须使用权威降调 ↘，高升调 Wh- 问句绝无宣布账单的功能。",
                                "ielts:listening_attitude",
                            ),
                            (
                                "表示这只是一句无需对方作答的常规开场寒暄，说话人并不关心具体维修金额",
                                "Wh- 疑问句改用高升调 ↗ 恰恰聚焦于刚听到的金额信息（求重复确认或震惊反问），具有强烈的互动追问意图。",
                                "listening_distractor",
                            ),
                        ],
                        "常规初次询问 Wh- 走降调 ↘；一旦改走高升调 ↗（Echo Question），立即传达“抱歉没听清？”或“什么？！居然这么贵？”！",
                        speak_text="How much did the repair cost?",
                        example_sentence="How much did the repair cost?",
                        example_zh="这次维修花了多少钱？",
                    ),
                ],
            },
        ],
    },
    "source": dict(_SOURCE),
}


UNITS: List[Dict[str, Any]] = [
    UNIT_P01,
    UNIT_P02,
    UNIT_P03,
    UNIT_P04,
    UNIT_P05,
    UNIT_P06,
]
