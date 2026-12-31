# -*- coding: utf-8 -*-
"""
English Pilot V10 — Stage II IELTS Listening Mastery Shard (`shard_09_il07_il12.py`)
====================================================================================

Covers IELTS Listening Part 1 survival capstones and Part 2/3 core question-type mechanics:
  - IL07 (`L2.11`): Part 1 banking, financial claims, job inquiries & life-service dialogues
  - IL08 (`L2.12`): Master distractor radar — self-correction, tense displacement & peer veto
  - IL09 (`L4.1`): Part 2 map & plan labelling — origin reset, spatial topology & curve anchors
  - IL10 (`L4.2`): Flowchart, table & outline completion — table headers, stage signposts & recovery
  - IL11 (`L4.3`): Listening paraphrase decoding — lexical swaps, clausal glosses & voice/polarity shifts
  - IL12 (`L4.4`): Part 2/3 single-choice MCQs — 30-second stem scan, verbatim bait & consensus locks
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

SHARD_ID = "shard_09_il07_il12"
TARGET_PACK_KEY = "ielts_listening_course"

# Deterministically inspect and verify legacy IELTS Listening assets & physical audio sprites
_LEGACY_L4_1 = load_legacy_ielts_drills_for_lesson("L4.1", skill="listening")
_LEGACY_L4_2 = load_legacy_ielts_drills_for_lesson("L4.2", skill="listening")
_LEGACY_L4_3 = load_legacy_ielts_drills_for_lesson("L4.3", skill="listening")
_LEGACY_L4_4 = load_legacy_ielts_drills_for_lesson("L4.4", skill="listening")

_SPRITE_CUES_L4_1 = inspect_audio_sprite_cues("stage_4", "L4.1")
_SPRITE_CUES_L4_2 = inspect_audio_sprite_cues("stage_4", "L4.2")
_SPRITE_CUES_L4_3 = inspect_audio_sprite_cues("stage_4", "L4.3")
_SPRITE_CUES_L4_4 = inspect_audio_sprite_cues("stage_4", "L4.4")

if (
    len(_LEGACY_L4_1) != 5
    or not all(d["hasValidAudioSprite"] for d in _LEGACY_L4_1)
    or not _SPRITE_CUES_L4_1
):
    raise RuntimeError("Expected 5 verified audio sprite drills in stage_4/L4.1")
if (
    len(_LEGACY_L4_2) != 5
    or not all(d["hasValidAudioSprite"] for d in _LEGACY_L4_2)
    or not _SPRITE_CUES_L4_2
):
    raise RuntimeError("Expected 5 verified audio sprite drills in stage_4/L4.2")
if _SPRITE_CUES_L4_3 or any(d["hasValidAudioSprite"] for d in _LEGACY_L4_3):
    raise RuntimeError("Expected stage_4/L4.3 to have zero physical audio sprites on disk")
if (
    len(_LEGACY_L4_4) != 4
    or not all(d["hasValidAudioSprite"] for d in _LEGACY_L4_4)
    or not _SPRITE_CUES_L4_4
):
    raise RuntimeError("Expected 4 verified audio sprite drills in stage_4/L4.4")

SRC: Dict[str, str] = default_v10_source(
    "English Pilot V10 IELTS Listening Curriculum (IL07-IL12)"
)

DEEP_PRACTICE_BRIDGE: Dict[str, Any] = {
    "labelZh": "进入雅思听力分题型实战靶场巩固技巧",
    "descriptionZh": "在真实语速多题组语境中检验审题预判、同义转换与抗干扰定案能力。",
    "targetHash": "#/benchmark/ielts/listening",
    "estimatedMinutes": 20,
}


# =============================================================================
# IL07 — Part 1 金融银行、求职咨询与生活服务场景精听（填补 legacy L2.11 实战空白）
# =============================================================================
UNIT_IL07: Dict[str, Any] = {
    "unitId": "IL07",
    "atomId": "atom:ielts:listening_il07",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 7,
    "code": "IL07",
    "titleZh": "Part 1 金融银行、求职咨询与生活服务场景精听",
    "subtitleZh": "攻克 receipt/mortgage/guarantee 哑音拼写、求职排班吞尾音 -s 语法夹击与薪酬账户术语辨析",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L2.11"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么银行开户和兼职咨询每个词都听懂了意思，落笔却总漏哑音字母或吞掉复数 -s？",
        "scenarioContextZh": "金融报销高频词常藏着不发音辅音（receipt 里的 p、mortgage 里的 t），而求职录音里 vacancies start 连读更会把词尾 /z/ 吞得无影无踪！",
        "contrastivePair": {
            "wrongSentence": "Keep your paper receit | Part-time vacancy start in June",
            "wrongNoteZh": "凭读音漏写 receipt 的哑音 p 且把 c 后 ei 拼错；连读吞音时漏掉无冠词复数主语的 -ies。",
            "rightSentence": "Please keep your original receipt, as new part-time vacancies start in June.",
            "rightNoteZh": "c 后接 ei 加哑音 p 拼准 receipt；可数名词前无冠词且谓语为复数原形 start，语法反推必填 vacancies。",
            "speakRightText": "Please keep your original receipt, as new part-time vacancies start in June.",
        },
        "cognitiveInsightZh": "金融求职填空靠两把锁：① 哑音词背死视觉骨架（re-ceipt 藏 p、mort-gage 藏 t、collea-gue 藏 gue）；② 连读吞 -s 时左右夹击看冠词与谓语单复数。",
        "entryQuickCheck": make_quick_check(
            "il07_s1_qc",
            "银行理赔录音说：'Please attach an original paper ______ for every taxi fare you claim.'，横线处零失误拼写是？",
            "receipt",
            [
                ("reciept", "违背了字母 c 后固定接 ei 的拼写规律，把 e 与 i 顺序写反。", "vowel_order"),
                ("receit", "只凭语音 /rɪˈsiːt/ 落笔，漏掉了末尾 t 前完全不发音的哑音字母 p。", "silent_letter"),
                ("recipe", "把表示烹饪食谱的三音节词与表示报销收据的双音节词混为一谈。", "listening_distractor"),
            ],
            "报销收据读作 /rɪˈsiːt/，遵循 c 后接 ei 铁律且末尾保留不发音的 p -> receipt。",
            speak_text="Please attach an original paper receipt for every taxi fare you claim.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il07_sl1_banking_silent",
                "branchTag": "banking_silent_letters",
                "badge": "场景机制 1",
                "headlineZh": "金融账单与消费维权四大隐形字母词：receipt · mortgage · budget · guarantee",
                "explanationZh": "银行开户、按揭咨询与电器保修场景四大拼写杀手：receipt（收据，c 后 ei + 哑音 p）；mortgage（按揭房贷，中间哑音 t）；budget（预算，dg 合发 /dʒ/ 勿漏 d）；guarantee（保修单，guar 开头 + 双写 ee，注意与双 r 的 warranty 听音区分）。",
                "formulaText": "re-CEI-P-t (藏p) | mor-T-gage (藏t) | bu-D-get (藏d) | GU-A-rantee (双e)",
                "contrastivePair": {
                    "wrongSentence": "Monthly morgage payment fits our tight buget with a two-year garantee",
                    "wrongNoteZh": "三个高频金融词全部因为凭耳感直拼而漏掉了不单独爆破的隐形字母 t、d、u。",
                    "rightSentence": "Customers keep the original receipt and two-year guarantee within their monthly budget.",
                    "rightNoteZh": "把哑音字母与双元音骨架钉死在肌肉记忆里，听到哪一个保修词就精准写哪一个。",
                    "speakRightText": "Customers keep the original receipt and two-year guarantee within their monthly budget.",
                },
                "microCheck": make_quick_check(
                    "il07_s2_qc1",
                    "贷款顾问说：'First-time buyers can book a free ______ consultation on weekday evenings.'（按揭贷款咨询），空格应填？",
                    "mortgage",
                    [
                        ("morgage", "凭发音 /ˈmɔːɡɪdʒ/ 漏掉了词根 mort 中完全不发音的哑音字母 t。", "silent_letter"),
                        ("mortage", "虽然保留了字母 t，却漏掉了中间第二个音节开头的浊辅音字母 g。", "silent_letter"),
                        ("morggage", "把不发音的字母 t 错误替换成了双写字母 gg，属于典型视觉臆造拼写。", "double_consonant"),
                    ],
                    "按揭贷款词源含词根 mort，中间字母 t 完全不发音但拼写必须保留 -> mortgage。",
                    speak_text="First-time buyers can book a free mortgage consultation on weekday evenings.",
                ),
            },
            {
                "sliceId": "il07_sl2_job_plural_s",
                "branchTag": "job_plural_s",
                "badge": "场景机制 2",
                "headlineZh": "求职招聘连读吞尾音 -s 破局：左右语法夹击法",
                "explanationZh": "当录音播报 'New applicants sit a short test' 或 'Current vacancies start in May' 时，词尾 /s/、/z/ 撞上后词词首 /s/ 会同化合并！落笔后必须左看有无不定冠词 a/an/each，右看谓语动词是否为复数原形，双向锁死复数尾巴（vacancies / applicants / colleagues / references）。",
                "formulaText": "左无 a/an/one + 可数名词 + 右接复数谓语/泛指语境 -> 强制补齐 -s / -ies",
                "contrastivePair": {
                    "wrongSentence": "Experienced colleague assist new applicant during busy weekend shifts",
                    "wrongNoteZh": "语流中尾音被后词吞没，未核查谓语动词原形 assist 与无冠词泛指，连丢两处复数 -s。",
                    "rightSentence": "Experienced colleagues assist new applicants when part-time vacancies open.",
                    "rightNoteZh": "谓语 assist 与 open 均为复数一般现在时原形，三个泛指可数主语/宾语全部严丝合缝补齐复数。",
                    "speakRightText": "Experienced colleagues assist new applicants when part-time vacancies open.",
                },
                "microCheck": make_quick_check(
                    "il07_s2_qc2",
                    "招聘录音说：'All short-listed ______ send two written references before Friday.'（候选申请人），即使尾音被 send 吞掉也应填？",
                    "applicants",
                    [
                        ("applicant", "被后接动词 send 词首 /s/ 的同音合并欺骗，漏掉了 all 后必填的复数词尾 -s。", "plural_omission"),
                        ("applicances", "把求职申请人与家用电器 appliances 的词尾拼写彻底混淆。", "vowel_order"),
                        ("application", "填成了抽象名词申请表，既与 short-listed 语义不搭也违背了复数谓语 send。", "listening_distractor"),
                    ],
                    "空前限定词 All 加空后复数动词原形 send 双重锁定可数人物名词复数 -> applicants。",
                    speak_text="All short-listed applicants send two written references before Friday.",
                ),
            },
            {
                "sliceId": "il07_sl3_pay_shift_terms",
                "branchTag": "pay_shift_terms",
                "badge": "场景机制 3",
                "headlineZh": "薪酬排班与银行账户高频词：salaries · commission · colleague · direct debit",
                "explanationZh": "求职与生活服务高频辨析：固定月薪年薪用 salary（复数变 y 为 ies -> salaries），按周/小时结算用 wages，销售提成 commission（双 m 双 s）；团队同事 colleague（双 l + 词尾哑音 gue）；生活缴费自动扣款 direct debit vs 活期账户 current account。",
                "formulaText": "salary -> salaries | co-MM-i-SS-ion (双m双s) | co-LL-ea-GUE (藏gue)",
                "contrastivePair": {
                    "wrongSentence": "Staff earn basic wages plus 5% comision alongside friendly colleages",
                    "wrongNoteZh": "提成漏了双 m 双 s，同事漏了词尾不发音的字母 u。",
                    "rightSentence": "Sales staff earn a fixed salary plus monthly commission alongside helpful colleagues.",
                    "rightNoteZh": "commission 双 m 双 s 对称记忆，colleagues 紧守双 l 与词尾 -gues。",
                    "speakRightText": "Sales staff earn a fixed salary plus monthly commission alongside helpful colleagues.",
                },
                "microCheck": make_quick_check(
                    "il07_s2_qc3",
                    "书店店长介绍薪酬：'Besides your hourly rate, you receive ten per cent ______ on corporate book orders.'，空格应填？",
                    "commission",
                    [
                        ("comission", "漏写了前缀 com- 与词根 -miss- 交界处的双写字母 mm。", "double_consonant"),
                        ("commision", "记住了前面双写 mm，却漏掉了词根 -miss- 原本自带的双写字母 ss。", "double_consonant"),
                        ("compensation", "把销售业绩提成误听成了工伤或违约赔偿金。", "listening_distractor"),
                    ],
                    "销售提成由前缀 com- 加词根 miss 构成，必须同时保持双 m 与双 s -> commission。",
                    speak_text="Besides your hourly rate, you receive ten per cent commission on corporate book orders.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il07_we_bank_job_service",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 1 银行毕业生账户与兼职报销咨询四步慢镜头",
            "questionTypeLabel": "Note Completion (ONE WORD AND/OR A NUMBER)",
            "contextPassageOrTranscript": "Advisor: Good morning, City High Street Bank. Are you calling about our graduate savings account or our current account?\nCaller: Well, I need a current account for my part-time bookshop job, and I'd also like to check your mobile phone insurance perk.\nAdvisor: Right, every account holder gets a two-year guarantee on registered gadgets, provided you upload the shop receipt within thirty days.\nCaller: That sounds straightforward. My employer pays wages monthly, plus extra commission in December. Do I need references from former colleagues to open the account?\nAdvisor: No, you won't need job references at all—just your passport and tenancy contract.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Good morning, City High Street Bank. Are you calling about our graduate savings account or our current account?",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Well, I need a current account for my part-time bookshop job, and I'd also like to check your mobile phone insurance perk.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Right, every account holder gets a two-year guarantee on registered gadgets, provided you upload the shop receipt within thirty days.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "That sounds straightforward. My employer pays wages monthly, plus extra commission in December. Do I need references from former colleagues to open the account?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "No, you won't need job references at all—just your passport and tenancy contract.",
                    "accent": "en-GB",
                    "gender": "female",
                },
            ],
            "questionStem": "Bank Account Inquiry — Account type selected: (1) ____ account | Gadget cover requirement: upload original shop (2) ____ | December bonus type: sales (3) ____",
            "answerSummaryZh": "(1) current（排除并列询问的 savings，题干已印 account）；(2) receipt（c 后 ei 加哑音 p）；(3) commission（双 m 双 s 提成名词）。",
            "steps": [
                {
                    "stepId": "il07_we_st1",
                    "stepBadge": "第 1 步 · 审题预判并盲听初判",
                    "instructionZh": "先扫读三处题干锚点（已选账户类型、upload original shop 后的单据词、十二月奖金类别），点击播放键无台词盲听全段对话，完成下方盲听初判后再推进。",
                    "focusHighlights": [
                        {"text": "Account type selected", "role": "subject", "label": "已选定账户类型"},
                        {"text": "upload original shop", "role": "signal", "label": "购物凭证动词锚点"},
                        {"text": "December bonus type", "role": "object", "label": "十二月额外收入"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il07_we_st1_qc",
                        "盲听银行开户咨询后，关于账户选择与开户材料哪项判断正确？",
                        "选定活期账户领兼职薪水；开户免交推荐信仅需护照与租约",
                        [
                            ("选定毕业生储蓄账户存奖金；开户须交两封书店前同事推荐信", "储蓄账户只是开场并列询问的未选项，且末句明确免除了工作推荐信。", "listening_distractor"),
                            ("同时开通储蓄与活期双账户；激活手机保障须上传租房合同", "三十天内须上传的是购物收据而非租约，且来电者仅申办活期账户。", "listening_distractor"),
                            ("因缺雇主推荐信暂无法开户；须等十二月领到销售提成再办", "客服明确表示无需任何职场推荐信，凭护照和租约即可办理。", "ielts:s1_health_insurance"),
                        ],
                        "锁定首轮活期账户选择、中段上传购物单据及末句免交推荐信的裁定。",
                    ),
                },
                {
                    "stepId": "il07_we_st2",
                    "stepBadge": "第 2 步 · 锁定哑音词与双写辅音信号",
                    "instructionZh": "重听中段两处高频拼写听觉信号：在“三十天期限”前捕捉带静音辅音的购物单据词，在“十二月额外收入”处捕捉含两组双写辅音的业绩提成词。",
                    "focusHighlights": [
                        {"text": "Gadget cover requirement", "role": "signal", "label": "电子设备保障条件"},
                    ],
                },
                {
                    "stepId": "il07_we_st3",
                    "stepBadge": "第 3 步 · 排除并列干扰与被否决材料",
                    "instructionZh": "在未看台词前剔除客服开场提及的储蓄账户及末尾被免除的推荐信干扰项，完成盲听快检。",
                    "eliminatedDistractors": [
                        {"label": "savings", "trapTypeZh": "开场二选一未选诱饵", "reasonZh": "客服开场并列询问储蓄或活期账户，来电者随即明确指定办理活期账户。"},
                        {"label": "references", "trapTypeZh": "被客服直接否决项", "reasonZh": "来电者追问是否需提交前同事推荐信，客服直接给出无需任何工作推荐信的否定答复。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il07_we_st3_qc",
                        "根据盲听到的银行客服要求，激活两年电子设备保障必须在 30 天内上传哪项单据？",
                        "receipt",
                        [
                            ("guarantee", "把账户自带的两年保修权益本身当成了需要顾客上传的购物凭证。", "listening_distractor"),
                            ("reciept", "听对了收据一词，但把字母 c 后的 ei 顺序写反成了 ie。", "vowel_order"),
                            ("contract", "张冠李戴抓了对话末尾核验身份住址所需的租房合同。", "listening_distractor"),
                        ],
                        "客服说明激活电子设备保障的前提是在三十天内上传商店购物收据，注意 c 后接 ei 加哑音 p -> receipt。",
                    ),
                },
                {
                    "stepId": "il07_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词核验拼写骨架",
                    "instructionZh": "对照揭晓的完整台词，逐字母复核 current、receipt（哑音 p）、guarantee（guar+ee）、commission（双 m 双 s）与 colleagues（哑音 gue）。",
                    "focusHighlights": [
                        {"text": "current account", "role": "object", "label": "英式活期账户"},
                        {"text": "shop receipt", "role": "object", "label": "哑音p购物收据"},
                        {"text": "extra commission in December", "role": "verb", "label": "双m双s年末提成"},
                    ],
                    "takeawayRuleZh": "Part 1 金融求职题拿满分的关键不在听懂大意，而在落笔后花 2 秒专查哑音字母（p/t/gue）与双写辅音（mm/ss/ll）。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il07_s3_d1",
                "tierLabel": "locate",
                "branchTag": "banking_silent_letters",
                "errorTags": ["silent_letter", "vowel_order"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "慢速精听抓两处隐形辅音：第一空注意 c 后元音顺序与词尾前的哑音辅音；第二空注意首音节末尾不发音的塞音字母。",
                    "speakText": "Please keep your payment receipt before reviewing the monthly mortgage statement.",
                    "template": "Please keep your payment ____ before reviewing the monthly ____ statement.",
                    "expectedWords": ["receipt", "mortgage"],
                },
            },
            {
                "drillId": "il07_s3_d2",
                "tierLabel": "locate",
                "branchTag": "job_plural_s",
                "errorTags": ["plural_omission"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "连读反推提醒：目标词尾浊擦音撞上后接动词词首 /s/ 极易被吞没，请根据空前无单数冠词且空后谓语为复数原形锁死词形。",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "When can seasonal staff apply for the summer library posts?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Three new part-time vacancies start on the first Monday of June.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "speakText": "Three new part-time vacancies start on the first Monday of June.",
                    "contextBefore": "Three new part-time ",
                    "contextAfter": " start on the first Monday of June.",
                    "answers": ["vacancies"],
                },
            },
            {
                "drillId": "il07_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "banking_silent_letters",
                "errorTags": ["silent_letter", "listening_distractor"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 家电延保与账单扣款电话登记",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Hello, Home Care Services. Are you ringing to register your new washing machine?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Yes, I bought it yesterday and I'd like to stay within my household budget if repairs are ever needed.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Well, you've already got a three-year manufacturer guarantee at no extra charge, provided you keep your store receipt safe.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Customer goal: control monthly household ____ | Free cover included: three-year ____",
                    "answers": [["budget"], ["guarantee"]],
                    "explanation": "第 1 空抓 household 后的单数名词 budget（勿漏中间字母 d）；第 2 空抓 three-year 后的保修名词 guarantee（guar 开头 + 双写 ee）。",
                },
            },
            {
                "drillId": "il07_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "pay_shift_terms",
                "errorTags": ["double_consonant", "silent_letter"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 博物馆书店周末兼职排班与薪酬表",
                    "variant": "table",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Thanks for calling about the museum bookshop post. Could you explain how weekend shifts and pay work?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Of course. Assistants work a six-hour morning shift on Saturdays, and two senior colleagues will train you during week one.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Alongside hourly wages, staff earn extra commission whenever visitors buy annual art passes.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Role Aspect | Bookshop Arrangement\nSaturday pattern | Six-hour morning ____\nFirst-week support | Trained by two senior ____\nBonus scheme | Extra ____ on annual art passes",
                    "answers": [["shift"], ["colleagues"], ["commission"]],
                    "explanation": "第 1 空填单数班次名词 shift；第 2 空受 two 修饰必填复数 colleagues（双 l + 词尾 -gues）；第 3 空填双 m 双 s 的不可数提成名词 commission。",
                },
            },
            {
                "drillId": "il07_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "pay_shift_terms",
                "errorTags": ["listening_distractor", "ielts:self_correction"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 1 社区生活缴费与市政税自动扣款咨询",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Good afternoon, Borough Billing Desk. Would you like to pay your water bill by cheque or set up a direct debit?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "I used to post a cheque every quarter, though I kept forgetting the deadline, so setting up a monthly direct debit from my current account makes far more sense.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Wise choice — that gives you a five per cent prompt-payer discount. Shall we take the payment on the first of each month?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Actually, my salary goes in on the twenty-fifth, so collecting it on the twenty-eighth avoids any overdraft fee.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il07_s3_d5_q1",
                            "How does the caller decide to pay his household water bills from now on?",
                            "By automatic monthly direct debit from his current account",
                            [
                                ("By posting a quarterly paper cheque before each due date", "这是来电者过去常忘期限的旧缴费方式（used to post a cheque），已被本人主动放弃。", "ielts:tense_trap"),
                                ("By paying cash in person at the local post office counter", "对话全程仅对比了支票与银行自动扣款，从未提及去邮局柜台付现金。", "listening_distractor"),
                                ("By charging the full annual balance to a credit card today", "录音明确选择了按月从活期账户扣款，而非用信用卡一次性刷清全年账单。", "listening_distractor"),
                            ],
                            "排除 used to post a cheque 的历史旧方式，锁定 setting up a monthly direct debit from my current account。",
                        ),
                        make_mcq_question(
                            "il07_s3_d5_q2",
                            "Which date of the month is selected for the automatic bill deduction?",
                            "The 28th, shortly after his monthly salary arrives",
                            [
                                ("The 1st, matching the council's standard billing cycle", "每月 1 号只是客服抛出的初步提议（Shall we...），随即被来电者用 Actually 否决。", "ielts:peer_veto"),
                                ("The 25th, on the exact morning his employer pays him", "25 号是发薪入账日（salary goes in），扣款日特意顺延到了三天后的 28 号以防透支。", "listening_distractor"),
                                ("The 5th, to qualify for the prompt-payer fee reduction", "把 5% 的自动扣款折扣比例（five per cent discount）张冠李戴听成了每月 5 号。", "listening_distractor"),
                            ],
                            "客服提议 1 号被 Actually 否决，25 号是工资到账日，最终定案扣款日为 collecting it on the twenty-eighth。",
                        ),
                    ],
                },
            },
            {
                "drillId": "il07_s3_d6",
                "tierLabel": "transform",
                "branchTag": "job_plural_s",
                "errorTags": ["plural_omission", "vowel_order"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 市政求职中心面试材料核对清单",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Before Thursday's career fair, how many candidates are interviewing for the graduate trainee scheme?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "External applicants sit a short numeracy test at nine o'clock, and everyone must bring two signed references from tutors or employers.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "And where are starting pay bands listed?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "All trainee salaries appear on page four of the information pack.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "9:00 a.m. assessment: external ____ sit numeracy test | Documents required: two signed ____ | Page 4 details: trainee ____",
                    "answers": [["applicants"], ["references"], ["salaries"]],
                    "explanation": "三空皆考语流吞音下的复数反推：① 谓语 sit 为原形 -> applicants；② 数词 two 修饰 -> references；③ 限定词 All 加谓语 appear 为原形，salary 变 y 为 ies -> salaries。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il07_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "banking_silent_letters",
                "errorTags": ["silent_letter", "vowel_order"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 新移民安家银行与租房家电保障综合登记表",
                    "variant": "table",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to Albion Bank's relocation desk. Let's review the three services on your newcomer checklist.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Thank you. First, for our flat rental expenses, does your mobile app help track our monthly budget?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Yes, automatic spending alerts are built in. Second, if you claim removal expenses from your firm, keep every stamped receipt for tax checks.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Noted. And third, if we apply for a home loan next year, can we speak to a specialist?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Certainly — our branch mortgage adviser holds free Saturday clinics.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Service Area | Action / Feature\nMobile banking app | Tracks monthly household ____\nRemoval expense claim | Retain every stamped ____\nSaturday branch clinic | Free consultation with ____ adviser",
                    "answers": [["budget"], ["receipt"], ["mortgage"]],
                    "explanation": "三大金融隐形字母词终极同台核验：budget（中间含 d）、receipt（c 后 ei + 哑音 p）、mortgage（中间含哑音 t）。",
                },
            },
            {
                "drillId": "il07_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "pay_shift_terms",
                "errorTags": ["listening_distractor", "ielts:self_correction"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 1 酒店集团管培生招聘电话终审",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Hello, Harbour Hotels HR office. I'm ringing about the guest-relations vacancy advertised on your portal.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Glad you called! Most hotel posts run on rotating night shifts, though this daytime role runs strictly Monday to Friday.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "That suits me well. Does the package include travel reimbursement?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "We used to refund bus tickets weekly, wait, we switched last month to an interest-free annual rail season-ticket loan after probation.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il07_s4_d2_q1",
                            "What working pattern applies to the guest-relations vacancy?",
                            "Fixed weekday daytime hours from Monday to Friday",
                            [
                                ("Rotating late-night shifts across seven days a week", "这是录音中用来对比的其他大多数酒店岗位排班（Most hotel posts...），已被 though 转折排除。", "listening_distractor"),
                                ("Weekend-only morning shifts supporting senior staff", "录音明确指出该岗位严格执行周一至周五日间班，不涉及周末排班。", "listening_distractor"),
                                ("Flexible remote hours worked mainly from home", "对话仅讨论了酒店现场白班与夜班的差异，从未提及居家远程办公。", "tfng_overinference"),
                            ],
                            "排除 Most hotel posts 的夜班轮班背景对比，锁定 though 后的 this daytime role runs strictly Monday to Friday。",
                        ),
                        make_mcq_question(
                            "il07_s4_d2_q2",
                            "What transport benefit does the hotel group currently offer staff after probation?",
                            "An interest-free loan towards an annual rail pass",
                            [
                                ("Weekly cash refunds covering local city bus tickets", "按周报销公交票是上个月改革前的旧政策（used to refund...），已被 wait 改口推翻。", "ielts:tense_trap"),
                                ("A complimentary reserved space in the basement car park", "对话全程围绕公交与铁路通勤补贴，从未提及免费地下停车位。", "listening_distractor"),
                                ("Monthly taxi vouchers for late-evening shift finishes", "该岗位为纯白班且通勤福利为年度火车季票免息贷款，与晚班出租车券无关。", "listening_distractor"),
                            ],
                            "识别 used to + wait 政策更新组合拳，舍弃旧公交报销，锁定 an interest-free annual rail season-ticket loan。",
                        ),
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il07_1",
                "cardType": "rule",
                "ruleTitleZh": "金融消费四大隐形字母铁律：receipt 藏 p、mortgage 藏 t、budget 藏 d、colleague 藏 gue",
                "coreFormula": "re-CEI-P-t | mor-T-gage | bu-D-get | co-LL-ea-GUE | co-MM-i-SS-ion",
                "pitfallSummaryZh": "切勿凭耳感直接拼音节；凡遇收据、按揭、预算、同事、提成五词，落笔后强制默念隐形辅音与双写位。",
                "remediationRoute": {
                    "unitId": "IL07",
                    "atomId": "atom:ielts:listening_il07",
                    "stageIndex": 2,
                    "sliceId": "il07_sl1_banking_silent",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL07&stage=2",
                    "labelZh": "回看 IL07 金融求职哑音与拼写切片",
                },
                "variants": [
                    make_variant(
                        "il07_dep1_v1",
                        "报销录音说：'Without a stamped ______, finance cannot refund your rail ticket.'（盖章收据），正确拼写是？",
                        "receipt",
                        [
                            ("reciept", "颠倒了字母 c 后固定搭配的 ei 元音顺序。", "vowel_order"),
                            ("receit", "漏写了词尾 t 前完全消音的隐形字母 p。", "silent_letter"),
                            ("recipe", "误写成了三音节的烹饪菜谱名词。", "listening_distractor"),
                        ],
                        "遵循 i before e except after c 及末尾哑音 p 规则 -> receipt。",
                        speak_text="Without a stamped receipt, finance cannot refund your rail ticket.",
                        example_sentence="Keep every stamped receipt when claiming travel expenses.",
                        example_zh="报销差旅费用时请保留每一张盖章收据。",
                    ),
                    make_variant(
                        "il07_dep1_v2",
                        "银行咨询听到：'Our fixed-rate ______ locks your interest for five years.'（固定利率按揭贷款），应填？",
                        "mortgage",
                        [
                            ("morgage", "凭语音漏写了词中完全不发音的字母 t。", "silent_letter"),
                            ("mortage", "漏写了第二个音节开头的辅音字母 g。", "silent_letter"),
                            ("morggage", "把哑音字母 t 误写成了双写辅音 gg。", "double_consonant"),
                        ],
                        "按揭房贷拼写必须保留词根 mort 中的哑音字母 t -> mortgage。",
                        speak_text="Our fixed-rate mortgage locks your interest for five years.",
                        example_sentence="They applied for a five-year fixed-rate mortgage.",
                        example_zh="他们申请了五年期固定利率按揭贷款。",
                    ),
                    make_variant(
                        "il07_dep1_v3",
                        "面试官介绍收入：'Staff earn basic pay plus twelve per cent sales ______.'（销售提成），正确拼写是？",
                        "commission",
                        [
                            ("comission", "漏掉了前缀与词根连接处的双写字母 mm。", "double_consonant"),
                            ("commision", "漏掉了词根 -miss- 内部自带的双写字母 ss。", "double_consonant"),
                            ("commition", "把词尾 -ssion 错误拼成了 -tion。", "vowel_order"),
                        ],
                        "销售提成必须同时保留双写 mm 与双写 ss -> commission。",
                        speak_text="Staff earn basic pay plus twelve per cent sales commission.",
                        example_sentence="Experienced agents earn generous commission on overseas bookings.",
                        example_zh="经验丰富的代理人在海外订单上赚取丰厚提成。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il07_2",
                "cardType": "rule",
                "ruleTitleZh": "求职排班连读吞 -s 反推法：左查无单数冠词，右验复数原形谓语",
                "coreFormula": "无 a/an/each + 可数人物/岗位名词 + 复数原形谓语 (start/sit/assist) -> 必补 -s/-ies",
                "pitfallSummaryZh": "当词尾 /s/ 或 /z/ 撞上后词开头的 /s/、/t/ 时耳朵听不出摩擦音，必须用句法单复数一致做终审。",
                "remediationRoute": {
                    "unitId": "IL07",
                    "atomId": "atom:ielts:listening_il07",
                    "stageIndex": 2,
                    "sliceId": "il07_sl2_job_plural_s",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL07&stage=2",
                    "labelZh": "回看 IL07 连读吞尾音左右语法夹击法",
                },
                "variants": [
                    make_variant(
                        "il07_dep2_v1",
                        "题干印有 'Graduate ______ start training in September.'，录音中词尾与 start 连读合音，应填？",
                        "applicants",
                        [
                            ("applicant", "单数可数名词裸奔作主语，且与复数谓语原形 start 严重语法冲突。", "plural_omission"),
                            ("application", "误填了单数抽象名词申请书，无法作 start training 的动作发出者。", "listening_distractor"),
                            ("appliances", "混淆了求职申请人与家用电器的词根拼写。", "vowel_order"),
                        ],
                        "空前无不定冠词且空后谓语动词为复数原形 start，强制锁死可数人物复数 -> applicants。",
                        speak_text="Graduate applicants start training in September.",
                        example_sentence="Successful applicants start their induction programme on Monday.",
                        example_zh="录取的申请人将于周一开启入职培训项目。",
                    ),
                    make_variant(
                        "il07_dep2_v2",
                        "题干印有 'Two senior ______ supervise the evening counter.'（两位资深同事），正确拼写是？",
                        "colleagues",
                        [
                            ("colleague", "忽略了空前明确的数量词 Two 与空后复数谓语 supervise，漏写了复数 -s。", "plural_omission"),
                            ("colleages", "漏写了词尾 -gues 中不发音的辅助元音字母 u。", "silent_letter"),
                            ("colleges", "把办公室同事误拼成了高等院校 colleges。", "vowel_order"),
                        ],
                        "Two 与复数谓语锁死复数，且保留双 l 与哑音 gue -> colleagues。",
                        speak_text="Two senior colleagues supervise the evening counter.",
                        example_sentence="Two senior colleagues helped me settle into the department.",
                        example_zh="两位资深同事帮助我适应了新部门。",
                    ),
                    make_variant(
                        "il07_dep2_v3",
                        "题干印有 'Starting ______ vary across regional branches.'（起薪因地区分部而异），横线应填？",
                        "salaries",
                        [
                            ("salary", "单数可数名词无冠词且无法匹配后方复数原形谓语 vary。", "plural_omission"),
                            ("salarys", "辅音字母 r 加 y 结尾变复数时未将 y 改为 ies。", "vowel_order"),
                            ("saleries", "把词中第二个元音字母 a 误拼成了 e。", "vowel_order"),
                        ],
                        "谓语 vary 为复数原形，辅音 + y 结尾变复数改 y 为 ies -> salaries。",
                        speak_text="Starting salaries vary across regional branches.",
                        example_sentence="Graduate starting salaries rose slightly across northern branches.",
                        example_zh="北方各分部的毕业生起薪均略有上调。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL08 — 听力干扰项总纲：自我修正、时态掉包与双人否决雷达（填补 legacy L2.12 实战空白）
# =============================================================================
UNIT_IL08: Dict[str, Any] = {
    "unitId": "IL08",
    "atomId": "atom:ielts:listening_il08",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 8,
    "code": "IL08",
    "titleZh": "听力干扰项总纲：自我修正、时态掉包与双人否决雷达",
    "subtitleZh": "系统拆解听力三大失分陷阱：sorry/actually 口误改口、used to/currently 时态偷换与双人对话同伴否决",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L2.12"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么耳机里第一个蹦出来的清晰答案词，十有八九是命题人投喂的假诱饵？",
        "scenarioContextZh": "自然口语充满即时修正、历史对比与协商拉锯；若听见第一个顺耳名词就急着低头猛写，正好错过半秒后真正一锤定音的转折信号！",
        "contrastivePair": {
            "wrongSentence": "Inspection day: Tuesday (missed 'oh sorry, I meant Thursday morning')",
            "wrongNoteZh": "听到 Tuesday 立刻埋头拼写，完全漏听了紧随其后的口误自我修正信号。",
            "rightSentence": "We scheduled the site inspection for Tuesday, oh sorry, I meant Thursday morning.",
            "rightNoteZh": "笔尖悬停多等半拍，听到 oh sorry, I meant 立即划掉旧值 Tuesday，稳稳落笔 Thursday。",
            "speakRightText": "We scheduled the site inspection for Tuesday, oh sorry, I meant Thursday morning.",
        },
        "cognitiveInsightZh": "装上三道干扰项过滤雷达：① 口误雷达（sorry / wait / or rather 划前留后）；② 时态雷达（审题锁 current/next，剔除 used to/originally）；③ 协商雷达（单方提议不算数，同伴点头才落笔）。",
        "entryQuickCheck": make_quick_check(
            "il08_s1_qc",
            "题干问 'Current grant priority: ______'，录音说：'Council grants used to fund sports stadiums, but now they prioritise rail links instead.' 应填？",
            "rail links",
            [
                ("sports stadiums", "掉进了 used to 引导的历史老黄历陷阱，忽略了题干限定词 Current。", "ielts:tense_trap"),
                ("council grants", "重复抄写了题干主语同义词，并未回答资金优先投向的目标领域。", "listening_distractor"),
                ("sports links", "把前半句被淘汰的旧定语与后半句现行核心词生硬拼凑在一起。", "listening_distractor"),
            ],
            "题干锁死 Current，used to fund sports stadiums 属于过去作废政策，but now... instead 锁定现行重点 rail links。",
            speak_text="Council grants used to fund sports stadiums, but now they prioritise rail links instead.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il08_sl1_self_correction",
                "branchTag": "self_correction",
                "badge": "排雷雷达 1",
                "headlineZh": "口误自我修正五大切断词：oh sorry · wait, make that · actually · or rather · hang on",
                "explanationZh": "Part 1/2 报日期、站台号、费用或房间名时，说话人常先报一个常规值，半秒内用 oh sorry, I meant... / wait, make that... / actually... / no, hang on... 推翻前值。考场纪律：第一数值先轻记草稿，多听半句无转折再定稿。",
                "formulaText": "[初报诱饵 X] + sorry / wait, make that / or rather / actually + [修正终值 Y] -> 划 X 填 Y",
                "contrastivePair": {
                    "wrongSentence": "Coach departs from Bay 4 at 8:15 (ignored 'no, hang on, Bay 7')",
                    "wrongNoteZh": "写完 Bay 4 眼神就跳去下一题，错失同一句话末尾的站台变更口令。",
                    "rightSentence": "The harbour coach leaves from Bay 4, no, hang on, make that Bay 7 today.",
                    "rightNoteZh": "捕捉到 no, hang on, make that 三连修正警报，第一时间将站台号更新为 7。",
                    "speakRightText": "The harbour coach leaves from Bay four, no, hang on, make that Bay seven today.",
                },
                "microCheck": make_quick_check(
                    "il08_s2_qc1",
                    "前台核对预约：'I have put you in Room 204 — wait, make that Room 214, because 204 is being repainted.' 最终房间号是？",
                    "214",
                    [
                        ("204", "误填了 wait, make that 切断词之前因粉刷停用的初报房间号。", "ielts:self_correction"),
                        ("240", "把修正后尾音节重读的 fourteen（14）误听成了首重音 forty（40）。", "listening_distractor"),
                        ("204 and 214", "未能识别自我修正的唯一替换关系，把作废房号与有效房号一并填入。", "listening_wordlimit"),
                    ],
                    "wait, make that 直接作废正在重新粉刷的 204 室，将有效预约锁定为 Room 214。",
                    speak_text="I have put you in Room two oh four, wait, make that Room two one four, because two oh four is being repainted.",
                ),
            },
            {
                "sliceId": "il08_sl2_tense_displacement",
                "branchTag": "tense_displacement",
                "badge": "排雷雷达 2",
                "headlineZh": "时态老黄历掉包防线：审题圈时间锚点，过滤 used to / originally / until last year",
                "explanationZh": "题干常暗藏 present / current / this autumn / new policy 等时间限定。录音会故意先铺陈 originally / previously / used to / up until May 的旧安排，再用 whereas now / currently / from next Monday 亮出真正符合题干时态的答案；反过来若题干问 previous / original，则必须抓旧不抓新！",
                "formulaText": "题干问 Current/New -> 杀 used to / originally，留 currently / instead | 题干问 Original -> 反向抓旧值",
                "contrastivePair": {
                    "wrongSentence": "Current exhibition venue: Main Library (fell for 'Until last winter, we held it in...')",
                    "wrongNoteZh": "没看清句首时间状语 Until last winter，把早已停用的旧场馆填进了 Current 栏。",
                    "rightSentence": "Until last winter we used the Main Library, whereas currently we hire the Corn Exchange.",
                    "rightNoteZh": "题干问现行场地，直接跳过 Until last winter 从句，精准抓取 currently 后的 Corn Exchange。",
                    "speakRightText": "Until last winter we used the Main Library, whereas currently we hire the Corn Exchange.",
                },
                "microCheck": make_quick_check(
                    "il08_s2_qc2",
                    "注意反向审题！题干问 'Original building material: ______'，录音说：'The bridge was originally built of timber, though engineers replaced it with steel in 1920.' 应填？",
                    "timber",
                    [
                        ("steel", "机械套用“只选转折后”的错误套路，忽略了题干明确询问的是最初建材 Original。", "ielts:tense_trap"),
                        ("concrete", "对话仅对比了木材与钢材两代桥梁结构，从未提及混凝土材料。", "listening_distractor"),
                        ("1920", "审题词性预判失误，把更换钢材的改造年份填进了建筑材料名词槽位。", "listening_distractor"),
                    ],
                    "时态匹配永远以题干限定词为最高准绳：题干问 Original，精准对应 was originally built of timber -> timber。",
                    speak_text="The bridge was originally built of timber, though engineers replaced it with steel in nineteen twenty.",
                ),
            },
            {
                "sliceId": "il08_sl3_peer_veto",
                "branchTag": "peer_veto",
                "badge": "排雷雷达 3",
                "headlineZh": "双人对话同伴否决与握手定案：Shall we...? 只是抛砖引玉，Fair point 才算拍板",
                "explanationZh": "Part 1 夫妻商量预订或 Part 3 学生讨论课题时，A 先用 Shall we...? / How about...? 提议方案甲，B 常接一句 I'm not sure about that / Actually, Dr Cole warned against... / The snag is... 一票否决并提出方案乙，直到 A 回应 Fair point / Good thinking / Let's stick with that 才算双方达成最终决议。",
                "formulaText": "A 提议甲 -> B 否决 (Actually / The snag is...) 并提乙 -> A 握手认可 (Fair point / Agreed) = 选乙",
                "contrastivePair": {
                    "wrongSentence": "Agreed survey sample: Commuters at rail station (picked A's initial 'Shall we...')",
                    "wrongNoteZh": "一听见男生兴奋提议在火车站拦访通勤者就秒选，漏听了女生指出早高峰没人愿意停步的反驳。",
                    "rightSentence": "Rather than stopping rushed rail commuters, let's survey ferry passengers on deck.",
                    "rightNoteZh": "识别否决理由后，锁定双方共同点头认可的轮渡甲板乘客样本。",
                    "speakRightText": "Rather than stopping rushed rail commuters, let's survey ferry passengers on deck.",
                },
                "microCheck": make_quick_check(
                    "il08_s2_qc3",
                    "男生问：'Shall we print colour brochures for the club stall?' 女生答：'Our printing budget is tiny; putting a QR poster on the board is free.' 男生说：'Good thinking, let's do that.' 两人最终决定？",
                    "Display a QR code poster on the noticeboard",
                    [
                        ("Print full-colour brochures for the club stall", "这是男生开头抛出的单方提议，随即因印刷经费不足被女生一票否决。", "ielts:peer_veto"),
                        ("Apply for an extra printing grant from the union", "女生仅指出当前印刷预算极少，双方并未决定去申请额外经费。", "tfng_overinference"),
                        ("Cancel the club stall completely to save money", "两人是通过改用免费二维码海报控制成本，而非取消招新摊位。", "listening_distractor"),
                    ],
                    "彩色宣传册因预算太少被否决，男生一句 Good thinking, let's do that 拍板定案二维码海报方案。",
                    speak_text="Our printing budget is tiny; putting a QR poster on the board is free. Good thinking, let's do that.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il08_we_triple_trap_radar",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 2/3 校园艺术节筹备会：三大干扰项同场排雷慢镜头",
            "questionTypeLabel": "Note Completion (ONE WORD AND/OR A NUMBER)",
            "contextPassageOrTranscript": "Organiser: Thanks for joining our autumn arts festival briefing, Liam. Let's confirm the headline jazz concert date first: we pencilled in the 16th of October, oh sorry, the hall was double-booked, so it's the 23rd of October now.\nLiam: Got that, the 23rd. Are we still setting up the ticket booth inside the Student Union foyer like last year?\nOrganiser: Well, up until last year we used the foyer, whereas this autumn we're placing the booth outside the theatre courtyard to avoid corridor queues.\nLiam: Smart move. Shall we hire external photographers to cover opening night?\nOrganiser: Actually, agency rates are far too steep; asking film-club volunteers to shoot the event keeps costs down.\nLiam: Fair point — let's ask the film club today.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Thanks for joining our autumn arts festival briefing, Liam. Let's confirm the headline jazz concert date first: we pencilled in the 16th of October, oh sorry, the hall was double-booked, so it's the 23rd of October now.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Got that, the 23rd. Are we still setting up the ticket booth inside the Student Union foyer like last year?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Well, up until last year we used the foyer, whereas this autumn we're placing the booth outside the theatre courtyard to avoid corridor queues.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Smart move. Shall we hire external photographers to cover opening night?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Actually, agency rates are far too steep; asking film-club volunteers to shoot the event keeps costs down.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Fair point — let's ask the film club today.",
                    "accent": "en-GB",
                    "gender": "male",
                },
            ],
            "questionStem": "Autumn Arts Festival — Confirmed jazz concert date: (1) ____ October | This autumn's ticket booth location: theatre (2) ____ | Opening-night photography handled by: film-club (3) ____",
            "answerSummaryZh": "(1) 23rd / 23（识别道歉撞期改口，舍弃 16th）；(2) courtyard（剔除截至去年旧址 foyer，锁死今秋新址）；(3) volunteers（否决高价外聘摄影师提议，拍板电影社志愿者）。",
            "steps": [
                {
                    "stepId": "il08_we_st1",
                    "stepBadge": "第 1 步 · 审题标锚点并盲听初判",
                    "instructionZh": "先圈出题干三大防坑限定词（最终确认日期、今秋现行售票点、开幕摄影执行方），点击播放键无台词盲听全段筹备会，完成下方盲听初判后继续。",
                    "focusHighlights": [
                        {"text": "Confirmed jazz concert date", "role": "signal", "label": "防初拟改口陷阱"},
                        {"text": "This autumn's ticket booth", "role": "signal", "label": "锁死今秋现行时态"},
                        {"text": "film-club", "role": "object", "label": "空前定语锁人物复数"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il08_we_st1_qc",
                        "盲听艺术节筹备会后，哪组信息全部属于被推翻或否决的早鸟诱饵？",
                        "十月中旬初拟日期、活动中心门厅旧址与外聘商业摄影师",
                        [
                            ("十月下旬改期后日期、剧院庭院外新亭与电影社拍摄志愿者", "这三项恰恰是经历改口、今昔对比与双人握手后敲定的有效终值。", "listening_distractor"),
                            ("十月中旬初拟日期、剧院庭院外新亭与外聘商业摄影团队", "把今秋为避开走廊拥堵而新设的剧院庭院售票点误归入了作废诱饵。", "ielts:tense_trap"),
                            ("十月下旬确认日期、活动中心门厅旧址与电影社拍摄志愿者", "活动中心门厅属截至去年沿用的旧址，其余两项均为现行有效决议。", "ielts:self_correction"),
                        ],
                        "三题依次触发场地撞期改日、去年旧址迁新址与否决高价外包三重雷达。",
                    ),
                },
                {
                    "stepId": "il08_we_st2",
                    "stepBadge": "第 2 步 · 盲听捕捉三类切断路标",
                    "instructionZh": "重听三处转折听觉路标：首段因场地撞期发出的道歉改口信号、中段“截至去年 vs 今年秋季”的时态对比信号，以及末段因报价过高否决提议后的同伴点头认可。",
                    "focusHighlights": [
                        {"text": "Opening-night photography", "role": "subject", "label": "双人协商议题"},
                    ],
                },
                {
                    "stepId": "il08_we_st3",
                    "stepBadge": "第 3 步 · 剥离三枚早鸟毒饵并快检",
                    "instructionZh": "在揭晓台词前逐一清点三枚早鸟诱饵（初拟旧日期、去年门厅旧址、外聘摄影提议），完成盲听快检。",
                    "eliminatedDistractors": [
                        {"label": "16th October", "trapTypeZh": "场地撞期前初拟旧日期", "reasonZh": "初拟的 16 日紧接着被道歉信号推翻，原因是礼堂场地出现了重复预订。"},
                        {"label": "foyer", "trapTypeZh": "去年历史场地老黄历", "reasonZh": "学生活动中心门厅被划归为截至去年的旧安排，今秋已迁往剧院庭院外。"},
                        {"label": "external photographers", "trapTypeZh": "被同伴否决的高价提议", "reasonZh": "外聘商业摄影师只是单方随口提议，随即因代理报价太高被负责人否决。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il08_we_st3_qc",
                        "根据盲听到的筹备对话，今年秋季艺术节售票亭最终设在何处？",
                        "剧院庭院外侧空地",
                        [
                            ("学生活动中心门厅内", "这是截至去年沿用的历史旧场地，今秋为避免走廊排队拥堵已停用。", "ielts:tense_trap"),
                            ("主礼堂室内前厅走廊", "礼堂只是因十月中旬档期重复预订被提及，并非售票亭设置位置。", "listening_distractor"),
                            ("校园电影社排练室旁", "电影社是负责开幕之夜拍摄的志愿者来源，与售票亭位置无关。", "listening_distractor"),
                        ],
                        "中段时态对比转折后，负责人明确将今秋现行售票亭设在剧院庭院外侧以避开室内排队。",
                    ),
                },
                {
                    "stepId": "il08_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘三大雷达",
                    "instructionZh": "对照完整台词，观察每一题的真答案为何全都出现在转折/修正信号词之后，形成“先听完转折再落笔”的考场定力。",
                    "focusHighlights": [
                        {"text": "oh sorry, the hall was double-booked", "role": "signal", "label": "雷达1：变更修正"},
                        {"text": "whereas this autumn", "role": "signal", "label": "雷达2：今秋现行时态"},
                        {"text": "Actually, agency rates are far too steep", "role": "signal", "label": "雷达3：同伴一票否决"},
                        {"text": "film-club volunteers", "role": "object", "label": "握手定案执行团队"},
                    ],
                    "takeawayRuleZh": "听力前 80% 的错题都源于“手比耳朵快”：凡遇日期、地点、分工，永远等说话人把后半句转折说完再定稿。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il08_s3_d1",
                "tierLabel": "locate",
                "branchTag": "self_correction",
                "errorTags": ["ielts:self_correction", "listening_distractor"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "锁定口误切断信号之后报出的最终正确星期专名，注意首字母必须大写。",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Shall I remind the technician about our safety audit next week?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Yes, we booked the lab inspection for Tuesday, oh sorry, I meant Thursday morning.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "speakText": "We booked the lab inspection for Tuesday, oh sorry, I meant Thursday morning.",
                    "contextBefore": "Confirmed morning for the lab safety inspection: ",
                    "contextAfter": ".",
                    "answers": ["Thursday"],
                },
            },
            {
                "drillId": "il08_s3_d2",
                "tierLabel": "locate",
                "branchTag": "tense_displacement",
                "errorTags": ["ielts:tense_trap"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "时态对比精听：第一空为四音节副词（重音在第二音节），标记历史旧用途；第二空抓取句尾现行升级的公共设施不可数长名词。",
                    "speakText": "Regional grants originally funded stadiums, yet today they upgrade rail infrastructure.",
                    "template": "Regional grants ____ funded stadiums, yet today they upgrade rail ____.",
                    "expectedWords": ["originally", "infrastructure"],
                },
            },
            {
                "drillId": "il08_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "self_correction",
                "errorTags": ["ielts:self_correction", "listening_distractor"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 眼科诊所验光改期与押金核对",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Good morning, Central Opticians. How can I help with your eye-test booking?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "I need to move my appointment to Wednesday at 10:30 — no, hang on, my train arrives at eleven, so make that 11:45 please.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "11:45 on Wednesday is free. With Dr Patel, or rather with our senior optometrist Dr Hughes, the retinal scan fee is twenty-five pounds.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Rescheduled Wednesday slot: ____ | Assigned senior optometrist: Dr ____",
                    "answers": [["11:45", "11.45"], ["Hughes"]],
                    "explanation": "两处连续改口排雷：第 1 空听见 no, hang on... make that 舍弃 10:30 填 11:45；第 2 空听见 or rather 舍弃 Dr Patel 填 Dr Hughes。",
                },
            },
            {
                "drillId": "il08_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "tense_displacement",
                "errorTags": ["ielts:tense_trap", "listening_distractor"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2 市政体育中心翻新后现行运营规则表",
                    "variant": "table",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome back to Western Leisure Centre after our winter refurbishment. Several member rules have changed since Monday.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Do swimmers still collect plastic locker tokens at reception like we used to?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Plastic tokens were retired in April; lockers now unlock with a waterproof wristband. Also, whereas the café previously closed at six, it currently serves hot meals until eight every evening, and overflow parking has moved from the local schoolyard to the east meadow.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Facility | Previous Arrangement | Current Policy\nPool lockers | Plastic tokens | Waterproof ____\nEvening café | Closed at 6:00 p.m. | Open until ____ p.m.\nOverflow car park | Local schoolyard | East ____",
                    "answers": [["wristband"], ["8", "8:00", "eight"], ["meadow"]],
                    "explanation": "表格自带 Previous vs Current 双列对照是最好的防掉包训练：① 淘汰 tokens 填 wristband；② 淘汰 6 填 8；③ 淘汰 schoolyard 填 meadow。",
                },
            },
            {
                "drillId": "il08_s3_d5",
                "tierLabel": "discriminate",
                "branchTag": "peer_veto",
                "errorTags": ["ielts:peer_veto", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 城市微气候课题组采样点双人协商",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Sophie, shall we mount our temperature loggers on high-street lampposts this weekend?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "The council takes three weeks to approve street-lighting attachments, Oliver. What if we ask rooftop allotment holders for permission instead?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Rooftops would give great sun-exposure readings, though wind gusts up there might skew humidity data. How about sheltered courtyard gardens across four college halls?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "That solves both permits and wind interference — let's email the hall wardens tonight.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il08_s3_d5_q1",
                            "Where do Sophie and Oliver finally agree to install their temperature loggers?",
                            "In sheltered courtyard gardens at four college halls",
                            [
                                ("On municipal lampposts along the main high street", "路灯杆方案是 Oliver 最初抛出的提议，因市政审批耗时三周被 Sophie 第一时间否决。", "ielts:peer_veto"),
                                ("Across open rooftop allotments in the city centre", "屋顶菜园虽由 Sophie 提议，但紧接着被 Oliver 指出高处阵风会扭曲湿度数据而遭否决。", "ielts:peer_veto"),
                                ("Inside air-conditioned university lecture theatres", "对话全程探讨室外微气候采样点，从未提议在空调教室内布设传感器。", "listening_distractor"),
                            ],
                            "经历两轮互相否决（路灯审批慢、屋顶阵风大）后，两人最终对学院避风庭院花园达成一致（That solves both... let's email...）。",
                        )
                    ],
                },
            },
            {
                "drillId": "il08_s3_d6",
                "tierLabel": "transform",
                "branchTag": "peer_veto",
                "errorTags": ["ielts:peer_veto", "ielts:tense_trap", "ielts:self_correction"],
                "drill": {
                    "kind": "matching",
                    "title": "Part 3 社区历史口述档案展分工定案配对（穿透时态与否决迷雾）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Eleanor, let's finalise our three exhibition sections before meeting Dr Cole. What's happening with the Dockyard Photographs display?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "We originally planned to print large foam boards, though printing costs doubled, so we're projecting them onto a digital wall screen instead.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Sensible choice. For the Retired Sailors' Interviews, shall we hand out printed transcripts at the door?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Visitors rarely read long sheets standing up; providing sanitised headphones at listening posts is far more engaging.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Agreed, headphones it is. And for the Children's Harbour Map activity, I booked forty activity packs — wait, two extra school classes joined this morning, so I've ordered ninety packs.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "items": [
                        "Dockyard Photographs",
                        "Retired Sailors' Interviews",
                        "Children's Harbour Map",
                    ],
                    "options": [
                        "will be presented on a digital projection screen",
                        "will be mounted on large printed foam boards",
                        "requires ordering an increased batch of activity packs",
                        "will be experienced through headphones at audio posts",
                        "relies on long paper transcripts handed out at entry",
                    ],
                    "answer": [0, 3, 2],
                    "explanation": "三道题分别检验三大干扰雷达：① Dockyard Photographs 淘汰 originally 泡沫板（选项 1），锁定电子投影屏（索引 0）；② Retired Sailors' Interviews 淘汰男生提议的门口发纸质稿（选项 4），拍板耳机听音台（索引 3）；③ Children's Harbour Map 识别 wait 改口从 40 套增订至 90 套（索引 2）。",
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il08_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "self_correction",
                "errorTags": ["ielts:self_correction", "ielts:tense_trap"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1 湖区骑行俱乐部年度露营报名终审（改口 + 时态双陷阱）",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Hello, Lakeland Cycling Club. I'd like to book a place on next month's coastal ride.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Delighted to have you! Until last summer riders camped at Valley Farm, whereas this year our base camp is Cedar Hostel.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Great, indoor beds sound much drier! How much is the kit-van luggage fee?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "It comes to sixteen pounds per rider — oh sorry, I'm reading the guest column; club members only pay twelve pounds.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "This year's overnight base: ____ Hostel | Club member luggage fee: £ ____",
                    "answers": [["Cedar"], ["12", "twelve"]],
                    "explanation": "第 1 空排除 Until last summer 的旧营地 Valley Farm，锁死 this year 的 Cedar（题干已印 Hostel）；第 2 空排除看错列的非会员访客价 16，锁死 oh sorry 修正后的会员价 12。",
                },
            },
            {
                "drillId": "il08_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "peer_veto",
                "errorTags": ["ielts:peer_veto", "ielts:tense_trap"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 滨海电车复兴案例汇报双人定案",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Arthur, for Tuesday's transport seminar, should we focus our opening slide on how nineteenth-century steam trams were financed?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Dr Singh warned last week's group against spending half their slot on historical nostalgia. Comparing modern battery trams with overhead-cable systems is what the marking rubric rewards.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Good catch — let's open with that power-supply comparison then. What about our commuter cost data? We initially downloaded the 2019 council fare report.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Those 2019 figures predate the harbour line extension, so I replaced them last night with this quarter's smart card tap-in dataset.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il08_s4_d2_q1",
                            "What topic do both students decide to feature on their opening seminar slide?",
                            "A technical comparison of battery trams and overhead-cable trams",
                            [
                                ("Private financing models behind nineteenth-century steam trams", "这是女生最初抛出的提议，但被 Arthur 援引导师评分警告一票否决（warned... against historical nostalgia）。", "ielts:peer_veto"),
                                ("Feedback collected from last week's student presentation group", "上周小组只是 Arthur 用来举例说明不要过度铺垫历史的教训，并非本次开场幻灯片主题。", "listening_distractor"),
                                ("Tourist nostalgia surveys conducted along the historic seafront", "怀旧视角正是导师明确扣分的方向，两人已用 Good catch 拍板改为现代供电方式对比。", "listening_distractor"),
                            ],
                            "女生提议讲 19 世纪蒸汽电车融资被 Arthur 否决，双方以 Good catch — let's open with that power-supply comparison 定案。",
                        ),
                        make_mcq_question(
                            "il08_s4_d2_q2",
                            "Which data source are the students currently using for their commuter analysis?",
                            "This quarter's smart card tap-in records post-extension",
                            [
                                ("The 2019 municipal fare report downloaded earlier", "2019 年市政票价报告是最初下载但已过时的旧数据（initially downloaded... replaced them last night）。", "ielts:tense_trap"),
                                ("Projected fare estimates prior to the harbour line extension", "港口支线开通前正是旧报告被淘汰的缺陷原因，并非现用数据源。", "listening_distractor"),
                                ("Paper ticket receipts collected manually from tram drivers", "录音明确改用了本季度智能卡刷卡进站数据集，从未提及人工收集纸质票根。", "listening_distractor"),
                            ],
                            "淘汰 initially downloaded 的 2019 旧报告，锁定 replaced them last night with this quarter's smart card tap-in dataset。",
                        ),
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il08_1",
                "cardType": "rule",
                "ruleTitleZh": "口误改口与时态掉包双铁律：听到 sorry/wait 划前留后，盯紧题干时间词防老黄历",
                "coreFormula": "sorry / wait, make that / or rather -> 废前取后 | 题干 Current != used to / originally",
                "pitfallSummaryZh": "切勿听见第一个数字或地点就封笔跳题；同时严防机械套路——若题干反向问 Original / Previous，则必须抓旧值！",
                "remediationRoute": {
                    "unitId": "IL08",
                    "atomId": "atom:ielts:listening_il08",
                    "stageIndex": 2,
                    "sliceId": "il08_sl1_self_correction",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL08&stage=2",
                    "labelZh": "回看 IL08 自我修正与时态掉包雷达",
                },
                "variants": [
                    make_variant(
                        "il08_dep1_v1",
                        "录音播报：'The ferry boards at Gate 6 — oh sorry, Gate 6 is closed for repairs, please head to Gate 9.' 登船口应填？",
                        "Gate 9",
                        [
                            ("Gate 6", "误填了 oh sorry 之前因维修关闭的作废登船口。", "ielts:self_correction"),
                            ("Gate 16", "把单个数字 six/nine 错误脑补成了双位数。", "listening_distractor"),
                            ("Gate 6 and 9", "未能执行自我修正替换，同时写下了作废值与有效值。", "listening_wordlimit"),
                        ],
                        "oh sorry 明确宣告 Gate 6 维修停用，please head to Gate 9 为唯一有效终值。",
                        speak_text="The ferry boards at Gate six, oh sorry, Gate six is closed for repairs, please head to Gate nine.",
                        example_sentence="Passengers should proceed directly to Gate 9 for boarding.",
                        example_zh="乘客请直接前往 9 号登船口登船。",
                    ),
                    make_variant(
                        "il08_dep1_v2",
                        "题干问 'Current club meeting day: ______'，录音说：'We met on Tuesdays for years, until we shifted to Fridays this term.' 应填？",
                        "Fridays",
                        [
                            ("Tuesdays", "误填了过去多年沿用但本学期已废止的历史集会日。", "ielts:tense_trap"),
                            ("Thursdays", "将周五 Fridays 的首辅音与周四 Thursdays 混淆。", "listening_distractor"),
                            ("Weekends", "周五仍属工作日末尾，录音从未将集会改至周末。", "tfng_overinference"),
                        ],
                        "题干限定 Current，until we shifted to Fridays this term 锁定本学期现行集会日 Fridays。",
                        speak_text="We met on Tuesdays for years, until we shifted to Fridays this term.",
                        example_sentence="The debating society now meets on Fridays at five o'clock.",
                        example_zh="辩论社如今在每周五下午五点聚会。",
                    ),
                    make_variant(
                        "il08_dep1_v3",
                        "反向审题：题干问 'Former warehouse function: ______'，录音说：'Before becoming an art gallery in 2018, the brick warehouse stored wool.' 应填？",
                        "storing wool",
                        [
                            ("an art gallery", "忽略了题干限定词 Former（昔日旧用途），误填了 2018 年改造后的现行功能。", "ielts:tense_trap"),
                            ("making bricks", "brick 只是修饰仓库外墙材质的定语，并非仓库昔日储存或生产的货品。", "listening_distractor"),
                            ("hosting concerts", "录音仅对比了昔日储藏羊毛与如今改建美术馆，从未提及举办音乐会。", "listening_distractor"),
                        ],
                        "题干问 Former（过往用途），对应 Before becoming an art gallery 主句中的过去动作 stored wool。",
                        speak_text="Before becoming an art gallery in twenty eighteen, the brick warehouse stored wool.",
                        example_sentence="The riverside gallery once served as a Victorian wool warehouse.",
                        example_zh="这座河畔美术馆曾是一座维多利亚时代的羊毛仓库。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il08_2",
                "cardType": "rule",
                "ruleTitleZh": "双人协商定案铁律：单方提议（Shall we / What about）先悬停，双方握手（Fair point / Agreed）才落笔",
                "coreFormula": "Proposal A + Veto (Actually / Too costly / Dr X warned) + Proposal B + Consensus -> 选 B",
                "pitfallSummaryZh": "Part 3 题干问 decide / agree / prioritise 时，第一个被兴奋抛出的点子极常是用来给队友泼冷水的靶子。",
                "remediationRoute": {
                    "unitId": "IL08",
                    "atomId": "atom:ielts:listening_il08",
                    "stageIndex": 2,
                    "sliceId": "il08_sl3_peer_veto",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL08&stage=2",
                    "labelZh": "回看 IL08 双人对话同伴否决雷达",
                },
                "variants": [
                    make_variant(
                        "il08_dep2_v1",
                        "男：'Shall we post paper questionnaires to local shops?' 女：'Response rates are tiny; ten-minute phone calls get far better answers.' 男：'Fair point, let's ring them.' 两人决定？",
                        "Conduct brief telephone interviews with shopkeepers",
                        [
                            ("Post printed questionnaires to local shopkeepers", "纸质邮寄问卷是男生开场的单方提议，因回收率极低被女生当场否决。", "ielts:peer_veto"),
                            ("Visit every high-street shop in person without booking", "对话仅权衡了邮寄问卷与十分钟电话访谈，未提及不预约直接登门拜访。", "listening_distractor"),
                            ("Drop local shops from their research sample altogether", "两人只是更换了调研采集工具，并未放弃对当地商铺的调研。", "tfng_overinference"),
                        ],
                        "邮寄问卷因回收率太低出局，男生一句 Fair point, let's ring them 握手拍板电话访谈方案。",
                        speak_text="Response rates are tiny; ten-minute phone calls get far better answers. Fair point, let's ring them.",
                        example_sentence="Short telephone interviews yielded a much higher response rate.",
                        example_zh="简短的电话访谈取得了高得多的回复率。",
                    ),
                    make_variant(
                        "il08_dep2_v2",
                        "女：'What about testing water samples at three river sites?' 男：'Lab time is tight, so our tutor advised focusing deeply on one estuary site.' 女：'Right, let's stick to one.' 最终方案是？",
                        "Concentrate their lab analysis on a single estuary site",
                        [
                            ("Collect and test water samples across three river sites", "三个采样点是女生最初的设想，被男生引用导师建议以实验时间紧为由否决。", "ielts:peer_veto"),
                            ("Request extra laboratory hours from the chemistry department", "录音明确顺应实验时间紧的现实收缩了采样点，并未申请延长实验室工时。", "tfng_overinference"),
                            ("Postpone all water testing until next semester's fieldwork", "两人已敲定集中精力深挖一个河口站点，并未将水质检测推迟到下学期。", "listening_distractor"),
                        ],
                        "女生用 Right, let's stick to one 接受导师与男生的修正建议，锁定单一河口站点深度分析。",
                        speak_text="Lab time is tight, so our tutor advised focusing deeply on one estuary site. Right, let's stick to one.",
                        example_sentence="Focusing on a single estuary site improved their data reliability.",
                        example_zh="聚焦单一河口站点提升了他们的数据可靠性。",
                    ),
                    make_variant(
                        "il08_dep2_v3",
                        "注意题干只问单人态度！题干问 'Why was Leo reluctant to use archive newspapers?'，女：'Archive papers are rich!' 男(Leo)：'True, though faded ink makes scanning painfully slow.' 应选？",
                        "Faded print makes digital scanning excessively time-consuming",
                        [
                            ("Archive newspapers lack detailed local historical stories", "女生盛赞档案报纸内容丰富且 Leo 用 True 表示认同内容价值，并非嫌内容贫乏。", "listening_distractor"),
                            ("The municipal archive charges high fees for student access", "Leo 顾虑的唯一痛点是油墨褪色导致扫描极慢，全程未提及档案馆收费。", "listening_distractor"),
                            ("Both students decided to rely exclusively on archive papers", "题干明确指名只问 Leo 个人的顾虑原因，而非两人的某种绝对化共同结论。", "subject_reversal"),
                        ],
                        "题干指名问 Leo reluctant 的原因，紧盯男声转折词 though 后的 faded ink makes scanning painfully slow。",
                        speak_text="True, though faded ink makes scanning painfully slow.",
                        example_sentence="Faded ink on nineteenth-century newspapers slowed down optical scanning.",
                        example_zh="十九世纪报纸上褪色的油墨拖慢了光学扫描进度。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL09 — Part 2 平面地图方位课：起始锚点复位、同侧紧邻与曲线路口追踪（对齐 L4.1 + 5 真音频精灵图）
# =============================================================================
UNIT_IL09: Dict[str, Any] = {
    "unitId": "IL09",
    "atomId": "atom:ielts:listening_il09",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 9,
    "code": "IL09",
    "titleZh": "Part 2 平面地图方位课：起始锚点复位、同侧紧邻与曲线路口追踪",
    "subtitleZh": "完整绑定 stage_4/L4.1 五组真音频精灵图：掌握 back at 原点瞬移、adjacent vs opposite 与弯道岔口定位",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.1"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么地图题第一处标得又快又准，后面三处却像丢了罗盘一样在图上全盘错位？",
        "scenarioContextZh": "Part 2 导游每讲完一两个景点，极爱说 'Back at the Main Entrance...' 瞬间把视角拉回起点；手指若还停在上一题终点接着走，坐标就会彻底崩盘！",
        "contrastivePair": {
            "wrongSentence": "手指留在北端茶亭原地往西南滑 -> 漏听 'Back at the Main Entrance, follow the southern path...'",
            "wrongNoteZh": "把新景点的行进指令叠加在上一题终点上，导致整条方位链平移跑偏。",
            "rightSentence": "Back at the Main Entrance, follow the southern path into the south-west corner.",
            "rightNoteZh": "每听见 Starting from / From Reception / Back at...，笔尖先瞬移回已知大本营再迈步。",
            "speakRightText": "Back at the Main Entrance, follow the southern path into the south-west corner.",
        },
        "cognitiveInsightZh": "地图题黄金 20 秒三铁律：① 先标上北下南左西右东，顺时针默念图上已印旧地标；② 抓死原点复位词；③ 秒分同侧紧邻（adjacent to）、隔路正对（opposite）与弯道岔口（on the bend / junction）。",
        "entryQuickCheck": make_quick_check(
            "il09_s1_qc",
            "导览录音说：'The glass Orchid House sits immediately adjacent to the Tool Shed on the eastern boundary.' 兰花馆位于？",
            "紧挨着工具房隔壁，且贴近地图最东侧边界处",
            [
                ("与工具房隔着中心水池遥遥相对的西侧围墙旁", "west 与 eastern 方向完全相反，且隔水相对对应 opposite 而非 adjacent to。", "ielts:map_orientation"),
                ("工具房正南方约两百米处的大门外露天停车场内", "无端臆造正南两百米距离，忽略了紧邻工具房与东侧边界两项核心坐标。", "ielts:map_orientation"),
                ("穿过工具房后一路向北走到地图最北端的顶角处", "最北端顶角对应 far northern corner，偏离了 eastern boundary 东边界限定。", "ielts:map_orientation"),
            ],
            "immediately adjacent to 表示同侧紧贴无间隔，配合 on the eastern boundary 直接锁死工具房东侧紧邻边界槽位。",
            speak_text="The glass Orchid House sits immediately adjacent to the Tool Shed on the eastern boundary.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il09_sl1_origin_reset",
                "branchTag": "origin_reset",
                "badge": "地图机制 1",
                "headlineZh": "起始锚点与参照系瞬移口令：Starting at · From Reception · Back at the Main Entrance",
                "explanationZh": "考官指路从不一笔画走到底，而是遵循【已知大本营 + 经过图上旧地标 + 精确方位词 = 字母空框】。一旦听见 Back at the Main Entrance / Returning to Reception / If you start again from the gate，笔尖必须在 0.5 秒内按回起点！",
                "formulaText": "听到 Back at X / From X -> 笔尖瞬间跳回已知地标 X -> 再按新罗盘方向推演",
                "contrastivePair": {
                    "wrongSentence": "从东北角化石实验室直接向东找儿童探索室 -> 图外越界迷路",
                    "wrongNoteZh": "漏听了句首 'Then, back at the Main Entrance, go east past the Gift Shop' 的复位信号。",
                    "rightSentence": "Then, back at the Main Entrance, go east past the Gift Shop into the south-east corner.",
                    "rightNoteZh": "先按回南墙中点的主入口，再往东越过礼品店，一秒锁死东南角槽位。",
                    "speakRightText": "Then, back at the Main Entrance, go east past the Gift Shop into the south-east corner.",
                },
                "microCheck": make_quick_check(
                    "il09_s2_qc1",
                    "录音说：'From Reception, walk straight north past the Circular Pond right to the northern edge.' 目标建筑位于？",
                    "越过圆形池塘之后、紧贴地图最北端边缘处",
                    [
                        ("紧贴前台接待大厅正南侧的大门入口缓冲走廊内", "walk straight north 是朝正北直走，绝不可能退回前台以南的大门处。", "ielts:map_orientation"),
                        ("前台接待处与圆形池塘连线正中间的石板小径旁", "past the Circular Pond 表明必须穿过并越过池塘，不能半途停在池塘南边。", "ielts:map_orientation"),
                        ("圆形池塘正西侧林荫步道尽头的野餐草坪角落里", "全程指令为 straight north 直抵北缘，并未出现任何向西转弯动作。", "ielts:map_orientation"),
                    ],
                    "从前台向正北直行、越过（past）圆形池塘直抵最北端边缘（right to the northern edge），锁定池塘正北顶格。",
                    speak_text="From Reception, walk straight north past the Circular Pond right to the northern edge.",
                ),
            },
            {
                "sliceId": "il09_sl2_spatial_phrases",
                "branchTag": "spatial_phrases",
                "badge": "地图机制 2",
                "headlineZh": "同侧紧邻 vs 隔路正对：immediately adjacent to / adjoining vs directly opposite / facing",
                "explanationZh": "室内平面图最爱考走廊两侧的相对拓扑：immediately adjacent to / right next door to / adjoining 表示在道路同一侧紧挨隔壁（中间绝无走廊相隔）；directly opposite / facing / across the corridor from 则表示必须跨过一条道路、走廊或水池到正对面！",
                "formulaText": "adjacent to / next door to = 同侧紧贴无路隔 | opposite / facing = 跨过道路或水池正对面",
                "contrastivePair": {
                    "wrongSentence": "Cloakroom adjacent to Ticket Desk on west side -> 选了隔着中央长廊北侧的房间",
                    "wrongNoteZh": "混淆了 adjacent to（同侧紧挨）与 across from，且无视了 before you enter the corridor。",
                    "rightSentence": "The Cloakroom sits immediately adjacent to the Ticket Desk on its west side.",
                    "rightNoteZh": "紧贴售票台左侧（西侧）墙壁，在踏入中央长廊之前即锁定隔壁字母框。",
                    "speakRightText": "The Cloakroom sits immediately adjacent to the Ticket Desk on its west side.",
                },
                "microCheck": make_quick_check(
                    "il09_s2_qc2",
                    "听到 'The First Aid Room stands directly opposite the Café across the main path, rather than adjoining it.' 时应选？",
                    "跨过主步道、位于咖啡馆正对面的另一侧槽位",
                    [
                        ("与咖啡馆共用一面侧墙、同在主步道东侧的隔壁房间", "同侧共用侧墙属于 adjoining / adjacent to，已被句尾 rather than 明确排除。", "ielts:map_orientation"),
                        ("远离主步道、藏在咖啡馆正后方围墙外的独立工具棚", "藏在正后方对应 behind / at the rear of，并非跨过主步道的正对面。", "ielts:map_orientation"),
                        ("主步道最南端入口大门外尚未进入园区的售票窗口旁", "位置完全脱离了咖啡馆参照物，忽略了 directly opposite the Café 核心锚点。", "ielts:map_orientation"),
                    ],
                    "directly opposite... across the main path 明确要求跨过主步道选咖啡馆正对面，排除同侧紧邻槽位。",
                    speak_text="The First Aid Room stands directly opposite the Cafe across the main path, rather than adjoining it.",
                ),
            },
            {
                "sliceId": "il09_sl3_curves_opposite",
                "branchTag": "curves_and_opposite",
                "badge": "地图机制 3",
                "headlineZh": "室外曲线地形与罗盘象限：on the bend · at the junction of · far north-east corner",
                "explanationZh": "公园、农场与湿地地图道路弯曲，三大必考几何锚点：① right on the bend / curve（正卡在小路或河道拐弯的弧顶处）；② at the junction / intersection of Path A and Path B（两条已知步道的交叉汇合口）；③ in the far north-east / south-west corner（罗盘四象限最顶角）。",
                "formulaText": "on the bend = 弯道弧顶 | junction of A & B = A与B两路交点 | far NE/SW corner = 象限最顶角",
                "contrastivePair": {
                    "wrongSentence": "at the junction of Pine Trail and River Path -> 选了松林小径起点的孤立框",
                    "wrongNoteZh": "没听懂 junction 代表两路汇合点，在尚未与河滨步道相交的起点段草率落笔。",
                    "rightSentence": "At the junction where the pine trail meets the river path, turn west towards the boathouse.",
                    "rightNoteZh": "双指顺着松林步道与河滨步道合拢，锁定交汇路口再按罗盘向西拐。",
                    "speakRightText": "At the junction where the pine trail meets the river path, turn west towards the boathouse.",
                },
                "microCheck": make_quick_check(
                    "il09_s2_qc3",
                    "户外导览说：'Follow the creek northwards; the Bird Hide sits right on the bend before the path splits.' 观鸟屋位于？",
                    "沿着溪流往北走、步道分叉之前河道拐弯的弧顶位置",
                    [
                        ("步道分叉口往北走到底之后、最北端围栏外的出口处", "before the path splits 明确限定在分叉口之前，不能越过分叉口走到北端尽头。", "ielts:map_orientation"),
                        ("溪流最南端起点大门旁边与停车场相连的笔直路段上", "既忽略了 follow the creek northwards 向北行进，也忽略了弯道弧顶特征。", "ielts:map_orientation"),
                        ("远离溪流西岸、孤立在地图中央大草坪正心的凉亭里", "right on the bend 紧贴溪流步道拐弯处，并非脱离水系的草坪正中央。", "ielts:map_orientation"),
                    ],
                    "沿溪向北 + 分叉口之前（before the path splits）+ 弯道弧顶（right on the bend）三重几何特征精准锁位。",
                    speak_text="Follow the creek northwards; the Bird Hide sits right on the bend before the path splits.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il09_we_riverside_gardens_map",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 2 河畔植物园导览图真音频四步慢镜头（原点复位 + 同侧紧邻 + 正北定位）",
            "questionTypeLabel": "Map Labelling (Choose Letters A–F)",
            "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.1", "sourceDrillIndex": 4},
            "contextPassageOrTranscript": "Guide: Good morning! Before you explore Riverside Gardens on your own, let's orient ourselves on your visitor map starting at the Main Entrance on the south edge.\nVisitor: We're looking for the new Orchid House first—is that near the Reception desk just inside the south gate?\nGuide: Very close! Step north from the Main Entrance to Reception, then look east past the Toolshed: the glass Orchid House sits immediately adjacent to the Toolshed on the eastern boundary.\nVisitor: Got it. And where did you relocate the Bamboo Tea Pavilion and the Medicinal Herb Garden?\nGuide: From Reception, walk straight north past the Circular Pond right to the northern edge of the park—the Bamboo Tea Pavilion stands directly north of the Circular Pond. Finally, back at the Main Entrance, follow the southern path all the way into the south-west corner for the Medicinal Herb Garden.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Good morning! Before you explore Riverside Gardens on your own, let's orient ourselves on your visitor map starting at the Main Entrance on the south edge.",
                },
                {
                    "speaker": "B",
                    "text": "We're looking for the new Orchid House first—is that near the Reception desk just inside the south gate?",
                },
                {
                    "speaker": "A",
                    "text": "Very close! Step north from the Main Entrance to Reception, then look east past the Toolshed: the glass Orchid House sits immediately adjacent to the Toolshed on the eastern boundary.",
                },
                {
                    "speaker": "B",
                    "text": "Got it. And where did you relocate the Bamboo Tea Pavilion and the Medicinal Herb Garden?",
                },
                {
                    "speaker": "A",
                    "text": "From Reception, walk straight north past the Circular Pond right to the northern edge of the park—the Bamboo Tea Pavilion stands directly north of the Circular Pond. Finally, back at the Main Entrance, follow the southern path all the way into the south-west corner for the Medicinal Herb Garden.",
                },
            ],
            "questionStem": "Riverside Gardens Map — Locate: (1) Orchid House | (2) Bamboo Tea Pavilion | (3) Medicinal Herb Garden",
            "answerSummaryZh": "(1) Orchid House：由 Reception 向东越过 Toolshed 紧贴东界（immediately adjacent to the Toolshed）；(2) Bamboo Tea Pavilion：由 Reception 向正北越过 Circular Pond 抵北缘；(3) Medicinal Herb Garden：回到 Main Entrance 沿南路直达最西南顶角。",
            "steps": [
                {
                    "stepId": "il09_we_st1",
                    "stepBadge": "第 1 步 · 读图锁罗盘并盲听初判",
                    "instructionZh": "先确认上北下南罗盘与三处待标建筑名，点击播放键无台词盲听 L4.1 真音频导游指路，完成下方盲听初判后再进入方位精拆。",
                    "focusHighlights": [
                        {"text": "Orchid House", "role": "object", "label": "第1处待标点"},
                        {"text": "Bamboo Tea Pavilion", "role": "object", "label": "第2处待标点"},
                        {"text": "Medicinal Herb Garden", "role": "object", "label": "第3处待标点"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il09_we_st1_qc",
                        "盲听植物园导览真音频后，导游定位三处建筑采用了哪组起点与路线？",
                        "前台向东过工具房；前台正北过圆池；退回南门往西南走到底",
                        [
                            ("全程一笔画连走：工具房直接向北去茶亭，再由茶亭向西找药草园", "漏听了第二处重回前台出发、第三处退回南门主入口的两次复位口令。", "ielts:map_orientation"),
                            ("紧挨前台西侧入口角；停在圆池南岸；由前台向东南穿礼品店", "误信游客开场猜测，且把越过圆池与回南门走西南角的方向全部听偏。", "ielts:map_orientation"),
                            ("隔路正对工具房西侧；沿河湾向东拐；由北缘直穿草坪回南门", "首处是同侧紧邻工具房东界，后两处也与正北抵边、西南顶角不符。", "listening_distractor"),
                        ],
                        "抓住前台向东紧邻工具房、前台正北过圆池及回南门达西南角三条主线。",
                    ),
                },
                {
                    "stepId": "il09_we_st2",
                    "stepBadge": "第 2 步 · 盲听真音频抓空间拓扑与原点复位",
                    "instructionZh": "重听 L4.1 真音频方位信号：重点辨析导游如何从前台引向工具房隔壁的东侧边界，以及介绍第三处建筑前强制跳回南门起点的复位口令。",
                    "focusHighlights": [
                        {"text": "Riverside Gardens Map", "role": "subject", "label": "河畔植物园底图"},
                    ],
                },
                {
                    "stepId": "il09_we_st3",
                    "stepBadge": "第 3 步 · 剔除游客猜测陷阱并快检",
                    "instructionZh": "双人导览中游客常先抛出粗略方位猜测，必须以导游纠正后的精确参照物与边界词定案。",
                    "eliminatedDistractors": [
                        {"label": "Reception 西侧空位", "trapTypeZh": "游客疑问句近似诱饵", "reasonZh": "游客开场猜测是否靠近前台，导游随即引导视线向东越过工具房直抵东侧边界。"},
                        {"label": "北侧茶亭原地往西找药草园", "trapTypeZh": "漏听原点复位信号", "reasonZh": "介绍药草园前导游发出了强制返回南侧主入口的原点复位指令，不能从北端原地横移。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il09_we_st3_qc",
                        "根据盲听到的 L4.1 真音频导游指路，第一处建筑兰花馆的精确空间坐标是？",
                        "前台向东越过工具房后紧贴东侧边界的位置",
                        [
                            ("刚进南门紧挨着前台西侧的入口角落空位处", "这是游客开场猜测的粗略方位，忽略了导游要求从前台向东越过工具房的推进指令。", "ielts:map_orientation"),
                            ("从前台向正北穿过圆形水池直抵最北端边缘", "正北越过圆形水池直抵园区北缘是第二处竹茶亭的坐标。", "listening_distractor"),
                            ("回到南门入口后沿南侧小径走到最西南顶角", "沿南侧小径走到最西南顶角是第三处药草园的坐标，属于题号错位。", "listening_distractor"),
                        ],
                        "导游明确指令从前台向东越过工具房，兰花馆同侧紧贴工具房并坐落在园区东侧边界上。",
                    ),
                },
                {
                    "stepId": "il09_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘三大空间路标",
                    "instructionZh": "对照完整真音频原文，把 immediately adjacent to、directly north of 与 back at the Main Entrance 三块路标刻进听觉反射。",
                    "focusHighlights": [
                        {"text": "immediately adjacent to the Toolshed on the eastern boundary", "role": "verb", "label": "同侧紧邻东界"},
                        {"text": "directly north of the Circular Pond", "role": "verb", "label": "正北越池坐标"},
                        {"text": "back at the Main Entrance", "role": "signal", "label": "强制回到原点"},
                    ],
                    "takeawayRuleZh": "地图题三大保命习惯：游客猜位先打叉，同侧紧邻认 adjacent，听见 back at 笔尖立刻弹回大门。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il09_s3_d1",
                "tierLabel": "locate",
                "branchTag": "origin_reset",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.1", "sourceDrillIndex": 1},
                "errorTags": ["ielts:map_orientation"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.1 cue #1：注意空前形容词尾鼻音 /n/ 与第一空词首元音紧密连读，后半句 straight down 中 /t/ 遇 /d/ 失去爆破。",
                    "speakText": "Starting from the main entrance, walk straight down the glass corridor until you pass the pond.",
                    "template": "Starting from the main ____, walk straight down the glass ____ until you pass the pond.",
                    "expectedWords": ["entrance", "corridor"],
                },
            },
            {
                "drillId": "il09_s3_d2",
                "tierLabel": "locate",
                "branchTag": "spatial_phrases",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.1", "sourceDrillIndex": 2},
                "errorTags": ["ielts:map_orientation"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.1 cue #2：抓取木质茶亭核心建筑名词，以及词尾 /t/ 与后接介词 to 同音合并的高频“紧邻”形容词。",
                    "speakText": "The wooden tea pavilion stands right on the bend, immediately adjacent to the rose garden.",
                    "template": "The wooden tea ____ stands right on the bend, immediately ____ to the rose garden.",
                    "expectedWords": ["pavilion", "adjacent"],
                },
            },
            {
                "drillId": "il09_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "curves_and_opposite",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.1", "sourceDrillIndex": 3},
                "errorTags": ["ielts:map_orientation"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.1 cue #3：空前有定冠词 the、空后接 of 加两条步道名，锁定表示两路交叉汇合处的单数地形名词。",
                    "contextBefore": "Walk past the circular lily pond until you reach the ",
                    "contextAfter": " of the pine trail and the river path.",
                    "answers": ["junction"],
                    "speakText": "Walk past the circular lily pond until you reach the junction of the pine trail and the river path.",
                },
            },
            {
                "drillId": "il09_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "curves_and_opposite",
                "errorTags": ["ielts:map_orientation", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 2 湿地木栈道弯道与隔水正对听音辨位",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Before you head out onto Marshland Boardwalk, note that the Visitor Hut is at the south gate.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Is the Otter Viewing Screen right next door to the Reed Bed Tower on the east bank?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Well, people often think so, yet putting crowds beside the tower disturbed nesting birds. Instead, if you walk north to the junction where the boardwalk meets Willow Creek, you'll find the Otter Viewing Screen directly opposite the Reed Bed Tower across the creek.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il09_s3_d4_q1",
                            "Where is the Otter Viewing Screen located on the wetland reserve map?",
                            "Across Willow Creek at the junction, facing the Reed Bed Tower",
                            [
                                ("Immediately next door to the Reed Bed Tower along the eastern bank", "东岸紧挨芦苇塔是游客抛出的常见误解（People often think so），已被护鸟原因明确否定。", "ielts:map_orientation"),
                                ("Right beside the Visitor Hut before entering the southern gate", "南门游客小屋只是导览起始参照点，水獭观测屏需要向北走到溪流交汇处。", "ielts:map_orientation"),
                                ("Beyond the northern perimeter fence outside the wetland reserve", "观测屏位于木栈道与柳溪交汇口隔溪正对芦苇塔处，并未超出保护区北界。", "listening_distractor"),
                            ],
                            "排除东岸紧邻芦苇塔的干扰猜测，抓住 junction where the boardwalk meets Willow Creek + directly opposite... across the creek。",
                        )
                    ],
                },
            },
            {
                "drillId": "il09_s3_d5",
                "tierLabel": "transfer",
                "branchTag": "origin_reset",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.1", "sourceDrillIndex": 5},
                "errorTags": ["ielts:map_orientation"],
                "drill": {
                    "kind": "map_labelling",
                    "title": "Part 2 室内展馆平面图真音频锁位（大学自然历史馆一层 · L4.1 cue #5）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to the volunteer briefing for the Natural History Museum's reopened ground floor. Let's start right at the Main Entrance in the middle of the south wall.",
                        },
                        {
                            "speaker": "B",
                            "text": "Where should we direct school groups to leave their heavy backpacks and wet umbrellas when they arrive?",
                        },
                        {
                            "speaker": "A",
                            "text": "Just north of the Main Entrance is the Ticket Desk; the new Cloakroom is immediately adjacent to the Ticket Desk on its west side, before you enter the Central Corridor.",
                        },
                        {
                            "speaker": "B",
                            "text": "That's convenient. What about the open-view Marine Fossil Lab and the Children's Discovery Room?",
                        },
                        {
                            "speaker": "A",
                            "text": "Walk straight north through the Central Corridor and head right into the far north-east corner of the floor for the Marine Fossil Lab. Then, back at the Main Entrance, go east past the Gift Shop—the Children's Discovery Room occupies the south-east corner right next door to the Gift Shop.",
                        },
                    ],
                    "grid": {
                        "cols": 5,
                        "rows": 5,
                        "landmarks": [
                            {"label": "Main Entrance", "x": 2, "y": 4},
                            {"label": "Ticket Desk", "x": 2, "y": 3},
                            {"label": "Central Corridor", "x": 2, "y": 2},
                            {"label": "Gift Shop", "x": 3, "y": 4},
                            {"label": "Lecture Theatre", "x": 0, "y": 0},
                        ],
                    },
                    "slots": [
                        {"letter": "A", "x": 1, "y": 3},
                        {"letter": "B", "x": 3, "y": 2},
                        {"letter": "C", "x": 1, "y": 2},
                        {"letter": "D", "x": 4, "y": 0},
                        {"letter": "E", "x": 2, "y": 0},
                        {"letter": "F", "x": 4, "y": 4},
                    ],
                    "questions": [
                        {
                            "place": "Cloakroom",
                            "answerLetter": "A",
                            "explanation": "由南门 Main Entrance (2,4) 北上一步到 Ticket Desk (2,3)，immediately adjacent to the Ticket Desk on its west side 锁定西侧紧邻槽位 A (1,3)。",
                        },
                        {
                            "place": "Marine Fossil Lab",
                            "answerLetter": "D",
                            "explanation": "穿过 Central Corridor (2,2) 向北拐入最东北顶角 the far north-east corner of the floor，锁定右上角 D (4,0)。",
                        },
                        {
                            "place": "Children's Discovery Room",
                            "answerLetter": "F",
                            "explanation": "识别原点复位口令 back at the Main Entrance (2,4)，往东越过 Gift Shop (3,4) 占据东南角 south-east corner -> F (4,4)。",
                        },
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il09_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "origin_reset",
                "errorTags": ["ielts:map_orientation"],
                "drill": {
                    "kind": "map_labelling",
                    "title": "Part 2 海滨遗产公园导览平面图全真盲标通关验",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to Harbour Heritage Park! Please hold your map with the Compass North at the top and put your finger on the South Gate at the bottom.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "We'd love to see the restored Lifeboat Shed first — is it right beside the Ticket Kiosk inside the gate?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Not quite beside it: walk north from the South Gate to the Ticket Kiosk, and the Lifeboat Shed stands directly opposite the Ticket Kiosk across the cobbled lane.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Ah, across the lane! What about the Rope-Making Workshop and the Sunset Café?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Keep walking north along the coastal track until the path curves sharply east — the Rope-Making Workshop sits right on the bend overlooking the bay. Finally, back at the South Gate, take the western boardwalk into the far south-west corner for the Sunset Café.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "grid": {
                        "cols": 5,
                        "rows": 5,
                        "landmarks": [
                            {"label": "South Gate", "x": 2, "y": 4},
                            {"label": "Ticket Kiosk", "x": 3, "y": 3},
                            {"label": "Cobbled Lane", "x": 2, "y": 3},
                            {"label": "Coastal Track", "x": 2, "y": 1},
                            {"label": "Western Boardwalk", "x": 1, "y": 4},
                        ],
                    },
                    "slots": [
                        {"letter": "A", "x": 1, "y": 3},
                        {"letter": "B", "x": 4, "y": 3},
                        {"letter": "C", "x": 2, "y": 0},
                        {"letter": "D", "x": 4, "y": 0},
                        {"letter": "E", "x": 0, "y": 1},
                        {"letter": "F", "x": 0, "y": 4},
                    ],
                    "questions": [
                        {
                            "place": "Lifeboat Shed",
                            "answerLetter": "A",
                            "explanation": "由 South Gate (2,4) 北上至 Ticket Kiosk (3,3)，跨过石板巷 Cobble Lane (2,3) 隔路正对 -> A (1,3)，排除同侧紧邻位 B (4,3)。",
                        },
                        {
                            "place": "Rope-Making Workshop",
                            "answerLetter": "C",
                            "explanation": "沿 Coastal Track (2,1) 向北直达步道急转向东拐弯的弧顶处 right on the bend -> C (2,0)。",
                        },
                        {
                            "place": "Sunset Café",
                            "answerLetter": "F",
                            "explanation": "听准原点复位口令 back at the South Gate (2,4)，沿西侧木栈道 Western Boardwalk (1,4) 走入最西南顶角 -> F (0,4)。",
                        },
                    ],
                },
            }
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il09_1",
                "cardType": "rule",
                "ruleTitleZh": "地图题原点瞬移铁律：听见 Back at / From [旧地标]，笔尖必须在 0.5 秒内弹回锚点",
                "coreFormula": "Starting at / From Reception / Back at the Main Entrance -> 坐标归零后再按新方向走",
                "pitfallSummaryZh": "严禁顺着上一题刚标完的角落继续走；且游客提问中的方位猜测通常是等待导游纠正的诱饵。",
                "remediationRoute": {
                    "unitId": "IL09",
                    "atomId": "atom:ielts:listening_il09",
                    "stageIndex": 2,
                    "sliceId": "il09_sl1_origin_reset",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL09&stage=2",
                    "labelZh": "回看 IL09 地图原点复位与真音频慢镜头",
                },
                "variants": [
                    make_variant(
                        "il09_dep1_v1",
                        "地图导览听到：'Back at the Ticket Hall, head west past the Café into the far south-west corner.' 第一步动作应是？",
                        "笔尖先回售票厅，再往西越过咖啡馆锁定西南顶角",
                        [
                            ("留在上一题刚标完的北端展厅，原地朝西南斜穿草坪寻找字母", "漏听了 Back at the Ticket Hall 原点复位指令，导致整条方位链彻底偏移。", "ielts:map_orientation"),
                            ("在售票厅与咖啡馆连线正中间的过道处停笔勾选旁边空框", "past the Café 要求必须越过咖啡馆继续走到底，不能停在半途。", "ielts:map_orientation"),
                            ("从售票厅朝右侧正东方向直走到底，勾选最东南角出口旁槽位", "将罗盘上的左西（west）与右东（east）彻底颠倒。", "ielts:map_orientation"),
                        ],
                        "Back at the Ticket Hall 强制将参照系拉回售票厅，再向西越过 Café 锁定最西南顶角。",
                        speak_text="Back at the Ticket Hall, head west past the Cafe into the far south-west corner.",
                        example_sentence="Back at the Ticket Hall, follow the western corridor to the cloakroom.",
                        example_zh="回到售票大厅，沿西侧走廊前往衣帽间。",
                    ),
                    make_variant(
                        "il09_dep1_v2",
                        "游客问：'Is the Bee Garden right beside the Orchard?' 导游答：'Actually, start from the Farm Shop and go north past the Barn.' 蜂园应从哪出发定位？",
                        "以 Farm Shop 为唯一起点向北越过谷仓定位",
                        [
                            ("直接在果园 Orchard 隔壁同侧墙壁处勾选相邻字母框", "把游客随口猜错的疑问句诱饵当成了导游确认的真实坐标。", "listening_distractor"),
                            ("停留在果园正南侧入口处不再向北越过谷仓", "完全忽略了导游用 Actually 重置后的 Farm Shop 起点与过谷仓路线。", "ielts:map_orientation"),
                            ("从谷仓向正南退回到农场大门外的公路停车场旁", "与导游给出的 go north past the Barn 北上路线截然相反。", "ielts:map_orientation"),
                        ],
                        "Actually 否定了游客对 Orchard 隔壁的猜测，重置唯一起点为 Farm Shop 向北越过 Barn。",
                        speak_text="Actually, start from the Farm Shop and go north past the Barn.",
                        example_sentence="Start from the Farm Shop and walk north past the stone barn.",
                        example_zh="从农场商店出发，向北走过石头谷仓。",
                    ),
                    make_variant(
                        "il09_dep1_v3",
                        "录音说：'Returning to the Information Desk, take the eastern corridor right to the far end.' 目标房间位于？",
                        "从问询台出发沿东侧走廊一路走到最尽头处",
                        [
                            ("紧挨问询台西侧、尚未踏入走廊的第一间办公室", "既把东侧走廊听反成了西侧，又忽略了 right to the far end 最尽头限定。", "ielts:map_orientation"),
                            ("留在上一处北翼画廊原地向东穿墙寻找隔壁储藏室", "忽视了 Returning to the Information Desk 的参照系归零动作。", "ielts:map_orientation"),
                            ("东侧走廊刚刚起步不到三分之一处的中间茶水间旁", "right to the far end 强调直抵走廊最末端，而非前半段。", "ielts:map_orientation"),
                        ],
                        "Returning to... 等同于 Back at...，先回问询台再沿东走廊直达最末端（far end）。",
                        speak_text="Returning to the Information Desk, take the eastern corridor right to the far end.",
                        example_sentence="Take the eastern corridor right to the far end for the archive room.",
                        example_zh="沿东侧走廊一直走到尽头即是档案室。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il09_2",
                "cardType": "rule",
                "ruleTitleZh": "四大空间拓扑秒辨：adjacent 同侧紧贴、opposite 隔路正对、junction 两路交点、on the bend 弯道弧顶",
                "coreFormula": "adjacent/adjoining (同侧无路隔) != opposite/facing (跨路对望) | junction = 交汇口 | bend = 拐弯处",
                "pitfallSummaryZh": "看到走廊或溪流两侧都有空框时，先听清介词是 adjacent to（不跨路）还是 opposite（必须跨路）再落笔。",
                "remediationRoute": {
                    "unitId": "IL09",
                    "atomId": "atom:ielts:listening_il09",
                    "stageIndex": 2,
                    "sliceId": "il09_sl2_spatial_phrases",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL09&stage=2",
                    "labelZh": "回看 IL09 地图拓扑介词与曲线地形切片",
                },
                "variants": [
                    make_variant(
                        "il09_dep2_v1",
                        "录音说：'The Cycle Hire Stand sits immediately adjacent to the Boathouse on the lakefront.' 意味着租车点与船屋？",
                        "同在湖岸一侧紧挨船屋隔壁，中间无道路相隔",
                        [
                            ("与船屋隔着整片中心湖面在正对岸遥遥相望", "隔湖正对岸对应 directly opposite across the lake，并非 immediately adjacent。", "ielts:map_orientation"),
                            ("穿过船屋后还要往北走过两片松林的远端山坡上", "远距穿过树林对应 beyond the pine woods，与紧贴隔壁完全矛盾。", "ielts:map_orientation"),
                            ("设在船屋正下方的地下一层封闭维修仓库内部", "园区平面图中的 adjacent to 专指水平同侧毗邻，绝非地下楼层嵌套。", "tfng_overinference"),
                        ],
                        "immediately adjacent to 等同于 right next door to，锁定同侧紧贴隔壁无间隔槽位。",
                        speak_text="The Cycle Hire Stand sits immediately adjacent to the Boathouse on the lakefront.",
                        example_sentence="The cycle shelter stands immediately adjacent to the railway ticket hall.",
                        example_zh="自行车棚紧挨在火车站售票厅隔壁。",
                    ),
                    make_variant(
                        "il09_dep2_v2",
                        "户外地图听到：'You will spot the Picnic Shelter at the junction of Oak Avenue and Mill Lane.' 凉亭位于？",
                        "橡树大道与磨坊巷两条路相交汇合的路口处",
                        [
                            ("橡树大道最南端远离磨坊巷的尽头死胡同围墙边", "道路封闭尽头称为 dead end / far end，并非两路交汇的 junction。", "ielts:map_orientation"),
                            ("与橡树大道保持平行、相距百米之外的河岸孤岛上", "平行且不接触对应 parallel to，绝不构成两条道路的交叉点。", "ielts:map_orientation"),
                            ("尚未踏上橡树大道之前的景区大门口收费闸机正中央", "收费闸机是入口起点，尚未走到两条内部步道的交汇口。", "ielts:map_orientation"),
                        ],
                        "at the junction of A and B 专指两条道路或步道交汇相接的路口节点。",
                        speak_text="You will spot the Picnic Shelter at the junction of Oak Avenue and Mill Lane.",
                        example_sentence="A stone signpost stands at the junction of Oak Avenue and Mill Lane.",
                        example_zh="橡树大道与磨坊巷的交汇路口立着一块石制路标。",
                    ),
                    make_variant(
                        "il09_dep2_v3",
                        "录音说：'The Bakery stands directly opposite the Post Office across High Street, right on the bend.' 面包房的坐标是？",
                        "跨过主街位于邮局正对面，且卡在弯道弧顶上",
                        [
                            ("与邮局同在主街北侧并排紧挨着，位于笔直路段中点", "既违背了跨街正对（across High Street），又忽略了弯道弧顶（on the bend）。", "ielts:map_orientation"),
                            ("藏在邮局后院围墙内部、不临商业主街的隐蔽角落里", "邮局后院对应 behind the Post Office，与隔主街正对完全不符。", "ielts:map_orientation"),
                            ("商业主街最西端尽头处远离邮局三百米外的环岛中央", "环岛对应 at the roundabout，偏离了邮局正对面这一核心参照物。", "ielts:map_orientation"),
                        ],
                        "跨街正对（directly opposite... across High Street）加街道弯道弧顶（right on the bend）双坐标唯一定位。",
                        speak_text="The Bakery stands directly opposite the Post Office across High Street, right on the bend.",
                        example_sentence="The historic tearoom sits right on the bend overlooking the stone bridge.",
                        example_zh="那间古雅茶室正坐落在俯瞰石桥的弯道弧顶上。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL10 — 流程图、表格与大纲填空节奏课：横纵表头预判、工序路标与断尾自救（对齐 L4.2 + 5 真音频精灵图）
# =============================================================================
UNIT_IL10: Dict[str, Any] = {
    "unitId": "IL10",
    "atomId": "atom:ielts:listening_il10",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 10,
    "code": "IL10",
    "titleZh": "流程图、表格与大纲填空节奏课：横纵表头预判、工序路标与断尾自救",
    "subtitleZh": "完整绑定 stage_4/L4.2 五组真音频精灵图：横看表头锁词性、抓准 subsequent/prior to 路标与 0.5 秒断尾跳行",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.2"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么做表格和流程图填空时，只要一题拼写卡壳犹豫 3 秒，后面整串题就全军覆没跟丢了？",
        "scenarioContextZh": "结构化填空题最大的杀手是“恋战上一空”：当你在第 14 空纠结 brochure 怎么拼时，录音早已报出下一行左列路标词滑过第 15、16 空了！",
        "contrastivePair": {
            "wrongSentence": "死盯上一空想拼写 -> 漏听左列报幕词 'Kiln Firing' 与工序词 'In the subsequent stage'",
            "wrongNoteZh": "视线锁死单点不看下一行已知锚点，导致一旦漏过转场路标便彻底迷失音频进度。",
            "rightSentence": "Once the clay cools down, technicians glaze the tiles during the subsequent stage.",
            "rightNoteZh": "余光永远提前压在下一行已知格或工序推进词（once / subsequent / prior to）上，听见路标 0.5 秒果断跳行！",
            "speakRightText": "Once the clay cools down, technicians glaze the tiles during the subsequent stage.",
        },
        "cognitiveInsightZh": "结构化填空稳拿分三步节奏：① 表格先横扫顶行表头定词性，再顺题号圈同行左边已知报幕词；② 流程图紧抓工序推进词并适应“录音主动句 -> 卷面被动句”换装；③ 听见下一行已知锚点，上一空哪怕只写半个词根也必须立刻断尾跳行！",
        "entryQuickCheck": make_quick_check(
            "il10_s1_qc",
            "表格第三列表头印着 'Booking Requirement'，同行印有 'Pay a refundable ______ of £15'，录音说：'Tuition is free, though learners pay a refundable deposit of fifteen pounds.' 应填？",
            "deposit",
            [
                ("deposit of £15", "重复抄写了横线后方卷面已经印好的介词与金额 of £15，严重超字数且语法叠床架屋。", "listening_wordlimit"),
                ("tuition", "误抓了前半句被 free 否定的学费一词，忽略了 though 后真正的十五英镑可退押金。", "listening_distractor"),
                ("refundable", "重复抄写了横线前方已印出的形容词定语 refundable，导致词性与槽位错位。", "listening_wordlimit"),
            ],
            "借助空前 a refundable 与空后 of £15 双向夹击，精准截取中间单数可数名词原词 deposit。",
            speak_text="Tuition is free, though learners pay a refundable deposit of fifteen pounds.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il10_sl1_table_coordinates",
                "branchTag": "table_coordinates",
                "badge": "节奏机制 1",
                "headlineZh": "表格填空横纵双坐标法：顶行表头锁词性量纲，左列旧信息当跳行报幕铃",
                "explanationZh": "表格题须顺题号横向扫行：先看顶行列标题锁词性与量纲（金额/尺寸/物品），再把每行左列已印专名圈作原词报幕铃，耳机一念即定位。",
                "formulaText": "纵列表头 = 词性与单位预判器 | 同行左列已知专名 = 100% 原词出场的音频报幕铃",
                "contrastivePair": {
                    "wrongSentence": "Maximum width allowed: 40 cm cm (copied unit twice & missed row header 'Kiln Firing')",
                    "wrongNoteZh": "没看清表头与空后已印单位 cm，且未利用左列工序名锁行。",
                    "rightSentence": "For Kiln Firing on the bottom row, the maximum sculpture width is 40 centimetres.",
                    "rightNoteZh": "听见报幕铃 Kiln Firing 立即跳至底行，空后已印 cm 故只干净利落填数字 40。",
                    "speakRightText": "For Kiln Firing on the bottom row, the maximum sculpture width is forty centimetres.",
                },
                "microCheck": make_quick_check(
                    "il10_s2_qc1",
                    "表格列标题为 'Document Collected at Gate'，格内印有 'Printed safety ______'，录音说：'Online registrants collect a printed safety brochure at the studio gate.' 应填？",
                    "brochure",
                    [
                        ("brochures", "忽略了原音明确的不定冠词 a printed safety brochure，擅自加 s 造成单复数失真。", "listening_distractor"),
                        ("safety brochure", "重复抄写了空格左侧已印出的修饰语 safety，违反了填空边界不重抄铁律。", "listening_wordlimit"),
                        ("gate", "误抄了空后介词短语 at the studio gate 中的地点名词，不符合表头“领取的文件”类别。", "listening_distractor"),
                    ],
                    "表头锁定“门口领取的文件名”，空前已印 Printed safety，精准填入单数名词 brochure（注意 ch 发 /ʃ/）。",
                    speak_text="Online registrants collect a printed safety brochure at the studio gate.",
                ),
            },
            {
                "sliceId": "il10_sl2_flowchart_signposts",
                "branchTag": "flowchart_signposts",
                "badge": "节奏机制 2",
                "headlineZh": "工序流程图箭头节奏：抓推进路标词 + 听主动句还原被动槽位",
                "explanationZh": "流程图每跨箭头必有推进路标（Once / In the subsequent stage / Prior to）；卷面常缩为被动短语而录音说主动句，抓取核心名词原词填入即可。",
                "formulaText": "箭头推进词 (Once / Subsequent / Prior to) + 主动宾语 -> 填入卷面被动主语/介词宾语原词",
                "contrastivePair": {
                    "wrongSentence": "Step 1: remove broken eject (copied paraphrased verb instead of target plural noun!)",
                    "wrongNoteZh": "没看清 eject 已被卷面改写为 remove，漏抓了 broken 后面的复数核心名词。",
                    "rightSentence": "Compressed air jets eject broken ceramics before the clean glass enters the magnetic filter.",
                    "rightNoteZh": "对齐 eject = remove，稳稳抓取 broken 修饰的复数杂质名词 ceramics。",
                    "speakRightText": "Compressed air jets eject broken ceramics before the clean glass enters the magnetic filter.",
                },
                "microCheck": make_quick_check(
                    "il10_s2_qc2",
                    "流程图框印有 'Step 3: Clean glass is dried prior to cardboard ______'，录音说：'Finally, warm air dries the clean glass prior to cardboard packaging.' 应填？",
                    "packaging",
                    [
                        ("packing", "凭口语印象偷工减料漏掉了中间音节 -ag-，未能还原原音三音节词 packaging。", "vowel_order"),
                        ("cardboard", "重复抄写了空格前面已经印出的定语名词 cardboard。", "listening_wordlimit"),
                        ("dries", "被录音主动句谓语带偏，忽略了该动词已在前半句改写为被动结构 is dried。", "listening_distractor"),
                    ],
                    "录音主动句 warm air dries the clean glass 对齐卷面被动 Clean glass is dried，紧随 prior to cardboard 抓取不可数工序名词 packaging。",
                    speak_text="Finally, warm air dries the clean glass prior to cardboard packaging.",
                ),
            },
            {
                "sliceId": "il10_sl3_outline_recovery",
                "branchTag": "outline_recovery",
                "badge": "节奏机制 3",
                "headlineZh": "大纲笔记层级锁位与 0.5 秒断尾自救铁律：双焦点视线永盯下一锚点",
                "explanationZh": "大纲填空靠加粗小标题与换段口令（Turning now to / Moving on to）卡节奏：写当前空先记词根缩写，耳朵同步监听下一路标，路标一响 0.5 秒断尾跳行，停顿期再补全字母。",
                "formulaText": "双焦点视线 = 70% 写当前词根速记 + 30% 盯下一题加粗路标 -> 路标一响立即跳行止损",
                "contrastivePair": {
                    "wrongSentence": "卡在第1空苦想 ceramics 拼写长达5秒 -> 连丢后面 Step 2 与 Step 3 两道送分题",
                    "wrongNoteZh": "为一棵树放弃整片森林，违背了实时流媒体听力不可倒带的铁律。",
                    "rightSentence": "Turning now to thermal glazing, technicians heat the tiles in a solar kiln.",
                    "rightNoteZh": "一听见大纲换段路标 Turning now to thermal glazing，笔尖立刻跳入下一层级锁定 kiln。",
                    "speakRightText": "Turning now to thermal glazing, technicians heat the tiles in a solar kiln.",
                },
                "microCheck": make_quick_check(
                    "il10_s2_qc3",
                    "当你刚写下第 1 空前三个字母 'sub-' 还在犹豫后半拼写时，耳机突然传来下一行的加粗小标题 'Moving on to Quality Testing'，此刻唯一正确动作是？",
                        "先记速记跳去下一行抓第 2 空，播完再补全拼写",
                    [
                        ("闭眼努力回想第 1 空完整拼写，写工整后再低头寻找第 2 空题干", "闭眼回想 4 秒足以让第 2 空答案词瞬间溜走，造成连锁崩盘。", "slow_reflex"),
                        ("直接用橡皮把刚写的 sub- 擦干净，再慢慢阅读下一段的三行长句子", "动用橡皮擦字最耗费黄金专注力，且导致前功尽弃连半个词根线索都没留下。", "slow_reflex"),
                        ("放弃第 2 空不听，趁机把第 1 空擦改三次确保百分之百拿稳这一分", "两题同为 1 分，为修补一处残缺拼写主动放弃后面整道题属于得不偿失。", "slow_reflex"),
                    ],
                    "实时听力第一生存铁律：前词留词根速记（sub-），路标一响 0.5 秒断尾跳行保全局，音频停顿期再从容补全拼写。",
                    speak_text="Moving on to Quality Testing, inspectors check every batch under ultraviolet light.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il10_we_cheese_flowchart_table",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 2/3 传统奶酪熟化工序图与品鉴预约表四步慢镜头",
            "questionTypeLabel": "Flow-chart & Table Completion (ONE WORD AND/OR A NUMBER)",
            "contextPassageOrTranscript": "Guide: Before we enter the dairy cellar, let's check the three-stage cheese maturation chart on your clipboard.\nStudent: Step 1 says fresh curds are pressed into moulds. What happens in the subsequent stage?\nGuide: Right, once they're pressed, workers rub sea salt onto the rinds to draw out excess moisture before cellar storage.\nStudent: Got it — remove excess moisture. And on the visitor booking table below, what does the Tasting Cellar row require?\nGuide: Well, because the stone cellar stays at twelve degrees, guests have to wear a clean cotton apron provided at the door, and group size is capped at 18 visitors per tour.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Before we enter the dairy cellar, let's check the three-stage cheese maturation chart on your clipboard.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Step 1 says fresh curds are pressed into moulds. What happens in the subsequent stage?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Right, once they're pressed, workers rub sea salt onto the rinds to draw out excess moisture before cellar storage.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Got it — remove excess moisture. And on the visitor booking table below, what does the Tasting Cellar row require?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Well, because the stone cellar stays at twelve degrees, guests have to wear a clean cotton apron provided at the door, and group size is capped at 18 visitors per tour.",
                    "accent": "en-GB",
                    "gender": "female",
                },
            ],
            "questionStem": "Cheese Maturation & Cellar Table — Step 2: Sea salt is applied to extract excess (1) ____ | Tasting Cellar Row — Protective item worn: cotton (2) ____ | Maximum group limit: (3) ____ visitors",
            "answerSummaryZh": "(1) moisture（顺工序路标对齐 draw out = extract，抓不可数名词 moisture）；(2) apron（顺行标题跳表，抓 cotton 修饰的单数名词 apron）；(3) 18（排除恒温 12 度干扰，空后已印 visitors）。",
            "steps": [
                {
                    "stepId": "il10_we_st1",
                    "stepBadge": "第 1 步 · 预判表头箭头并盲听初判",
                    "instructionZh": "先扫读流程图谓语与表格列标题锚点（排湿不可数名词、棉质单数穿戴物、团队人数上限），点击播放键盲听全段对话，完成下方盲听初判后继续。",
                    "focusHighlights": [
                        {"text": "extract excess", "role": "verb", "label": "工序图谓语同义锚点"},
                        {"text": "Tasting Cellar Row", "role": "signal", "label": "跳表左列报幕铃"},
                        {"text": "Maximum group limit", "role": "object", "label": "人数上限列标题"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il10_we_st1_qc",
                        "盲听奶酪地窖导览后，流程图第二阶段与下方品鉴表给出了哪组事实？",
                        "压模后擦海盐抽离多余水分；入窖穿门厅棉围裙且每团限十八人",
                        [
                            ("压模后直送十二度地窖风干；访客自备棉衣且每团最多接纳十二人", "漏了入窖前擦盐排湿，棉围裙由门口提供，且把十二度恒温错当人数。", "listening_distractor"),
                            ("先用海盐浸泡鲜凝乳再压模；每团限十八人但无需穿戴防护物", "擦盐排湿在压模之后，且入窖必须穿戴门口提供的干净棉围裙。", "ielts:tense_trap"),
                            ("压模后用暖风吹干多余盐分；地窖恒温十八度且每团限十二人", "排湿靠擦海盐而非暖风除盐，且把温度十二度与人数十八人对调。", "listening_distractor"),
                        ],
                        "顺推进词抓擦盐抽湿，跳表后过滤温度数字 12，锁定棉围裙与 18 人。",
                    ),
                },
                {
                    "stepId": "il10_we_st2",
                    "stepBadge": "第 2 步 · 盲听抓工序推进词与跳表铃",
                    "instructionZh": "重听工序推进与跳表信号：紧跟学生追问“紧接着的下一阶段”及导游的“完成压模后”锁定第 (1) 空，一听见下方品鉴地窖行标题便立即把视线切入表格。",
                    "focusHighlights": [
                        {"text": "Protective item worn", "role": "object", "label": "穿戴防护物槽位"},
                    ],
                },
                {
                    "stepId": "il10_we_st3",
                    "stepBadge": "第 3 步 · 识别主动变被动与数字干扰",
                    "instructionZh": "核查第 (3) 空前是否差点误填了最先听到的温度数字 12，并完成流程图排湿名词快检。",
                    "eliminatedDistractors": [
                        {"label": "12", "trapTypeZh": "同句异类量纲数字陷阱", "reasonZh": "数字 12 修饰的是石砌地窖摄氏恒温度数，并非每团访客人数封顶上限 18。"},
                        {"label": "rinds", "trapTypeZh": "同句非目标宾语干扰", "reasonZh": "奶酪表皮只是涂抹海盐的附着位置，海盐真正抽离出去的物质是多余水分。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il10_we_st3_qc",
                        "在盲听到的流程图 Step 2 中，海盐涂抹到奶酪表皮后被抽离出去的物质（第 1 空）是？",
                        "moisture",
                        [
                            ("moulds", "模具属于第一阶段挤压鲜凝乳的已知旧工序，并非第二阶段排出的物质。", "listening_distractor"),
                            ("storage", "地窖储藏是排湿完成之后才进入的后续环节，并非被海盐抽离的成分。", "synonym_paraphrase"),
                            ("visitors", "访客是下方品鉴预约表里的人数统计对象，与流程图排湿工序无关。", "listening_distractor"),
                        ],
                        "导游用口语短语动词同义替换题干的 extract，紧跟“多余的”之后锁定不可数名词 moisture。",
                    ),
                },
                {
                    "stepId": "il10_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘节奏链",
                    "instructionZh": "对照解锁台词，复盘流程图路标词（in the subsequent stage / once they're pressed）、动词改写（draw out -> extract）及表格量纲核验（degrees vs visitors）。",
                    "focusHighlights": [
                        {"text": "in the subsequent stage", "role": "signal", "label": "跨箭头推进路标"},
                        {"text": "draw out excess moisture", "role": "verb", "label": "extract同义原词"},
                        {"text": "cotton apron", "role": "object", "label": "表格穿戴物原词"},
                        {"text": "capped at 18 visitors", "role": "verb", "label": "人数上限真值"},
                    ],
                    "takeawayRuleZh": "流程图靠推进介词（Once / Prior to / Subsequent）卡节拍；表格题靠列标题量纲过滤同句无关数字（如温度 vs 人数）。",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il10_s3_d1",
                "tierLabel": "locate",
                "branchTag": "flowchart_signposts",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.2", "sourceDrillIndex": 1},
                "errorTags": ["listening_distractor", "vowel_order"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.2 cue #1：注意 pass through a 的弱读连读 /pɑːs θruː ə/，抓准第一空精细过滤器械单数名词与第二空三音节包装工序词。",
                    "speakText": "Once crushed, the glass fragments pass through a fine filter before entering the packaging unit.",
                    "template": "Once crushed, the glass fragments pass through a fine ____ before entering the ____ unit.",
                    "expectedWords": ["filter", "packaging"],
                },
            },
            {
                "drillId": "il10_s3_d2",
                "tierLabel": "locate",
                "branchTag": "table_coordinates",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.2", "sourceDrillIndex": 2},
                "errorTags": ["silent_letter", "vowel_order"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.2 cue #2：空前有 a printed welcome、空后接地点状语，锁定门口发放的纸质手册单数名词（注意词中 ch 发 /ʃ/ 音）。",
                    "contextBefore": "Every visitor who registers online receives a printed welcome ",
                    "contextAfter": " at the museum gate.",
                    "answers": ["brochure"],
                    "speakText": "Every visitor who registers online receives a printed welcome brochure at the museum gate.",
                },
            },
            {
                "drillId": "il10_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "flowchart_signposts",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.2", "sourceDrillIndex": 3},
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.2 cue #3：空前有定冠词 the、空后紧跟名词 stage，抓取表示“紧接着的下一阶段”的高频三音节学术形容词。",
                    "contextBefore": "Once the clay cools down, technicians glaze the tiles during the ",
                    "contextAfter": " stage of production.",
                    "answers": ["subsequent"],
                    "speakText": "Once the clay cools down, technicians glaze the tiles during the subsequent stage of production.",
                },
            },
            {
                "drillId": "il10_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "outline_recovery",
                "errorTags": ["plural_omission", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 4 海藻生物塑料包装研发大纲笔记填空",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "In today's materials lecture, we'll trace how brown kelp is turned into biodegradable food wrappers. Under your first heading, Raw Material Harvesting, divers cut only the upper blades so coastal kelp forests regenerate naturally.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Moving on to Laboratory Extraction: once washed, the chopped blades are heated in mild alkaline baths to release natural gel fibres, without adding toxic solvents.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Turning finally to Commercial Trials: supermarket bakeries found the transparent kelp film keeps crusty bread fresh while dissolving harmlessly in household compost within six weeks.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Kelp Bioplastic Outline\n• Raw Material Harvesting: Divers trim upper ____ only to protect regrowth\n• Laboratory Extraction: Alkaline heating releases natural gel ____ (no toxic solvents)\n• Commercial Trials: Film breaks down in home ____ within 6 weeks",
                    "answers": [["blades"], ["fibres"], ["compost"]],
                    "explanation": "借助三大加粗层级标题与 Moving on to / Turning finally to 路标稳抓节奏：① trim 对齐 cut，抓复数 blades；② release natural gel 后抓英式拼写复数 fibres；③ dissolving harmlessly in household 后抓不可数名词 compost。",
                },
            },
            {
                "drillId": "il10_s3_d5",
                "tierLabel": "transform",
                "branchTag": "flowchart_signposts",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.2", "sourceDrillIndex": 4},
                "errorTags": ["vowel_order", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2/3 再生玻璃瓶分拣线工序流程图真音频听写（L4.2 cue #4）",
                    "variant": "flowchart",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Let's walk through the three core stages on your glass-recycling flow-chart before we put on ear defenders.",
                        },
                        {
                            "speaker": "B",
                            "text": "Right—Step 1 mentions optical cameras scanning the conveyor belt. What fault are they looking for?",
                        },
                        {
                            "speaker": "A",
                            "text": "They inspect every bottle by transparency so compressed air jets can eject broken ceramics before crushing begins.",
                        },
                        {
                            "speaker": "B",
                            "text": "Makes sense. And once the bottles are crushed in the subsequent stage, how do you get rid of metal bottle caps?",
                        },
                        {
                            "speaker": "A",
                            "text": "The crushed granules pass through a rotating magnetic filter that pulls out steel and tin lids, and finally warm air dries the clean glass prior to cardboard packaging.",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Step 1: Optical scanners check incoming bottles and air jets remove broken ____.\n↓\nStep 2: Crushed granules pass through a rotating magnetic ____ to extract metal lids.\n↓\nStep 3: Warm air dries clean glass prior to cardboard ____.",
                    "answers": [["ceramics"], ["filter"], ["packaging"]],
                    "explanation": "真精灵图 L4.2 cue #4 三步锁位：① Step 1 eject 对齐 remove，填复数名词 ceramics；② Step 2 顺着 in the subsequent stage 抓 rotating magnetic filter；③ Step 3 顺着 finally... prior to cardboard 抓不可数工序词 packaging。",
                },
            },
            {
                "drillId": "il10_s3_d6",
                "tierLabel": "transform",
                "branchTag": "table_coordinates",
                "errorTags": ["synonym_paraphrase", "slow_reflex"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "表格与流程图防跟丢策略与语态还原核验",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Hannah, let's check our pottery kiln flowchart before the lab induction. Step 2 on the sheet says 'Cracked tiles are discarded prior to glazing'.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Right — in the recording, the workshop technician actually says 'Our apprentices pull any cracked tiles off the belt before glazing starts', which means the same thing in active voice.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "And on the firing temperature table, I missed the Terracotta row because I was still checking how to spell 'porcelain' on the row above!",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Next time, jot down the opening syllable only and jump straight down the moment you hear the row heading 'Terracotta'.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il10_s3_d6_q1",
                            "How does the technician express the passive flowchart step 'Cracked tiles are discarded prior to glazing'?",
                            "Using an active clause where apprentices remove cracked tiles before glazing",
                            [
                                ("Repeating the exact passive sentence word for word from the printed chart", "口语对话极少逐字照念卷面书面被动句，技师实际改用了主动句与短语动词 pull... off。", "synonym_paraphrase"),
                                ("Explaining that cracked tiles are repaired after the glazing stage finishes", "时间介词 before glazing 与卷面 prior to glazing 一致，并非上釉完成后再修补。", "listening_distractor"),
                                ("Stating that optical cameras automatically crush every cracked tile on sight", "对话明确说明是由学徒工（apprentices）把裂纹砖拣出传送带，而非光学相机自动粉碎。", "listening_distractor"),
                            ],
                            "流程图书面被动 Cracked tiles are discarded prior to glazing 在原音口语中常翻转为主动句 apprentices pull any cracked tiles off... before glazing starts。",
                        ),
                        make_mcq_question(
                            "il10_s3_d6_q2",
                            "What recovery tactic does Hannah recommend when a difficult spelling slows you down on a table?",
                            "Jot a short word stem and jump rows as soon as the next row header sounds",
                            [
                                ("Finish verifying every vowel of the hard word before looking at the next row", "恋战死磕前一个长词的元音拼写正是导致男生彻底漏听 Terracotta 整行数据的根源。", "slow_reflex"),
                                ("Leave the difficult blank completely empty without jotting any phonetic clue", "连前四个字母速记线索都不留会导致音频结束后的检查期完全想不起刚才听到了什么词。", "slow_reflex"),
                                ("Read the table vertically column by column instead of following question numbers", "按列竖读违背了音频顺着题号横向逐行推进的播报顺序，更容易跟丢定位。", "listening_distractor"),
                            ],
                            "先记四字母速记词根（porc-），一听到下一行左列报幕词 Terracotta 立即跳行，停顿期再补全拼写。",
                        ),
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il10_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "table_coordinates",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.2", "sourceDrillIndex": 5},
                "errorTags": ["silent_letter", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 1/2 社区手工坊周末报名表真音频横纵坐标通关验（L4.2 cue #5）",
                    "variant": "table",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Hello, Community Craft Studios. Are you calling to register for our autumn weekend workshops?",
                        },
                        {
                            "speaker": "B",
                            "text": "Yes, please! I'm comparing the Weekend Pottery and Timber Carving rows on your website table. Is there an upfront fee for Pottery?",
                        },
                        {
                            "speaker": "A",
                            "text": "Tuition itself is covered by council grants, though Pottery learners must pay a refundable deposit of fifteen pounds for locker keys.",
                        },
                        {
                            "speaker": "B",
                            "text": "Fair enough. What about Timber Carving—if I register online by Friday, do I need to bring my own safety rules sheet?",
                        },
                        {
                            "speaker": "A",
                            "text": "No need; everyone who books online collects a printed safety brochure at the studio gate. Just note on the bottom row for Kiln Firing that your maximum sculpture width is 40 centimetres so pieces fit safely onto our shelves.",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Workshop | Booking Requirement | Studio Note\nWeekend Pottery | Pay a refundable ____ of £15 | Locker key issued on arrival\nTimber Carving | Register online by Friday | Collect printed safety ____ at gate\nKiln Firing | Check sculpture dimensions | Maximum width allowed: ____ cm",
                    "answers": [["deposit"], ["brochure"], ["40", "forty"]],
                    "explanation": "真精灵图 L4.2 cue #5 横向借左列专名跳行：① Weekend Pottery 行抓单数名词 deposit；② Timber Carving 行抓门口领取的 brochure；③ Kiln Firing 底行空后已印 cm，直接填 40。",
                },
            },
            {
                "drillId": "il10_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "flowchart_signposts",
                "errorTags": ["synonym_paraphrase", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 3 约克郡毛纺厂天然植物染料回收流程图",
                    "variant": "flowchart",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Thomas, let's trace the three water-recovery steps from our visit to the Yorkshire woollen mill.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Sure. In Step 1, warm dye water leaves the vats and flows across mesh screens that trap loose woollen threads.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Right, and in the subsequent stage, engineers pump the liquid through beds of crushed charcoal to absorb remaining pigment.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Then, prior to returning to the dyeing vats, the clear water passes under ultraviolet lamps inside a steel tank for sterilisation.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Step 1: Mesh screens catch loose woollen ____ leaving the dye vats.\n↓\nStep 2: Liquid passes through crushed ____ beds to remove pigment.\n↓\nStep 3: Prior to reuse, UV lamps sterilise clean water inside a steel ____.",
                    "answers": [["threads"], ["charcoal"], ["tank"]],
                    "explanation": "三步工序还原：① catch 对齐 trap，填复数名词 threads；② 顺 in the subsequent stage 抓 crushed 后的不可数吸附材料 charcoal；③ 顺 prior to 抓 a steel 后的单数容器名词 tank。",
                },
            },
            {
                "drillId": "il10_s4_d3",
                "tierLabel": "transfer",
                "branchTag": "outline_recovery",
                "errorTags": ["listening_wordlimit", "listening_distractor"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2 市政海事档案馆公众开放日参观大纲",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to the City Maritime Archive open day. Starting with Reading Room Rules on your handout: pens are banned near eighteenth-century charts, so please use only a graphite pencil at the desks.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Moving down to Conservation Lab Demonstrations: at two-thirty, bookbinders will show how torn ship logbooks are repaired using Japanese tissue paper, and tickets for the rooftop lighthouse view cost 6 pounds.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Maritime Archive Open Day\n• Reading Room Rules: Write notes using a graphite ____ only\n• Conservation Lab (2:30 p.m.): Repairing torn ship ____ with tissue paper\n• Rooftop Lighthouse View: Entry ticket costs £ ____",
                    "answers": [["pencil"], ["logbooks"], ["6", "six"]],
                    "explanation": "大纲三标题节奏锁位：① 排除被禁的 pens，抓 graphite 后的单数名词 pencil；② Moving down to 切入修复室，抓 torn ship 后的复数名词 logbooks；③ 顶楼门票空前已印 £，仅填 6。",
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il10_1",
                "cardType": "rule",
                "ruleTitleZh": "表格与大纲双坐标铁律：顶行表头锁词性量纲，左列已知专名作跳行报幕铃",
                "coreFormula": "横表头定词性/单位（空前空后已有 £/cm/Street 绝不重抄）+ 左列专名响起 0.5 秒断尾跳行",
                "pitfallSummaryZh": "严禁按列竖读表格，也严禁为纠结上一空拼写错失下一行左列报幕锚点。",
                "remediationRoute": {
                    "unitId": "IL10",
                    "atomId": "atom:ielts:listening_il10",
                    "stageIndex": 2,
                    "sliceId": "il10_sl1_table_coordinates",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL10&stage=2",
                    "labelZh": "回看 IL10 表格双坐标与断尾自救法则",
                },
                "variants": [
                    make_variant(
                        "il10_dep1_v1",
                        "表格列标题为 'Maximum Parcel Weight'，格内印有 '____ kg'，录音说：'Express vans take boxes up to 25 kilograms, within a 60-centimetre length.' 应填？",
                        "25",
                        [
                            ("25 kg", "重复抄写了空格右侧已经印好的重量单位缩写 kg。", "listening_wordlimit"),
                            ("60", "未核对列标题“最大包裹重量”，误填了同句后半段的包裹长度 60 厘米。", "listening_distractor"),
                            ("25 kilograms", "无视空后已印的 kg 再次拼写完整英文单位，造成语义重复与字数风险。", "listening_wordlimit"),
                        ],
                        "列标题锁定重量（过滤长度 60），且空后已印单位 kg，故只填纯数字 25。",
                        speak_text="Express vans take boxes up to twenty-five kilograms, within a sixty-centimetre length.",
                        example_sentence="Standard courier parcels must not exceed 25 kilograms.",
                        example_zh="标准快递包裹重量不得超过 25 千克。",
                    ),
                    make_variant(
                        "il10_dep1_v2",
                        "表格格内印有 'Collect printed welcome ______'，录音说：'Delegates pick up a printed welcome brochure by the lift.' 正确填法是？",
                        "brochure",
                        [
                            ("welcome brochure", "重复抄写了横线前方已经印出的定语词 welcome。", "listening_wordlimit"),
                            ("broshure", "受 /ʃ/ 读音误导把法语借词中的字母组合 ch 错拼成了 sh。", "vowel_order"),
                            ("lift", "抓错句尾方位参照词电梯，偏离了 collect 支配的印刷物品宾语。", "listening_distractor"),
                        ],
                        "空前已印 printed welcome，只需精准填入单数名词 brochure（牢记 ch 发 /ʃ/）。",
                        speak_text="Delegates pick up a printed welcome brochure by the lift.",
                        example_sentence="Every delegate receives a printed welcome brochure on arrival.",
                        example_zh="每位代表抵达时都会领到一份印制的欢迎手册。",
                    ),
                    make_variant(
                        "il10_dep1_v3",
                        "大纲笔记上一空 'ceramics' 你只写出 'ceram-' 时，主讲人突然说 'Turning now to Packaging Standards'，最佳自救动作是？",
                        "保留速记立即跳入新段落抓下一空，播完再补齐拼写",
                        [
                            ("停在上一行反复默念把 ceramics 后三个字母补齐再往下看", "停顿补字母的几秒钟内主讲人往往已念完新段落的第一处答案词。", "slow_reflex"),
                            ("用橡皮擦掉 ceram- 重写一遍工整字迹以免自己待会儿认不出", "实时音频播报期间动用橡皮擦字是造成连环漏听的头号诱因。", "slow_reflex"),
                            ("直接放弃后面整个 Packaging Standards 段落专心检查前两题", "主动放弃后续尚未播报的多道题目会直接断送整组保底分。", "slow_reflex"),
                        ],
                        "速记词根留痕 + 听见新标题路标 0.5 秒强制跳行，是结构化填空永不崩盘的黄金纪律。",
                        speak_text="Turning now to Packaging Standards, every crate requires moisture-proof lining.",
                        example_sentence="Turning now to packaging standards, fragile jars require recycled cardboard dividers.",
                        example_zh="接下来看包装标准，易碎罐体需要使用再生硬纸板隔板。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il10_2",
                "cardType": "rule",
                "ruleTitleZh": "流程图箭头节奏铁律：抓准 Once / Subsequent / Prior to 路标，把口语主动宾语填入卷面被动槽",
                "coreFormula": "Audio: [Workers/Jets] + Verb + [Target Noun] -> Chart: [Target Noun] is + Paraphrased Past Participle",
                "pitfallSummaryZh": "切勿死等卷面印出的书面被动动词（如 is extracted / are discarded）；原音常换用口语主动动词（pull out / eject），唯有核心名词原词不变！",
                "remediationRoute": {
                    "unitId": "IL10",
                    "atomId": "atom:ielts:listening_il10",
                    "stageIndex": 2,
                    "sliceId": "il10_sl2_flowchart_signposts",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL10&stage=2",
                    "labelZh": "回看 IL10 流程图推进路标与语态转换",
                },
                "variants": [
                    make_variant(
                        "il10_dep2_v1",
                        "流程图印有 'Step 2: Granules pass through a magnetic ______ to extract steel lids.'，录音说：'In the subsequent stage, a rotating magnetic filter pulls out steel lids.' 应填？",
                        "filter",
                        [
                            ("rotating", "误填了形容词修饰语，导致冠词 a magnetic 后缺少核心单数器械名词。", "listening_distractor"),
                            ("pulls", "被录音口语主动谓语 pulls out 干扰，未看清该动作已对应卷面 to extract。", "synonym_paraphrase"),
                            ("magnetic filter", "重复抄写了空格前已印出的形容词 magnetic，违反 ONE WORD ONLY 字数红线。", "listening_wordlimit"),
                        ],
                        "顺 in the subsequent stage 锁死 Step 2，pulls out 对齐 extract，填入 magnetic 修饰的单数名词 filter。",
                        speak_text="In the subsequent stage, a rotating magnetic filter pulls out steel lids.",
                        example_sentence="Crushed glass passes through a magnetic filter to remove metal fragments.",
                        example_zh="碎玻璃通过磁性过滤器以去除金属碎屑。",
                    ),
                    make_variant(
                        "il10_dep2_v2",
                        "流程图印有 'Step 4: Clean bottles are dried prior to cardboard ______.'，录音说：'Finally, warm air dries the bottles before cardboard packaging.' 应填？",
                        "packaging",
                        [
                            ("packing", "凭模糊印象漏掉了词中 -ag- 音节，未忠实还原原音三音节工序名词。", "vowel_order"),
                            ("before", "把与 prior to 同义替换的时间介词当成了名词答案填入。", "synonym_paraphrase"),
                            ("bottles", "重复抓了已在句首作被动主语的旧信息词 bottles。", "listening_distractor"),
                        ],
                        "before 对齐卷面 prior to，紧随定语 cardboard 抓取原音工序名词 packaging。",
                        speak_text="Finally, warm air dries the bottles before cardboard packaging.",
                        example_sentence="Excess moisture is removed prior to cardboard packaging and dispatch.",
                        example_zh="在进行硬纸板包装与发运前需先去除水分。",
                    ),
                    make_variant(
                        "il10_dep2_v3",
                        "录音说：'Once the clay cools, technicians glaze the tiles during the ______ stage.'（紧接着的下一阶段），横线处高阶路标形容词拼写是？",
                        "subsequent",
                        [
                            ("subsequant", "把词尾形容词后缀 -ent 中的元音字母 e 误拼成了 a。", "vowel_order"),
                            ("subsiquent", "把前缀 sub- 后词根首音节的元音 e 误拼成了 i。", "vowel_order"),
                            ("consequent", "混淆了表示时间顺序“随后的”（subsequent）与表示因果“随之发生的”（consequent）。", "listening_distractor"),
                        ],
                        "表示工序紧随其后的三音节形容词由 sub + sequ + ent 构成 -> subsequent。",
                        speak_text="Once the clay cools, technicians glaze the tiles during the subsequent stage.",
                        example_sentence="Inspection takes place during the subsequent stage of assembly.",
                        example_zh="质检在随后的组装阶段进行。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL11 — 听力同义转换核心密码：词汇换装、口语长句释义与语态极性翻转（对齐 L4.3 · 纯内联原音）
# =============================================================================
UNIT_IL11: Dict[str, Any] = {
    "unitId": "IL11",
    "atomId": "atom:ielts:listening_il11",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 11,
    "code": "IL11",
    "titleZh": "听力同义转换核心密码：词汇换装、口语长句释义与语态极性翻转",
    "subtitleZh": "戒掉死等卷面原词：打通书面浓缩词 ⇄ 口语大白话长句释义、主动变被动及禁止/豁免极性动词三大通道",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.3"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么眼睛死盯题干上的 'due to a lack of ____'，整段录音播完却连一个 lack 的影子都没听见？",
        "scenarioContextZh": "听力卷面题干追求书面浓缩，而耳机里是活生生的口语对话——考官故意用口语短语或大白话长句去“解释”卷面词，死等原词等于坐以待毙！",
        "contrastivePair": {
            "wrongSentence": "死等耳机念出 'due to a lack of' -> 错过 'owing to an unexpected shortage of certified coaches'",
            "wrongNoteZh": "把题干定位词当成逐字复读机，未能识别 lack of ⇄ shortage of 的高频同义换装。",
            "rightSentence": "Weekend classes were delayed owing to an unexpected shortage of certified swimming coaches.",
            "rightNoteZh": "审题看见 a lack of 就提前在脑海激活 shortage / scarcity / not enough 三组听觉替身，答案词应声落网。",
            "speakRightText": "Weekend classes were delayed owing to an unexpected shortage of certified swimming coaches.",
        },
        "cognitiveInsightZh": "听力同义转换有三大固定变形公式：① 书面名词/动词 ⇄ 口语同义词（lack ⇄ shortage，postpone ⇄ put back）；② 单个高冷形容词 ⇄ 一整句口语释义（mandatory ⇄ everyone has to attend）；③ 语态与极性翻转（no X allowed ⇄ prohibit X）。",
        "entryQuickCheck": make_quick_check(
            "il11_s1_qc",
            "配对题选项印着 'Attendance is mandatory for all first-year students'，耳机里最可能听到哪句口语表达？",
            "Every fresher is required to turn up without exception.",
            [
                ("First-year students may drop in whenever they have spare time.", "随意顺道参加对应 optional / voluntary，与强制必选 mandatory 极性完全相反。", "synonym_paraphrase"),
                ("Only final-year postgraduates are invited to join the session.", "参与人群被偷换成了高年级研究生，违背了 all first-year students 的主体范围。", "listening_distractor"),
                ("The induction talk was cancelled yesterday due to heavy snow.", "活动因大雪取消与是否强制全员出席毫无同义对应关系。", "listening_distractor"),
            ],
            "书面高冷词 mandatory（强制必选）在口语对话中最常被拆解为一整句大白话 required to turn up without exception。",
            speak_text="Every fresher is required to turn up without exception.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il11_sl1_lexical_paraphrase",
                "branchTag": "lexical_paraphrase",
                "badge": "转换密码 1",
                "headlineZh": "卷面浓缩词 ⇄ 原音同义词换装：审题 10 秒提前预热“听觉替身词库”",
                "explanationZh": "填空题横线前后的已知词是同义换装的重灾区：卷面印 due to a lack of ____ ⇄ 音频读 facing a shortage of ____；卷面印 maximum ____ ⇄ 音频读 up to / capped at ____；卷面印 postponed until ____ ⇄ 音频读 put back / delayed until ____；卷面印 extra charge ⇄ 音频读 additional fee / surcharge。",
                "formulaText": "lack of ⇄ shortage of | maximum ⇄ up to / capped at | postponed ⇄ put back | fee ⇄ charge",
                "contrastivePair": {
                    "wrongSentence": "只盯着卷面 'maximum of ____ participants' 等 maximum -> 漏过 'capped at twenty trainees'",
                    "wrongNoteZh": "对数量上限的口语同义动词短语 capped at / up to 毫无预警。",
                    "rightSentence": "To ensure safety on the climbing wall, each session is capped at twelve beginners.",
                    "rightNoteZh": "听见 is capped at 瞬间反应出等于卷面 maximum of，稳稳填入数字 twelve / 12。",
                    "speakRightText": "To ensure safety on the climbing wall, each session is capped at twelve beginners.",
                },
                "microCheck": make_quick_check(
                    "il11_s2_qc1",
                    "题干印有 'The harbour boat tour was postponed because of ______.'，录音说：'Organisers had to put the harbour boat tour back owing to dense fog.' 应填？",
                    "dense fog",
                    [
                        ("put back", "误把替代 postponed 的口语短语动词填进了原因介词 because of 之后的名词槽位。", "synonym_paraphrase"),
                        ("harbour boat", "重复抄写了题干主语中已经印出的定语名词，答非所问。", "listening_wordlimit"),
                        ("organisers", "抓错了主动句动作发出者，忽略了 owing to（= because of）引导的真正天气原因。", "listening_distractor"),
                    ],
                    "put... back 对齐 postponed，owing to 对齐 because of，精准锁定其后原因名词短语 dense fog。",
                    speak_text="Organisers had to put the harbour boat tour back owing to dense fog.",
                ),
            },
            {
                "sliceId": "il11_sl2_clausal_gloss",
                "branchTag": "clausal_gloss",
                "badge": "转换密码 2",
                "headlineZh": "高阶单字 ⇄ 口语长句释义：mandatory · complimentary · annual · fragile",
                "explanationZh": "与阅读“词换词”不同，听力 Part 1–3 最爱用十几个字的口语解释去对应卷面上的 1 个高级词！四大高频必背对：① mandatory / compulsory ⇄ everyone must attend, no exceptions；② complimentary ⇄ completely free of charge / on the house；③ annual ⇄ held once every twelve months；④ fragile ⇄ easily broken if dropped。",
                "formulaText": "complimentary ⇄ at no extra cost / free | annual ⇄ once a year | mandatory ⇄ compulsory for all",
                "contrastivePair": {
                    "wrongSentence": "听见 'we throw in locker hire without charging a penny' -> 不敢选 'Complimentary locker use'",
                    "wrongNoteZh": "不认识 complimentary 意为免费赠送（误以为是称赞 compliment），错失十拿九稳的同义项。",
                    "rightSentence": "Safety helmets are complimentary for beginners, whereas the ten-minute briefing is mandatory.",
                    "rightNoteZh": "区分带 i 的 complimentary（免费赠送）与 mandatory（强制必上），双向打通单字与口语释义。",
                    "speakRightText": "Safety helmets are complimentary for beginners, whereas the ten-minute briefing is mandatory.",
                },
                "microCheck": make_quick_check(
                    "il11_s2_qc2",
                    "配对选项印着 'offers complimentary refreshments on arrival'，对应耳机里的哪句原音描述？",
                    "Guests are welcomed with tea and pastries completely free of charge.",
                    [
                        ("Visitors receive warm praise from the hotel reception staff.", "混淆了形近词 complimentary（免费赠送的）与 praising / complimenting（赞美表扬）。", "vowel_order"),
                        ("Guests can purchase hot drinks and snacks from a lobby machine.", "需要掏钱从自动售货机购买（purchase）与免费提供截然相反。", "synonym_paraphrase"),
                        ("Refreshments are restricted strictly to conference speakers.", "仅限演讲嘉宾享用偷换了范围，且未体现免费赠送的核心语义。", "listening_distractor"),
                    ],
                    "complimentary refreshments = 免费茶点，精准对应 tea and pastries completely free of charge。",
                    speak_text="Guests are welcomed with tea and pastries completely free of charge.",
                ),
            },
            {
                "sliceId": "il11_sl3_voice_polarity",
                "branchTag": "voice_polarity_shift",
                "badge": "转换密码 3",
                "headlineZh": "语态翻转与否定极性压缩：主动⇄被动 + Strictly no X ⇄ prohibit / waive X",
                "explanationZh": "最后两类句法级变形：① 主动变被动（录音说 Builders are refurbishing the changing rooms ⇄ 卷面印 Changing rooms are being renovated）；② 显性 no/not 压缩进隐性极性动词（卷面印 Strictly no ____ by the pool ⇄ 录音说 Club rules strictly prohibit glass bottles poolside；卷面印 No registration fee ⇄ 录音说 We waive the joining fee）。",
                "formulaText": "Strictly no [X] ⇄ prohibit / ban [X] | without paying [X] ⇄ waive [X] | Builders refurbish X ⇄ X is renovated",
                "contrastivePair": {
                    "wrongSentence": "题干印 'Strictly no ____ near the water' -> 听到 'prohibit glass bottles' 后写了 'no glass'",
                    "wrongNoteZh": "没听懂 prohibit 本身已包含题干里的否定词 no，重复写 no 造成双重否定逻辑反转！",
                    "rightSentence": "Poolside regulations strictly prohibit glass bottles while crews refurbish the changing rooms.",
                    "rightNoteZh": "prohibit 吃掉题干已印的 no，只把纯粹受禁名词 glass bottles 填入空格。",
                    "speakRightText": "Poolside regulations strictly prohibit glass bottles while crews refurbish the changing rooms.",
                },
                "microCheck": make_quick_check(
                    "il11_s2_qc3",
                    "在 ONE WORD ONLY 要求下，题干印有 'Strictly no ______ inside the rare-book room'，录音说：'Library rules strictly prohibit food inside the rare-book room.' 应填？",
                    "food",
                    [
                        ("no food", "题干横线前已印有否定词 no，再次抄写 no 会造成超字数且构成双重否定语病。", "listening_wordlimit"),
                        ("prohibit", "误把替代题干 Strictly no 的及物动词填进了受禁物品名词槽位。", "synonym_paraphrase"),
                        ("books", "抓错了后半句介词短语中的地点修饰词，古籍阅览室不可能禁止书籍入内。", "listening_distractor"),
                    ],
                    "动词 prohibit 已完整对冲卷面的 Strictly no，在 ONE WORD ONLY 下仅填受禁名词原词 food。",
                    speak_text="Library rules strictly prohibit food inside the rare-book room.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il11_we_climbing_centre_paraphrase",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 2 室内攀岩馆新会员须知：三类同义转换同场拆解慢镜头",
            "questionTypeLabel": "Note Completion (ONE WORD ONLY)",
            "contextPassageOrTranscript": "Manager: Welcome to Summit Indoor Climbing Centre! Let's run through three key points on your newcomer sheet.\nVisitor: Thanks! First, I noticed Tuesday evening taster classes were moved to next week — was the main wall closed?\nManager: Actually, the wall itself isn't closed; we've had to put Tuesday sessions back owing to a sudden shortage of qualified instructors.\nVisitor: Understood. Do first-time climbers have to pay extra to hire chalk bags and harnesses?\nManager: Well, harnesses cost three pounds, whereas chalk bags are completely free of charge on your opening visit. Just bear in mind that safety rules strictly prohibit loose jewellery on the climbing mats while contractors refurbish our upstairs lockers.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Welcome to Summit Indoor Climbing Centre! Let's run through three key points on your newcomer sheet.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Thanks! First, I noticed Tuesday evening taster classes were moved to next week — was the main wall closed?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Actually, the wall itself isn't closed; we've had to put Tuesday sessions back owing to a sudden shortage of qualified instructors.",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Understood. Do first-time climbers have to pay extra to hire chalk bags and harnesses?",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "Well, harnesses cost three pounds, whereas chalk bags are completely free of charge on your opening visit. Just bear in mind that safety rules strictly prohibit loose jewellery on the climbing mats while contractors refurbish our upstairs lockers.",
                    "accent": "en-GB",
                    "gender": "female",
                },
            ],
            "questionStem": "Climbing Centre Notes — Tuesday classes postponed due to a lack of (1) ____ | Complimentary equipment on first visit: chalk (2) ____ | Strictly no loose (3) ____ allowed on climbing mats",
            "answerSummaryZh": "(1) instructors（顺延原因对应缺乏持证教练）；(2) bags（首次零费用释义对齐 Complimentary，题干已印 chalk）；(3) jewellery（禁止动词极性压缩对齐 Strictly no... allowed，英式拼写 jewellery）。",
            "steps": [
                {
                    "stepId": "il11_we_st1",
                    "stepBadge": "第 1 步 · 激活替身雷达并盲听初判",
                    "instructionZh": "先扫读题干三处浓缩词（因缺乏而推迟、首次免费装备、严禁松散物品），点击播放键盲听全段攀岩馆介绍，完成下方盲听初判后再进入同义拆解。",
                    "focusHighlights": [
                        {"text": "postponed due to a lack of", "role": "signal", "label": "预热短缺类替身"},
                        {"text": "Complimentary equipment", "role": "signal", "label": "预热免费口语释义"},
                        {"text": "Strictly no loose", "role": "signal", "label": "预热禁止类动词"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il11_we_st1_qc",
                        "盲听攀岩馆说明后，店长对周二课改期与首次装备收费给出了什么实情？",
                        "岩壁完好，改期因教练突发短缺；安全带三镑而镁粉袋免费",
                        [
                            ("主岩壁随楼上储物柜一同翻修致改期；两件装备对新客全免费", "店长首句即澄清岩壁完好，翻修的是楼上储物柜，且安全带收三镑。", "listening_distractor"),
                            ("因报名新手不足取消周二课；免费借安全带但须自购镁粉袋", "短缺的是持证教练而非学员，且两件装备的收费与免费关系被颠倒。", "synonym_paraphrase"),
                            ("周二体验课照常开班未推迟；允许戴松散首饰踏上底层攀岩垫", "周二课已顺延至下周，且安全规章严禁戴松散首饰进入攀岩垫区。", "listening_distractor"),
                        ],
                        "排除岩壁关闭猜测，锁定教练短缺顺延、镁粉袋首次免费与禁戴松散首饰。",
                    ),
                },
                {
                    "stepId": "il11_we_st2",
                    "stepBadge": "第 2 步 · 盲听抓口语释义后的真名词",
                    "instructionZh": "重听三处同义换装：被改写的是题干外围结构（推迟/缺乏、免费提供、严禁携带），真正填入横线的依然是录音里紧跟在替身结构后的原词名词。",
                    "focusHighlights": [
                        {"text": "on climbing mats", "role": "object", "label": "垫区空间边界"},
                    ],
                },
                {
                    "stepId": "il11_we_st3",
                    "stepBadge": "第 3 步 · 排除收费干扰项并快检",
                    "instructionZh": "核查第 (2) 空是否剔除了需付三英镑租金的安全带，并完成第 (3) 空极性翻转拼写快检。",
                    "eliminatedDistractors": [
                        {"label": "harnesses", "trapTypeZh": "收费装备并列干扰", "reasonZh": "安全带需支付三英镑租金，不属于首次到访分文不收的免费项目。"},
                        {"label": "lockers", "trapTypeZh": "句尾施工背景名词", "reasonZh": "楼上储物柜是承包商正在翻新的设施，并非攀岩垫上严禁佩戴的松散物品。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il11_we_st3_qc",
                        "根据盲听到的店长说明，题干第 (3) 空 'Strictly no loose ____ allowed on climbing mats' 应填入哪个英式标准拼写词？",
                        "jewellery",
                        [
                            ("lockers", "储物柜是句尾从句中正在翻修的楼上设施，并非禁止带入软垫区的随身物。", "listening_distractor"),
                            ("no jewellery", "重复写入否定词 no，忽略了题干横线前已印有 Strictly no 且字数限填一词。", "listening_wordlimit"),
                            ("harnesses", "安全带是攀岩必备付费租借护具，绝不可能是垫区严禁佩戴的违禁品。", "listening_distractor"),
                        ],
                        "录音中的“严格禁止”动词直接对冲卷面的 Strictly no... allowed，英式“珠宝首饰”拼为双 l 加 ery -> jewellery。",
                    ),
                },
                {
                    "stepId": "il11_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词建立双向词表",
                    "instructionZh": "对照完整台词，把三处“卷面高冷词 vs 耳机大白话”一一连线，确认答案词本身 100% 源自录音原词。",
                    "focusHighlights": [
                        {"text": "sudden shortage of qualified instructors", "role": "object", "label": "lack of同义原词链"},
                        {"text": "completely free of charge", "role": "verb", "label": "Complimentary口语释义"},
                        {"text": "strictly prohibit loose jewellery", "role": "verb", "label": "Strictly no极性翻转"},
                    ],
                    "takeawayRuleZh": "听力填空铁律：题干外围结构必换马甲（同义改写），但填入横线的那个答案词 100% 是录音原词不需自己编造！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il11_s3_d1",
                "tierLabel": "locate",
                "branchTag": "clausal_gloss",
                "errorTags": ["synonym_paraphrase", "vowel_order"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "重音与形近辨音：第一空为首音节重读的四音节“强制必选”形容词；第二空主重音落在第三音节（注意中间字母是 i 而非 e，表示免费赠送）。",
                    "speakText": "Safety induction is mandatory for new climbers, and lockers are complimentary during your first visit.",
                    "template": "Safety induction is ____ for new climbers, and lockers are ____ during your first visit.",
                    "expectedWords": ["mandatory", "complimentary"],
                },
            },
            {
                "drillId": "il11_s3_d2",
                "tierLabel": "locate",
                "branchTag": "lexical_paraphrase",
                "errorTags": ["synonym_paraphrase"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "同义槽位预判：空前有 an unexpected、空后接 of 加复数名词，对应卷面常见 a lack of 结构，听音抓取表示“短缺、不足”的单数名词。",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Why did the leisure centre push Saturday's junior swimming lessons back to April?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Weekend classes were delayed owing to an unexpected shortage of certified swimming coaches.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "speakText": "Weekend classes were delayed owing to an unexpected shortage of certified swimming coaches.",
                    "contextBefore": "Weekend classes were delayed owing to an unexpected ",
                    "contextAfter": " of certified swimming coaches.",
                    "answers": ["shortage"],
                },
            },
            {
                "drillId": "il11_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "voice_polarity_shift",
                "errorTags": ["synonym_paraphrase", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2 市政恒温泳池翻新期场馆告示填空（语态与极性翻转）",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Good morning, swimmers. Please note two temporary rules at Victoria Pool this month while builders refurbish our east sauna.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Can parents still bring takeaway coffee cups onto the spectator benches?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "Poolside hygiene rules strictly prohibit hot drinks near the lanes, though we waive the padlock hire fee for all morning lane swimmers.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Victoria Pool Notice\n• Facility currently being renovated: east ____\n• Strictly no hot ____ near swimming lanes\n• No hire fee charged for locker ____ during morning sessions",
                    "answers": [["sauna"], ["drinks"], ["padlock"]],
                    "explanation": "三连语态极性转换：① 主动 builders refurbish our east sauna 变被动 being renovated -> sauna；② prohibit hot drinks 变 Strictly no hot ____ -> drinks；③ waive the padlock hire fee 变 No hire fee charged for locker ____ -> padlock。",
                },
            },
            {
                "drillId": "il11_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "clausal_gloss",
                "errorTags": ["synonym_paraphrase", "listening_distractor"],
                "drill": {
                    "kind": "matching",
                    "title": "Part 3 城市规划系必读书单口语评价配对（长句释义换血）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Clara, have you checked the three urban-planning texts on Dr Grant's seminar list yet?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Yes! I began with Civic Transit History. The tramway photos look impressive, yet virtually every population chart stops in 1995 and badly needs revising.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Good warning. I read Green Belt Law Guide last night and loved how it skips dense legal jargon — someone with zero legal background can follow every chapter effortlessly.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Brilliant. And what about Harbour Housing Casebook?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "Dr Grant said chapters one and two are compulsory before Friday's workshop — nobody is excused from reading those opening pages, though the appendix is optional.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "items": [
                        "Civic Transit History",
                        "Green Belt Law Guide",
                        "Harbour Housing Casebook",
                    ],
                    "options": [
                        "is accessible to newcomers without specialist background",
                        "has been withdrawn permanently from the campus bookshop",
                        "contains outdated statistics that require updating",
                        "includes opening chapters that are mandatory for all students",
                        "focuses almost exclusively on nineteenth-century railway law",
                    ],
                    "answer": [2, 0, 3],
                    "explanation": "题干书名原词报幕，选项高度浓缩释义：① Civic Transit History 的 stops in 1995 and badly needs revising 对应统计过时需更新（索引 2）；② Green Belt Law Guide 的 skips dense legal jargon... zero legal background 对应新手易懂（索引 0）；③ Harbour Housing Casebook 的 compulsory... nobody is excused 对应开篇章节全员必读（索引 3）。",
                },
            },
            {
                "drillId": "il11_s3_d5",
                "tierLabel": "transform",
                "branchTag": "lexical_paraphrase",
                "errorTags": ["synonym_paraphrase", "listening_wordlimit"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2 皇家植物学会年度会员权益对照表（口语释义还原）",
                    "variant": "table",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "If you enjoy our glasshouses, consider joining the Botanical Society. Let's compare the three perks on your leaflet.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "First, once each calendar year in May, members receive a thick illustrated seed catalogue in the post. Second, when you bring guests to our summer lectures, up to four friends can enter on your pass. Third, if wet weather forces us to put an outdoor tree walk back, we text you a new Sunday date straight away.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD AND/OR A NUMBER",
                    "template": "Membership Tier Perk | Details Provided\nAnnual postal gift | Illustrated seed ____ sent each May\nSummer lecture guests | Maximum of ____ friends per pass\nPostponed outdoor walks | Instant ____ alert with rescheduled date",
                    "answers": [["catalogue"], ["4", "four"], ["text"]],
                    "explanation": "左列浓缩词与原音口语精准对位：① once each calendar year 对齐 Annual，填英式拼写 catalogue；② up to four 对齐 Maximum of，填 4；③ put... back 对齐 Postponed，we text you 中的动词转化为名词定语 text alert -> text。",
                },
            },
            {
                "drillId": "il11_s3_d6",
                "tierLabel": "transform",
                "branchTag": "voice_polarity_shift",
                "errorTags": ["synonym_paraphrase", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "豁免动词 waive 与被动翻新句法转换快检",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Are university alumni charged the usual thirty-pound joining fee at the campus rowing boatyard?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Normally yes, though during September enrolment week the club waives the thirty-pound joining fee completely while carpenters reinforce the timber landing stage.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il11_s3_d6_q1",
                            "What benefit is available to alumni who join the rowing club during September enrolment week?",
                            "They are exempted from paying the standard registration charge.",
                            [
                                ("They receive a thirty-pound cash voucher for rowing clothing.", "waives the thirty-pound joining fee 意为免收 30 英镑入会费，并非倒发 30 英镑服装代金券。", "synonym_paraphrase"),
                                ("They gain exclusive private access to the timber landing stage.", "木制码头目前正由木匠加固整修，并非向校友提供私人专属使用权。", "listening_distractor"),
                                ("They pay double the normal fee to fund boatyard carpentry.", "费用在九月迎新周是被全额免除（waives... completely），与加倍收费极性完全相反。", "synonym_paraphrase"),
                            ],
                            "waives the thirty-pound joining fee completely 同义改写为 exempted from paying the standard registration charge。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il11_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "lexical_paraphrase",
                "errorTags": ["synonym_paraphrase", "plural_omission"],
                "drill": {
                    "kind": "gap_completion",
                    "title": "Part 2 百年市政剧院志愿者上岗须知综合填空",
                    "variant": "note",
                    "source": "listening",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to the Grand Theatre usher team! Before Saturday's matinee, please note three house rules.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "First, attending Thursday's twenty-minute fire drill is compulsory for every volunteer without exception. Second, during intervals you can collect a programme booklet free of charge from the cloakroom counter. Third, auditorium rules strictly prohibit flash cameras once the stage curtain rises.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "wordLimit": "ONE WORD ONLY",
                    "template": "Grand Theatre Usher Briefing\n• Mandatory Thursday training: 20-minute ____ drill\n• Complimentary item at cloakroom: printed ____ booklet\n• Strictly no flash ____ after curtain rises",
                    "answers": [["fire"], ["programme"], ["cameras"]],
                    "explanation": "三处核心换装一次通关：① compulsory... without exception 对齐 Mandatory -> fire；② free of charge 对齐 Complimentary -> 英式拼写 programme；③ strictly prohibit 对齐 Strictly no -> 复数名词 cameras。",
                },
            },
            {
                "drillId": "il11_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "clausal_gloss",
                "errorTags": ["synonym_paraphrase", "subject_reversal"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 海岸盐沼生态毕业论文辅导同义深层破译",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Dr Evans, our salt-marsh drone mapping was put back by two weeks because coastal gale warnings grounded our flights.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Safety comes first, Marcus. Fortunately, the regional harbour board has just agreed to share their archival tide records with your team without charging a penny.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "That saves half our fieldwork grant! Shall we include fragile glass sample jars in our marsh backpacks?",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "Glass jars shatter far too easily on slippery rocks — switch to lightweight aluminium tubes instead.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il11_s4_d2_q1",
                            "How has the regional harbour board assisted Marcus's dissertation project?",
                            "By providing complimentary access to historical tidal datasets",
                            [
                                ("By lending the students wind-resistant coastal survey drones", "无人机因大风警报停飞是延误背景，港务局提供的是潮汐档案而非抗风无人机。", "listening_distractor"),
                                ("By doubling the university department's fieldwork travel grant", "免费共享数据只是帮学生省下了一半原有经费，并非港务局出资将院系经费翻倍。", "tfng_overinference"),
                                ("By postponing harbour shipping traffic for two full weeks", "推迟两周（put back by two weeks）的是学生自己的无人机航测，主体切勿张冠李戴。", "subject_reversal"),
                            ],
                            "share their archival tide records... without charging a penny 精准改写为 providing complimentary access to historical tidal datasets。",
                        ),
                        make_mcq_question(
                            "il11_s4_d2_q2",
                            "Why does Dr Evans advise against carrying glass sample jars onto the marsh?",
                            "They are overly fragile when researchers walk across wet stones.",
                            [
                                ("They react chemically with salt-marsh sediment samples.", "导师反对玻璃瓶的唯一理由是在湿滑岩石上极易摔碎（shatter far too easily），未提化学反应。", "tfng_overinference"),
                                ("Aluminium sample tubes are currently out of stock at the lab.", "导师明确指令改用轻质铝管（switch to lightweight aluminium tubes），说明铝管完全可用。", "listening_distractor"),
                                ("Harbour regulations strictly ban metal containers near water.", "被建议淘汰的是易碎玻璃罐，推荐携带的恰恰是金属铝管，极性与材质完全颠倒。", "synonym_paraphrase"),
                            ],
                            "shatter far too easily on slippery rocks 是卷面高阶词 overly fragile 的地道口语释义。",
                        ),
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il11_1",
                "cardType": "rule",
                "ruleTitleZh": "单字⇄长句释义铁律：mandatory=全员必到、complimentary=免费提供、annual=一年一度、fragile=极易摔碎",
                "coreFormula": "mandatory ⇄ required without exception | complimentary ⇄ free of charge | lack of ⇄ shortage of",
                "pitfallSummaryZh": "注意带 i 的 complimentary 是“免费赠送”，带 e 的 complementary 是“互补的”；填空题题干必改写，但填进空格的必是原词！",
                "remediationRoute": {
                    "unitId": "IL11",
                    "atomId": "atom:ielts:listening_il11",
                    "stageIndex": 2,
                    "sliceId": "il11_sl2_clausal_gloss",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL11&stage=2",
                    "labelZh": "回看 IL11 高阶形容词与口语长句释义切片",
                },
                "variants": [
                    make_variant(
                        "il11_dep1_v1",
                        "配对选项印着 'provides a complimentary shuttle from the rail station'，耳机里对应的同义口语是？",
                        "Passengers can ride our station minibus without paying a penny.",
                        [
                            ("Passengers frequently praise the punctuality of our minibus drivers.", "把表示免费赠送的 complimentary 误当成了表示夸奖称赞的 praising。", "vowel_order"),
                            ("Travellers pay a reduced two-pound fare on the station minibus.", "收取两英镑优惠票价属于 discounted fare，并非完全免费的 complimentary。", "synonym_paraphrase"),
                            ("The station minibus runs exclusively on public bank holidays.", "限定仅在银行公休日发车与是否免费提供接驳服务毫无关联。", "listening_distractor"),
                        ],
                        "complimentary shuttle 意为免费接驳班车，对应 without paying a penny。",
                        speak_text="Passengers can ride our station minibus without paying a penny.",
                        example_sentence="Hotel guests enjoy complimentary access to the heated indoor pool.",
                        example_zh="住店宾客享有室内恒温泳池的免费使用权。",
                    ),
                    make_variant(
                        "il11_dep1_v2",
                        "题干印有 'Repairs were delayed owing to a lack of ______.'，录音说：'We put repairs back due to a severe shortage of roof tiles.' 应填？",
                        "roof tiles",
                        [
                            ("shortage", "误把替代题干 lack 的同义名词再次填入，导致出现 a lack of shortage 语义重复。", "synonym_paraphrase"),
                            ("put back", "误把对应 delayed 的短语动词填进了介词 of 之后的名词槽位。", "synonym_paraphrase"),
                            ("repairs", "重复抄写了句首主语已印出的已知词 repairs。", "listening_wordlimit"),
                        ],
                        "put... back 对齐 delayed，shortage of 对齐 lack of，锁定真正短缺的物料原词 roof tiles。",
                        speak_text="We put repairs back due to a severe shortage of roof tiles.",
                        example_sentence="Train services were reduced owing to a temporary staff shortage.",
                        example_zh="由于临时人手短缺，列车班次有所缩减。",
                    ),
                    make_variant(
                        "il11_dep1_v3",
                        "录音说：'Every single lab user must complete the laser briefing — nobody is excused.'，对应卷面哪个浓缩形容词？",
                        "mandatory",
                        [
                            ("voluntary", "自愿选修（voluntary）与全员必须完成、无人可豁免的极性截然相反。", "synonym_paraphrase"),
                            ("temporary", "临时暂行（temporary）描述的是时间长短，并未体现强制出席义务。", "listening_distractor"),
                            ("preliminary", "初步预备（preliminary）仅表示先后阶段，不含无人可免修的强制约束力。", "listening_distractor"),
                        ],
                        "Every single user must complete... nobody is excused 是 mandatory / compulsory 的经典口语长句释义。",
                        speak_text="Every single lab user must complete the laser briefing; nobody is excused.",
                        example_sentence="Wearing protective goggles is mandatory inside the chemistry laboratory.",
                        example_zh="在化学实验室内佩戴护目镜是强制要求。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il11_2",
                "cardType": "rule",
                "ruleTitleZh": "极性压缩与语态翻转铁律：prohibit 吃掉题干 no（严禁重抄 no），waive = 免收费用，主动 refurbish = 被动 renovated",
                "coreFormula": "Strictly no [X] ⇄ prohibit/ban [X] (只填X!) | No fee ⇄ waive the fee | Crews refurbish Y ⇄ Y is renovated",
                "pitfallSummaryZh": "题干横线前若已印有 no / without / free from，填入横线的词绝对禁止再带否定词，否则构成双重否定加超字数！",
                "remediationRoute": {
                    "unitId": "IL11",
                    "atomId": "atom:ielts:listening_il11",
                    "stageIndex": 2,
                    "sliceId": "il11_sl3_voice_polarity",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL11&stage=2",
                    "labelZh": "回看 IL11 语态翻转与否定极性动词切片",
                },
                "variants": [
                    make_variant(
                        "il11_dep2_v1",
                        "题干（ONE WORD ONLY）印有 'Strictly no ______ on the bowling green'，录音说：'Club bylaws strictly prohibit bicycles on the bowling green.' 应填？",
                        "bicycles",
                        [
                            ("no bicycles", "横线前已有否定词 no，多写 no 既超出一词上限又造成双重否定。", "listening_wordlimit"),
                            ("prohibit", "prohibit 已充当 Strictly no 的谓语替身，不能当作受禁名词填入。", "synonym_paraphrase"),
                            ("bylaws", "抓错了句首主语俱乐部章程，章程本身并非草坪上禁止入内的物品。", "listening_distractor"),
                        ],
                        "prohibit 完整吃掉卷面 Strictly no，横线处仅填复数受禁名词原词 bicycles。",
                        speak_text="Club bylaws strictly prohibit bicycles on the bowling green.",
                        example_sentence="Gallery regulations strictly prohibit tripods inside exhibition halls.",
                        example_zh="美术馆章程严禁在展厅内部使用三脚架。",
                    ),
                    make_variant(
                        "il11_dep2_v2",
                        "录音说：'For full-time students, we waive the twenty-pound booking deposit.' 意味着全日制学生？",
                        "无需支付常规的二十英镑预约押金",
                        [
                            ("必须提前用现金缴清二十英镑预约押金", "把豁免免除动词 waive 彻底听反成了强制征收。", "synonym_paraphrase"),
                            ("退房时只能拿回一半的预约押金退款", "waive 表示从一开始就免收该笔押金，而非事后扣留一半。", "listening_distractor"),
                            ("需要额外交二十英镑才能升级全日制席位", "与免收押金的优惠政策极性完全颠倒。", "synonym_paraphrase"),
                        ],
                        "waive the deposit / fee 是雅思听力高频极性动词，意为“豁免、免收该笔费用”。",
                        speak_text="For full-time students, we waive the twenty-pound booking deposit.",
                        example_sentence="The library waives overdue fines during examination week.",
                        example_zh="图书馆在考试周期间免收逾期罚款。",
                    ),
                    make_variant(
                        "il11_dep2_v3",
                        "题干印有 'Area closed while being renovated: the main ______'，录音说：'Visitors cannot enter while stonemasons refurbish the main courtyard.' 应填？",
                        "courtyard",
                        [
                            ("stonemasons", "误把主动句中的施工石匠当成了正在被翻修的建筑空间本身。", "subject_reversal"),
                            ("refurbish", "误把对齐 being renovated 的动词填进了定冠词加形容词 the main 后的名词槽位。", "synonym_paraphrase"),
                            ("main courtyard", "重复抄写了横线前已印出的限定词 main，违反单字边界规则。", "listening_wordlimit"),
                        ],
                        "主动句 stonemasons refurbish the main courtyard 翻转为被动 being renovated，空前已有 the main 故只填 courtyard。",
                        speak_text="Visitors cannot enter while stonemasons refurbish the main courtyard.",
                        example_sentence="The east wing remains closed while builders refurbish the skylight.",
                        example_zh="施工人员翻修天窗期间，东翼展区维持关闭。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


# =============================================================================
# IL12 — Part 2/3 单选题破局：黄金 30 秒审题与原词重现诱饵排雷（对齐 L4.4 + 4 真音频精灵图）
# =============================================================================
UNIT_IL12: Dict[str, Any] = {
    "unitId": "IL12",
    "atomId": "atom:ielts:listening_il12",
    "domain": "clinic",
    "courseGroup": "ielts_strategy_course",
    "trackScope": "ielts",
    "order": 12,
    "code": "IL12",
    "titleZh": "Part 2/3 单选题破局：黄金 30 秒审题与原词重现诱饵排雷",
    "subtitleZh": "完整绑定 stage_4/L4.4 四组真音频精灵图：30 秒剥离选项公因式、看穿原词重现毒饵与锁定双人最终共识",
    "estimatedMinutes": 20,
    "passThresholdPct": 80,
    "legacyAliases": ["L4.4"],
    "stage1Hook": {
        "misconceptionHeadlineZh": "为什么 Part 2/3 长单选题录音开播前根本读不完选项，一听见某选项原词大喜秒选却十选九错？",
        "scenarioContextZh": "单选题每组只有 30 秒读 4~5 道长题：从头逐字精读必败；而命题人更会把错误选项里的醒目名词原封不动塞进否定句或假担忧里钓你上钩！",
        "contrastivePair": {
            "wrongSentence": "听见 'ticket revenue' 与 'sonar touchscreens' 原词出现 -> 秒选含原词的 A 或 C 掉坑",
            "wrongNoteZh": "没听见前面挂着 initially feared（假担忧）与后面 ran flawlessly（零故障），成了只抓名词的盲听复读机。",
            "rightSentence": "We initially worried about ticket prices, yet the real bottleneck turned out to be insufficient parking.",
            "rightNoteZh": "淘汰 initially worried about 包装的假问题，紧抓转折词 yet 后 the real bottleneck turned out to be 的同义换装正解！",
            "speakRightText": "We initially worried about ticket prices, yet the real bottleneck turned out to be insufficient parking.",
        },
        "cognitiveInsightZh": "长单选破局三步刀法：① 读题 30 秒只划“题干限定词（MOST / NEXT / BOTH agree）+ 选项差异谓语”，跳过重复主语公因式；② 凡听见选项长词串一字不差重现，立刻警觉查前后的否定/假假设（initially feared / rather than / stayed within budget）；③ Part 3 双人讨论紧盯 immediate priority / tackle first 握手定案。",
        "entryQuickCheck": make_quick_check(
            "il12_s1_qc",
            "题干问：'What problem surprised the exhibition organisers MOST?' 录音说：'Our advert budget stayed on track, whereas visitor queues for cloakroom racks overwhelmed the lobby.' 应选？",
            "Coat storage capacity near the entrance proved far too small.",
            [
                ("Advertising expenditure rose well beyond their original budget.", "advert budget 虽是耳熟原词，但谓语 stayed on track 明确说明预算一切正常未超支。", "listening_distractor"),
                ("Ticket sales were disappointing throughout the opening fortnight.", "录音指出衣帽架前排起长龙挤满大厅，侧面印证客流火爆而非门票惨淡。", "listening_distractor"),
                ("Lobby staff went on strike during the busiest morning session.", "overwhelmed the lobby 指寄存外套的队伍挤爆门厅，与员工罢工毫无关系。", "tfng_overinference"),
            ],
            "淘汰 advert budget 原词正常项，将 queues for cloakroom racks overwhelmed the lobby 同义转换为 Coat storage capacity... proved far too small。",
            speak_text="Our advert budget stayed on track, whereas visitor queues for cloakroom racks overwhelmed the lobby.",
        ),
    },
    "stage2Mechanism": {
        "slices": [
            {
                "sliceId": "il12_sl1_stem_scope",
                "branchTag": "stem_scope_scan",
                "badge": "单选破局 1",
                "headlineZh": "黄金 30 秒极速划词法：题干锁死时间态度限定词，选项剥离公因式只划差异谓语",
                "explanationZh": "30 秒读 5 道长单选重在做减法：① 题干只圈时间、极值与主体限定（next autumn / BOTH agree）；② 跳过各选项共有的重复主语，只划各自独有的差异谓语核。",
                "formulaText": "30秒划词 = 题干 [时间/主体/极值限定] + 选项 [剥去共有名词后的差异谓语核]",
                "contrastivePair": {
                    "wrongSentence": "把 A/B/C 三个十词长选项从头到尾逐字默读翻译 -> 刚读完第2题音频已经开播",
                    "wrongNoteZh": "在无区分度的共有背景词上耗尽了宝贵的 30 秒审题窗口。",
                    "rightSentence": "Instead of printing extra posters, fixing the audio guide app is our immediate priority.",
                    "rightNoteZh": "题干圈死 immediate priority，听见 Instead of 排除印海报，直接锁定修导览软件。",
                    "speakRightText": "Instead of printing extra posters, fixing the audio guide app is our immediate priority.",
                },
                "microCheck": make_quick_check(
                    "il12_s2_qc1",
                    "审题训练：面对题干 'What change will the ferry company introduce NEXT summer?' 与三个均以 'Expanding...' 开头的长选项，黄金 30 秒最该重圈哪组词？",
                    "题干圈 NEXT summer；选项跳过 Expanding 只圈各自不同的宾语核心词",
                    [
                        ("把题干里的 the ferry company 和三个选项开头的 Expanding 全部画满下划线", "在所有选项共有的主语和相同分词上画线毫无区分度，只会造成视觉干扰。", "slow_reflex"),
                        ("只读第一题的三个选项并背诵拼写，彻底放弃提前浏览后面三道单选题", "不提前扫读后续题干会导致连题目何时切换都听不出来，造成整组跟丢。", "slow_reflex"),
                        ("忽略题干时间词 NEXT summer，只要录音里先提到哪项渡轮改造就立刻选哪项", "忽略时间限定极易误选去年已完成（last summer）的旧改造工程陷阱。", "ielts:tense_trap"),
                    ],
                    "锁死题干时间边界 NEXT summer 防老黄历，剥离选项公因式 Expanding 直取差异宾语，审题速度立提三倍。",
                    speak_text="Next summer, rather than buying larger vessels, we will introduce evening sailings to the outer islands.",
                ),
            },
            {
                "sliceId": "il12_sl2_verbatim_bait",
                "branchTag": "verbatim_bait_shield",
                "badge": "单选破局 2",
                "headlineZh": "原词重现毒饵防线：看穿 initially feared · stayed under grant · rather than 三大障眼法",
                "explanationZh": "单选题九成错项都会原词重现，常见三层包装：① 假担忧反转（initially feared X, yet...）；② 正常未超标说明（stayed well under grant）；③ 否定介词双杀（Rather than A or B）。正解必经同义改写。",
                "formulaText": "原词重现 + (initially feared / stayed within / rather than) = 必死毒饵 | 转折后同义换装 = 正解",
                "contrastivePair": {
                    "wrongSentence": "听见 'newspaper adverts' 和 'extra security' 原词连报 -> 慌忙在 A 和 B 之间猜一个",
                    "wrongNoteZh": "漏听了句首统领两者的否定排除介词短语 Rather than...，在两个死刑选项里二选一。",
                    "rightSentence": "Rather than hiring extra security, we revised our booking system into staggered arrival slots.",
                    "rightNoteZh": "Rather than 一出直接划掉保安项，把 staggered arrival slots 同义匹配为 adjusting arrival timetables。",
                    "speakRightText": "Rather than hiring extra security, we revised our booking system into staggered arrival slots.",
                },
                "microCheck": make_quick_check(
                    "il12_s2_qc2",
                    "题干问：'Why did the team move their air-quality sensors away from the bus depot?' 录音说：'The depot manager gladly signed our permit, and battery life was solid, though exhaust heat distorted our readings.' 应选？",
                    "Vehicle heat emissions interfered with measurement accuracy.",
                    [
                        ("The bus depot manager refused to grant site access permission.", "permit 原词虽出现，但谓语 gladly signed 表明许可顺利获批，与 refused 完全相反。", "listening_distractor"),
                        ("Sensor batteries drained too rapidly during cold nights.", "battery 原词虽出现，但 was solid 表明续航稳健，属于“原词+正面正常”排除项。", "listening_distractor"),
                        ("Bus drivers accidentally knocked over the roadside tripods.", "录音仅指出尾气热量扭曲了读数，从未提及公交司机撞倒三脚架。", "tfng_overinference"),
                    ],
                    "淘汰许可证已签与电池稳健两枚原词诱饵，锁定 though 后 exhaust heat distorted our readings 的同义改写。",
                    speak_text="The depot manager gladly signed our permit, and battery life was solid, though exhaust heat distorted our readings.",
                ),
            },
            {
                "sliceId": "il12_sl3_peer_consensus",
                "branchTag": "peer_veto_consensus",
                "badge": "单选破局 3",
                "headlineZh": "Part 3 学术双人单选：区分“导师延后项（can wait）”与“当下第一要务（tackle first）”",
                "explanationZh": "Part 3 优先级单选固定三拍：A 提议甲 -> B 引述导师意见延后甲（can wait until Week X）并亮出当务之急乙（tackle first） -> A 认可拍板并剔除丙（leave out altogether）。",
                "formulaText": "can wait until Week X (延后诱饵) | leave Y out altogether (彻底剔除) | tackle first / immediate priority (正解)",
                "contrastivePair": {
                    "wrongSentence": "听见 'presentation slides' 和 'Week Eight' -> 误把延后到第八周的任务当成本周五前第一要务",
                    "wrongNoteZh": "没听清 can wait until（可以缓一缓等到……），把被推迟的低优先级事项选成了当务之急。",
                    "rightSentence": "Slides can wait until Week Eight; indexing our raw audio files is what we must tackle first.",
                    "rightNoteZh": "can wait 直接判缓刑出局，what we must tackle first 精准命中题干 prioritise。",
                    "speakRightText": "Slides can wait until Week Eight; indexing our raw audio files is what we must tackle first.",
                },
                "microCheck": make_quick_check(
                    "il12_s2_qc3",
                    "题干问：'What task will the two students complete FIRST?' 女：'Shall we type up the appendix tables?' 男：'Dr Ross said tables can wait till May; checking our citation links is urgent today.' 女：'Agreed, and let's skip the glossary.' 应选？",
                    "Verifying the reference links in their draft report",
                    [
                        ("Formatting all the statistical tables for the appendix", "附录表格被导师明确归为 can wait till May（可缓至五月），并非今天第一要务。", "ielts:peer_veto"),
                        ("Compiling an alphabetical glossary of technical terms", "术语表被女生在句尾用 let's skip the glossary 彻底砍掉不做。", "ielts:peer_veto"),
                        ("Booking an extra tutorial slot with Dr Ross tomorrow", "男生只是引用了导师此前的建议，双方并未商议去加约明天的辅导课。", "tfng_overinference"),
                    ],
                    "淘汰 can wait 的附录表与 skip 的术语表，锁定 checking our citation links is urgent today + Agreed。",
                    speak_text="Doctor Ross said tables can wait till May; checking our citation links is urgent today. Agreed, and let's skip the glossary.",
                ),
            },
        ],
        "workedExample": {
            "exampleId": "il12_we_museum_mcq_anatomy",
            "modality": "listening",
            "revealTranscriptAtStep": 4,
            "title": "Part 2/3 长选项单选解剖慢镜头：30 秒剥公因式 + 三重原词排雷",
            "questionTypeLabel": "Multiple Choice (Choose A, B or C)",
            "contextPassageOrTranscript": "Interviewer: Joining us is Owen Price, coordinator of the City Observatory night tours. Owen, did cloudy winter skies hurt your booking numbers this season?\nOwen: Right. We initially assumed winter cloud cover would scare families away, yet every Friday ticket sold out weeks ahead, and our rooftop telescopes operated without a single fault.\nInterviewer: So what actually created headaches for your staff on opening nights?\nOwen: Well, three tour coaches arrived simultaneously at seven o'clock, and our narrow spiral staircase simply couldn't move sixty guests up to the dome fast enough. Rather than employing extra ticket clerks or cutting group sizes next term, we're installing a timed lift pass system for staggered dome entry.",
            "audioScript": [
                {
                    "speaker": "A",
                    "text": "Joining us is Owen Price, coordinator of the City Observatory night tours. Owen, did cloudy winter skies hurt your booking numbers this season?",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Right. We initially assumed winter cloud cover would scare families away, yet every Friday ticket sold out weeks ahead, and our rooftop telescopes operated without a single fault.",
                    "accent": "en-GB",
                    "gender": "male",
                },
                {
                    "speaker": "A",
                    "text": "So what actually created headaches for your staff on opening nights?",
                    "accent": "en-GB",
                    "gender": "female",
                },
                {
                    "speaker": "B",
                    "text": "Well, three tour coaches arrived simultaneously at seven o'clock, and our narrow spiral staircase simply couldn't move sixty guests up to the dome fast enough. Rather than employing extra ticket clerks or cutting group sizes next term, we're installing a timed lift pass system for staggered dome entry.",
                    "accent": "en-GB",
                    "gender": "male",
                },
            ],
            "questionStem": "Q1: What unexpected difficulty did the observatory face on opening nights? [A: poor winter ticket sales | B: slow visitor access up to the dome | C: mechanical faults in rooftop telescopes] | Q2: What change is planned for next term?",
            "answerSummaryZh": "Q1 选 B：淘汰起初假担忧 A（门票实则提前售罄）与零故障项 C，把旋转楼梯通行过慢同义转换为 slow visitor access up to the dome；Q2：双杀增雇售票员与缩减团规模，锁定分时电梯通行证系统。",
            "steps": [
                {
                    "stepId": "il12_we_st1",
                    "stepBadge": "第 1 步 · 30 秒划词并盲听初判",
                    "instructionZh": "先扫读题干限定词（出乎意料的真痛点、下学期改进计划）并剥离 Q1 选项差异核，点击播放键盲听整段访谈，完成下方盲听初判后继续。",
                    "focusHighlights": [
                        {"text": "unexpected difficulty", "role": "signal", "label": "Q1真痛点限定词"},
                        {"text": "slow visitor access up to the dome", "role": "object", "label": "通行瓶颈候选核"},
                        {"text": "planned for next term", "role": "signal", "label": "Q2下学期举措限定"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il12_we_st1_qc",
                        "盲听整段天文台夜游访谈后，哪两项表面被提及的字眼其实都是“运转良好或假担忧”的原词诱饵？",
                        "担忧冬季阴天拖累周五票房与提及屋顶望远镜机械故障",
                        [
                            ("三辆大巴同时抵达引发楼梯拥堵与下学期启用分时电梯证", "楼梯通行过慢与启用分时电梯通行证恰恰分别是第一题的真痛点与第二题的真举措。", "listening_distractor"),
                            ("周五夜间门票大量滞销积压与下学期增雇地面售票员岗位", "周五门票实则提前数周售罄，且增雇售票员被句首否定介词直接排除。", "listening_distractor"),
                            ("屋顶望远镜频繁死机停摆与馆方计划拆改狭窄旋转楼梯", "望远镜全程零故障运转，且馆方是通过分时电梯通行证错峰入场而非拆改历史楼梯。", "tfng_overinference"),
                        ],
                        "识别前半段“起初以为阴天吓退家庭，实则周五票早早售罄且望远镜零故障”的双重护盾，锁定楼梯通行拥堵真痛点。",
                    ),
                },
                {
                    "stepId": "il12_we_st2",
                    "stepBadge": "第 2 步 · 盲听识别假担忧与零故障护盾",
                    "instructionZh": "重听前半段两处原词护盾：当听到“冬季云层/门票”与“屋顶望远镜”字眼时，重点辨别它们前后的态度与结果极性词究竟是正面还是负面。",
                    "focusHighlights": [
                        {"text": "poor winter ticket sales", "role": "object", "label": "警惕假担忧包装"},
                        {"text": "mechanical faults in rooftop telescopes", "role": "object", "label": "警惕零故障反转"},
                    ],
                },
                {
                    "stepId": "il12_we_st3",
                    "stepBadge": "第 3 步 · 处决双原词诱饵并快检",
                    "instructionZh": "在揭晓台词前，检验自己是否借句首排除介词一刀砍掉了 Q2 的两项原词干扰，完成盲听单选定案。",
                    "eliminatedDistractors": [
                        {"label": "A: poor winter ticket sales", "trapTypeZh": "起初假担忧被实绩反转", "reasonZh": "主办方起初以为冬季多云影响客流，紧接着转折说明每周五门票均提前数周售罄。"},
                        {"label": "C: mechanical faults in rooftop telescopes", "trapTypeZh": "原词配正面零故障否定", "reasonZh": "望远镜原词虽现身，但谓语明确指出其全程无任何故障顺畅运转。"},
                    ],
                    "stepQuickCheck": make_quick_check(
                        "il12_we_st3_qc",
                        "根据盲听到的最后一段话，天文台计划在下学期（next term）采取哪项改进措施？",
                        "Introducing timed lift passes to stagger dome entry",
                        [
                            ("Employing additional ticket clerks at the ground entrance", "增雇地面售票员紧跟在“与其……不如”否定排除结构之后，已被直接舍弃。", "listening_distractor"),
                            ("Reducing the maximum number of visitors in each coach group", "缩减单团人数同样挂在句首否定排除清单内，并非采纳方案。", "listening_distractor"),
                            ("Rebuilding the historic spiral staircase into a wider ramp", "狭窄旋转楼梯只是造成拥堵的现状原因，馆方选择启用分时电梯证而非拆改楼梯。", "tfng_overinference"),
                        ],
                        "句首排除介词一次性双杀增雇售票员与缩减团人数两枚原词诱饵，锁定安装分时电梯通行证错峰登顶方案。",
                    ),
                },
                {
                    "stepId": "il12_we_st4",
                    "stepBadge": "第 4 步 · 解锁台词复盘原词诱饵解剖图",
                    "instructionZh": "对照完整台词，看清命题人如何把 A、C 两个错项原词喂进前半句，再把正解 B 藏在楼梯通行缓慢的同义描述里。",
                    "focusHighlights": [
                        {"text": "We initially assumed", "role": "signal", "label": "假担忧预警信号"},
                        {"text": "operated without a single fault", "role": "verb", "label": "原词零故障排除"},
                        {"text": "couldn't move sixty guests up to the dome fast enough", "role": "verb", "label": "Q1同义改写正解"},
                        {"text": "Rather than employing extra ticket clerks or cutting group sizes", "role": "signal", "label": "Q2双杀原词护盾"},
                    ],
                    "takeawayRuleZh": "长单选铁律：原词重现先打问号查否定（initially / without / rather than），转折之后意思吻合但换了词的选项才是真金！",
                },
            ],
        },
    },
    "stage3Drills": interleave_stage3_drills(
        [
            {
                "drillId": "il12_s3_d1",
                "tierLabel": "locate",
                "branchTag": "verbatim_bait_shield",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.4", "sourceDrillIndex": 2},
                "errorTags": ["listening_distractor", "double_consonant"],
                "drill": {
                    "kind": "sentence_dictation",
                    "phoneticTip": "绑定真精灵图 L4.4 cue #2：抓取句首标记“起初假担忧”的四音节副词，以及转折连词 yet 之后表示“不足的、不够的”核心负向形容词（注意中间双写 ff）。",
                    "speakText": "We initially worried about ticket prices, yet the real bottleneck turned out to be insufficient parking.",
                    "template": "We ____ worried about ticket prices, yet the real bottleneck turned out to be ____ parking.",
                    "expectedWords": ["initially", "insufficient"],
                },
            },
            {
                "drillId": "il12_s3_d2",
                "tierLabel": "locate",
                "branchTag": "peer_veto_consensus",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.4", "sourceDrillIndex": 3},
                "errorTags": ["ielts:peer_veto"],
                "drill": {
                    "kind": "guided_listening_cloze",
                    "grammarTip": "绑定真精灵图 L4.4 cue #3：听到 Instead of 排除印海报后，紧抓 our immediate 修饰的表示“当务之急、首要事项”的四音节单数核心名词。",
                    "contextBefore": "Instead of printing extra posters, fixing the audio guide app is our immediate ",
                    "contextAfter": " before Saturday.",
                    "answers": ["priority"],
                    "speakText": "Instead of printing extra posters, fixing the audio guide app is our immediate priority before Saturday.",
                },
            },
            {
                "drillId": "il12_s3_d3",
                "tierLabel": "discriminate",
                "branchTag": "stem_scope_scan",
                "errorTags": ["ielts:tense_trap", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 2 市政青少年科创展复盘（30 秒审题限定词排雷）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Welcome to Civic Radio. Today festival director Nadia Bell reflects on last weekend's Youth Science Fair at the Guildhall.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Thank you! Many listeners asked whether wet weather kept rural schools away, yet coach attendance from village primaries actually hit a ten-year record, and our robotics arena ran right on schedule.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "B",
                            "text": "What genuinely caught our volunteers unprepared was how rapidly families queued up for hands-on chemistry kits — we ran out of safety aprons by midday. For next spring's fair, rather than moving out of the Guildhall, we plan to buy twice as many aprons and pre-book practical lab slots online.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il12_s3_d3_q1",
                            "What aspect of last weekend's science fair caught the organisers unprepared?",
                            "Demand for hands-on chemistry kits exceeded safety apron supplies.",
                            [
                                ("Heavy rain prevented several rural primary schools from travelling.", "乡村小学受大雨阻挡只是听众的猜测提问，紧接着 yet... hit a ten-year record 证明到场创十年新高。", "listening_distractor"),
                                ("Technical delays disrupted the timetable in the robotics arena.", "robotics arena 原词虽现身，但 ran right on schedule 表明赛程准点零延误。", "listening_distractor"),
                                ("The historic Guildhall proved too noisy for guest science talks.", "对话全程未提及市政厅噪音问题，且明年将继续留在 Guildhall 举办。", "tfng_overinference"),
                            ],
                            "淘汰大雨阻客与机器人赛场两处正常原词项，锁定 caught our volunteers unprepared 后的化学体验防护围裙中午前告罄。",
                        ),
                        make_mcq_question(
                            "il12_s3_d3_q2",
                            "What change have the organisers decided to implement for next spring's fair?",
                            "Requiring visitors to reserve hands-on laboratory sessions in advance",
                            [
                                ("Relocating the entire science fair to a larger suburban stadium", "搬离市政厅（moving out of the Guildhall）紧跟在 Rather than 之后，已被明确排除。", "listening_distractor"),
                                ("Cancelling the practical chemistry stalls due to safety concerns", "主办方决定购入双倍防护围裙（buy twice as many aprons）继续办，而非取消化学摊位。", "listening_distractor"),
                                ("Charging village primary schools an extra coach parking fee", "录音仅提及乡村学校大巴出勤创纪录，从未计划向学校加收大巴停车费。", "tfng_overinference"),
                            ],
                            "Rather than 排除搬迁场馆，pre-book practical lab slots online 同义转换为 reserve hands-on laboratory sessions in advance。",
                        ),
                    ],
                },
            },
            {
                "drillId": "il12_s3_d4",
                "tierLabel": "discriminate",
                "branchTag": "verbatim_bait_shield",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.4", "sourceDrillIndex": 4},
                "errorTags": ["listening_distractor", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 2 长选项单选真音频排雷（海事博物馆秋季特展复盘 · L4.4 cue #4）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Joining us today is Clara Ross, senior curator of the Maritime Wing. Clara, were you worried about weekday ticket income before opening week?",
                        },
                        {
                            "speaker": "B",
                            "text": "We initially feared our finance office had overestimated weekday demand, yet ticket revenue actually beat forecasts and our sonar touchscreens ran flawlessly.",
                        },
                        {
                            "speaker": "A",
                            "text": "So what caused the morning bottlenecks near the main foyer?",
                        },
                        {
                            "speaker": "B",
                            "text": "An unexpected wave of school coach tours arrived together at nine-thirty, and we simply had insufficient cloakroom racks for three hundred wet coats. Rather than hiring extra security or spending more on newspaper adverts next autumn, we've revised our booking system into staggered thirty-minute arrival slots.",
                        },
                    ],
                    "questions": [
                        {
                            "prompt": "What problem caught the maritime exhibition team off guard during opening week?",
                            "options": [
                                "Weekday ticket revenue fell far below their initial financial forecast.",
                                "Storage space for visitors' coats near the lobby proved inadequate.",
                                "Interactive sonar touchscreens crashed repeatedly during morning tours.",
                            ],
                            "correctIndex": 1,
                            "explanation": "真精灵图 L4.4 cue #4：排除 initially feared 假担忧（门票收入实际超预期）及声呐屏 ran flawlessly 零故障项；insufficient cloakroom racks for three hundred wet coats 同义命中第 2 项！",
                            "distractorDiagnoses": [
                                {
                                    "optionIndex": 0,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "掉进 initially feared 假担忧原词陷阱，忽略了 yet ticket revenue actually beat forecasts 的正面反转。",
                                },
                                {
                                    "optionIndex": 2,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "盲抓 sonar touchscreens 原词，漏听了谓语 ran flawlessly（全程零故障顺畅运行，并未死机崩溃）。",
                                },
                            ],
                        },
                        {
                            "prompt": "What change have the museum directors agreed to make for next autumn?",
                            "options": [
                                "Doubling the advertising budget for regional newspaper promotions.",
                                "Hiring twelve additional security guards for the weekend galleries.",
                                "Adjusting group arrival timetables to ease entrance crowd flow.",
                            ],
                            "correctIndex": 2,
                            "explanation": "Rather than hiring extra security or spending more on newspaper adverts 一次性淘汰前两项原词诱饵；revised our booking system into staggered thirty-minute arrival slots 同义命中第 3 项！",
                            "distractorDiagnoses": [
                                {
                                    "optionIndex": 0,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "盲抓 newspaper adverts 原词，忽略了其受句首否定介词短语 Rather than 统辖已被明确排除。",
                                },
                                {
                                    "optionIndex": 1,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "盲抓 hiring extra security 原词，同样位于 Rather than 排除清单内，并非馆方采纳方案。",
                                },
                            ],
                        },
                    ],
                },
            },
            {
                "drillId": "il12_s3_d5",
                "tierLabel": "transform",
                "branchTag": "peer_veto_consensus",
                "errorTags": ["ielts:peer_veto", "listening_distractor"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 心理学睡眠实验预测试双人优先级定案",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Oliver, we meet Professor Clarke on Thursday morning. Shall we spend tonight polishing the literature review chapter?",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "B",
                            "text": "Actually, Professor Clarke said written chapters can wait until next month — recalibrating the wrist sleep-trackers after yesterday's timing glitch is our top priority before Thursday.",
                            "accent": "en-GB",
                            "gender": "male",
                        },
                        {
                            "speaker": "A",
                            "text": "You're right, faulty timestamps would ruin round two. Let's recalibrate all twelve wristbands in the lab now and drop the café caffeine diary altogether.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il12_s3_d5_q1",
                            "What do both students agree to prioritise before Thursday's supervision meeting?",
                            "Fixing the timing calibration on their wearable sleep sensors",
                            [
                                ("Polishing the draft literature review chapter for submission", "润色文献综述是女生最初的提议，被 Oliver 援引教授意见归入 can wait until next month 延后处理。", "ielts:peer_veto"),
                                ("Designing a daily caffeine diary for campus café volunteers", "咖啡因日记在句尾被女生用 drop... altogether 彻底剔除出实验计划。", "ielts:peer_veto"),
                                ("Ordering twelve additional wrist trackers from the supplier", "实验室已有十二只手环只需现场重新校准（recalibrate all twelve），并非向供应商增购新手环。", "listening_distractor"),
                            ],
                            "淘汰延后至下月的文献综述与彻底放弃的咖啡因日记，锁定 recalibrating the wrist sleep-trackers... is our top priority。",
                        )
                    ],
                },
            },
        ]
    ),
    "stage4Transfer": {
        "transferDrills": [
            {
                "drillId": "il12_s4_d1",
                "tierLabel": "transfer",
                "branchTag": "peer_veto_consensus",
                "audioSpriteRef": {"stageId": "stage_4", "lessonId": "L4.4", "sourceDrillIndex": 5},
                "errorTags": ["listening_distractor", "ielts:peer_veto"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 3 双人科研讨论真音频通关验（城市河岸夜间蝙蝠声学监测 · L4.4 cue #5）",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Marcus, should we strap our ultrasonic bat detectors underneath the stone road bridges tonight? The council highway office already sent through our overnight permits.",
                        },
                        {
                            "speaker": "B",
                            "text": "Good news on the permits, and the waterproof battery packs stayed well under our equipment grant too. When I tested a bridge sensor last night, though, low-frequency rumble from freight lorries completely masked the bats' faint echolocation clicks.",
                        },
                        {
                            "speaker": "A",
                            "text": "Ah, we'd better shift the sensors downstream to the willow trees then. Shall we redraw the colour maps on our presentation slides before Friday's tutorial?",
                        },
                        {
                            "speaker": "B",
                            "text": "Actually, Dr. Evans said slides can wait until Week Eight—making our raw sound recordings searchable by timestamp is what we must tackle first.",
                        },
                        {
                            "speaker": "A",
                            "text": "Fair point. Let's index those audio files into the database this afternoon and leave the angler interviews out altogether.",
                        },
                    ],
                    "questions": [
                        {
                            "prompt": "Why did Hannah and Marcus decide against placing microphones under road bridges?",
                            "options": [
                                "Heavy lorry vibrations masked high-frequency bat echolocation calls.",
                                "Municipal highway officers refused to issue night-time bridge permits.",
                                "Waterproof battery packs exceeded their departmental equipment grant.",
                            ],
                            "correctIndex": 0,
                            "explanation": "真精灵图 L4.4 cue #5：夜间许可已获批（排除第 2 项原词陷阱），防水电池组也在经费预算内（排除第 3 项）；转折词 though 后 rumble from freight lorries completely masked the bats' faint echolocation clicks 命中第 1 项！",
                            "distractorDiagnoses": [
                                {
                                    "optionIndex": 1,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "盲抓 highway office... permits 原词，忽略了 already sent through 与 Good news 确认夜间许可早已顺利批出。",
                                },
                                {
                                    "optionIndex": 2,
                                    "errorTag": "listening_distractor",
                                    "diagnosisZh": "盲抓 waterproof battery packs... equipment grant 原词，漏听了 stayed well under（远低于经费上限，并未超支）。",
                                },
                            ],
                        },
                        {
                            "prompt": "What task do both students agree to prioritise before Friday's tutorial?",
                            "options": [
                                "Redrawing all the colour maps on their introductory slide deck.",
                                "Indexing their raw audio recordings into a searchable database.",
                                "Interviewing local canal anglers about dusk insect populations.",
                            ],
                            "correctIndex": 1,
                            "explanation": "Hannah 提议重画幻灯片地图被 Marcus 用 Actually... slides can wait until Week Eight 延后否决，垂钓者访谈被 leave... out altogether 彻底剔除，双方拍板整理可按时间戳检索的音频数据库（第 2 项）！",
                            "distractorDiagnoses": [
                                {
                                    "optionIndex": 0,
                                    "errorTag": "ielts:peer_veto",
                                    "diagnosisZh": "误选了 Hannah 单方抛出的提议，未听出已被导师意见 slides can wait until Week Eight 推迟。",
                                },
                                {
                                    "optionIndex": 2,
                                    "errorTag": "ielts:peer_veto",
                                    "diagnosisZh": "盲抓句尾 angler interviews 原词，漏听了 leave... out altogether（彻底舍弃不做）。",
                                },
                            ],
                        },
                    ],
                },
            },
            {
                "drillId": "il12_s4_d2",
                "tierLabel": "transfer",
                "branchTag": "verbatim_bait_shield",
                "errorTags": ["listening_distractor", "synonym_paraphrase"],
                "drill": {
                    "kind": "mcq_single",
                    "title": "Part 2 植物园热带温室夜间延时开放评估终审",
                    "audioScript": [
                        {
                            "speaker": "A",
                            "text": "Following our autumn trial of Friday evening openings at the Tropical Glasshouse, our board reviewed visitor feedback this week.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                        {
                            "speaker": "A",
                            "text": "We initially worried that heating the glass dome after sunset would push electricity bills sky-high, yet our solar thermal tanks covered evening warmth easily, and pathway lighting received glowing reviews. The genuine drawback was that the last city bus departed at eight-fifteen, leaving car-free visitors stranded outside the gate.",
                            "accent": "en-GB",
                            "gender": "female",
                        },
                    ],
                    "questions": [
                        make_mcq_question(
                            "il12_s4_d2_q1",
                            "What was the main drawback identified during the evening glasshouse trial?",
                            "Public bus services finished too early for evening visitors.",
                            [
                                ("Evening electricity bills for dome heating rose sharply.", "电费飙升属于 initially worried 引导的假担忧，紧接着 solar thermal tanks covered... easily 已将其推翻。", "listening_distractor"),
                                ("Garden pathway lighting proved too dim for safe walking.", "pathway lighting 原词虽出现，但 received glowing reviews 意为收获高度好评而非昏暗危险。", "listening_distractor"),
                                ("Car park barriers malfunctioned after eight-fifteen.", "八点十五分是末班市政公交发车离开的时间，受困的是无车游客而非停车场道闸故障。", "listening_distractor"),
                            ],
                            "淘汰电费假担忧与步道照明好评两处原词诱饵，将 last city bus departed at 8:15, leaving car-free visitors stranded 同义转化为公共交通收班过早。",
                        )
                    ],
                },
            },
        ],
        "fsrsDeposits": [
            {
                "cardId": "rule:v10:il12_1",
                "cardType": "rule",
                "ruleTitleZh": "长单选 30 秒审题与原词排雷铁律：剥去选项共有名词只划差异谓语，原词重现必查否定/假担忧糖衣",
                "coreFormula": "initially feared/worried + yet = 假担忧必杀 | rather than A or B = 双杀 A/B | 转折后同义换装 = 正解",
                "pitfallSummaryZh": "切勿因为某个长选项里的专业名词（如 sonar touchscreens / newspaper adverts）在耳机里一字不差出现就冲动勾选！",
                "remediationRoute": {
                    "unitId": "IL12",
                    "atomId": "atom:ielts:listening_il12",
                    "stageIndex": 2,
                    "sliceId": "il12_sl2_verbatim_bait",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL12&stage=2",
                    "labelZh": "回看 IL12 原词重现诱饵解剖慢镜头",
                },
                "variants": [
                    make_variant(
                        "il12_dep1_v1",
                        "题干问 'What problem hit the festival?' 录音说：'We initially feared ticket sales would lag, yet passes sold out; what caught us out was a shortage of portable toilets.' 应选？",
                        "On-site toilet facilities proved inadequate for the crowd.",
                        [
                            ("Ticket sales fell well short of the organisers' target.", "门票滞销属于 initially feared 包装的开场假担忧，已被 yet passes sold out 彻底反转。", "listening_distractor"),
                            ("Festival passes were printed with incorrect entry dates.", "录音仅提到通行证提前售罄，从未提及票面印刷日期错误。", "tfng_overinference"),
                            ("Portable toilets cost twice the budgeted hire amount.", "痛点是移动洗手间数量短缺（shortage），而非单个租赁单价翻倍超支。", "listening_distractor"),
                        ],
                        "剔除 initially feared 门票假担忧，shortage of portable toilets 同义改写为 Sanitation facilities... proved insufficient。",
                        speak_text="We initially feared ticket sales would lag, yet passes sold out; what caught us out was a shortage of portable toilets.",
                        example_sentence="Temporary sanitation facilities proved insufficient for the holiday crowd.",
                        example_zh="临时卫生设施对假日人流而言显得捉襟见肘。",
                    ),
                    make_variant(
                        "il12_dep1_v2",
                        "录音说：'Rather than extending opening hours or raising ticket prices, the gallery reorganised its floor signage.' 美术馆采取了哪项举措？",
                        "Reorganising floor signs to guide visitors around the gallery",
                        [
                            ("Keeping the exhibition galleries open later in the evening", "延长开放时间紧跟在否定介词短语 Rather than 之后，属于明确不采取的排除项。", "listening_distractor"),
                            ("Increasing standard admission charges for adult visitors", "提高门票价格同样挂在 Rather than or 并列否定结构之下，已被直接淘汰。", "listening_distractor"),
                            ("Hiring additional gallery guides for weekday school tours", "录音明确通过重新规划楼层导视牌解决问题，未提及增聘导览员。", "tfng_overinference"),
                        ],
                        "Rather than A or B 一次性双杀延长营业与涨价两项原词诱饵，reorganised its floor signage 同义对应优化导视牌。",
                        speak_text="Rather than extending opening hours or raising ticket prices, the gallery reorganised its floor signage.",
                        example_sentence="Clearer floor signage reduced congestion near the main staircase.",
                        example_zh="更清晰的楼层导视牌缓解了主楼梯附近的拥堵。",
                    ),
                    make_variant(
                        "il12_dep1_v3",
                        "30 秒审题时看到三个长选项均以 'The council committee decided to...' 开头，最高效的划词动作是？",
                        "跳过四个共有前缀词不划，只重圈 to 后面各自独有的动词与核心宾语",
                        [
                            ("把三个选项开头的 The council committee decided 全部仔细画上波浪线", "重复划共有主谓前缀不仅浪费宝贵读题时间，还会淹没真正区分选项的差异点。", "slow_reflex"),
                            ("逐字把每个十二词长选项完整默译成通顺中文后再看下一题", "逐字全句默译会导致在开播前连一半题干都扫不完。", "slow_reflex"),
                            ("只划每个选项里最眼熟的一个普通名词，开播后听见哪个选哪个", "只抓孤立耳熟名词正是掉进命题人“原词重现+否定”圈套的头号原因。", "listening_distractor"),
                        ],
                        "剥离公因式（共有前缀与重复主语），把 100% 视觉注意力集中在区分 A/B/C 的差异谓语核上。",
                        speak_text="The council committee decided to convert the disused tram depot into an indoor market.",
                        example_sentence="The committee decided to convert the disused depot into a community hub.",
                        example_zh="委员会决定将废弃车库改建为社区活动中心。",
                    ),
                ],
            },
            {
                "cardId": "rule:v10:il12_2",
                "cardType": "rule",
                "ruleTitleZh": "Part 3 优先级单选三色标签法：can wait = 延后出局、leave out / skip = 彻底剔除、tackle first / priority = 必选正解",
                "coreFormula": "can wait until Week X (错) | leave Y out altogether (错) | tackle first / immediate priority + Fair point (对)",
                "pitfallSummaryZh": "Part 3 题干问 prioritise / do FIRST 时，三个选项对应的任务往往在对话里全都会被点名，必须按“延后 / 砍掉 / 首要”贴准标签！",
                "remediationRoute": {
                    "unitId": "IL12",
                    "atomId": "atom:ielts:listening_il12",
                    "stageIndex": 2,
                    "sliceId": "il12_sl3_peer_consensus",
                    "targetHash": "#/benchmark/ielts/listening?unit=IL12&stage=2",
                    "labelZh": "回看 IL12 双人协商优先级定案法则",
                },
                "variants": [
                    make_variant(
                        "il12_dep2_v1",
                        "题干问 'What will the students do FIRST?' 女：'Shall we design the poster?' 男：'Posters can wait till Week Ten; cleaning our survey spreadsheet is urgent.' 女：'Fair point, and let's drop the video clip.' 应选？",
                        "Removing errors from their survey data spreadsheet",
                        [
                            ("Designing the visual layout for their seminar poster", "海报设计被归入 can wait till Week Ten（延至第十周），并非当下首要任务。", "ielts:peer_veto"),
                            ("Filming a short introductory video clip on campus", "视频短片在句尾被 let's drop the video clip 彻底放弃砍掉。", "ielts:peer_veto"),
                            ("Asking their tutor for a Week Ten deadline extension", "第十周只是海报正常排期节点，两人并未决定去申请延期交作业。", "tfng_overinference"),
                        ],
                        "三项全点名：海报 can wait（延后）、视频 drop（砍掉），唯有 cleaning our survey spreadsheet is urgent + Fair point 胜出。",
                        speak_text="Posters can wait till Week Ten; cleaning our survey spreadsheet is urgent. Fair point, and let's drop the video clip.",
                        example_sentence="Cleaning raw survey spreadsheets must come before plotting graphs.",
                        example_zh="清洗原始问卷电子表格必须排在绘制图表之前。",
                    ),
                    make_variant(
                        "il12_dep2_v2",
                        "录音说：'Let's leave the angler interviews out altogether and index our raw audio files this afternoon.' 对垂钓者访谈的处理决定是？",
                        "彻底从本次研究计划中剔除不做",
                        [
                            ("作为今天下午最优先完成的第一项核心任务", "今天下午优先执行的是整理原始音频索引，而非垂钓者访谈。", "listening_distractor"),
                            ("推迟到下周五导师辅导课结束之后再补充开展", "leave... out altogether 表示完全舍弃剔除，而非暂时推迟延后。", "synonym_paraphrase"),
                            ("改由导师团队通过电话问卷代为完成数据采集", "对话明确决定完全略去该环节，并未委托导师代做。", "tfng_overinference"),
                        ],
                        "短语 leave [X] out altogether 意为“把 X 彻底排除在外、完全不做”，是 Part 3 高频砍项标志词。",
                        speak_text="Let's leave the angler interviews out altogether and index our raw audio files this afternoon.",
                        example_sentence="We decided to leave chapter six out altogether to stay within the word limit.",
                        example_zh="为了不超字数上限，我们决定把第六章彻底删去。",
                    ),
                    make_variant(
                        "il12_dep2_v3",
                        "题干问 'Why did the students rule out bridge sensors?' 录音说：'Permits arrived and batteries were cheap, though lorry rumble masked the bat calls.' 应选？",
                        "Traffic noise drowned out the target animal recordings.",
                        [
                            ("Local authorities delayed issuing their bridge permits.", "permits 原词后紧跟 arrived，说明许可已到位，并非审批延误。", "listening_distractor"),
                            ("Replacement battery packs proved too costly for their budget.", "batteries 原词后紧跟 were cheap，与价格昂贵超支完全相反。", "listening_distractor"),
                            ("Bats rarely flew underneath stone bridges at night.", "问题出在货车轰鸣声掩盖了微弱的回声定位叫声，而非蝙蝠不飞经桥下。", "tfng_overinference"),
                        ],
                        "排除许可到位与电池便宜两处正面原词说明，锁定 though 后 lorry rumble masked the bat calls 的同义换装。",
                        speak_text="Permits arrived and batteries were cheap, though lorry rumble masked the bat calls.",
                        example_sentence="Heavy freight traffic drowned out faint bird calls near the highway.",
                        example_zh="重型货运车流声淹没了公路旁微弱的鸟鸣。",
                    ),
                ],
            },
        ],
        "deepPracticeBridge": dict(DEEP_PRACTICE_BRIDGE),
    },
    "source": dict(SRC),
}


UNITS: List[Dict[str, Any]] = [
    UNIT_IL07,
    UNIT_IL08,
    UNIT_IL09,
    UNIT_IL10,
    UNIT_IL11,
    UNIT_IL12,
]
